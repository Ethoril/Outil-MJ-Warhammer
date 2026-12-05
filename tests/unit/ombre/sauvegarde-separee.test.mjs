// L'Ombre du Seigneur Démon (lot O6d, adapté du test d'Imperium I6) : sauvegarde séparée de celle des autres jeux. Une séance complète sur
// fake-indexeddb et un faux localStorage : aucune base ni clé « wfrp* », « cthulhu.* » ni « imperium.* » n'est lue, écrite ni supprimée,
// une base Warhammer préexistante reste identique, et un fichier d'un jeu est refusé par les deux autres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createPersistence } from '../../../js/core/persistence.js';
import { migrateSnapshot } from '../../../js/core/migrations.js';
import { JEUX } from '../../../js/core/jeux.js';
import {
  creerSeance, jeuDuFichier, FORMAT_FICHIER, JEU
} from '../../../ombre/seance.js';
import { ajouterProfil, trouverProfil } from '../../../ombre/profils.js';
import * as R from '../../../ombre/rencontre.js';

/** PJ de test (attributs du livre de base p. 33, armure p. 101). */
const SORA = { nom: 'Sœur Sora', kind: 'PJ', camp: 'pj', sante: 12, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 12, agilite: 11, intellect: 10, volonte: 13 }, armure: 'cuir-bouilli',
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 2, avantages: 0, degats: '1d6 + 1' }] };

/** Dés constants : tout d20 vaut 12, tout d6 et d3 valent 2, toute expression vaut 3. */
const des = { d20: () => 12, d6: () => 2, d3: () => 2, lancer: () => 3 };

/** Fabrique de bases IndexedDB espionnée : noms ouverts, et accès au vrai contenu pour comparer avant et après. */
function monde() {
  const idb = new IDBFactory();
  const ouvertes = [];
  const espion = {
    open: (nom, version) => { ouvertes.push(nom); return idb.open(nom, version); },
    deleteDatabase: nom => { ouvertes.push(`suppression:${nom}`); return idb.deleteDatabase(nom); },
    databases: () => idb.databases()
  };
  return { idb, espion, ouvertes };
}

/** Faux localStorage qui note chaque clé touchée. */
function faussStockage(initial = {}) {
  const valeurs = new Map(Object.entries(initial));
  const acces = [];
  return {
    acces,
    getItem: cle => { acces.push(cle); return valeurs.has(cle) ? valeurs.get(cle) : null; },
    setItem: (cle, valeur) => { acces.push(cle); valeurs.set(cle, String(valeur)); },
    removeItem: cle => { acces.push(cle); valeurs.delete(cle); },
    contenu: () => Object.fromEntries(valeurs)
  };
}

