import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indexedDB } from 'fake-indexeddb';
import { createPersistence } from '../../../js/core/persistence.js';
import { createStore } from '../../../js/core/store.js';
import { Profile } from '../../../js/core/models.js';
import { createSyncSession } from '../../../js/core/sync-session.js';
import { applyOperation, createSyncDocument } from '../../../js/core/sync-protocol.js';
const image = 'data:image/webp;base64,YWJj';
const makeStorage = () => { const data = new Map(); return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)) }; };
test('image conservée dans localStorage et duplication', () => {
  const storage = makeStorage();
  const store = createStore({ storage });
  store.addProfile(new Profile({ id: 'g', name: 'Gobelin', hp: 8, tokenImage: image }));
  store.duplicateProfile('g');
  assert.deepEqual(store.listProfiles().map(p => p.tokenImage), [image, image]);
  const reloaded = createStore({ storage });
  assert.deepEqual(reloaded.listProfiles().map(p => p.tokenImage), [image, image]);
  reloaded.updateProfile('g', { tokenImage: null });
  assert.equal(Object.hasOwn(reloaded.getProfile('g'), 'tokenImage'), false);
});
test('image conservée dans IndexedDB après réhydratation', async () => {
  const persistence = createPersistence({ indexedDB, dbName: 'lot2-images', contextId: 'guest' });
  const store = createStore({ storage: makeStorage(), persistence });
  await store.ready;
  await store.addProfile(new Profile({ id: 'g', name: 'Gobelin', hp: 8, tokenImage: image }));
  assert.equal((await persistence.load()).reserve[0].tokenImage, image);
  const reopened = createStore({ storage: makeStorage(), persistence });
  await reopened.ready;
  assert.equal(reopened.getProfile('g').tokenImage, image);
  persistence.close();
});
test('image conservée d’un poste à l’autre par la session de synchro', async t => {
  let racine = createSyncDocument({ schemaVersion: 4, reserve: [{ id: 'partie', name: 'Partie', hp: 10 }] }, { revision: 1 });
  const abonnes = new Set();
  const poste = async nom => {
    const contextId = 'account:images';
    const persistence = createPersistence({ indexedDB, dbName: `images-${nom}`, contextId });
    const store = createStore({ storage: null, persistence, contextId });
    t.after(() => { store.detachSync(); persistence.close(); });
    await store.ready;
    const transport = {
      subscribe(cb) { abonnes.add(cb); return () => abonnes.delete(cb); },
      read: async () => structuredClone(racine),
      async transaction(operation) {
        const { applied, document } = applyOperation(racine, operation);
        racine = structuredClone(document);
        for (const cb of abonnes) setTimeout(() => cb(structuredClone(racine)));
        return { status: applied ? 'committed' : 'aborted', root: structuredClone(racine) };
      }
    };
    store.attachSync({ contextId, createSession: options => createSyncSession({ ...options, transport }) });
    return store;
  };
  const jusqua = async (condition, quoi) => {
    for (let i = 0; i < 300; i++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); }
    assert.fail(`Attendu : ${quoi}`);
  };
  const a = await poste('a');
  await jusqua(() => a.getProfile('partie'), 'session ouverte');
  await a.addProfile(new Profile({ id: 'g', name: 'Gobelin', hp: 8, tokenImage: image }));
  await jusqua(() => racine.state.reserve.some(p => p.id === 'g'), 'profil envoyé');
  assert.equal(racine.state.reserve.find(p => p.id === 'g').tokenImage, image, 'image envoyée');
  const b = await poste('b');
  await jusqua(() => b.getProfile('g'), 'profil reçu à l’ouverture');
  assert.equal(b.getProfile('g').tokenImage, image, 'image reçue à l’ouverture');
  await a.addProfile(new Profile({ id: 'o', name: 'Orque', hp: 12, tokenImage: image }));
  await jusqua(() => b.getProfile('o'), 'profil reçu en cours de séance');
  assert.equal(b.getProfile('o').tokenImage, image, 'image reçue en cours de séance');
});
test('couleur du pion conservée au rechargement, effacée par un patch null (contrat §4, lot P2)', () => {
  const storage = makeStorage();
  const store = createStore({ storage });
  store.addProfile(new Profile({ id: 'e', name: 'Elysia', kind: 'PJ', hp: 12, tokenColor: '#B3262E' }));
  const reloaded = createStore({ storage });
  assert.equal(reloaded.getProfile('e').tokenColor, '#b3262e');
  reloaded.updateProfile('e', { tokenColor: '#2E9E6E' });
  assert.equal(reloaded.getProfile('e').tokenColor, '#2e9e6e');
  reloaded.updateProfile('e', { tokenColor: null });
  assert.equal(Object.hasOwn(reloaded.getProfile('e'), 'tokenColor'), false);
});
test('image choisie dans la bibliothèque conservée au rechargement, exclusive de l’image importée (images-pions T4)', () => {
  const chosen = 'maps/tokens/pnj/aubergiste.webp';
  const storage = makeStorage();
  const store = createStore({ storage });
  store.addProfile(new Profile({ id: 'a', name: 'Aubergiste', hp: 8, tokenLibraryImage: chosen }));
  store.duplicateProfile('a');
  const reloaded = createStore({ storage });
  assert.deepEqual(reloaded.listProfiles().map(p => p.tokenLibraryImage), [chosen, chosen]);
  reloaded.updateProfile('a', { tokenImage: image });
  assert.equal(reloaded.getProfile('a').tokenImage, image);
  assert.equal(Object.hasOwn(reloaded.getProfile('a'), 'tokenLibraryImage'), false, 'l’image importée retire l’image choisie');
  reloaded.updateProfile('a', { tokenLibraryImage: chosen });
  assert.equal(reloaded.getProfile('a').tokenLibraryImage, chosen);
  assert.equal(Object.hasOwn(reloaded.getProfile('a'), 'tokenImage'), false, 'et inversement');
  reloaded.updateProfile('a', { tokenLibraryImage: null });
  assert.equal(Object.hasOwn(createStore({ storage }).getProfile('a'), 'tokenLibraryImage'), false);
});
