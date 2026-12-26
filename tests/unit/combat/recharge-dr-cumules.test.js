// Recharge de Warhammer (choix de David du 26/12/2026) : les DR se cumulent d'un Test à l'autre ; une réussite rapporte ses DR,
// avec 1 au minimum ; un échec n'ajoute et ne retire rien ; un Test de recharge est l'Action du Tour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { beginV5Reload, advanceV5Reload, consumeV5WeaponShot, createV5ReloadState } from '../../../js/core/v5-reloading.js';
import { previewCombatFailure } from '../../../js/core/v5-combat-fumbles.js';
import { weaponSkillFor } from '../../../js/core/equipment.js';
import { rolledTest } from '../../../js/core/v5-rolled-test.js';

const arbalete = { id: 'arb', kind: 'weapon', name: 'Arbalète', category: 'Arbalète', damage: '+9', range: '60', keywords: [{ id: 'recharge', parameter: '2' }], extensions: {} };
const tireur = (extra = {}) => ({ id: 'a', name: 'Tireur', camp: 'pj', kind: 'PJ', zone: 'active', hp: 12, maxHp: 12, caracs: { CC: 30, CT: 40, E: 30, FM: 30 },
  skills: [{ id: 'arb-skill', name: 'Projectiles (Arbalète)', group: 'Projectiles', specialization: 'Arbalète', carac: 'CT', total: 55, advances: 15 }], states: [], armor: {}, equipment: [structuredClone(arbalete)], ...extra });
const autre = { ...tireur(), id: 'b', name: 'Autre', camp: 'ennemi', equipment: [], skills: [] };
async function scene({ actor = tireur(), currentActorId = 'a' } = {}) {
  const store = createStore({ storage: null }); await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'recharge', turnIndex: 1 } },
    combat: { round: 1, currentActorId, order: ['a', 'b'], participants: [structuredClone(actor), structuredClone(autre)] } });
  const row = store.listParticipants().find(p => p.id === 'a');
  const fired = consumeV5WeaponShot(createV5ReloadState({ reloadSuccesses: 2 }).state).state;
  await store.updateParticipant('a', { equipment: row.equipment.map(item => ({ ...item, extensions: { v5: { reloadState: fired } } })) });
  const begin = store.previewV5WeaponReload({ actorId: 'a', equipmentId: 'arb', operation: 'begin' });
  assert.equal(begin.ready, true, begin.error);
  await store.applyV5WeaponReload(begin);
  return store;
}
const state = store => store.listParticipants().find(p => p.id === 'a').equipment[0].extensions.v5.reloadState;
const test100 = (store, roll, extra = {}) => store.previewV5WeaponReload({ actorId: 'a', equipmentId: 'arb', operation: 'progress', roll, ...extra });
const json = store => JSON.parse(store.getFullJSON());

test('une réussite rapporte ses DR, avec 1 au minimum ; un échec ne change rien', () => {
  const loading = beginV5Reload(consumeV5WeaponShot(createV5ReloadState({ reloadSuccesses: 9 }).state).state).state;
  for (const [success, testSl, expected] of [[true, 0, 1], [true, 1, 1], [true, 2, 2], [true, 4, 4], [false, 0, 0], [false, -3, 0]])
    assert.equal(advanceV5Reload({ ...loading }, { success, testSl }).state.accumulatedSuccesses, expected, `${success} ${testSl}`);
  const partial = advanceV5Reload(loading, { success: true, testSl: 3 }).state;
  assert.equal(advanceV5Reload(partial, { success: false, testSl: -5 }).state.accumulatedSuccesses, 3, 'un échec garde l’acquis');
});

test('Recharge 2 : +1 DR ne suffit pas, le second Test au Tour suivant termine', async () => {
  const store = await scene();
  const first = test100(store, 41);
  assert.equal(first.ready, true, first.error);
  assert.deepEqual([first.test.score, first.test.success, first.test.sl], [55, true, 1]);
  assert.equal(first.progress.successes, 1);
  assert.equal((await store.applyV5WeaponReload(first)).result, 'progress');
  assert.match(test100(store, 31).error, /Action a déjà été dépensée/);
});

test('Recharge 2 : une seule réussite à +2 DR recharge l’arme', async () => {
  const store = await scene();
  assert.equal((await store.applyV5WeaponReload(test100(store, 31))).result, 'reloaded');
  assert.equal(state(store).requiresReload, false);
});

test('le Test, même raté, dépense l’Action du Tour, écrit une ligne au journal, et un seul ↶ rend tout', async () => {
  const store = await scene();
  const plan = test100(store, 90);
  assert.equal(plan.progress.successes, 0);
  await store.applyV5WeaponReload(plan);
  assert.equal(json(store).extensions.v5.standardTurnActions.filter(row => row.actorId === 'a').length, 1);
  assert.match(json(store).log[0].text, /Tireur : Test de recharge \(Arbalète\) raté/);
  await store.undo();
  assert.equal((json(store).extensions.v5.standardTurnActions || []).length, 0);
  assert.equal(test100(store, 31).ready, true);
});

