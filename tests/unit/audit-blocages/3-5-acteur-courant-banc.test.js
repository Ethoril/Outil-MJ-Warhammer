// Audit 3.5 — mettre l’acteur courant sur le banc (zone 'bench') doit transférer combat.currentActorId au combattant
// actif suivant (comme removeFromCombat lors d’un retrait) : sinon le verrou de fin de tour reste pointé sur un
// acteur au banc, dont le panneau « Brisé » est désactivé (« Ce personnage n’est pas actif dans la rencontre »).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';

const clone = value => structuredClone(value);
function memoryPersistence() {
  let saved = null;
  return {
    async load() { return saved && clone(saved); },
    async saveAtomic({ state }) { saved = clone(state); return { ok: true }; },
    read() { return saved && clone(saved); }
  };
}
const actor = (id, initiative, extra = {}) => ({
  id, name: id, kind: 'PNJ', camp: 'ennemi', zone: 'active', initiative, hp: 12, maxHp: 12,
  states: [], equipment: [], caracs: { I: initiative }, extensions: { v5: {} }, ...extra
});
const baseState = (participants, order, currentActorId) => {
  const snapshot = {
    schemaVersion: 3, reserve: [], encounters: [], suspendedScenes: [], activeScene: null, persistentCharacters: [],
    combat: { round: 1, currentActorId, order: [...order], orderMode: 'automatic', participants: clone(participants) },
    log: [], diceLines: [], extensions: { v5: { turnIndex: 1 } }
  };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  return snapshot;
};
async function fixture(persisted) {
  const persistence = persisted ? memoryPersistence() : null;
  const store = createStore({ persistence, storage: null });
  await store.ready;
  await store.loadFromJSON(baseState([actor('a', 50), actor('b', 30), actor('c', 10)], ['a', 'b', 'c'], 'a'));
  return store;
}

describe('Audit 3.5 — acteur courant envoyé au banc : currentActorId doit suivre', () => {
  for (const persisted of [false, true]) {
    test(`moveParticipant('a','bench') transfère le Tour à l’actif suivant (${persisted ? 'avec' : 'sans'} persistance)`, async () => {
      const store = await fixture(persisted);
      await store.moveParticipant('a', 'bench');
      const combat = store.getCombat();
      assert.equal(combat.participants.get('a').zone, 'bench');
      assert.equal(combat.currentActorId, 'b', `l’acteur courant doit passer à l’actif suivant (reçu : ${combat.currentActorId})`);
    });

    test(`updateParticipant('a', { zone: 'bench' }) transfère le Tour à l’actif suivant (${persisted ? 'avec' : 'sans'} persistance)`, async () => {
      const store = await fixture(persisted);
      await store.updateParticipant('a', { zone: 'bench' });
      const combat = store.getCombat();
      assert.equal(combat.participants.get('a').zone, 'bench');
      assert.equal(combat.currentActorId, 'b', `l’acteur courant doit passer à l’actif suivant (reçu : ${combat.currentActorId})`);
    });

    test(`envoyer un non-courant au banc ne change pas l’acteur courant (${persisted ? 'avec' : 'sans'} persistance)`, async () => {
      const store = await fixture(persisted);
      await store.moveParticipant('b', 'bench');
      assert.equal(store.getCombat().currentActorId, 'a');
    });
  }
});
