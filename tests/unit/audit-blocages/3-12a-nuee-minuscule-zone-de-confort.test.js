import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { person } from '../../helpers/divin-b5-fixture.mjs';

const clone = structuredClone;

// Cible « Zone de Confort » (specialStates.tinySwarmCannotAttack) face à une Nuée.
// L'UI propose les tailles 0..6 (Minuscule..Monstrueuse, resolution-panel.js:1202).
async function fixtureNuee() {
  let saved = null;
  const persistence = { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } };
  const store = createStore({ storage: null, persistence });
  await store.ready;
  const nuee = { ...person('nuee', 0), traits: ['Nuée'], extensions: { v5: {} } };
  const cible = { ...person('cible', 0), extensions: { v5: { specialStates: { tinySwarmCannotAttack: true } } } };
  await store.loadFromJSON({
    schemaVersion: 3,
    reserve: [], log: [], diceLines: [],
    combat: { round: 1, currentActorId: 'nuee', orderMode: 'manual', order: ['nuee', 'cible'], participants: [clone(nuee), clone(cible)] },
    extensions: { v5: { combatId: 'audit-3-12a', turnIndex: 1 } }
  });
  return store;
}

const attaque = (store, actorSize) => store.previewResolution({
  resolutionId: 'audit-3-12a', actorId: 'nuee', targetId: 'cible', roll: 34,
  action: { type: 'attack', base: 40, attr: 'CC', damage: 2 },
  defense: { base: 40, attr: 'CC', roll: 50, v5: { kind: 'melee' } },
  v5: { kind: 'melee', actorSize, context: { isAction: true } }
});

describe('Audit 3.12a — Nuée Minuscule (rang 0) contre Zone de Confort', () => {
  test('3.12a — la taille Minuscule (0) choisie dans l’UI est une taille fournie : jamais le message « Taille de la Nuée requise »', async () => {
    const store = await fixtureNuee();
    const preview = attaque(store, 0);
    assert.ok(!(preview.unresolved || []).some(text => /Taille de la Nuée requise/.test(String(text))),
      'la taille 0 (Minuscule) est renseignée : le blocage doit citer la règle, pas une taille manquante. unresolved=' + JSON.stringify(preview.unresolved));
    assert.ok((preview.unresolved || []).some(text => /Zone de Confort \(HEPG p\. 82\)/.test(String(text))),
      'le blocage Minuscule vs Zone de Confort doit citer la règle HEPG p. 82. unresolved=' + JSON.stringify(preview.unresolved));
  });

  test('3.12a — une taille valide de l’échelle UI (3..6) débloque l’aperçu : une sortie existe', async () => {
    const store = await fixtureNuee();
    for (const size of [3, 6]) {
      const preview = attaque(store, size);
      assert.equal(preview.ready, true, `taille ${size}: aperçu encore bloqué: ` + JSON.stringify(preview.unresolved || preview.error));
    }
  });

  test('3.12a — taille non renseignée : le message « Taille de la Nuée requise » reste disponible pour un vrai oubli', async () => {
    const store = await fixtureNuee();
    const preview = attaque(store, null);
    assert.ok((preview.unresolved || []).some(text => /Taille de la Nuée requise/.test(String(text))),
      'sans taille saisie, le message d’oubli doit persister. unresolved=' + JSON.stringify(preview.unresolved));
  });
});
