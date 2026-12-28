import { test } from 'node:test';
import assert from 'node:assert/strict';
import { removeParticipantWithChoice } from '../../../js/ui/encounter-end-dialog.js';

// Feuille « Modifier » : un retrait refusé par le Store (lecture seule, conflit, commande refusée) ne ferme pas la
// feuille comme un succès. L'appelant (js/main.js, editParticipant) montre le message de l'erreur et garde la feuille.
const storeRefusing = result => ({ previewEncounterEnd: () => [], removeParticipant: async () => result });

test('retrait refusé (false) : erreur, la feuille reste ouverte', async () => {
  await assert.rejects(removeParticipantWithChoice(storeRefusing(false), 'p1'), /Retrait impossible/);
});

test('retrait refusé ({ ok: false, message }) : le message du Store remonte au MJ', async () => {
  await assert.rejects(removeParticipantWithChoice(storeRefusing({ ok: false, message: 'Partie en lecture seule.' }), 'p1'),
    error => error.message === 'Partie en lecture seule.' && error.userFacing === true);
});

test('retrait refusé ({ ok: false, error }) : l’erreur du Store remonte telle quelle', async () => {
  const cause = new Error('Conflit de synchronisation.');
  await assert.rejects(removeParticipantWithChoice(storeRefusing({ ok: false, error: cause }), 'p1'), error => error === cause);
});

test('retrait accepté : rend true, comme avant', async () => {
  assert.equal(await removeParticipantWithChoice(storeRefusing(undefined), 'p1'), true);
  assert.equal(await removeParticipantWithChoice(storeRefusing({ ok: true }), 'p1'), true);
});
