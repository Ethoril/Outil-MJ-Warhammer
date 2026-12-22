/**
 * Dialogue « Appliquer un gabarit » de la bibliothèque du bestiaire (livre de base V5, p. 353-354) : choix du gabarit et de ce que le livre
 * laisse au MJ, aperçu avant/après, erreurs et rappels du calcul. La validation rend un profil prêt pour la Réserve ; le profil d'origine
 * n'est jamais modifié. Calcul : js/core/bestiary-templates.js.
 */
import { buildTemplatedReserveProfile, completeSelection, loreChannelling, templateChoices, templateRefusal } from '../core/bestiary-templates.js';

const el = (tag, text, className = '') => { const node = document.createElement(tag); if (text != null) node.textContent = text; if (className) node.className = className; return node; };
const labelOf = record => String(record.nameFr ?? '').trim() || record.name;

/**
 * `record` : profil du bestiaire ; `templates` : tous les gabarits chargés ; `books` : index des livres (titres des groupes) ;
 * `onCreate(profile)` : enregistre la copie (une erreur levée s'affiche dans le dialogue, qui reste ouvert).
 */
export function openBestiaryTemplateDialog({ record, templates: printed, books = [], group = '', onCreate }) {
  // Un gabarit que son livre réserve à d'autres créatures, ou que l'outil ne rend pas fidèlement, n'est pas proposé.
  const templates = printed.filter(row => !templateRefusal(record, row));
  const dialog = el('dialog', null, 'bestiary-template-dialog'); dialog.setAttribute('aria-labelledby', 'bestiary-template-title');
  const title = el('h2', `Appliquer un gabarit : ${labelOf(record)}`); title.id = 'bestiary-template-title';
  const select = el('select'); select.setAttribute('aria-label', 'Gabarit'); select.append(new Option('Choisir un gabarit…', ''));
  for (const book of [...new Set(templates.map(row => row.book))].sort((a, b) => (b === 'L06') - (a === 'L06') || a.localeCompare(b))) {
    const holder = el('optgroup'); holder.label = books.find(row => row.book === book)?.title || book;
    holder.append(...templates.filter(row => row.book === book).map(row => new Option(`${labelOf(row)} (p. ${row.page})`, row.id)));
    select.append(holder);
  }
  const pick = el('label', 'Gabarit '); pick.append(select);
  const choicesHolder = el('div', null, 'bestiary-template-choices'), preview = el('div', null, 'bestiary-template-preview');
  const errors = el('div', null, 'bestiary-template-errors'), notes = el('ul', null, 'bestiary-template-notes muted');
  errors.setAttribute('role', 'alert');
  const cancel = el('button', 'Annuler', 'ghost'), create = el('button', 'Créer la copie');
  cancel.type = create.type = 'button';
  const actions = el('div', null, 'row bestiary-template-actions'); actions.append(cancel, create);
  dialog.append(title, pick, choicesHolder, errors, preview, notes, actions);

  let template = null, selection = {}, profile = null;
  const showErrors = list => errors.replaceChildren(...list.map(text => el('p', text)));

  function update() {
    preview.replaceChildren(); notes.replaceChildren(); showErrors([]);
    profile = null;
    if (template) {
      const result = buildTemplatedReserveProfile(record, template, { selection, group });
      profile = result.profile;
      showErrors(result.errors);
      notes.replaceChildren(...result.reminders.map(text => el('li', text)));
      if (profile) {
        const table = el('table'), head = el('tr'), body = el('tbody'), top = el('thead');
        head.append(...['Valeur', 'Avant', 'Après'].map(text => { const cell = el('th', text); cell.scope = 'col'; return cell; }));
        top.append(head);
        body.append(...result.changes.map(change => { const row = el('tr'), name = el('th', change.field); name.scope = 'row'; row.append(name, el('td', change.before ?? '—'), el('td', String(change.after))); return row; }));
        table.append(el('caption', `Copie : ${profile.name}`), top, body);
        preview.append(table);
      }
    }
    create.disabled = !profile;
  }

  function changed(choice, values) {
    selection[choice.key] = values;
    if (choice.key === 'role') {
      // La variante change compétences, Talents, dons et équipement : les autres choix déjà faits restent.
      delete selection.trappings;
      selection = completeSelection(record, template, selection);
      renderChoices();
      choicesHolder.querySelector('[data-choice="role"] select')?.focus();
    } else if (choice.key === 'lore') {
      // Le domaine fixe la liste des sorts et propose le Vent de la Focalisation, qui reste modifiable.
      const wind = loreChannelling(values[0]), channelling = templateChoices(record, template, selection).find(row => /^skill:Channelling/.test(row.key));
      if (channelling) selection[channelling.key] = wind && channelling.options.some(option => option.value === wind) ? [wind] : channelling.initial;
      if (selection.spells) selection.spells = [];
      renderChoices();
      choicesHolder.querySelector('[data-choice="lore"] select')?.focus();
    }
    update();
  }

  function choiceField(choice) {
    const box = el('fieldset'); box.dataset.choice = choice.key; box.append(el('legend', choice.label));
    if (choice.kind === 'select') {
      const inputs = Array.from({ length: choice.count }, (_, at) => {
        const input = el('select'); input.setAttribute('aria-label', choice.count > 1 ? `${choice.label}, choix ${at + 1}` : choice.label);
        input.append(new Option('Choisir…', ''), ...choice.options.map(option => new Option(option.label, option.value)));
        input.value = selection[choice.key][at] ?? '';
        input.onchange = () => changed(choice, inputs.map(item => item.value).filter(Boolean));
        return input;
      });
      box.append(...inputs);
      return box;
    }
    const list = el('div', null, 'bestiary-template-checks');
    list.append(...choice.options.map(option => {
      const label = el('label'), input = el('input'); input.type = 'checkbox'; input.value = option.value; input.checked = selection[choice.key].includes(option.value);
      input.onchange = () => changed(choice, [...list.querySelectorAll('input:checked')].map(item => item.value));
      label.append(input, ` ${option.label}`);
      return label;
    }));
    if (!choice.options.length) list.append(el('span', 'Choisissez d’abord le domaine de magie.', 'muted'));
    box.append(list);
    return box;
  }

  function renderChoices() { choicesHolder.replaceChildren(...(template ? templateChoices(record, template, selection).map(choiceField) : [])); }

  select.onchange = () => {
    template = templates.find(row => row.id === select.value) || null;
    selection = template ? completeSelection(record, template) : {};
    renderChoices(); update();
  };
  cancel.onclick = () => dialog.close();
  create.onclick = async () => {
    if (!profile) return;
    create.disabled = true;
    try { await onCreate(profile); dialog.close(); } catch (error) { showErrors([error?.message || 'Copie impossible.']); create.disabled = false; }
  };
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  update();
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
