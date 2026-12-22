// Lot C, par le vrai Store.
// Règle 6 : Scission (Enemy in Shadows Companion p. 84) : « If the creature suffers a Critical Wound, or loses all its Wounds, it splits in half
// and is replaced by two Blue Horrors, both of which are unwounded. »
// Règle 7 : effets à la mort. Empire in Ruins Companion p. 63 (« Anyone within 3 yards ») et p. 64 (« 3d10 zombies spring forth ») ;
// Middenheim p. 115 (« reconstitutes in D10 days ») ; Rough Nights & Hard Days p. 65 (« `dies' from the Unstable Trait »).
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../../../js/core/store.js';
import { buildParticipantFromBestiary } from '../../../js/core/bestiary-profiles.js';
import { dueDeathEffects } from '../../../js/core/creature-states.js';
import { collectDecisions } from '../../../js/ui/combat-decisions.js';

const profiles = book => JSON.parse(readFileSync(new URL(`../../../js/data/bestiary/${book}.json`, import.meta.url), 'utf8')).profiles;
const loadBook = async book => profiles(book);
const creature = (book, profileId, id, { v5 = {}, ...extra } = {}) => {
  const built = buildParticipantFromBestiary(profileId, { library: profiles(book), camp: 'ennemi', zone: 'active', idFactory: () => id });
  return { ...built, states: [], ...extra, extensions: { v5: { ...built.extensions.v5, ...v5 } } };
};
const caracs = { CC: 50, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40, M: 4 };
const being = (id, camp, extra = {}) => ({ id, name: id, kind: 'PNJ', camp, zone: 'active', initiative: 40, hp: 20, maxHp: 20, caracs,
  skills: [], talents: [], equipment: [], traits: [], states: [], armor: { head: 1, body: 1, arms: 1, legs: 1 }, extensions: { v5: {} }, ...extra });
const DEAD = { dead: true, deathCause: 'blood' };

async function open(participants, { current = participants[0].id, v5 = {}, combat = {} } = {}, persistence = undefined) {
  const store = createStore({ storage: null, ...(persistence ? { persistence } : {}) });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { turnIndex: 1, combatId: 'lot-c', ...v5 } },
    combat: { round: 1, currentActorId: current, order: participants.map(row => row.id), participants, ...combat } });
  return store;
}
const all = store => store.listParticipants();
const who = (store, id) => all(store).find(row => row.id === id);
const named = (store, pattern) => all(store).filter(row => pattern.test(row.name));
const due = (store, id) => dueDeathEffects(who(store, id)).map(row => row.key);
const lastLog = store => store.getLog()[0]?.text || '';
const decisions = store => collectDecisions({ participants: all(store), combat: { round: 1 }, resolution: null }, store).filter(row => row.kind === 'effet-mort');

