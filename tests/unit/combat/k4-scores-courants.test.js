// K4 : après la Bénédiction de Bataille (+10 CC) ou sous un malus (−10 Ag), les listes montrent le score que le calcul prend,
// tiré de la même fonction (`currentActionScore`) : défenses (compétence, arme, Parade, Esquive), libellé du jet d'attaque, barre
// d'actions. Le calcul ne change pas et ne compte pas deux fois la Bénédiction.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { currentActionScore } from '../../../js/core/v5-combat-rules.js';
import { defenseOptions, actionLabel } from '../../../js/ui/resolution-panel.js';
import { preparedActionRows } from '../../../js/ui/workspace/plateau.js';

const base = { M: 4, CC: 30, CT: 30, F: 30, E: 30, I: 30, Ag: 30, Dex: 30, Int: 30, FM: 30, Soc: 30 };
const blessed = { id: 'tir', name: 'Tireuse', camp: 'pj', zone: 'active', hp: 12, maxHp: 12, caracs: { ...base, CC: 40, Ag: 20 }, states: [], talents: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 },
  skills: [{ id: 'skill-45_73_71_75_69_76_65-base', name: 'Esquive', carac: 'Ag', status: 'resolved', total: 50 },
    { id: 'skill-melee-base', name: 'Corps à corps (Base)', carac: 'CC', status: 'resolved', total: 60, group: 'Corps à corps' }],
  actions: [{ id: 'sword', name: 'Épée', type: 'attack', attr: 'CC', base: 60, damage: 4 }, { id: 'parry', name: 'Parade', type: 'defense', attr: 'CC', base: 60 }],
  extensions: { v5: { baseCaracs: base, divineEffects: [{ id: 'bless', statModifiers: { CC: 10 } }], spellEffects: [{ id: 'malus', statModifiers: { Ag: -10 } }] } } };
const troll = { id: 'troll', name: 'Troll', camp: 'ennemi', zone: 'active', hp: 30, maxHp: 30, caracs: { ...base }, states: [], talents: [], equipment: [], skills: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} } };

const defenderScore = option => {
  const preview = previewResolution({ actor: troll, target: blessed, baseRevision: 0, round: 1, roll: 50,
    action: { type: 'attack', attr: 'CC', base: 45, damage: 6 }, attackContext: { ranged: false },
    defense: { extensions: option.extensions, attr: option.attr, roll: '50', base: String(option.base), mod: option.mod || 0, qualities: option.qualities || [], label: option.statLabel },
    v5: { kind: 'melee', context: {} }, v5State: { participants: [troll, blessed] } });
  return preview.defenderTest?.result?.target ?? preview.defenderTest?.target ?? preview.defenderTest?.score;
};

test('K4 — défenses : la liste montre le score du calcul (Bénédiction +10 CC, malus −10 Ag)', () => {
  const options = defenseOptions(blessed, blessed.actions);
  const byLabel = Object.fromEntries(options.map(option => [option.statLabel, option]));
  assert.equal(byLabel.Parade.label, 'Parade · 70');
  assert.equal(byLabel['Épée'].label, 'Épée · 70');
  assert.equal(byLabel['Corps à corps (Base)'].label, 'Corps à corps (Base) · 70');
  assert.equal(byLabel.Esquive.label, 'Esquive · 40', 'un malus se voit aussi');
  assert.equal(byLabel.CC.label, 'CC · 40');
  for (const name of ['Parade', 'Épée', 'Corps à corps (Base)', 'Esquive']) {
    const option = byLabel[name];
    const printed = name === 'Esquive' ? 50 : 60;
    assert.equal(option.base, currentActionScore(blessed, { attr: option.attr, base: printed }), `${name} : même source que le calcul`);
    assert.equal(defenderScore(option), option.base, `${name} : le calcul prend la valeur affichée, sans recompter la Bénédiction`);
  }
});

test('K4 — le calcul est inchangé : la valeur brute de la fiche donne le même score que l’option affichée', () => {
  const raw = { statLabel: 'Parade', attr: 'CC', base: 60, extensions: {} };
  assert.equal(defenderScore(raw), 70);
});

test('K4 — attaques : libellé de l’action et barre d’actions montrent le score du calcul', () => {
  assert.equal(actionLabel(blessed.actions[0], blessed), 'Épée · 70');
  assert.equal(actionLabel(blessed.actions[0]), 'Épée · 60', 'sans acteur connu : la base saisie');
  const [row] = preparedActionRows({ actor: blessed, actions: [blessed.actions[0]], actionKeys: ['sword'] });
  assert.match(row.consequence, /^CC 70 · dégâts/);
  const sans = { ...blessed, caracs: { ...base }, extensions: { v5: { baseCaracs: base } } };
  assert.match(preparedActionRows({ actor: sans, actions: [sans.actions[0]], actionKeys: ['sword'] })[0].consequence, /^CC 60 · dégâts/, 'sans effet : inchangé');
});
