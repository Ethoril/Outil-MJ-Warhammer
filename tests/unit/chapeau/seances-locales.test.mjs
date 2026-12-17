// Contrats des séances avant extraction. Chaque cas conserve ses propres bases synthétiques.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBDatabase, IDBFactory } from 'fake-indexeddb';
import { createPersistence } from '../../../js/core/persistence.js';
import { createStore } from '../../../js/core/store.js';
import { userMessage } from '../../../js/ui/messages.js';
import * as Cthulhu from '../../../cthulhu/app.js';
import * as Imperium from '../../../imperium/seance.js';
import * as Ombre from '../../../ombre/seance.js';
import * as C from '../../../cthulhu/rencontre.js';
import * as I from '../../../imperium/rencontre.js';
import * as O from '../../../ombre/rencontre.js';
import { activerSubtilite } from '../../../imperium/campagne.js';

const jeux = [
  { module: Cthulhu, id: 'cthulhu', composer: r => C.composerRencontre(r, ['goule']), commencer: C.commencerRound },
  { module: Imperium, id: 'imperium', composer: r => I.composerRencontre(r, ['ganger']), commencer: I.commencerRound },
  { module: Ombre, id: 'ombre', composer: r => O.composerRencontre(r, [{ profilId: 'gobelin' }]),
    commencer: r => O.commencerCombat(r, { d20: () => 12, d6: () => 2, d3: () => 2, lancer: () => 3 }) }
];
const json = x => JSON.parse(JSON.stringify(x));
const creer = (jeu, indexedDB, stockage = null) =>
  jeu.module.creerSeance({ indexedDB, stockage, maintenant: () => 1_700_000_000_000 });
const base = (jeu, indexedDB) =>
  createPersistence({ indexedDB, dbName: 'outil-mj-' + jeu.id + '-v1', contextId: 'local' });

function composerEtJouer(jeu, s) {
  const rencontre = jeu.composer(s.etat.reserve);
  assert.equal(s.agir('composition', etat => ({ ...etat, rencontre })).change, true);
  const attendue = jeu.commencer(rencontre);
  assert.equal(s.agir('round', etat => ({ ...etat, rencontre: jeu.commencer(etat.rencontre) })).change, true);
  assert.deepEqual(s.etat.rencontre, attendue);
  assert.ok(attendue.journal.length);
  return rencontre;
}

