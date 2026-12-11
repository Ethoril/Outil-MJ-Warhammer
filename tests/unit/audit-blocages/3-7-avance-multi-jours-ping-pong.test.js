import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { authorizeWrathMorningAdvance } from '../../../js/core/v5-divine-store.js';
import { fixture, impose, snap } from '../../helpers/divin-b5-fixture.mjs';
import { openCampaignTimeDialog } from '../../../js/ui/v5-campaign-time-dialog.js';

// Cas 3.7 : ping-pong bloquant sur l'avance multi-jours — un personnage sous Hémorragie
// quotidienne de Courroux (matins à confirmer dans « Temps de campagne ») ET un blessé
// non bandé dont l'État rend le Test quotidien en attente de précision (question à
// répondre dans « Suites de combat »). Correctif : « Temps de campagne » accepte aussi les
// réponses aux questions d'État/séquelle dans la même commande, et le dialogue vide
// ses champs quotidiens quand la durée change (plus de « unexpected-daily-test » périmé).

const DEUX_JOURS = 2 * 86400;

async function setup() {
  const { store } = await fixture(4); // péché 4 → 5 Hémorragiques par matin
  await impose(store, 91, { wrathFirstMorningAt: 10 }); // premier matin à 10 s
  await store.updateParticipant('priest', { states: [{ id: 's1', key: 'aterre', name: 'À terre', level: 1 }] });
  const reg = await store.registerAftermathIncident({ operationId: 'w1', participantId: 'priest', cause: 'combat' });
  assert.equal(reg.receipt.status, 'applied');
  const incidentId = store.getAftermathState().incidents[0].id;
  const dailyTests = [{ incidentId, day: 0, roll: 30 }, { incidentId, day: 1, roll: 30 }];
  return { store, incidentId, dailyTests };
}

const commande = (store, extra = {}) => {
  const clock = snap(store).extensions.v5.gameClock;
  const command = { seconds: DEUX_JOURS, reason: 'Deux jours connus', clockBaseRevision: clock.revision, eventId: `clock-v1:${clock.revision}:l9-${extra.suffix || 'a'}`, ...extra };
  delete command.suffix;
  authorizeWrathMorningAdvance(snap(store), { ...command, confirmedAll: true });
  return command;
};

test('3.7 — sans réponse à la question d’État, l’avance de 2 jours est refusée en posant la question (condition-input-required)', async () => {
  const { store, dailyTests } = await setup();
  const result = await store.advanceCampaignTime(commande(store, { dailyTests, suffix: 'sans' }));
  assert.equal(result.ok, false);
  const need = result.needsInput.find(row => row.code === 'condition-input-required');
  assert.ok(need, `la question doit être posée : ${JSON.stringify(result.needsInput)}`);
  assert.equal(need.needsInput[0].field, 'involvesMovement');
  assert.equal(need.needsInput[0].participantId, 'priest');
  assert.equal(snap(store).extensions.v5.gameClock.campaignSeconds, 0, 'rien n’est avancé tant que la question est sans réponse');
});

test('3.7 — la sortie existe : la réponse à la question d’État fournie dans la même commande fait aboutir l’avance de 2 jours', async () => {
  const { store, dailyTests } = await setup();
  const result = await store.advanceCampaignTime(commande(store, { dailyTests, conditionContext: { involvesMovement: false }, suffix: 'avec' }));
  assert.equal(result.ok, true, `l'avance de 2 jours doit aboutir en une seule commande (matins confirmés + réponse fournie) : ${JSON.stringify(result.needsInput || result.status)}`);
  assert.equal(snap(store).extensions.v5.gameClock.campaignSeconds, DEUX_JOURS, 'horloge de campagne avancée de 2 jours');
  const priest = snap(store).combat.participants.find(row => row.id === 'priest');
  assert.equal(priest.extensions.v5.divineDailyBleeding[0].processedMornings, 2, 'les 2 matins de Courroux sont traités');
  assert.equal(store.getAftermathState().incidents[0].dailyChecks.length, 2, 'les 2 Tests quotidiens sont enregistrés');
});

