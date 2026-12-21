import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serveur, poste, profil, attendre } from './postes.helper.mjs';

const rencontreTest = { id: 'e1', title: 'test', entries: [{ id: 'x', profileId: 'g', quantity: 1, zone: 'active', camp: 'enemy' }] };

async function pendantUnTest(t) {
  const srv = serveur();
  const a = await poste(t, srv, 'A'), b = await poste(t, srv, 'B');
  await a.store.addProfile(profil('g'));
  await a.store.saveEncounter(rencontreTest);
  await attendre();
  await b.store.launchEncounter('e1');
  assert.equal(b.store.etatSauvegarde().modifiee, true, 'témoin : bac à sable ouvert sur B');
  await a.store.addProfile(profil('depuis-A'));
  await attendre();
  return { srv, a, b };
}

test('distant reçu pendant une rencontre « test » : la scène d’essai n’est pas écrite sur disque', async t => {
  const { b } = await pendantUnTest(t);
  assert.equal((await b.persistence.load()).activeScene?.title ?? null, null);
});

test('distant reçu pendant une rencontre « test » : conservé dans le compte après la fin du test', async t => {
  const { srv, b } = await pendantUnTest(t);
  await b.store.endEncounter();
  await b.store.addProfile(profil('depuis-B'));
  await attendre();
  const ids = Object.values(srv.racine.state.reserve).map(p => p.id);
  assert.ok(ids.includes('depuis-A') || b.statuts.includes('conflict'), 'profil de A effacé du compte sans conflit : ' + ids);
});
