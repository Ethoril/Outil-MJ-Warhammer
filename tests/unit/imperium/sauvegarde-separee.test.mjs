// Imperium Maledictum (lot I6) : sauvegarde séparée de celle de Warhammer et de Cthulhu. Une séance complète sur
// fake-indexeddb et un faux localStorage : aucune base ni clé « wfrp* » ni « cthulhu.* » n'est lue, écrite ni supprimée,
// une base Warhammer préexistante reste identique, et un fichier d'un jeu est refusé par les deux autres.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createPersistence } from '../../../js/core/persistence.js';
import { migrateSnapshot } from '../../../js/core/migrations.js';
import { JEUX } from '../../../js/core/jeux.js';
import {
  creerSeance, terminerRencontre, jeuDuFichier, remplacerProfil, lireCompetences, ecrireCompetences, FORMAT_FICHIER, JEU
} from '../../../imperium/seance.js';
import { creerReserve, ajouterProfil, modifierProfil, trouverProfil } from '../../../imperium/profils.js';
import * as C from '../../../imperium/campagne.js';
import * as R from '../../../imperium/rencontre.js';

/** PJ de test : Caractéristiques CC CT F E Ag Int Per FM Soc toutes renseignées (obligatoires, p. 50), armes de la réserve de départ. */
const SORA = { nom: 'Sœur Sora', kind: 'PJ', carac: { CC: 40, CT: 40, F: 35, E: 45, Ag: 40, Int: 40, Per: 40, FM: 30, Soc: 40 },
  competences: { Mêlée: 45, Tir: 40, Discipline: 50 }, armes: ['epee', 'pistolet-laser'], resolution: 2, destinMax: 3 };

/** Dés constants : tout d100 vaut 30, toute expression de dés vaut 3. */
const des = { d100: () => ({ jet: 30, candidats: [30] }), lancer: e => (/^[+-]?\d+$/.test(String(e).trim()) ? Number(e) : 3) };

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

// Clôture de la rencontre. Chaque parcours part d'une séance indépendante, avec la même décision en attente.
const SUIVI_SORA = {
  blessures: 5, destin: 2, destinBrule: 1, corruption: 3,
  critiques: [{ id: 'main-decoupee', nom: 'Main découpée', localisation: 'bras-g', severite: 4, traitee: false,
    traitementRequis: true, mortImmediate: false, blessure: null, page: 359 }],
  etats: [{ id: 'hemorragique', niveau: 'mineur' }],
  mutations: ['brute-boursouflee'], malignites: ['fascination-morbide'], perilsTech: ['esprit-de-fer']
};

async function ouvrirSeance(t, indexedDB = new IDBFactory(), attendu = 'neuve') {
  const s = creerSeance({ indexedDB, stockage: null, maintenant: horloge() });
  t.after(async () => { await s.attendre(); s.fermer(); });
  assert.equal(await s.demarrer(), attendu);
  return s;
}

function preparerRencontre(s) {
  const reserve = ajouterProfil(s.etat.reserve, SORA);
  let campagne = C.definirPatronPredefini(s.etat.campagne);
  campagne = C.ajusterInfluencePatron(campagne, 'administratum', 1, 'Rapport remis');
  campagne = C.ajusterInfluencePersonnelle(campagne, 'soeur-sora', 'mechanicus', -2, 'Enquête');
  campagne = C.ajouterContact(campagne, { persoId: 'soeur-sora', nom: 'Informateur', factionId: 'mechanicus', role: 'Archiviste', secret: true });
  campagne = C.tirerEvenementEntreMissions(campagne, { jet: 27 });
  campagne = C.appliquerChecklistSubtilite(C.activerSubtilite(campagne), { preuves: true });
  const rencontre = R.commencerRound(R.composerRencontre(reserve, ['soeur-sora', 'ganger', 'ganger']));
  assert.equal(rencontre.enAttente.type, 'egalite-init');
  Object.assign(rencontre.participants.find(p => p.id === 'soeur-sora'), structuredClone(SUIVI_SORA));
  s.agir('preparation', () => ({ reserve, campagne, rencontre }));
  return structuredClone(s.etat);
}

function verifierCloture(etat, avant, suivi = SUIVI_SORA) {
  assert.equal(etat.rencontre, null);
  assert.deepEqual(etat.campagne, avant.campagne);
  const reserveAttendue = structuredClone(avant.reserve);
  trouverProfil(reserveAttendue, 'soeur-sora').suivi = suivi;
  assert.deepEqual(etat.reserve, reserveAttendue, 'seul le suivi de la PJ a changé, aucun report sur le Ganger');
}

