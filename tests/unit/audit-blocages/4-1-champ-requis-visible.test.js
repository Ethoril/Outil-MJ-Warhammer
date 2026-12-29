// Lot l13 · Cas 4.1 (signalé par le MJ en jeu) : quand le panneau de résolution exige un champ
// (ex. d10 de la « Maladresse du défenseur » après une parade à 99), ce champ ne doit pas rester
// enfoui dans le tiroir « + autres… » fermé : il est rendu visible là où l'outil le demande
// (ligne de la raison « À saisir avant d applies »), et le lien de la raison comme le bouton
// « Saisir le jet » de la carte « À décider » mènent à lui (défilement + focus).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewResolution } from '../../../js/core/resolution.js';
import { renderResolutionPanel } from '../../../js/ui/resolution-panel.js';
import { collectDecisions } from '../../../js/ui/combat-decisions.js';
import { decisionRevealTarget, matchingReasonIndex } from '../../../js/ui/workspace/helpers.js';

// --- DOM factice enrichi (closest/querySelector/matches/insertBefore/focus) --------------------
function splitTop(str, sep) {
  const out = []; let depth = 0, cur = '';
  for (const ch of str) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (depth === 0 && ch === sep) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim()).filter(Boolean);
}
function splitChain(group) {
  let depth = 0, norm = '';
  for (const ch of group) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    norm += (depth === 0 && ch === '>') ? ' > ' : ch;
  }
  const parts = norm.split(/\s+/).filter(Boolean);
  const chain = []; let comb = null;
  for (const p of parts) {
    if (p === '>') { comb = '>'; continue; }
    chain.push({ compound: p, comb: chain.length === 0 ? null : (comb || ' ') });
    comb = null;
  }
  return chain;
}
function parseCompound(str) {
  const tokens = [];
  const re = /([a-zA-Z][a-zA-Z0-9-]*|\*)|\.([^\s.\[:]+)|\[([^\]\s=]+)(?:="([^"]*)")?\]|:not\(([^()]*)\)|:is\(([^()]*)\)|:scope/g;
  let m;
  while ((m = re.exec(str))) {
    if (m[1] !== undefined) tokens.push({ tag: m[1] === '*' ? '*' : m[1].toUpperCase() });
    else if (m[2] !== undefined) tokens.push({ cls: m[2] });
    else if (m[3] !== undefined) tokens.push({ attr: m[3], val: m[4] });
    else if (m[5] !== undefined) tokens.push({ not: m[5] });
    else if (m[6] !== undefined) tokens.push({ is: m[6] });
    else if (m[0] === ':scope') tokens.push({ scope: true });
  }
  return tokens;
}
const isEl = el => el && el.tagName && !String(el.tagName).startsWith('#');
function matchTokens(el, tokens, scope) {
  for (const t of tokens) {
    if (t.tag && t.tag !== '*' && el.tagName !== t.tag) return false;
    if (t.cls && !el.classes().has(t.cls)) return false;
    if (t.attr) {
      const v = t.attr.startsWith('data-') ? el.dataset[t.attr.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] : el.getAttribute(t.attr);
      if (t.val === undefined) { if (v === undefined || v === null) return false; }
      else if (String(v) !== t.val) return false;
    }
    if (t.not && matchChain(el, t.not, scope)) return false;
    if (t.is && !matchChain(el, t.is, scope)) return false;
    if (t.scope && el !== scope) return false;
  }
  return true;
}
function matchChainFrom(el, chain, i, scope) {
  if (!matchTokens(el, parseCompound(chain[i].compound), scope)) return false;
  if (i === 0) return true;
  const comb = chain[i].comb || ' ';
  if (comb === '>') return isEl(el.parentElement) && matchChainFrom(el.parentElement, chain, i - 1, scope);
  let p = el.parentElement;
  while (p) { if (isEl(p) && matchChainFrom(p, chain, i - 1, scope)) return true; p = p.parentElement; }
  return false;
}
function matchChain(el, sel, scope) {
  return splitTop(sel, ',').some(g => { const chain = splitChain(g); return chain.length > 0 && matchChainFrom(el, chain, chain.length - 1, scope); });
}

