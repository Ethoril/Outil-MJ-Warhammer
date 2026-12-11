// Lot 6 · Cas 1.14 : Explosion / Dispersion / Tourbillon de mort — le `shieldId` (et le PA manuel)
// de la cible principale ne doivent pas fuiter sur les victimes secondaires, et chaque victime
// secondaire doit avoir son propre champ de PA manuel (sinon « bouclier-introuvable » / « pa-a-preciser »
// sans aucun moyen de les renseigner).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { createStore } from '../../../js/core/store.js';
import { renderResolutionPanel } from '../../../js/ui/resolution-panel.js';
import { installDom, inputsByLabel } from './dom-shim.js';

const q = (id, parameter) => ({ id, parameter: parameter == null ? undefined : String(parameter) });
const actor = { id: 'bomber', camp: 'allies', zone: 'active', hp: 20, maxHp: 20, caracs: { CT: 60, F: 30, E: 30 }, states: [], skills: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} } };
const shield = { id: 'bouclier1', baseId: 'bouclier', catalogVersion: '', name: 'Bouclier', kind: 'shield', ap: 2, keywords: [{ id: 'bouclier' }], locations: [], custom: true };
const primary = { id: 'primary', camp: 'foes', zone: 'active', hp: 20, maxHp: 20, caracs: { E: 30 }, states: [], skills: [], equipment: [shield],
  armor: { head: 0, body: 2, arms: 0, legs: 0 }, extensions: { v5: {} } };
const secondary = { id: 'secondary', camp: 'foes', zone: 'active', hp: 20, maxHp: 20, caracs: { E: 30 }, states: [], skills: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} } };
const participants = [actor, primary, secondary];

const blastInput = (contextExtra = {}, protectionContext = { shieldId: 'bouclier1', shieldAvailable: true, opposedWithShield: false, ranged: true }) => ({
  actor, target: primary, baseRevision: 0, round: 1, roll: 21,
  action: { type: 'attack', attr: 'CT', base: 60, damage: 4, qualities: [q('explosion', '3')] },
  attackContext: { ranged: true },
  protectionContext,
  v5: { kind: 'ranged', context: { explosionTargetIds: [primary.id, secondary.id], explosionLocationRollsById: { [secondary.id]: 35 }, ...contextExtra } },
  v5State: { participants }
});

test('1.14 noyau — Explosion : le bouclier de la cible principale ne fuite pas sur la victime secondaire', () => {
  const preview = previewResolution(blastInput());
  assert.equal(preview.hit, true);
  assert.equal(preview.unresolved.some(text => /bouclier-introuvable/i.test(text)), false, preview.unresolved.join(' | '));
  assert.equal(preview.secondaryTargets.length, 1);
});

test('1.14 noyau — Explosion : un PA manuel par victime secondaire (explosionProtection) arbitre la victime à armure inconnue', () => {
  const carapace = { id: 'carapace', baseId: 'carapace', catalogVersion: '', name: 'Carapace', kind: 'armour', ap: null, keywords: [], category: 'peau', layer: 'none',
    locations: ['head', 'body', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'], custom: true };
  const armoredVictim = { ...secondary, id: 'victim', equipment: [carapace] };
  const input = blastInput({ explosionTargetIds: [primary.id, 'victim'], explosionLocationRollsById: { victim: 35 } }, {});
  input.v5State = { participants: [actor, primary, armoredVictim] };
  const blocked = previewResolution(input);
  assert.ok(blocked.unresolved.some(text => /victim : pa-a-preciser/.test(text)), blocked.unresolved.join(' | '));
  const arbitrated = previewResolution({ ...input, v5: { kind: 'ranged', context: { ...input.v5.context, explosionProtection: { victim: { manualAp: 4 } } } } });
  assert.equal(arbitrated.unresolved.some(text => /pa-a-preciser/.test(text)), false, arbitrated.unresolved.join(' | '));
  assert.equal(arbitrated.secondaryTargets[0].damage.targetArmour, 4);
});

// --- Tourbillon de mort : PA manuel par victime via whirlwindProtection (contrat noyau) ---
const owned = (id, rank = 1) => ({ id: 'talent-' + id, status: 'resolved', rank });
const subject = (id, talents = [], extra = {}) => ({ id, name: id, kind: 'PJ', camp: id === 'a' ? 'pj' : 'ennemi', hp: 40, maxHp: 40, zone: 'active',
  caracs: { CC: 60, CT: 60, F: 40, E: 30, Ag: 40, FM: 40, Soc: 60, Int: 60 }, talents, states: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { hasMomentum: false } }, ...extra });

async function whirlwindStore() {
  let saved = null;
  const persistence = { load: async () => structuredClone(saved), saveAtomic: async ({ state }) => { saved = structuredClone(state); return { ok: true }; } };
  const store = createStore({ persistence });
  await store.ready;
  const carapace = { id: 'carapace', baseId: 'carapace', catalogVersion: '', name: 'Carapace chitineuse', kind: 'armour', ap: null, keywords: [], category: 'peau', layer: 'none',
    locations: ['head', 'body', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'], custom: true };
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], extensions: { v5: { combatId: 'w', turnIndex: 1 } },
    combat: { round: 1, currentActorId: 'a', order: ['a', 'b', 'c'], participants: [
      subject('a', [owned('whirlwind-of-death')], { extensions: { v5: { hasMomentum: false, resourceCharacterId: 'test-a' } } }),
      subject('b'),
      subject('c', [], { equipment: [carapace] })
    ] },
    diceLines: [], log: [] });
  await store.setFortune('a', 2);
  return store;
}