describe('règle 6 : scission de l’Horreur rose (Enemy in Shadows Companion p. 84)', () => {
  const pink = (extra = {}) => creature('L23', 'E0-P-789', 'pink', extra);
  const wound = { criticalWounds: [{ id: 'crit-1', table: 'BODY' }] };

  test('proposée à zéro Blessure ou au premier Critique, jamais avant', async () => {
    for (const [extra, expected] of [[{}, []], [{ hp: 1 }, []], [{ hp: 0 }, ['split']], [{ v5: wound }, ['split']]]) {
      const store = await open([pink(extra), being('otto', 'pj')]);
      assert.deepEqual(due(store, 'pink'), expected);
      assert.equal(decisions(store).length, expected.length);
      if (!expected.length) {
        const revision = store.getLocalRevision();
        assert.equal((await store.applySplit('pink', { loadBook })).ok, false);
        assert.equal(store.getLocalRevision(), revision, 'rien d’écrit');
      }
    }
  });

  test('un Critique appliqué par une vraie attaque déclenche la proposition', async () => {
    const store = await open([being('otto', 'pj', { actions: [{ id: 'blade', type: 'attack', attr: 'CC', base: 70, damage: 3 }] }), pink({ hp: 60, maxHp: 60 })]);
    const preview = store.previewResolution({ resolutionId: 'lot-c-crit', actorId: 'otto', targetId: 'pink', roll: 11, action: { type: 'attack', base: 70, attr: 'CC', damage: 3 },
      defense: { base: 10, roll: 98, v5: { kind: 'melee', context: { defenderFumbleRoll: 1 } } }, v5: { kind: 'melee', context: { magicWardRoll: 1 } }, criticalRolls: { location: 45, effect: 17 } });
    const result = await store.applyResolution(preview);
    assert.equal(result.status, 'applied', JSON.stringify(preview.unresolved));
    assert.ok(who(store, 'pink').hp > 0, 'encore des Blessures');
    assert.deepEqual(due(store, 'pink'), ['split']);
  });

  test('remplacée par deux Horreurs bleues intactes du bestiaire, même camp, dans l’ordre ; une annulation ; une seule scission', async () => {
    const store = await open([being('otto', 'pj', { initiative: 60 }), pink({ hp: 0, camp: 'allie' }), being('lise', 'pj', { initiative: 10 })]);
    const result = await store.applySplit('pink', { loadBook });
    assert.equal(result.ok, true, JSON.stringify(result));
    const blues = named(store, /^Horreur bleue/);
    assert.deepEqual(blues.map(row => row.name), ['Horreur bleue 1', 'Horreur bleue 2']);
    assert.equal(who(store, 'pink'), undefined);
    const printed = profiles('L23').find(row => row.id === 'E0-P-790');
    for (const blue of blues) {
      assert.equal(blue.extensions.v5.bestiary.id, 'E0-P-790');
      assert.equal(blue.hp, printed.wounds);
      assert.equal(blue.maxHp, printed.wounds);
      assert.equal(blue.camp, 'allie');
      assert.equal(blue.zone, 'active');
    }
    assert.deepEqual(store.getCombat().order, ['otto', ...blues.map(row => row.id), 'lise'], 'à leur rang d’Initiative');
    assert.match(lastLog(store), /Scission : .*Horreur rose.*Horreur bleue 1.*Horreur bleue 2/);
    assert.equal((await store.applySplit('pink', { loadBook })).ok, false, 'jamais deux fois');
    assert.equal(named(store, /^Horreur bleue/).length, 2);
    await store.undo();
    assert.equal(named(store, /^Horreur bleue/).length, 0);
    assert.equal(who(store, 'pink').hp, 0);
    assert.deepEqual(store.getCombat().order, ['otto', 'pink', 'lise']);
    await store.redo();
    assert.equal(named(store, /^Horreur bleue/).length, 2);
  });

  test('deux clics simultanés : une seule scission', async () => {
    const store = await open([being('otto', 'pj'), pink({ hp: 0 })]);
    const results = await Promise.all([store.applySplit('pink', { loadBook }), store.applySplit('pink', { loadBook })]);
    assert.deepEqual(results.map(row => row.ok).sort(), [false, true]);
    assert.equal(named(store, /^Horreur bleue/).length, 2);
  });

  test('Initiative déjà tirée : chaque Horreur bleue reçoit la sienne ; l’Horreur dont c’était le Tour rend la main', async () => {
    const init = (row, score) => ({ ...row, extensions: { ...row.extensions, v5: { ...row.extensions.v5, combatInitiative: { die: 5, characteristic: 40, characteristicSource: 'caracs.I', bonus: score - 5, score, initialized: true } } } });
    const people = [init(pink({ hp: 0 }), 12), init(being('otto', 'pj'), 9)];
    const store = await open(people, { v5: { combatInitiativeInitialized: true, combatInitiativeResolution: { order: ['pink', 'otto'] } } });
    assert.equal((await store.applySplit('pink', { loadBook })).ok, true);
    const { order, currentActorId } = store.getCombat();
    assert.equal(order.length, 3);
    assert.equal(currentActorId, 'otto');
    for (const blue of named(store, /^Horreur bleue/)) assert.equal(blue.extensions.v5.combatInitiative.initialized, true);
  });

  test('bestiaire illisible : refus dit, rien d’écrit ; « Écarter » ne propose plus rien, ↶ le propose de nouveau', async () => {
    const store = await open([being('otto', 'pj'), pink({ hp: 0 })]);
    const failed = await store.applySplit('pink', { loadBook: async () => { throw new Error('hors ligne'); } });
    assert.equal(failed.ok, false);
    assert.match(failed.message, /bestiaire/i);
    assert.ok(who(store, 'pink'));
    assert.equal((await store.dismissDeathEffect('pink', 'split')).ok, true);
    assert.deepEqual(due(store, 'pink'), []);
    assert.equal((await store.applySplit('pink', { loadBook })).ok, false);
    await store.undo();
    assert.deepEqual(due(store, 'pink'), ['split']);
  });

  test('la case « À décider » ne demande pas la mort subite d’une Horreur qui se scinde', async () => {
    const store = await open([pink({ hp: 0 }), being('gob', 'ennemi', { hp: 0 })]);
    const rows = collectDecisions({ participants: all(store), combat: { round: 1 }, resolution: null }, store);
    assert.deepEqual(rows.filter(row => /mort-subite/.test(row.kind)).map(row => row.participantId), ['gob']);
  });

  test('scission écartée après un Critique : proposée de nouveau à zéro Blessure', async () => {
    const store = await open([being('otto', 'pj'), pink({ v5: wound, hp: 30, maxHp: 30 })]);
    assert.deepEqual(due(store, 'pink'), ['split'], 'Critique subi (p. 84)');
    assert.equal((await store.dismissDeathEffect('pink', 'split')).ok, true);
    assert.deepEqual(due(store, 'pink'), [], 'écartée pour le Critique');
    await store.updateParticipant('pink', { hp: 0 });
    assert.deepEqual(due(store, 'pink'), ['split'], 'zéro Blessure : le même effet revient (p. 84)');
    assert.equal((await store.applySplit('pink', { loadBook })).ok, true);
    assert.equal(named(store, /^Horreur bleue/).length, 2);
  });

  test('une scission jouée n’est jamais proposée de nouveau ; une ancienne marque sans déclencheur se charge', async () => {
    const played = pink({ hp: 0 });
    const withMark = mark => ({ ...played, extensions: { v5: { ...played.extensions.v5, deathEffects: { split: mark } } } });
    assert.deepEqual(dueDeathEffects(withMark({ status: 'applied', round: 1 })), [], 'jouée : jamais rouverte');
    assert.deepEqual(dueDeathEffects(withMark({ status: 'dismissed', round: 1 })), [], 'ancienne sauvegarde : la marque bloque encore');
    const zeroAfterCritical = { ...pink({ hp: 0 }), extensions: { v5: { ...played.extensions.v5, deathEffects: { split: { status: 'dismissed', trigger: 'critical', round: 1 } } } } };
    assert.deepEqual(dueDeathEffects(zeroAfterCritical).map(row => row.key), ['split'], 'écartée au Critique, revenue à zéro Blessure');
  });

  test('seule Horreur en jeu pendant son Tour : la main passe à la première Horreur bleue', async () => {
    const store = await open([pink({ hp: 0 })], { current: 'pink' });
    assert.equal(store.getCombat().currentActorId, 'pink');
    assert.equal((await store.applySplit('pink', { loadBook })).ok, true);
    const blues = named(store, /^Horreur bleue/);
    assert.equal(blues.length, 2);
    assert.equal(store.getCombat().currentActorId, blues[0].id, 'Tour rendu à la première Horreur bleue');
  });
});

