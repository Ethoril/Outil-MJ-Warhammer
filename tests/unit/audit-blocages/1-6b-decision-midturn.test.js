// Audit 1.6 (2) — DIV-BROKEN-MIDTURN-01 : une Action dépensée avant la fuite d’un Brisé bloque « Terminer le tour » ;
// une commande MJ explicite doit pouvoir enregistrer la décision et débloquer le Tour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { previewV5Turn } from '../../../js/core/v5-turn.js';
import { v5StoreActionClock } from '../../../js/core/v5-store-action.js';

const memory = () => { let s = null; return { async load() { return s && structuredClone(s); }, async saveAtomic({ state }) { s = structuredClone(state); return { ok: true }; } }; };
const makeActor = (id, { camp = 'pj', states = [], skills = [] } = {}) => ({
  id, name: id, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative: id === 'runner' ? 50 : 30,
  hp: 15, maxHp: 15, caracs: { CC: 40, CT: 35, F: 35, E: 35, I: 40, Ag: 40, Dex: 35, Int: 35, FM: 40, Soc: 35, M: 4 },
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: structuredClone(states), traits: [], equipment: [], talents: [], prayers: [],
  skills: structuredClone(skills), actions: [], extensions: { v5: {} }
});

test('Audit 1.6b — DIV-BROKEN-MIDTURN-01 : la décision MJ explicite existe et débloque « Terminer le tour »', async () => {
  const store = createStore({ persistence: memory(), storage: null });
  await store.ready;
  const base = {
    schemaVersion: 3, reserve: [], diceLines: [], log: [],
    combat: {
      round: 1, currentActorId: 'runner', order: ['runner', 'foe'],
      participants: [
        makeActor('runner', { states: [{ id: 'b1', key: 'brise', name: 'Brisé', level: 1 }], skills: [{ id: 'skill-ath', name: 'Athlétisme', carac: 'Ag', status: 'resolved', total: 55 }] }),
        makeActor('foe', { camp: 'ennemi' })
      ]
    },
    extensions: { v5: { turnIndex: 1, combatId: 'audit-1-6b' } }
  };
  await store.loadFromJSON(base);
  const sansAction = await store.confirmBrokenMidturnDecision({ actorId: 'runner' });
  assert.equal(sansAction.status, 'blocked', 'l’Action libre ne permet pas de déroger à la fuite');
  assert.equal(previewV5Turn(JSON.parse(store.getFullJSON())).code, 'BROKEN_ESCAPE_REQUIRED');
  // Le Brisé a dépensé son Action avant de fuir (riposte, maladresse…) : la garde bloque le Tour.
  const env = JSON.parse(store.getFullJSON());
  const clock = v5StoreActionClock(env);
  env.extensions.v5.standardTurnActions = [{ actorId: 'runner', actionId: 'atk1', kind: 'action', ...clock }];
  await store.loadFromJSON(env);

  const blocked = previewV5Turn(JSON.parse(store.getFullJSON()));
  assert.equal(blocked.status, 'blocked');
  assert.equal(blocked.code, 'DIV-BROKEN-MIDTURN-01');

  assert.equal(typeof store.confirmBrokenMidturnDecision, 'function', 'une commande MJ enregistre la décision DIV-BROKEN-MIDTURN-01');
  const decision = await store.confirmBrokenMidturnDecision({ actorId: 'runner' });
  assert.equal(decision.status, 'applied', decision.error || JSON.stringify(decision));

  const turn = previewV5Turn(JSON.parse(store.getFullJSON()));
  assert.equal(turn.ready, true, `la décision MJ enregistrée doit débloquer le Tour : ${turn.status} ${turn.error || ''}`);
});
