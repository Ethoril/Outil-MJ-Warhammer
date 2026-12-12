import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { contactWeapon, prepareContactWeapons } from '../../../js/core/v5-talent-contact.js';
import { currentV5TalentHashes } from '../../../js/core/v5-talents.js';
import { renderResolutionPanel } from '../../../js/ui/resolution-panel.js';

// Source active factice mais valide : hash public du talent « Combattant au contact ».
const contactSource = { talentId: 'talent-in-fighter', source: { effectHash: currentV5TalentHashes()['talent-in-fighter'] } };
const inContact = opponentId => ({ id: 'st-contact', key: 'in-fighter-contact', name: 'Combat au contact', kind: 'talent-pending', level: 1, opponentId, source: contactSource });

const pair = () => {
  const a = { id: 'a', name: 'A', camp: 'pj', zone: 'active', hp: 40, maxHp: 40, caracs: { CC: 60, CT: 60, F: 40, Ag: 40 }, skills: [], states: [inContact('b')], equipment: [], extensions: { v5: {} } };
  const b = { id: 'b', name: 'B', camp: 'ennemi', zone: 'active', hp: 40, maxHp: 40, caracs: { CC: 50, F: 30, Ag: 35 }, skills: [], states: [inContact('a')], equipment: [], extensions: { v5: {} } };
  return { a, b };
};
const resolution = (a, b, extra = {}) => ({ actor: a, target: b, v5: { kind: 'melee', context: {} }, ...extra });
const meleeAction = equipmentId => ({ type: 'attack', attr: 'CC', base: 60, extensions: { fiche: equipmentId ? { equipmentId } : {} } });

describe('Audit 1.10 — allonges du catalogue acceptées en combat au contact', () => {
  test('une allonge féminine du catalogue (« Personnelle ») n’est pas rejetée', () => {
    const { a, b } = pair();
    a.equipment = [{ id: 'dague', kind: 'weapon', name: 'Dague', reach: 'Personnelle' }];
    const res = contactWeapon(resolution(a, b), a, meleeAction('dague'), { kind: 'melee', context: {} });
    assert.deepEqual(res.unresolved, [], '« Personnelle » est un rang d’allonge existant, pas un blocage');
  });

  test('une allonge vide («») retombe sur le sélecteur MJ (context.weaponReach) au lieu du court-circuit ??', () => {
    const { a, b } = pair();
    a.equipment = [{ id: 'hochet', kind: 'weapon', name: 'Hochet', reach: '' }];
    const res = contactWeapon(resolution(a, b), a, meleeAction('hochet'), { kind: 'melee', context: { weaponReach: 'Courte' } });
    assert.deepEqual(res.unresolved, [], 'la valeur choisie dans « Allonge de l’arme employée » doit servir de repli');
  });

  test('« Très courte » et « Considérable » du catalogue sont normalisés vers les rangs existants', () => {
    const { a, b } = pair();
    a.equipment = [{ id: 'main', kind: 'weapon', name: 'Mains nues', reach: 'Très Courte' }];
    const short = contactWeapon(resolution(a, b), a, meleeAction('main'), { kind: 'melee', context: {} });
    assert.deepEqual(short.unresolved, []);
    assert.equal(short.action.contactImprovised, undefined, 'Très courte ne déclenche pas l’arme improvisée');
    a.equipment = [{ id: 'masse', kind: 'weapon', name: 'Masse d’armes', reach: 'Considérable' }];
    const massive = contactWeapon(resolution(a, b), a, meleeAction('masse'), { kind: 'melee', context: {} });
    assert.deepEqual(massive.unresolved, []);
    assert.equal(massive.action.contactImprovised, true, 'Considérable = Massive : arme improvisée de contact');
  });

  test('« Variable » sans sélecteur MJ bloque avec le message, et le sélecteur MJ débloque', () => {
    const { a, b } = pair();
    a.equipment = [{ id: 'fouet', kind: 'weapon', name: 'Fouet', reach: 'Variable' }];
    const blocked = contactWeapon(resolution(a, b), a, meleeAction('fouet'), { kind: 'melee', context: {} });
    assert.ok(blocked.unresolved.some(u => /allonge de l’arme requise/.test(u)), 'sans allonge connue le calcul reste bloqué avec son message');
    const unblocked = contactWeapon(resolution(a, b), a, meleeAction('fouet'), { kind: 'melee', context: { weaponReach: 'Longue' } });
    assert.deepEqual(unblocked.unresolved, [], 'renseigner l’allonge dans le sélecteur est une sortie possible');
    assert.equal(unblocked.action.contactImprovised, true);
  });

  test('le défenseur sans equipmentId peut renseigner son allonge via defense.v5.context.weaponReach', () => {
    const { a, b } = pair();
    const n = resolution(a, b, { defense: { type: 'attack', label: 'Griffes', v5: { kind: 'melee', context: { weaponReach: 'Courte' } } } });
    const res = prepareContactWeapons(n);
    assert.ok(!res.unresolved.some(u => /allonge de l’arme requise/.test(u)), 'le contexte de défense fournit l’allonge du défenseur');
  });
});

