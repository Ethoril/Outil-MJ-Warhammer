// Prières qui survivent à la rencontre (heures, séance) et zone d'un prêtre retiré du combat, par le Store réel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';
import { getAllDivineContracts } from '../../../js/core/v5-divine-store.js';
import { setDivineZoneMembersOnState } from '../../../js/core/v5-divine-effects-zones.js';
import { launchEncounter } from '../../../js/core/encounters.js';
import { previewCasting } from '../../../js/core/v5-magic-casting.js';

const clone = value => structuredClone(value);
const memory = () => { let saved = null; return { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } }; };
const person = (id, extra = {}) => ({ id, name: id, kind: 'PJ', camp: 'pj', zone: 'active', initiative: 60, hp: 12, maxHp: 20,
  caracs: { CC: 40, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 60, M: 4 },
  skills: [], talents: [], equipment: [], traits: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });
const priest = (cult, extra = {}) => person('priest', {
  skills: [{ id: 'skill-pray', name: 'Prière', status: 'resolved', carac: 'Soc', total: 60 }],
  talents: [{ id: 'talent-bless', status: 'resolved', rank: 1, specialization: cult }, { id: 'talent-invoke', status: 'resolved', rank: 1, specialization: cult }],
  prayers: getAllDivineContracts().filter(row => row.type === 'miracle').map(row => ({ name: row.catalogueName, status: 'resolved' })),
  extensions: { v5: { divine: { sin: 0 }, corruptionPoints: 0 } }, ...extra });
async function open(participants, persistentCharacters = []) {
  const store = createStore({ persistence: memory(), storage: null });
  await store.ready;
  const snapshot = { schemaVersion: 3, reserve: [], persistentCharacters,
    combat: { round: 1, currentActorId: participants[0].id, order: participants.map(row => row.id), participants },
    log: [], diceLines: [], extensions: { v5: { turnIndex: 1, combatId: 'prieres-apres' } } };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  return store;
}
async function cast(store, id, input) {
  const preview = store.previewDivineExecution(id, { actorId: 'priest', targetIds: [], roll: 45, canSpeak: true, ...input });
  assert.equal(preview.ready, true, String(preview.error) + JSON.stringify(preview.needsInput));
  const done = await store.applyDivineExecution(id, { preview });
  assert.equal(done.ready, true, done.error);
}
const full = store => JSON.parse(store.getFullJSON());

// Livre de base p.223, Stay Morr's Hand : « Duration: Fellowship Bonus hours » ; « For the duration of the Miracle, the target gains the
// Unconscious Condition ». Prêtre Sociabilité 60 : 6 heures. Après la fin de rencontre, la fiche du PJ garde l'Inconscient verrouillé
// par la prière, mais pas la couche qui porte son échéance (aftermath-subjects.js:245-251) : l'État ne tombe plus jamais.
test('Main de Morr sur un PJ suivi : après la fin de rencontre et 7 heures, l’Inconscient de la prière a disparu', async () => {
  const ally = person('ally', { hp: 0, persistentCharacterId: 'pc-ally' });
  const store = await open([priest('Morr'), ally], [{ id: 'pc-ally', name: 'Allié', kind: 'PJ', hp: 0, maxHp: 20, states: [] }]);
  await cast(store, 'divine:miracle:morr:stay-morr-s-hand', { targetIds: ['ally'],
    facts: { targets: { ally: { withinRange: true, withinTouch: true, zeroWounds: true, consenting: true } } } });
  assert.ok(store.listParticipants().find(row => row.id === 'ally').states.some(state => state.divineEffectId));
  await store.endEncounter();
  await store.advanceCampaignTime({ seconds: 7 * 3600, reason: 'sept heures' });
  const sheet = store.listPersistentCharacters().find(row => row.id === 'pc-ally');
  assert.deepEqual(sheet.states.filter(state => state.divineEffectId || state.divineLock).map(state => state.key), [],
    'la prière de 6 heures est finie : plus d’État verrouillé par elle sur la fiche');
});

// Livre de base p.224, Cheat the Odds : « Gain +1 Fortune Point, which lasts until the end of the session. » La fin d'une rencontre
// n'est pas la fin de la séance ; la Chance temporaire (couche du prêtre) est perdue avec la couche.
test('Que la chance persiste : la Chance gagnée reste après la fin de rencontre (jusqu’à la fin de séance)', async () => {
  const store = await open([priest('Ranald', { persistentCharacterId: 'pc-priest' }), person('foe', { camp: 'ennemi', kind: 'PNJ' })],
    [{ id: 'pc-priest', name: 'Prêtre', kind: 'PJ', hp: 12, maxHp: 20, states: [] }]);
  await store.setFortune('priest', 2);
  await cast(store, 'divine:miracle:ranald:cheat-the-odds', {});
  const during = store.getFortune('priest');
  assert.ok(during.temporary >= 1);
  await store.endEncounter();
  const after = store.getFortune('pc-priest');
  assert.equal(after.temporary, during.temporary, 'la Chance temporaire dure jusqu’à la fin de la séance');
  assert.equal(after.balance, during.balance);
});