test('Terminer : campagne et suivi complet après écriture locale, rechargement, export et recomposition', async t => {
  const base = new IDBFactory();
  const s = await ouvrirSeance(t, base);
  const avant = preparerRencontre(s);
  assert.deepEqual(s.agir('fin-rencontre', terminerRencontre), { change: true, erreur: null });
  verifierCloture(s.etat, avant);
  await s.attendre();
  const reprise = await ouvrirSeance(t, base, 'reprise');
  verifierCloture(reprise.etat, avant);
  verifierCloture(JSON.parse(JSON.stringify(reprise.exporter())).contenu, avant);
  const r = R.composerRencontre(reprise.etat.reserve, ['soeur-sora', 'cultiste']);
  const sora = r.participants.find(p => p.id === 'soeur-sora');
  for (const [champ, valeur] of Object.entries(SUIVI_SORA)) assert.deepEqual(sora[champ], valeur, champ);

  // Deuxième rencontre, clôturée avant le premier round après avoir ôté un état.
  jouer(reprise, 'composition', () => r);
  jouer(reprise, 'retirer-etat', rencontre => R.retirerEtat(rencontre, { id: 'soeur-sora', etat: 'hemorragique' }));
  assert.equal(reprise.etat.rencontre.round, 0);
  assert.equal(reprise.agir('fin-rencontre', terminerRencontre).change, true);
  verifierCloture(reprise.etat, avant, { ...SUIVI_SORA, etats: [] });
});

test('Terminer deux fois : un seul report, annulable et rétablissable après rechargement', async t => {
  const base = new IDBFactory();
  const s = await ouvrirSeance(t, base);
  const avant = preparerRencontre(s);
  assert.equal(s.agir('fin-rencontre', terminerRencontre).change, true);
  const doublon = s.agir('fin-rencontre', terminerRencontre);
  assert.equal(doublon.change, false);
  assert.match(doublon.erreur.message, /Aucune rencontre/);
  await s.attendre();
  const reprise = await ouvrirSeance(t, base, 'reprise');
  assert.equal(reprise.annuler(), true);
  assert.deepEqual(reprise.etat, avant, 'réserve, campagne, tour, journal et décision en attente');
  assert.equal(reprise.retablir(), true);
  verifierCloture(reprise.etat, avant);
  await reprise.attendre();
  verifierCloture((await ouvrirSeance(t, base, 'reprise')).etat, avant);
});

test('Fichier après clôture : import sans historique et restauration indépendante de la séance remplacée', async t => {
  const source = await ouvrirSeance(t);
  const avant = preparerRencontre(source);
  source.agir('fin-rencontre', terminerRencontre);
  const texte = JSON.stringify(source.exporter());
  const base = new IDBFactory();
  const vierge = await ouvrirSeance(t, base);
  assert.equal((await vierge.importer(texte)).rencontre, false);
  const reprise = await ouvrirSeance(t, base, 'reprise');
  verifierCloture(reprise.etat, avant);
  assert.equal(reprise.peutAnnuler(), false);
  assert.equal(reprise.peutRetablir(), false);

  const autre = await ouvrirSeance(t);
  preparerRencontre(autre);
  autre.agir('subtilite', etat => ({ ...etat, campagne: C.ajusterSubtilite(etat.campagne, -1, 'Témoins') }));
  const remplacee = structuredClone(autre.etat);
  assert.notDeepEqual(remplacee.campagne, avant.campagne);
  await autre.importer(texte);
  verifierCloture(autre.etat, avant);
  assert.equal(autre.peutAnnuler(), false);
  const [point] = await autre.versions();
  assert.equal(point.reason, 'avant-import');
  await autre.restaurer(point.id);
  assert.deepEqual(autre.etat, remplacee);
});

test('Terminer avant le premier round sans PJ : ni report ni perte de campagne', async t => {
  const s = await ouvrirSeance(t);
  const avant = preparerRencontre(s);
  jouer(s, 'composition', () => R.composerRencontre(s.etat.reserve, ['ganger', 'cultiste']));
  assert.equal(s.etat.rencontre.round, 0);
  assert.equal(s.agir('fin-rencontre', terminerRencontre).change, true);
  assert.deepEqual(s.etat, { ...avant, rencontre: null });
});