describe('Audit 1.10 — combat au contact hors mêlée (store)', () => {
  const person = (id, extra = {}) => ({
    id, name: id, kind: 'PJ', camp: id === 'a' ? 'pj' : 'ennemi', zone: 'active', initiative: 60, hp: 40, maxHp: 40,
    caracs: { CC: 60, CT: 60, F: 40, E: 30, I: 50, Ag: 40, Dex: 40, Int: 60, FM: 60, Soc: 60, M: 4 },
    skills: [{ id: 'dodge', name: 'Esquive', status: 'resolved', total: 40 }],
    talents: [], states: [], equipment: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { hasMomentum: true } }, ...extra
  });
  function persistence() { let data = null; return { async load() { return data && structuredClone(data); }, async saveAtomic({ state }) { data = structuredClone(state); return { ok: true }; }, read() { return data && structuredClone(data); } }; }
  async function setup({ actor, target }) {
    const p = persistence(), store = createStore({ persistence: p, storage: null });
    await store.ready;
    await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'audit-110', turnIndex: 1 } }, combat: { round: 1, currentActorId: 'a', order: ['a', 'b'], participants: [actor, target] } });
    return { store, persistence: p };
  }

  test('un tir à distance depuis un combattant engagé au contact n’exige pas d’allonge', async () => {
    const bow = { id: 'arc', kind: 'weapon', name: 'Arc', category: 'Arc', range: 60, damage: 'BF+4', reach: '' };
    const { store } = await setup({ actor: person('a', { states: [inContact('b')], equipment: [bow] }), target: person('b', { states: [inContact('a')] }) });
    const shot = store.previewResolution({ resolutionId: 'tir-contact', actorId: 'a', targetId: 'b', action: { type: 'attack', attr: 'CT', base: 60, damage: 5, extensions: { fiche: { equipmentId: 'arc' } } }, roll: 25, v5: { kind: 'ranged', choice: 'keep' } });
    assert.ok(!shot.unresolved.some(u => /allonge de l’arme requise/.test(u)), 'hors mêlée, aucune allonge n’est requise : ' + JSON.stringify(shot.unresolved));
  });

  test('une attaque de mêlée sans allonge connue reste bloquée (le garde-fou est conservé)', async () => {
    const fist = { id: 'poing', kind: 'weapon', name: 'Poing', category: 'Bagarre', damage: 'BF', reach: '' };
    const { store } = await setup({ actor: person('a', { states: [inContact('b')], equipment: [fist] }), target: person('b', { states: [inContact('a')] }) });
    const request = { resolutionId: 'melee-contact', actorId: 'a', targetId: 'b', action: { type: 'attack', attr: 'CC', base: 60, damage: 1, extensions: { fiche: { equipmentId: 'poing' } } }, roll: 25, defense: { base: 30, roll: 82, v5: { kind: 'melee', choice: 'keep' } }, v5: { kind: 'melee', choice: 'keep' } };
    const melee = store.previewResolution(request);
    assert.ok(melee.unresolved.some(u => /allonge de l’arme requise/.test(u)), 'en mêlée, l’allonge reste exigée si aucune source ne la fournit');
    const withReach = store.previewResolution({ ...request, resolutionId: 'melee-contact-2', v5: { kind: 'melee', choice: 'keep', context: { weaponReach: 'Courte' } }, defense: { ...request.defense, v5: { kind: 'melee', choice: 'keep', context: { weaponReach: 'Courte' } } } });
    assert.ok(!withReach.unresolved.some(u => /allonge de l’arme requise/.test(u)), 'les sélecteurs « Allonge de l’arme employée » (attaque et défense) débloquent la mêlée');
  });
});