describe('règle 7 : Squig colossal (Empire in Ruins Companion p. 63)', () => {
  const squig = (extra = {}) => creature('L21', 'E0-P-692', 'squig', { v5: DEAD, hp: 0, ...extra });
  const body = { rollLocation: () => 50 };

  test('proposé à la mort seulement', async () => {
    assert.deepEqual(due(await open([squig({ v5: {}, hp: 0 }), being('otto', 'pj')]), 'squig'), []);
    assert.deepEqual(due(await open([squig(), being('otto', 'pj')]), 'squig'), ['E0-T-253']);
  });

  test('présents cochés, engagés ou non : Esquive (+0), puis 2d10 réduits par Endurance et armure ; une annulation', async () => {
    const store = await open([being('otto', 'pj', { skills: [{ id: 'skill-45_73_71_75_69_76_65-base', name: 'Esquive', status: 'resolved', total: 55 }] }), being('lise', 'pj'), being('gob', 'ennemi'), squig()]);
    const presentIds = ['otto', 'lise', 'gob'];
    const first = await store.applyDeathBlast('squig', { presentIds, ...body });
    assert.equal(first.status, 'requires-input');
    assert.deepEqual(first.requests.map(row => [row.participantId, row.kind, row.testTarget.score]), [['otto', 'test', 55], ['lise', 'test', 40], ['gob', 'test', 40]]);
    assert.ok(first.requests.every(row => !row.testTarget.slModifiers.length), 'Difficulté +0');
    const inputs = { otto: { messyDemiseDodge: 55 }, lise: { messyDemiseDodge: 41 }, gob: { messyDemiseDodge: { success: false, sl: 0 } } };
    const second = await store.applyDeathBlast('squig', { presentIds, inputs, ...body });
    assert.equal(second.status, 'requires-input');
    assert.deepEqual(second.requests.map(row => [row.participantId, row.kind]), [['lise', '2d10'], ['gob', '2d10']], 'seulement les Esquives ratées');
    assert.equal(who(store, 'lise').hp, 20, 'rien d’écrit avant la fin');
    inputs.lise.messyDemiseDamage = 14; inputs.gob.messyDemiseDamage = 2;
    const done = await store.applyDeathBlast('squig', { presentIds, inputs, ...body });
    assert.equal(done.ok, true, JSON.stringify(done));
    assert.equal(who(store, 'otto').hp, 20, 'Esquive réussie');
    assert.equal(who(store, 'lise').hp, 10, '14 − BE 3 − PA 1');
    assert.equal(who(store, 'gob').hp, 19, 'minimum 1');
    assert.match(lastLog(store), /otto esquive.*lise.*−10.*gob.*−1/);
    assert.deepEqual(due(store, 'squig'), [], 'déjà joué');
    assert.equal((await store.applyDeathBlast('squig', { presentIds, inputs, ...body })).ok, false);
    await store.undo();
    assert.deepEqual([who(store, 'lise').hp, who(store, 'gob').hp], [20, 20]);
    assert.deepEqual(due(store, 'squig'), ['E0-T-253']);
  });

  test('au-delà de 0 Blessure : Blessure Critique à la localisation touchée, +10 par Blessure en trop (V5 p. 171)', async () => {
    const store = await open([being('lise', 'pj', { hp: 7 }), being('gob', 'ennemi', { hp: 10 }), being('ana', 'pj', { hp: 1 }), squig()]), presentIds = ['lise', 'gob', 'ana'];
    const missed = { messyDemiseDodge: { success: false, sl: 0 }, messyDemiseDamage: 14 }, inputs = { lise: { ...missed }, gob: { ...missed }, ana: { ...missed } };
    let rolls = 0; const rollLocation = () => { rolls += 1; return 50; };
    const asked = await store.applyDeathBlast('squig', { presentIds, inputs, rollLocation });
    assert.deepEqual(asked.requests.map(row => [row.participantId, row.field, row.kind]), [['lise', 'messyDemiseCritical', 'd100'], ['ana', 'messyDemiseCritical', 'd100']], '10 Blessures sur 10 : 0 tout juste, pas de Critique');
    assert.match(asked.requests[0].label, /Corps.*\+30/);
    assert.equal(who(store, 'lise').hp, 7, 'rien d’écrit avant la fin');
    for (const value of [0, 101]) assert.equal((await store.applyDeathBlast('squig', { presentIds, inputs: { ...inputs, lise: { ...missed, messyDemiseCritical: value } }, rollLocation })).status, 'requires-input');
    inputs.lise.messyDemiseCritical = 30; inputs.ana.messyDemiseCritical = 60;
    assert.equal((await store.applyDeathBlast('squig', { presentIds, inputs, rollLocation })).ok, true);
    assert.equal(rolls, 3, 'une localisation par personne, gardée entre les demandes');
    const [lise, gob, ana] = ['lise', 'gob', 'ana'].map(id => who(store, id));
    assert.deepEqual([lise.hp, gob.hp, ana.hp], [0, 0, 0]);
    assert.deepEqual(lise.extensions.v5.criticalWounds.map(row => [row.name, row.effectRoll, row.location]), [['Chairs déchirées', 60, 'Corps']]);
    assert.equal(lise.states.find(row => row.key === 'hemorragique')?.level, 2);
    assert.equal(gob.extensions.v5.criticalWounds?.length ?? 0, 0);
    assert.equal(ana.extensions.v5.criticalWounds[0].effectRoll, 150);
    assert.ok(ana.extensions.v5.pendingStateDeath, 'mort proposée au MJ, pas imposée');
    assert.notEqual(ana.extensions.v5.dead, true);
    assert.match(lastLog(store), /lise .*Blessure Critique 60 : Chairs déchirées/);
    await store.undo();
    assert.deepEqual([who(store, 'lise').hp, who(store, 'lise').states.length, who(store, 'lise').extensions.v5.criticalWounds?.length ?? 0], [7, 0, 0]);
  });

  test('dé hors bornes redemandé ; personne coché, absent ou mort refusés ; un Inconscient n’esquive pas', async () => {
    const store = await open([being('otto', 'pj', { states: [{ id: 'k', key: 'inconscient', name: 'Inconscient', level: 1 }] }), being('mort', 'pj', { extensions: { v5: DEAD } }), being('lise', 'pj'), squig()]);
    assert.equal((await store.applyDeathBlast('squig', { presentIds: [] })).ok, false);
    assert.equal((await store.applyDeathBlast('squig', { presentIds: ['squig'] })).reason, 'bad-target');
    assert.equal((await store.applyDeathBlast('squig', { presentIds: ['mort'] })).reason, 'bad-target');
    const asked = await store.applyDeathBlast('squig', { presentIds: ['otto'] });
    assert.deepEqual(asked.requests.map(row => row.kind), ['2d10']);
    for (const value of [1, 21]) assert.equal((await store.applyDeathBlast('squig', { presentIds: ['otto'], inputs: { otto: { messyDemiseDamage: value } } })).status, 'requires-input');
  });

  test('l’Esquive compte les États et la selle (V5 p. 168)', async () => {
    const store = await open([being('otto', 'pj', { states: [{ id: 'a', key: 'a-terre', name: 'À terre', level: 1 }] }), being('lise', 'pj', { extensions: { v5: { mounted: true } } }), squig()]);
    const asked = await store.applyDeathBlast('squig', { presentIds: ['otto', 'lise'] });
    assert.equal(asked.requests[0].testTarget.disadvantageSources.length, 1, 'À terre');
    assert.ok(asked.requests[1].testTarget.disadvantageSources.some(row => row.id === 'mounted:dodge'));
  });
});