/** Tout le contenu d'une base : tables, clés, valeurs. */
async function contenuDeLaBase(idb, nom) {
  const db = await new Promise((resolve, reject) => { const r = idb.open(nom); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  const tables = [...db.objectStoreNames];
  const out = {};
  for (const table of tables) {
    out[table] = await new Promise((resolve, reject) => { const r = db.transaction(table).objectStore(table).getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
  }
  db.close();
  return JSON.parse(JSON.stringify(out));
}

async function ecrireBaseWarhammer(idb) {
  const p = createPersistence({ indexedDB: idb, dbName: 'wfrp-persistence-v2', contextId: 'guest' });
  await p.saveAtomic({ state: { schemaVersion: 4, reserve: [{ id: 'gobelin' }], combat: { participants: [] } },
    operations: [{ operationId: 'op-1', sequence: 1 }], restore: { id: 'r1', reason: 'manual', createdAt: 1000 } });
  p.close();
}

const horloge = () => { let t = 1_700_000_000_000; return () => (t += 1000); };
const jouer = (seance, type, fn) => seance.agir(type, (etat, d) => { const r = fn(etat.rencontre, d); return r === etat.rencontre ? etat : { ...etat, rencontre: r }; }, des);
const composer = (reserve, ids) => R.composerRencontre(reserve, ids.map(profilId => ({ profilId })));

test('O6d : une séance complète (créer, jouer, annuler, recharger, nouvelle rencontre, effacer) ne touche aucun nom de Warhammer, Cthulhu ni Imperium', async () => {
  const { idb, espion, ouvertes } = monde();
  await ecrireBaseWarhammer(idb);
  const wfrpAvant = await contenuDeLaBase(idb, 'wfrp-persistence-v2');
  const stockage = faussStockage({ 'wfrp.schema': '4', 'wfrp.theme': 'sombre', 'wfrp.sidePanel': 'ferme', 'cthulhu.jets-saisis': '1', 'imperium.jets-saisis': '1' });
  const avantStockage = { ...stockage.contenu() };
  stockage.acces.length = 0;

  const s = creerSeance({ indexedDB: espion, stockage, maintenant: horloge() });
  assert.equal(await s.demarrer(), 'neuve');
  assert.equal(JEU.base, 'outil-mj-ombre-v1');
  assert.ok(trouverProfil(s.etat.reserve, 'gobelin'), 'la réserve de départ contient le bestiaire du livre de base');
  s.definirPreference('jets-saisis', '1');
  assert.equal(s.preference('jets-saisis'), '1');

  // Créer, composer, jouer.
  assert.equal(s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, SORA) })).change, true);
  assert.equal(s.agir('composition', etat => ({ ...etat, rencontre: composer(etat.reserve, ['soeur-sora', 'gobelin']) })).change, true);
  jouer(s, 'round', (r, d) => R.commencerCombat(r, d));
  jouer(s, 'tour', (r, d) => R.attaquer(r, { attaquantId: 'soeur-sora', cibleId: 'gobelin', attaque: 0 }, d));
  const journalApresTour = s.etat.rencontre.journal.length;
  assert.ok(journalApresTour > 0);

  // Annuler, rétablir.
  assert.equal(s.annuler(), true);
  assert.ok(s.etat.rencontre.journal.length <= journalApresTour);
  assert.equal(s.retablir(), true);
  assert.equal(s.etat.rencontre.journal.length, journalApresTour);
  await s.attendre();

  // Recharger : un deuxième démarrage reprend la séance, historique compris.
  const instantane = JSON.parse(JSON.stringify(s.etat));
  const s2 = creerSeance({ indexedDB: espion, stockage, maintenant: horloge() });
  assert.equal(await s2.demarrer(), 'reprise');
  assert.deepEqual(JSON.parse(JSON.stringify(s2.etat)), instantane);
  assert.equal(s2.peutAnnuler(), true);
  assert.equal(s2.annuler(), true);
  assert.equal(s2.retablir(), true);

  // Nouvelle rencontre : fin et report sur la PJ, puis une autre rencontre.
  s2.agir('fin-rencontre', etat => ({ reserve: R.reporterSurReserve(etat.reserve, etat.rencontre), rencontre: null }));
  assert.equal(s2.etat.rencontre, null);
  assert.equal(trouverProfil(s2.etat.reserve, 'soeur-sora').suivi?.degats, 0, 'le suivi du PJ est reporté (dégâts, afflictions, Folie, Corruption)');
  s2.agir('composition', etat => ({ ...etat, rencontre: composer(etat.reserve, ['soeur-sora', 'orc']) }));
  assert.equal(s2.etat.rencontre.participants.length, 2);
  assert.equal(s2.etat.rencontre.participants[0].degats, trouverProfil(s2.etat.reserve, 'soeur-sora').suivi.degats, 'la rencontre suivante repart du suivi du PJ');

  // Effacer : retour à la réserve de départ, l'ancienne séance reste dans les versions précédentes.
  await s2.effacer();
  assert.equal(s2.etat.rencontre, null);
  assert.equal(trouverProfil(s2.etat.reserve, 'soeur-sora'), null);
  assert.equal(s2.peutAnnuler(), false);
  const versions = await s2.versions();
  assert.deepEqual(versions.map(v => v.reason), ['avant-effacement']);
  await s2.restaurer(versions[0].id);
  assert.ok(trouverProfil(s2.etat.reserve, 'soeur-sora'), 'la version précédente rend la PJ');
  assert.equal(s2.etat.rencontre.participants.length, 2);
  await s2.attendre();

  // Rien de Warhammer ni de Cthulhu : bases ouvertes, bases existantes, contenu de la base Warhammer, clés du stockage.
  assert.ok(ouvertes.length > 0);
  assert.deepEqual([...new Set(ouvertes)], ['outil-mj-ombre-v1']);
  assert.deepEqual((await idb.databases()).map(d => d.name).sort(), ['outil-mj-ombre-v1', 'wfrp-persistence-v2']);
  assert.deepEqual(await contenuDeLaBase(idb, 'wfrp-persistence-v2'), wfrpAvant);
  assert.ok(stockage.acces.length > 0);
  assert.deepEqual([...new Set(stockage.acces)].filter(cle => !cle.startsWith('ombre.')), [], 'seules des clés « ombre. » sont touchées');
  assert.deepEqual(Object.fromEntries(Object.entries(stockage.contenu()).filter(([cle]) => !cle.startsWith('ombre.'))), avantStockage);
  s.fermer(); s2.fermer();
});