describe('Audit 1.10 — sélecteur d’allonge rendu pour le défenseur (UI)', () => {
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.listeners = {}; this.dataset = {}; this.attributes = {}; this.style = {}; this.value = ''; this.checked = false; this.disabled = false; this.classList = { add() {}, remove() {}, contains() { return false; } }; this.childNodes = this.children; this.isConnected = true; }
    append(...items) { this.children.push(...items); }
    appendChild(item) { this.children.push(item); return item; }
    prepend(...items) { this.children.unshift(...items); }
    setAttribute(name, value) { this.attributes[name] = value; }
    getAttribute(name) { return this.attributes[name]; }
    addEventListener(name, handler) { this.listeners[name] = handler; }
    querySelectorAll() { return []; }
    get lastChild() { return this.children.at(-1); }
    remove() { this.isConnected = false; }
    focus() {}
  }
  const walk = (root, visit) => { visit(root); for (const child of root?.children || []) walk(child, visit); };

  test('le panneau de résolution affiche un sélecteur d’allonge pour la défense quand le défenseur est au contact', () => {
    const originalDocument = globalThis.document, originalOption = globalThis.Option;
    globalThis.document = { createElement: tag => new Element(tag) };
    globalThis.Option = class { constructor(text, value) { this.text = text; this.value = value; } };
    try {
      const { a, b } = pair();
      a.equipment = [{ id: 'epee', kind: 'weapon', name: 'Épée', reach: 'Longue' }];
      const attack = { id: 'atk', type: 'attack', attr: 'CC', base: 60, damage: 5, extensions: { fiche: { equipmentId: 'epee' } } };
      const handlers = { select() {}, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {} };
      const panel = renderResolutionPanel({
        draft: { v5Context: {}, defenseContext: {} }, actor: a, participants: [a, b], actions: [attack], actionKey: 'atk', type: 'attack', target: b,
        groups: { allies: [a], adversaries: [b] }, defense: { options: [{ value: 'CC', label: 'CC' }], option: { value: 'CC', statLabel: 'CC' } },
        previousWeaponAttacks: [], canCalculate: true, canApply: true, canDeclareCombatAction: false, handlers
      });
      const selects = [];
      walk(panel, el => { if (el?.tag === 'select') selects.push(el); });
      const defenseReach = selects.find(s => /Allonge de l’arme employée.*défense/i.test(s.attributes?.['aria-label'] || ''));
      assert.ok(defenseReach, 'un sélecteur d’allonge doit être rendu pour le défenseur (defenseContext.weaponReach)');
      assert.deepEqual([...defenseReach.children].map(o => o.value).filter(Boolean), ['Personnel', 'Très courte', 'Courte', 'Moyenne', 'Longue', 'Très longue', 'Massive']);
    } finally { globalThis.document = originalDocument; globalThis.Option = originalOption; }
  });
});

test('1.10 — Très courte est une allonge distincte, au même seuil de combat au contact', async () => {
  const { normalizeContactReach } = await import('../../../js/core/v5-talent-contact.js');
  assert.equal(normalizeContactReach('Très courte'), 'Très courte');
  assert.equal(normalizeContactReach('Very Short'), 'Très courte');
  assert.equal(normalizeContactReach('Courte'), 'Courte');
  assert.equal(normalizeContactReach('Considérable'), 'Massive');
});
