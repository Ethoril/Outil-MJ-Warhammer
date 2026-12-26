import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serveur, poste, profil, attendre, jusqua, idsDuCompte } from './postes.helper.mjs';

test('clic pendant la réception d’une modification distante : conflit, ou les deux gardées', async t => {
  const srv = serveur();
  const a = await poste(t, srv, 'A'), b = await poste(t, srv, 'B');
  await a.store.addProfile(profil('commun'));
  await jusqua(() => b.store.listProfiles().length === 1);
  await a.store.addProfile(profil('depuis-A'));
  await jusqua(() => b.store.listProfiles().length === 2);
  assert.equal(b.store.listProfiles().length, 2, 'témoin : B reçoit les modifications de A');
  let ouvrir;
  const porte = new Promise(r => { ouvrir = r; });
  srv.porte = () => porte; // la relecture réseau prend du temps
  await a.store.addProfile(profil('depuis-A-2'));
  await attendre(20);
  const clic = b.store.addProfile(profil('depuis-B'));
  await attendre(20);
  srv.porte = null;
  ouvrir();
  await clic;
  await jusqua(() => b.statuts.includes('conflict') || ['depuis-A-2', 'depuis-B'].every(id => idsDuCompte(srv).includes(id)));
  const ids = idsDuCompte(srv);
  assert.ok(b.statuts.includes('conflict') || ids.includes('depuis-A-2'), 'profil de A effacé du compte sans conflit : ' + ids);
});