for (const jeu of jeux) {
  test(jeu.id + ' · commandes en file, reprise avec rétablissement et restauration d’une rencontre', async t => {
    const idb = new IDBFactory();
    const s = creer(jeu, idb);
    assert.equal(await s.demarrer(), 'neuve');
    const composee = composerEtJouer(jeu, s);
    const fichier = json(s.exporter());
    assert.deepEqual(fichier, {
      format: 'outil-mj-sauvegarde', formatVersion: 1, jeu: jeu.id, nomJeu: jeu.module.JEU.nom,
      exporteLe: '2023-11-14T22:13:20.000Z', contenu: json(s.etat)
    });
    assert.equal(s.annuler(), true);
    assert.deepEqual(json(s.etat.rencontre), json(composee));
    await s.attendre();
    assert.equal(s.etatSauvegarde().confirmee, 3);
    const historique = json(s.historique);
    s.fermer();
    const reprise = creer(jeu, idb);
    t.after(() => reprise.fermer());
    assert.equal(await reprise.demarrer(), 'reprise');
    assert.deepEqual(json(reprise.historique), historique);
    assert.equal(reprise.retablir(), true);
    assert.deepEqual(json(reprise.exporter()), fichier);
    // Archive v1 sans rencontre ni historique (ni campagne, pour Imperium).
    await reprise.importer(JSON.stringify({ ...fichier, contenu: { reserve: fichier.contenu.reserve } }));
    assert.equal(reprise.etat.rencontre, null);
    assert.equal(reprise.peutAnnuler(), false);
    assert.equal(reprise.peutRetablir(), false);
    const points = await reprise.versions();
    assert.deepEqual(points.map(p => p.reason), ['avant-import']);
    await reprise.restaurer(points[0].id);
    assert.deepEqual(json(reprise.exporter()), fichier);
    assert.equal(reprise.peutAnnuler(), false);
    assert.deepEqual((await reprise.versions()).map(p => p.reason).sort(), ['avant-import', 'avant-restauration']);
    const p = base(jeu, idb);
    t.after(() => p.close());
    const brut = await p.load();
    assert.equal(brut.version, 1);
    assert.deepEqual(json(brut.rencontre), fichier.contenu.rencontre);
  });

  test(jeu.id + ' · un fichier refusé préserve la base, les points et la commande à rétablir', async t => {
    const idb = new IDBFactory();
    const s = creer(jeu, idb);
    const p = base(jeu, idb);
    t.after(() => { p.close(); s.fermer(); });
    await s.demarrer();
    await s.effacer();
    const composition = composerEtJouer(jeu, s);
    assert.equal(s.annuler(), true);
    await s.attendre();
    const f = s.exporter();
    const lire = async () => ({ memoire: json(s.exporter()), historique: json(s.historique),
      suivi: s.etatSauvegarde(), disque: await p.load(), points: await p.listRestorePoints() });
    const avant = await lire();
    for (const [texte, motif] of [
      ['{', /JSON invalide/],
      [JSON.stringify({}), /pas une sauvegarde/],
      [JSON.stringify({ ...f, jeu: 'autre', nomJeu: 'Autre univers' }), /Autre univers/],
      [JSON.stringify({ ...f, contenu: { reserve: { profils: 'cassé' } } }), /réserve.*illisible/],
      [JSON.stringify({ ...f, contenu: { ...f.contenu, version: 2 } }), /version inconnue/],
      [JSON.stringify({ ...f, formatVersion: 0 }), /version absente/],
      [JSON.stringify({ ...f, formatVersion: 2 }), /version plus récente/],
      [JSON.stringify({ ...f, contenu: { ...f.contenu, rencontre: {} } }), /rencontre.*illisible/],
      [JSON.stringify({ reserve: [], combat: { participants: [] } }), /Warhammer/],
      ...jeux.filter(autre => jeu !== autre).map(autre => [
        JSON.stringify(creer(autre, idb).exporter()), new RegExp(autre.module.JEU.nom)
      ])
    ]) {
      await assert.rejects(s.importer(texte), motif);
      await s.attendre();
      assert.deepEqual(await lire(), avant);
    }
    assert.equal(s.retablir(), true);
    await s.attendre();
    assert.deepEqual(json((await p.load()).rencontre), json(jeu.commencer(composition)));
  });
}

test('Warhammer refuse les trois exports sans toucher à sa réserve ni écrire', async t => {
  const erreurs = t.mock.method(console, 'error', () => {});
  let ecritures = 0;
  const store = createStore({ persistence: {
    async load() { return null; }, async saveAtomic() { ecritures++; return { ok: true }; }
  } });
  await store.ready;
  await store.addProfile({ id: 'temoin', name: 'Témoin', hp: 10 });
  const avant = ecritures;
  for (const jeu of jeux) {
    const fichier = JSON.stringify(creer(jeu, new IDBFactory()).exporter());
    for (const action of ['previewImport', 'loadFromJSON']) {
      assert.throws(() => store[action](fichier), e => userMessage(e).includes(jeu.module.JEU.nom));
    }
    assert.equal(ecritures, avant);
    assert.deepEqual(JSON.parse(store.getFullJSON({ includeHistory: false })).reserve.map(p => p.id), ['temoin']);
  }
  for (const appel of erreurs.mock.calls) assert.match(String(appel.arguments[0]), /Erreur chargement/);
});

