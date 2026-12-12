// Audit 3.12d — suspendre une scène : (1) `extensions:` écrasait le résultat de closeV5ReactionOpportunities,
// les réactions fermées ressurgissaient à la reprise ; (2) `extensions.v5.advancedTurn` n'était ni rangé dans
// la scène ni purgé de l'enveloppe, et pouvait décaler l'ordre de tour d'une autre scène au même Round.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { storeWith, sheet } from '../sequelles/soins-scenario.helper.js';

const a = sheet('a'), b = sheet('b');
const OPPORTUNITY = { id: 'react-1', actorId: 'a', targetId: 'b', talentId: 'talent-riposte', sourceResolutionId: 'res-1', action: {}, costs: [], exemptions: [], quotas: [] };
const ADVANCED = { round: 2, playedIds: ['b'], resumeActorId: 'a', resumeIndex: 0 };

async function storeSceneActive() {
  return storeWith({
    reserve: [],
    encounters: [{ id: 'e1', title: 'Scène', status: 'active', entries: [{ id: 'b', profileId: 'pa', quantity: 1, camp: 'ennemi', zone: 'active' }] }],
    activeScene: { id: 's1', encounterId: 'e1', title: 'Scène', status: 'active', round: 2, currentActorId: 'a', order: ['a', 'b'], participants: [a, b], extensions: { v5: { turnIndex: 2 } } },
    combat: { round: 2, currentActorId: 'a', orderMode: 'manual', order: ['a', 'b'], participants: [a, b] },
    extensions: { v5: { combatId: 'c1', turnIndex: 2, advancedTurn: ADVANCED, reactionOpportunities: [OPPORTUNITY] } }
  });
}
const snap = store => JSON.parse(store.getFullJSON());

describe('Audit 3.12d — suspendre/reprendre une scène : réactions fermées et tour avancé par scène', () => {
  test('3.12d — à la suspension, les opportunités de réaction sont fermées et ne ressurgissent pas à la reprise', async () => {
    const store = await storeSceneActive();
    await store.suspendActiveScene();
    assert.deepEqual(snap(store).extensions.v5.reactionOpportunities || [], [],
      'après suspension, plus aucune opportunité de réaction ne doit rester ouverte dans l’enveloppe');
    await store.resumeScene('s1');
    assert.deepEqual(snap(store).extensions.v5.reactionOpportunities || [], [],
      'à la reprise, les réactions fermées ne doivent pas ressurgir');
  });

  test('3.12d — le tour avancé est rangé dans la scène à la suspension et purgé de l’enveloppe globale', async () => {
    const store = await storeSceneActive();
    await store.suspendActiveScene();
    const state = snap(store);
    assert.equal(state.extensions.v5.advancedTurn, undefined,
      'le tour avancé ne doit plus traîner dans l’enveloppe globale (il décalerait une autre scène au même Round)');
    assert.deepEqual(state.suspendedScenes[0].extensions.v5.advancedTurn, ADVANCED,
      'le tour avancé doit être sauvegardé dans la scène suspendue');
  });

  test('3.12d — à la reprise, le tour avancé de la scène est restauré dans l’enveloppe', async () => {
    const store = await storeSceneActive();
    await store.suspendActiveScene();
    await store.resumeScene('s1');
    assert.deepEqual(snap(store).extensions.v5.advancedTurn, ADVANCED,
      'la reprise doit restituer le tour avancé de la scène');
  });
});
