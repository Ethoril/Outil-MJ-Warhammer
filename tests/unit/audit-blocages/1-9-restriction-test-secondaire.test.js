// Audit 1.9 : à la fin d'un Tour/Round, une restriction (CA14) qui interdit un Test secondaire de sort
// (ex. séquelle « Jambe perdue : l’Esquive est impossible ») ne doit pas devenir une demande
// `kind: 'manual'` qui désactive « Confirmer les effets » : elle doit se résoudre en échec automatique
// journalisé (comme `turnEndAutoFailure` pour le lanceur Inconscient de la Comète).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { roundSpellEffects } from '../../../js/core/v5-magic-turn.js';
import { openV5EffectInputDialog } from '../../../js/ui/v5-effect-dialog.js';

const person = (id, extra = {}) => ({ id, name: id === 'c' ? 'Lanceur' : 'Cible', camp: id === 'c' ? 'allie' : 'ennemi', hp: 12, maxHp: 12,
  caracs: { CC: 40, CT: 40, F: 40, E: 40, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40 }, skills: [], talents: [], states: [],
  extensions: { v5: {} }, ...extra });
const dodgeLayer = { id: 'e1', spellId: 'sp', spellName: 'Sort d’essai', casterId: 'c', appliedAtRound: 1, expiresAtRound: 9,
  roundEffect: { phase: 'endOfRound', test: { skill: 'Esquive', stat: 'Ag', modifierSl: 0 }, failConditions: ['Sonné'] } };
const withLegSequela = target => ({ ...target, extensions: { v5: { spellEffects: [dodgeLayer],
  sequelaEffects: { rows: [{ id: 'sq-leg', type: 'no-dodge', label: 'Jambe perdue : l’Esquive est impossible' }] } } } });
const run = target => roundSpellEffects([person('c'), target], 'endOfRound', 2, { t: { 'spell:e1:roundTest': 35 } });

// --- Harnais DOM minimal (même faux arbre que tests/unit/ui/traits-calculs-interface.test.js) ---
class El {
  constructor(tag) { Object.assign(this, { tagName: tag, children: [], options: [], dataset: {}, attrs: {}, listeners: {}, className: '', value: '', checked: false, disabled: false, hidden: false, _text: '' }); }
  append(...items) { for (const item of items) if (item != null) (item.isOption ? this.options : this.children).push(item); }
  appendChild(item) { this.append(item); return item; }
  replaceChildren(...items) { this.children = []; this.options = []; this.append(...items); }
  after() {} remove() {} focus() {} showModal() {} show() {}
  close() { for (const fn of this.listeners.close || []) fn(); }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  getAttribute(key) { return this.attrs[key]; }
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
const byTag = (root, tag) => all(root, el => el.tagName === tag);
const buttonNamed = (root, pattern) => all(root, el => el.tagName === 'button' && pattern.test(el.textContent))[0];

describe('Audit 1.9 — restriction CA14 sur un Test secondaire de fin de Round', () => {
  test('une Esquive interdite échoue d’office sans consommer Obstiné', () => {
    const target = person('t', { talents: [{ id: 'talent-strong-minded', status: 'resolved', rank: 1 }] });
    const runWithTalent = actor => roundSpellEffects([person('c'), actor], 'endOfRound', 2, {
      t: { 'spell:e1:roundTest': 35, 'spell:e1:roundTest:preRollTalent': 'strong-minded' }
    });
    const blocked = runWithTalent(withLegSequela(target));
    assert.deepEqual(blocked.requests, []);
    assert.match(blocked.logs.map(row => row.text).join(' '), /Échec d’office/);
    assert.deepEqual(blocked.performedTests, []);
    const allowed = runWithTalent({ ...target, extensions: { v5: { spellEffects: [dodgeLayer] } } });
    assert.deepEqual(allowed.requests, []);
    assert.equal(allowed.performedTests[0]?.preRollTalent, 'strong-minded');
  });

  test('le choix Obstiné reste associé à un Test qui attend une précision du MJ', () => {
    const target = person('t', {
      states: [{ id: 'prone', key: 'a-terre', level: 1 }],
      talents: [{ id: 'talent-strong-minded', status: 'resolved', rank: 1 }],
      extensions: { v5: { spellEffects: [dodgeLayer] } }
    });
    const out = roundSpellEffects([person('c'), target], 'endOfRound', 2, {
      t: { 'spell:e1:roundTest': 35, 'spell:e1:roundTest:preRollTalent': 'strong-minded' }
    });
    assert.ok(out.requests.some(row => row.field === 'spell:e1:roundTest:involvesMovement'));
    assert.deepEqual(out.performedTests, [
      { participantId: 't', testKey: 'spell:e1:roundTest:', preRollTalent: 'strong-minded' }
    ]);
  });

  test('la restriction ne produit aucune demande `manual` bloquante : le Test est résolu', () => {
    const out = run(withLegSequela(person('t')));
    assert.equal(out.requests.some(row => row.kind === 'manual'), false,
      'aucune demande manuelle sans champ : la fenêtre peut être confirmée');
  });

  test('la restriction est journalisée comme un échec automatique du Test', () => {
    const out = run(withLegSequela(person('t')));
    const text = out.logs.map(row => row.text).join(' ');
    assert.match(text, /Esquive/, 'le Test d’Esquive figure au journal');
    assert.match(text, /raté/, 'le Test est raté');
    assert.match(text, /Jambe perdue|échec d’office/i, 'le motif de la restriction est journalisé');
  });

  test('l’échec automatique applique les conséquences du sort (failConditions)', () => {
    const out = run(withLegSequela(person('t')));
    const target = out.participants.find(p => p.id === 't');
    assert.ok(target.states.some(state => String(state.key || state.name).toLowerCase() === 'sonne'),
      'l’état Sonné du sort est appliqué après l’échec d’office');
  });

  test('la fenêtre « Terminer le tour : effets V5 » reste confirmable avec les demandes produites par le noyau', () => withDom(async () => {
    const core = run(withLegSequela(person('t')));
    // Audit 1.5 : sans demande, la fenêtre ne s’ouvre plus du tout ; rien ne reste alors à confirmer.
    if (!core.requests.length) return;
    const outcome = openV5EffectInputDialog({ pending: { status: 'requires-input', requests: core.requests, inputs: {}, baseRevision: 3 },
      submit: async () => ({ ok: true }), getCurrentRevision: () => 3 });
    const dialog = document.body.children.at(-1);
    const confirm = buttonNamed(dialog, /Confirmer les effets/);
    assert.equal(confirm.disabled, false, '« Confirmer les effets » n’est pas désactivé par la restriction');
    await byTag(dialog, 'form')[0].fire('submit');
    assert.equal((await outcome).ok, true, 'la confirmation aboutit sans saisie manuelle impossible');
  }));
});
