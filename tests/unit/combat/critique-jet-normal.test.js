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

  const attaque = qualities => ({ action: { type: 'attack', attr: 'CC', base: 60, damage: 5, qualities } });
  const refus = /Retenir son coup/;

  test('refus avec un sort, un miracle, une qualité Magique : le critique est gardé', async () => {
    const { store } = await fixture();
    for (const [nom, extra, ctx] of [
      ['sort', {}, { pulledBlow: true, attackNature: 'spell' }],
      ['miracle', {}, { pulledBlow: true, attackNature: 'miracle' }],
      ['magique', { action: { type: 'attack', attr: 'CC', base: 60, damage: 5, qualities: [], magical: true } }, { pulledBlow: true }]]) {
      const r = store.previewResolution({ ...input(nom, true, extra), v5: { kind: 'melee', context: ctx } });
      assert.ok(r.unresolved.some(t => refus.test(t)), `${nom} : refusé avec message`);
      assert.ok(!r.criticalDismissed, `${nom} : rien n’est écarté`);
      assert.ok(r.critical?.details, `${nom} : le critique est gardé`);
    }
  });

  test('refus avec une arme Enflammée (Ablaze) : la case est refusée, le critique est gardé', async () => {
    const { store } = await fixture();
    for (const id of ['ablaze', 'enflammee', 'enflamme']) {
      const r = store.previewResolution(input('feu-' + id, true, attaque([id])));
      assert.ok(r.unresolved.some(t => refus.test(t)), `${id} : refusé avec message`);
      assert.ok(!r.criticalDismissed, `${id} : rien n’est écarté`);
      assert.ok(r.critical?.details, `${id} : le critique est gardé`);
    }
  });

  test('Dévastatrice, Taille, Empaleuse, Perforante ne s’appliquent pas quand la case est cochée', async () => {
    const { store } = await fixture();
    for (const id of ['devastatrice', 'taille', 'empaleuse', 'perforante']) {
      const sans = store.previewResolution(input('s-' + id, false, attaque([id])));
      const avec = store.previewResolution(input('a-' + id, true, attaque([id])));
      assert.deepEqual(sans.damage.activeQualities.map(q => q.id || q), [id], `${id} : active sans la case`);
      assert.deepEqual(avec.damage.activeQualities, [], `${id} : perdue avec la case`);
      assert.deepEqual(avec.unresolved, []);
    }
  });

  test('une réussite critique de Test n’est pas touchée par pulledBlow', async () => {
    const { previewV5Test } = await import('../../../js/core/v5-roll.js');
    const base = previewV5Test({ score: 60, roll: 11 }).options[0].result;
    const avec = previewV5Test({ score: 60, roll: 11, pulledBlow: true }).options[0].result;
    assert.equal(base.critical, true);
    assert.deepEqual(avec, base);
    assert.ok(avec.sl >= 5);
  });

  test('pulledBlow sur une action qui n’est pas une attaque : ignoré, l’aperçu n’est pas bloqué', async () => {
    const { store } = await fixture();
    const r = store.previewResolution(input('hors-attaque', true, { action: { type: 'skill', attr: 'CC', base: 60, damage: 0, qualities: [] } }));
    assert.ok(!r.unresolved.some(t => refus.test(t)));
    assert.ok(!r.criticalDismissed);
  });
});
