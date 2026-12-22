// Formulaires « Rallier » et « Intimider » de la barre d'actions (livre de base V5 p. 169), sur le modèle du Désengagement : cases de dé avec
// « Lancer » (ajouté par workspace-view), aperçu recalculé à chaque saisie, puis Appliquer. Aucune règle ici : `plan` vient du Store.
import { renderTestQuestions, renderObstinateChoice } from '../test-questions.js';

const el = (tag, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const button = (text, className, onClick, disabled = false) => {
  const node = el('button', className, text);
  node.type = 'button';
  node.disabled = disabled;
  node.addEventListener('click', onClick);
  return node;
};
function numberField(label, value, { min, max, focusKey, onChange }) {
  const field = el('label', 'workspace-type', label), input = el('input');
  Object.assign(input, { type: 'number', min: String(min), max: String(max), value: value ?? '' });
  input.setAttribute('aria-label', label);
  input.dataset.focusKey = focusKey;
  input.addEventListener('change', () => onChange(input.value === '' ? undefined : Number(input.value)));
  field.appendChild(input);
  return field;
}
function selectField(label, value, options, { focusKey, onChange }) {
  const field = el('label', 'workspace-type', label), select = el('select');
  select.setAttribute('aria-label', label);
  select.dataset.focusKey = focusKey;
  select.append(...options.map(([key, text]) => new Option(text, key)));
  select.value = value ?? '';
  select.addEventListener('change', () => onChange(select.value || undefined));
  field.appendChild(select);
  return field;
}
function checkField(label, checked, { focusKey, onChange }) {
  const field = el('label', 'workspace-type'), input = el('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.setAttribute('aria-label', label);
  input.dataset.focusKey = focusKey;
  input.addEventListener('change', () => onChange(input.checked));
  field.append(input, document.createTextNode(` ${label}`));
  return field;
}

/** Ce qu'un camp doit préciser (talent avant le jet, circonstances, États et séquelles), puis le détail de ses modificateurs. */
function appendSide(form, { side, person, answers = {}, onAnswers, slChoice, onSlChoice, obstinate, prefix }) {
  if (!side || !person) return;
  const choice = renderObstinateChoice(person, answers.preRollTalent, value => { const next = { ...answers }; if (value === 'strong-minded') next.preRollTalent = value; else delete next.preRollTalent; onAnswers(next); },
    { focusKey: `${prefix}-obstinate`, title: `Obstiné avant le jet — ${side.name}`, status: obstinate });
  if (choice) form.appendChild(choice);
  for (const field of side.fields) form.appendChild(selectField(`${side.name} : ${field.label}`, answers[field.field] === undefined ? '' : String(answers[field.field]),
    [['', 'À préciser'], ...(field.options || []).map(option => [String(option.value), option.label])],
    { focusKey: `${prefix}-${field.field}`, onChange: value => { const next = { ...answers }; if (value === undefined) delete next[field.field]; else next[field.field] = field.type === 'boolean' ? value === 'true' : value; onAnswers(next); } }));
  const questions = renderTestQuestions(side.needsInput.map(row => ({ ...row, answerAt: '', participantId: side.id })), { root: answers, onChange: onAnswers, nameOf: () => side.name, subjectOf: () => person,
    focusPrefix: prefix, answeredAt: [''] });
  if (questions) form.appendChild(questions);
  if (side.presence) form.appendChild(selectField(`${side.name} · Présence imposante`, side.presence.chosen, [['units', `Unités du dé : ${side.presence.units} DR`], ['sl', `DR du Test : ${side.presence.sl}`]],
    { focusKey: `${prefix}-presence`, onChange: onSlChoice }));
  for (const note of side.notes) form.appendChild(el('p', 'workspace-muted', `${side.name} : ${note} (à vérifier par le MJ)`));
  if (side.detail.length) {
    const detail = el('div', 'workspace-disengage-detail');
    detail.setAttribute('aria-label', `Modificateurs de ${side.name}`);
    for (const line of side.detail) detail.appendChild(el('p', 'workspace-formula-notes', `${side.name} · ${line}`));
    form.appendChild(detail);
  }
}
function finishForm(container, form, { plan, applyLabel, onApply, onClose }) {
  const text = plan.status === 'ready' ? plan.summary : plan.reason;
  if (text) { const line = el('p', plan.status === 'ready' ? '' : 'workspace-muted', text); line.setAttribute('role', 'status'); form.appendChild(line); }
  const row = el('div', 'workspace-inline-actions');
  row.append(button(applyLabel, 'workspace-primary', onApply, plan.status !== 'ready'), button('Fermer', 'workspace-secondary', onClose));
  form.appendChild(row);
  container.appendChild(form);
  return form;
}
function openForm(kind, label, title) {
  const form = el('section', 'workspace-disengage');
  form.dataset.commandForm = kind;
  form.setAttribute('aria-label', label);
  form.appendChild(el('p', 'workspace-action-bar-title', title));
  return form;
}

/** « Rallier » : d100 de Commandement, budget de Brisé, un nombre par allié. `state` : { roll, context, slChoice, distribution }. */
export function renderRallyForm(container, { actor, plan, state = {}, onChange, onApply, onClose, getObstinateStatus }) {
  const form = openForm('rally', `Ralliement de ${actor.name}`, `${actor.name} rallie ses alliés · Action gratuite`), side = plan.leader;
  if (side) {
    form.appendChild(numberField(`d100 de ${actor.name} (Commandement ${side.score})`, state.roll, { min: 1, max: 100, focusKey: 'rally-roll', onChange: roll => onChange({ roll }) }));
    appendSide(form, { side, person: actor, answers: state.context, onAnswers: context => onChange({ context }), slChoice: state.slChoice, onSlChoice: slChoice => onChange({ slChoice }), obstinate: getObstinateStatus?.(actor.id), prefix: 'rally' });
  }
  if (plan.budget > 0) {
    form.appendChild(el('p', 'workspace-command-budget', `Brisé à retirer : ${plan.spent} sur ${plan.budget}`));
    for (const ally of plan.allies) form.appendChild(numberField(`${ally.name} (${ally.broken} Brisé) : retirer`, state.distribution?.[ally.id], { min: 0, max: Math.min(plan.budget, ally.broken), focusKey: `rally-${ally.id}`,
      onChange: count => onChange({ distribution: { ...(state.distribution || {}), [ally.id]: count } }) }));
  }
  return finishForm(container, form, { plan, applyLabel: 'Appliquer le ralliement', onApply, onClose });
}

/** « Intimider » : cibles, cas, −2 DR de groupe, deux d100. `state` : { targetIds, opposition, leaderId, group, roll, defenseRoll, context, defenseContext }. */
export function renderIntimidateForm(container, { actor, plan, state = {}, active = [], onChange, onApply, onClose, getObstinateStatus }) {
  const form = openForm('intimidate', `Intimidation par ${actor.name}`, `${actor.name} intimide · une Action`);
  if (plan.foes) {
    const targets = el('div', 'workspace-inline-actions');
    targets.setAttribute('role', 'group');
    targets.setAttribute('aria-label', 'Cibles à intimider');
    for (const foe of plan.foes) targets.appendChild(checkField(foe.name, plan.targetIds.includes(foe.id), { focusKey: `intimidate-target-${foe.id}`,
      // Autres cibles : le jet et les réponses du défenseur précédent ne valent plus.
      onChange: checked => onChange({ targetIds: checked ? [...plan.targetIds, foe.id] : plan.targetIds.filter(id => id !== foe.id), defenseRoll: undefined, defenseContext: undefined }) }));
    form.appendChild(targets);
    const many = plan.targetIds.length > 1;
    if (plan.targetIds.length) {
      form.appendChild(selectField('Qui s’oppose', plan.opposition || '', [...(many ? [['', 'À préciser'], ['rabble', 'Foule désorganisée : le plus faible Calme']] : [['calm', 'La cible : son Calme']]), ['led', 'Ennemi bien commandé : Commandement du chef']],
        { focusKey: 'intimidate-opposition', onChange: opposition => onChange({ opposition, defenseRoll: undefined, defenseContext: undefined }) }));
      if (plan.opposition === 'led') form.appendChild(selectField('Chef adverse', state.leaderId || '', [['', 'À préciser'], ...plan.foes.map(foe => [foe.id, `${foe.name} (Commandement ${foe.command ?? '—'})`])],
        { focusKey: 'intimidate-leader', onChange: leaderId => onChange({ leaderId, defenseRoll: undefined, defenseContext: undefined }) }));
      form.appendChild(checkField('Groupe : −2 DR', plan.group, { focusKey: 'intimidate-group', onChange: group => onChange({ group }) }));
    }
  }
  if (plan.actor) form.appendChild(numberField(`d100 de ${actor.name} (Intimidation ${plan.actor.score})`, state.roll, { min: 1, max: 100, focusKey: 'intimidate-roll', onChange: roll => onChange({ roll }) }));
  if (plan.defender && !plan.unopposed) form.appendChild(numberField(`d100 de ${plan.defender.name} (${plan.defender.skill} ${plan.defender.score})`, state.defenseRoll, { min: 1, max: 100, focusKey: 'intimidate-defense-roll', onChange: defenseRoll => onChange({ defenseRoll }) }));
  if (plan.unopposed) form.appendChild(el('p', 'workspace-muted', `${plan.defender.name} ne peut pas s’opposer : ${plan.defender.restrictions.join(' ')} Test simple.`));
  appendSide(form, { side: plan.actor, person: actor, answers: state.context, onAnswers: context => onChange({ context }), obstinate: getObstinateStatus?.(actor.id), prefix: 'intimidate-actor' });
  if (!plan.unopposed) appendSide(form, { side: plan.defender, person: active.find(row => row.id === plan.defender?.id), answers: state.defenseContext, onAnswers: defenseContext => onChange({ defenseContext }),
    obstinate: plan.defender && getObstinateStatus?.(plan.defender.id), prefix: 'intimidate-defense' });
  return finishForm(container, form, { plan, applyLabel: 'Appliquer l’intimidation', onApply, onClose });
}
