/**
 * Peur et immunité acquise ou perdue en cours de rencontre (livre de base V5) :
 * p. 119 Sans peur (« You are immune to fear from enemies in the chosen group »), p. 184 Haine (« immune to Intimidate and Fear
 * (but not Terror) caused by your hated foe »), p. 356 Belliqueux, p. 358 Immunité à la Psychologie. L'immunité ôte les effets de la
 * Peur (p. 183 : pas d'Élan, Avantage en mêlée pour la source) sans exiger de Test ; elle ne surmonte pas la Peur, qui revient avec elle.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewGenericFearEncounter, previewGenericTerrorEncounter, resolveGenericTerrorTest, fearAction, psychologyTestRules } from '../../../js/core/v5-talent-psychology.js';
import { withMomentum, hasMomentum, isFrightened } from '../../../js/core/v5-combat-rules.js';

const person = (id, extra = {}) => ({ id, name: id, kind: 'PNJ', camp: id === 'hero' ? 'pj' : 'ennemi', zone: 'active', hp: 20, maxHp: 20,
  caracs: { CC: 40, CT: 40, F: 40, E: 40, Ag: 40, FM: 40, Soc: 40, Int: 40 }, talents: [], traits: [], states: [], skills: [], extensions: { v5: { hasMomentum: false } }, ...extra });
const talent = (id, specialization) => ({ id: 'talent-' + id, status: 'resolved', rank: 1, specialization });
const orc = person('orc', { keywords: ['orque'], traits: ['Peur (2)'] });
const frightened = (author = orc, options = {}) => {
  const target = person('hero');
  const plan = previewGenericFearEncounter({ author, target, rating: 2, ...options });
  assert.equal(plan.addedStates.length, 1);
  return { ...target, states: plan.addedStates };
};
const advantageOfOrc = target => {
  const n = { actor: orc, target, v5: { kind: 'melee', context: {} } };
  return psychologyTestRules(n, orc, { type: 'attack', attr: 'CC' }, {}, { kind: 'melee', defending: false }).advantages.some(row => row.id === 'talent:frightening');
};
const suffers = target => [!hasMomentum(withMomentum(target, true)), isFrightened(target), advantageOfOrc(target), Boolean(fearAction(target))];

test('Peur posée, sans immunité : pas d’Élan, Avantage de la source, Test à faire', () => {
  assert.deepEqual(suffers(frightened()), [true, true, true, true]);
});

for (const [label, extra] of [
  ['Sans peur (Tout) reçu d’un miracle', { talents: [talent('fearless', 'Tout')] }],
  ['Sans peur (Orques)', { talents: [talent('fearless', 'Orques')] }],
  ['Haine (Orques)', { talents: [talent('hatred', 'Orques')] }],
  ['Trait Haine (Orques)', { traits: ['Haine (Orques)'] }],
  ['Immunité à la psychologie', { traits: ['Immunité à la psychologie'] }],
  ['immunité à la Peur d’un miracle', { extensions: { v5: { specialStates: { fearImmune: true } } } }],
  ['immunité à la Peur et à la Terreur d’un sort', { extensions: { v5: { specialStates: { fearTerrorImmunity: true } } } }]
]) test(`${label} pendant une Peur en cours : elle n’a plus d’effet, et revient si l’immunité cesse`, () => {
  const before = frightened(), immune = { ...before, ...extra };
  assert.deepEqual(suffers(immune), [false, false, false, false]);
  assert.equal(previewGenericFearEncounter({ author: orc, target: person('hero', extra), rating: 2 }).reason, 'psychology-immunity');
  assert.deepEqual(suffers({ ...immune, talents: [], traits: [], extensions: { v5: {} } }), [true, true, true, true]);
});

test('L’immunité ne vaut que contre le groupe choisi', () => {
  assert.deepEqual(suffers({ ...frightened(), talents: [talent('fearless', 'Nains')] }), [true, true, true, true]);
});

test('Belliqueux : immunisé tant qu’il a l’Élan, qu’une Peur plus ancienne ne lui retire pas', () => {
  const owner = { ...frightened(), traits: ['Belliqueux'], extensions: { v5: { hasMomentum: true } } };
  assert.equal(isFrightened(owner), false);
  assert.equal(isFrightened(withMomentum(owner, false)), true);
  assert.equal(hasMomentum(withMomentum(withMomentum(owner, false), true)), false);
});

test('Peur que les Morts-vivants ne peuvent ignorer (p. 223) : leur immunité ne l’éteint pas ensuite', () => {
  const undead = { ...frightened(orc, { ignoreUndeadImmunity: true }), traits: ['Mort-vivant', 'Immunité à la psychologie'] };
  assert.equal(isFrightened(undead), true);
});

test('Terreur résolue : Sans peur couvre la Peur qui suit, pas la Terreur elle-même', () => {
  const brave = person('hero', { talents: [talent('fearless', 'Orques')] });
  const terror = previewGenericTerrorEncounter({ author: orc, target: brave, rating: 2 });
  assert.equal(terror.addedStates.length, 1);
  const after = resolveGenericTerrorTest({ actor: { ...brave, states: terror.addedStates }, terrorEffectId: terror.addedStates[0].id, test: { success: true, sl: 1 } }).participant;
  assert.deepEqual(suffers(after), [false, false, false, false]);
});
