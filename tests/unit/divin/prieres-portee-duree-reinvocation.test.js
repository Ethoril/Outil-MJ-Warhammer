// Prières : portée des bénédictions au Contact, réinvocation à 0 Chance, zone en Sociabilité, durée spéciale (livre de base V5 p. 220-225).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';
import { getAllDivineContracts, getDivineContract } from '../../../js/core/v5-divine-store.js';
import { buildDivineForm, buildExpiry, emptyDivineForm, toEngineInput } from '../../../js/ui/v5-divine-form-model.js';

const clone = value => structuredClone(value);
const person = (id, extra = {}) => ({ id, name: id, kind: 'PJ', camp: 'pj', zone: 'active', initiative: 60, hp: 12, maxHp: 20,
  caracs: { CC: 40, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 60, M: 4 },
  skills: [], talents: [], equipment: [], traits: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });
const priest = cult => person('priest', {
  skills: [{ id: 'skill-pray', name: 'Prière', status: 'resolved', carac: 'Soc', total: 60 }],
  talents: [{ id: 'talent-bless', status: 'resolved', rank: 1, specialization: cult }, { id: 'talent-invoke', status: 'resolved', rank: 1, specialization: cult }],
  prayers: getAllDivineContracts().filter(row => row.type === 'miracle').map(row => ({ name: row.catalogueName, status: 'resolved' })),
  extensions: { v5: { divine: { sin: 0 } } } });
async function fixture(participants) {
  let saved = null;
  const store = createStore({ persistence: { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } }, storage: null });
  await store.ready;
  const snapshot = { schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: participants[0].id, order: participants.map(row => row.id), participants },
    log: [], diceLines: [], extensions: { v5: { turnIndex: 1, combatId: 'prieres-portee' } } };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  return store;
}
const live = (store, id) => store.listParticipants().find(row => row.id === id);
const why = result => `${result.error || ''} ${JSON.stringify(result.needsInput || [])}`;

// Livre de base V5, p. 220 : « For every +2 SL you score in a Pray Test when attempting a Blessing, you may choose […] Range: +6 yards »,
// et l'exemple : « if you rolled +4 SL on a Blessing of Healing, you could heal […] two targets up to 6 yards away, or one target up to 12 yards away ».
test('Bénédiction de Guérison : la portée Contact s’étend de +6 m par palier de +2 DR (exemple du livre)', async () => {
  const id = 'divine:blessing:shallya:healing';
  const store = await fixture([priest('Shallya'), person('ally', { hp: 5 })]);
  // Jet 15 contre 60 : 5 DR, deux paliers ; l'allié est à 10 m, hors contact.
  const contract = getDivineContract(id);
  assert.ok(buildDivineForm(contract, { actor: live(store, 'priest'), targets: [live(store, 'ally')], form: emptyDivineForm() }).extensions.some(row => row.key === 'range'), 'le formulaire propose l’extension de portée');
  const preview = store.previewDivineExecution(id, { actorId: 'priest', targetIds: ['ally'], roll: 15, canSpeak: true, choices: { range: 2 },
    facts: { targets: { ally: { withinRange: true, withinTouch: false, ally: true } } } });
  assert.equal(preview.ready, true, why(preview));
  assert.equal(preview.preview.resolvedParams.range.value, 12, 'Contact + 2 × 6 m = 12 m');
  await store.applyDivineExecution(id, { preview });
  assert.equal(live(store, 'ally').hp, 6, '+1 Blessure soignée à 10 m');
});

// Livre de base V5, p. 224, Cheat the Odds : « You may not invoke this Miracle again until you reach 0 Fortune points. »
test('Que la chance persiste : réinvocation permise dès que la Chance est retombée à 0, sans attendre la fin de session', async () => {
  const id = 'divine:miracle:ranald:cheat-the-odds';
  const store = await fixture([priest('Ranald'), person('foe', { camp: 'ennemi', kind: 'PNJ' })]);
  await store.setFortune('priest', 0);
  const input = executionId => ({ actorId: 'priest', targetIds: [], roll: 45, canSpeak: true, executionId });
  const first = store.previewDivineExecution(id, input('cheat-1'));
  assert.equal(first.ready, true, why(first));
  await store.applyDivineExecution(id, { preview: first });
  const gained = store.getFortune('priest').temporary;
  assert.ok(gained >= 1);
  await store.consumeTemporaryFortune('priest', gained);
  assert.equal(store.getFortune('priest').balance, 0, 'toute la Chance est dépensée');
  const again = store.previewDivineExecution(id, input('cheat-2'));
  assert.equal(again.ready, true, `0 point de Chance : la réinvocation est permise. ${why(again)}`);
});

// Livre de base V5, p. 225, Rhya's Children : « Target: AoE (Fellowship yards) » (Sociabilité entière, pas son Bonus).
test('Enfants de Rhya : zone de Sociabilité mètres (60 m pour Soc 60), pas de Bonus de Sociabilité', async () => {
  const id = 'divine:miracle:rhya:rhya-s-children';
  const store = await fixture([priest('Rhya'), person('ally')]);
  const preview = store.previewDivineExecution(id, { actorId: 'priest', targetIds: ['priest'], roll: 45, canSpeak: true,
    facts: { targets: { priest: { withinRange: true } } }, expiry: { phase: 'endOfRound', round: 6 } });
  assert.equal(preview.ready, true, why(preview));
  assert.equal(preview.preview.resolvedParams.targets.value, 60);
});

// Durée « Special » (Livre de base V5, p. 225, Rhya's Shelter : « Duration: Special […] lasts as long as you remain camped there »).
// Le formulaire dit de laisser vide la durée en Rounds « si aucune échéance n’est à suivre » ; la prière doit alors rester applicable.
test('Abri de Rhya (durée spéciale) : champ de Rounds laissé vide comme le dit le formulaire, la prière reste applicable', async () => {
  const id = 'divine:miracle:rhya:rhya-s-shelter';
  const store = await fixture([priest('Rhya'), person('ally')]);
  const contract = getDivineContract(id), actor = live(store, 'priest');
  const form = emptyDivineForm();
  const model = buildDivineForm(contract, { actor, targets: [actor], form });
  const field = model.effectFields.find(row => row.id === 'expiryRounds');
  assert.ok(field, 'le formulaire propose la durée en Rounds');
  assert.match(field.help, /laisser vide si aucune échéance/);
  const expiry = buildExpiry({ contract, actor, choices: {}, round: 1, phase: 'endOfRound', manualRounds: form.expiryRounds });
  const preview = store.previewDivineExecution(id, { actorId: 'priest', targetIds: ['priest'], roll: 45, canSpeak: true,
    ...(expiry ? { expiry } : {}), ...toEngineInput(form, { targetIds: ['priest'], contract, actor }) });
  assert.equal(preview.ready, true, why(preview));
});

test('Abri de Rhya sans échéance : la prière reste active et le MJ la termine à la main', async () => {
  const id = 'divine:miracle:rhya:rhya-s-shelter';
  const store = await fixture([priest('Rhya')]);
  const preview = store.previewDivineExecution(id, { actorId: 'priest', targetIds: ['priest'], roll: 45, canSpeak: true, executionId: 'abri-1' });
  assert.equal(preview.ready, true, why(preview));
  await store.applyDivineExecution(id, { preview });
  const layers = () => (live(store, 'priest').extensions.v5.divineEffects || []).filter(row => row.executionId === 'abri-1');
  assert.equal(layers().length, 1);
  assert.equal(layers()[0].expiry, null);
  await store.endDivinePrayer('abri-1', { reason: 'le camp est levé' });
  assert.equal(layers().length, 0);
});
