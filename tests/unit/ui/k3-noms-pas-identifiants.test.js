// K3, endroits voisins : textes montrés au MJ qui affichaient un identifiant de participant au lieu de son nom (journal des résolutions,
// Incident de Salve, journal des dégâts divins, chute de monture d'un sort).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeResolutionDetail } from '../../../js/core/resolution.js';
import { renderV5MagicResult } from '../../../js/ui/resolution-panel/magic.js';
import { previewCombatFailure } from '../../../js/core/v5-combat-fumbles.js';
import { installDom, collect } from '../audit-blocages/dom-shim.js';

test('K3 — journal : « Élan (…) » nomme l’attaquant et la cible, « un autre combattant » sinon', () => {
  const parts = describeResolutionDetail({ input: { actor: { id: 'p-91bd04', name: 'Tireuse' }, target: { id: 'p-0c11', name: 'Troll' } },
    momentum: [{ participantId: 'p-91bd04', before: false, after: true }, { participantId: 'p-0c11', before: true, after: false }, { participantId: 'p-perdu', before: false, after: false }] });
  assert.ok(parts.includes('Élan (Tireuse) : non → oui'), parts.join(' | '));
  assert.ok(parts.includes('Élan (Troll) : oui → non'), parts.join(' | '));
  assert.ok(parts.includes('Élan (un autre combattant) : non → non'), parts.join(' | '));
  assert.equal(parts.some(text => /p-91bd04|p-0c11|p-perdu/.test(text)), false);
});

test('K3 — Incident de Salve : la personne sur la trajectoire est nommée dans ce qui reste à saisir', () => {
  const weapon = { id: 'salvo', name: 'Salve', kind: 'weapon', category: 'Ingénierie', damage: 4, keywords: [{ id: 'salve', parameter: '4' }, { id: 'a-poudre-noire' }] };
  const shooter = { id: 'shooter', name: 'Tireur', hp: 12, caracs: { E: 30 }, armor: { arms: 0, body: 0 }, states: [], equipment: [weapon] };
  const victim = { id: 'p-5e1f', name: 'Halfeling', zone: 'active', hp: 20, caracs: { E: 30 }, states: [] };
  const preview = target => previewCombatFailure({ normalized: { actor: shooter, action: { type: 'attack', note: weapon.name, extensions: { fiche: { equipmentId: weapon.id } } },
    v5State: { participants: [{ id: 'shooter', zone: 'active' }, victim] } }, roll: 99,
  context: { weaponName: weapon.name, weaponGroup: 'Ingénierie', powderIncidentRoll: 1, salvoIncidentRoll: 10, remainingSalvo: 1,
    salvoTrajectories: [{ direction: 'nord', distanceRoll: 20, personsConfirmed: true, targets: [{ participantId: 'p-5e1f', ...target }] }] } });
  const noDodge = preview({ location: 'body' }).unresolved, noLocation = preview({ dodge: { base: 10, roll: 50 } }).unresolved;
  assert.ok(noDodge.some(text => /d100 de Halfeling \(Très Difficile/.test(text)), noDodge.join(' | '));
  assert.ok(noLocation.some(text => /localisation touchée de Halfeling\./.test(text)), noLocation.join(' | '));
  assert.equal([...noDodge, ...noLocation].some(text => text.includes('p-5e1f')), false);
});

test('K3 — journal des dégâts divins : la cible est nommée', async () => {
  const handler = (await import('../../../js/core/v5-divine-effects-damage.js')).default['direct-damage'];
  const result = { woundsLost: 3, hpBefore: 12, hpAfter: 9, bonuses: {}, die: 3 };
  const row = handler.receipt({ type: 'direct-damage' }, { targetId: 'p-0c11', targetName: 'Troll', actor: { id: 'pr', name: 'Prêtre' } }, result);
  assert.match(row.log, /^Prêtre · Troll perd 3 Blessure/);
  const self = handler.receipt({ type: 'direct-damage' }, { targetId: 'pr', actor: { id: 'pr', name: 'Prêtre' } }, result);
  assert.match(self.log, /^Prêtre · Prêtre perd 3/);
});

test('K3 — sort : la chute de monture nomme le cavalier', () => {
  const restore = installDom();
  try {
    const rider = { id: 'p-77aa', name: 'Cavalière', states: [], extensions: { v5: {} } };
    const preview = { castPreview: { spellSuccess: true }, spellPreview: { mountedFall: [{ participantId: 'p-77aa', event: 'fall', test: { roll: 40, sl: 1 }, dismount: false }] } };
    const result = renderV5MagicResult(preview, rider, {}, { select() {}, calculate() {} }, [rider]);
    const lines = collect(result, el => typeof el.textContent === 'string' && /Chevaucher 40/.test(el.textContent)).map(el => el.textContent);
    assert.deepEqual(lines, ['Cavalière : Chevaucher 40, 1 DR · reste en selle.']);
    const asked = renderV5MagicResult({ castPreview: { spellSuccess: true }, spellPreview: { ready: false, needsInput: [{ field: 'mountedRideRoll:p-77aa' }] } }, rider, {}, { select() {}, calculate() {} }, [rider]);
    const labels = collect(asked, el => el.tagName === 'LABEL').map(el => el.textContent);
    assert.ok(labels.includes('Cavalière · d100'), labels.join(' | '));
  } finally { restore(); }
});
