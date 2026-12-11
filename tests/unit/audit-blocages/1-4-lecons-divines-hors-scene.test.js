import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';
import { getPrayerSLModifiers } from '../../../js/core/v5-divine-prayer-caps.js';
import { person, snap, impose } from '../../helpers/divin-b5-fixture.mjs';

const clone = structuredClone;

// Scène active « scene-a » ; le PJ prêtre est aussi présent en Réserve (même fiche) pour
// reproduire la propagation de la sanction « Leçons divines » sur les copies durables.
async function fixtureSceneA() {
  let saved = null;
  const persistence = { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } };
  const store = createStore({ storage: null, persistence });
  await store.ready;
  const priestRow = { ...person('priest', 1), extensions: { ficheId: 'fiche-pj1', v5: { divine: { sin: 1 } } } };
  const reserveRow = { ...person('priest', 1), id: 'res-pj1', zone: 'reserve', extensions: { ficheId: 'fiche-pj1', v5: { divine: { sin: 1 } } } };
  const snapshot = {
    schemaVersion: 3,
    reserve: [reserveRow],
    log: [], diceLines: [],
    activeScene: { id: 'scene-a', encounterId: 'enc-a', status: 'active', round: 1, currentActorId: 'priest', order: ['priest', 'ally'],
      participants: [priestRow, person('ally', 0)], extensions: { v5: { turnIndex: 1 } } },
    encounters: [{ id: 'enc-a', status: 'active', entries: [] }],
    combat: { round: 1, currentActorId: 'priest', orderMode: 'manual', order: ['priest', 'ally'], participants: [clone(priestRow), person('ally', 0)] },
    extensions: { v5: { combatId: 'b5', turnIndex: 1 } }
  };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  return store;
}

async function imposeLecons(store) {
  await impose(store, 6); // état « À Terre » avec verrou du Courroux
  await store.setDivineSin('priest', 1, { reason: 'Risque du Test de récupération' });
  const stateId = snap(store).combat.participants.find(row => row.id === 'priest').states[0].id;
  const preview = store.previewDivineWrathRecovery({ actorId: 'priest', stateId, roll: 20, canSpeak: true, wrathRoll: 1, wrathEnduranceRoll: 99, wrathDurationRoll: 2 });
  assert.equal(preview.ready, true, preview.error);
  const result = await store.applyDivineWrathRecovery({ preview });
  assert.notEqual(result.ok, false, result.error);
}
const lecon = store => snap(store).combat.participants.find(row => row.id === 'priest').extensions.v5.divineEffects.find(row => row.type === 'prayer-sl-modifier');
const attaque = store => store.previewResolution({ resolutionId: 'audit-1-4', actorId: 'priest', targetId: 'ally', roll: 34,
  action: { type: 'attack', base: 40, attr: 'CC', damage: 2 }, defense: { base: 40, attr: 'CC', roll: 50, v5: { kind: 'melee' } }, v5: { kind: 'melee', context: { isAction: true } } });

describe('Audit 1.4 — « Leçons divines » propagée en Réserve ne verrouille pas les scènes suivantes', () => {
  test('1.4 — la copie Réserve porte bien la sanction ancrée sur scene-a', async () => {
    const store = await fixtureSceneA();
    await imposeLecons(store);
    assert.equal(lecon(store).roundAnchor.sceneId, 'scene-a');
    const reserve = snap(store).reserve.find(row => row.id === 'res-pj1');
    assert.ok(reserve.extensions.v5.divineEffects.some(row => row.type === 'prayer-sl-modifier'), 'propagation reproduite sur la fiche de Réserve');
  });

  test('1.4 — en scène B, une attaque du PJ sanctionné reste résoluble (la couche ancrée ailleurs est ignorée)', async () => {
    const store = await fixtureSceneA();
    await imposeLecons(store);
    const data = snap(store);
    data.activeScene = { id: 'scene-b', encounterId: 'enc-b', status: 'active', round: 1, currentActorId: 'priest', order: ['priest', 'ally'],
      participants: clone(data.combat.participants), extensions: { v5: { turnIndex: 1 } } };
    await store.loadFromJSON(data);
    const acteur = snap(store).combat.participants.find(row => row.id === 'priest');
    const mods = getPrayerSLModifiers(acteur, { sceneId: 'scene-b', round: 1 });
    assert.equal(mods.ok, true, `hors scène d’ancrage, aucune erreur : ${JSON.stringify(mods.needsInput)}`);
    assert.equal(mods.modifiers.length, 0, 'aucun malus de Prière hors de la scène d’ancrage');
    const preview = attaque(store);
    assert.equal(preview.ready, true, `l’attaque en scène B doit être résoluble : ${preview.error} ${JSON.stringify(preview.needsInput)}`);
  });

  test('1.4 — borne : dans la scène d’ancrage, le malus s’applique encore et hors durée une résolution explicite est exigée', async () => {
    const store = await fixtureSceneA();
    await imposeLecons(store);
    const acteur = snap(store).combat.participants.find(row => row.id === 'priest');
    const active = getPrayerSLModifiers(acteur, { sceneId: 'scene-a', round: 1 });
    assert.equal(active.ok, true);
    assert.equal(active.modifiers.length, 1);
    assert.equal(active.modifiers[0].amount, -1, 'le malus de Prière reste actif dans la scène d’ancrage');
    const horsDuree = getPrayerSLModifiers(acteur, { sceneId: 'scene-a', round: 99 });
    assert.equal(horsDuree.ok, false, 'Round hors durée dans la scène d’ancrage : résolution explicite toujours requise');
  });
});
