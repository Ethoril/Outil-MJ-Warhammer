// Lot 6 · Cas 1.13 : une maladresse du défenseur (d10 = 9 cheville tordue, 10 allié touché,
// 99–100 incident de poudre) doit proposer les mêmes sous-champs que côté attaquant,
// écrits dans `defenseContext` — sinon le MJ est bloqué sans pouvoir saisir les dés requis.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { renderResolutionPanel } from '../../../js/ui/resolution-panel.js';
import { installDom, collect, inputsByLabel } from './dom-shim.js';

const fighter = (id, camp, extra = {}) => ({ id, name: id, kind: 'PJ', camp, zone: 'active', hp: 30, maxHp: 30,
  caracs: { CC: 50, CT: 60, F: 30, E: 30, I: 40, Ag: 40 }, skills: [], states: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });

const actor = fighter('attaquant', 'pj');
const target = fighter('defenseur', 'ennemi');
const ally = fighter('allie', 'ennemi');
const action = { id: 'att', type: 'attack', base: 60, attr: 'CC', damage: 5, qualities: [] };
const participants = [actor, target, ally];

// Défense ratée en double (88) => maladresse du défenseur.
const defenseInput = (context) => ({ base: 40, roll: 88, v5: { kind: 'melee', context } });
const previewFor = (defenseContext) => previewResolution({
  actor, target, action, roll: 30, baseRevision: 0,
  v5: { kind: 'melee', context: {} },
  defense: defenseInput(defenseContext),
  v5State: { participants }
});

const renderPanel = (draft) => {
  const selected = [];
  const handlers = { select(patch) { selected.push(patch); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
  const panel = renderResolutionPanel({
    draft, actor, participants, actions: [action], actionKey: 'att', type: 'attack', target,
    groups: { allies: [actor], adversaries: [target, ally] },
    defense: { options: [{ value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' } },
    previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
    canCalculate: true, canApply: true, handlers
  });
  return { panel, selected };
};

test('1.13 noyau — fournir les sous-dés de la maladresse 9 du défenseur dans defenseContext rend l’aperçu applicable', () => {
  const preview = previewFor({ defenderFumbleRoll: 9, fumbleDurationRoll: 3, fumbleLocationRoll: 2 });
  assert.equal(preview.unresolved.some(text => /cheville tordue/i.test(text)), false, preview.unresolved.join(' | '));
  assert.equal(preview.combatFailure?.defender?.outcome?.id, 'twisted-ankle');
});

test('1.13 UI — maladresse 9 du défenseur : les champs « durée » et « localisation de jambe » sont rendus et écrivent defenseContext', () => {
  const restore = installDom();
  try {
    const preview = previewFor({ defenderFumbleRoll: 9 });
    const { panel, selected } = renderPanel({ attackRoll: '30', defenseRoll: '88', v5Context: {}, defenseContext: { defenderFumbleRoll: 9 }, preview, round: 1 });
    const duree = inputsByLabel(panel, 'Cheville : durée');
    const localisation = inputsByLabel(panel, 'Cheville : localisation');
    assert.ok(duree.length >= 1, 'aucun champ « Cheville : durée » rendu pour le défenseur');
    assert.ok(localisation.length >= 1, 'aucun champ « Cheville : localisation de jambe » rendu pour le défenseur');
    duree[0].value = '4';
    duree[0].emit('input');
    const patch = selected.at(-1);
    assert.ok(patch?.defenseContext, 'le champ doit écrire dans defenseContext');
    assert.equal(patch.defenseContext.fumbleDurationRoll, 4);
    localisation[0].value = '7';
    localisation[0].emit('input');
    assert.equal(selected.at(-1)?.defenseContext?.fumbleLocationRoll, 7);
  } finally { restore(); }
});

test('1.13 UI — maladresse 10 du défenseur : les alliés à portée et les dés de sélection sont rendus pour le défenseur', () => {
  const restore = installDom();
  try {
    const preview = previewFor({ defenderFumbleRoll: 10 });
    const { panel, selected } = renderPanel({ attackRoll: '30', defenseRoll: '88', v5Context: {}, defenseContext: { defenderFumbleRoll: 10 }, preview, round: 1 });
    const allies = inputsByLabel(panel, 'Maladresse 10 : alliés à portée');
    assert.ok(allies.length >= 1, 'aucun sélecteur d’alliés rendu pour la maladresse 10 du défenseur');
    const noAlly = inputsByLabel(panel, 'aucun allié n’est à portée');
    assert.ok(noAlly.length >= 1, 'aucune case « aucun allié à portée » pour le défenseur');
    noAlly[0].checked = true;
    noAlly[0].emit('change');
    assert.equal(selected.at(-1)?.defenseContext?.allyRangeConfirmed, true);
  } finally { restore(); }
});

test('1.13 UI — incident de poudre du défenseur (99–100) : le champ « Incident de poudre » est rendu pour le défenseur', () => {
  const restore = installDom();
  try {
    const gun = { id: 'pistolet', name: 'Pistolet à poudre noire', kind: 'weapon', keywords: ['a-poudre-noire'], damage: 4 };
    const armedDefender = fighter('defenseur', 'ennemi', { equipment: [gun] });
    const defenseGun = { base: 40, roll: 99, v5: { kind: 'ranged', context: {} }, extensions: { fiche: { equipmentId: 'pistolet' } } };
    const preview = previewResolution({
      actor, target: armedDefender, action, roll: 30, baseRevision: 0,
      v5: { kind: 'melee', context: {} },
      defense: defenseGun,
      v5State: { participants: [actor, armedDefender, ally] }
    });
    assert.ok(preview.combatFailure?.defenderMisfire, 'le noyau doit signaler un incident de poudre du défenseur');
    const { panel, selected } = renderPanel({ attackRoll: '30', defenseRoll: '99', v5Context: {}, defenseContext: {}, preview, round: 1 });
    const incident = collect(panel, el => el.tagName === 'INPUT' && /incident de poudre/i.test(String(el.attributes?.['aria-label'] || '')));
    const defenderIncident = incident.filter(el => true);
    assert.ok(defenderIncident.length >= 1, 'aucun champ « Incident de poudre » rendu pour le défenseur');
    defenderIncident.at(-1).value = '3';
    defenderIncident.at(-1).emit('input');
    assert.equal(selected.at(-1)?.defenseContext?.powderIncidentRoll, 3, 'le champ incident doit écrire defenseContext.powderIncidentRoll');
  } finally { restore(); }
});