describe('règle 7 : Necrofex Colossus (Empire in Ruins Companion p. 64)', () => {
  const colossus = () => creature('L21', 'E0-P-693', 'colosse', { v5: DEAD, hp: 0 });

  test('nombre et camp donnés par le MJ : zombies du bestiaire dans l’ordre, une annulation, une seule fois', async () => {
    const store = await open([being('otto', 'pj', { initiative: 60 }), colossus()]);
    assert.deepEqual(due(store, 'colosse'), ['E0-T-256']);
    for (const bad of [{ count: 0, camp: 'ennemi' }, { count: 2.5, camp: 'ennemi' }, { count: 100, camp: 'ennemi' }, { count: 5 }, { count: 5, camp: 'autre' }])
      assert.equal((await store.spawnDeathZombies('colosse', { ...bad, loadBook })).ok, false, JSON.stringify(bad));
    assert.equal((await store.spawnDeathZombies('colosse', { count: 17, camp: 'neutre', loadBook })).ok, true);
    const zombies = named(store, /^Zombie \d+$/);
    assert.equal(zombies.length, 17);
    assert.equal(new Set(zombies.map(row => row.name)).size, 17);
    assert.ok(zombies.every(row => row.camp === 'neutre' && row.zone === 'active' && row.hp === row.maxHp && row.hp > 0 && row.extensions.v5.bestiary.id === 'E0-P-094'));
    assert.equal(store.getCombat().order.length, 19);
    assert.match(lastLog(store), /17 zombies.*Neutre/);
    assert.deepEqual(due(store, 'colosse'), []);
    assert.equal((await store.spawnDeathZombies('colosse', { count: 3, camp: 'neutre', loadBook })).ok, false);
    await store.undo();
    assert.equal(named(store, /^Zombie/).length, 0);
    assert.deepEqual(due(store, 'colosse'), ['E0-T-256']);
  });

  test('3d10 zombies (p. 64) : 3 à 30 acceptés, hors bornes refusés avec un message', async () => {
    const store = await open([being('otto', 'pj'), colossus()]);
    for (const bad of [0, 2, 2.5, 31, 100]) {
      const result = await store.spawnDeathZombies('colosse', { count: bad, camp: 'ennemi', loadBook });
      assert.equal(result.ok, false, JSON.stringify(bad));
      assert.match(result.message, /3 à 30/, JSON.stringify(bad));
      assert.match(result.message, /3d10|p\. 64/i);
    }
    assert.deepEqual(due(store, 'colosse'), ['E0-T-256'], 'rien d’écrit après les refus');
    for (const good of [3, 30]) {
      const fresh = await open([being('otto', 'pj'), colossus()]);
      assert.equal((await fresh.spawnDeathZombies('colosse', { count: good, camp: 'ennemi', loadBook })).ok, true, String(good));
      assert.equal(named(fresh, /^Zombie \d+$/).length, good);
    }
  });
});