test('3.7 — depuis les Suites de combat, 2 jours avec réponse mais matins non confirmés sont refusés vers « Temps de campagne » ; 1 jour à la fois reste possible', async () => {
  const { store, incidentId, dailyTests } = await setup();
  await assert.rejects(
    () => store.advanceAftermathCalendar({ operationId: 'l9-x1', days: 2, dailyTests, conditionContext: { involvesMovement: false } }),
    /Plusieurs matins|Temps de campagne/,
    'les matins multiples exigent la confirmation de « Temps de campagne » : c’est le second bout du ping-pong'
  );
  const unJour = await store.advanceAftermathCalendar({ operationId: 'l9-x2', days: 1, dailyTests: [{ incidentId, day: 0, roll: 30 }], conditionContext: { involvesMovement: false } });
  assert.equal(unJour.receipt.status, 'applied', 'un seul jour n’exige pas la confirmation multi-matins : la sortie par « Suites de combat » existe');
  assert.equal(snap(store).extensions.v5.gameClock.campaignSeconds, 86400);
});

// --- Dialogue « Temps de campagne » (faux DOM) -------------------------------------

class Element {
  constructor(tag) {
    this.tagName = tag.toUpperCase(); this.children = []; this.listeners = {}; this.attributes = {}; this.style = {}; this.dataset = {};
    this.textContent = ''; this.className = ''; this.value = ''; this.checked = false; this.hidden = false; this.disabled = false;
    this.isConnected = true; this.parentElement = null;
  }
  append(...items) { for (const item of items) if (item && typeof item === 'object') { item.parentElement = this; this.children.push(item); } }
  appendChild(item) { this.append(item); return item; }
  prepend(...items) { this.append(...items); }
  replaceChildren(...items) { this.children = []; this.append(...items); }
  remove() { this.isConnected = false; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(name, fn, options) { (this.listeners[name] ||= []).push({ fn, once: options?.once === true }); }
  focus() {}
  show() { this.open = true; }
  close() { if (!this.open) return; this.open = false; fire(this, 'close'); }
  all() { return [this, ...this.children.flatMap(child => (child.all ? child.all() : []))]; }
  querySelector(selector) { return this.all().slice(1).find(node => matchesSelector(node, selector)) || null; }
  querySelectorAll(selector) { return this.all().slice(1).filter(node => matchesSelector(node, selector)); }
}
const matchesSelector = (node, selector) => {
  const attr = /^\[data-([a-z-]+)(?:="([^"]*)")?\]$/.exec(selector);
  if (attr) {
    const key = attr[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    return attr[2] === undefined ? key in node.dataset : node.dataset[key] === attr[2];
  }
  return node.tagName === selector.toUpperCase();
};
const fire = (target, type, event = {}) => {
  const list = target.listeners[type] || [];
  target.listeners[type] = list.filter(row => !row.once);
  for (const row of list) row.fn({ type, preventDefault() {}, ...event });
};
const tick = async (n = 8) => { for (let i = 0; i < n; i++) await new Promise(resolve => setTimeout(resolve, 0)); };

async function withDocument(run) {
  const originalDocument = globalThis.document, originalOption = globalThis.Option;
  const body = new Element('body');
  globalThis.document = { activeElement: null, body, createElement: tag => new Element(tag) };
  globalThis.Option = function Option(text, value) { return Object.assign(new Element('option'), { textContent: text, value }); };
  try { return await run(body); } finally { globalThis.document = originalDocument; globalThis.Option = originalOption; }
}

const byAria = (root, label) => root.all().slice(1).find(node => node.attributes['aria-label'] === label);
const dailyBoxOf = dialog => dialog.all().find(node => node.className === 'campaign-time-daily');
const errorOf = dialog => dialog.all().find(node => node.className === 'v5-effect-error');
const formOf = dialog => dialog.children.find(node => node.tagName === 'FORM');

async function ouvreDialog(body, store) {
  const promise = openCampaignTimeDialog({ Store: store });
  const dialog = body.children.filter(child => child.tagName === 'DIALOG').at(-1);
  assert.ok(dialog, 'la fenêtre « Temps de campagne » s’ouvre');
  const form = formOf(dialog);
  byAria(dialog, 'Durée écoulée').value = '2';
  byAria(dialog, 'Unité de durée').value = 'days';
  byAria(dialog, 'Motif MJ').value = 'Deux jours connus';
  byAria(dialog, 'Traiter tous les matins franchis').checked = true;
  return { promise, dialog, form };
}

test('3.7 — le dialogue « Temps de campagne » rend la question d’État et, répondue, fait aboutir l’avance de 2 jours', async () => {
  const { store, dailyTests } = await setup();
  await withDocument(async body => {
    const { promise, dialog, form } = await ouvreDialog(body, store);
    fire(form, 'submit'); await tick(); // sans les d100 : « aftermath-daily-tests »
    const dailyBox = dailyBoxOf(dialog);
    assert.equal(dailyBox.hidden, false);
    assert.equal(dailyBox.children.length, 2, 'un champ de d100 par jour franchi et par blessure non bandée');
    dailyBox.querySelector('[data-daily-check="0"]').value = '30';
    dailyBox.querySelector('[data-daily-check="1"]').value = '30';
    fire(form, 'submit'); await tick(); // d100 saisis : la question d’État ressort
    const questions = dialog.all().filter(node => String(node.dataset?.focusKey || '').startsWith('campaign-time-condition'));
    assert.ok(questions.length >= 1, `la question d’État doit être rendue dans le dialogue (sinon le MJ est renvoyé à « Suites de combat » sans champ) — erreur affichée : ${errorOf(dialog).textContent}`);
    const select = questions[0];
    select.value = 'false'; fire(select, 'change');
    fire(form, 'submit'); await tick();
    const outcome = await promise;
    assert.equal(outcome?.ok, true, `l'avance de 2 jours aboutit depuis « Temps de campagne » une fois la question répondue : ${errorOf(dialog).textContent}`);
    assert.equal(snap(store).extensions.v5.gameClock.campaignSeconds, DEUX_JOURS);
    assert.equal(store.getAftermathState().incidents[0].dailyChecks.length, 2);
    assert.equal(dailyTests.length, 2);
  });
});

test('3.7 — changer la durée dans « Temps de campagne » vide les Tests quotidiens saisis (plus de « unexpected-daily-test » périmé)', async () => {
  const { store } = await setup();
  await withDocument(async body => {
    const { dialog, form } = await ouvreDialog(body, store);
    byAria(dialog, 'Durée écoulée').value = '3';
    fire(form, 'submit'); await tick(); // 3 jours : 3 champs quotidiens
    const dailyBox = dailyBoxOf(dialog);
    assert.equal(dailyBox.children.length, 3);
    for (const index of [0, 1, 2]) dailyBox.querySelector(`[data-daily-check="${index}"]`).value = '30';
    byAria(dialog, 'Durée écoulée').value = '1';
    fire(byAria(dialog, 'Durée écoulée'), 'input'); await tick();
    assert.equal(dailyBox.hidden, true, 'les champs quotidiens saisis pour 3 jours doivent disparaître quand la durée repasse à 1 jour');
    assert.equal(dailyBox.children.length, 0, 'sinon le prochain envoi embarque des tests périmés (unexpected-daily-test) sans aucune sortie dans le dialogue');
    fire(form, 'submit'); await tick();
    const erreur = errorOf(dialog).textContent;
    assert.doesNotMatch(erreur, /unexpected-daily-test/, `après changement de durée, l’envoi ne doit plus échouer sur des tests périmés : ${erreur}`);
    assert.match(erreur, /Tests quotidiens/, 'il reste à saisir le d100 du seul jour demandé');
  });
});
