// Formulaires de la case « À décider » pour la scission et les effets à la mort. Aucune règle ici : le Store calcule (api-death-effects.js).
// Les cases de dé reçoivent leur bouton « Lancer » de workspace-view (dice-buttons.js), d'après leur libellé.
import { CAMP_LABELS } from '../../core/encounters.js';

const el = (tag, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const nameOf = row => row.name || row.id;

function numberField(label, { min, max, draft, key, focusKey }) {
  const field = el('label', 'workspace-type', label), input = el('input');
  Object.assign(input, { type: 'number', min: String(min), max: String(max), value: draft[key] ?? '' });
  input.setAttribute('aria-label', label);
  input.dataset.focusKey = focusKey;
  input.addEventListener('input', () => { draft[key] = input.value === '' ? undefined : Number(input.value); });
  field.appendChild(input);
  return field;
}

/**
 * Formulaire d'un effet dû (`dueDeathEffects`). `draft` : saisie gardée d'un rendu à l'autre (`presentIds`, `count`, `camp`, `days`) ;
 * `ask(result, retry)` : fenêtre des demandes de dé ; `refresh()` : effet joué ou écarté.
 */
export function buildDeathEffectForm({ Store, participant, effect, participants = [], draft = {}, ask, messageOf = error => error.message, refresh = () => {} }) {
  const form = el('div', 'workspace-death-effect'), id = participant.id, focus = `effet-mort-${id}-${effect.key}`;
  form.setAttribute('aria-label', `${effect.label} : ${nameOf(participant)}`);
  const line = text => form.appendChild(el('p', 'workspace-muted', text));
  const row = el('div', 'workspace-result-line'), error = el('p', 'workspace-error');
  error.setAttribute('role', 'alert');
  error.hidden = true;
  const button = (text, className, key, call) => {
    const node = el('button', className, text);
    node.type = 'button';
    node.dataset.deathEffect = key;
    node.addEventListener('click', async () => {
      const buttons = [...row.querySelectorAll('button')];
      buttons.forEach(item => { item.disabled = true; });
      error.hidden = true;
      try {
        let result = await call(null);
        if (result?.status === 'requires-input') result = await ask(result, inputs => call(inputs));
        if (result?.ok === false) { error.textContent = result.message || 'Effet refusé.'; error.hidden = false; }
        else if (result && result.status !== 'cancelled') { refresh(); return; }
      } catch (cause) { error.textContent = messageOf(cause); error.hidden = false; }
      buttons.forEach(item => { item.disabled = false; });
    });
    row.appendChild(node);
  };

  if (effect.kind === 'split') {
    line('Deux Horreurs bleues intactes prennent sa place, dans son camp.');
    button('Scinder', 'workspace-primary', 'apply', () => Store.applySplit(id));
  } else if (effect.kind === 'blast') {
    line('Qui est à moins de 3 mètres, engagé ou non ? Esquive (+0), sinon 2d10 moins Endurance et armure (1 au moins).');
    const near = el('div', 'workspace-inline-actions workspace-death-present');
    near.setAttribute('role', 'group');
    near.setAttribute('aria-label', 'Présents à moins de 3 mètres');
    const others = participants.filter(item => item.id !== id && item.zone === 'active' && item.extensions?.v5?.dead !== true);
    draft.presentIds = (draft.presentIds || []).filter(item => others.some(other => other.id === item));
    for (const other of others) {
      const wrap = el('label', 'workspace-type'), box = el('input');
      box.type = 'checkbox';
      box.checked = draft.presentIds.includes(other.id);
      box.setAttribute('aria-label', nameOf(other));
      box.dataset.focusKey = `${focus}-${other.id}`;
      box.addEventListener('change', () => { draft.presentIds = box.checked ? [...draft.presentIds, other.id] : draft.presentIds.filter(item => item !== other.id); });
      wrap.append(box, document.createTextNode(` ${nameOf(other)}`));
      near.appendChild(wrap);
    }
    form.appendChild(near);
    button('Résoudre les Esquives', 'workspace-primary', 'apply', inputs => Store.applyDeathBlast(id, { presentIds: draft.presentIds, inputs }));
  } else if (effect.kind === 'zombies') {
    line('Des zombies surgissent et attaquent tout être vivant proche. Leur camp et leur place sont au MJ.');
    form.appendChild(numberField('Zombies (3d10)', { min: 3, max: 30, draft, key: 'count', focusKey: `${focus}-count` }));
    const field = el('label', 'workspace-type', 'Camp des zombies'), select = el('select');
    select.setAttribute('aria-label', 'Camp des zombies');
    select.dataset.focusKey = `${focus}-camp`;
    select.append(new Option('À préciser', ''), ...Object.entries(CAMP_LABELS).map(([value, label]) => new Option(label, value)));
    select.value = draft.camp || '';
    select.addEventListener('change', () => { draft.camp = select.value || undefined; });
    field.appendChild(select);
    form.appendChild(field);
    button('Ajouter les zombies', 'workspace-primary', 'apply', () => Store.spawnDeathZombies(id, { count: draft.count, camp: draft.camp }));
  } else if (effect.ask) {
    line('Est-il mort à cause d’Instable ? Si oui, il revient après 8 heures avec toutes ses Blessures (Rough Nights & Hard Days p. 65).');
    button('Oui, noter le retour', 'workspace-primary', 'apply', () => Store.noteDeathReturn(id));
    button('Non, il ne revient pas', 'workspace-secondary', 'dismiss', () => Store.dismissDeathEffect(id, effect.key));
    form.append(row, error);
    return form;
  } else {
    const rolled = effect.delay === 'd10 jours';
    line(rolled ? 'Il revient, sauf précautions (dressage, drainage magique, corruption de la source). Si elles sont prises, écartez.' : 'Tué par Instable, il revient après 8 heures avec toutes ses Blessures.');
    if (rolled) form.appendChild(numberField('Jours avant le retour (1d10)', { min: 1, max: 10, draft, key: 'days', focusKey: `${focus}-days` }));
    button('Noter le retour', 'workspace-primary', 'apply', () => Store.noteDeathReturn(id, rolled ? { days: draft.days } : {}));
  }
  button('Écarter', 'workspace-secondary', 'dismiss', () => Store.dismissDeathEffect(id, effect.key));
  form.append(row, error);
  return form;
}
