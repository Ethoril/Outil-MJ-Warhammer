// Critique d'excédent dû (Sang corrosif, empoignade), Taille en empoignade, tir dévié d'une mêlée : livre de base V5, par le Store.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { excessCriticalsOf } from '../../../js/core/v5-excess-critical.js';

const subject = (id, extra = {}) => ({ id, name: id.toUpperCase(), kind: 'PJ', camp: id === 'a' ? 'pj' : 'ennemi', zone: 'active', hp: 40, maxHp: 40,
  caracs: { CC: 60, CT: 60, F: 40, E: 30, Ag: 40, I: 40, FM: 40, Soc: 40, Int: 40, Dex: 40 }, skills: [], talents: [], equipment: [], traits: [], states: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });

async function open(participants, current = 'a') {
  let saved = null;
  const persistence = { load: async () => structuredClone(saved), saveAtomic: async ({ state }) => { saved = structuredClone(state); return { ok: true }; } };
  const store = createStore({ persistence, storage: null });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'r2', turnIndex: 1 } },
    combat: { round: 1, currentActorId: current, order: participants.map(row => row.id), participants } });
  return store;
}
const who = (store, id) => store.listParticipants().find(row => row.id === id);
const crits = person => person?.extensions?.v5?.criticalWounds || [];

// Empoignade en cours : lien grapple:g0 et État Enchevêtré qui le désigne.
const grappleLink = (initiatorId, targetId) => ({ id: 'grapple:g0', resolutionId: 'g0', initiatorId, targetId, status: 'active', createdRound: 1, targetConditionIds: ['ent1'] });
const grappledState = () => ({ id: 'ent1', key: 'enchevetre', name: 'Enchevêtré', level: 1, source: { kind: 'grapple', linkId: 'grapple:g0', resolutionId: 'g0' } });
const strengthTest = (id, grappleAction, roll, defRoll) => ({ resolutionId: id, actorId: 'a', targetId: 'b',
  action: { type: 'test', attr: 'F', base: 40, label: 'Force' }, roll,
  defense: { attr: 'F', base: 40, label: 'Force', roll: defRoll, v5: { kind: 'test', context: { involvesMovement: true } } },
  v5: { kind: 'test', context: { grappleAction, involvesMovement: true } } });

test('Sang corrosif : des Dégâts qui font passer sous 0 Blessure donnent une Blessure Critique (p. 171, p. 357)', async () => {
  // b porte Sang corrosif ; e (2 PV, BE 3) est engagé avec b. a blesse b ; d10 = 9 → 9 − 3 = 6 Blessures à e.
  const carrier = subject('b', { traits: ['Corrosive Blood'], extensions: { v5: { engagements: { e: { since: 1, lastAttackRound: 1 } } } } });
  const engaged = subject('e', { camp: 'pj', hp: 2, extensions: { v5: { engagements: { b: { since: 1, lastAttackRound: 1 } } } } });
  const store = await open([subject('a'), carrier, engaged]);
  const preview = store.previewResolution({ resolutionId: 'r6', actorId: 'a', targetId: 'b',
    action: { type: 'attack', base: 60, attr: 'CC', damage: 5 }, roll: 25,
    defense: { base: 30, roll: 80, damage: 5, v5: { kind: 'melee' } },
    v5: { kind: 'melee', context: { traitInputs: { b: { corrosiveBlood: 9 } } } } });
  const applied = await store.applyResolution(preview);
  assert.equal(applied.status, 'applied');
  const e = who(store, 'e');
  assert.equal(e.hp, 0, 'le Sang corrosif a bien été appliqué');
  // « One is to incur any Damage that would reduce your Wounds below 0 » (p. 171).
  const [due] = excessCriticalsOf(e);
  assert.equal(due?.excess, 4, 'e passe de 2 à −4 Blessures : une Blessure Critique est due, +40');
  await store.decideExcessCritical('e', due.id, { roll: 1 });
  assert.equal(crits(who(store, 'e'))[0].effectRoll, 41);
});

