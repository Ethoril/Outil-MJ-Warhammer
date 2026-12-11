// Audit 1.15 — Sorts Souffle (effects.breath) et Inscription mode acid (effects.factModes) :
// `damaging` dans v5-magic-controls.js ne les compte pas, donc aucun champ d10 de Protection
// n'est rendu pour une cible protégée, alors que l'aperçu exige ce d10 et bloque « Appliquer le sort ».
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { getSpellContract } from '../../../js/core/v5-spell-contracts.js';
import { renderMagicControls } from '../../../js/ui/v5-magic-controls.js';
import { encounter, subject } from '../../helpers/lot3-domain-fixture.js';
import { contractFor, sourceCases, spellInput } from '../../helpers/lot3-arcane-fixture.js';

const rowFor = name => sourceCases.find(row => row[0] === name);

const mageExtras = { hp: 10, maxHp: 50, talents: [{ id: 'talent-arcane-magic', status: 'resolved', specialization: 'Feu', rank: 1 }],
  skills: [{ name: 'Langue (Magick)', total: 90 }, { name: 'Focalisation', total: 90 }, { name: 'Athlétisme', total: 50 }],
  extensions: { v5: { hasMomentum: false, channelling: { type: 'winds', sl: 5 } } } };
const foeExtras = { hp: 40, maxHp: 50, caracs: { CC: 50, CT: 50, F: 40, E: 20, I: 50, Ag: 50, Dex: 50, Int: 60, FM: 40, Soc: 50, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 } };

function fakeDom() {
  const el = tag => ({
    tag, className: '', textContent: '', dataset: {}, attrs: {}, children: [], listeners: {}, value: '', checked: false, type: '', disabled: false, open: false, options: [],
    setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k] ?? null; }, removeAttribute(k) { delete this.attrs[k]; },
    append(...c) { for (const x of c) { if (x && x.isOption) this.options.push(x); else this.children.push(x); } },
    appendChild(c) { this.children.push(c); return c; }, prepend(c) { this.children.unshift(c); },
    addEventListener(type, fn) { this.listeners[type] = fn; }, querySelector() { return null; }, focus() {}
  });
  globalThis.document = { createElement: el, createTextNode: text => ({ isText: true, text }) };
  globalThis.Option = function (text, value) { return { isOption: true, text, value }; };
}
const cleanDom = () => { delete globalThis.document; delete globalThis.Option; };
const allNodes = (node, out = []) => { out.push(node); for (const c of node.children || []) allNodes(c, out); return out; };

const actorForUi = () => ({ id: 'mage', name: 'mage', kind: 'PJ', camp: 'pj', hp: 10, maxHp: 50,
  caracs: { CC: 50, CT: 50, F: 40, E: 40, I: 50, Ag: 50, Dex: 50, Int: 60, FM: 60, Soc: 50, M: 4 },
  skills: [{ name: 'Langue (Magick)', total: 90 }, { name: 'Focalisation', total: 90 }],
  talents: [{ id: 'talent-arcane-magic', status: 'resolved', specialization: 'Feu', rank: 1 }],
  traits: [], states: [], equipment: [], extensions: { v5: { channelling: { type: 'winds', sl: 5 } } } });
const wardedTarget = () => ({ id: 'foe', name: 'foe', kind: 'PNJ', camp: 'ennemi', hp: 40, maxHp: 40,
  caracs: { CC: 50, CT: 50, F: 40, E: 20, I: 50, Ag: 50, Dex: 50, Int: 60, FM: 40, Soc: 50, M: 4 },
  skills: [], talents: [], traits: [], states: [], equipment: [], extensions: { v5: { wards: [{ threshold: 6, filter: null }] } } });
const handlers = { input() {}, select() {}, calculate() {}, magicRevision: () => 1 };

function wardInputFor(box, name) {
  const label = allNodes(box).find(n => typeof n.textContent === 'string' && n.textContent.includes('Protection de ' + name));
  if (!label) return null;
  return (label.children || []).find(c => c.tag === 'input') || null;
}

describe('Audit 1.15 — Souffle / Inscription acid contre une cible sous Protection', () => {
  test('aperçu du sort : le d10 de Protection est exigé, et le fournir rend le sort applicable', async () => {
    const row = rowFor('Breath');
    const { store } = await encounter({ mage: mageExtras, foe: foeExtras });
    await store.applySpellEffects('foe', { ward: 6, durationRounds: 10 });
    const c = contractFor('Breath');
    const missing = spellInput(row, { targetTests: { foe: { distance: 10, dodgeRoll: 95 } } });
    const blocked = store.previewSpellExecution(c.id, missing);
    assert.equal(blocked.ready, false);
    assert.match(blocked.error || '', /d10/i, 'l’aperçu doit réclamer le d10 de Protection');
    const withWard = spellInput(row, { targetTests: { foe: { distance: 10, dodgeRoll: 95, wardRoll: 9 } } });
    const ready = store.previewSpellExecution(c.id, withWard);
    assert.equal(ready.ready, true, 'fournir le d10 doit rendre le sort applicable : ' + (ready.error || ''));
  });

  test('UI : lancer un Souffle sur une cible protégée affiche le champ d10 de sa Protection', () => {
    fakeDom();
    try {
      const actor = actorForUi(), target = wardedTarget();
      const draft = { magicSpellId: getSpellContract('Souffle').id, magicChosenLore: 'fire', magicTargetIds: ['foe'] };
      const box = renderMagicControls({ actor, participants: [actor, target], type: 'cast', draft, handlers, targetIds: ['foe'], flat: true });
      const input = wardInputFor(box, 'foe');
      assert.ok(input, 'un champ d10 « Protection de foe » doit être rendu pour un sort Souffle infligeant des dégâts');
      assert.equal(input.min, '1');
      assert.equal(input.max, '10');
    } finally { cleanDom(); }
  });

  test('UI : Inscription en mode acid sur une cible protégée affiche le champ d10 de sa Protection', () => {
    fakeDom();
    try {
      const actor = actorForUi(), target = wardedTarget();
      const draft = { magicSpellId: getSpellContract('Inscription').id, magicSpellFacts: { catalogueMode: 'acid' }, magicTargetIds: ['foe'] };
      const box = renderMagicControls({ actor, participants: [actor, target], type: 'cast', draft, handlers, targetIds: ['foe'], flat: true });
      const input = wardInputFor(box, 'foe');
      assert.ok(input, 'un champ d10 « Protection de foe » doit être rendu pour Inscription mode acid (projectile magique)');
      assert.equal(input.min, '1');
      assert.equal(input.max, '10');
    } finally { cleanDom(); }
  });
});
