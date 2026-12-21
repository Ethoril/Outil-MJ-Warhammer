import { test } from 'node:test';
import assert from 'node:assert/strict';
import { poste, profil } from './postes.helper.mjs';

test('fichier chargé pendant une rencontre « test » : chargé, ou refusé', async t => {
  const { store } = await poste(t, null, 'B');
  await store.addProfile(profil('g'));
  await store.saveEncounter({ id: 'e1', title: 'test', entries: [{ id: 'x', profileId: 'g', quantity: 1, zone: 'active', camp: 'enemy' }] });
  await store.launchEncounter('e1');
  const fichier = JSON.stringify({ schemaVersion: 4, reserve: [profil('importe')], combat: { participants: [], order: [] }, log: [], diceLines: [] });
  let refuse = false;
  try { await store.loadFromJSON(fichier); } catch { refuse = true; }
  assert.ok(refuse || store.listProfiles().some(p => p.id === 'importe'),
    'import annoncé réussi, contenu perdu ; Réserve : ' + store.listProfiles().map(p => p.id));
});

test('point de restauration pendant une rencontre « test » : refusé, la partie reste intacte', async t => {
  const { store } = await poste(t, null, 'B');
  await store.addProfile(profil('g'));
  await store.saveEncounter({ id: 'e1', title: 'test', entries: [{ id: 'x', profileId: 'g', quantity: 1, zone: 'active', camp: 'enemy' }] });
  await store.launchEncounter('e1');
  await assert.rejects(store.restorePoint('peu-importe'), { code: 'SANDBOX_ACTIVE' });
});
