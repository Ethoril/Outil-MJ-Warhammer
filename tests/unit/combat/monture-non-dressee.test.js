// Règle 3 (lot A) : monture non dressée à la guerre. Livre de base V5 p. 363 : « Only mounts with this Trait may be used in combat
// without suffering Disadvantage to all Tests » ; p. 157 et 168. Tout passe par le vrai Store : attaque, défense, incantation,
// Focalisation, prière, Tests secondaires. Le dressage compte imprimé ou coché, séparé ou groupé, en anglais ou en français.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { getSpellContract } from '../../../js/core/v5-spell-contracts.js';
import { V5_RIDE_SKILL_ID } from '../../../js/core/v5-mounted-combat.js';
import { BATTLE, person as priestBase, input as prayerInput } from '../../helpers/divin-b5-fixture.mjs';

const ID = 'mount:untrained-war';
const caracs = { CC: 50, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 60, FM: 50, Soc: 40, M: 4 };
const armor = { head: 0, body: 0, arms: 0, legs: 0 };
const being = (id, camp, extra = {}) => ({ id, name: id, kind: 'PJ', camp, zone: 'active', initiative: 40, size: 'average', hp: 20, maxHp: 20, caracs,
  skills: [{ id: V5_RIDE_SKILL_ID, name: 'Chevaucher', total: 50, status: 'resolved' }, { name: 'Langue (Magick)', total: 60 }, { name: 'Focalisation', total: 60 }],
  talents: [], equipment: [], traits: [], states: [], armor, extensions: { v5: {} }, ...extra });
const riding = (extra = {}) => ({ extensions: { v5: { mounted: true, mountId: 'horse', ...extra } } });
const horse = (traits = [], extra = {}) => being('horse', 'pj', { kind: 'Créature', size: 'large', initiative: 10, traits, skills: [], ...extra });

async function open(participants) {
  const store = createStore({ storage: null });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { turnIndex: 1 } },
    combat: { round: 1, currentActorId: participants[0].id, order: participants.map(row => row.id), participants } });
  return store;
}
const melee = (store, actorId, targetId, context = {}, defenseContext = {}) => store.previewResolution({ actorId, targetId, roll: 21,
  action: { type: 'attack', base: 50, attr: 'CC', damage: 2 }, defense: { base: 40, attr: 'CC', roll: 41, v5: { kind: 'melee', context: defenseContext } }, v5: { kind: 'melee', context } });
const ids = side => side.advantage.disadvantage.map(row => row.id);
const attackIds = p => ids(p.test);
const defenseIds = p => ids(p.defenderTest);

