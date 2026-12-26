import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serveur, poste, profil, jusqua } from './postes.helper.mjs';

const embuscade = { id: 'e1', title: 'Embuscade', entries: [{ id: 'x', profileId: 'g', quantity: 1, zone: 'active', camp: 'enemy' }] };

test('rencontre suspendue sur un poste : elle quitte aussi la scène active de l’autre', async t => {
  const srv = serveur();
  const a = await poste(t, srv, 'A'), b = await poste(t, srv, 'B');
  const scene = ({ store }) => JSON.parse(store.getFullJSON()).activeScene ?? null;
  await a.store.addProfile(profil('g'));
  await a.store.saveEncounter(embuscade);
  await a.store.launchEncounter('e1');
  await jusqua(() => scene(b)?.title === 'Embuscade');
  assert.equal(scene(b)?.title, 'Embuscade', 'témoin : le poste B voit la rencontre');
  await a.store.suspendActiveScene();
  await jusqua(() => scene(a) === null && scene(b) === null);
  assert.equal(scene(a), null, 'témoin : suspendue sur A');
  assert.equal(scene(b), null, 'le poste B garde la scène suspendue');
});

test('dernier profil supprimé sur un poste : il disparaît aussi de l’autre', async t => {
  const srv = serveur();
  const a = await poste(t, srv, 'A'), b = await poste(t, srv, 'B');
  await a.store.addProfile(profil('g'));
  await jusqua(() => b.store.listProfiles().length === 1);
  assert.equal(b.store.listProfiles().length, 1, 'témoin : B a reçu le profil');
  await a.store.removeProfile('g');
  await jusqua(() => b.store.listProfiles().length === 0);
  assert.deepEqual(b.store.listProfiles().map(p => p.id), []);
});
