// « Elle est soignée » : bouton « Soigner entièrement » de la fiche Campagne (décision du MJ, sans Test).
import test from 'node:test';
import assert from 'node:assert/strict';
import { storeWith, woundedPatient, healerSheet, asFollowed, combatOf } from './soins-scenario.helper.js';

const followed = () => {
  const { patient } = woundedPatient();
  const a = asFollowed(patient), b = asFollowed(healerSheet());
  return { reserve: [a.profile, b.profile], persistentCharacters: [a.character, b.character] };
};
const P = 'suivi:pc-patient';
const patientOf = store => store.listAftermathSubjects().find(row => row.id === P);

test('soigner entièrement un personnage suivi hors rencontre : PV au maximum, Hémorragiques retirés, suivi clos, annulable', async () => {
  const store = await storeWith(followed());
  const before = patientOf(store);
  assert.ok(before.hp < before.maxHp, 'le patient est blessé');
  assert.ok(before.states.some(row => row.key === 'hemorragique'), 'il saigne');
  await store.registerAftermathIncident({ operationId: 'i', participantId: P, cause: 'chute' });
  const done = await store.healAftermathFully({ operationId: 'f', participantId: P });
  assert.equal(done.receipt.status, 'applied');
  const after = patientOf(store);
  assert.equal(after.hp, after.maxHp);
  assert.equal((after.states || []).some(row => row.key === 'hemorragique' && Number(row.level ?? 1) > 0), false);
  assert.equal(store.getAftermathState().incidents[0].status, 'closed');
  assert.equal(await store.undo(), true);
  assert.equal(patientOf(store).hp, before.hp, '↶ rend les PV d’avant');
  assert.equal(store.getAftermathState().incidents[0].status, 'open', '↶ rouvre le suivi');
});

test('soigner entièrement laisse ouvert le suivi d’un critique (sa clôture reste la sienne)', async () => {
  const { patient, record } = woundedPatient();
  const store = await storeWith({ combat: combatOf([patient, healerSheet()]) });
  await store.registerAftermathIncident({ operationId: 'i', participantId: 'patient', criticalId: record.id });
  const done = await store.healAftermathFully({ operationId: 'f', participantId: 'patient' });
  assert.equal(done.receipt.status, 'applied');
  assert.deepEqual(done.receipt.closedIncidentIds, []);
  assert.equal(store.getAftermathState().incidents[0].status, 'open');
});

test('soigner entièrement est refusé sans Blessure perdue', async () => {
  const store = await storeWith(followed());
  await store.healAftermathFully({ operationId: 'f', participantId: P });
  const again = await store.healAftermathFully({ operationId: 'g', participantId: P });
  assert.equal(again.receipt.reason, 'no-wounds-lost');
});