describe('Monture non dressée : attaque et défense du cavalier (p. 363)', () => {
  test('attaque : Désavantage déduit, avec sa raison', async () => {
    const preview = melee(await open([being('rider', 'pj', riding()), horse(), being('orc', 'ennemi')]), 'rider', 'orc');
    const row = preview.test.advantage.disadvantage.find(item => item.id === ID);
    assert.ok(row, 'le Désavantage arrive seul');
    assert.equal(row.label, 'Monture non dressée à la guerre');
    assert.equal(preview.test.advantage.inversion, 'mandatoryUnfavourable');
  });

  test('défense : le même Désavantage quand le cavalier est la cible', async () => {
    const preview = melee(await open([being('orc', 'ennemi'), being('rider', 'pj', riding()), horse()]), 'orc', 'rider');
    assert.ok(defenseIds(preview).includes(ID));
    assert.ok(!attackIds(preview).includes(ID), 'rien pour l’adversaire');
  });

  test('dressage imprimé, groupé, séparé, français, structuré ou rangé dans extensions.traits : aucun effet', async () => {
    const forms = [['Trained (War)'], ['Trained (Mount, War)'], ['Trained (Mount)', 'Trained (War)'], ['Dressé (Monture, Guerre)'], [{ name: 'Dressé', param: 'Guerre' }]];
    for (const traits of forms) assert.ok(!attackIds(melee(await open([being('rider', 'pj', riding()), horse(traits), being('orc', 'ennemi')]), 'rider', 'orc')).includes(ID), JSON.stringify(traits));
    const shelved = horse([], { extensions: { traits: ['Trained (War)'], v5: {} } });
    assert.ok(!attackIds(melee(await open([being('rider', 'pj', riding()), shelved, being('orc', 'ennemi')]), 'rider', 'orc')).includes(ID));
    assert.ok(attackIds(melee(await open([being('rider', 'pj', riding()), horse(['Trained (Mount, Magic)']), being('orc', 'ennemi')]), 'rider', 'orc')).includes(ID), 'un autre dressage ne suffit pas');
  });

  test('dressage coché en Trait facultatif dans la Réserve : compte sur la monture jouée', async () => {
    for (const [choice, expected] of [[[], true], [[{ key: 'trained', name: 'Trained', param: 'War' }], false]]) {
      const store = createStore({ storage: null });
      await store.ready;
      await store.addProfile({ id: 'p-horse', name: 'Cheval', kind: 'Créature', caracs, hp: 20, traits: ['Trained (Mount)'], extensions: { v5: {} } });
      if (choice.length) assert.equal((await store.setProfileOptionalChoices('p-horse', { traits: choice, attacks: [], armour: [] })).ok, true);
      await store.addProfile({ id: 'p-rider', name: 'Cavalier', kind: 'PJ', caracs, hp: 20, extensions: {} });
      await store.addProfile({ id: 'p-orc', name: 'Orc', kind: 'PNJ', caracs, hp: 20, extensions: {} });
      await store.addProfilesToCombat(['p-horse', 'p-rider', 'p-orc'], { zone: 'active' });
      const of = name => store.listParticipants().find(row => row.name === name).id;
      assert.equal((await store.setMountedState(of('Cavalier'), { mounted: true, mountId: of('Cheval') })).ok, true);
      assert.equal(attackIds(melee(store, of('Cavalier'), of('Orc'))).includes(ID), expected, JSON.stringify(choice));
    }
  });

  test('à pied, ou monture non renseignée : aucun effet', async () => {
    for (const extensions of [{ v5: {} }, { v5: { mounted: true } }, undefined])
      assert.ok(!attackIds(melee(await open([being('rider', 'pj', { extensions }), horse(), being('orc', 'ennemi')]), 'rider', 'orc')).includes(ID));
  });

  test('le MJ peut retirer la déduction, pour l’attaque comme pour la défense', async () => {
    const store = await open([being('rider', 'pj', riding()), horse(), being('orc', 'ennemi')]);
    assert.ok(!attackIds(melee(store, 'rider', 'orc', { ignoreUntrainedMount: true })).includes(ID));
    assert.ok(!defenseIds(melee(store, 'orc', 'rider', {}, { ignoreUntrainedMount: true })).includes(ID));
  });
});

describe('Monture non dressée : ses propres Tests (p. 157 : « every Test involving them »)', () => {
  const board = (traits, extensions = riding()) => open([being('rider', 'pj', extensions), horse(traits), being('orc', 'ennemi')]);

  test('la monture montée attaque et se défend avec Désavantage, sauf dressage Guerre', async () => {
    for (const [traits, expected] of [[[], true], [['Trained (War)'], false]]) {
      const store = await board(traits);
      assert.equal(attackIds(melee(store, 'horse', 'orc')).includes(ID), expected, 'attaque');
      assert.equal(defenseIds(melee(store, 'orc', 'horse')).includes(ID), expected, 'défense');
      assert.ok(!attackIds(melee(store, 'orc', 'horse')).includes(ID), 'rien pour l’adversaire');
    }
  });

  test('cheval sans cavalier : aucun effet ; déduction retirable', async () => {
    assert.ok(!attackIds(melee(await board([], {}), 'horse', 'orc')).includes(ID));
    assert.ok(!attackIds(melee(await board([]), 'horse', 'orc', { ignoreUntrainedMount: true })).includes(ID));
  });
});