class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.parentElement = null;
    this.listeners = {};
    this.attributes = {};
    this.dataset = {};
    this.style = {};
    this.className = '';
    this._text = '';
    this.value = '';
    this.defaultValue = '';
    this.checked = false;
    this.defaultChecked = false;
    this.disabled = false;
    this.hidden = false;
    this.open = undefined;
    this.type = '';
    this.isConnected = true;
    this.options = [];
    this.id = '';
    this.title = '';
    this.multiple = false;
    this.scrollWidth = 0;
    this.clientWidth = 0;
    this.scrollLeft = 0;
    this.tabIndex = 0;
    const self = this;
    this.classList = {
      _set: new Set(),
      add: (...n) => n.forEach(x => self.classList._set.add(x)),
      remove: (...n) => n.forEach(x => self.classList._set.delete(x)),
      contains: n => self.classList._set.has(n) || self.className.split(/\s+/).includes(n),
      toggle: (n, force) => { const on = force === undefined ? !self.classList.contains(n) : Boolean(force); if (on) self.classList.add(n); else self.classList.remove(n); return on; }
    };
  }
  get textContent() { return this._text + this.children.map(c => c.textContent || '').join(''); }
  set textContent(v) { this._text = String(v ?? ''); for (const c of this.children) c.parentElement = null; this.children = []; }
  get childNodes() { return this.children; }
  get childElementCount() { return this.children.filter(isEl).length; }
  get firstChild() { return this.children[0] || null; }
  get lastChild() { return this.children.at(-1) || null; }
  get firstElementChild() { return this.children.find(c => isEl(c)) || null; }
  get selectedOptions() { return this.options.filter(o => o.selected); }
  classes() { return new Set([...this.className.split(/\s+/).filter(Boolean), ...this.classList._set]); }
  _detach(it) { if (it.parentElement) it.parentElement.children = it.parentElement.children.filter(c => c !== it); }
  _put(it) { this._detach(it); it.parentElement = this; }
  append(...items) { for (const it of items) { if (it == null) continue; if (typeof it === 'string') { const t = new El('#text'); t.textContent = it; this._put(t); this.children.push(t); } else { this._put(it); this.children.push(it); } } }
  appendChild(it) { this.append(it); return it; }
  prepend(...items) { for (const it of [...items].reverse()) { if (it == null) continue; if (typeof it === 'string') { const t = new El('#text'); t.textContent = it; this._put(t); this.children.unshift(t); } else { this._put(it); this.children.unshift(it); } } }
  insertBefore(it, ref) { if (it == null) return it; if (typeof it === 'string') { const t = new El('#text'); t.textContent = it; it = t; } this._put(it); const idx = ref ? this.children.indexOf(ref) : -1; if (idx < 0) this.children.push(it); else this.children.splice(idx, 0, it); return it; }
  replaceChildren(...items) { for (const c of this.children) c.parentElement = null; this.children = []; this.append(...items); }
  after(...items) { if (!this.parentElement) return; const idx = this.parentElement.children.indexOf(this); for (const it of items) { if (it && typeof it === 'object') { this.parentElement._put(it); this.parentElement.children.splice(idx + 1, 0, it); } } }
  setAttribute(n, v) { this.attributes[n] = String(v); if (n === 'id') this.id = String(v); }
  getAttribute(n) { return n in this.attributes ? this.attributes[n] : null; }
  hasAttribute(n) { return n in this.attributes; }
  removeAttribute(n) { delete this.attributes[n]; }
  addEventListener(n, h) { (this.listeners[n] ||= []).push(h); }
  removeEventListener(n, h) { this.listeners[n] = (this.listeners[n] || []).filter(x => x !== h); }
  dispatchEvent(ev) { ev.target ||= this; for (const h of this.listeners[ev.type] || []) h.call(this, ev); return true; }
  emit(n, ev = {}) { ev.type = n; ev.target = this; for (const h of this.listeners[n] || []) h.call(this, ev); }
  click() { this.emit('click', { preventDefault() {} }); }
  focus() { globalThis.document.activeElement = this; this.focused = true; }
  blur() { if (globalThis.document.activeElement === this) globalThis.document.activeElement = null; }
  scrollIntoView() { this.scrolled = true; }
  remove() { this.isConnected = false; this._detach(this); }
  replaceWith(el) { if (this.parentElement) { const i = this.parentElement.children.indexOf(this); this.parentElement._put(el); this.parentElement.children[i] = el; } }
  insertAdjacentElement(_p, el) { this.appendChild(el); return el; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  all() { return [this, ...this.children.flatMap(c => (c.all ? c.all() : []))]; }
  matches(sel) { return matchChain(this, sel, null); }
  closest(sel) { let p = this; while (p) { if (isEl(p) && matchChain(p, sel, null)) return p; p = p.parentElement; } return null; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  querySelectorAll(sel) { const out = []; for (const el of this.all().slice(1)) { if (isEl(el) && matchChain(el, sel, this)) out.push(el); } return out; }
}
class Opt {
  constructor(text, value) { this.text = text; this.value = value === undefined ? text : String(value); this.selected = false; }
}
function installDom() {
  const document = {
    activeElement: null,
    body: new El('body'),
    createElement: tag => new El(tag),
    createTextNode: t => { const e = new El('#text'); e.textContent = t; return e; },
    querySelector: () => null,
    querySelectorAll: () => []
  };
  globalThis.document = document;
  globalThis.Option = Opt;
  globalThis.CustomEvent = class { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } };
  globalThis.Event = class { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } };
  globalThis.KeyboardEvent = class { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } };
  return () => { delete globalThis.document; delete globalThis.Option; delete globalThis.CustomEvent; delete globalThis.Event; delete globalThis.KeyboardEvent; };
}

