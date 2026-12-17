import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createPersistence } from '../../../js/core/persistence.js';
import { createStore } from '../../../js/core/store.js';
import { createSyncSession } from '../../../js/core/sync-session.js';
import { createSyncDocument } from '../../../js/core/sync-protocol.js';

const compte = 'account:temoin';
const futur = { schemaVersion: 5, combat: {}, reserve: [{ id: 'pj', name: 'Témoin' }], inconnu: ['à préserver'] };
const tour = () => new Promise(resolve => setImmediate(resolve));

async function banc(t, { avecSession = false, memeCompte = false } = {}) {
  const indexedDB = new IDBFactory();
  const bases = [];
  function factory(contextId) {
    const base = createPersistence({ indexedDB, dbName: 'essais', contextId });
    bases.push(base);
    return base;
  }
  const p = factory(compte);
  const session = avecSession ? { protocolVersion: 3, deviceId: 'exemple', baseRevision: 1, sequence: 1 } : undefined;
  await p.saveAtomic({ state: futur, session, restore: { reason: 'avant', state: { schemaVersion: 4 } } });
  const points = await p.listRestorePoints();
  const contexte = memeCompte ? compte : 'guest';
  const store = createStore({ storage: null, contextId: contexte, persistence: memeCompte ? p : factory(contexte), persistenceFactory: factory });
  t.after(() => { store.detachSync(); bases.forEach(b => b.close()); });
  t.mock.method(console, 'error', () => {});
  await store.ready;
  let ouvertures = 0;
  const operations = [];
  const handle = { contextId: compte, createSession(options) {
    ouvertures++;
    const s = createSyncSession({ ...options, transport: {
      async read() { return avecSession ? createSyncDocument({ schemaVersion: 4 }, { revision: 1 }) : null; },
      async transaction() { throw new Error('Écriture distante inattendue'); }
    } });
    const suivre = nom => opts => {
      const tache = s[nom](opts);
      operations.push(tache);
      return tache;
    };
    return { ...s, open: suivre('open'), reconcile: suivre('reconcile'), flush: suivre('flush') };
  } };
  const attendre = async () => {
    await store.attendreSauvegarde();
    await tour();
    // Une opération peut lancer la suivante avant de rendre la main.
    for (const tache of operations) await tache;
    await store.whenIdle();
  };
  const brancher = () => {
    store.attachSync(handle);
    return attendre();
  };
  return { p, points, session, store, brancher, attendre, ouvertures: () => ouvertures };
}

for (const options of [{ avecSession: false }, { avecSession: true }, { memeCompte: true }]) {
  const variante = options.memeCompte ? 'compte déjà sélectionné' : options.avecSession ? 'session existante' : 'première session';
  test('Compte illisible • aucune session ni réécriture après échec de lecture, ' + variante, async t => {
    const { p, points, session, store, brancher, ouvertures } = await banc(t, options);
    await brancher();
    assert.equal(store.etatSauvegarde().erreur?.details?.reason, 'version-future');
    assert.deepEqual(await p.load(), futur);
    assert.equal(ouvertures(), 0);
    assert.deepEqual(await p.readSession(), session ?? null);
    assert.deepEqual(await p.listRestorePoints(), points);
    // Une nouvelle notification d’authentification ne vaut pas relecture.
    await brancher();
    assert.equal((await store.retryHydration()).ok, false);
    assert.deepEqual(await p.load(), futur);
    assert.equal(ouvertures(), 0);
  });
}

for (const deconnexion of [false, true]) {
  test('Relecture réussie • ' + (deconnexion ? 'ne rattache jamais un compte déconnecté' : 'rattache une seule fois la session attendue'), async t => {
    const { p, store, brancher, attendre, ouvertures } = await banc(t);
    await brancher();
    assert.equal(ouvertures(), 0);
    await p.saveAtomic({ state: { schemaVersion: 4, combat: {}, reserve: [{ id: 'a', name: 'Garde', hp: 12, initiative: 30 }] } });
    const retry = store.retryHydration();
    if (deconnexion) store.detachSync();
    assert.equal((await retry).ok, true);
    await attendre();
    assert.equal(store.getProfile('a')?.name, 'Garde');
    assert.equal(ouvertures(), deconnexion ? 0 : 1);
  });
}

test('Une relecture du démarrage ne remplace jamais le compte ouvert entre-temps', async t => {
  t.mock.method(console, 'error', () => {});
  const attente = Promise.withResolvers();
  let premiere = true;
  const factory = id => ({ async load() {
    if (id !== 'guest') return { reserve: [{ id: 'a', name: 'Compte' }], combat: {} };
    if (premiere) { premiere = false; throw new Error('Lecture indisponible'); }
    return attente.promise;
  } });
  const store = createStore({ storage: null, persistence: factory('guest'), persistenceFactory: factory });
  assert.equal((await store.ready).ok, false);
  await tour();
  const reprise = store.retryHydration();
  const connexion = store.switchContext(compte);
  await tour();
  attente.resolve({ reserve: [{ id: 'g', name: 'Ancien' }], combat: {} });
  await Promise.all([reprise, connexion]);
  assert.equal(store.getProfile('g'), null);
  assert.equal(store.getProfile('a')?.name, 'Compte');
});
