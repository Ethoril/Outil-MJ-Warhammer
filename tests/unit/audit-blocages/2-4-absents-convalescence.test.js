import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createCriticalAftermathRecord } from '../../../js/core/v5-critical-aftermath.js';
import { getV5CriticalEffect } from '../../../js/data/v5-crits.js';

// Cas 2.4 : plis d'absents en impasse. Un ancien suivi (place « aucun ») avec une fracture
// en attente de Test ou une maladie active n'a ni saisie manuelle de Résistance ni bouton
// « Archiver » (seuls les incidents en ont un) ; enregistrer une maladie sur un absent de
// scène suspendue échoue sur unknown-subject car le <select> ne contient que les présents.

const clone = structuredClone;
function memoryPersistence(saved0 = null) {
  let saved = saved0;
  return { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; }, saved: () => clone(saved) };
}
const rollOf = (table, name) => Array.from({ length: 200 }, (_, i) => i + 1).find(n => getV5CriticalEffect(table, n)?.source?.printedName === name);
const lise = () => ({ id: 'p9', name: 'Lise', kind: 'PJ', camp: 'pj', zone: 'active', hp: 8, maxHp: 14, caracs: { E: 40, Int: 30, M: 4, CC: 40, Ag: 40 },
  skills: [{ id: 'endu', name: 'Résistance', carac: 'E', total: 60, advances: 20, status: 'resolved' }], talents: [], states: [], extensions: { v5: {} } });
let counter = 0;
const op = () => `l9-op-${++counter}`;

/** Registre réel (critique F2-I → séquelle fracture au Test final + maladie), puis Lise sort de la rencontre. */
async function baseStore() {
  const made = createCriticalAftermathRecord(lise(), { table: 'ARM', effectRoll: rollOf('ARM', 'Clean Break'), resolutionId: 'res-p9' });
  const participant = made.participant, record = made.record;
  participant.extensions.v5.criticalAftermath = [record];
  participant.extensions.v5.criticalWounds = [{ id: record.criticalWoundId, name: record.effectName, location: record.location }];
  const persistence = memoryPersistence();
  const first = createStore({ storage: null, persistence });
  await first.ready;
  await first.loadFromJSON({ schemaVersion: 3, reserve: [], combat: { round: 0, currentActorId: null, order: [], participants: [participant] }, log: [], diceLines: [], extensions: { v5: {} } });
  await first.registerAftermathIncident({ operationId: op(), participantId: 'p9', criticalId: record.id, bandaged: true });
  const incidentId = first.getAftermathState().incidents[0].id;
  await first.openAftermathSequelae({ operationId: op(), incidentId, facts: { 'injury:0': { side: 'right', d10: 1 } } });
  await first.advanceAftermathCalendar({ operationId: op(), days: 31 });
  await first.registerAftermathDisease({ operationId: op(), participantId: 'p9', label: 'Peste bubonique', durationDays: 5 });
  assert.equal(first.listAftermathSequelae().sequelae[0].phase, 'awaiting-test', 'précondition : Test final attendu');
  return persistence.saved();
}

/** Ancien suivi : Lise n'est ni en rencontre ni en scène suspendue (place « aucun »). */
async function absentStore() {
  const saved = await baseStore();
  saved.combat = { ...saved.combat, participants: [], order: [], currentActorId: null, round: 0 };
  delete saved.suspendedScenes;
  const store = createStore({ storage: null, persistence: memoryPersistence() });
  await store.ready;
  await store.loadFromJSON(saved);
  assert.equal(store.getAftermathSubjectPlace('p9'), 'aucun', 'précondition : ancien suivi sans sujet');
  return store;
}

/** Absente de scène suspendue (consultation seule, CA13). */
async function suspendedStore() {
  const saved = await baseStore();
  const inScene = clone(saved.combat.participants.find(row => row.id === 'p9'));
  saved.combat = { ...saved.combat, participants: [], order: [], currentActorId: null, round: 0 };
  saved.suspendedScenes = [{ id: 'scene-s', encounterId: 'e', status: 'suspended', participants: [inScene] }];
  const store = createStore({ storage: null, persistence: memoryPersistence() });
  await store.ready;
  await store.loadFromJSON(saved);
  assert.equal(store.getAftermathSubjectPlace('p9'), 'suspendue', 'précondition : Lise en scène suspendue');
  return store;
}

test('2.4 — fracture en attente de Test d’un ancien suivi : une saisie manuelle de Résistance débloque le Test', async () => {
  const store = await absentStore();
  const bone = store.getAftermathState().sequelae[0];
  const done = await store.resolveAftermathFracture({ operationId: op(), sequelaId: bone.id, roll: 19, enduranceScore: 60 });
  assert.equal(done.receipt.status, 'applied', `le MJ doit pouvoir saisir la Résistance de la fiche papier : ${done.receipt.reason}`);
  assert.equal(done.receipt.success, true, 'Résistance 60, jet 19, fracture mineure +2 DR : réussite');
  assert.equal(store.getAftermathState().sequelae[0].status, 'healed');
});

test('2.4 — maladie orpheline d’un ancien suivi : un archivage existe et s’applique', async () => {
  const store = await absentStore();
  assert.equal(typeof store.archiveAftermathDisease, 'function', 'la commande d’archivage d’une maladie doit exister');
  const disease = store.getAftermathState().diseases[0];
  const archived = await store.archiveAftermathDisease({ operationId: op(), diseaseId: disease.id });
  assert.equal(archived.receipt.status, 'applied', `archiver la maladie orpheline doit aboutir : ${archived.receipt?.reason || archived.reason}`);
  assert.equal(store.getAftermathState().diseases[0].status, 'archived');
});

test('2.4 — séquelle orpheline d’un ancien suivi : un archivage existe et s’applique', async () => {
  const store = await absentStore();
  assert.equal(typeof store.archiveAftermathSequela, 'function', 'la commande d’archivage d’une séquelle doit exister');
  const bone = store.getAftermathState().sequelae[0];
  const archived = await store.archiveAftermathSequela({ operationId: op(), sequelaId: bone.id });
  assert.equal(archived.receipt.status, 'applied', `archiver la séquelle orpheline doit aboutir : ${archived.receipt?.reason || archived.reason}`);
  assert.equal(store.getAftermathState().sequelae[0].status, 'archived');
});

test('2.4 — enregistrer une maladie sur un absent de scène suspendue ne tombe pas sur unknown-subject', async () => {
  const store = await suspendedStore();
  const registered = await store.registerAftermathDisease({ operationId: op(), participantId: 'p9', label: 'Fièvre des tranchées', durationDays: 4 });
  assert.equal(registered.receipt?.status ?? registered.status, 'applied', `le registre doit accepter le sujet de la scène suspendue : ${registered.receipt?.reason || registered.reason}`);
  assert.ok(store.getAftermathState().diseases.some(row => row.label === 'Fièvre des tranchées' && row.participantId === 'p9'));
});