describe('Monture non dressée : magie, prière et autres Tests', () => {
  test('incantation, Focalisation et Dissipation', async () => {
    const mage = being('rider', 'pj', riding());
    for (const [traits, expected] of [[[], true], [['Trained (War)'], false]]) {
      const store = await open([mage, horse(traits), being('orc', 'ennemi')]);
      const has = preview => { assert.ok(preview.test, JSON.stringify(preview).slice(0, 300)); return ids(preview.test).includes(ID); };
      assert.equal(has(store.previewCasting(getSpellContract('Carreau'), { actorId: 'rider', roll: 21 })), expected);
      assert.equal(has(store.previewChannelling({ actorId: 'rider', type: 'winds', roll: 21 })), expected);
      const dispel = store.previewDispelPersistent({ id: 'e1', spellId: 's', name: 'Effet', cn: 4, casterId: 'orc', castExecutionId: 'c1', duration: '10 Rounds', expiresAtRound: 11 },
        { actorId: 'rider', roll: 21, distance: 1, visible: true, lineOfSight: true });
      const off = { conditionContext: { ignoreUntrainedMount: true } };
      assert.equal(has(store.previewCasting(getSpellContract('Carreau'), { actorId: 'rider', roll: 21, ...off })), false, 'le MJ retire la déduction : incantation');
      assert.equal(has(store.previewChannelling({ actorId: 'rider', type: 'winds', roll: 21, ...off })), false, 'et Focalisation');
      assert.equal(dispel.allowed, true, dispel.reason);
      assert.equal(JSON.stringify(dispel).includes(ID), expected);
      assert.equal(JSON.stringify(dispel.input).includes('"participants"'), false, 'le plateau n’entre pas dans la saisie de l’aperçu');
    }
  });

  test('l’application recalcule avec la même monture : jet 12 inversé en 21, un DR de moins', async () => {
    const gains = [];
    for (const traits of [[], ['Trained (War)']]) {
      const store = await open([being('rider', 'pj', riding()), horse(traits), being('orc', 'ennemi')]);
      const preview = store.previewChannelling({ actorId: 'rider', type: 'winds', roll: 12 });
      await store.applyChannelling(preview);
      assert.match(store.getLog()[0].text, new RegExp(`\\+${preview.gain} DR`));
      gains.push(preview.gain);
    }
    assert.equal(gains[1] - gains[0], 1);
  });

  test('prière', async () => {
    for (const [traits, expected] of [[[], true], [['Trained (War)'], false]]) {
      const priest = { ...priestBase('priest'), extensions: { v5: { ...priestBase('priest').extensions?.v5, mounted: true, mountId: 'horse' } } };
      const store = await open([priest, horse(traits), { ...priestBase('ally'), talents: [] }]);
      const preview = store.previewDivineExecution(BATTLE, prayerInput(undefined, { roll: 21, executionId: 'regle3:' + expected }));
      const text = JSON.stringify(preview);
      assert.equal(text.includes(ID), expected, text.slice(0, 400));
      const removed = store.previewDivineExecution(BATTLE, prayerInput(undefined, { roll: 21, executionId: 'regle3:retrait:' + expected, conditionContext: { ignoreUntrainedMount: true } }));
      assert.ok(removed.prayer || removed.preview?.prayer, JSON.stringify(removed).slice(0, 300));
      assert.equal(JSON.stringify(removed).includes(ID), false, 'le MJ retire la déduction');
    }
  });

  test('rappel discret sur la fiche du cavalier : la monture fuira probablement, au MJ de décider', async () => {
    const lines = async (rider, traits) => (await open([rider, horse(traits)])).getParticipantReminders('rider').filter(row => /elle fuira probablement, au MJ de décider/.test(row.text));
    assert.equal((await lines(being('rider', 'pj', riding()), [])).length, 1);
    assert.equal((await lines(being('rider', 'pj', riding()), ['Trained (War)'])).length, 0);
    assert.equal((await lines(being('rider', 'pj'), [])).length, 0, 'à pied');
    assert.equal((await lines(being('rider', 'pj', { extensions: { v5: { mounted: true } } }), [])).length, 0, 'monture non renseignée');
  });

  test('Désengagement par Test (Test secondaire)', async () => {
    for (const [traits, expected] of [[[], true], [['Trained (War)'], false]]) {
      const store = await open([being('rider', 'pj', riding()), horse(traits), being('orc', 'ennemi')]);
      await store.engageParticipants('rider', 'orc');
      const plan = store.previewDisengage('rider', { actorRoll: 21, opponentRoll: 90 });
      assert.equal(JSON.stringify(plan).includes('Monture non dressée à la guerre'), expected, JSON.stringify(plan).slice(0, 400));
    }
  });
});