test('Empoignade : contre une créature plus Grande, le plus petit doit faire un Critique pour l’emporter (p. 360)', async () => {
  // a (Moyenne) est tenu par un Troll b (Grande). a tente de se dégager : 15 contre 38, DR +2 contre +0, aucun critique.
  const link = grappleLink('b', 'a');
  const store = await open([
    subject('a', { states: [grappledState()], extensions: { v5: { grapples: [link] } } }),
    subject('b', { traits: ['Size (Large)'], extensions: { v5: { grapples: [link] } } })]);
  const preview = store.previewResolution(strengthTest('r7', 'escape', 15, 38));
  assert.equal(preview.opposition?.winner, 'defender', 'la règle de Taille donne bien la victoire au Troll');
  // « All other results mean the larger creature wins. » : a ne se dégage pas.
  assert.notEqual(preview.grapple?.won, true, 'le plus petit sans Critique ne gagne pas l’empoignade');
  await store.applyResolution(preview);
  const a = who(store, 'a');
  assert.ok(a.states.some(state => state.key === 'enchevetre'), 'a reste Enchevêtré');
});

test('Empoignade : des Dégâts qui dépassent les Blessures restantes donnent une Blessure Critique (p. 164, p. 171)', async () => {
  // a tient b (2 PV). a inflige des Dégâts : 5 contre 90 → BF 4 + DR net 10 − BE 3 = 11 Blessures.
  const link = grappleLink('a', 'b');
  const store = await open([
    subject('a', { extensions: { v5: { grapples: [link] } } }),
    subject('b', { hp: 2, states: [grappledState()], extensions: { v5: { grapples: [link] } } })]);
  const preview = store.previewResolution(strengthTest('r8', 'damage', 5, 90));
  const applied = await store.applyResolution(preview);
  assert.ok(['applied', 'manual'].includes(applied.status));
  const b = who(store, 'b');
  assert.equal(b.hp, 0, 'les Dégâts d’empoignade ont bien été appliqués');
  // « If the Wounds lost exceed the target's remaining Wounds, they suffer a Critical Wound » (p. 164).
  const [due] = excessCriticalsOf(b);
  assert.equal(due?.excess, 9, 'b perd 11 Blessures pour 2 restantes : une Blessure Critique est due, +90');
  assert.equal(due.location.key, 'BODY', 'jet 05 inversé en 50 : le corps');
});

test('Tir dans une mêlée : la Désavantage qui fait rater un tir qui aurait touché le dévie (p. 167)', async () => {
  // Avantage déclaré, cible engagée : Avantage et Désavantage s’annulent, le 52 reste raté.
  // Sans la Désavantage, l’Avantage laissait inverser en 25 (touché, base 40) : le tir doit partir sur un autre combattant.
  const store = await open([subject('a'), subject('b'), subject('c', { camp: 'pj' })]);
  const shoot = (id, context, extra = {}) => ({ resolutionId: id, actorId: 'a', targetId: 'b', action: { type: 'attack', base: 40, attr: 'CT', damage: 8 }, roll: 52,
    attackContext: { ranged: true }, v5: { kind: 'ranged', context, advantageSources: [{ id: 'declared-1', label: 'Avantage déclaré' }], ...extra } });
  const control = store.previewResolution(shoot('r9-control', { targetEngaged: false }, { choice: 'reverse' }));
  assert.equal(control.hit, true, 'sans la Désavantage de la mêlée, le tir touche');
  const preview = store.previewResolution(shoot('r9', { targetEngaged: true, engagedTargetIds: ['b', 'c'], engagedTargetRoll: 30 }));
  // « If this causes an attack that would otherwise have hit to miss, you instead hit a combatant engaged in the melee chosen at random by the GM. »
  assert.ok(preview.engagedShot, 'la déviation vers un combattant de la mêlée est due');
  assert.equal(preview.hit, true);
});