test('Report impossible : la rencontre reste ouverte et l’historique intact', async t => {
  const s = await ouvrirSeance(t);
  const invalide = preparerRencontre(s);
  // Simuler une réserve défectueuse : modifierProfil refuse le report sur un profil sans nom.
  trouverProfil(invalide.reserve, 'soeur-sora').nom = '';
  s.agir('reserve-invalide', () => invalide);
  const avant = structuredClone(s.etat);
  const historique = structuredClone(s.historique);
  const resultat = s.agir('fin-rencontre', terminerRencontre);
  assert.equal(resultat.change, false);
  assert.match(resultat.erreur.message, /nom est obligatoire/);
  assert.deepEqual(s.etat, avant);
  assert.deepEqual(s.historique, historique);
});

test('I6 : une séance complète (créer, jouer, annuler, recharger, nouvelle rencontre, effacer) ne touche aucun nom de Warhammer ni de Cthulhu', async () => {
  const { idb, espion, ouvertes } = monde();
  await ecrireBaseWarhammer(idb);
  const wfrpAvant = await contenuDeLaBase(idb, 'wfrp-persistence-v2');
  const stockage = faussStockage({ 'wfrp.schema': '4', 'wfrp.theme': 'sombre', 'wfrp.sidePanel': 'ferme', 'cthulhu.jets-saisis': '1' });
  const avantStockage = { ...stockage.contenu() };
  stockage.acces.length = 0;

  const s = creerSeance({ indexedDB: espion, stockage, maintenant: horloge() });
  assert.equal(await s.demarrer(), 'neuve');
  assert.equal(JEU.base, 'outil-mj-imperium-v1');
  assert.ok(trouverProfil(s.etat.reserve, 'serviteur'), 'la réserve de départ contient les PNJ des livres');
  s.definirPreference('jets-saisis', '1');
  assert.equal(s.preference('jets-saisis'), '1');

  // Créer, composer, jouer.
  assert.equal(s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, SORA) })).change, true);
  assert.equal(s.agir('composition', etat => ({ ...etat, rencontre: R.composerRencontre(etat.reserve, ['soeur-sora', 'ganger']) })).change, true);
  jouer(s, 'round', (r, d) => R.commencerRound(r, {}, d));
  jouer(s, 'tour', (r, d) => R.passerTour(r, d));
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
  s2.agir('fin-rencontre', terminerRencontre);
  assert.equal(s2.etat.rencontre, null);
  assert.notEqual(trouverProfil(s2.etat.reserve, 'soeur-sora').suivi, null);
  s2.agir('composition', etat => ({ ...etat, rencontre: R.composerRencontre(etat.reserve, ['soeur-sora', 'cultiste']) }));
  assert.equal(s2.etat.rencontre.participants.length, 2);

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
  assert.deepEqual([...new Set(ouvertes)], ['outil-mj-imperium-v1']);
  assert.deepEqual((await idb.databases()).map(d => d.name).sort(), ['outil-mj-imperium-v1', 'wfrp-persistence-v2']);
  assert.deepEqual(await contenuDeLaBase(idb, 'wfrp-persistence-v2'), wfrpAvant);
  assert.ok(stockage.acces.length > 0);
  assert.deepEqual([...new Set(stockage.acces)].filter(cle => !cle.startsWith('imperium.')), [], 'seules des clés « imperium. » sont touchées');
  assert.deepEqual(Object.fromEntries(Object.entries(stockage.contenu()).filter(([cle]) => !cle.startsWith('imperium.'))), avantStockage);
  s.fermer(); s2.fermer();
});

test('I6 : la base Imperium garde sa séance quand la base Warhammer est écrite ou vidée, et inversement', async () => {
  const { idb, espion } = monde();
  const s = creerSeance({ indexedDB: espion, stockage: faussStockage(), maintenant: horloge() });
  await s.demarrer();
  s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, SORA) }));
  await s.attendre();
  const imperiumAvant = await contenuDeLaBase(idb, 'outil-mj-imperium-v1');
  await ecrireBaseWarhammer(idb);
  const wm = createPersistence({ indexedDB: idb, dbName: 'wfrp-persistence-v2', contextId: 'guest' });
  await wm.clearContext();
  wm.close();
  assert.deepEqual(await contenuDeLaBase(idb, 'outil-mj-imperium-v1'), imperiumAvant, 'effacer Warhammer ne touche pas Imperium');
  await ecrireBaseWarhammer(idb);
  const wfrpAvant = await contenuDeLaBase(idb, 'wfrp-persistence-v2');
  await s.effacer();
  assert.deepEqual(await contenuDeLaBase(idb, 'wfrp-persistence-v2'), wfrpAvant, 'effacer Imperium ne touche pas Warhammer');
  s.fermer();
});

