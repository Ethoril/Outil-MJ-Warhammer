// Audit 1.6 (3) — bestiaire / profil de Réserve sans compétence Athlétisme ni M : une saisie manuelle confirmée
// par le MJ (même patron que le Croche-pied, `athleticsScore` dans store.js) doit rendre Flee/Sprint calculables.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { previewV5BrokenEscape } from '../../../js/core/v5-broken-escape.js';

const brise = [{ id: 'b1', key: 'brise', name: 'Brisé', level: 1 }];
// Profil de Réserve : pas de compétence résolue, pas de caracs.M.
const bestiaire = { id: 'bestiaire', name: 'Bestiaire', zone: 'active', hp: 12, caracs: { Ag: 35 }, states: structuredClone(brise), talents: [], skills: [], extensions: { v5: {} } };
const turn = { encounterId: 'e', turnId: 't', round: 1 };
const sequence = { turnId: 't', fleeCommitted: true, visibleToAnyEnemy: true, moveMode: 'run' };

describe('Audit 1.6c — repli sur saisie manuelle MJ pour un profil sans Athlétisme / sans M', () => {
  test('Flee sans M : le Mouvement de base saisi et confirmé par le MJ rend l’aperçu prêt', () => {
    const sansM = previewV5BrokenEscape({
      state: { combat: { participants: [bestiaire] } }, actor: bestiaire, actorId: 'bestiaire', action: 'flee',
      facts: { visibleToAnyEnemy: true, engagedEnemyIds: [], moveMode: 'run', visibleToAnyEnemyAfter: true },
      turn
    });
    assert.equal(sansM.ready, false, 'sans M ni saisie, Flee reste bloqué');
    const avecM = previewV5BrokenEscape({
      state: { combat: { participants: [bestiaire] } }, actor: bestiaire, actorId: 'bestiaire', action: 'flee',
      facts: { visibleToAnyEnemy: true, engagedEnemyIds: [], moveMode: 'run', visibleToAnyEnemyAfter: true, movement: 5, movementConfirmed: true },
      turn
    });
    assert.equal(avecM.ready, true, `le M saisi et confirmé par le MJ doit suffire : ${avecM.error || ''}`);
    assert.equal(avecM.moveDistance, 20, 'run x4 sur M=5');
  });

  test('Sprint sans Athlétisme : le score d’Athlétisme saisi et confirmé par le MJ rend l’aperçu prêt', () => {
    const sansScore = previewV5BrokenEscape({
      state: { combat: { participants: [bestiaire] } }, actor: bestiaire, actorId: 'bestiaire', action: 'sprint',
      facts: { visibleToAnyEnemyAfter: false, movement: 5, movementConfirmed: true }, roll: 42, sequence, turn
    });
    assert.equal(sansScore.ready, false, 'sans Athlétisme ni score saisi, Sprint reste bloqué');
    const avecScore = previewV5BrokenEscape({
      state: { combat: { participants: [bestiaire] } }, actor: bestiaire, actorId: 'bestiaire', action: 'sprint',
      facts: { visibleToAnyEnemyAfter: false, athleticsScore: 40, athleticsScoreConfirmed: true, movement: 5, movementConfirmed: true },
      roll: 42, sequence, turn
    });
    assert.equal(avecScore.ready, true, `le score d’Athlétisme confirmé par le MJ doit suffire : ${avecScore.error || ''}`);
    assert.equal(avecScore.test.score, 40);
    assert.ok(avecScore.sprintDistance > 0);
  });
});

test('1.6 — devenu Sonné après Flee, le Brisé peut Sprinter avec un Mouvement réduit', () => {
  const stunned = { ...bestiaire, caracs: { ...bestiaire.caracs, M: 5 }, states: [
    ...brise, { id: 's1', key: 'sonne', name: 'Sonné', level: 1 }
  ] };
  const plan = previewV5BrokenEscape({
    state: { combat: { participants: [stunned] } }, actor: stunned, action: 'sprint', turn,
    sequence: { ...sequence, moveDistance: 20 }, roll: 23,
    facts: { visibleToAnyEnemyAfter: false, athleticsScore: 40, athleticsScoreConfirmed: true }
  });
  assert.equal(plan.ready, true, plan.error);
  assert.equal(plan.moveDistance, 20, 'la distance de Flee déjà jouée est conservée');
  assert.equal(plan.test.sl, 3, 'le Test commun compte le malus de Sonné');
  assert.equal(plan.sprintDistance, 13, 'Run = (5 / 2) × 4, puis les DR');
});