// Archives of the Empire 3 p.55, Still the Winds : la zone est centrée sur le prêtre. Si le MJ retire le prêtre du combat, la zone
// (couche du prêtre) disparaît, mais le mage reste marqué « stilledMagic » et sa couche de sort reste suspendue jusqu'au Tour suivant
// (store.js removeParticipantsFromDraft ne resynchronise pas) ; l'état survit au rechargement.
test('Apaisez les vents : retirer le prêtre rend tout de suite sa magie au mage de la zone', async () => {
  const STILL = getAllDivineContracts().find(row => row.type === 'miracle' && row.canonicalName === 'Still the Winds').id;
  const base = { CC: 40, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 60, FM: 50, Soc: 40, M: 4 };
  const mage = person('mage', { initiative: 30, caracs: { ...base, CC: 50 },
    skills: [{ name: 'Langue (Magick)', total: 60 }, { name: 'Focalisation', total: 60 }],
    talents: [{ id: 'talent-arcane-magic', status: 'resolved', rank: 1, specialization: 'Feu' }],
    extensions: { v5: { divine: { sin: 0 }, hasMomentum: true, baseCaracs: base,
      spellEffects: [{ id: 'spell-force', spellId: 'spell-test', name: 'Force du test', statModifiers: { CC: 10 }, expiresAtRound: 9 }] } } });
  const store = await open([priest('Solkan', { caracs: { ...person('x').caracs, Soc: 20 } }), mage]);
  await cast(store, STILL, { choices: { range: 0, targets: 0, duration: 0, effect: 0 }, expiry: { phase: 'endOfRound', round: 2 } });
  const zone = full(store).combat.participants.find(row => row.id === 'priest').extensions.v5.divineEffects.find(layer => layer.type === 'divine-zone');
  await store.executeCommand('v5-divine-zone-members', draft => setDivineZoneMembersOnState(draft, 'priest', zone.id, ['mage']).state);
  assert.equal(full(store).combat.participants.find(row => row.id === 'mage').caracs.CC, 40);
  await store.removeParticipant('priest');
  const after = full(store).combat.participants.find(row => row.id === 'mage');
  assert.equal(after.extensions.v5.stilledMagic, undefined, 'plus de zone, plus de marque');
  assert.equal(after.caracs.CC, 50, 'la couche de sort n’est plus suspendue');
  assert.doesNotMatch(String(previewCasting(after, { name: 'Dard', cn: 0, isPetty: true, type: 'petty' }, { roll: 20 }).error || ''), /Apaisez les vents/);
});

// La couche de séance suit le personnage dans la rencontre suivante, sans se compter deux fois, et tombe à la nouvelle séance (p. 224).
test('Que la chance persiste : la Chance de la séance revient dans la rencontre suivante, une seule fois, puis tombe à la nouvelle séance', async () => {
  const ranald = priest('Ranald', { persistentCharacterId: 'pc-priest' });
  const store = await open([ranald, person('foe', { camp: 'ennemi', kind: 'PNJ' })], [{ id: 'pc-priest', name: 'Prêtre', kind: 'PJ', hp: 12, maxHp: 20, states: [] }]);
  const { id: _id, zone: _zone, persistentCharacterId: _link, ...profile } = ranald;
  await store.setFortune('priest', 2);
  await cast(store, 'divine:miracle:ranald:cheat-the-odds', {});
  const during = store.getFortune('priest');
  await store.endEncounter();
  await store.executeCommand('profil', draft => ({ ...draft, reserve: [...draft.reserve, { ...profile, id: 'prof-priest', kind: 'PJ' }] }));
  await store.launchEncounter({ id: 'enc-2', title: 'Suite', entries: [{ id: 'e1', profileId: 'prof-priest', quantity: 1, camp: 'pj', zone: 'active', persistentCharacterId: 'pc-priest' }] });
  const again = store.listParticipants().find(row => row.persistentCharacterId === 'pc-priest');
  assert.equal(store.getFortune(again.id).temporary, during.temporary);
  assert.equal(store.getFortune('pc-priest').temporary, during.temporary, 'pas de double compte');
  await store.consumeTemporaryFortune(again.id, 1);
  assert.equal(store.getFortune('pc-priest').temporary, during.temporary - 1);
  await store.endEncounter();
  assert.equal(store.getFortune('pc-priest').temporary, during.temporary - 1, 'le point dépensé ne revient pas');
  await store.startTalentSession({ baseRevision: full(store).localRevision });
  assert.equal(store.getFortune('pc-priest').temporary, 0, 'nouvelle séance');
});

test('Lancement d’une rencontre : une couche durable présente sur le profil et sur le personnage suivi ne revient qu’une fois', () => {
  const layer = { id: 'couche', type: 'temporary-fortune', targetId: 'pc', casterId: 'pc', duration: { unit: 'session' }, remainingTempFortune: 1 };
  const profile = { ...person('profil'), extensions: { v5: { divineEffects: [layer] } } };
  const character = { id: 'pc', name: 'Prêtre', kind: 'PJ', profileId: 'profil', hp: 12, maxHp: 20, states: [], extensions: { v5: { divineEffects: [layer] } } };
  const { participants } = launchEncounter({ id: 'r', title: 'r', entries: [{ id: 'e', profileId: 'profil', quantity: 1, persistentCharacterId: 'pc' }] }, { profiles: [profile], persistentCharacters: [character] });
  assert.equal(participants[0].extensions.v5.divineEffects.length, 1);
});
