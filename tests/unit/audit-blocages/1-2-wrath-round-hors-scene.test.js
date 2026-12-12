import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createCombatEngine } from '../../../js/core/combat.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';
import { person, snap, impose, fixture } from '../../helpers/divin-b5-fixture.mjs';

const clone = structuredClone;

// Scène active « scene-a », horloge calée sur le Round 1, deux combattants.
async function fixtureSceneA() {
  let saved = null;
  const persistence = { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } };
  const store = createStore({ storage: null, persistence });
  await store.ready;
  const snapshot = {
    schemaVersion: 3, reserve: [], log: [], diceLines: [],
    activeScene: { id: 'scene-a', encounterId: 'enc-a', status: 'active', round: 1, currentActorId: 'priest', order: ['priest', 'ally'],
      participants: [person('priest', 1), person('ally', 0)], extensions: { v5: { turnIndex: 1 } } },
    encounters: [{ id: 'enc-a', status: 'active', entries: [] }],
    combat: { round: 1, currentActorId: 'priest', orderMode: 'manual', order: ['priest', 'ally'], participants: [person('priest', 1), person('ally', 0)] },
    extensions: { v5: { combatId: 'b5', turnIndex: 1 } }
  };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  return store;
}
const coucheRound = store => snap(store).combat.participants[0].extensions.v5.divineEffects.find(row => row.type === 'wrath-round-rule');

describe('Audit 1.2 — une sanction du Courroux en Rounds ne bloque pas hors de sa scène d’ancrage', () => {
  test('1.2 — « Terminer le combat » aboutit malgré une sanction en Rounds active', async () => {
    const store = await fixtureSceneA();
    await impose(store, 11, { wrathDurationRoll: 2 });
    assert.equal(coucheRound(store).roundAnchor.sceneId, 'scene-a');
    await store.endEncounter(); // bloqué aujourd’hui : « Courroux : Round et horloge doivent rester concordants. »
    assert.equal(snap(store).combat.round, 0, 'la fin de combat remet le Round à 0');
  });

  test('1.2 — retirer l’acteur courant du combat aboutit malgré la sanction', async () => {
    const store = await fixtureSceneA();
    await impose(store, 11, { wrathDurationRoll: 2 });
    await store.removeParticipant('priest'); // bloqué aujourd’hui par la même erreur de concordance
    assert.equal(snap(store).combat.currentActorId, 'ally', 'le tour passe au survivant suivant');
  });

  test('1.2 — « Recommencer le combat » aboutit malgré la sanction (combat libre)', async () => {
    const { store } = await fixture(1);
    await impose(store, 11, { wrathDurationRoll: 2 });
    assert.equal(coucheRound(store).roundAnchor.sceneId, '');
    await store.restartCombat(); // bloqué aujourd’hui par la même erreur de concordance
    assert.equal(snap(store).combat.round, 0, 'le combat recommencé repart du Round 0');
  });

  test('1.2 — dans une autre scène, le Round avance malgré la couche ancrée ailleurs', async () => {
    const store = await fixtureSceneA();
    await impose(store, 11, { wrathDurationRoll: 2 });
    const data = snap(store);
    data.activeScene = { id: 'scene-b', encounterId: 'enc-b', status: 'active', round: 1, currentActorId: 'priest', order: ['priest', 'ally'],
      participants: clone(data.combat.participants), extensions: { v5: { turnIndex: 1 } } };
    await store.loadFromJSON(data);
    await store.setRoundTurn(2, 'ally'); // bloqué aujourd’hui : la couche de « scene-a » fige aussi « scene-b »
    assert.equal(snap(store).combat.round, 2);
    assert.equal(snap(store).combat.currentActorId, 'ally');
  });

  test('1.2 — borne : pendant le flux de la scène d’ancrage, une édition générique du Round reste bloquée', async () => {
    const store = await fixtureSceneA();
    await impose(store, 11, { wrathDurationRoll: 2 });
    await assert.rejects(() => store.executeCommand('edition-round', draft => { draft.combat.round = 10; return draft; }), /Courroux/);
    assert.equal(snap(store).combat.round, 1, 'aucun saut de Round clandestin pendant la sanction');
  });
});

test('1.2 — retrait, fin et redémarrage restent utilisables au premier tour où la Prière est due', async () => {
  const commands = [
    ['retrait', store => store.removeParticipant('priest')],
    ['fin', store => store.endEncounter()],
    ['redémarrage', store => store.restartCombat()]
  ];
  for (const [label, command] of commands) {
    const { store } = await fixture(3, { persistentCharacterId: 'priest-durable' });
    const data = snap(store);
    data.persistentCharacters = [{ ...person('priest-durable', 3), zone: undefined }];
    await store.loadFromJSON(data);
    await impose(store, 46, { wrathDurationRoll: 2 });
    const engine = createCombatEngine(store);
    await engine.nextTurn(); await engine.nextTurn();
    assert.equal(snap(store).combat.currentActorId, 'priest');
    assert.equal((await engine.nextTurn()).code, 'DIV-WRATH-PRAYER-REQUIRED', 'un tour ordinaire reste verrouillé');
    const sanction = coucheRound(store);
    await assert.doesNotReject(() => command(store), label);
    assert.deepEqual(snap(store).persistentCharacters.find(row => row.id === 'priest-durable')
      ?.extensions?.v5?.divineEffects?.find(row => row.id === sanction.id), sanction, 'le registre durable conserve la sanction');
    if (label === 'redémarrage') {
      assert.equal(snap(store).combat.round, 0);
      assert.equal(coucheRound(store)?.mode, 'forced', 'le redémarrage conserve la sanction');
    } else assert.equal(snap(store).combat.participants.some(row => row.id === 'priest'), false, label);
  }
});
