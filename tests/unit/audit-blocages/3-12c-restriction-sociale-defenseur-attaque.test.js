// Audit 3.12c — en attaque, le défenseur sous excommunication qui défend sur une compétence sociale (Soc)
// est bloqué par l'aperçu (« Confirmer si l'interaction concerne un membre du culte… ») mais le panneau
// ne rendait jamais les faits divins du défenseur (resolution-panel.js : `type !== 'attack'`), sauf à changer de défense.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, priest, input, BATTLE } from '../../helpers/divin-b5-fixture.mjs';
import { renderResolutionPanel, defenseOptions } from '../../../js/ui/resolution-panel.js';

// Prêtre excommunié (rejet temporaire, culte Myrmidia) via le vrai moteur de Courroux.
async function fixtureRejete() {
  const { store } = await fixture(5);
  const a = priest(store);
  await store.updateParticipant('priest', { talents: [...a.talents, { id: 'talent-invoke', rank: 1, status: 'resolved', specialization: 'Myrmidia' }], skills: a.skills.map(row => row.id === 'pray' ? { ...row, advances: 10, total: 70 } : row) });
  const p = store.previewDivineExecution(BATTLE, input(86, { executionId: 'audit-3-12c', wrathRejectionConfirmed: true, wrathPrayAdvances: 10 }));
  assert.equal(p.ready, true, p.error);
  const r = await store.applyDivineExecution(BATTLE, { preview: p });
  assert.equal(r.ok, true, r.error);
  assert.ok((priest(store).extensions.v5.divineRejections || []).length > 0, 'excommunication posée');
  return store;
}

const attaqueSoc = (store, membership) => store.previewResolution({
  resolutionId: 'audit-3-12c', actorId: 'ally', targetId: 'priest', roll: 80,
  action: { type: 'attack', base: 40, attr: 'CC', damage: 2 },
  defense: { base: 60, attr: 'Soc', roll: 10, label: 'Charme', extensions: { fiche: { skillId: 'skill-charme' } }, v5: { kind: 'test', context: membership ? { divineCultMembership: { Myrmidia: true } } : {} } },
  v5: { kind: 'melee', context: { isAction: true } }
});

// --- Harnais DOM minimal ---
class El {
  constructor(tag) { Object.assign(this, { tagName: tag, children: [], options: [], dataset: {}, attrs: {}, listeners: {}, className: '', value: '', checked: false, disabled: false, hidden: false, _text: '', style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } } }); }
  append(...items) { for (const item of items) if (item != null) (item.isOption ? this.options : this.children).push(item); }
  appendChild(item) { this.append(item); return item; }
  replaceChildren(...items) { this.children = []; this.options = []; this.append(...items); }
  after() {} remove() {} focus() {} showModal() {} show() {} close() {} prepend(...items) { this.children.unshift(...items.filter(Boolean)); }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  getAttribute(key) { return this.attrs[key]; }
  removeAttribute(key) { delete this.attrs[key]; }
  querySelector() { return null; } querySelectorAll() { return []; }
  get childNodes() { return this.children; }
  get lastChild() { return this.children[this.children.length - 1]; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(' '); }
}
const all = (root, predicate, found = []) => { if (!root) return found; if (predicate(root)) found.push(root); for (const child of root.children || []) all(child, predicate, found); return found; };
const withDom = work => {
  const old = { document: globalThis.document, Option: globalThis.Option };
  globalThis.document = { createElement: tag => new El(tag), body: new El('body'), activeElement: null };
  globalThis.Option = class { constructor(text, value) { Object.assign(this, { isOption: true, text, value }); } };
  try { return work(); } finally { Object.assign(globalThis, { document: old.document, Option: old.Option }); }
};

describe('Audit 3.12c — restriction sociale divine du défenseur pendant une attaque', () => {
  test('3.12c — défense Soc du défenseur excommunié : l’aperçu exige les faits du culte, et les fournir débloque', async () => {
    const store = await fixtureRejete();
    const bloque = attaqueSoc(store, false);
    assert.ok((bloque.unresolved || []).some(text => /membre du culte de Myrmidia/.test(String(text))),
      'blocage attendu sans les faits divins. unresolved=' + JSON.stringify(bloque.unresolved));
    const debloque = attaqueSoc(store, true);
    assert.equal(debloque.ready, true, 'fournir l’appartenance au culte doit rendre l’aperçu prêt: ' + JSON.stringify(debloque.unresolved || debloque.error));
  });

  test('3.12c — UI : en attaque, le panneau rend les faits sociaux du défenseur quand il défend sur Soc', async () => {
    const store = await fixtureRejete();
    const snap = JSON.parse(store.getFullJSON());
    const att = snap.combat.participants.find(row => row.id === 'ally');
    const def = snap.combat.participants.find(row => row.id === 'priest');
    withDom(() => {
      const options = defenseOptions(def, []);
      const soc = options.find(option => option.attr === 'Soc');
      assert.ok(soc, 'une option de défense Soc existe pour le défenseur');
      const draft = { attackRoll: '80', defenseStat: soc.value, defenseRoll: '10', defenseContext: {}, v5Context: {} };
      const panel = renderResolutionPanel({
        draft, actor: att, participants: [att, def], actions: [{ id: 'atk', type: 'attack', base: 40, attr: 'CC', damage: 2, note: 'Épée' }],
        actionKey: 'atk', type: 'attack', target: def, groups: { allies: [], adversaries: [def] },
        defense: { options, value: soc.value, option: soc }, canCalculate: true, canApply: true,
        handlers: { select() {}, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {} }
      });
      const labels = all(panel, node => node.attrs && node.attrs['aria-label']).map(node => node.attrs['aria-label']);
      assert.ok(labels.some(label => /Défenseur · L’interaction concerne un membre de Myrmidia/.test(label)),
        'le sélecteur des faits divins du défenseur doit être rendu en attaque. aria-labels=' + JSON.stringify(labels));
    });
  });
});
