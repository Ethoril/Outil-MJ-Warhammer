// Commande lancée pendant l'ouverture de la session et enregistrée une fois la session en service : elle doit partir
// d'elle-même, sans attendre la modification suivante, et sans écraser ce que l'autre poste a écrit entre-temps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createPersistence } from '../../../js/core/persistence.js';
import { createStore } from '../../../js/core/store.js';
import { createSyncSession } from '../../../js/core/sync-session.js';
import { applyOperation, createSyncDocument } from '../../../js/core/sync-protocol.js';

const contextId = 'account:test';
const profil = (id, hp = 12) => ({ id, name: id, hp, initiative: 30 });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function jusqua(condition, quoi) {
  for (let i = 0; i < 200; i++) { if (await condition()) return; await pause(5); }
  assert.fail('Attendu : ' + quoi);
}

// `lecture` : numéro de la lecture distante retenue (1 à l'ouverture, 2 pendant la réconciliation).
// `retenir()` : la prochaine écriture d'une commande attend `liberer()` ; les écritures de la session passent.
async function poste(t, { lecture = 2 } = {}) {
  const base = createPersistence({ indexedDB: new IDBFactory(), contextId });
  const debut = Promise.withResolvers(), suite = Promise.withResolvers(), ouverte = Promise.withResolvers();
  let verrou = null, retenue = null, racine = createSyncDocument({ schemaVersion: 4, reserve: [profil('partie')] }, { revision: 1 });
  let lectures = 0, conflits = 0;
  const envois = [];
  const persistence = { ...base, async saveAtomic(options) {
    if (verrou && !options.session) {
      const attente = verrou; verrou = null; retenue.resolve();
      await attente.promise;
    }
    return base.saveAtomic(options);
  } };
  const transport = {
    subscribe: () => () => {},
    async read() {
      if (++lectures === lecture) { debut.resolve(); await suite.promise; }
      return racine;
    },
    async transaction(operation) {
      envois.push(operation);
      const resultat = applyOperation(racine, operation);
      racine = resultat.document;
      return { status: resultat.applied ? 'committed' : 'aborted', root: racine };
    }
  };
  const store = createStore({ storage: null, persistence, contextId });
  t.after(() => { suite.resolve(); store.detachSync(); base.close(); });
  await store.ready;
  store.attachSync({ contextId, createSession(options) {
    const session = createSyncSession({ ...options, transport, onConflict(c) { conflits++; options.onConflict(c); } });
    return { ...session, reconcile: params => session.reconcile(params).finally(() => setTimeout(ouverte.resolve, 20)) };
  } });
  await debut.promise;
  return {
    store, base, envois, ouverte: ouverte.promise, reprendre: suite.resolve,
    conflits: () => conflits, racine: () => racine,
    retenir() { const v = Promise.withResolvers(); verrou = v; retenue = Promise.withResolvers(); return { liberer: v.resolve, atteinte: retenue.promise }; }
  };
}
const partie = document => document.state.reserve.find(p => p.id === 'partie');

test('PV changés pendant l’ouverture, écriture lente finie après → envoyés sans autre modification', async t => {
  const p = await poste(t);
  assert.equal(p.store.listProfiles()[0].id, 'partie');
  const ecriture = p.retenir();
  const commande = p.store.updateProfile('partie', { hp: 5 });
  await ecriture.atteinte;
  p.reprendre();
  await p.ouverte;
  assert.deepEqual(p.envois, []);
  ecriture.liberer();
  await commande;
  await jusqua(() => partie(p.racine()).hp === 5, 'les PV sur le distant');
  assert.equal(p.envois.length, 1);
  assert.equal(p.conflits(), 0);
  await jusqua(async () => (await p.base.listOutbox()).length === 0, 'file vide');
  const local = await p.base.load();
  assert.equal(partie({ state: local }).hp, 5);
  assert.ok(!local.syncPending);
});

for (const geste of ['undo', 'redo']) {
  test(`${geste} lancé pendant l’ouverture, écriture finie après → envoyé`, async t => {
    const p = await poste(t);
    await p.store.updateProfile('partie', { hp: 5 });
    if (geste === 'redo') await p.store.undo();
    const ecriture = p.retenir();
    const commande = p.store[geste]();
    await ecriture.atteinte;
    p.reprendre();
    await p.ouverte;
    ecriture.liberer();
    await commande;
    await jusqua(() => partie(p.racine()).hp === (geste === 'undo' ? 12 : 5) && p.envois.length === 2, 'l’état annulé ou rétabli sur le distant');
    assert.equal(p.conflits(), 0);
  });
}

test('Commande calculée avant la réception de la partie, enregistrée après → conflit, rien n’est écrasé', async t => {
  const p = await poste(t, { lecture: 1 });
  const ecriture = p.retenir();
  const commande = p.store.addProfile(profil('local'));
  await ecriture.atteinte;
  p.reprendre();
  await p.ouverte;
  ecriture.liberer();
  await commande;
  await jusqua(() => p.conflits() > 0, 'un conflit');
  assert.deepEqual(p.racine().state.reserve.map(r => r.id), ['partie']);
  assert.deepEqual(p.store.listProfiles().map(r => r.id), ['local']);
});

test('Rencontre « test » lancée pendant l’ouverture → la scène d’essai ne part jamais, la partie de côté part', async t => {
  const p = await poste(t);
  await p.store.updateProfile('partie', { hp: 5 });
  await p.store.saveEncounter({ id: 'essai', name: 'test', entries: [], participants: [] });
  await p.store.launchEncounter('essai');
  assert.equal(p.store.getActiveScene()?.title, 'test');
  p.reprendre();
  await p.ouverte;
  await jusqua(() => p.envois.length > 0, 'l’envoi de la partie');
  assert.ok(p.envois.every(e => e.state.activeScene?.title !== 'test'));
  assert.equal(partie(p.racine()).hp, 5);
  assert.notEqual((await p.base.load()).activeScene?.title, 'test');
  const envois = p.envois.length;
  await p.store.undo();
  assert.equal(p.store.getActiveScene(), null);
  await pause(50);
  assert.equal(p.envois.length, envois);
});

test('PV changés pendant le règlement d’un conflit → envoyés à la suite du choix', async t => {
  const p = await poste(t, { lecture: 1 });
  await p.store.addProfile(profil('local'));
  p.reprendre();
  await p.ouverte;
  assert.equal(p.conflits(), 1);
  const reglement = p.store.resolveSyncLocal();
  await p.store.updateProfile('local', { hp: 5 });
  await reglement;
  await jusqua(() => p.racine().state.reserve[0].hp === 5, 'les PV sur le distant');
  assert.equal(p.conflits(), 1);
});
