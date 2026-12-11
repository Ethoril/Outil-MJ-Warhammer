// Audit 1.5 — « Terminer le tour » / « Jouer son tour maintenant » : un aperçu non appliqué ne doit jamais
// rester silencieux (toast avec `error`), et la fenêtre d'effets ne s'ouvre que si elle a des champs à remplir.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { turnAdvanceFeedback } from '../../../js/ui/turn-advance-feedback.js';
import { openV5EffectInputDialog } from '../../../js/ui/v5-effect-dialog.js';

describe('Audit 1.5 — le résultat d’un passage de tour a toujours une voie de sortie visible', () => {
  test('requires-input sans requests (garde Brisé/Courroux) produit un toast avec l’erreur, pas une fenêtre vide', () => {
    const plan = turnAdvanceFeedback({ status: 'requires-input', ready: false, requests: [], error: 'Brisé exige Move (Flee), puis Action (Sprint) si visible, ou une attestation MJ hors vue.' });
    assert.equal(plan.openDialog, false, 'pas de dialogue vide en boucle');
    assert.ok(plan.toast, 'un toast est affiché');
    assert.equal(plan.toast.type, 'error');
    assert.match(plan.toast.text, /Brisé exige Move/);
  });

  test('blocked (ex. DIV-BROKEN-MIDTURN-01) produit un toast explicite au lieu d’un no-op silencieux', () => {
    const plan = turnAdvanceFeedback({ status: 'blocked', code: 'DIV-BROKEN-MIDTURN-01', ready: false, requests: [], error: 'Une Action a été dépensée avant Move (Flee).' });
    assert.equal(plan.openDialog, false);
    assert.ok(plan.toast);
    assert.match(plan.toast.text, /Action a été dépensée/);
  });

  test('clock-conflict produit un toast explicite au lieu d’un no-op silencieux', () => {
    const plan = turnAdvanceFeedback({ status: 'clock-conflict', ready: false, requests: [], error: 'La projection de l’horloge ne correspond pas au combat canonique.' });
    assert.equal(plan.openDialog, false);
    assert.ok(plan.toast);
    assert.match(plan.toast.text, /horloge/);
  });

  test('refused produit un toast explicite', () => {
    const plan = turnAdvanceFeedback({ status: 'refused', ready: false, requests: [], error: 'Ce combattant ne peut pas jouer maintenant.' });
    assert.equal(plan.openDialog, false);
    assert.ok(plan.toast);
    assert.match(plan.toast.text, /jouer maintenant/);
  });

  test('requires-input avec de vraies demandes ouvre la fenêtre d’effets', () => {
    const plan = turnAdvanceFeedback({ status: 'requires-input', ready: false, requests: [{ participantId: 'a', field: 'fireRoll', kind: 'd10', label: 'Jet de feu' }] });
    assert.equal(plan.openDialog, true);
    assert.equal(plan.toast, null);
  });

  test('ready / applied / cancelled / stale : ni toast d’erreur ni fenêtre', () => {
    for (const result of [{ status: 'ready', ready: true }, { status: 'applied', ok: true }, { status: 'cancelled' }, { status: 'stale' }]) {
      const plan = turnAdvanceFeedback(result);
      assert.equal(plan.openDialog, false, JSON.stringify(result));
      assert.equal(plan.toast, null, JSON.stringify(result));
    }
  });
});

// --- Niveau fenêtre : une ouverture sur `requires-input` sans requests montre l’erreur et bloque la confirmation.
class El {
  constructor(tag) { Object.assign(this, { tagName: tag, children: [], options: [], dataset: {}, attrs: {}, listeners: {}, className: '', value: '', checked: false, disabled: false, hidden: false, _text: '' }); }
  append(...items) { for (const item of items) if (item != null) (item.isOption ? this.options : this.children).push(item); }
  appendChild(item) { this.append(item); return item; }
  replaceChildren(...items) { this.children = []; this.options = []; this.append(...items); }
  after() {} remove() {} focus() {} showModal() {} show() {}
  close() { for (const fn of this.listeners.close || []) fn(); }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  getAttribute(key) { return this.attrs[key]; }
  matches(selector) { return selector.split(',').some(part => part.trim().startsWith('.') && this.className.split(' ').includes(part.trim().slice(1))); }
  querySelector() { return null; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  fire(type, event = {}) { return Promise.all((this.listeners[type] || []).map(fn => fn({ preventDefault() {}, target: this, ...event }))); }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(' '); }
}
const withDom = async work => {
  const old = { document: globalThis.document, Option: globalThis.Option };
  const body = new El('body');
  globalThis.document = { createElement: tag => new El(tag), body, activeElement: null };
  globalThis.Option = class { constructor(text, value) { Object.assign(this, { isOption: true, text, value }); } };
  try { return await work(body); } finally { Object.assign(globalThis, { document: old.document, Option: old.Option }); }
};
const all = (root, predicate, found = []) => { if (!root) return found; if (predicate(root)) found.push(root); for (const child of root.children || []) all(child, predicate, found); return found; };

describe('Audit 1.5 — la fenêtre « Terminer le tour : effets V5 » sans demandes affiche l’erreur et ne boucle pas', () => {
  test('requires-input sans requests : l’erreur est affichée, « Confirmer les effets » est désactivé et aucun submit n’est envoyé', () => withDom(async () => {
    let submitted = 0;
    const outcome = openV5EffectInputDialog({
      pending: { status: 'requires-input', ready: false, requests: [], error: 'Brisé exige Move (Flee), puis Action (Sprint) si visible, ou une attestation MJ hors vue.', inputs: {}, baseRevision: 3 },
      submit: async () => { submitted += 1; return { status: 'applied', ok: true }; },
      getCurrentRevision: () => 3
    });
    const dialog = document.body.children.at(-1);
    const alert = all(dialog, el => el.className === 'workspace-field-error' && el.attrs.role === 'alert')[0];
    assert.ok(alert, 'la zone d’erreur existe');
    assert.equal(alert.hidden, false, 'l’erreur du garde est visible dans la fenêtre');
    assert.match(alert.textContent, /Brisé exige Move/);
    const confirm = all(dialog, el => el.tagName === 'button' && /Confirmer les effets/.test(el.textContent))[0];
    assert.equal(confirm.disabled, true, 'pas de boucle infinie sur une fenêtre vide');
    const form = all(dialog, el => el.tagName === 'form')[0];
    await form.fire('submit');
    assert.equal(submitted, 0, 'aucune soumission sans champ');
    all(dialog, el => el.tagName === 'button' && /Annuler/.test(el.textContent))[0].fire('click');
    assert.equal((await outcome).status, 'cancelled');
  }));
});
