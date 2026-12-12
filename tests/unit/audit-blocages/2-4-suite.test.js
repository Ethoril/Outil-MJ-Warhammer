// Audit 2.4 (suite, lot l14) — l'UI envoie `enduranceScore: null` quand le champ de saisie manuelle
// de Résistance est vide (v5-aftermath-panel.js:350,366). Ce null ne doit jamais être lu comme 0
// (`Number(null) === 0`, api-aftermath.js:342,372) : une valeur absente doit rester manquante
// (on demande la saisie / refus `endurance-score-missing`), jamais 0 — sinon une fracture
// (Résistance 60, jet 49) devient permanente au lieu d'être soignée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createCriticalAftermathRecord } from '../../../js/core/v5-critical-aftermath.js';
import { getV5CriticalEffect } from '../../../js/data/v5-crits.js';

const clone = structuredClone;
function memoryPersistence(saved0 = null) {
  let saved = saved0;
  return { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; }, saved: () => clone(saved) };
}
const rollOf = (table, name) => Array.from({ length: 200 }, (_, i) => i + 1).find(n => getV5CriticalEffect(table, n)?.source?.printedName === name);
const lise = () => ({ id: 'p9', name: 'Lise', kind: 'PJ', camp: 'pj', zone: 'active', hp: 8, maxHp: 14, caracs: { E: 40, Int: 30, M: 4, CC: 40, Ag: 40 },
  skills: [{ id: 'endu', name: 'Résistance', carac: 'E', total: 60, advances: 20, status: 'resolved' }], talents: [], states: [], equipment: [], extensions: { v5: {} } });
let counter = 0;
const op = () => `l14-op-${++counter}`;

/** Registre réel : critique ARM « Clean Break » → séquelle fracture, Lise reste dans la rencontre, Test final attendu. */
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
  assert.equal(first.listAftermathSequelae().sequelae[0].phase, 'awaiting-test', 'précondition : Test final attendu');
  return persistence.saved();
}

test('2.4-suite — fracture, Résistance 60, jet 49, champ manuel vide (null) : le Test réussit au lieu de devenir permanent', async () => {
  const saved = await baseStore();
  const store = createStore({ storage: null, persistence: memoryPersistence(saved) });
  await store.ready;
  await store.loadFromJSON(saved);
  const bone = store.getAftermathState().sequelae[0];
  // L'UI envoie enduranceScore: null quand la saisie manuelle est vide (v5-aftermath-panel.js:350).
  const done = await store.resolveAftermathFracture({ operationId: op(), sequelaId: bone.id, roll: 49, enduranceScore: null });
  assert.equal(done.receipt.status, 'applied', `le Test doit être joué avec la Résistance du patient (60), pas 0 : ${done.receipt.reason}`);
  assert.equal(done.receipt.success, true, 'Résistance 60, jet 49, fracture mineure +2 DR : réussite attendue');
  assert.equal(store.getAftermathState().sequelae[0].status, 'healed', 'la fracture ne doit pas devenir permanente à cause d’un null lu comme 0');
});

test('2.4-suite — ancien suivi sans sujet, champ manuel vide (null) : on demande la Résistance, on ne teste pas à 0', async () => {
  const saved = await baseStore();
  saved.combat = { ...saved.combat, participants: [], order: [], currentActorId: null, round: 0 };
  delete saved.suspendedScenes;
  const store = createStore({ storage: null, persistence: memoryPersistence(saved) });
  await store.ready;
  await store.loadFromJSON(saved);
  assert.equal(store.getAftermathSubjectPlace('p9'), 'aucun', 'précondition : ancien suivi sans sujet lisible');
  const bone = store.getAftermathState().sequelae[0];
  const done = await store.resolveAftermathFracture({ operationId: op(), sequelaId: bone.id, roll: 49, enduranceScore: null });
  assert.equal(done.receipt.status, 'refused', 'sans Résistance connue, le Test doit être refusé (saisie demandée), pas joué à 0');
  assert.equal(done.receipt.reason, 'endurance-score-missing', `raison attendue endurance-score-missing, reçu : ${done.receipt.reason}`);
  assert.notEqual(store.getAftermathState().sequelae[0].status, 'permanent', 'un null ne doit jamais faire passer la fracture en permanente');
});

test('2.4-suite — Test post-rencontre, champ manuel vide (null) : même règle, null = manquant, pas 0', async () => {
  const saved = await baseStore();
  saved.combat = { ...saved.combat, participants: [], order: [], currentActorId: null, round: 0 };
  delete saved.suspendedScenes;
  // On force la séquelle en « Test post-rencontre » ouvert pour couvrir recordAftermathPostEncounterTest.
  const sequela = saved.extensions.v5.aftermathRegister.sequelae[0];
  sequela.kind = 'post-encounter-test';
  sequela.status = 'open';
  const store = createStore({ storage: null, persistence: memoryPersistence(saved) });
  await store.ready;
  await store.loadFromJSON(saved);
  const bone = store.getAftermathState().sequelae[0];
  const done = await store.recordAftermathPostEncounterTest({ operationId: op(), sequelaId: bone.id, roll: 49, enduranceScore: null });
  assert.equal(done.receipt.status, 'refused', 'sans Résistance connue, le Test post-rencontre doit être refusé (saisie demandée), pas joué à 0');
  assert.equal(done.receipt.reason, 'endurance-score-missing', `raison attendue endurance-score-missing, reçu : ${done.receipt.reason}`);
});
