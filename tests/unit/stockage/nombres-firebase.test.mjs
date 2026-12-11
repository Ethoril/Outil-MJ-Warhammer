// Un entier au-delà de 2^52 (ex. Number.MAX_SAFE_INTEGER) dans la racine partagée fait échouer toute transaction Firebase
// en « maxretry » : l'empreinte calculée par le navigateur diffère de celle du serveur (reproduit sur l'émulateur RTDB
// avec la racine du MJ, 11/12/2026 : effectMax 9007199254740991 d'un critique de dernière ligne).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOperation, applyOperation, sameSharedState, unsafeNumberPaths, FIREBASE_SAFE_INTEGER_LIMIT } from '../../../js/core/sync-protocol.js';
import { createCriticalAftermathRecord } from '../../../js/core/v5-critical-aftermath.js';

const envelope = extra => ({ schemaVersion: 4, reserve: [], combat: { round: 1, order: [], participants: [] }, ...extra });

test('critique de dernière ligne : effectMax ne porte plus Number.MAX_SAFE_INTEGER', () => {
  const result = createCriticalAftermathRecord({ id: 'p1' }, { table: 'ARM', effectRoll: 140, resolutionId: 'r1' });
  assert.equal(result.status, 'applied');
  assert.ok(result.record.effectMax === null || Math.abs(result.record.effectMax) <= FIREBASE_SAFE_INTEGER_LIMIT, String(result.record.effectMax));
});

test('ce qui part vers Firebase ne porte pas d’entier trop grand ; horodatages gardés, état local intact', () => {
  const state = envelope({
    combat: { round: 1, order: [], participants: [{ id: 'p', extensions: { v5: { criticalAftermath: [{ id: 'a', effectMax: Number.MAX_SAFE_INTEGER, effectRoll: 100 }] } } }] },
    extensions: { timestamp: 1790175258495 }
  });
  const op = createOperation({ deviceId: 'mac', sequence: 1, baseRevision: 0, state });
  const shared = applyOperation(null, op).document.state;
  assert.deepEqual(unsafeNumberPaths(op.state), []);
  assert.ok(sameSharedState(state, shared), 'la borne retirée n’est pas vue comme une différence');
  assert.equal(shared.combat.participants[0].extensions.v5.criticalAftermath[0].effectMax ?? null, null);
  assert.equal(shared.combat.participants[0].extensions.v5.criticalAftermath[0].effectRoll, 100);
  assert.equal(shared.extensions.timestamp, 1790175258495);
  assert.deepEqual(unsafeNumberPaths({ revision: 1, state: shared }), []);
  assert.equal(state.combat.participants[0].extensions.v5.criticalAftermath[0].effectMax, Number.MAX_SAFE_INTEGER, 'la source n’est pas modifiée');
});

test('unsafeNumberPaths désigne chaque feuille fautive d’une racine distante, au chemin RTDB', () => {
  const root = { revision: 918, state: { combat: { participants: [{}, { v: Number.MAX_SAFE_INTEGER }] }, activeScene: { n: -(2 ** 53) }, ok: 2 ** 52 } };
  assert.deepEqual(unsafeNumberPaths(root).sort(), ['state/activeScene/n', 'state/combat/participants/1/v']);
});

test('réparation : retire par une écriture ciblée les seules feuilles hors limite, rien sinon', async () => {
  const { reparerNombresFirebase } = await import('../../../js/core/firebase-reparation.js');
  const ecritures = [];
  const fake = root => ({ get: async () => ({ val: () => root }), update: async (ref, patch) => { ecritures.push([ref, patch]); }, dbRef: 'racine' });
  const bloquee = { revision: 918, state: { combat: { participants: { 5: { m: Number.MAX_SAFE_INTEGER, hp: 3 } } }, extensions: { timestamp: 1790175258495 } } };
  assert.deepEqual(await reparerNombresFirebase(fake(bloquee)), ['state/combat/participants/5/m']);
  assert.deepEqual(ecritures, [['racine', { 'state/combat/participants/5/m': null }]]);
  assert.deepEqual(await reparerNombresFirebase(fake({ revision: 1, state: { x: 2 } })), []);
  assert.equal(ecritures.length, 1, 'aucune écriture sur une racine saine');
});
