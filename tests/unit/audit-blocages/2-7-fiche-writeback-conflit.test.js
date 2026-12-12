// Audit 2.7 : écriture aux fiches — (a) conflit bloqué sans bouton « Relire la fiche » quand la valeur
// relue sur la fiche est null (base illisible : « Garder la fiche » / « Imposer l’outil » lèvent un
// TypeError et le champ reste coincé) ; (b) boucle d’annulation avec faux succès « Dernier envoi
// annulé. » après « Garder la fiche » sur tous les champs en conflit (opération jamais clôturée).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { initFicheWritebackView } from '../../../js/ui/fiche-writeback-view.js';
import * as wb from '../../../js/core/fiche-writeback.js';
import { ficheSnapshot } from '../../../js/core/fiche-sync.js';

const { planFicheWriteback, applyWritebackSuccess, applyConflictChoice, buildUndoCommands } = wb;
const clone = value => structuredClone(value);

// ---------- Fixture (mêmes formes que tests/unit/stockage/fiche-writeback.test.mjs) ----------
const WREN = () => ({ nom: 'Wren', race: 'Humain', destin: '3', fortune: '2', peche: '1', corruption: '0', blessuresAct: '4',
  carac: { cc: { base: 31, adv: 5 }, ct: { base: 30, adv: 0 }, f: { base: 30, adv: 0 }, e: { base: 30, adv: 0 }, i: { base: 30, adv: 0 },
    ag: { base: 32, adv: 4 }, dex: { base: 30, adv: 0 }, int: { base: 30, adv: 0 }, fm: { base: 30, adv: 0 }, soc: { base: 3, adv: 5 } },
  talentsAcq: [], equipment: [] });

function makeState(fiches, { tool = {}, register = null } = {}) {
  const snapshots = Object.fromEntries(Object.entries(fiches).map(([charId, { revision, data }]) => [charId, ficheSnapshot(charId, data, { schemaVersion: 4, revision })]));
  const reserve = Object.entries(snapshots).map(([charId, snapshot]) => ({ id: `prof-${charId}`, name: `Nom ${charId}`, kind: 'PJ',
    caracs: { ...snapshot.caracs }, hp: 10, maxHp: 12, extensions: { ficheId: charId, v5: { fate: snapshot.durables?.fate ?? null, corruptionPoints: snapshot.durables?.corruption ?? null, divine: { sin: snapshot.durables?.sin ?? null } } },
    ficheSnapshot: clone(snapshot) }));
  const participants = reserve.map(profile => ({ ...clone(profile), id: `p-${profile.extensions.ficheId}`, profileId: profile.id, states: ['bleeding'], hp: 3,
    equipment: [{ id: 'eq1', name: 'Épée', damaged: 2 }] }));
  const state = { schemaVersion: 3, reserve, persistentCharacters: [], combat: { participants }, activeScene: null, suspendedScenes: [], log: [],
    extensions: { v5: { characterResources: Object.entries(snapshots).filter(([, s]) => s.resources).map(([charId, s]) => ({ characterId: `fiche:${charId}`, fortune: s.resources.fortune })),
      ...(register ? { aftermathRegister: register } : {}) } } };
  for (const [charId, patch] of Object.entries(tool)) {
    for (const subject of [...state.reserve, ...state.combat.participants].filter(row => row.extensions.ficheId === charId)) {
      if ('fate' in patch) subject.extensions.v5.fate = patch.fate;
      if ('sin' in patch) subject.extensions.v5.divine.sin = patch.sin;
      if ('corruption' in patch) subject.extensions.v5.corruptionPoints = patch.corruption;
    }
    if ('fortune' in patch) state.extensions.v5.characterResources.find(row => row.characterId === `fiche:${charId}`).fortune = patch.fortune;
  }
  return state;
}
const register = sequelae => ({ schemaVersion: 1, revision: 1, calendar: { schemaVersion: 1, originDay: 0, currentDay: 0 }, receipts: [], incidents: [], sequelae });
const agLoss = (amount, extra = {}) => ({ id: `characteristic-loss:op-${amount}-Ag`, participantId: 'p-wren', kind: 'characteristic-loss', label: 'Perte', status: 'permanent',
  carac: 'Ag', requested: amount, applied: amount, split: null, reason: 'Secret du MJ', day: 0, history: [], ...extra });

