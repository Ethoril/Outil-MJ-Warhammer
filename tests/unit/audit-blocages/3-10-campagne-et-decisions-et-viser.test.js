// Audit 3.10 — trois impasses contournables mais cachées :
//  a) Campagne sans personnage sélectionné (!chosen) : le reçu d’opération (renderReceiptStatus) n’est pas monté,
//     donc une erreur ou une question d’État déclenchée depuis « Toutes les opérations de convalescence » est invisible.
//  b) « À décider » : un combattant au banc disparaît de la case (collectDecisions filtre zone 'active') ; et cliquer
//     une décision de résolution avec un panneau central (Prière/Corruption) ou le désengagement ouvert ne fait rien.
//  c) « Viser » dans la barre d’actions ignore la cible choisie (targetId) et reste sur le premier ennemi.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../../../js/core/store.js';
import { mountCampaignWorkspace } from '../../../js/ui/campaign-workspace.js';
import { createV5AftermathPanel } from '../../../js/ui/v5-aftermath-panel.js';
import { collectDecisions } from '../../../js/ui/combat-decisions.js';
import { actionBarModel } from '../../../js/ui/workspace/plateau.js';

const source = path => readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8');

// --- Harnais DOM minimal ---
class El {
  constructor(tag) {
    Object.assign(this, { tagName: String(tag).toUpperCase(), tag: String(tag), children: [], options: [], dataset: {}, attrs: {}, listeners: {}, className: '', value: '', checked: false, type: '', disabled: false, hidden: false, title: '', _text: '' });
    this.classList = { toggle: () => {}, add: () => {}, remove: () => {} };
  }
  append(...items) { for (const item of items) if (item != null) (item.isOption ? this.options : this.children).push(item); }
  appendChild(item) { this.append(item); return item; }
  prepend(...items) { this.children.unshift(...items); }
  replaceChildren(...items) { this.children = []; this.options = []; this.append(...items); }
  remove() {}
  setAttribute(key, value) { this.attrs[key] = String(value); }
  getAttribute(key) { return this.attrs[key] ?? null; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  fire(type, event = {}) { return Promise.all((this.listeners[type] || []).map(fn => fn({ preventDefault() {}, target: this, ...event }))); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  contains() { return false; }
  focus() {}
  show() {} close() {}
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(' '); }
  get childElementCount() { return this.children.filter(child => child && child.tagName).length; }
}
const all = (root, predicate, found = []) => { if (!root) return found; if (predicate(root)) found.push(root); for (const child of root.children || []) all(child, predicate, found); return found; };
const withDom = async work => {
  const old = { document: globalThis.document, Option: globalThis.Option };
  globalThis.document = { createElement: tag => new El(tag), createTextNode: text => ({ textContent: String(text), children: [] }), body: new El('body'), activeElement: null };
  globalThis.Option = class { constructor(text, value) { Object.assign(this, { isOption: true, text, value }); } };
  try { return await work(); } finally { Object.assign(globalThis, { document: old.document, Option: old.Option }); }
};

const clone = structuredClone;
const memoryPersistence = () => {
  let saved = null;
  return { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; }, read() { return saved && clone(saved); } };
};
async function emptyStore() {
  const store = createStore({ storage: null, persistence: memoryPersistence() });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], combat: { round: 0, currentActorId: null, order: [], orderMode: 'automatic', participants: [] }, log: [], diceLines: [], extensions: { v5: { turnIndex: 1 } } });
  return store;
}

