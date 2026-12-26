// Case de dé d'un Test simple : score de la fiche (demandé si elle ne le donne pas), d100 avec son bouton « Lancer » (posé par
// `dice-buttons.js` sur tout champ nommé « d100 »), questions d'États, puis réussite et DR. Le calcul est celui de `rolledTest`.
import { node } from './resolution-panel/dom.js';
import { rolledTest } from '../core/v5-rolled-test.js';
import { renderTestQuestions, renderObstinateChoice } from './test-questions.js';

const signed = value => `${value > 0 ? '+' : value < 0 ? '−' : '±'}${Math.abs(value)} DR`;
/** Issue lisible d'un Test lancé : « Réussi, +2 DR · 31 contre 55 · Sonné −1 DR ». */
export const rolledTestText = outcome => [`${outcome.success ? 'Réussi' : 'Raté'}, ${signed(outcome.sl)}`, `${outcome.roll} contre ${outcome.score}`, ...outcome.detail].join(' · ');

/**
 * `spec` : voir `rolledTest`, plus `name` (nom affiché d'une caractéristique). `label` : nom du Test (« Test de recharge — Arbalète »), repris dans les libellés des champs.
 * `saved` : saisie gardée par l'écran (`{ roll, score, context }`). `onChange(saisie, issue)` à chaque réponse ; `issue` vaut `null`
 * tant que le Test n'est pas résolu. `obstinate` : statut du talent Obstiné, seulement si l'écran sait en dépenser l'usage.
 */
export function testRollFields({ subject, spec, label, saved = null, participants = [], focusPrefix, obstinate, onChange }) {
  const box = node('div', 'workspace-test-roll');
  let answer = { ...(saved || {}) };
  const initial = rolledTest(subject, spec, answer, participants), fromSheet = rolledTest(subject, spec, {}, participants).needsScore !== true;
  const numberField = (key, text, max) => {
    const wrap = node('label', 'workspace-type', text), input = document.createElement('input');
    input.type = 'number'; input.min = '1'; input.max = String(max); input.step = '1';
    input.value = answer[key] ?? '';
    input.setAttribute('aria-label', text);
    input.dataset.focusKey = `${focusPrefix}-${key}`;
    input.addEventListener('change', () => update({ [key]: input.value === '' ? undefined : Number(input.value) }));
    const row = node('span', 'workspace-roll-row');
    row.append(input); wrap.append(row);
    return wrap;
  };
  const outcomeLine = node('p', 'workspace-muted workspace-test-roll-outcome'), questions = node('div', 'workspace-test-roll-questions');
  outcomeLine.setAttribute('role', 'status');
  const show = outcome => {
    outcomeLine.textContent = outcome.ready ? rolledTestText(outcome) : '';
    questions.replaceChildren();
    const asked = renderTestQuestions((outcome.needsInput || []).map(row => ({ ...row, answerAt: '' })), { root: answer.context || {}, subjectOf: () => subject,
      title: 'À préciser avant le Test', focusPrefix, answeredAt: [''], onChange: context => update({ context }) });
    if (asked) questions.append(asked);
  };
  function update(patch) {
    answer = { ...answer, ...patch };
    for (const key of Object.keys(answer)) if (answer[key] === undefined) delete answer[key];
    const outcome = rolledTest(subject, spec, answer, participants);
    show(outcome);
    onChange(answer, outcome.ready ? outcome : null);
  }
  if (fromSheet) box.append(node('p', 'workspace-muted', `${spec.skill || spec.name || spec.characteristic} ${initial.score}${spec.dr ? ` · ${signed(spec.dr)}` : ''}`));
  else box.append(numberField('score', `Score du ${label}`, 200));
  const talent = obstinate === undefined ? null : renderObstinateChoice(subject, answer.context?.preRollTalent, value => {
    const context = { ...(answer.context || {}) };
    if (value === 'strong-minded') context.preRollTalent = value; else delete context.preRollTalent;
    update({ context });
  }, { focusKey: `${focusPrefix}-obstinate`, status: obstinate });
  if (talent) box.append(talent);
  box.append(numberField('roll', `d100 du ${label}`, 100), questions, outcomeLine);
  show(initial);
  return box;
}
