import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { renderResolutionPanel } from '../../../js/ui/resolution-panel.js';

// ---------- Niveau store : le cœur accepte déjà les scores manuels confirmés (contrat épinglé) ----------
const person = (id, extra = {}) => ({
  id, name: id, kind: 'PJ', camp: id === 'a' ? 'pj' : 'ennemi', zone: 'active', initiative: 60, hp: 40, maxHp: 40,
  caracs: { CC: 60, CT: 60, F: 40, E: 30, I: 50, Ag: 40, Dex: 40, Int: 60, FM: 60, Soc: 60, M: 4 },
  skills: [{ id: 'dodge', name: 'Esquive', status: 'resolved', total: 40 }],
  talents: [], states: [], equipment: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { hasMomentum: true, divine: { sin: 0 }, magic: { reserve: { type: 'winds', sl: 0 } } } }, ...extra
});
function persistence() { let data = null; return { async load() { return data && structuredClone(data); }, async saveAtomic({ state }) { data = structuredClone(state); return { ok: true }; }, read() { return data && structuredClone(data); } }; }
async function setup({ actor, target }) {
  const p = persistence(), store = createStore({ persistence: p, storage: null });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'audit-121', turnIndex: 1 } }, combat: { round: 1, currentActorId: 'a', order: ['a', 'b'], participants: [actor, target] } });
  return { store, persistence: p };
}
const hit = (id, extra = {}) => ({ resolutionId: id, actorId: 'a', targetId: 'b', action: { type: 'attack', attr: 'CC', base: 60, damage: 5 }, roll: 25, defense: { base: 35, roll: 80, v5: { kind: 'melee', choice: 'keep' } }, v5: { kind: 'melee', choice: 'keep', ...extra } });

