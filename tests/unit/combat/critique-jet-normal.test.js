import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';

// EV-02 — « Retenir son coup » (Livre de base V5, p. 171, « Pulling your blows ») :
// le MJ ramène à un jet normal le critique d'une attaque de mêlée réussie sur un double.
describe('Critique ramené à un jet normal (retenir son coup, p. 171)', () => {
  const copy = structuredClone;
  const memory = () => { let saved = null; return { async load() { return saved && copy(saved); }, async saveAtomic({ state }) { saved = copy(state); return { ok: true }; } }; };
  const fighter = (id, extra = {}) => ({ id, name: id, kind: 'PJ', camp: id === 'target' ? 'ennemi' : 'pj', zone: 'active', hp: 20, maxHp: 20,
    caracs: { CC: 60, F: 40, E: 30, BE: 3, Ag: 30 }, skills: [], talents: [], equipment: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });
  async function fixture(targetHp = 20) {
    const persistence = memory(), store = createStore({ storage: null, persistence }); await store.ready;
    await store.loadFromJSON({ schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: 'attacker', order: ['attacker', 'target'], participants: [fighter('attacker'), fighter('target', { hp: targetHp, maxHp: 20 })] }, log: [], diceLines: [], extensions: { v5: { combatId: 'ev-02' } } });
    return { store, persistence };
  }
  const byId = (store, id) => store.listParticipants().find(row => row.id === id);
  const input = (id, pulledBlow, extra = {}) => ({ resolutionId: id, actorId: 'attacker', targetId: 'target', roll: 11,
    action: { type: 'attack', attr: 'CC', base: 60, damage: 5, qualities: [] },
    defense: { type: 'skill', attr: 'CC', base: 50, roll: 98, v5: { kind: 'melee' } },
    criticalRolls: { location: 9, effect: 50 },
    v5: { kind: 'melee', context: pulledBlow ? { pulledBlow: true } : {} }, ...extra });

  test('double réussi : sans la case le critique est là, avec la case il disparaît et les dégâts sont identiques', async () => {
    const { store } = await fixture();
    const sans = store.previewResolution(input('sans', false));
    const avec = store.previewResolution(input('avec', true));
    assert.deepEqual(sans.unresolved, []);
    assert.deepEqual(avec.unresolved, []);
    assert.ok(sans.critical?.details, 'sans la case : Blessure critique');
    assert.ok(!avec.critical || !avec.critical.details, 'avec la case : aucun détail de critique');
    assert.equal(avec.damage.finalDamage, sans.damage.finalDamage);
    assert.equal(avec.hit, sans.hit);
    assert.equal(avec.location?.key, sans.location?.key, 'localisation inchangée');
  });

  test('critique d’excédent : toujours présent avec la case', async () => {
    const { store } = await fixture(2);
    const avec = store.previewResolution(input('excedent', true));
    assert.ok(avec.critical?.second, 'le critique d’excédent reste');
    assert.ok(!avec.critical.details, 'mais pas celui du double');
  });

  test('trace dans le reçu, application et annulation/rétablissement', async () => {
    const { store } = await fixture();
    const avec = store.previewResolution(input('trace', true));
    assert.equal(avec.criticalDismissed, true);
    assert.ok(avec.reminders.some(text => /Critique écarté par le MJ/.test(text) && /p\. 171/.test(text)));
    assert.equal((await store.applyResolution(avec)).status, 'applied');
    const hp = byId(store, 'target').hp;
    assert.ok(hp < 20);
    assert.equal(await store.undo(), true);
    assert.equal(byId(store, 'target').hp, 20);
    assert.equal(await store.redo(), true);
    assert.equal(byId(store, 'target').hp, hp);
  });

  test('impossible avec un tir : la case est refusée, rien n’est écarté', async () => {
    const { store } = await fixture();
    const tir = store.previewResolution(input('tir', true, { action: { type: 'attack', attr: 'CT', base: 60, damage: 5, qualities: [] }, v5: { kind: 'ranged', context: { pulledBlow: true } } }));
    assert.ok(tir.unresolved.some(text => /Retenir son coup/.test(text)));
    assert.ok(!tir.criticalDismissed);
  });
});
