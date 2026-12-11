// Audit 1.7 — Sprint d’un Brisé avec Avantage (inversion facultative) : sans choix MJ, l’aperçu doit porter le
// test et ses options (`test.preview.choiceRequired`) pour que le panneau puisse rendre le <select> ; fournir le
// choix doit rendre l’aperçu prêt.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { previewV5BrokenEscape } from '../../../js/core/v5-broken-escape.js';
import { brokenEscapeChoiceOptions } from '../../../js/ui/v5-broken-escape-panel.js';

const brise = [{ id: 'b1', key: 'brise', name: 'Brisé', level: 1 }];
// Contorsionniste (talent-contortionist) : Avantage sur Athlétisme quand `escapingBonds` est confirmé par le MJ.
const actor = {
  id: 'runner', name: 'runner', zone: 'active', hp: 15, caracs: { Ag: 40, M: 4 }, states: structuredClone(brise),
  talents: [{ id: 'talent-contortionist', name: 'Contorsionniste', status: 'resolved', rank: 1 }],
  skills: [{ id: 'skill-41_74_68_6c_e9_74_69_73_6d_65-base', name: 'Athlétisme', carac: 'Ag', status: 'resolved', total: 55 }],
  extensions: { v5: {} }
};
const turn = { encounterId: 'e', turnId: 't', round: 1 };
const sequence = { turnId: 't', fleeCommitted: true, visibleToAnyEnemy: true, moveMode: 'run' };
const facts = { visibleToAnyEnemyAfter: false, conditionContext: { escapingBonds: true, skillId: 'skill-41_74_68_6c_e9_74_69_73_6d_65-base' } };
const input = extra => ({
  state: { combat: { participants: [actor] } }, actor, actorId: 'runner', action: 'sprint',
  facts, turn, roll: 42, sequence, ...extra
});

describe('Audit 1.7 — le choix d’inversion du Sprint est sélectionnable', () => {
  test('sans choice : l’aperçu exige le choix ET porte le test avec ses deux options (le <select> est rendu)', () => {
    const p = previewV5BrokenEscape(input());
    assert.equal(p.ready, false);
    assert.deepEqual((p.needsInput || []).map(row => row.field), ['choice']);
    assert.equal(p.test?.preview?.choiceRequired, true, 'l’aperçu non prêt doit porter le test pour rendre le sélecteur');
    assert.equal(p.test.preview.options.length, 2, 'Garder / Inverser');
    const options = brokenEscapeChoiceOptions(p);
    assert.ok(Array.isArray(options) && options.length === 2, 'le panneau sait rendre les options du choix');
    assert.deepEqual(options.map(o => o.id), ['keep', 'reverse']);
  });

  test('avec choice « keep » : l’aperçu devient prêt (la voie de sortie existe)', () => {
    const p = previewV5BrokenEscape(input({ choice: 'keep' }));
    assert.equal(p.ready, true, p.error || '');
    assert.equal(p.test.result.optionId, 'keep');
    assert.ok(p.sprintDistance > 0);
  });

  test('avec choice « reverse » : l’inversion est appliquée', () => {
    const p = previewV5BrokenEscape(input({ choice: 'reverse' }));
    assert.equal(p.ready, true, p.error || '');
    assert.equal(p.test.result.reversed, true);
    assert.equal(p.test.result.roll, 24, '42 inversé = 24');
  });
});