describe('Audit 3.10a — Campagne sans sélection : le reçu d’opération doit être monté', () => {
  test('sans personnage sélectionné (!chosen), renderReceiptStatus() est rendu dans le détail', async () => {
    await withDom(async () => {
      const store = await emptyStore();
      const receiptMarker = () => { const el = document.createElement('p'); el.className = 'workspace-aftermath-status'; el.textContent = 'REÇU OPÉRATION'; return el; };
      let calls = 0;
      const aftermathPanel = { renderReceiptStatus: () => { calls += 1; return receiptMarker(); } };
      const root = new El('div');
      mountCampaignWorkspace({ root, Store: store, aftermathPanel });
      const statuses = all(root, el => String(el.className).includes('workspace-aftermath-status'));
      assert.ok(calls >= 1, 'renderReceiptStatus doit être appelé même sans personnage sélectionné');
      assert.ok(statuses.length >= 1, `le statut du reçu doit apparaître dans la page (trouvé : ${statuses.length})`);
    });
  });

  test('au premier rendu de Campagne, renderReceiptStatus connaît déjà les participants (choix Obstiné visible d’emblée)', async () => {
    await withDom(async () => {
      const store = await emptyStore();
      await store.loadFromJSON({
        schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { turnIndex: 1 } },
        combat: {
          round: 1, currentActorId: 'bruno', order: ['bruno'], orderMode: 'automatic',
          participants: [{
            id: 'bruno', name: 'Bruno', kind: 'PJ', camp: 'pj', zone: 'active', hp: 10, maxHp: 14,
            states: [], talents: [{ id: 'talent-strong-minded', name: 'Obstiné', status: 'resolved', rank: 1 }],
            caracs: { E: 40, FM: 40 }, skills: [], extensions: { v5: {} }
          }]
        }
      });
      const aftermathPanel = createV5AftermathPanel({ Store: store, onMutated: () => {} });
      const root = new El('div');
      mountCampaignWorkspace({ root, Store: store, aftermathPanel });
      const selects = all(root, el => el.tagName === 'SELECT' && el.getAttribute('aria-label') === 'Obstiné avant le jet — Bruno');
      assert.equal(selects.length, 1, 'le choix « Obstiné avant le jet — Bruno » doit apparaître dès le premier rendu de Campagne');
    });
  });
});

describe('Audit 3.10b — « À décider » : banc et panneau central', () => {
  const person = (id, extra = {}) => ({ id, name: id, kind: 'PNJ', camp: 'ennemi', hp: 10, maxHp: 10, zone: 'active', states: [], talents: [], extensions: { v5: {} }, ...extra });
  const ctx = participants => ({ participants, combat: { round: 1, currentActorId: participants[0]?.id || null }, actor: participants[0] || null, resolution: null });
  const quietStore = { isSuddenDeathEnabled: () => false };

  test('une décision en attente d’un combattant au banc reste visible dans « À décider »', () => {
    const benched = person('banc', { zone: 'bench', extensions: { v5: { pendingStateDeath: { id: 'p1', source: 'bleeding', round: 2 } } } });
    const entries = collectDecisions(ctx([person('a'), benched]), quietStore);
    const entry = entries.find(row => row.kind === 'mort-critique' && row.participantId === 'banc');
    assert.ok(entry, `la décision du combattant au banc doit rester dans la case (reçu : ${entries.map(e => e.id).join(', ') || 'aucune'})`);
    assert.ok(entry.options.length >= 2, 'ses options restent cliquables');
  });

  test('revealDecision referme le panneau central / désengagement avant de révéler la cible', () => {
    const body = source('js/ui/workspace-view.js').split('function revealDecision(entry) {')[1].split('\n  }\n')[0];
    assert.match(body, /state\.centerPanel\s*=\s*null/, 'revealDecision doit refermer le panneau central (Prière/Corruption)');
    assert.match(body, /state\.disengage\s*=\s*null/, 'revealDecision doit refermer le formulaire de désengagement');
  });
});

describe('Audit 3.10c — « Viser » respecte la cible choisie (targetId)', () => {
  const person = (id, camp) => ({ id, name: id.toUpperCase(), zone: 'active', camp, kind: camp === 'pj' ? 'PJ' : 'PNJ', hp: 10, maxHp: 10, states: [], extensions: { v5: {} } });
  const actions = [{ id: 'xbow', type: 'attack', attr: 'CT', name: 'Arbalète' }];

  test('avec deux ennemis libres, Viser porte sur la cible du cartouche (targetId), pas sur le premier', () => {
    const actor = person('pj', 'pj'), e1 = person('e1', 'ennemi'), e2 = person('e2', 'ennemi');
    const rows = actionBarModel({ actor, active: [actor, e1, e2], actions, actionKeys: ['xbow'], targetId: 'e2', previewDisengage: () => ({}), turnFacts: {} });
    const aim = rows.find(row => String(row.id).startsWith('aim-'));
    assert.ok(aim, 'une ligne Viser existe');
    assert.equal(aim.id, 'aim-e2', `Viser doit désigner la cible choisie (reçu : ${aim.id})`);
    const calls = [];
    aim.run({ aim: values => calls.push(values) });
    assert.equal(calls[0]?.targetId, 'e2', 'declareCombatAction("aim") doit recevoir la cible choisie');
  });
});