// Erreur « conflit » du contrat Cloud Function (code functions/aborted + details.kind === 'conflict').
const conflit = (fields, revision = 8) => Object.assign(new Error('Refus : la fiche a changé'), { code: 'functions/aborted', details: { kind: 'conflict', fields, revision } });

// ---------- Harnais DOM minimal (même faux arbre que les autres tests audit-blocages) ----------
class El {
  constructor(tag) { Object.assign(this, { tagName: tag, children: [], options: [], dataset: {}, attrs: {}, listeners: {}, className: '', value: '', checked: false, disabled: false, hidden: false, _text: '' }); }
  append(...items) { for (const item of items) if (item != null) (item.isOption ? this.options : this.children).push(item); }
  appendChild(item) { this.append(item); return item; }
  replaceChildren(...items) { this.children = []; this.options = []; this.append(...items); }
  after() {} remove() {} focus() {}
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
  globalThis.document = { createElement: tag => new El(tag), createTextNode: text => ({ isText: true, text }), body: new El('body'), activeElement: null };
  globalThis.Option = class { constructor(text, value) { Object.assign(this, { isOption: true, text, value }); } };
  try { return await work(); } finally { Object.assign(globalThis, { document: old.document, Option: old.Option }); }
};
const all = (root, predicate, found = []) => { if (!root) return found; if (predicate(root)) found.push(root); for (const child of root.children || []) all(child, predicate, found); return found; };
const buttonNamed = (root, pattern) => all(root, el => el.tagName === 'button' && pattern.test(el.textContent))[0];
const buttonByKey = (root, key) => all(root, el => el.tagName === 'button' && el.dataset?.key === key)[0];
const texte = root => root.textContent;

// ---------- Fausse pile view (source + api réelle sur un état réel) ----------
function makeHarness({ ficheData, sendCommand, withRegister = true }) {
  let state = makeState({ wren: { revision: 7, data: WREN() } }, { tool: { wren: { fate: 2 } }, register: withRegister ? register([agLoss(2)]) : null });
  const api = {
    get state() { return state; },
    plan: () => ({ ...planFicheWriteback(state), lastSend: state.extensions?.v5?.ficheWriteback?.lastSend || null }),
    applySuccess: async (charId, response, rows, options = {}) => { state = applyWritebackSuccess(state, charId, response, rows, { now: 1, ...options }); },
    applyChoice: async (charId, key, choice, value) => { state = applyConflictChoice(state, charId, key, choice, value); },
    applyUndoDismissed: async (charId, undoOf) => { state = wb.applyUndoDismissed(state, charId, undoOf, { now: 2 }); }
  };
  const source = {
    getUser: async () => ({ uid: 'mj-1' }),
    signIn: async () => ({ uid: 'mj-1' }),
    fetchAll: async () => [{ charId: 'wren', status: 'ok', data: ficheData }],
    sendCommand
  };
  return { api, source };
}

describe('Audit 2.7a — conflit sur une base de fiche illisible (null)', () => {
  test('le bloc de conflit propose toujours « Relire la fiche », même sans erreur de lecture', () => withDom(async () => {
    const ficheData = WREN(); ficheData.carac.ag.base = null; // le joueur a vidé la Base d'Agilité
    const { api, source } = makeHarness({ ficheData, sendCommand: async () => { throw conflit(['carac:ag']); } });
    const mount = new El('div');
    const view = initFicheWritebackView({ mount, source, api, now: () => new Date(2026, 10, 6, 23, 0) });
    await view.start();
    await buttonNamed(mount, /Envoyer/).fire('click');
    assert.ok(all(mount, el => el.className === 'fiche-writeback-conflict').length > 0, 'le conflit est affiché');
    const relire = buttonNamed(mount, /Relire la fiche/);
    assert.ok(relire, 'un bloc de conflit propose toujours « Relire la fiche » (sortie même quand la valeur relue est null)');
    assert.ok(buttonByKey(mount, 'keep:wren:carac:ag'), 'le champ en conflit est visible');
  }));

  test('« Garder la fiche » sur une base null écarte la différence au lieu de lever et de bloquer la fiche', () => withDom(async () => {
    const ficheData = WREN(); ficheData.carac.ag.base = null;
    const { api, source } = makeHarness({ ficheData, sendCommand: async () => { throw conflit(['carac:ag']); } });
    const mount = new El('div');
    const view = initFicheWritebackView({ mount, source, api, now: () => new Date(2026, 10, 6, 23, 0) });
    await view.start();
    await buttonNamed(mount, /Envoyer/).fire('click');
    await buttonByKey(mount, 'keep:wren:carac:ag').fire('click');
    assert.equal(all(mount, el => el.className === 'fiche-writeback-conflict').length, 0, 'le conflit est résolu : plus aucun bloc de conflit');
    assert.doesNotMatch(texte(mount), /illisible/, 'aucune erreur « illisible » ne bloque la fiche');
    const rows = planFicheWriteback(api.state).fiches.flatMap(fiche => fiche.rows.map(row => row.key));
    assert.ok(!rows.includes('carac:ag'), 'la ligne écartée (à faire à la main) ne revient plus dans le plan');
  }));
});

