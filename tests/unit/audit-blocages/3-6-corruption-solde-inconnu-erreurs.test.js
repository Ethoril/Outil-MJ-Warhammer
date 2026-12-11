// Audit 3.6 — panneau Corruption avec solde inconnu (!status.pointsKnown) : le `return panel;` précoce
// (v5-corruption-panel.js) avale silencieusement status.thresholdError, state.receipt et state.error.
// Un profil sans FM (ex. profils d’exemple de la Réserve) rend « Enregistrer le solde connu » totalement muet :
// l’erreur CORRUPTION_FACTS_REQUIRED levée par le Store n’est jamais affichée.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createV5CorruptionPanel } from '../../../js/ui/v5-corruption-panel.js';

const clone = structuredClone;
const memoryPersistence = () => {
  let saved = null;
  return {
    async load() { return saved && clone(saved); },
    async saveAtomic({ state }) { saved = clone(state); return { ok: true }; },
    read() { return saved && clone(saved); }
  };
};
// Profil d’exemple « seed » de la Réserve : pas de FM renseignée.
const participant = (id, extra = {}) => ({
  id, name: id, kind: 'PJ', camp: 'pj', zone: 'active', hp: 14, maxHp: 14,
  caracs: { CC: 52, Ag: 41, E: 35 }, skills: [], talents: [], states: [], equipment: [], extensions: { v5: {} }, ...extra
});
const envelope = participants => ({ schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: null, order: [], orderMode: 'automatic', participants }, log: [], diceLines: [] });
async function fixture(participants) {
  const store = createStore({ storage: null, persistence: memoryPersistence() });
  await store.ready;
  await store.loadFromJSON(envelope(participants));
  return store;
}

class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.listeners = {}; this.dataset = {}; this.attributes = {}; this.className = ''; this.value = ''; this.disabled = false; this.type = ''; this._text = ''; }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); return child; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(name, handler) { this.listeners[name] = handler; }
  async click() { return this.listeners.click?.(); }
  fire(name) { return this.listeners[name]?.(); }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(' '); }
}
const allNodes = (node, out = []) => { if (!node) return out; out.push(node); for (const child of node.children || []) allNodes(child, out); return out; };
const withDom = async work => {
  const original = { document: globalThis.document, Option: globalThis.Option };
  globalThis.document = { createElement: tag => new Element(tag) };
  globalThis.Option = function (text, value) { return { isOption: true, text, value }; };
  try { return await work(); } finally { Object.assign(globalThis, { document: original.document, Option: original.Option }); }
};
const findInput = (root, label) => allNodes(root).find(node => node.tag === 'input' && node.attributes['aria-label'] === label);
const findButton = (root, label) => allNodes(root).find(node => node.tag === 'button' && node.textContent === label);
const errorNodes = root => allNodes(root).filter(node => String(node.className).includes('workspace-field-error'));

describe('Audit 3.6 — panneau Corruption, solde inconnu : les erreurs doivent être visibles', () => {
  test('sans FM sur la fiche, l’erreur de seuil est affichée dès l’ouverture du panneau', async () => {
    await withDom(async () => {
      const store = await fixture([participant('heros')]);
      assert.equal(store.getCorruptionStatus('heros').pointsKnown, false);
      const panel = createV5CorruptionPanel({ Store: store });
      const rendered = panel.render(store.listParticipants().find(row => row.id === 'heros'));
      const errors = errorNodes(rendered).map(node => node.textContent);
      assert.ok(errors.some(text => /Force Mentale/.test(text)),
        `l’erreur de seuil doit être rendue (erreurs rendues : ${JSON.stringify(errors)})`);
    });
  });

  test('« Enregistrer le solde connu » en échec (FM absente) affiche l’erreur au lieu d’un clic muet', async () => {
    await withDom(async () => {
      const store = await fixture([participant('heros')]);
      const actor = store.listParticipants().find(row => row.id === 'heros');
      let latest = null;
      const panel = createV5CorruptionPanel({ Store: store, refresh: () => { latest = panel.render(actor); } });
      latest = panel.render(actor);
      const points = findInput(latest, 'Points de Corruption connus');
      const reason = findInput(latest, 'Motif de cette valeur connue');
      const save = findButton(latest, 'Enregistrer le solde connu');
      assert.ok(points && reason && save, 'les champs et le bouton « Enregistrer le solde connu » sont rendus');
      points.value = '0'; points.fire('input');
      reason.value = 'Valeur lue sur la fiche'; reason.fire('input');
      assert.equal(save.disabled, false, 'le bouton s’active une fois les deux champs remplis');
      await save.click();
      assert.ok(latest, 'le panneau est re-rendu après le clic');
      const errors = errorNodes(latest).map(node => node.textContent);
      assert.ok(errors.some(text => /Force Mentale|Corbauche|seuil/i.test(text)),
        `l’erreur du Store doit être affichée dans le panneau (erreurs rendues : ${JSON.stringify(errors)})`);
      assert.equal(store.getCorruptionStatus('heros').pointsKnown, false, 'le solde n’a pas été enregistré en silence');
    });
  });
});
