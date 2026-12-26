// O1-08 : gestes rapprochés sur un poste ; son propre envoi, reçu pendant une réconciliation, passait pour un conflit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serveur, poste, profil, attendre, jusqua, idsDuCompte } from './postes.helper.mjs';

test('un seul poste, cinq gestes de suite : aucun conflit avec soi-même', async t => {
  const srv = serveur();
  const a = await poste(t, srv, 'A');
  for (const n of [1, 2, 3, 4, 5]) await a.store.addProfile(profil('a' + n));
  await jusqua(() => srv.racine?.revision === 5);
  await attendre();
  assert.deepEqual(a.statuts.filter(x => x === 'conflict'), []);
  assert.equal(srv.racine.revision, 5);
});

test('gestes rapprochés, un poste après l’autre : aucun faux conflit, rien de perdu', async t => {
  const srv = serveur();
  const a = await poste(t, srv, 'A'), b = await poste(t, srv, 'B');
  await Promise.all([1, 2, 3, 4].map(n => a.store.addProfile(profil('a' + n))));
  await attendre(5);
  await a.store.addProfile(profil('a5'));
  await jusqua(() => b.store.listProfiles().length === 5);
  await Promise.all([1, 2, 3].map(n => b.store.addProfile(profil('b' + n))));
  await jusqua(() => a.store.listProfiles().length === 8 && idsDuCompte(srv).length === 8);
  await attendre();
  assert.deepEqual([...a.statuts, ...b.statuts].filter(x => x === 'conflict'), []);
  const attendus = ['a1', 'a2', 'a3', 'a4', 'a5', 'b1', 'b2', 'b3'];
  assert.deepEqual(Object.values(srv.racine.state.reserve).map(p => p.id).sort(), attendus);
  assert.deepEqual(a.store.listProfiles().map(p => p.id).sort(), attendus);
});
