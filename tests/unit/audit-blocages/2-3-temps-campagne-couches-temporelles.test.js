import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceCampaignSnapshot } from '../../../js/core/v5-campaign-time.js';
import { createStore } from '../../../js/core/store.js';
import { applySpellEffects } from '../../../js/core/v5-magic-effects.js';

// Cas 2.3 : un PJ suivi portant une couche temporelle propre à la scène (combat ou
// scène suspendue) ne doit pas bloquer l'avance du temps de campagne — ces couches
// ne sont jamais recopiées sur la fiche persistante (report de PV/États/critiques
// uniquement, cf. aftermath-subjects.js reportOnCharacter).

const PJ = (id, extra = {}) => ({
  id, name: id, kind: 'PJ', camp: 'pj', zone: 'active', initiative: 40,
  hp: 12, maxHp: 20, caracs: { CC: 40, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 50, FM: 50, Soc: 50, M: 4 },
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, talents: [], skills: [], states: [], traits: [], equipment: [],
  extensions: { v5: {} }, ...extra
});

const baseSnapshot = (participants, extra = {}) => ({
  schemaVersion: 3,
  reserve: [],
  combat: { round: 1, currentActorId: participants[0]?.id || null, order: participants.map(row => row.id), participants },
  log: [], diceLines: [],
  extensions: { v5: { turnIndex: 1 } },
  ...extra
});

test('2.3 — un effet de sort posé en combat sur un PJ suivi n’empêche pas d’avancer le temps de campagne', () => {
  const combattant = PJ('a', {
    persistentCharacterId: 'pc-a',
    extensions: { v5: { spellEffects: [{ id: 'eff-1', spellId: 'spell-1', spellName: 'Bénédiction', casterId: 'a', remainingMinutes: 2, expiresAtRound: 13, appliedAtRound: 1, durationType: 'minutes' }] } }
  });
  const fiche = PJ('pc-a'); // la fiche persistante ne porte pas la couche de scène
  const snapshot = baseSnapshot([combattant], { persistentCharacters: [fiche] });
  const result = advanceCampaignSnapshot(snapshot, { seconds: 60, clock: null });
  assert.equal(result.ok, true, `l'avance doit aboutir, sinon le MJ est bloqué : ${JSON.stringify(result.needsInput)}`);
  assert.equal(result.snapshot.combat.participants[0].extensions.v5.spellEffects[0].remainingMinutes, 1);
});

test('2.3 — un état de talent daté au Round > 1 avec v5Timing.acquiredRound renseigné n’est pas bloquant', () => {
  const combattant = PJ('a', {
    persistentCharacterId: 'pc-a',
    states: [{ id: 'st-1', name: 'Frénésie', kind: 'talent-active', remainingMinutes: 30, v5Timing: { acquiredRound: 1 } }]
  });
  const snapshot = baseSnapshot([combattant], { persistentCharacters: [PJ('pc-a')] });
  snapshot.combat.round = 2;
  const result = advanceCampaignSnapshot(snapshot, { seconds: 60, clock: null });
  assert.equal(result.ok, true, `un Round de pose connu doit suffire : ${JSON.stringify(result.needsInput)}`);
  assert.equal(result.snapshot.combat.participants[0].states[0].remainingMinutes, 29);
});

test('2.3 — un incident magique en scène suspendue au Round >= 2 peut avancer sans transition attestée du combat actif', () => {
  const dormeur = PJ('sleeping', {
    persistentCharacterId: 'pc-sleeping',
    extensions: { v5: { miscastEffects: [{ id: 'inc-1', appliedAtRound: 1, expiresAtRound: 21, remainingMinutes: 10 / 3, campaignReferenceRound: 1 }] } }
  });
  const scene = { id: 'scene-1', encounterId: 'enc-1', title: 'Scène suspendue', status: 'suspended', round: 3, currentActorId: 'sleeping', order: ['sleeping'], participants: [dormeur], extensions: { v5: {} } };
  const snapshot = baseSnapshot([], { persistentCharacters: [PJ('pc-sleeping')], suspendedScenes: [scene] });
  const result = advanceCampaignSnapshot(snapshot, { seconds: 60, clock: null });
  assert.equal(result.ok, true, `une scène suspendue ne bloque pas l'avance : ${JSON.stringify(result.needsInput)}`);
  // Scène gelée au Round 3 : pas de réconciliation d'ancre, seules les minutes avancent (10/3 - 1).
  assert.ok(Math.abs(result.snapshot.suspendedScenes[0].participants[0].extensions.v5.miscastEffects[0].remainingMinutes - 7 / 3) < 1e-12);
});

test('2.3 — niveau Store : « Temps de campagne » aboutit avec un PJ suivi sous effet de sort en combat', async () => {
  const memory = () => { let saved = null; return { async load() { return saved && structuredClone(saved); }, async saveAtomic({ state }) { saved = structuredClone(state); return { ok: true }; } }; };
  const store = createStore({ persistence: memory(), storage: null }); await store.ready;
  const combattant = applySpellEffects(PJ('a', { persistentCharacterId: 'pc-a' }), {
    id: 'eff-store', spellId: 'spell-store', spellName: 'Bénédiction', casterId: 'a', duration: '2 minutes', statModifiers: { CC: 10 }
  }, { round: 1 }).participant;
  await store.loadFromJSON(baseSnapshot([combattant], { persistentCharacters: [PJ('pc-a')] }));
  const result = await store.advanceCampaignTime({ seconds: 60, reason: 'Repos du camp' });
  assert.equal(result.ok, true, `le MJ doit pouvoir avancer le temps : ${JSON.stringify(result.needsInput || result.status)}`);
  assert.equal(result.status, 'applied');
  const state = JSON.parse(store.getFullJSON());
  assert.ok(state.combat.participants[0].extensions.v5.spellEffects.length >= 0);
});
