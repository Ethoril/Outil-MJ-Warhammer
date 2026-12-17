import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createStore } from '../../../js/core/store.js';
import { createPersistence } from '../../../js/core/persistence.js';

const profil = { id: 'p', name: 'Garde', hp: 12, initiative: 30 };

test('le point avant import inclut la dernière commande déjà demandée', async t => {
  const persistence = createPersistence({ indexedDB: new IDBFactory() });
  t.after(() => persistence.close());
  const store = createStore({ storage: null, persistence });
  await store.ready;
  const vide = store.getFullJSON({ includeHistory: false });
  await Promise.all([store.addProfile(profil), store.loadFromJSON(vide)]);
  const [point] = await persistence.listRestorePoints();
  assert.equal(point.reason, 'import-replace');
  assert.deepEqual(point.state.reserve.map(p => p.id), ['p']);
  assert.deepEqual(store.listProfiles(), []);
  await store.restorePoint(point.id);
  assert.deepEqual(store.listProfiles().map(p => p.id), ['p']);
});

test('en repli localStorage une rencontre de test ne laisse aucune écriture', async () => {
  const donnees = new Map();
  const storage = { getItem: cle => donnees.get(cle) ?? null, setItem: (cle, val) => donnees.set(cle, val) };
  const store = createStore({ storage });
  await store.ready;
  await store.addProfile(profil);
  await store.saveEncounter({ id: 'enc', title: 'test', entries: [{ id: 'e', profileId: 'p', quantity: 1, zone: 'active' }] });
  const avant = new Map(donnees);
  const statut = store.etatSauvegarde();
  await store.launchEncounter('enc');
  assert.ok(store.isTestSandbox());
  store.log('Jet fictif');
  await store.updateProfile('p', { name: 'Garde provisoire' });
  assert.equal(store.listProfiles()[0].name, 'Garde provisoire');
  assert.deepEqual(donnees, avant);
  await store.suspendActiveScene();
  assert.equal(store.isTestSandbox(), false);
  assert.equal(store.listProfiles()[0].name, profil.name);
  assert.deepEqual(donnees, avant);
  assert.deepEqual(store.etatSauvegarde(), statut);
  const reprise = createStore({ storage });
  await reprise.ready;
  assert.equal(reprise.listProfiles()[0].name, profil.name);
  assert.doesNotMatch(reprise.getFullJSON(), /Jet fictif/);
});
