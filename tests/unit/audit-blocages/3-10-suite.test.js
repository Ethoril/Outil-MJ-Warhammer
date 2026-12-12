// Audit 3.10 (suite, lot l14) — « Ouvrir la Corruption » sur la carte « À décider » d'un participant
// au banc (Bert) ouvre le panneau Corruption de l'acteur courant (Ada) : revealDecision appelle
// openCenterPanel(target.center) sans le participant, et openCenterPanel lit playContext().actor
// (qui ne retient que les acteurs de la zone active, workspace-view.js:309). Le panneau doit s'ouvrir
// pour le participant dont la carte a été cliquée.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { collectDecisions } from '../../../js/ui/combat-decisions.js';
import { decisionRevealTarget } from '../../../js/ui/workspace/helpers.js';

const viewSource = readFileSync(new URL('../../../js/ui/workspace-view.js', import.meta.url), 'utf8');

const person = (id, zone = 'active') => ({ id, name: id === 'ada' ? 'Ada' : 'Bert', kind: 'PNJ', camp: 'ennemi', hp: 10, maxHp: 10, zone, states: [], talents: [], extensions: { v5: {} } });

// Store factice : seule la Corruption de Bert est en attente (test de seuil), Ada est l'acteur courant.
const store = {
  isSuddenDeathEnabled: () => false,
  getCorruptionStatus: id => (id === 'bert' ? { pendingThresholdTest: true } : null)
};

function decisionBert() {
  const participants = [person('ada', 'active'), person('bert', 'bench')];
  const context = { participants, combat: { round: 1, currentActorId: 'ada' }, actor: participants[0], resolution: null };
  const entries = collectDecisions(context, store);
  const entry = entries.find(row => row.kind === 'corruption' && row.participantId === 'bert');
  assert.ok(entry, `la décision Corruption du participant au banc doit exister (reçu : ${entries.map(e => e.id).join(', ') || 'aucune'})`);
  assert.ok(entry.options.some(option => option.label === 'Ouvrir la Corruption'), 'le bouton « Ouvrir la Corruption » doit être proposé');
  return entry;
}

describe('3.10-suite — « Ouvrir la Corruption » de la carte d’un participant au banc', () => {
  test('la cible de révélation mène au panneau central corruption de cette décision', () => {
    const target = decisionRevealTarget(decisionBert());
    assert.equal(target.center, 'corruption', 'la décision corruption mène au panneau central « corruption »');
  });

  test('revealDecision transmet le participant de la carte à openCenterPanel', () => {
    const body = viewSource.split('function revealDecision(entry) {')[1].split('\n  }\n')[0];
    assert.match(body, /openCenterPanel\(\s*target\.center\s*,\s*entry\.participantId/,
      'revealDecision doit appeler openCenterPanel(target.center, entry.participantId) pour ouvrir le panneau du participant cliqué');
  });

  test('openCenterPanel accepte un identifiant de participant (pas seulement l’acteur courant)', () => {
    assert.match(viewSource, /function openCenterPanel\(name,\s*actorId/,
      'openCenterPanel doit accepter l’acteurId du participant dont la carte est cliquée');
  });

  test('le panneau Corruption est rendu pour l’acteur du panneau central (même au banc)', () => {
    assert.match(viewSource, /corruptionPanel\.render\(\s*centerActor\s*\)/,
      'le rendu doit faire corruptionPanel.render(centerActor) où centerActor est le participant du state.centerPanel');
  });

  test('un panneau central ouvert pour un participant au banc n’est pas refermé au rendu', () => {
    const line = viewSource.split('\n').find(text => text.includes('state.centerPanel.actorId!==context.actor?.id'));
    assert.ok(line, 'la ligne de fermeture du panneau central doit exister');
    assert.match(line, /zone/, 'la fermeture ne doit pas s’appliquer à un participant hors zone active (banc) : ' + line.trim());
  });
});
