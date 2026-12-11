// Audit 1.8 : Régénération magique (Régénération / Tripes de troll) — un `10` au d10 avec une Blessure
// Critique active doit proposer un choix (select des Critiques du participant + « Aucun »), pas un
// `kind: 'manual'` sans champ qui désactive « Confirmer les effets ».
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { roundSpellEffects } from '../../../js/core/v5-magic-turn.js';
import { openV5EffectInputDialog } from '../../../js/ui/v5-effect-dialog.js';

const person = (id, extra = {}) => ({ id, name: id === 'c' ? 'Lanceur' : 'Cible', camp: id === 'c' ? 'allie' : 'ennemi', hp: 5, maxHp: 12,
  caracs: { CC: 40, CT: 40, F: 40, E: 40, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40 }, skills: [], talents: [], states: [],
  extensions: { v5: {} }, ...extra });
const regenLayer = { id: 'e1', spellId: 'sp', spellName: 'Régénération', casterId: 'c', appliedAtRound: 1, expiresAtRound: 9,
  roundEffect: { phase: 'startOfRound', regeneration: true } };
const withRegen = target => ({ ...target, extensions: { v5: { spellEffects: [regenLayer],
  criticalWounds: [{ id: 'cw1', name: 'Blessure critique au bras', location: 'Bras', effectRoll: 42, source: 'fall' }] } } });
const run = (target, critical, answers = {}) => roundSpellEffects([person('c'), target], 'startOfRound', 2,
  { t: { 'spell:e1:regeneration': 10, 'spell:e1:regenerable': 3, ...(critical ? { 'spell:e1:critical': critical } : {}), ...answers } });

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

describe('Audit 1.8 — Régénération : un 10 avec Critique actif propose un choix, pas un blocage manuel', () => {
  test('la régénération du Critique retire seulement les États qui lui sont rattachés', () => {
    const target = withRegen(person('t', { states: [
      { id: 'bleed-critical', key: 'hemorragique', level: 1 },
      { id: 'bleed-other', key: 'hemorragique', level: 1 }
    ] }));
    target.extensions.v5.criticalWounds[0].stateIds = ['bleed-critical'];
    const done = run(target, 'cw1');
    assert.deepEqual(done.requests, []);
    const healed = done.participants.find(row => row.id === 't');
    assert.deepEqual(healed.extensions.v5.criticalWounds, []);
    assert.deepEqual(healed.states.map(row => row.id), ['bleed-other']);
  });

  test('un Critique de feu est exclu des choix et sa saisie directe ne peut pas le guérir', () => {
    const target = withRegen(person('t'));
    const fire = { id: 'fire-critical', name: 'Brûlure critique', source: 'fire' };
    target.extensions.v5.criticalWounds.push(fire);
    for (const id of [undefined, fire.id]) {
      const out = run(target, id);
      const request = out.requests.find(row => row.field === 'spell:e1:critical');
      assert.deepEqual(request?.options.map(([value]) => value), ['none', 'cw1']);
      assert.ok(out.participants.find(row => row.id === 't').extensions.v5.criticalWounds.some(row => row.id === fire.id));
    }
  });

  test('un ancien Critique sans cause explicite attend la confirmation hors feu du MJ', () => {
    const target = withRegen(person('t'));
    target.extensions.v5.criticalWounds[0].source = 'attack';
    const field = 'spell:e1:criticalFire:cw1';
    assert.deepEqual(run(target).requests.map(row => [row.field, row.kind]), [[field, 'boolean']]);
    assert.deepEqual(run(target, undefined, { [field]: false }).requests[0]?.options.map(([id]) => id), ['none', 'cw1']);
    const fire = run(target, 'cw1', { [field]: true });
    assert.deepEqual(fire.requests, []);
    assert.equal(fire.participants.find(row => row.id === 't').extensions.v5.criticalWounds.length, 1);
  });

  test('le noyau émet pour le Critique une demande avec options (Critiques du participant + « Aucun »), pas un kind manual', () => {
    const out = run(withRegen(person('t')));
    const request = out.requests.find(row => row.field === 'spell:e1:critical');
    assert.ok(request, 'une demande existe pour désigner le Critique hors feu');
    assert.notEqual(request.kind, 'manual', 'la demande ne doit pas être un blocage manuel sans champ');
    assert.ok(Array.isArray(request.options), 'la demande porte la liste des choix');
    assert.ok(request.options.some(([value]) => value === 'cw1'), 'la Blessure Critique du participant est proposée');
    assert.ok(request.options.some(([value]) => value === 'none'), 'une option « aucun Critique » est proposée');
  });

  test('fournir l’identifiant du Critique via la liste débloque la résolution et retire ce Critique', () => {
    const out = run(withRegen(person('t')), 'cw1');
    assert.equal(out.requests.length, 0, 'plus aucune demande : la fin de Round peut être confirmée');
    const target = out.participants.find(p => p.id === 't');
    assert.equal(target.extensions.v5.criticalWounds.length, 0, 'le Critique désigné est régénéré (retiré du registre)');
  });

  test('l’option « aucun » débloque aussi sans retirer de Critique', () => {
    const out = run(withRegen(person('t')), 'none');
    assert.equal(out.requests.length, 0, 'plus aucune demande bloquante');
    assert.equal(out.participants.find(p => p.id === 't').extensions.v5.criticalWounds.length, 1, 'aucun Critique retiré');
  });

  test('la fenêtre « Terminer le tour : effets V5 » affiche le select des Critiques et laisse « Confirmer les effets » actif', () => withDom(async () => {
    const core = run(withRegen(person('t')));
    let captured = null;
    const outcome = openV5EffectInputDialog({ pending: { status: 'requires-input', requests: core.requests, inputs: {}, baseRevision: 3 },
      submit: async inputs => { captured = structuredClone(inputs); return { ok: true }; }, getCurrentRevision: () => 3 });
    const dialog = document.body.children.at(-1);
    const form = byTag(dialog, 'form')[0];
    const confirm = buttonNamed(dialog, /Confirmer les effets/);
    assert.equal(confirm.disabled, false, '« Confirmer les effets » n’est pas désactivé');
    const select = byTag(dialog, 'select').find(row => (row.options || []).some(option => option.value === 'cw1'));
    assert.ok(select, 'un select propose la Blessure Critique du participant');
    assert.ok(select.options.some(option => option.value === 'none'), 'le select propose « aucun Critique »');
    select.value = 'cw1';
    await form.fire('submit');
    assert.equal(captured?.t?.['spell:e1:critical'], 'cw1', 'le choix du MJ est transmis au noyau');
    assert.equal((await outcome).ok, true);
  }));
});
