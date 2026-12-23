// Lectures du livre tranchées par David le 23/12/2026 (docs/DECISIONS_LOT_9_2026-12-23.md) : points 1, 3, 9, 11.
import test from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { evaluateV5Talents } from '../../../js/core/v5-talents.js';
import { refreshEffectLayers } from '../../../js/core/v5-magic-effects.js';
import { getReferenceCatalogue } from '../../../js/core/reference-catalog.js';

const person = (id, extra = {}) => ({ id, name: id, kind: 'PNJ', zone: 'active', hp: 20, maxHp: 20, size: 'average', species: 'Humain',
  caracs: { CC: 60, CT: 60, F: 30, E: 30, I: 40, Ag: 40, FM: 40, Int: 40 }, skills: [], talents: [], traits: [], states: [], equipment: [], actions: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, ...extra, extensions: { v5: { hasMomentum: false, ...(extra.v5 || {}) } } });

test('Point 1 — tir esquivé mais réussi : les Dégâts prennent le DR du tir seul, pas le DR net (V5 p. 164)', () => {
  const shot = (defense, extra = {}) => previewResolution({ actor: person('a'), target: person('b'), action: { type: 'attack', attr: 'CT', base: 60, damage: 5 },
    roll: 20, v5: { kind: 'ranged' }, attackContext: { ranged: true }, ...(defense ? { defense } : {}), ...extra });
  const alone = shot(null), dodged = shot({ base: 40, roll: 21, attr: 'Ag', label: 'Esquive', v5: {} });
  assert.equal(dodged.opposition.netSl, 2, 'tir +4 DR, esquive +2 DR');
  assert.equal(dodged.damage.finalDamage, alone.damage.finalDamage);
  assert.equal(dodged.damage.sl, 4);
  const melee = previewResolution({ actor: person('a'), target: person('b'), action: { type: 'attack', attr: 'CC', base: 60, damage: 5 }, roll: 20, v5: { kind: 'melee' },
    defense: { base: 40, roll: 21, attr: 'CC', v5: { kind: 'melee' } } });
  assert.equal(melee.damage.sl, 2, 'en mêlée, le DR net de l’opposition');
});

test('Point 3 — Assommante compare les Blessures infligées, pas celles qui restaient à la cible (V5 p. 305)', () => {
  const target = person('b', { hp: 2, caracs: { ...person('x').caracs, E: 40 } });
  const preview = previewResolution({ actor: person('a'), target, action: { type: 'attack', attr: 'CC', base: 60, damage: 6, qualities: ['assommante'] }, roll: 10, v5: { kind: 'melee' },
    defense: { base: 40, roll: 90, attr: 'CC', v5: { kind: 'melee' } } });
  assert.equal(preview.location.key, 'HEAD');
  assert.ok(preview.damage.finalDamage >= 4);
  assert.ok(preview.targetConditionApplication.some(row => row.source?.keywordId === 'assommante'));
});

test('Point 9 — la parade à l’arme de cavalerie a aussi l’Avantage contre plus petit que la monture (V5 p. 168)', () => {
  const lance = getReferenceCatalogue().items.find(row => row.kind === 'weapon' && row.name === 'Lance de cavalerie');
  const rider = person('b', { v5: { mounted: true, mountId: 'horse' }, equipment: [lance] });
  const horse = person('horse', { name: 'Cheval', size: 'large' });
  const attack = (defense, extra = {}) => previewResolution({ actor: person('a', extra), target: rider, action: { type: 'attack', attr: 'CC', base: 60, damage: 5, reach: 'Longue' }, roll: 20,
    v5: { kind: 'melee' }, defense: { base: 40, roll: 31, ...defense }, v5State: { participants: [person('a', extra), rider, horse] } });
  const has = preview => preview.opposition.defender.advantage.advantage.some(row => row.id === 'mounted:cavalry-against-smaller');
  const parry = { attr: 'CC', v5: { kind: 'melee' }, extensions: { fiche: { equipmentId: lance.id } } };
  assert.equal(has(attack(parry)), true);
  assert.equal(has(attack(parry, { size: 'enormous' })), false, 'attaquant plus grand que la monture');
  assert.equal(has(attack({ attr: 'CC', v5: { kind: 'melee' } })), false, 'sans l’arme de cavalerie');
  assert.equal(has(attack({ ...parry, attr: 'Ag', label: 'Esquive', v5: {} })), false, 'l’Esquive n’est pas un Test de mêlée');
});

test('Point 11 — Sauvagerie ne prête que le double jet du critique, pas la neutralisation silencieuse (V5 p. 221)', () => {
  const layer = { id: 'l', type: 'grant-talent', consumeOn: 'critical', grantedTalents: [{ id: 'talent-strike-to-injure', rank: 1 }] };
  const blessed = person('a', { v5: { divineEffects: [layer] } });
  const next = refreshEffectLayers(blessed) || blessed, owner = person('o', { talents: [{ id: 'talent-strike-to-injure', status: 'resolved', rank: 1 }] });
  const silent = who => evaluateV5Talents(who, { event: 'test.beforeRoll', role: 'attacker', context: { silentTakedown: true } }).proposals.length;
  const severity = who => evaluateV5Talents(who, { event: 'critical.beforeTable', role: 'attacker', context: {} }).proposals.length;
  assert.ok(next.talents.some(row => row.id === 'talent-strike-to-injure'));
  assert.equal(severity(next), severity(owner)); assert.ok(severity(owner) > 0);
  assert.ok(silent(owner) > 0, 'le vrai Talent garde sa dispense');
  assert.equal(silent(next), 0);
});