test('Une seule fabrique IndexedDB, préférences isolées, campagne seule durable et effacement limité', async t => {
  const idb = new IDBFactory();
  const valeurs = new Map();
  const stockage = { getItem: cle => valeurs.get(cle), setItem: (cle, valeur) => valeurs.set(cle, valeur) };
  const seances = jeux.map(jeu => creer(jeu, idb, stockage));
  t.after(() => seances.forEach(s => s.fermer()));
  await Promise.all(seances.map(s => s.demarrer()));
  seances.forEach((s, i) => s.definirPreference('repere', jeux[i].id));
  const [cthulhu, imperium, ombre] = seances;
  const campagneInitiale = json(imperium.etat.campagne);
  composerEtJouer(jeux[0], cthulhu);
  composerEtJouer(jeux[2], ombre);
  assert.equal(imperium.agir('subtilite', etat => ({ ...etat,
    campagne: activerSubtilite(etat.campagne, { actif: true, note: 7 }) })).change, true);
  await Promise.all(seances.map(s => s.attendre()));
  const avant = seances.map(s => json(s.exporter()));
  await cthulhu.effacer();
  for (const [i, jeu] of jeux.entries()) {
    const s = creer(jeu, idb, stockage);
    t.after(() => s.fermer());
    assert.equal(await s.demarrer(), 'reprise');
    assert.equal(s.preference('repere'), jeu.id);
    if (i === 0) assert.equal(s.etat.rencontre, null);
    else assert.deepEqual(json(s.exporter()), avant[i]);
    assert.deepEqual((await s.versions()).map(p => p.reason), i === 0 ? ['avant-effacement'] : []);
    if (jeu.id === 'imperium') {
      assert.equal(s.etat.campagne.subtilite.note, 7);
      assert.equal(s.annuler(), true);
      assert.deepEqual(json(s.etat.campagne), campagneInitiale);
      await s.attendre();
    }
  }
});

for (const jeu of jeux) {
  test(jeu.id + ' · v1 active sans historique et ancien point relus sans migration', async t => {
    const idb = new IDBFactory();
    const p = base(jeu, idb);
    const s = creer(jeu, idb);
    t.after(() => { p.close(); s.fermer(); });
    const reserve = json(s.etat.reserve);
    const rencontre = json(jeu.commencer(jeu.composer(reserve)));
    // Les rencontres v1 d'Imperium précèdent les options et les véhicules.
    if (jeu.id === 'imperium') {
      delete rencontre.vehicules;
      delete rencontre.options;
    }
    const ancien = { version: 1, reserve, rencontre };
    await p.saveAtomic({ state: ancien, restore: { reason: 'avant-import', state: { version: 1, reserve } } });
    const [point] = await p.listRestorePoints();
    assert.equal(await s.demarrer(), 'reprise');
    assert.deepEqual(await p.load(), ancien);
    assert.deepEqual(await p.listRestorePoints(), [point]);
    assert.equal(s.peutAnnuler(), false);
    assert.equal(s.peutRetablir(), false);
    const actif = json(s.exporter());
    assert.deepEqual(actif.contenu.rencontre, rencontre);
    assert.deepEqual(actif.contenu.reserve, reserve);
    if (jeu.id === 'imperium') assert.deepEqual(actif.contenu.campagne, json(jeu.module.etatDeDepart().campagne));

    await s.restaurer(point.id);
    assert.equal(s.etat.rencontre, null);
    const avant = (await p.listRestorePoints()).find(v => v.reason === 'avant-restauration');
    assert.deepEqual(json(avant.state.rencontre), rencontre);
    await s.importer(JSON.stringify({ ...actif, contenu: { reserve, rencontre } }));
    assert.deepEqual(json(s.exporter()), actif);
    assert.equal(s.peutAnnuler(), false);
    assert.deepEqual((await p.listRestorePoints()).find(v => v.id === point.id), point);
  });

  test(jeu.id + ' · échec de lecture IndexedDB, le travail en mémoire ne réécrit pas la base', async t => {
    const idb = new IDBFactory();
    const p = base(jeu, idb);
    const s = creer(jeu, idb);
    t.after(() => { p.close(); s.fermer(); });
    const reserve = s.etat.reserve;
    const ancien = { version: 1, reserve, rencontre: jeu.composer(reserve) };
    await p.saveAtomic({ state: ancien });
    const transaction = IDBDatabase.prototype.transaction;
    let panne = true, ecritures = 0;
    t.mock.method(IDBDatabase.prototype, 'transaction', function (noms, mode, ...suite) {
      if (mode === 'readwrite') ecritures++;
      if (panne && mode === 'readonly' && noms.includes('contexts')) {
        panne = false;
        throw new DOMException('Lecture refusée', 'UnknownError');
      }
      return transaction.call(this, noms, mode, ...suite);
    });
    await assert.rejects(s.demarrer(), /Lecture refusée/);
    composerEtJouer(jeu, s);
    await s.attendre();
    assert.equal(s.etatSauvegarde().disponible, false);
    assert.equal(s.etatSauvegarde().modifiee, true);
    assert.equal(ecritures, 0);
    assert.deepEqual(await p.load(), ancien);
    assert.deepEqual(await p.listRestorePoints(), []);
  });
}