describe('Audit 1.21 — Croche-pied contre une cible sans Athlétisme résolue', () => {
  test('le store accepte le Croche-pied avec scores manuels confirmés par le MJ (contrat du cœur)', async () => {
    const weapon = { id: 'gaffe', kind: 'weapon', name: 'Gaffe', category: 'Bagarre', damage: 'BF+4', keywords: [{ id: 'croche-pied' }] };
    // Cible bestiaire : aucune compétence Athlétisme ; attaquant sans F dans ses caracs.
    const { store } = await setup({
      actor: person('a', { equipment: [weapon], caracs: { CC: 60, CT: 60, E: 30, I: 50, Ag: 40, Dex: 40, Int: 60, FM: 60, Soc: 60, M: 4 } }),
      target: person('b', { skills: [] })
    });
    await store.applyResolution(store.previewResolution({ ...hit('trip-primary'), action: { type: 'attack', attr: 'CC', base: 60, damage: 5, extensions: { fiche: { equipmentId: 'gaffe' } } } }));
    const request = { resolutionId: 'trip-manual', actorId: 'a', targetId: 'b', action: { type: 'test', attr: 'F', base: 40 }, roll: 25, defense: { base: 30, roll: 80, v5: { kind: 'test', choice: 'keep' } }, v5: { kind: 'test', context: { trip: true, tripPrimaryResolutionId: 'trip-primary', athleticsScore: 35, athleticsScoreConfirmed: true, forceScore: 40, forceScoreConfirmed: true } } };
    const p = store.previewResolution(request);
    assert.equal(p.ready, true, 'scores manuels confirmés = sortie possible : ' + JSON.stringify(p.unresolved));
    assert.equal(p.trip.winner, 'attacker');
  });

  // ---------- Niveau UI : le panneau doit rendre les champs manuels et le bouton d’annulation ----------
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.listeners = {}; this.dataset = {}; this.attributes = {}; this.style = {}; this.value = ''; this.checked = false; this.disabled = false; this.textContent = ''; this.classList = { add() {}, remove() {}, contains() { return false; } }; this.childNodes = this.children; this.isConnected = true; }
    append(...items) { this.children.push(...items); }
    appendChild(item) { this.children.push(item); return item; }
    prepend(...items) { this.children.unshift(...items); }
    setAttribute(name, value) { this.attributes[name] = value; }
    getAttribute(name) { return this.attributes[name]; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
    querySelectorAll() { return []; }
    get lastChild() { return this.children.at(-1); }
    get childElementCount() { return this.children.length; }
    remove() { this.isConnected = false; }
    focus() {}
  }
  const walk = (root, visit) => { visit(root); for (const child of root?.children || []) walk(child, visit); };

  const renderPanel = (draft, selections) => {
    const actor = person('a', { equipment: [{ id: 'gaffe', kind: 'weapon', name: 'Gaffe', category: 'Bagarre', damage: 'BF+4', keywords: [{ id: 'croche-pied' }] }] });
    const target = person('b', { skills: [] }); // bestiaire : pas d’Athlétisme résolue
    const attack = { id: 'atk', type: 'attack', attr: 'CC', base: 60, damage: 5, extensions: { fiche: { equipmentId: 'gaffe' } } };
    const selected = [];
    const handlers = { select(patch) { selected.push(patch); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {} };
    const panel = renderResolutionPanel({
      draft, actor, participants: [actor, target], actions: [attack], actionKey: 'atk', type: 'attack', target,
      groups: { allies: [actor], adversaries: [target] }, defense: { options: [{ value: 'CC', label: 'CC' }], option: { value: 'CC', statLabel: 'CC' } },
      previousWeaponAttacks: [
        { actionId: 'hit-trip', targetId: 'b', hit: true, actionType: 'attack', weaponId: 'gaffe', weaponName: 'Gaffe', qualityIds: ['croche-pied'] },
        { actionId: 'hit-plain', targetId: 'b', hit: true, actionType: 'attack', weaponId: 'epee', weaponName: 'Épée', qualityIds: [] }
      ],
      canCalculate: true, canApply: true, canDeclareCombatAction: true, handlers
    });
    return { panel, selected };
  };

  test('le panneau rend les champs manuels Athlétisme/Force et le bouton « Préparer » quand la fiche ne fournit pas les scores', () => {
    const originalDocument = globalThis.document, originalOption = globalThis.Option;
    globalThis.document = { createElement: tag => new Element(tag) };
    globalThis.Option = class { constructor(text, value) { this.text = text; this.value = value; } };
    try {
      const { panel, selected } = renderPanel({ v5Context: { tripPrimaryResolutionId: 'hit-trip' }, defenseContext: {} });
      const inputs = [], buttons = [], selects = [];
      walk(panel, el => { if (el?.tag === 'input') inputs.push(el); if (el?.tag === 'button') buttons.push(el); if (el?.tag === 'select') selects.push(el); });
      const score = inputs.find(i => /Athlétisme de B.*score/i.test(i.attributes?.['aria-label'] || ''));
      assert.ok(score, 'un champ « Athlétisme de B (score saisi par le MJ) » doit être rendu (prérempli sur Ag)');
      assert.equal(score.value, 40, 'prérempli sur l’Agility de la cible');
      const confirmation = inputs.find(el => /Confirmer le score Athlétisme/.test(el.attributes['aria-label']));
      confirmation.checked = true;
      confirmation.listeners.change();
      assert.equal(selected.at(-1)?.v5Context?.athleticsScore, 40, 'la confirmation soumet aussi le score affiché');
      assert.equal(selected.at(-1)?.v5Context?.athleticsScoreConfirmed, true);
      const confirm = inputs.find(i => i.type === 'checkbox' && /Confirmer le score Athlétisme/i.test(i.attributes?.['aria-label'] || ''));
      assert.ok(confirm, 'une case « Confirmer le score Athlétisme saisi par le MJ » doit être rendue (athleticsScoreConfirmed)');
      const prepare = buttons.find(b => /Préparer le Croche-pied/.test(b.textContent || ''));
      assert.ok(prepare, 'le bouton « Préparer le Croche-pied » doit exister même sans compétence résolue');
      assert.equal(prepare.disabled, false, 'la touche croche-pied étant choisie, « Préparer » est disponible');
      const primary = selects.find(s => /Attaque réussie déjà appliquée/.test(s.attributes?.['aria-label'] || ''));
      assert.ok(primary, 'le sélecteur des touches appliquées est rendu');
      assert.deepEqual([...primary.children].map(o => o.value).filter(Boolean), ['hit-trip'], 'seule une attaque portant l’atout Croche-pied est proposée');
    } finally { globalThis.document = originalDocument; globalThis.Option = originalOption; }
  });

  test('un bouton « Annuler le Croche-pied » remet trip à zéro quand trip est collé', () => {
    const originalDocument = globalThis.document, originalOption = globalThis.Option;
    globalThis.document = { createElement: tag => new Element(tag) };
    globalThis.Option = class { constructor(text, value) { this.text = text; this.value = value; } };
    try {
      const { panel, selected } = renderPanel({ v5Context: { trip: true, tripPrimaryResolutionId: 'hit-trip' }, defenseContext: {} });
      const buttons = [];
      walk(panel, el => { if (el?.tag === 'button') buttons.push(el); });
      const cancel = buttons.find(b => /Annuler le Croche-pied/.test(b.textContent || ''));
      assert.ok(cancel, 'un bouton « Annuler le Croche-pied » doit permettre de sortir de trip: true');
      cancel.listeners.click();
      const patch = selected.flatMap(s => [s.v5Context]).find(ctx => ctx && 'trip' in ctx);
      assert.ok(patch, 'le clic envoie un select avec v5Context');
      assert.equal(patch.trip, undefined, 'trip est remis à zéro');
      assert.equal(patch.tripPrimaryResolutionId, undefined);
    } finally { globalThis.document = originalDocument; globalThis.Option = originalOption; }
  });
});
