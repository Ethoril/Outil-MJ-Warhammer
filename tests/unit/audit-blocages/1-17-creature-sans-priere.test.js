import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';
import { createCombatEngine } from '../../../js/core/combat.js';
import { BATTLE } from '../../helpers/divin-b5-fixture.mjs';

// Audit 1.17 : une créature du bestiaire portant Béni/Miracles prie à Sociabilité+10 (V5 pp.356/359, `creaturePrayerBase`)
// même sans compétence Prière résolue sur sa fiche. Le pipeline du Courroux (récupération, rejet 146-150/151+, malus de
// compétence 26-30/56-60) doit réutiliser cette base au lieu d'exiger une compétence Prière résolue.
// Décision MJ 11/12/2026 : un PNJ autorisé par une dérogation DIV-02 active, sans trait Béni/Miracles ni compétence Prière
// résolue, prie à la même base Sociabilité+10 (même calcul `creaturePrayerBase`, règle non dupliquée).

const clone = v => structuredClone(v);
const snap = store => { const v = JSON.parse(store.getFullJSON()); delete v.exportedAt; return v; };

// Créature « Béni (Myrmidia) » sans aucune compétence résolue (ni Prière).
const creature = sin => ({ id: 'beast', name: 'Bête', kind: 'PNJ', camp: 'pj', zone: 'active', initiative: 60, hp: 30, maxHp: 30,
  caracs: { CC: 50, CT: 40, F: 40, E: 40, I: 30, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40, M: 4 },
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], skills: [], traits: [{ name: 'Béni (Myrmidia)' }], talents: [],
  extensions: { v5: { divine: { sin }, fate: 1 } } });
// PNJ ordinaire : dérogation DIV-02 accordée, mais ni trait Béni/Miracles ni compétence Prière.
const pnj = sin => ({ ...creature(sin), id: 'pnj', name: 'PNJ', traits: [], talents: [] });
const ally = { id: 'ally', name: 'Ally', kind: 'PJ', camp: 'pj', zone: 'active', initiative: 20, hp: 20, maxHp: 20,
  caracs: { CC: 40, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 50, FM: 50, Soc: 40, M: 4 },
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], skills: [], traits: [], talents: [], extensions: { v5: { divine: { sin: 0 } } } };

async function fixtureDivin(acteur, sin) {
  let saved = null;
  const store = createStore({ persistence: { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } }, storage: null });
  await store.ready;
  const snapshot = { schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: acteur.id, orderMode: 'manual', order: [acteur.id, 'ally'], participants: [acteur, ally] },
    log: [], diceLines: [], extensions: { v5: { combatId: 'c17', turnIndex: 1 } } };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  const grant = await store.grantDivineAccess(acteur.id, BATTLE, { scope: 'durable', reason: 'dérogation DIV-02 de test', baseRevision: store.getLocalRevision() });
  assert.ok(grant.ok !== false, grant.error || 'dérogation refusée');
  return store;
}

let n = 0;
const inputPriere = (wrathRoll, extra = {}) => ({ actorId: 'beast', targetIds: ['ally'], roll: 99, wrathRoll, canSpeak: true,
  executionId: 'c17:' + (n++) + ':' + wrathRoll, facts: { targets: { ally: { withinRange: true, ally: true } } },
  wrathDurationRoll: 2, wrathRoundPolicy: 'current', wrathActionDecision: 'count-trigger', ...extra });

/** Impose wrath:76-80 (Prière forcée) sur l'acteur, puis passe au Tour suivant de l'acteur (Action libre). */
async function storeAvecCourouxForce(sin, wrathRoll, acteur) {
  const qui = acteur || creature(sin);
  const store = await fixtureDivin(qui, sin);
  const p = store.previewDivineExecution(BATTLE, inputPriere(wrathRoll, { actorId: qui.id }));
  assert.equal(p.ready, true, `prière de ${qui.id}: ${p.error} ${JSON.stringify(p.needsInput)}`);
  const r = await store.applyDivineExecution(BATTLE, { preview: p });
  assert.ok(r.ok !== false, r.error || 'application refusée');
  const engine = createCombatEngine(store);
  await engine.nextTurn(); await engine.nextTurn();
  const state = snap(store);
  assert.ok(state.combat.participants[0].extensions.v5.divineEffects.some(l => l.mode === 'forced'));
  return store;
}