const whirlwindInput = (contextExtra = {}) => ({ resolutionId: 'w1', actorId: 'a', targetId: 'b',
  action: { type: 'attack', base: 60, attr: 'CC', damage: 5 }, roll: 24,
  defense: { base: 30, roll: 82, v5: { kind: 'melee' } },
  v5: { kind: 'melee', context: { specialAttack: 'whirlwind-of-death', engagedIds: ['b', 'c'], allEngagedIncluded: true, ...contextExtra } } });

test('1.14 noyau — Tourbillon de mort : whirlwindProtection.<victime>.manualAp arbitre la victime à armure inconnue', async () => {
  const store = await whirlwindStore();
  const blocked = store.previewResolution(whirlwindInput());
  assert.ok(blocked.unresolved.some(text => /c : pa-a-preciser/.test(text)), blocked.unresolved.join(' | '));
  const arbitrated = store.previewResolution(whirlwindInput({ whirlwindProtection: { c: { manualAp: 4 } } }));
  assert.equal(arbitrated.unresolved.some(text => /pa-a-preciser/.test(text)), false, arbitrated.unresolved.join(' | '));
  assert.equal(arbitrated.secondaryTargets[0].damage.targetArmour, 4);
});

// --- UI : champs PA par victime secondaire ---
const renderPanel = (draft, action, target) => {
  const selected = [];
  const handlers = { select(patch) { selected.push(patch); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
  const panel = renderResolutionPanel({
    draft, actor, participants, actions: [action], actionKey: action.id || 'act', type: 'attack', target,
    groups: { allies: [actor], adversaries: [primary, secondary] },
    defense: { options: [{ value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' } },
    previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
    canCalculate: true, canApply: true, handlers
  });
  return { panel, selected };
};

test('1.14 UI — Explosion : un champ « PA retenus après arbitrage » est rendu par victime secondaire et écrit explosionProtection', () => {
  const restore = installDom();
  try {
    const action = { id: 'bomb', type: 'attack', attr: 'CT', base: 60, damage: 4, qualities: [q('explosion', '3')] };
    const draft = { attackRoll: '21', v5Context: { explosionTargetIds: ['primary', 'secondary'], explosionLocationRollsById: { secondary: 35 } }, defenseContext: {}, preview: null, round: 1 };
    const { panel, selected } = renderPanel(draft, action, primary);
    const field = inputsByLabel(panel, 'Explosion · PA retenus après arbitrage de secondary');
    assert.ok(field.length >= 1, 'aucun champ PA par victime secondaire pour Explosion');
    field[0].value = '4';
    field[0].emit('change');
    assert.equal(selected.at(-1)?.v5Context?.explosionProtection?.secondary?.manualAp, 4);
  } finally { restore(); }
});

test('1.14 UI — Dispersion : un champ « PA retenus après arbitrage » est rendu par victime secondaire et écrit spreadProtection', () => {
  const restore = installDom();
  try {
    const action = { id: 'spray', type: 'attack', attr: 'CT', base: 60, damage: 4, qualities: [q('dispersion', '2')] };
    const draft = { attackRoll: '21', v5Context: { spreadRangeBand: 'short', spreadTargetIds: ['primary', 'secondary'], spreadLocationRollsById: { secondary: 35 } }, defenseContext: {}, preview: null, round: 1 };
    const { panel, selected } = renderPanel(draft, action, primary);
    const field = inputsByLabel(panel, 'Dispersion · PA retenus après arbitrage de secondary');
    assert.ok(field.length >= 1, 'aucun champ PA par victime secondaire pour Dispersion');
    field[0].value = '2';
    field[0].emit('change');
    assert.equal(selected.at(-1)?.v5Context?.spreadProtection?.secondary?.manualAp, 2);
  } finally { restore(); }
});

test('1.14 UI — Tourbillon de mort : un champ « PA retenus après arbitrage » est rendu par victime engagée et écrit whirlwindProtection', () => {
  const restore = installDom();
  try {
    const action = { id: 'spin', type: 'attack', attr: 'CC', base: 60, damage: 5, qualities: [] };
    const draft = { attackRoll: '24', v5Context: { specialAttack: 'whirlwind-of-death', engagedIds: ['primary', 'secondary'] }, defenseContext: {}, preview: null, round: 1 };
    const { panel, selected } = renderPanel(draft, action, primary);
    const field = inputsByLabel(panel, 'Tourbillon · PA retenus après arbitrage de secondary');
    assert.ok(field.length >= 1, 'aucun champ PA par victime pour Tourbillon de mort');
    field[0].value = '3';
    field[0].emit('change');
    assert.equal(selected.at(-1)?.v5Context?.whirlwindProtection?.secondary?.manualAp, 3);
  } finally { restore(); }
});
