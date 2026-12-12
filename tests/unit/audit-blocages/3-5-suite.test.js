// Audit 3.5 (suite, lot l14) — envoyer au banc l’acteur courant sous Courroux 76-80 (Prière forcée,
// premier Tour) : le transfert de currentActorId (correctif 3.5) est annulé par le verrou de
// finalizeDivineState (v5-divine-store.js:1548-1551) qui interdit tout changement d’acteur courant
// tant que la Prière forcée n’est pas faite. Le banc est une action de gestion du MJ (comme le
// retrait, qui sort le participant et passe déjà) : il doit aussi fonctionner ici.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, snap, priest, impose } from '../../helpers/divin-b5-fixture.mjs';
import { wrathForcedPrayerGate } from '../../../js/core/v5-divine-prayer-caps.js';
import { previewV5Turn } from '../../../js/core/v5-turn.js';
import { createCombatEngine } from '../../../js/core/combat.js';

/** Tour du prêtre avec le Courroux 76-80 actif en mode 'forced' (46 + 3 Péchés) et le verrou de Prière actif. */
async function etatWrathForce() {
  const { store } = await fixture(3);
  await impose(store, 46); // 46 + 3 Péchés = 76 -> wrath:76-80, mode 'forced'
  const engine = createCombatEngine(store);
  await engine.nextTurn(); await engine.nextTurn(); // Tour suivant du prêtre (Round 2) : verrou actif
  const state = snap(store);
  assert.equal(state.combat.currentActorId, 'priest', 'précondition : le prêtre est l’acteur courant');
  assert.ok(priest(store).extensions.v5.divineEffects.some(row => row.mode === 'forced'), 'précondition : couche forcée active');
  assert.equal(wrathForcedPrayerGate(state, 'priest', { endingTurn: true })?.code, 'DIV-WRATH-PRAYER-REQUIRED',
    'précondition : le verrou de Prière forcée est actif au Tour du prêtre');
  return store;
}

describe('3.5-suite — acteur courant au banc sous Courroux 76-80 (Tour 1)', () => {
  test('moveParticipant(priest, bench) réussit et rend la main à l’actif suivant', async () => {
    const store = await etatWrathForce();
    await store.moveParticipant('priest', 'bench');
    const state = snap(store);
    assert.equal(state.combat.participants.find(row => row.id === 'priest').zone, 'bench', 'le prêtre doit être au banc');
    assert.equal(state.combat.currentActorId, 'ally', `le Tour doit passer à l’actif suivant (reçu : ${state.combat.currentActorId})`);
  });

  test('le verrou de Prière forcée continue de bloquer la fin de Tour normale (comportement inchangé)', async () => {
    const store = await etatWrathForce();
    const preview = previewV5Turn(snap(store));
    assert.equal(preview.ready, false, 'sans Prière, le Tour ne doit pas pouvoir avancer normalement');
    assert.equal(preview.code, 'DIV-WRATH-PRAYER-REQUIRED');
  });
});