describe('1.17 — créature Béni/Miracles sans compétence Prière résolue', () => {
  test('la créature prie à Sociabilité+10 et peut subir le Courroux wrath:76-80', async () => {
    const store = await fixtureDivin(creature(1), 1);
    const p = store.previewDivineExecution(BATTLE, inputPriere(66)); // 66 + 10 = 76 -> Prière forcée
    assert.equal(p.ready, true, `la créature Béni doit pouvoir prier (Soc+10) : ${p.error}`);
    assert.equal(p.preview?.skillScore, 50, 'score de Prière = Sociabilité 40 + 10 (base de créature)');
    assert.ok(p.preview?.prayer, 'un Test de Prière est calculé');
  });

  test('récupération du Courroux (Prière forcée) calculable avec la base de créature Soc+10', async () => {
    const store = await storeAvecCourouxForce(1, 66);
    const rec = store.previewDivineWrathRecovery({ actorId: 'beast', forcedPrayer: true, roll: 51, canSpeak: true, executionId: 'rec-1' });
    assert.equal(rec.ready, true, `récupération bloquée: ${rec.error} ${JSON.stringify(rec.needsInput)}`);
    assert.ok(rec.test, 'le Test de récupération est calculé sur la base de créature');
  });

  test('Courroux wrath:146-150 (rejet définitif) applicable à la créature sans compétence Prière', async () => {
    const store = await storeAvecCourouxForce(6, 16); // 16 + 60 = 76 forcé ; sin 5 restantes
    const rec = store.previewDivineWrathRecovery({ actorId: 'beast', forcedPrayer: true, roll: 100, canSpeak: true, executionId: 'rec-146',
      wrathRoll: 100, wrathRejectionConfirmed: true, wrathPrayAdvances: 0 }); // 100 + 50 = 150 -> wrath:146-150
    assert.equal(rec.wrath?.resultId, 'wrath:146-150');
    assert.equal(rec.ready, true, `rejet définitif bloqué: ${rec.error} ${JSON.stringify(rec.needsInput)}`);
    assert.equal(rec.receipt?.wrathDetails?.rejection?.kind, 'permanent', 'l’aperçu de rejet définitif est produit');
    assert.equal(rec.receipt?.wrathDetails?.rejection?.prayLoss?.skillId, 'creature-prayer-base');
  });

  test('Courroux wrath:26-30 (malus de compétence) : la Prière de la créature est sanctionnable', async () => {
    const store = await storeAvecCourouxForce(2, 56); // 56 + 20 = 76 forcé ; sin 1 restante
    const rec = store.previewDivineWrathRecovery({ actorId: 'beast', forcedPrayer: true, roll: 100, canSpeak: true, executionId: 'rec-26',
      wrathRoll: 20, wrathSkillIds: ['skill-50_72_69_e8_72_65-base'], wrathDurationRoll: 3 }); // 20 + 10 = 30 -> wrath:26-30
    assert.equal(rec.wrath?.resultId, 'wrath:26-30');
    assert.equal(rec.ready, true, `malus de compétence bloqué: ${rec.error} ${JSON.stringify(rec.needsInput)}`);
    assert.deepEqual(rec.wrathSkillPreview?.skills?.map(s => s.name), ['Prière']);
  });

  test('Courroux wrath:151+ puis décision MJ du rejet définitif (decideStoreDivineJudgmentRejection)', async () => {
    const store = await storeAvecCourouxForce(7, 6); // 6 + 70 = 76 forcé ; sin 6 restantes
    const rec = store.previewDivineWrathRecovery({ actorId: 'beast', forcedPrayer: true, roll: 100, canSpeak: true, executionId: 'rec-151', wrathRoll: 100 }); // 160 -> 151+
    assert.equal(rec.ready, true, `aperçu 151+ bloqué: ${rec.error}`);
    const r = await store.applyDivineWrathRecovery({ preview: rec });
    assert.ok(r.ok !== false, r.error || 'application 151+ refusée');
    const judgments = snap(store).combat.participants[0].extensions.v5.divineJudgments || [];
    assert.equal(judgments.length, 1, 'un jugement dernier est enregistré');
    const retour = await store.returnDivineJudgment('beast', judgments[0].id, { reason: 'retour test', returnPoint: 'clairière', baseRevision: store.getLocalRevision() });
    assert.ok(retour.ok !== false, `retour du jugement refusé: ${retour.error || ''}`);
    const decision = await store.decideDivineJudgmentRejection('beast', judgments[0].id, { confirm: true, reason: 'test', wrathRejectionConfirmed: true, wrathPrayAdvances: 0, baseRevision: store.getLocalRevision() });
    assert.ok(decision.ok !== false, `décision du rejet bloquée: ${decision.error || ''}`);
    assert.equal(decision.status, 'rejected');
  });
});