describe('Audit 2.7b — annulation en conflit : « Garder la fiche » sur tous les champs clôt l’opération (pas de boucle ni faux succès)', () => {
  test('après « Garder la fiche » sur tous les champs en conflit, l’opération est marquée clôturée et le bouton d’annulation disparaît', () => withDom(async () => {
    const ficheData = WREN();
    const { api, source } = makeHarness({ ficheData, withRegister: false, sendCommand: async () => { throw conflit(['counter:destin']); } });
    // Un envoi réussi a eu lieu : il reste annulable.
    const plan0 = planFicheWriteback(api.state);
    const rows = plan0.fiches[0].rows;
    await api.applySuccess('wren', { charId: 'wren', revision: 8, operationId: 'outilmj-s1-wren' }, rows, { sessionId: 'v1' });
    const mount = new El('div');
    const view = initFicheWritebackView({ mount, source, api, now: () => new Date(2026, 10, 6, 23, 0) });
    await view.start();
    const undo = buttonNamed(mount, /Annuler le dernier envoi/);
    assert.ok(undo, 'le bouton « Annuler le dernier envoi » est présent');
    await undo.fire('click'); // l’annulation retombe sur un conflit
    assert.ok(all(mount, el => el.className === 'fiche-writeback-conflict').length > 0, 'le conflit d’annulation est affiché');
    await buttonByKey(mount, 'keep:wren:counter:destin').fire('click'); // « Garder la fiche » sur le champ en conflit
    const ops = api.state.extensions.v5.ficheWriteback.lastSend.fiches.wren.ops;
    assert.ok(ops[0].undone, 'l’opération est clôturée localement : plus aucune boucle sur le même conflit');
    assert.equal(buttonNamed(mount, /Annuler le dernier envoi/), undefined, 'le bouton d’annulation disparaît une fois l’opération clôturée');
    assert.doesNotMatch(texte(mount), /Dernier envoi annulé/, 'aucun faux succès « Dernier envoi annulé. » sans annulation effective');
  }));

  test('core : applyUndoDismissed marque l’opération annulée et buildUndoCommands ne la retourne plus', () => {
    let state = makeState({ wren: { revision: 7, data: WREN() } }, { tool: { wren: { fate: 2 } } });
    const rows = planFicheWriteback(state).fiches[0].rows;
    state = applyWritebackSuccess(state, 'wren', { charId: 'wren', revision: 8, operationId: 'outilmj-s1-wren' }, rows, { now: 1, sessionId: 'v1' });
    assert.equal(buildUndoCommands(state.extensions.v5.ficheWriteback.lastSend).length, 1);
    state = wb.applyUndoDismissed(state, 'wren', 'outilmj-s1-wren', { now: 2 });
    assert.ok(state.extensions.v5.ficheWriteback.lastSend.fiches.wren.ops[0].undone, 'opération marquée clôturée');
    assert.deepEqual(buildUndoCommands(state.extensions.v5.ficheWriteback.lastSend), [], 'plus aucune commande d’annulation pour cette opération');
  });
});

test('2.7 — Imposer l’outil sur une base null signale le refus et garde le conflit', () => withDom(async () => {
  const ficheData = WREN(); ficheData.carac.ag.base = null;
  const { api, source } = makeHarness({ ficheData, sendCommand: async () => { throw conflit(['carac:ag']); } });
  const mount = new El('div');
  const view = initFicheWritebackView({ mount, source, api });
  await view.start();
  await buttonNamed(mount, /Envoyer/).fire('click');
  await buttonByKey(mount, 'force:wren:carac:ag').fire('click');
  assert.match(texte(mount), /illisible/i);
  assert.ok(buttonNamed(mount, /Relire la fiche/));
  assert.ok(planFicheWriteback(api.state).fiches.some(fiche => fiche.rows.some(row => row.key === 'carac:ag')));
}));