test('O6d : la base de L’Ombre garde sa séance quand la base Warhammer est écrite ou vidée, et inversement', async () => {
  const { idb, espion } = monde();
  const s = creerSeance({ indexedDB: espion, stockage: faussStockage(), maintenant: horloge() });
  await s.demarrer();
  s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, SORA) }));
  await s.attendre();
  const ombreAvant = await contenuDeLaBase(idb, 'outil-mj-ombre-v1');
  await ecrireBaseWarhammer(idb);
  const wm = createPersistence({ indexedDB: idb, dbName: 'wfrp-persistence-v2', contextId: 'guest' });
  await wm.clearContext();
  wm.close();
  assert.deepEqual(await contenuDeLaBase(idb, 'outil-mj-ombre-v1'), ombreAvant, 'effacer Warhammer ne touche pas L’Ombre');
  await ecrireBaseWarhammer(idb);
  const wfrpAvant = await contenuDeLaBase(idb, 'wfrp-persistence-v2');
  await s.effacer();
  assert.deepEqual(await contenuDeLaBase(idb, 'wfrp-persistence-v2'), wfrpAvant, 'effacer L’Ombre ne touche pas Warhammer');
  s.fermer();
});

test('O6d : export et import de L’Ombre ; un fichier de Warhammer ou de Cthulhu est refusé en nommant le jeu', async () => {
  const { espion } = monde();
  const s = creerSeance({ indexedDB: espion, stockage: null, maintenant: horloge() });
  await s.demarrer();
  s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, SORA) }));
  s.agir('composition', etat => ({ ...etat, rencontre: composer(etat.reserve, ['soeur-sora', 'gobelin']) }));
  const fichier = s.exporter();
  assert.equal(fichier.format, FORMAT_FICHIER);
  assert.equal(fichier.jeu, 'ombre');
  assert.equal(fichier.nomJeu, 'L’Ombre du Seigneur Démon');
  assert.ok(!('reserve' in fichier) && !('combat' in fichier) && !('schemaVersion' in fichier), 'rien qui ressemble à une sauvegarde de Warhammer');
  const texte = JSON.stringify(fichier);

  // Aller-retour dans une séance neuve.
  const { espion: autre } = monde();
  const s2 = creerSeance({ indexedDB: autre, stockage: null, maintenant: horloge() });
  await s2.demarrer();
  const bilan = await s2.importer(texte);
  assert.equal(bilan.rencontre, true);
  assert.deepEqual(JSON.parse(JSON.stringify(s2.etat)), JSON.parse(JSON.stringify(s.etat)));
  assert.deepEqual((await s2.versions()).map(v => v.reason), ['avant-import']);

  // Refus d'un fichier de Warhammer ou de Cthulhu (avec ou sans nom de jeu) : le message nomme le jeu, rien ne change.
  const avant = JSON.stringify(s2.etat);
  const cthulhu = JEUX.find(j => j.id === 'cthulhu');
  const warhammer = JSON.stringify({ schemaVersion: 4, reserve: [], combat: { participants: [] } });
  await assert.rejects(s2.importer(warhammer), /sauvegarde de Warhammer, pas de L’Ombre du Seigneur Démon : ouvrez-le depuis Warhammer/);
  await assert.rejects(s2.importer(JSON.stringify({ format: FORMAT_FICHIER, formatVersion: 1, jeu: 'warhammer', nomJeu: 'Warhammer', contenu: {} })), /sauvegarde de Warhammer/);
  await assert.rejects(s2.importer(JSON.stringify({ format: FORMAT_FICHIER, formatVersion: 1, jeu: 'cthulhu', nomJeu: cthulhu.nom, contenu: {} })), new RegExp(`sauvegarde de ${cthulhu.nom}`));
  // Autres refus, en français : ni JSON, ni sauvegarde de l'outil, version trop récente, contenu illisible.
  await assert.rejects(s2.importer('pas du json'), /JSON invalide/);
  await assert.rejects(s2.importer(JSON.stringify({ au: 'hasard' })), /n’est pas une sauvegarde de l’Outil MJ/);
  await assert.rejects(s2.importer(JSON.stringify({ ...fichier, formatVersion: 99 })), /version plus récente/);
  await assert.rejects(s2.importer(JSON.stringify({ ...fichier, contenu: { reserve: { profils: [{ nom: '' }] }, rencontre: null } })), /obligatoire/);
  assert.equal(JSON.stringify(s2.etat), avant, 'un refus ne change rien');

  // Warhammer refuse aussi un fichier de L’Ombre : sa lecture exige `reserve` et `combat` en premier niveau.
  assert.throws(() => migrateSnapshot(JSON.parse(texte)), /incomplète|invalide/);
  s.fermer(); s2.fermer();
});

