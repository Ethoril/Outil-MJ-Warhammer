import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { grappleTurnGateBlock } from '../../../js/core/store/v5-action-guards.js';

// Enveloppe minimale : rencontre suivie, Tour de « a », prise active créée à un Tour précédent.
const link = { id: 'grapple-1', status: 'active', createdTurnId: 'enc-1:1:z', initiatorId: 'b', targetId: 'a' };
const actor = {
  id: 'a', name: 'A', zone: 'active', hp: 20, maxHp: 20, caracs: { F: 40 }, skills: [],
  states: [{ id: 'st-held', key: 'enchevetre', name: 'Enchevêtré', level: 1, source: { linkId: 'grapple-1' } }],
  extensions: { v5: { grapples: [link] } }
};
const other = { id: 'b', name: 'B', zone: 'active', hp: 20, maxHp: 20, caracs: { F: 30 }, skills: [], states: [], extensions: { v5: {} } };
const envelope = { extensions: { v5: { combatId: 'enc-1', turnIndex: 1 } }, combat: { round: 1, currentActorId: 'a', order: ['a', 'b'], participants: [actor, other] } };

const inputFor = action => ({ actorId: 'a', action, v5: { kind: 'melee', context: { grappleAction: 'damage' } } });

describe('Audit 1.20 — garde de Tour de l’empoignade (grappleTurnGateBlock)', () => {
  test('une action à caractéristique F est reconnue comme Test de Force même sans compétence nommée « Force »', () => {
    const block = grappleTurnGateBlock(envelope, inputFor({ type: 'skill', attr: 'F', label: 'Corps à corps', base: 40 }), actor);
    assert.equal(block, null, 'attr === "F" doit ouvrir la garde, comme resolution.js:423');
  });

  test('une note d’action mentionnant « Force » est reconnue comme Test de Force', () => {
    const block = grappleTurnGateBlock(envelope, inputFor({ type: 'skill', attr: 'CC', label: 'Attaque', note: 'Test de Force opposé (F · 40)' }), actor);
    assert.equal(block, null, 'action.note doit participer au nom du Test, comme resolution.js:423');
  });

  test('sans F ni « Force » dans le nom, la garde bloque toujours (garde-fou conservé)', () => {
    const block = grappleTurnGateBlock(envelope, inputFor({ type: 'skill', attr: 'CC', label: 'Corps à corps', base: 60 }), actor);
    assert.ok(block, 'la première Action du Tour exige toujours un Test opposé de Force');
    assert.match(block.error, /Test opposé de Force/);
  });
});