describe('« Recommencer le combat » efface les effets à la mort tranchés', () => {
  const pink = (extra = {}) => creature('L23', 'E0-P-789', 'pink', extra);

  test('scission écartée puis combat recommencé : proposée de nouveau à zéro Blessure', async () => {
    const store = await open([being('otto', 'pj'), pink({ hp: 0 })]);
    assert.deepEqual(due(store, 'pink'), ['split']);
    assert.equal((await store.dismissDeathEffect('pink', 'split')).ok, true);
    assert.deepEqual(due(store, 'pink'), []);
    await store.restartCombat();
    assert.deepEqual(due(store, 'pink'), [], 'PV remis au maximum : plus rien à jouer');
    await store.updateParticipant('pink', { hp: 0 });
    assert.deepEqual(due(store, 'pink'), ['split'], 'proposée de nouveau après le redémarrage');
  });

  test('bouton réel « Recommencer » (feuille d’initiative) : marques et note effacées aussi', async () => {
    const store = await open([being('otto', 'pj'), creature('L19', 'E0-P-597', 'gardien', { v5: DEAD, hp: 0 })]);
    await store.noteDeathReturn('gardien', { days: 6 });
    const staging = store.previewCombatRestart();
    const preview = store.previewCombatInitialization({ staging, diceById: { otto: 3, gardien: 5 } });
    assert.equal(preview.ready, true);
    await store.applyCombatInitialization(preview);
    const row = who(store, 'gardien');
    assert.equal(row.extensions.v5.deathEffects, undefined);
    assert.ok(!(row.extensions.v5.reminders || []).some(note => note.id === 'death-return'));
  });

  test('note « retour » effacée de chaque participant au redémarrage', async () => {
    const store = await open([being('otto', 'pj'), creature('L19', 'E0-P-597', 'gardien', { v5: DEAD, hp: 0 })]);
    assert.equal((await store.noteDeathReturn('gardien', { days: 6 })).ok, true);
    assert.match(store.getParticipantReminders('gardien').map(row => row.text).join('\n'), /retour dans 6 jours/i);
    await store.restartCombat();
    assert.doesNotMatch(store.getParticipantReminders('gardien').map(row => row.text).join('\n'), /retour dans/i, 'note « death-return » effacée');
    assert.equal(who(store, 'gardien').extensions.v5.dead, undefined, 'Blessures au maximum : plus mort');
    assert.deepEqual(due(store, 'gardien'), [], 'vivant : rien à jouer');
  });
});