test('jeuDuFichier : reconnaît L’Ombre, Imperium, Cthulhu, Warhammer (avec ou sans nom de jeu) et refuse le reste', () => {
  assert.equal(jeuDuFichier({ format: FORMAT_FICHIER, jeu: 'ombre' }).id, 'ombre');
  assert.equal(jeuDuFichier({ format: FORMAT_FICHIER, jeu: 'imperium' }).id, 'imperium');
  assert.equal(jeuDuFichier({ format: FORMAT_FICHIER, jeu: 'cthulhu' }).id, 'cthulhu');
  assert.equal(jeuDuFichier({ schemaVersion: 4, reserve: [], combat: {} }).id, 'warhammer');
  for (const v of [null, [], 'texte', 12, {}, { reserve: [] }]) assert.equal(jeuDuFichier(v), null);
  assert.ok(JEUX.some(j => j.id === 'ombre' && j.base === JEU.base && j.prefixe === 'ombre.' && j.publie === false && j.page === './ombre/'));
});

test('sauvegarde illisible : gardée en version précédente, la séance repart de la réserve de départ', async () => {
  const { idb, espion } = monde();
  const p = createPersistence({ indexedDB: idb, dbName: JEU.base, contextId: 'local' });
  await p.saveAtomic({ state: { version: 1, reserve: { profils: 'cassé' }, rencontre: null } });
  p.close();
  const s = creerSeance({ indexedDB: espion, stockage: null, maintenant: horloge() });
  assert.equal(await s.demarrer(), 'illisible');
  assert.ok(trouverProfil(s.etat.reserve, 'gobelin'));
  assert.deepEqual((await s.versions()).map(v => v.reason), ['illisible']);
  s.fermer();
});

test('un état qui échoue (profil invalide) laisse la séance intacte et l’historique inchangé', async () => {
  const { espion } = monde();
  const s = creerSeance({ indexedDB: espion, stockage: null, maintenant: horloge() });
  await s.demarrer();
  const avant = JSON.stringify(s.etat);
  const r = s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, { nom: '', kind: 'PJ' }) }));
  assert.equal(r.change, false);
  assert.match(r.erreur.message, /nom est obligatoire/);
  assert.equal(JSON.stringify(s.etat), avant);
  assert.equal(s.peutAnnuler(), false);
  s.fermer();
});

