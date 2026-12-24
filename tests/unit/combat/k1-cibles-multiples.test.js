// K1 : cibles multiples (Explosion, Dispersion). La cible de l'attaque compte comme cochée tant que le MJ n'a rien écrit ;
// changer de cible déplace la case précochée et garde les autres choix ; le panneau met la cible en tête, précochée, et le
// groupe entier (pas sa première case) porte le champ exigé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chosenMultiTargets, retargetMultiTargets, withMultiTargetDefaults } from '../../../js/ui/resolution-panel/multi-targets.js';
import { previewHpLoss, previewResolution } from '../../../js/core/resolution.js';
import { previewV5Spread } from '../../../js/core/v5-weapon-qualities.js';
import { renderResolutionPanel, applicationBlockingReasons } from '../../../js/ui/resolution-panel.js';
import { installDom, collect } from '../audit-blocages/dom-shim.js';

const fighter = (id, name) => ({ id, name, camp: id === 'tir' ? 'allies' : 'foes', zone: 'active', hp: 30, maxHp: 30, caracs: { CT: 60, F: 30, E: 30 },
  states: [], skills: [], equipment: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} } });
const tir = fighter('tir', 'Tireuse'), troll = fighter('troll', 'Troll'), gob = fighter('gob', 'Gobelin');
const participants = [tir, troll, gob];
const blast = [{ id: 'explosion', parameter: '3' }];

test('K1 — la cible de l’attaque est précochée tant que le MJ n’a rien écrit ; une liste écrite, même vide, l’emporte', () => {
  assert.deepEqual(withMultiTargetDefaults({}, blast, 'troll').explosionTargetIds, ['troll']);
  assert.deepEqual(withMultiTargetDefaults({}, [{ id: 'dispersion', parameter: '3' }], 'troll').spreadTargetIds, ['troll']);
  assert.deepEqual(withMultiTargetDefaults({ explosionTargetIds: [] }, blast, 'troll').explosionTargetIds, []);
  assert.equal('explosionTargetIds' in withMultiTargetDefaults({}, [{ id: 'empaleuse' }], 'troll'), false, 'pas d’Explosion : rien n’est ajouté');
  assert.equal('explosionTargetIds' in withMultiTargetDefaults({}, blast, null), false);
  assert.deepEqual(chosenMultiTargets({}, 'explosionTargetIds', 'troll'), ['troll']);
  assert.deepEqual(chosenMultiTargets({ explosionTargetIds: ['gob'] }, 'explosionTargetIds', 'troll'), ['gob']);
});

test('K1 — changer de cible : la nouvelle est précochée en tête, l’ancienne décochée, les autres choix restent', () => {
  assert.deepEqual(retargetMultiTargets({ explosionTargetIds: ['troll', 'tir'] }, 'troll', 'gob').explosionTargetIds, ['gob', 'tir']);
  assert.deepEqual(retargetMultiTargets({ spreadTargetIds: ['tir'] }, 'troll', 'gob').spreadTargetIds, ['gob', 'tir'], 'cible décochée par le MJ : la nouvelle est précochée');
  assert.deepEqual(retargetMultiTargets({ explosionTargetIds: ['troll', 'gob'] }, 'troll', 'none').explosionTargetIds, ['gob']);
  assert.equal('explosionTargetIds' in retargetMultiTargets({}, 'troll', 'gob'), false, 'liste jamais écrite : reste absente');
});

test('K1 — moteur : la cible précochée donne les mêmes Blessures qu’en cochant à la main', () => {
  const input = context => ({ actor: tir, target: troll, baseRevision: 0, round: 1, roll: 35,
    action: { type: 'attack', attr: 'CT', base: 60, damage: 8, qualities: blast }, attackContext: { ranged: true },
    v5: { kind: 'ranged', context }, v5State: { participants } });
  const auto = previewResolution(input(withMultiTargetDefaults({}, blast, 'troll')));
  const manual = previewResolution(input({ explosionTargetIds: ['troll'] }));
  assert.deepEqual(auto.unresolved, manual.unresolved);
  assert.equal(auto.unresolved.some(text => /Explosion/.test(text)), false, auto.unresolved.join(' | '));
  assert.ok(previewHpLoss(auto) > 0, 'des Blessures sont proposées');
  assert.equal(previewHpLoss(auto), previewHpLoss(manual));
  const unchecked = previewResolution(input({ explosionTargetIds: [] }));
  assert.ok(unchecked.unresolved.some(text => /Explosion : inclure la cible initiale/.test(text)), 'décochée : l’outil redit ce qui manque');
});

test('K1 — panneau : liste entière, cible en tête et précochée, groupe nommé qui porte le champ exigé', () => {
  const restore = installDom();
  try {
    const selected = [];
    const handlers = { select(patch) { selected.push(patch); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
    const action = { id: 'bomb', type: 'attack', attr: 'CT', base: 60, damage: 8, qualities: blast };
    const panel = renderResolutionPanel({ draft: { attackRoll: '35', v5Context: {}, defenseContext: {}, preview: null, round: 1 }, actor: tir, participants,
      actions: [action], actionKey: 'bomb', type: 'attack', target: troll, groups: { allies: [], adversaries: [troll, gob] },
      defense: { options: [{ value: 'CC', statLabel: 'CC', base: 30, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 30, attr: 'CC' } },
      previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 }, canCalculate: true, canApply: true, handlers });
    const [group] = collect(panel, el => el.tagName === 'FIELDSET' && el.attributes?.['aria-label'] === 'Explosion : cibles dans le diamètre');
    assert.ok(group, 'groupe nommé');
    assert.equal(group.dataset.blockingField, 'explosion-targets', 'le groupe entier porte le champ exigé');
    assert.equal(collect(panel, el => el.tagName === 'INPUT' && el.dataset?.blockingField === 'explosion-targets').length, 0, 'aucune case seule');
    const boxes = collect(group, el => el.tagName === 'INPUT');
    assert.deepEqual(boxes.map(box => box.attributes['aria-label'].split(' · ')[1]), ['Troll', 'Tireuse', 'Gobelin']);
    assert.deepEqual(boxes.map(box => box.checked), [true, false, false]);
    boxes[2].checked = true;
    boxes[2].emit('change');
    assert.deepEqual(selected.at(-1).v5Context.explosionTargetIds, ['troll', 'gob']);
  } finally { restore(); }
});

test('K1 — tout message du moteur sur le choix des cibles mène à leur liste', () => {
  const focusOf = text => applicationBlockingReasons({ unresolved: [text] }, {}, false).find(row => row.text === text)?.focus;
  const plan = (rangeBand, targetIds) => previewV5Spread({ qualities: [{ id: 'dispersion', parameter: '1' }], rangeBand, targetIds, weaponDamage: 5 }).unresolved;
  for (const [text] of [plan('short', ['a', 'b', 'c']), plan('point-blank', ['a', 'b']), plan('short', []), ['Dispersion : toutes les cibles choisies doivent être des participants actifs.']])
    assert.equal(focusOf(text), 'spread-targets', text);
  assert.equal(focusOf('Explosion : toutes les cibles désignées doivent être des participants actifs.'), 'explosion-targets');
  assert.equal(focusOf(plan(undefined, ['a'])[0]), 'spread-band');
});
