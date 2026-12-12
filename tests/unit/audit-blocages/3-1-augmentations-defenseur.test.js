// Lot 6 · Cas 3.1 (confirmé humain) : un PJ défenseur testé sur une compétence avancée sans
// augmentations renseignées bloque le calcul (« …ne sont pas renseignées… ») sans aucun champ de saisie
// côté défenseur. Le champ « Augmentations de cette compétence avancée » doit être rendu aussi pour le
// défenseur (draft.defenseContext.advancedSkillAdvances), comme il l'est déjà pour l'attaquant.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { renderResolutionPanel } from '../../../js/ui/resolution-panel.js';
import { getReferenceCatalogue } from '../../../js/core/reference-catalog.js';
import { installDom, inputsByLabel } from './dom-shim.js';

const SKILL_ID = 'skill-43_6f_72_70_73_20_e0_20_63_6f_72_70_73-44_65_75_78_20_6d_61_69_6e_73'; // Corps à corps (Deux mains), basic === false
const catalogue = getReferenceCatalogue();
const referenceSkill = catalogue.skills.find(row => row.id === SKILL_ID);
assert.ok(referenceSkill && referenceSkill.basic === false, 'compétence avancée réelle du catalogue');

const actor = { id: 'atk', name: 'Attaquant', kind: 'PJ', camp: 'pj', zone: 'active', hp: 30, maxHp: 30,
  caracs: { CC: 50, CT: 60, F: 30, E: 30, I: 40, Ag: 40 }, skills: [], states: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} } };
// PJ lié (ficheSnapshot) dont la compétence avancée n'a pas d augmentations renseignées.
const defenderSkill = { id: SKILL_ID, name: referenceSkill.nom, group: 'Corps à corps', basic: false, carac: 'CC', total: 55, advances: undefined, status: 'resolved' };
const defender = { id: 'pj-def', name: 'PJ Défenseur', kind: 'PJ', camp: 'ennemi', zone: 'active', hp: 30, maxHp: 30,
  caracs: { CC: 55, CT: 50, F: 30, E: 30, I: 40, Ag: 40 }, skills: [defenderSkill], states: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} },
  ficheSnapshot: { skills: [{ ...defenderSkill }], coverage: { skills: 'present' } } };

const base = (defenseContext = {}) => ({
  actor, target: defender, baseRevision: 0, round: 1,
  action: { type: 'attack', attr: 'CC', base: 50, damage: 5, qualities: [] },
  roll: 40,
  defense: { type: 'skill', base: 55, attr: 'CC', roll: 60, extensions: { fiche: { skillId: SKILL_ID } },
    v5: { kind: 'melee', context: { skillId: SKILL_ID, ...defenseContext } } },
  v5: { kind: 'melee', context: {} },
  v5State: { participants: [actor, defender] }
});

test('3.1 noyau — la défense sur compétence avancée sans augmentations bloque, defenseContext.advancedSkillAdvances débloque', () => {
  const blocked = previewResolution(base());
  assert.ok(blocked.unresolved.some(text => /augmentations de cette compétence avancée ne sont pas renseignées/.test(text)),
    blocked.unresolved.join(' | '));
  const arbitrated = previewResolution(base({ advancedSkillAdvances: 2 }));
  assert.equal(arbitrated.unresolved.some(text => /compétence avancée/.test(text)), false, arbitrated.unresolved.join(' | '));
});

test('3.1 UI — le panneau rend « Augmentations de cette compétence avancée » pour le défenseur (defenseContext)', () => {
  const restore = installDom();
  try {
    const selected = [];
    const handlers = { select(patch) { selected.push(patch); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
    const action = { id: 'att', type: 'attack', base: 50, attr: 'CC', damage: 5, qualities: [] };
    const defenseOption = { value: 'skill:' + SKILL_ID, label: referenceSkill.nom + ' · 55', statLabel: referenceSkill.nom,
      base: 55, attr: 'CC', type: 'skill', extensions: { fiche: { skillId: SKILL_ID } }, v5: { kind: 'melee' } };
    const draft = { attackRoll: '40', defenseRoll: '60', v5Context: {}, defenseContext: {}, preview: null, round: 1 };
    const panel = renderResolutionPanel({
      draft, actor, participants: [actor, defender], actions: [action], actionKey: 'att', type: 'attack', target: defender,
      groups: { allies: [actor], adversaries: [defender] },
      defense: { options: [defenseOption], option: defenseOption },
      previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
      canCalculate: true, canApply: true, handlers
    });
    const fields = inputsByLabel(panel, 'Augmentations de cette compétence avancée');
    assert.ok(fields.length >= 1, 'aucun champ « Augmentations de cette compétence avancée » rendu pour le défenseur');
    fields[0].value = '2';
    fields[0].emit('change');
    assert.equal(selected.at(-1)?.defenseContext?.advancedSkillAdvances, 2,
      'la saisie défenseur doit alimenter draft.defenseContext.advancedSkillAdvances');
  } finally { restore(); }
});