describe('règle 7 : retours (Middenheim p. 115 ; Rough Nights & Hard Days p. 65)', () => {
  test('Gardien élémentaire : 1 à 10 jours, noté au journal et sur la créature', async () => {
    const store = await open([being('otto', 'pj'), creature('L19', 'E0-P-597', 'gardien', { v5: DEAD, hp: 0 })]);
    assert.deepEqual(due(store, 'gardien'), ['E0-T-259']);
    for (const days of [undefined, 0, 11, 1.5]) assert.equal((await store.noteDeathReturn('gardien', { days })).ok, false);
    assert.equal((await store.noteDeathReturn('gardien', { days: 6 })).ok, true);
    assert.match(lastLog(store), /retour dans 6 jours.*précautions/i);
    assert.match(store.getParticipantReminders('gardien').map(row => row.text).join('\n'), /retour dans 6 jours/i);
    assert.deepEqual(due(store, 'gardien'), []);
    await store.undo();
    assert.deepEqual(due(store, 'gardien'), ['E0-T-259']);
    assert.doesNotMatch(store.getParticipantReminders('gardien').map(row => row.text).join('\n'), /retour dans/i);
  });

  test('Inta-Dapesht tombé autrement que par Instable : question au MJ à chaque mort (sa décision du 22/12)', async () => {
    const inta = (v5, hp = 0) => creature('L24', 'E0-P-867', 'inta', { v5, hp });
    assert.deepEqual(due(await open([being('otto', 'pj'), inta({}, 3)]), 'inta'), [], 'debout : aucune question');
    for (const v5 of [{}, DEAD]) {
      const store = await open([being('otto', 'pj'), inta(v5)]), ask = () => dueDeathEffects(store.listParticipants().find(row => row.id === 'inta'));
      assert.deepEqual(ask().map(row => [row.key, row.ask, row.trigger]), [['E0-T-286', true, 'blow']]);
      assert.equal((await store.dismissDeathEffect('inta', 'E0-T-286')).ok, true);
      assert.deepEqual(ask(), [], '« Non » : plus demandé pour ce coup');
      await store.undo();
      assert.equal((await store.noteDeathReturn('inta')).ok, true);
      assert.match(lastLog(store), /retour dans 8 heures/i);
      assert.deepEqual(ask(), []);
    }
    // « Non » après un coup ne ferme pas une mort par Instable survenue ensuite.
    const later = inta({ ...DEAD, deathCause: 'unstable', deathEffects: { 'E0-T-286': { status: 'dismissed', trigger: 'blow', round: 1 } } });
    assert.deepEqual(dueDeathEffects(later).map(row => [row.trigger, row.ask]), [['unstable', undefined]]);
  });

  test('Inta-Dapesht relevé puis retombé : question de nouveau, note de retour effacée', async () => {
    // Sans, puis avec sauvegarde : deux chemins d'écriture différents dans le Store.
    for (const saving of [false, true]) for (const settle of ['dismissDeathEffect', 'noteDeathReturn']) {
      const store = await open([being('otto', 'pj'), creature('L24', 'E0-P-867', 'inta', { v5: {}, hp: 0 })], {}, saving ? { load: async () => null, saveAtomic: async () => ({ ok: true }) } : undefined);
      await store[settle]('inta', ...(settle === 'dismissDeathEffect' ? ['E0-T-286'] : []));
      assert.deepEqual(due(store, 'inta'), []);
      await store.updateParticipant('inta', { hp: 19 });
      assert.doesNotMatch(store.getParticipantReminders('inta').map(row => row.text).join(' '), /retour dans/i);
      await store.updateParticipant('inta', { hp: 0 });
      assert.deepEqual(due(store, 'inta'), ['E0-T-286'], settle);
    }
  });

  test('scission refusée : la question revient à chaque nouvelle Blessure Critique (décision du MJ du 22/12), aussi après relecture', async () => {
    const store = await open([being('otto', 'pj'), creature('L23', 'E0-P-789', 'pink', { v5: { criticalWounds: [{ id: 'c1' }] } })]);
    const hurt = async (...ids) => { const saved = JSON.parse(store.getFullJSON()); saved.combat.participants.find(row => row.id === 'pink').extensions.v5.criticalWounds = ids.map(id => ({ id })); await store.loadFromJSON(saved); };
    for (const ids of [['c1'], ['c1', 'c2'], ['c1', 'c2', 'c3']]) {
      await hurt(...ids);
      assert.deepEqual(due(store, 'pink'), ['split'], ids.at(-1));
      await store.dismissDeathEffect('pink', 'split');
      await hurt(...ids);
      assert.deepEqual(due(store, 'pink'), [], `${ids.at(-1)} déjà refusée`);
    }
    await hurt('c2');
    assert.deepEqual(due(store, 'pink'), [], 'une Blessure soignée ne repose rien');
    await store.updateParticipant('pink', { hp: 0 });
    assert.deepEqual(due(store, 'pink'), ['split'], 'zéro Blessure');
    await store.dismissDeathEffect('pink', 'split');
    await hurt('c2', 'c4');
    assert.deepEqual(due(store, 'pink'), ['split'], 'nouvelle Blessure Critique à zéro Blessure');
  });

  test('Horreur relevée avec une vieille Blessure Critique : scission seulement à zéro Blessure', async () => {
    const store = await open([being('otto', 'pj'), creature('L23', 'E0-P-789', 'pink', { hp: 0, v5: { criticalWounds: [{ id: 'c1' }] } })]);
    await store.dismissDeathEffect('pink', 'split');
    await store.updateParticipant('pink', { hp: 5 });
    assert.deepEqual(due(store, 'pink'), []);
    await store.updateParticipant('pink', { hp: 0 });
    assert.deepEqual(due(store, 'pink'), ['split']);
  });

  test('Inta-Dapesht : mort par Instable, retour proposé sans question', async () => {
    const inta = v5 => creature('L24', 'E0-P-867', 'inta', { v5, hp: 0 });
    // Mort proposée par Instable, confirmée par le MJ dans la case « À décider ».
    const pendingStateDeath = { id: 'state-death:inta:1', cause: 'unstable', source: 'trait', round: 1, phase: 'endOfRound' };
    const store = await open([being('otto', 'pj'), inta({ pendingStateDeath })]);
    assert.deepEqual(due(store, 'inta'), [], 'pas encore mort');
    await store.decideStateDeath('inta', pendingStateDeath.id, 'confirm');
    assert.deepEqual(due(store, 'inta'), ['E0-T-286']);
    assert.equal((await store.noteDeathReturn('inta')).ok, true);
    assert.match(lastLog(store), /retour dans 8 heures.*toutes ses Blessures/i);
    assert.match(store.getParticipantReminders('inta').map(row => row.text).join('\n'), /retour dans 8 heures/i);
    assert.deepEqual(due(store, 'inta'), []);
    // La même mort tranchée par « Mort subite » pendant que la proposition d'Instable attend : la cause reste Instable.
    assert.deepEqual(due(await open([being('otto', 'pj'), inta({ ...DEAD, pendingStateDeath })]), 'inta'), ['E0-T-286']);
  });
});

test('rappels « à la main » retirés ; les précautions du Gardien restent au MJ', async () => {
  const store = await open([creature('L23', 'E0-P-789', 'pink'), creature('L21', 'E0-P-692', 'squig'), creature('L21', 'E0-P-693', 'colosse'), creature('L19', 'E0-P-597', 'gardien'), creature('L24', 'E0-P-867', 'inta')]);
  const texts = id => store.getParticipantReminders(id).map(row => row.text).join('\n');
  assert.doesNotMatch(texts('pink'), /Scission|Split|se scinde/);
  assert.doesNotMatch(texts('squig'), /Messy Demise/);
  assert.doesNotMatch(texts('colosse'), /Garden of Corpses/);
  assert.doesNotMatch(texts('inta'), /Unstable Reformation/);
  assert.match(texts('gardien'), /précautions/);
});
