import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, snap, priest, impose, input, BATTLE } from '../../helpers/divin-b5-fixture.mjs';
import { wrathForcedPrayerGate } from '../../../js/core/v5-divine-prayer-caps.js';
import { previewV5Turn } from '../../../js/core/v5-turn.js';
import { buildV5StoreActionInput } from '../../../js/core/v5-store-action.js';
import { createCombatEngine } from '../../../js/core/combat.js';

// Audit 1.3 : Courroux wrath:76-80 (« Prière comme Action obligatoire »). Au Tour suivant du prêtre, si celui-ci ne peut plus
// prier (mort, inconscient, surpris, brisé, muet, interdit de Prière), le verrou ne doit pas geler le Tour : la Prière est
// impossible, donc aucune Action de Prière ne peut être exigée ; la sanction continue de courir jusqu'à son échéance de Rounds.

/** État avec un Courroux 76-80 actif et le prêtre à nouveau acteur courant, Action du Tour libre. */
async function etatVerrouille(mutate) {
  const { store } = await fixture(3);
  await impose(store, 46); // 46 + 3 Péchés = 76 -> wrath:76-80, mode 'forced'
  const engine = createCombatEngine(store);
  await engine.nextTurn(); await engine.nextTurn(); // Tour suivant du prêtre (Round 2), Action libre
  const state = snap(store);
  assert.equal(state.combat.currentActorId, 'priest');
  assert.ok(priest(store).extensions.v5.divineEffects.some(row => row.mode === 'forced'));
  if (mutate) mutate(state.combat.participants.find(row => row.id === 'priest'));
  return state;
}

const incapacites = [
  ['inconscient', a => { a.states = [{ id: 'st1', key: 'inconscient', name: 'Inconscient', level: 1 }]; }],
  ['surpris', a => { a.states = [{ id: 'st1', key: 'surpris', name: 'Surpris', level: 1 }]; }],
  ['brisé', a => { a.states = [{ id: 'st1', key: 'brise', name: 'Brisé', level: 1 }]; }],
  ['muet (cannotSpeak)', a => { a.extensions.v5.specialStates = { cannotSpeak: true }; }],
  ['mort', a => { a.extensions.v5.dead = true; }],
];

describe('1.3 — verrou wrath:76-80 quand le prêtre ne peut plus prier', () => {
  for (const [label, mutate] of incapacites) {
    test(`le verrou ne gèle pas le Tour d’un prêtre ${label} : la fin du Tour repasse`, async () => {
      const state = await etatVerrouille(mutate);
      assert.equal(wrathForcedPrayerGate(state, 'priest', { endingTurn: true }), null,
        `le verrou doit être levé pour un prêtre ${label}`);
      const preview = previewV5Turn(state);
      if (label === 'brisé') {
        // Brisé : la fuite (Move Flee + Action Sprint) reste la voie de sortie prévue, plus le verrou de Prière.
        assert.notEqual(preview.code, 'DIV-WRATH-PRAYER-REQUIRED');
      } else {
        assert.equal(preview.ready, true, `le Tour doit pouvoir avancer (${preview.error || preview.status})`);
        assert.ok(preview.state.log.some(entry => /Pri[eè]re impos[eé]e/.test(entry.text) && /ne peut plus prier/.test(entry.text)),
          'la levée du verrou doit être journalisée');
      }
    });
  }

  test('une Action non-Prière redevient possible quand le prêtre est incapable de prier', async () => {
    const state = await etatVerrouille(a => { a.states = [{ id: 'st1', key: 'inconscient', name: 'Inconscient', level: 1 }]; });
    const input = buildV5StoreActionInput(state, { actorId: 'priest', roll: 34, action: { name: 'Se déplacer', type: 'move' }, v5: { context: { isAction: true } } });
    assert.equal(input.actorId, 'priest');
  });

  test('interdit de Prière actif (Courroux 21-25/31-35/46-50) : le verrou wrath:76-80 ne gèle pas le Tour', async () => {
    const state = await etatVerrouille(null);
    const { store: store2 } = await fixture(1);
    await impose(store2, 11); // 11 + 1 Péché = 21 -> wrath:21-25, mode 'ban'
    const banLayer = priest(store2).extensions.v5.divineEffects.find(row => row.mode === 'ban');
    state.combat.participants.find(row => row.id === 'priest').extensions.v5.divineEffects.push(structuredClone(banLayer));
    assert.equal(wrathForcedPrayerGate(state, 'priest', { endingTurn: true }), null,
      'avec un interdit de Prière actif, aucune Prière n’est possible : le verrou doit être levé');
    const preview = previewV5Turn(state);
    assert.equal(preview.ready, true, `le Tour doit pouvoir avancer (${preview.error || preview.status})`);
  });

  test('témoin : un prêtre capable de prier reste soumis au verrou (comportement attendu, inchangé)', async () => {
    const state = await etatVerrouille(null);
    const gate = wrathForcedPrayerGate(state, 'priest', { endingTurn: true });
    assert.equal(gate?.code, 'DIV-WRATH-PRAYER-REQUIRED');
    assert.equal(previewV5Turn(state).ready, false);
  });
});

describe('1.3 — ancre de scène du Courroux hors combat', () => {
  test('le champ « Scène d’ancrage » est un sélecteur de vraies scènes (scene.id), pas un texte libre', async () => {
    const { wrathAnchorSceneOptions } = await import('../../../js/ui/v5-divine-panel.js');
    const Store = {
      getActiveScene: () => ({ id: 'scene-auberge', status: 'active', title: 'Auberge' }),
      listSuspendedScenes: () => [{ id: 'scene-foret', title: 'Forêt' }, { id: 'scene-auberge', title: 'Auberge' }],
    };
    const options = wrathAnchorSceneOptions(Store);
    assert.deepEqual(options.map(([id]) => id), ['', 'scene-auberge', 'scene-foret'],
      'les options doivent être exactement les scènes réelles (id unique), avec un placeholder vide');
    assert.ok(options.every(([, label]) => typeof label === 'string' && label), 'chaque option a un libellé');
  });
});

test('1.3 — au Round 0 le MJ peut choisir le combat libre comme ancre canonique', async () => {
  const { wrathAnchorSceneOptions } = await import('../../../js/ui/v5-divine-panel.js');
  const { store } = await fixture(3);
  const state = snap(store);
  state.combat.round = 0;
  state.combat.currentActorId = null;
  delete state.extensions.v5.gameClock;
  await store.loadFromJSON(state);
  assert.ok(wrathAnchorSceneOptions(store).some(([value, name]) => value && /Combat libre/i.test(name)));
  const preview = store.previewDivineExecution(BATTLE, input(46, { wrathRoundAnchor: { sceneId: '', round: 1 } }));
  assert.equal(preview.ready, true, preview.error);
  assert.deepEqual(preview.wrathRoundPreview.roundAnchor, { sceneId: '', round: 1 });
});

test('1.3 — un Courroux imposant Prière ne verrouille que sa scène d’ancrage', async () => {
  const state = await etatVerrouille();
  assert.equal(wrathForcedPrayerGate(state, 'priest', { endingTurn: true })?.code, 'DIV-WRATH-PRAYER-REQUIRED');
  state.activeScene = { id: 'autre-scene', status: 'active' };
  assert.equal(wrathForcedPrayerGate(state, 'priest', { endingTurn: true }), null);
  assert.equal(wrathForcedPrayerGate(state, 'priest'), null);
});
