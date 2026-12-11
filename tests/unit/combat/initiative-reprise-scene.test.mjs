// Initiative après une scène suspendue puis reprise (signalement du 11/12/2026 : Elysia ajoutée sans d10).
import test from 'node:test';
import assert from 'node:assert/strict';
import { storeWith } from '../sequelles/soins-scenario.helper.js';

const goblin = { id: 'profil-gob', name: 'Gobelin', kind: 'Créature', hp: 9, maxHp: 9, caracs: { I: 30 } };
const elysia = { id: 'profil-ely', name: 'Elysia', kind: 'PJ', hp: 12, maxHp: 12, caracs: { I: 40 } };
const encounter = { id: 'e1', title: 'Pont', entries: [{ id: 'b', profileId: 'profil-gob', quantity: 1, camp: 'ennemi', zone: 'active' }] };

// Parcours réel de l'interface : lancer la rencontre, puis démarrer depuis le plateau (sans staging).
async function startedThenResumed() {
  const store = await storeWith({ reserve: [elysia, goblin], encounters: [encounter] });
  await store.launchEncounter('e1');
  const id = store.listParticipants()[0].id;
  await store.applyCombatInitialization(store.previewCombatInitialization({ startCombat: true, diceById: { [id]: 3 } }));
  await store.suspendActiveScene();
  await store.resumeScene(store.listSuspendedScenes()[0].id);
  return store;
}

test('reprise de scène : l’initiative déjà tirée reste connue', async () => {
  const store = await startedThenResumed();
  assert.equal(store.getCombat().round, 1);
  assert.equal(store.isCombatInitiativeInitialized(), true);
});

test('reprise de scène : un ajout actif demande son jet d’Initiative', async () => {
  const store = await startedThenResumed();
  assert.equal(store.previewCombatParticipantAddition('profil-ely')?.kind, 'add-active-participant-pre-round');
  assert.throws(() => store.addProfilesToCombat(['profil-ely'], { zone: 'active' }), error => error.code === 'COMBAT_INIT_REQUIRED');
});

test('reprise de scène : un passage du banc au jeu demande son jet d’Initiative', async () => {
  const store = await startedThenResumed();
  await store.addProfilesToCombat(['profil-ely'], { zone: 'bench' });
  const id = store.listParticipants().find(row => row.name === 'Elysia').id;
  assert.equal(store.previewCombatParticipantActivation(id)?.kind, 'activate-pre-round');
});

test('filet au démarrage : un combattant actif sans initiative renvoie au plateau', async () => {
  const store = await storeWith({ reserve: [elysia, goblin], encounters: [encounter] });
  await store.launchEncounter('e1');
  const id = store.listParticipants()[0].id;
  await store.applyCombatInitialization(store.previewCombatInitialization({ diceById: { [id]: 3 } }));
  assert.equal(store.getCombat().round, 0);
  assert.equal(store.isCombatInitiativeComplete(), true, 'tous les actifs ont leur initiative');
  // Un actif sans initiative, arrivé par un chemin quelconque.
  const env = JSON.parse(store.getFullJSON());
  env.combat.participants.push({ ...env.combat.participants[0], id: 'sans-ini', name: 'Elysia', kind: 'PJ', extensions: { v5: {} } });
  env.combat.order.push('sans-ini');
  await store.loadFromJSON(env);
  assert.equal(store.isCombatInitiativeInitialized(), true);
  assert.equal(store.isCombatInitiativeComplete(), false, 'Elysia n’a pas d’initiative : « Commencer » doit rouvrir le plateau');
});

test('filet au démarrage : sans combattant actif, rien n’est complet', async () => {
  const store = await storeWith({ reserve: [elysia, goblin], encounters: [encounter] });
  assert.equal(store.isCombatInitiativeComplete(), false);
});

// Séance du MJ du 11/12/2026 (après 4.6.6) : une scène nouvelle héritait de la preuve d'initiative d'une scène
// précédente (round 0, aucun combattant tiré) ; « Commencer » démarrait sans d10, puis, avec le filet, ne faisait plus rien.
test('lancer une rencontre efface la preuve d’initiative d’un combat précédent', async () => {
  const store = await storeWith({ reserve: [elysia, goblin], encounters: [encounter, { id: 'e2', title: 'Duel', entries: [{ id: 'p', profileId: 'profil-ely', quantity: 1, camp: 'pj', zone: 'active' }] }] });
  const env = JSON.parse(store.getFullJSON());
  env.extensions = { ...(env.extensions || {}), v5: { ...(env.extensions?.v5 || {}), combatInitiativeInitialized: true, combatInitiativeResolution: { version: 1, order: ['ancien'], participants: [], tieGroups: [] }, orderRound: 4 } };
  await store.loadFromJSON(env);
  await store.launchEncounter('e2');
  assert.equal(store.isCombatInitiativeInitialized(), false, 'la nouvelle scène n’a pas encore d’initiative');
  assert.equal(store.isCombatInitiativeComplete(), false);
  const v5 = JSON.parse(store.getFullJSON()).extensions?.v5 || {};
  assert.deepEqual([v5.combatInitiativeResolution, v5.orderRound], [undefined, undefined]);
});
