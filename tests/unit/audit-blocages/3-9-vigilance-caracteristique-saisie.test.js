// Audit 3.9 — tableau d’initiative : un surpris porteur de Vigilance sans compétence Perception et sans caracs.I
// sur sa fiche, mais dont le MJ a saisi le « I » dans le tableau, doit pouvoir lancer son d100 de Vigilance.
// Aujourd’hui vigilanceScore() ne lit que skills.Perception et caracs.I : il émet field 'vigilanceScore',
// qu’aucun champ de l’interface ne rend → « Commencer le round 1 » reste bloqué sans aucune saisie possible.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { prepareCombatInitiative } from '../../../js/core/turn-order.js';

const aware = { id: 'talent-combat-aware', name: 'Vigilance', rank: 1, status: 'resolved' };
// Combattant créé sans caracs.I (seule l’initiative legacy est remplie) ni Perception : le MJ saisit son I dans le tableau.
const typed = (id, camp = 'pj') => ({
  id, name: id, kind: 'PJ', camp, zone: 'active', initiative: 40, hp: 10, maxHp: 10,
  states: [], talents: [aware], skills: [], caracs: { CC: 40, Int: 40 }, extensions: { v5: {} }
});
const bystander = (id, camp = 'ennemi') => ({
  id, name: id, kind: 'PNJ', camp, zone: 'active', initiative: 30, hp: 10, maxHp: 10,
  states: [], talents: [], skills: [], caracs: { I: 30, CC: 40 }, extensions: { v5: {} }
});

describe('Audit 3.9 — Vigilance d’un surpris dont le I a été saisi dans le tableau d’initiative', () => {
  test('la caractéristique saisie dans le tableau alimente le score de Vigilance : le round 1 peut démarrer', () => {
    const rows = [typed('vig'), bystander('foe')];
    const plan = prepareCombatInitiative(rows, {
      diceById: { vig: 5, foe: 7 },
      characteristicById: { vig: 45, foe: 30 },
      surprisedCamp: 'pj',
      vigilanceRolls: { vig: 40 }
    });
    const scoreNeeds = plan.needsInput.filter(row => row.field === 'vigilanceScore');
    assert.equal(scoreNeeds.length, 0, `aucun champ 'vigilanceScore' non rendu ne doit bloquer (reçu : ${JSON.stringify(plan.needsInput)})`);
    assert.equal(plan.ready, true, `le round 1 doit pouvoir commencer (reçu : ${JSON.stringify(plan.needsInput)})`);
    assert.equal(plan.vigilance.length, 1);
    assert.equal(plan.vigilance[0].score, 45, 'le score de Vigilance est la caractéristique saisie dans le tableau');
    assert.equal(plan.vigilance[0].success, true, 'd100 40 contre I 45 : réussite');
  });

  test('sans I du tout (ni fiche, ni saisie tableau), le besoin porte sur la caractéristique elle-même', () => {
    const noI = { ...typed('vig'), initiative: 0 };
    const plan = prepareCombatInitiative([noI, bystander('foe')], {
      diceById: { vig: 5, foe: 7 },
      characteristicById: { foe: 30 }, // aucun I saisi pour 'vig'
      surprisedCamp: 'pj',
      vigilanceRolls: { vig: 40 }
    });
    assert.ok(plan.needsInput.some(row => row.field === 'characteristic' && row.participantId === 'vig'),
      'sans aucune source d’I, c’est la caractéristique qu’il faut saisir (champ « I » rendu par le tableau)');
  });
});
