// Formulaire de la case « À décider » pour un critique d'excédent dû (V5 p. 171). Aucune règle ici : le Store calcule (v5-excess-critical.js).
// Les cases de dé reçoivent leur bouton « Lancer » de workspace-view (dice-buttons.js), d'après leur libellé.
import { excessCriticalsOf } from '../../core/v5-excess-critical.js';

const el = (tag, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
export const excessCriticalFormId = (participantId, row) => `critique-du:${participantId}:${row.id}`;

/** `draft` : saisie gardée d'un rendu à l'autre (`roll`, `locationRoll`) ; `refresh()` : critique appliqué ou écarté. */
export function buildExcessCriticalForm({ Store, participant, row, draft = {}, messageOf = error => error.message, refresh = () => {} }) {
  const form = el('div', 'workspace-death-effect'), name = participant.name || participant.id, focus = excessCriticalFormId(participant.id, row);
  form.setAttribute('aria-label', `Blessure Critique à lancer : ${name}`);
  form.append(el('p', 'workspace-muted', `${row.excess} Blessure${row.excess > 1 ? 's' : ''} au-delà de 0 : +${row.excess * 10 + (Number(row.severityBonus) || 0)} ajoutés par l’outil (p. 171).`));
  const field = (label, key) => {
    const wrap = el('label', 'workspace-type', label), input = el('input');
    Object.assign(input, { type: 'number', min: '1', max: '100', value: draft[key] ?? '' });
    input.setAttribute('aria-label', label);
    input.dataset.focusKey = `${focus}-${key}`;
    input.addEventListener('input', () => { draft[key] = input.value === '' ? undefined : Number(input.value); });
    wrap.append(input);
    form.append(wrap);
  };
  if (!row.location) field('Localisation (d100)', 'locationRoll');
  field('Gravité du critique (d100)', 'roll');
  const actions = el('div', 'workspace-result-line'), error = el('p', 'workspace-error');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  const button = (text, className, decision) => {
    const node = el('button', className, text);
    node.type = 'button';
    node.dataset.excessCritical = decision;
    node.addEventListener('click', async () => {
      const buttons = [...actions.querySelectorAll('button')];
      buttons.forEach(item => { item.disabled = true; });
      error.hidden = true;
      try {
        await Store.decideExcessCritical(participant.id, row.id, { decision, roll: draft.roll ?? null, locationRoll: draft.locationRoll ?? null });
        refresh();
        return;
      } catch (cause) { error.textContent = messageOf(cause); error.hidden = false; }
      buttons.forEach(item => { item.disabled = false; });
    });
    actions.append(node);
  };
  button('Appliquer le critique', 'workspace-primary', 'apply');
  button('Écarter', 'workspace-secondary', 'dismiss');
  form.append(actions, error);
  return form;
}
export { excessCriticalsOf };