test('I6 : export et import d’Imperium ; un fichier de Warhammer ou de Cthulhu est refusé en nommant le jeu', async () => {
  const { espion } = monde();
  const s = creerSeance({ indexedDB: espion, stockage: null, maintenant: horloge() });
  await s.demarrer();
  s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, SORA) }));
  s.agir('composition', etat => ({ ...etat, rencontre: R.composerRencontre(etat.reserve, ['soeur-sora', 'ganger']) }));
  const fichier = s.exporter();
  assert.equal(fichier.format, FORMAT_FICHIER);
  assert.equal(fichier.jeu, 'imperium');
  assert.equal(fichier.nomJeu, 'Imperium Maledictum');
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
  await assert.rejects(s2.importer(warhammer), /sauvegarde de Warhammer, pas de Imperium Maledictum : ouvrez-le depuis Warhammer/);
  await assert.rejects(s2.importer(JSON.stringify({ format: FORMAT_FICHIER, formatVersion: 1, jeu: 'warhammer', nomJeu: 'Warhammer', contenu: {} })), /sauvegarde de Warhammer/);
  await assert.rejects(s2.importer(JSON.stringify({ format: FORMAT_FICHIER, formatVersion: 1, jeu: 'cthulhu', nomJeu: cthulhu.nom, contenu: {} })), new RegExp(`sauvegarde de ${cthulhu.nom}`));
  // Autres refus, en français : ni JSON, ni sauvegarde de l'outil, version trop récente, contenu illisible.
  await assert.rejects(s2.importer('pas du json'), /JSON invalide/);
  await assert.rejects(s2.importer(JSON.stringify({ au: 'hasard' })), /n’est pas une sauvegarde de l’Outil MJ/);
  await assert.rejects(s2.importer(JSON.stringify({ ...fichier, formatVersion: 99 })), /version plus récente/);
  await assert.rejects(s2.importer(JSON.stringify({ ...fichier, contenu: { reserve: { profils: [{ nom: '' }], armes: {} }, rencontre: null } })), /obligatoire/);
  assert.equal(JSON.stringify(s2.etat), avant, 'un refus ne change rien');

  // Warhammer refuse aussi un fichier d’Imperium : sa lecture exige `reserve` et `combat` en premier niveau.
  assert.throws(() => migrateSnapshot(JSON.parse(texte)), /incomplète|invalide/);
  s.fermer(); s2.fermer();
});

test('jeuDuFichier : reconnaît Imperium, Cthulhu, Warhammer (avec ou sans nom de jeu) et refuse le reste', () => {
  assert.equal(jeuDuFichier({ format: FORMAT_FICHIER, jeu: 'imperium' }).id, 'imperium');
  assert.equal(jeuDuFichier({ format: FORMAT_FICHIER, jeu: 'imperium', nomJeu: 'Imperium Maledictum' }).nom, 'Imperium Maledictum');
  assert.equal(jeuDuFichier({ format: FORMAT_FICHIER, jeu: 'cthulhu' }).id, 'cthulhu');
  assert.equal(jeuDuFichier({ schemaVersion: 4, reserve: [], combat: {} }).id, 'warhammer');
  for (const v of [null, [], 'texte', 12, {}, { reserve: [] }]) assert.equal(jeuDuFichier(v), null);
  assert.ok(JEUX.some(j => j.id === 'imperium' && j.base === JEU.base && j.prefixe === 'imperium.'));
});