describe('1.17 — PNJ avec dérogation DIV-02 mais sans trait Béni/Miracles ni compétence Prière (décision MJ 11/12/2026 : base Sociabilité+10)', () => {
  test('le PNJ autorisé par DIV-02 prie à Sociabilité+10, comme une créature Béni/Miracles', async () => {
    const store = await fixtureDivin(pnj(1), 1);
    const p = store.previewDivineExecution(BATTLE, { ...inputPriere(66), actorId: 'pnj' }); // 66 + 10 = 76 -> Prière forcée
    assert.equal(p.ready, true, `la prière du PNJ sous dérogation DIV-02 doit être calculable (Soc+10) : ${p.error} ${JSON.stringify(p.needsInput)}`);
    assert.equal(p.preview?.skillScore, 50, 'score de Prière = Sociabilité 40 + 10 (base de la dérogation DIV-02)');
    assert.ok(p.preview?.prayer, 'un Test de Prière est calculé');
  });

  test('récupération du Courroux (Prière forcée) calculable à Sociabilité+10 pour le PNJ sous dérogation', async () => {
    const store = await storeAvecCourouxForce(1, 66, pnj(1));
    const rec = store.previewDivineWrathRecovery({ actorId: 'pnj', forcedPrayer: true, roll: 51, canSpeak: true, executionId: 'rec-pnj-1' });
    assert.equal(rec.ready, true, `récupération bloquée: ${rec.error} ${JSON.stringify(rec.needsInput)}`);
    assert.ok(rec.test, 'le Test de récupération est calculé sur la base Soc+10 de la dérogation');
  });

  test('Courroux wrath:26-30 (malus de compétence) : la Prière du PNJ sous dérogation est sanctionnable', async () => {
    const store = await storeAvecCourouxForce(2, 56, pnj(2)); // 56 + 20 = 76 forcé ; sin 1 restante
    const rec = store.previewDivineWrathRecovery({ actorId: 'pnj', forcedPrayer: true, roll: 100, canSpeak: true, executionId: 'rec-pnj-26',
      wrathRoll: 20, wrathSkillIds: ['skill-50_72_69_e8_72_65-base'], wrathDurationRoll: 3 }); // 20 + 10 = 30 -> wrath:26-30
    assert.equal(rec.wrath?.resultId, 'wrath:26-30');
    assert.equal(rec.ready, true, `malus de compétence bloqué: ${rec.error} ${JSON.stringify(rec.needsInput)}`);
    assert.deepEqual(rec.wrathSkillPreview?.skills?.map(s => s.name), ['Prière']);
  });

  test('Courroux wrath:146-150 (rejet définitif) applicable au PNJ sous dérogation sans compétence Prière', async () => {
    const store = await storeAvecCourouxForce(6, 16, pnj(6)); // 16 + 60 = 76 forcé ; sin 5 restantes
    const rec = store.previewDivineWrathRecovery({ actorId: 'pnj', forcedPrayer: true, roll: 100, canSpeak: true, executionId: 'rec-pnj-146',
      wrathRoll: 100, wrathRejectionConfirmed: true, wrathPrayAdvances: 0 }); // 100 + 50 = 150 -> wrath:146-150
    assert.equal(rec.wrath?.resultId, 'wrath:146-150');
    assert.equal(rec.ready, true, `rejet définitif bloqué: ${rec.error} ${JSON.stringify(rec.needsInput)}`);
    assert.equal(rec.receipt?.wrathDetails?.rejection?.kind, 'permanent', 'l’aperçu de rejet définitif est produit');
    assert.equal(rec.receipt?.wrathDetails?.rejection?.prayLoss?.skillId, 'creature-prayer-base');
  });
});

test('1.17 — le panneau propose de sanctionner Prière même si le Béni possède Calme', async () => {
  const { createDivinePanel } = await import('../../../js/ui/v5-divine-panel.js');
  const { installDom, collect } = await import('./dom-shim.js');
  const restore = installDom();
  try {
    const actor = creature(2);
    actor.skills = [{ id: 'cool', name: 'Calme', status: 'resolved', total: 40, carac: 'FM' }];
    const store = await fixtureDivin(actor, 2);
    const Store = { ...store, previewDivineExecution: () => ({
      ready: false, preview: { wrath: { triggered: true } }, wrathSkillPreview: { multiple: false }
    }) };
    const presenter = createDivinePanel({ Store, refresh() {} });
    const participants = store.listParticipants();
    const priest = participants.find(row => row.id === actor.id);
    presenter.show();
    const render = () => presenter.render(priest, participants);
    collect(render(), el => el.dataset?.divineAction === 'calculate')[0].click();
    const choices = collect(render(), el => /^Sanctionner /.test(el.getAttribute?.('aria-label') || ''));
    assert.deepEqual([...new Set(choices.map(el => el.getAttribute('aria-label')))], ['Sanctionner Calme', 'Sanctionner Prière']);
  } finally { restore(); }
});