test('commencer la recharge ne coûte pas l’Action ; hors de son Tour, le Test est refusé', async () => {
  const mine = await scene();
  assert.equal((json(mine).extensions.v5.standardTurnActions || []).length, 0);
  const other = await scene({ currentActorId: 'b' });
  assert.match(test100(other, 31).error, /Tour/);
});

test('jet absent ou hors de 1 à 100 : refusé ; score inconnu : demandé, puis saisi', async () => {
  const store = await scene();
  for (const roll of [undefined, null, 0, 101, 5.5]) assert.equal(test100(store, roll).ready, false, String(roll));
  const inconnu = await scene({ actor: tireur({ skills: [] }) });
  assert.match(test100(inconnu, 31).error, /score/);
  assert.equal(test100(inconnu, 31, { score: 60 }).test.sl, 3);
});

test('question d’État en attente : posée, jamais devinée', async () => {
  const store = await scene({ actor: tireur({ states: [{ key: 'aveugle', name: 'Aveuglé', level: 1 }] }) });
  const plan = test100(store, 31);
  if (!plan.ready) assert.ok(plan.needsInput.length, plan.error);
  else assert.ok(plan.test.detail.length, 'le malus d’État est compté');
});

test('compétence de l’arme : la spécialité de la fiche, sinon l’action liée, sinon rien', () => {
  assert.equal(weaponSkillFor(tireur(), arbalete).score, 55);
  assert.equal(weaponSkillFor(tireur({ skills: [] }), arbalete), null);
  const linked = tireur({ skills: [], actions: [{ type: 'attack', base: 48, extensions: { fiche: { equipmentId: 'arb' } } }] });
  assert.equal(weaponSkillFor(linked, arbalete).score, 48);
});

test('Griffonsfoot et arquebuse à salve : même calcul', () => {
  const run = (name, type, sl, success = true) => previewCombatFailure({ normalized: { actor: { id: 'a', equipment: [{ id: 'w', name, kind: 'weapon', extensions: { v5: {} } }] }, action: { type: 'test', note: name, extensions: { fiche: { equipmentId: 'w' } } }, resolutionId: 'r' },
    context: { reloading: true, weaponReload: 6, crewCount: 2 }, success, sl }).effects.find(row => row.type === type)?.successes;
  for (const [name, type] of [['Pistolet Griffonsfoot', 'griffonsfoot-reload-progress'], ['Arquebuse à salve', 'reload-progress']]) {
    assert.deepEqual([0, 1, 2, 3].map(sl => run(name, type, sl)), [1, 1, 2, 3], name);
    assert.equal(run(name, type, -2, false), undefined);
  }
});

test('Test lancé : compétence de la fiche, sinon caractéristique ; la difficulté compte', () => {
  const person = tireur({ skills: [{ name: 'Résistance', total: 45 }] });
  assert.deepEqual([rolledTest(person, { characteristic: 'E', skill: 'Résistance' }, { roll: 30 }).score, rolledTest(person, { characteristic: 'FM', skill: 'Calme' }, { roll: 30 }).score], [45, 30]);
  const plain = rolledTest(person, { characteristic: 'E', skill: 'Résistance' }, { roll: 20 }), easy = rolledTest(person, { characteristic: 'E', skill: 'Résistance', dr: 2 }, { roll: 20 });
  assert.equal(easy.sl - plain.sl, 2);
  assert.equal(rolledTest({ id: 'x', caracs: {} }, { characteristic: 'Soc' }, { roll: 20 }).needsScore, true);
});

test('Griffonsfoot : son Test de recharge, fait dans la résolution, dépense aussi l’Action et met fin à une Visée', async () => {
  const pistolet = { id: 'gf', kind: 'weapon', name: 'Pistolet Griffonsfoot', category: 'Poudre noire', damage: '+8', range: '20', keywords: [{ id: 'recharge', parameter: '6' }], extensions: { v5: { loadedCharges: 0 } } };
  const store = createStore({ storage: null }); await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], combat: { round: 1, currentActorId: 'a', order: ['a', 'b'], participants: [tireur({ equipment: [pistolet] }), structuredClone(autre)] },
    extensions: { v5: { combatId: 'recharge', turnIndex: 1, combatActions: { byActorId: { a: { actorId: 'a', kind: 'aim', targetId: 'b', turnId: 'avant', encounterId: 'recharge' } }, receipts: [] } } } });
  const plan = store.previewResolution({ actorId: 'a', targetId: null, resolutionId: 'gf-1', roll: 30, action: { id: 'gf-t', type: 'test', attr: 'CT', base: 55, note: 'Pistolet Griffonsfoot', extensions: { fiche: { equipmentId: 'gf' } } },
    v5: { kind: 'test', context: { reloading: true, weaponReload: 6 } } });
  assert.equal(plan.ready, true, JSON.stringify(plan.unresolved || plan.error));
  assert.equal((await store.applyResolution(plan)).status, 'applied');
  const v5 = json(store).extensions.v5;
  assert.equal((v5.standardTurnActions || []).filter(row => row.actorId === 'a').length, 1);
  assert.equal(v5.combatActions.byActorId.a, undefined);
  assert.equal(store.listParticipants().find(row => row.id === 'a').equipment[0].extensions.v5.griffonsfootReloadProgress, 2);
});