test('sauvegarde illisible : gardée en version précédente, la séance repart de la réserve de départ', async () => {
  const { idb, espion } = monde();
  const p = createPersistence({ indexedDB: idb, dbName: JEU.base, contextId: 'local' });
  await p.saveAtomic({ state: { version: 1, reserve: { profils: 'cassé' }, rencontre: null } });
  p.close();
  const s = creerSeance({ indexedDB: espion, stockage: null, maintenant: horloge() });
  assert.equal(await s.demarrer(), 'illisible');
  assert.ok(trouverProfil(s.etat.reserve, 'serviteur'));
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

for (const suivi of [null, { blessures: 4, destin: 2 }]) {
  test(`un PJ ${suivi ? 'avec' : 'sans'} suivi reste PJ en modification et en remplacement`, () => {
    const sora = { ...SORA, armes: [], suivi };
    const reserve = ajouterProfil(creerReserve(), sora);
    const avant = structuredClone(reserve);
    for (const kind of ['PNJ', null, undefined]) {
      assert.throws(() => modifierProfil(reserve, 'soeur-sora', { kind }), /PJ.*PNJ/);
      assert.throws(() => remplacerProfil(reserve, 'soeur-sora', { ...sora, kind }), /PJ.*PNJ/);
    }
    assert.deepEqual(reserve, avant);
    const modifie = modifierProfil(reserve, 'soeur-sora', { nom: 'Sora Iax' });
    assert.equal(trouverProfil(modifie, 'soeur-sora').kind, 'PJ');
    assert.deepEqual(trouverProfil(modifie, 'soeur-sora').suivi, suivi);
  });
}

test('modifier un profil : une compétence retirée disparaît, le rang et le suivi sont gardés ; compétences saisies en lignes', () => {
  let reserve = ajouterProfil(ajouterProfil((creerSeance({ indexedDB: new IDBFactory(), stockage: null }).etat.reserve), SORA), { ...SORA, nom: 'Vesper Kade' });
  reserve = { ...reserve, profils: reserve.profils.map(p => (p.id === 'soeur-sora' ? { ...p, suivi: { blessures: 3, critiques: [], destin: 2, destinBrule: 0, etats: [] } } : p)) };
  const rang = reserve.profils.findIndex(p => p.id === 'soeur-sora');
  const modifie = remplacerProfil(reserve, 'soeur-sora', { ...SORA, nom: 'Sora Iax', competences: lireCompetences('Tir 45\nMêlée : 35 %') });
  assert.equal(modifie.profils.findIndex(p => p.id === 'soeur-sora'), rang);
  const h = trouverProfil(modifie, 'soeur-sora');
  assert.equal(h.nom, 'Sora Iax');
  assert.deepEqual(h.competences, { Tir: 45, 'Mêlée': 35 });
  assert.equal(h.suivi.blessures, 3);
  assert.equal(trouverProfil(reserve, 'soeur-sora').nom, 'Sœur Sora', 'la réserve d’origine est intacte');
  assert.throws(() => remplacerProfil(reserve, 'absent', SORA), /introuvable/);
  assert.throws(() => remplacerProfil(reserve, 'soeur-sora', { ...SORA, nom: '' }), /nom est obligatoire/);
  assert.throws(() => lireCompetences('Tir beaucoup'), /illisible/);
  assert.equal(ecrireCompetences({ Tir: 45, 'Mêlée': 35 }), 'Tir : 45\nMêlée : 35');
});

test('I6, sens inverse : Warhammer et Cthulhu refusent un fichier exporté par Imperium en nommant le jeu, sans rien changer', async () => {
  const { createStore } = await import('../../../js/core/store.js');
  const { userMessage } = await import('../../../js/ui/messages.js');
  const { creerSeance: creerSeanceCthulhu } = await import('../../../cthulhu/app.js');
  const { espion } = monde();
  const s = creerSeance({ indexedDB: espion, stockage: null, maintenant: horloge() });
  await s.demarrer();
  s.agir('profil-cree', etat => ({ ...etat, reserve: ajouterProfil(etat.reserve, SORA) }));
  const texte = JSON.stringify(s.exporter());
  s.fermer();

  // Warhammer (Store) : le message nomme le jeu du fichier, aucune écriture.
  let ecritures = 0;
  const persistence = {
    async load() { return null; },
    async saveAtomic() { ecritures++; return { ok: true }; }
  };
  const store = createStore({ persistence });
  await store.ready;
  await store.addProfile({ id: 'garde', name: 'Garde', hp: 12 });
  const avant = ecritures;
  for (const entree of [texte, JSON.parse(texte)]) {
    assert.throws(() => store.previewImport(entree), erreur => /vient de Imperium Maledictum/.test(userMessage(erreur)),
      'le message nomme le jeu du fichier');
    assert.throws(() => store.loadFromJSON(entree), erreur => /vient de Imperium Maledictum/.test(userMessage(erreur)));
  }
  assert.equal(ecritures, avant, 'le refus n’écrit rien');
  assert.deepEqual([...JSON.parse(store.getFullJSON({ includeHistory: false })).reserve.map(p => p.id)], ['garde']);

  // Cthulhu (sa propre séance) : l’import refuse le fichier en nommant Imperium Maledictum.
  const { espion: espionC } = monde();
  const sc = creerSeanceCthulhu({ indexedDB: espionC, stockage: null, maintenant: horloge() });
  await sc.demarrer();
  await assert.rejects(sc.importer(texte), /sauvegarde de Imperium Maledictum, pas de L’Appel de Cthulhu/);
  sc.fermer();
});
