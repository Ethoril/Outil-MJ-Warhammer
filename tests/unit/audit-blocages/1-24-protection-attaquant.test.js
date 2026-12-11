// Lot 6 · Cas 1.24 : sur critique défensif, Riposte ou Champion, l'attaquant (actor) subit la localisation
// et la protection : le MJ doit pouvoir saisir sa morphologie / son côté de patte et ses PA manuels
// (defenseContext.hitMorphology / spiderLegSide / actorManualAp), sinon « pa-a-preciser » bloque sans champ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { renderResolutionPanel } from '../../../js/ui/resolution-panel.js';
import { installDom, inputsByLabel } from './dom-shim.js';

const carapace = { id: 'carapace', baseId: 'carapace', catalogVersion: '', name: 'Carapace', kind: 'armour', ap: null, keywords: [], category: 'peau', layer: 'none',
  locations: ['head', 'body', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'], custom: true };
const actor = { id: 'atk', name: 'Attaquant', kind: 'PJ', camp: 'pj', zone: 'active', hp: 30, maxHp: 30,
  caracs: { CC: 50, CT: 60, F: 30, E: 30, I: 40, Ag: 40 }, skills: [], states: [], equipment: [carapace],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} } };
const defender = { id: 'def', name: 'Défenseur', kind: 'PJ', camp: 'ennemi', zone: 'active', hp: 30, maxHp: 30,
  caracs: { CC: 60, CT: 60, F: 30, E: 30, I: 40, Ag: 40 }, skills: [], states: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} } };
const riposteDefender = { ...defender, talents: [{ id: 'talent-riposte', status: 'resolved', rank: 1 }] };

const base = (target, defenseContext = {}) => ({
  actor, target, baseRevision: 0, round: 1,
  action: { type: 'attack', attr: 'CC', base: 50, damage: 5, qualities: [] },
  roll: 80,
  defense: { base: 60, roll: 11, damage: 6, v5: { kind: 'melee', context: defenseContext } },
  defenderCriticalRolls: { location: 35, effect: 50 },
  v5: { kind: 'melee', context: {} },
  v5State: { participants: [actor, target] }
});

test('1.24 noyau — critique défensif : defenseContext.actorManualAp arbitre les PA de l’attaquant', () => {
  const blocked = previewResolution(base(defender));
  assert.ok(blocked.unresolved.some(text => /Protection du critique défensif : pa-a-preciser/.test(text)), blocked.unresolved.join(' | '));
  const arbitrated = previewResolution(base(defender, { actorManualAp: 4 }));
  assert.equal(arbitrated.unresolved.some(text => /pa-a-preciser/.test(text)), false, arbitrated.unresolved.join(' | '));
  assert.equal(arbitrated.defenderCritical?.details?.protection?.ap, 4);
});

test('1.24 noyau — Riposte : defenseContext.actorManualAp arbitre les PA de l’attaquant', () => {
  const input = base(riposteDefender);
  input.defense = { base: 60, roll: 40, damage: 6, v5: { kind: 'melee', context: {} } };
  const blocked = previewResolution(input);
  assert.ok(blocked.unresolved.some(text => /Riposte : pa-a-preciser/.test(text)), blocked.unresolved.join(' | '));
  const arbitrated = previewResolution({ ...input, defense: { ...input.defense, v5: { kind: 'melee', context: { actorManualAp: 3 } } } });
  assert.equal(arbitrated.unresolved.some(text => /pa-a-preciser/.test(text)), false, arbitrated.unresolved.join(' | '));
});

test('1.24 noyau — critique défensif : defenseContext.hitMorphology / spiderLegSide localisent l’attaquant araignée', () => {
  const spiderActor = { ...actor, id: 'araignee', name: 'Araignée', extensions: { v5: { morphology: 'spider' } } };
  // Localisation de patte (10-79 en araignée, table épinglée par morphologie-et-capacites-bestiaire.test.js) :
  // sans côté de patte, la localisation reste « Pattes » sans côté.
  const input = { ...base(defender, {}), actor: spiderActor, defenderCriticalRolls: { location: 50, effect: 50 } };
  const withoutSide = previewResolution(input);
  const loc = withoutSide.defenderCritical?.details?.location;
  const withSide = previewResolution({ ...input, defense: { ...input.defense, v5: { kind: 'melee', context: { hitMorphology: 'spider', spiderLegSide: 'left' } } } });
  const loc2 = withSide.defenderCritical?.details?.location;
  assert.equal(loc?.key, 'LEG');
  assert.equal(loc?.side, null);
  assert.equal(loc2?.key, 'LEG');
  assert.equal(loc2?.side, 'left', 'le côté de patte saisi côté défenseur doit localiser l’attaquant araignée');
});

const renderPanel = (draft) => {
  const selected = [];
  const handlers = { select(patch) { selected.push(patch); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
  const action = { id: 'att', type: 'attack', base: 50, attr: 'CC', damage: 5, qualities: [] };
  const panel = renderResolutionPanel({
    draft, actor, participants: [actor, defender], actions: [action], actionKey: 'att', type: 'attack', target: defender,
    groups: { allies: [actor], adversaries: [defender] },
    defense: { options: [{ value: 'CC', statLabel: 'CC', base: 60, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 60, attr: 'CC' } },
    previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
    canCalculate: true, canApply: true, handlers
  });
  return { panel, selected };
};

test('1.24 UI — le panneau rend PA manuels, morphologie et côté de patte pour l’attaquant (defenseContext)', () => {
  const restore = installDom();
  try {
    const spiderActor = { ...actor, name: 'Araignée', extensions: { v5: { hitMorphology: 'spider' } } };
    const draft = { attackRoll: '80', defenseRoll: '11', v5Context: {}, defenseContext: {}, preview: null, round: 1 };
    const selected = [];
    const handlers = { select(patch) { selected.push(patch); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
    const action = { id: 'att', type: 'attack', base: 50, attr: 'CC', damage: 5, qualities: [] };
    const panel = renderResolutionPanel({
      draft, actor: spiderActor, participants: [spiderActor, defender], actions: [action], actionKey: 'att', type: 'attack', target: defender,
      groups: { allies: [spiderActor], adversaries: [defender] },
      defense: { options: [{ value: 'CC', statLabel: 'CC', base: 60, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 60, attr: 'CC' } },
      previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
      canCalculate: true, canApply: true, handlers
    });
    const apField = inputsByLabel(panel, 'PA retenus après arbitrage pour l’attaquant');
    assert.ok(apField.length >= 1, 'aucun champ PA manuel pour l’attaquant (critique défensif / Riposte)');
    apField[0].value = '4';
    apField[0].emit('change');
    assert.equal(selected.at(-1)?.defenseContext?.actorManualAp, 4);
    const morphology = inputsByLabel(panel, 'Morphologie de l’attaquant');
    assert.ok(morphology.length >= 1, 'aucun sélecteur de morphologie pour l’attaquant');
    morphology[0].value = 'spider';
    morphology[0].emit('change');
    assert.equal(selected.at(-1)?.defenseContext?.hitMorphology, 'spider');
    const side = inputsByLabel(panel, 'Côté des pattes de Araignée');
    assert.ok(side.length >= 1, 'aucun sélecteur de côté de patte pour l’attaquant araignée');
    side[0].value = 'right';
    side[0].emit('change');
    assert.equal(selected.at(-1)?.defenseContext?.spiderLegSide, 'right');
  } finally { restore(); }
});