// --- scénario : parade du défenseur (PJ) à 99 => maladresse du défenseur -----------------------
const fighter = (id, camp, extra = {}) => ({ id, name: id, kind: 'PJ', camp, zone: 'active', hp: 30, maxHp: 30,
  caracs: { CC: 50, CT: 60, F: 30, E: 30, I: 40, Ag: 40 }, skills: [], states: [], equipment: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });
const actor = fighter('attaquant', 'pj');
const target = fighter('defenseur', 'ennemi');
const action = { id: 'att', type: 'attack', base: 60, attr: 'CC', damage: 5, qualities: [] };
const participants = [actor, target];

const previewDefenderFumble = previewResolution({
  actor, target, action, roll: 30, baseRevision: 0,
  v5: { kind: 'melee', context: {} },
  defense: { base: 40, roll: 99, v5: { kind: 'melee', context: {} } },
  v5State: { participants }
});

const renderPanel = (preview, defenseContext = {}) => {
  const selected = [];
  const handlers = { select(p) { selected.push(p); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
  const draft = { attackRoll: '30', defenseRoll: '99', v5Context: {}, defenseContext, preview, round: 1 };
  const panel = renderResolutionPanel({
    draft, actor, participants, actions: [action], actionKey: 'att', type: 'attack', target,
    groups: { allies: [actor], adversaries: [target] },
    defense: { options: [{ value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' } },
    previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
    canCalculate: true, canApply: true, handlers
  });
  globalThis.document.body.appendChild(panel);
  return { panel, selected, draft };
};

// Un élément est visible si aucun ancêtre n'est masqué (hidden) ni un <details> fermé.
const estVisible = (el) => {
  for (let p = el; p; p = p.parentElement) {
    if (p.hidden) return false;
    if (p.tagName === 'DETAILS' && !p.open) return false;
  }
  return true;
};

test('4.1 — le d10 de la « Maladresse du défenseur » exigé est rendu visible hors du tiroir « autres… » fermé', () => {
  const restore = installDom();
  try {
    assert.ok(previewDefenderFumble.unresolved.some(t => /^Maladresse du défenseur/.test(t)),
      `l’aperçu doit exiger le d10 de maladresse : ${previewDefenderFumble.unresolved.join(' | ')}`);
    const { panel } = renderPanel(previewDefenderFumble);
    const drawer = panel.querySelector('.workspace-resolution-drawer');
    assert.ok(drawer, 'le tiroir « autres… » est rendu');
    assert.equal(drawer.hidden, true, 'le tiroir est fermé par défaut');
    const field = panel.querySelector('[data-blocking-field="defender-fumble-roll"]');
    assert.ok(field, 'le champ « Maladresse du défenseur : résultat du d10 » est rendu');
    assert.ok(estVisible(field), 'le champ exigé doit être visible là où l’outil le demande (hors du tiroir fermé), pas enfoui dans le tiroir collapsé');
  } finally { restore(); }
});

test('4.1 — le lien de la raison « À saisir avant d’appliquer » garde le champ visible et le focalise au clic', () => {
  const restore = installDom();
  try {
    const { panel } = renderPanel(previewDefenderFumble);
    const field = panel.querySelector('[data-blocking-field="defender-fumble-roll"]');
    const item = panel.querySelectorAll('.workspace-blocking-reason').find(i => /Maladresse du défenseur/i.test(i.textContent));
    assert.ok(item, 'la ligne de raison « Maladresse du défenseur » est rendue dans le pied du panneau');
    const link = item.querySelector('.workspace-blocking-link');
    assert.ok(link, 'la raison porte un lien vers le champ');
    link.click();
    assert.ok(estVisible(field), 'après le clic, le champ reste visible');
    assert.equal(globalThis.document.activeElement, field, 'après le clic, le champ reçoit le focus');
    assert.ok(field.scrolled === true, 'après le clic, le champ est défilé dans la vue');
  } finally { restore(); }
});

test('4.1 — le bouton « Saisir le jet » de la carte « À décider » mène au même champ (mécanisme de revealDecision)', () => {
  const restore = installDom();
  try {
    const { panel } = renderPanel(previewDefenderFumble);
    const field = panel.querySelector('[data-blocking-field="defender-fumble-roll"]');
    const entries = collectDecisions({ participants, actor, resolution: { actorId: actor.id, preview: previewDefenderFumble } }, {});
    const entry = entries.find(e => e.kind === 'maladresse');
    assert.ok(entry, 'la carte « À décider » propose la décision « Maladresse »');
    assert.equal(entry.options[0].label, 'Saisir le jet');
    // Même chemin que revealDecision (workspace-view.js) : cible de la décision, raison retrouvée par son texte, clic sur son lien.
    const target = decisionRevealTarget(entry);
    assert.equal(target.via, 'resolution');
    const items = panel.querySelectorAll(target.selector);
    const index = matchingReasonIndex(items.map(i => i.textContent), target.text);
    assert.ok(index >= 0, `la raison « ${target.text} » doit être retrouvée parmi les ${items.length} raisons`);
    const link = items[index].querySelector('.workspace-blocking-link');
    assert.ok(link, 'la raison retrouvée porte le lien vers le champ');
    link.click();
    assert.ok(estVisible(field), 'après « Saisir le jet », le champ est visible');
    assert.equal(globalThis.document.activeElement, field, 'après « Saisir le jet », le champ reçoit le focus');
  } finally { restore(); }
});

test('4.1 — mécanisme général : le d10 de maladresse de l’attaquant (jet à 99) est lui aussi rendu visible hors du tiroir fermé', () => {
  const restore = installDom();
  try {
    const preview = previewResolution({
      actor, target, action, roll: 99, baseRevision: 0,
      v5: { kind: 'melee', context: {} },
      defense: { base: 40, roll: 30, v5: { kind: 'melee', context: {} } },
      v5State: { participants }
    });
    assert.ok(preview.unresolved.some(t => /Maladresse de combat/.test(t)), `l’aperçu doit exiger le d10 de maladresse : ${preview.unresolved.join(' | ')}`);
    const selected = [];
    const handlers = { select(p) { selected.push(p); }, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
    const draft = { attackRoll: '99', defenseRoll: '30', v5Context: {}, defenseContext: {}, preview, round: 1 };
    const panel = renderResolutionPanel({
      draft, actor, participants, actions: [action], actionKey: 'att', type: 'attack', target,
      groups: { allies: [actor], adversaries: [target] },
      defense: { options: [{ value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' } },
      previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
      canCalculate: true, canApply: true, handlers
    });
    globalThis.document.body.appendChild(panel);
    const drawer = panel.querySelector('.workspace-resolution-drawer');
    assert.equal(drawer.hidden, true, 'le tiroir est fermé par défaut');
    const field = panel.querySelector('[data-blocking-field="fumble-roll"]');
    assert.ok(field, 'le champ « Maladresse de combat : résultat du d10 » est rendu');
    assert.ok(estVisible(field), 'le champ exigé doit être visible hors du tiroir fermé');
  } finally { restore(); }
});

// Même mécanisme, mort instantanée sur critique : le d100 du critique d'excédent exigé est visible et mène à
// « Mort instantanée » sans laisser de champ caché qui bloquerait « Appliquer ».
const renderAttack = (preview, attackRoll = '30') => {
  const handlers = { select() {}, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {}, criticalChoose() {} };
  const draft = { attackRoll, defenseRoll: '', v5Context: {}, defenseContext: {}, preview, round: 1 };
  const panel = renderResolutionPanel({
    draft, actor, participants: [actor, preview.input?.target || target], actions: [action], actionKey: 'att', type: 'attack', target: preview.input?.target || target,
    groups: { allies: [actor], adversaries: [preview.input?.target || target] },
    defense: { options: [{ value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' }], option: { value: 'CC', statLabel: 'CC', base: 40, attr: 'CC' } },
    previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
    canCalculate: true, canApply: true, handlers
  });
  globalThis.document.body.appendChild(panel);
  return panel;
};
const blessé = { ...target, hp: 3 };
const coupMortel = criticalRolls => previewResolution({
  actor, target: blessé, roll: 30, baseRevision: 0, v5: { kind: 'ranged', context: {} },
  action: { id: 'att', type: 'attack', base: 60, attr: 'CT', damage: 6, qualities: [] }, criticalRolls, v5State: { participants: [actor, blessé] }
});

test('4.1 — mort instantanée sur critique : le d100 exigé du critique d’excédent est visible hors du tiroir', () => {
  const restore = installDom();
  try {
    const preview = coupMortel(undefined);
    assert.ok(preview.critical?.second, 'un critique d’excédent est en attente');
    const panel = renderAttack(preview);
    const field = panel.querySelector('[data-blocking-field="critical-pending"]');
    assert.ok(field, 'le champ du d100 du critique est rendu');
    assert.ok(estVisible(field), 'le d100 exigé du critique est visible là où l’outil le demande');
  } finally { restore(); }
});

test('4.1 — mort instantanée sur critique : d100 saisi (125), « Mort instantanée » affichée et aucun champ caché ne bloque « Appliquer »', () => {
  const restore = installDom();
  try {
    const preview = coupMortel({ secondEffect: 95 });
    assert.equal(preview.critical.second.parsed.death, true, 'le critique est mortel');
    const panel = renderAttack(preview);
    assert.ok(panel.querySelectorAll('.workspace-critical-death').length > 0, '« Mort instantanée » est affichée');
    for (const item of panel.querySelectorAll('.workspace-blocking-reason')) {
      const link = item.querySelector('.workspace-blocking-link');
      assert.ok(!link, `aucune raison ne doit renvoyer à un champ restant : ${item.textContent}`);
    }
  } finally { restore(); }
});

test('4.1 + G3-a — incantation sur un double : le jet d’incident reste dans le panneau Magie ouvert (hors Options), pas déplacé dans le pied', () => {
  const restore = installDom();
  try {
    const mage = { ...actor, skills: [{ name: 'Langue (Magick)', status: 'resolved', total: 60 }] };
    const castPreview = {
      v5MagicKind: 'cast', ready: false, missing: ['miscastRoll'],
      castPreview: { testSuccess: true, testSl: 3, spellSuccess: true, totalCastingSl: 3, miscast: { initialRoll: null, cancelled: false, severity: 'MINOR' } },
      spellPreview: { ready: true, valid: true }
    };
    const handlers = { select() {}, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
    const draft = { attackRoll: '33', defenseRoll: '', v5Context: {}, defenseContext: {}, preview: castPreview, round: 1 };
    const panel = renderResolutionPanel({
      draft, actor: mage, participants: [mage, target], actions: [action], actionKey: 'att', type: 'cast', target,
      groups: { allies: [mage], adversaries: [target] },
      defense: { options: [], option: null },
      previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
      canCalculate: true, canApply: true, handlers
    });
    globalThis.document.body.appendChild(panel);
    const drawer = panel.querySelector('.workspace-resolution-drawer');
    assert.equal(drawer.hidden, false, 'le panneau Magie est ouvert par défaut');
    const miscast = drawer.querySelector('[data-focus-key="magicMiscastRoll"]');
    assert.ok(miscast, 'le jet d’incident reste dans le panneau Magie');
    assert.equal(Boolean(miscast.closest('[data-magic-options]')), false, 'le jet d’incident est hors du repli Options');
    assert.ok(estVisible(miscast), 'le jet d’incident est directement visible');
  } finally { restore(); }
});

test('4.1 + G3-a — panneau Magie fermé après le rendu (Fermer, Échap, clic à côté) : le jet d’incident revient dans sa ligne de raison', () => {
  const mage = { ...actor, skills: [{ name: 'Langue (Magick)', status: 'resolved', total: 60 }] };
  const handlers = { select() {}, input() {}, roll() {}, calculate() {}, compare() {}, choose() {}, apply() {}, cancel() {}, setScene() {} };
  const fermetures = {
    Fermer: panel => panel.querySelectorAll('button').find(b => b.textContent === 'Fermer').click(),
    Échap: panel => panel.emit('keydown', { key: 'Escape' }),
    'clic à côté': panel => panel.querySelector('.workspace-circumstances-backdrop').click()
  };
  for (const [geste, fermer] of Object.entries(fermetures)) {
    const restore = installDom();
    try {
      const castPreview = {
        v5MagicKind: 'cast', ready: false, missing: ['miscastRoll'],
        castPreview: { testSuccess: true, testSl: 3, spellSuccess: true, totalCastingSl: 3, miscast: { initialRoll: null, cancelled: false, severity: 'MINOR' } },
        spellPreview: { ready: true, valid: true }
      };
      const draft = { attackRoll: '33', defenseRoll: '', v5Context: {}, defenseContext: {}, preview: castPreview, round: 1 };
      const panel = renderResolutionPanel({
        draft, actor: mage, participants: [mage, target], actions: [action], actionKey: 'att', type: 'cast', target,
        groups: { allies: [mage], adversaries: [target] },
        defense: { options: [], option: null },
        previousWeaponAttacks: [], resolutionClock: { currentRound: 1, currentTurnIndex: 1 },
        canCalculate: true, canApply: true, handlers
      });
      globalThis.document.body.appendChild(panel);
      const drawer = panel.querySelector('.workspace-resolution-drawer');
      assert.equal(drawer.hidden, false, `${geste} : le panneau Magie est ouvert au rendu`);
      fermer(panel);
      assert.equal(drawer.hidden, true, `${geste} : le panneau Magie est fermé`);
      const miscast = panel.querySelector('[data-focus-key="magicMiscastRoll"]');
      assert.ok(miscast.closest('.workspace-blocking-reason'), `${geste} : le jet d’incident est dans sa ligne de raison`);
      assert.ok(estVisible(miscast), `${geste} : le jet d’incident reste visible`);
    } finally { restore(); }
  }
});
