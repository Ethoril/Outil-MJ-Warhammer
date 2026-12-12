import test from 'node:test';
import assert from 'node:assert/strict';
import { aftermathHealer } from '../../../js/core/v5-aftermath.js';
import { createV5AftermathPanel } from '../../../js/ui/v5-aftermath-panel.js';
import { storeWith, sheet, combatOf, woundedPatient } from '../sequelles/soins-scenario.helper.js';

// Cas 3.8 : (a) un soigneur PNJ issu du bestiaire, dont la compétence est imprimée sur son profil
// (valeur finale, sans augmentations), est refusé « heal-advance-required » alors que
// isPrintedFinalSkill (v5-combat-rules.js) dit qu'une compétence imprimée vaut sa valeur finale ;
// (b) la chirurgie affiche deux champs 1d10 de maladresse de même nom : remplir le premier laisse
// le second vide, qui écrase le premier à l'envoi (fumble-d10-required).

/** PNJ de bestiaire : profil imprimé, compétence « Guérison » en valeur finale (total, sans advances), pas de ficheSnapshot. */
const pnjSoigneur = () => ({ id: 'pnj', name: 'Guérisseur du culte', kind: 'PNJ', camp: 'pnj', zone: 'active', hp: 12, maxHp: 12,
  caracs: { E: 30, Int: 40 },
  skills: [{ name: 'Guérison', sourceName: 'Heal', total: 55, carac: 'Int', status: 'resolved' }],
  talents: [], states: [], extensions: { v5: {} } });

test('3.8 — un soigneur PNJ du bestiaire soigne : sa compétence imprimée vaut 1 avancement, aucun refus « heal-advance-required »', async () => {
  const pnj = pnjSoigneur();
  const healer = aftermathHealer(pnj, 'heal');
  assert.equal(healer.ok, true);
  assert.equal(healer.healer.advances, 1, 'compétence imprimée (valeur finale, sans augmentations) : isPrintedFinalSkill → 1 avancement');
  const store = await storeWith({ combat: combatOf([sheet('patient'), pnj]) });
  await store.registerAftermathIncident({ operationId: 'i', participantId: 'patient', cause: 'combat' });
  const incidentId = store.getAftermathState().incidents[0].id;
  const done = await store.treatAftermathWound({ operationId: 'w', incidentId, healerId: 'pnj', roll: 20, supplies: true });
  assert.equal(done.receipt.status, 'applied', `le PNJ du bestiaire soigne sans passer par « Soigneur extérieur… » : raison reçue ${done.receipt.reason}`);
  assert.equal(done.receipt.healerId, 'pnj');
});

test('3.8 — une compétence de fiche avec 0 avancement explicite reste refusée (la correction ne vise que les profils imprimés)', async () => {
  const apprenti = sheet('apprenti', { skills: [{ id: 'heal', name: 'Guérison', carac: 'Int', total: 40, advances: 0 }] });
  assert.equal(aftermathHealer(apprenti, 'heal').healer.advances, 0, 'advances explicite à 0 : pas un profil imprimé, aucun avancement offert');
  const store = await storeWith({ combat: combatOf([sheet('patient'), apprenti]) });
  await store.registerAftermathIncident({ operationId: 'i', participantId: 'patient', cause: 'combat' });
  const incidentId = store.getAftermathState().incidents[0].id;
  const done = await store.treatAftermathWound({ operationId: 'w', incidentId, healerId: 'apprenti', roll: 20, supplies: true });
  assert.equal(done.receipt.reason, 'heal-advance-required');
});

// --- Panneau « Suites de combat » (faux DOM) ------------------------------------------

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
  closest() { return null; }
  querySelectorAll() { return []; }
  querySelector() { return null; }
  get options() { return this.children.filter(child => child.tagName === 'OPTION'); }
  all() { return [this, ...this.children.flatMap(child => (child.all ? child.all() : []))]; }
}
const fire = (target, type, event = {}) => {
  const list = target.listeners[type] || [];
  target.listeners[type] = list.filter(row => !row.once);
  for (const row of list) row.fn({ type, preventDefault() {}, ...event });
};
const tick = async (n = 8) => { for (let i = 0; i < n; i++) await new Promise(resolve => setTimeout(resolve, 0)); };

async function withDocument(run) {
  const originalDocument = globalThis.document, originalOption = globalThis.Option;
  globalThis.document = { activeElement: null, body: new Element('body'), createElement: tag => new Element(tag), createTextNode: text => ({ textContent: text }), querySelectorAll: () => [] };
  globalThis.Option = function Option(text, value) { return Object.assign(new Element('option'), { textContent: text, value }); };
  try { return await run(); } finally { globalThis.document = originalDocument; globalThis.Option = originalOption; }
}

test('3.8 — la chirurgie n’a qu’un seul champ 1d10 et celui saisi part à l’envoi (plus de second champ vide qui l’écrase)', async () => {
  const { patient, record } = woundedPatient();
  const store = await storeWith({ combat: combatOf([patient, sheet('medecin')]) });
  await store.registerAftermathIncident({ operationId: 'c1', participantId: 'patient', criticalId: record.id });
  const incidentId = store.getAftermathState().incidents[0].id;
  assert.equal(store.getAftermathState().incidents[0].requiresSurgery, true);
  let captured = null;
  const Store = new Proxy(store, { get: (target, key) => key === 'treatAftermathSurgicalIncident'
    ? async input => { captured = input; return target.treatAftermathSurgicalIncident(input); }
    : target[key] });
  await withDocument(async () => {
    const panel = createV5AftermathPanel({ Store, refresh: () => {} });
    const view = panel.render(store.listParticipants());
    const nodes = view.all();
    const d10s = nodes.filter(item => item.name === `surgery-${incidentId}-d10`);
    d10s[0].value = '4'; // le MJ remplit le premier (et unique) champ 1d10 de la chirurgie
    const bouton = nodes.find(item => item.tagName === 'BUTTON' && item.textContent === 'Enregistrer le Test de chirurgie');
    assert.ok(bouton, 'le bouton de chirurgie est rendu');
    fire(bouton, 'click'); await tick();
    assert.equal(d10s.length, 1, 'un seul champ 1d10 en chirurgie : pas de doublon de même name qui s’écrase');
    assert.ok(captured, 'la commande de chirurgie est partie');
    assert.equal(captured.d10, 4, 'le 1d10 saisi est envoyé (aujourd’hui le second champ vide l’écrase → fumble-d10-required sans champ utilisable)');
  });
});
