// Audit 1.6 (1) — après un Move (Flee) confirmé « hors de vue de tous les ennemis », « Terminer le tour »
// doit être accepté par la garde de fuite de Brisé (la sortie de vue existe et débloque le Tour).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { previewV5Turn } from '../../../js/core/v5-turn.js';

const memory = () => { let s = null; return { async load() { return s && structuredClone(s); }, async saveAtomic({ state }) { s = structuredClone(state); return { ok: true }; } }; };
const makeActor = (id, { camp = 'pj', states = [], skills = [] } = {}) => ({
  id, name: id, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative: id === 'runner' ? 50 : 30,
  hp: 15, maxHp: 15, caracs: { CC: 40, CT: 35, F: 35, E: 35, I: 40, Ag: 40, Dex: 35, Int: 35, FM: 40, Soc: 35, M: 4 },
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: structuredClone(states), traits: [], equipment: [], talents: [], prayers: [],
  skills: structuredClone(skills), actions: [], extensions: { v5: {} }
});

test('Audit 1.6a — Flee hors de vue confirmé : la fin du Tour du Brisé est acceptée (plus de blocage définitif)', async () => {
  const store = createStore({ persistence: memory(), storage: null });
  await store.ready;
  await store.loadFromJSON({
    schemaVersion: 3, reserve: [], diceLines: [], log: [],
    combat: {
      round: 1, currentActorId: 'runner', order: ['runner', 'foe'],
      participants: [
        makeActor('runner', { states: [{ id: 'b1', key: 'brise', name: 'Brisé', level: 1 }], skills: [{ id: 'skill-ath', name: 'Athlétisme', carac: 'Ag', status: 'resolved', total: 55 }] }),
        makeActor('foe', { camp: 'ennemi' })
      ]
    },
    extensions: { v5: { turnIndex: 1, combatId: 'audit-1-6a' } }
  });

  const flee = store.previewBrokenEscape({
    actorId: 'runner', action: 'flee',
    facts: { visibleToAnyEnemy: true, engagedEnemyIds: [], moveMode: 'run', visibleToAnyEnemyAfter: false }
  });
  assert.equal(flee.ready, true, flee.error);
  const applied = await store.applyBrokenEscape(flee);
  assert.equal(applied.status, 'applied');

  const turn = previewV5Turn(JSON.parse(store.getFullJSON()));
  assert.equal(turn.ready, true, `« Terminer le tour » doit réussir après Flee hors de vue : ${turn.status} ${turn.error || ''}`);
});
