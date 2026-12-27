// fx.spell côté Warhammer (contrat §9.4) : de vrais sorts, focalisations et dissipations appliqués par le Store, lus sur un faux canal.
// Branchement identique à js/main.js : `command:applied` (Store) → liaison.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../../../js/core/store.js';
import { createMapLink, attackEffectOf } from '../../../js/core/map-link.js';
import { spellFormOf, spellDomainOf, miscastSeverityOf, commandEffectsOf } from '../../../js/core/map-link-effects.js';
import { POWER_MESSAGES, progressOf } from '../../../js/core/map-link-protocol.js';
import { getAllSpellContracts, getSpellContract } from '../../../js/core/v5-spell-contracts.js';
import { getAllDivineContracts } from '../../../js/core/v5-divine-store.js';
import { buildParticipantFromBestiary } from '../../../js/core/bestiary-profiles.js';
import { tokenStateOf } from '../../../js/core/map-link-state.js';
import { getReferenceCatalogue } from '../../../js/core/reference-catalog.js';
import { consumeV5WeaponShot, createV5ReloadState } from '../../../js/core/v5-reloading.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

const person = (id, camp, extra = {}) => ({
  id, name: id, kind: 'PNJ', camp, zone: 'active', initiative: 60, hp: 40, maxHp: 40,
  caracs: { CC: 60, CT: 60, F: 40, E: 30, I: 50, Ag: 40, Dex: 40, Int: 60, FM: 60, Soc: 60, M: 4 },
  skills: [{ id: 'lang', name: 'Langue (Magick)', total: 70 }, { id: 'foc', name: 'Focalisation (Aqshy)', total: 70 }], talents: [], prayers: [], spells: [], equipment: [], traits: [], states: [],
  armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { magic: { reserve: { type: 'winds', sl: 10 } } } }, ...extra
});

async function setup(people = [person('mage', 'pj'), person('ami', 'allie'), person('orc', 'ennemi')]) {
  let saved = null;
  const persistence = { async load() { return saved && structuredClone(saved); }, async saveAtomic({ state }) { saved = structuredClone(state); return { ok: true }; } };
  const handlers = new Map();
  const bus = { on: (event, fn) => (handlers.get(event) || handlers.set(event, new Set()).get(event)).add(fn), emit: (event, payload) => handlers.get(event)?.forEach(fn => fn(payload)) };
  const store = createStore({ persistence, storage: null, bus });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'fx-spell', turnIndex: 1, talentSessionId: 'seance' } },
    combat: { round: 1, currentActorId: 'mage', order: people.map(row => row.id), participants: people } });
  const sent = [];
  const link = createMapLink({ channel: { postMessage: message => sent.push(structuredClone(message)), onmessage: null },
    getParticipants: () => store.listParticipants(), now: () => 0, setTimer: () => 0, clearTimer: () => {} });
  bus.on('command:applied', link.onCommandApplied);
  bus.on('command:undone', link.onCommandUndone);
  bus.on('combat', link.refresh);
  sent.length = 0;
  return { store, sent, hpOf: id => store.getCombat().participants.get(id).hp, powers: () => sent.filter(message => message.type === 'fx.spell').map(message => message.payload) };
}

const cast = (ctx, name, input = {}) => ctx.store.applySpellExecution(name, { actorId: 'mage', targetIds: ['orc'], roll: 25, attributeActive: false, ...input });

test('fx.spell : un projectile part une fois, chiffré, avant le token.state du coup', async () => {
  const ctx = await setup();
  const result = await cast(ctx, 'Fléchette');
  assert.equal(result.spellSuccess, true, JSON.stringify(result));
  const lost = 40 - ctx.hpOf('orc');
  assert.ok(lost > 0);
  assert.deepEqual(ctx.powers(), [{ casterRef: 'p:mage', outcome: 'cast', domain: 'petty', form: 'missile', targets: [{ ref: 'p:orc', damage: lost }] }]);
  const types = ctx.sent.map(message => message.type);
  assert.ok(types.indexOf('fx.spell') < types.indexOf('token.state'), types.join(' '));
  assert.deepEqual(ctx.sent.flatMap(message => validerMessage(message)), []);
});

test('fx.spell : ni l’aperçu, ni l’annulation, ni le rétablissement ne montrent rien', async () => {
  const ctx = await setup();
  ctx.store.previewSpellExecution('Fléchette', { actorId: 'mage', targetIds: ['orc'], roll: 25, attributeActive: false });
  assert.equal(ctx.powers().length, 0, 'aperçu');
  await cast(ctx, 'Fléchette');
  assert.equal(ctx.powers().length, 1);
  await ctx.store.undo();
  assert.equal(ctx.hpOf('orc'), 40, 'le sort est bien annulé');
  await ctx.store.redo();
  assert.ok(ctx.hpOf('orc') < 40, 'le sort est bien rétabli');
  assert.equal(ctx.powers().length, 1, 'rien de plus après annuler et rétablir');
});

test('fx.spell : sort raté, sans cible ni forme', async () => {
  const ctx = await setup();
  const result = await cast(ctx, 'Fléchette', { roll: 95 });
  assert.equal(result.spellSuccess, false);
  assert.deepEqual(ctx.powers(), [{ casterRef: 'p:mage', outcome: 'failed', domain: 'petty' }]);
});

test('fx.spell : maladresse d’incantation, l’incident se montre sur le lanceur', async () => {
  const ctx = await setup();
  const result = await cast(ctx, 'Explosion', { roll: 99, miscastRoll: 20 });
  assert.equal(result.spellSuccess, false, JSON.stringify(result));
  assert.deepEqual(ctx.powers().map(row => [row.outcome, row.mishap]), [['failed', 'minor']]);
});

test('fx.spell : zone au point visé, et bouclier sur soi', async () => {
  const ctx = await setup();
  const zone = await cast(ctx, 'Explosion', { targetIds: ['orc', 'ami'], impactId: 'iq-3' });
  assert.equal(zone.spellSuccess, true, JSON.stringify(zone));
  const [payload] = ctx.powers();
  assert.equal(payload.form, 'area');
  assert.equal(payload.impactId, 'iq-3');
  assert.deepEqual(payload.targets.map(row => row.ref), ['p:orc', 'p:ami']);
  const other = await setup();
  await cast(other, 'Égide d’Aqshy', { targetIds: ['mage'] });
  assert.deepEqual(other.powers(), [{ casterRef: 'p:mage', outcome: 'cast', domain: 'fire', form: 'ward', targets: [{ ref: 'p:mage' }] }]);
});

test('fx.undo : annuler un sort de zone rend son cercle et son sang, avant les PV ; rétablir saigne à nouveau', async () => {
  const ctx = await setup();
  const undone = () => of(ctx, 'fx.undo');
  await cast(ctx, 'Explosion', { targetIds: ['orc'], impactId: 'iq-3' });
  const lost = 40 - ctx.hpOf('orc');
  assert.ok(lost > 0);
  assert.equal(of(ctx, 'fx.wound').length, 1);
  await ctx.store.applySpellExecution('Fléchette', { actorId: 'mage', targetIds: ['orc'], roll: 95, attributeActive: false });
  ctx.sent.length = 0;
  await ctx.store.undo();
  assert.ok(undone().every(row => !('impactId' in row)), 'le second sort n’a pas de cercle');
  ctx.sent.length = 0;
  await ctx.store.undo();
  assert.deepEqual(undone(), [{ wounds: [{ ref: 'p:orc', hpLost: lost }], impactId: 'iq-3' }]);
  const types = ctx.sent.map(message => message.type);
  assert.ok(types.indexOf('fx.undo') < types.indexOf('token.state'), types.join(' '));
  assert.deepEqual(ctx.sent.flatMap(message => validerMessage(message)), []);
  ctx.sent.length = 0;
  await ctx.store.redo();
  assert.deepEqual([undone().length, of(ctx, 'fx.wound').length], [0, 1]);
});

test('fx.spell : focalisation réussie puis ratée', async () => {
  for (const [roll, outcome] of [[25, 'cast'], [95, 'failed']]) {
    const ctx = await setup([person('mage', 'pj', { extensions: {} }), person('orc', 'ennemi')]);
    const preview = ctx.store.previewChannelling({ actorId: 'mage', roll, wind: 'Aqshy' });
    assert.equal(preview.ready, true, JSON.stringify(preview));
    await ctx.store.applyChannelling(preview, { actorId: 'mage' });
    assert.deepEqual(ctx.powers(), [{ casterRef: 'p:mage', outcome, form: 'channel' }]);
  }
});

test('fx.spell : un sort persistant dissipé se brise sur ses porteurs', async () => {
  const id = getSpellContract('Égide d’Aqshy').id;
  const effect = { id: 'e1', spellId: id, name: 'Égide d’Aqshy', cn: 1, castExecutionId: 'c1', casterId: 'orc', expiresAtRound: 9 };
  const ctx = await setup([person('mage', 'pj'), person('orc', 'ennemi', { extensions: { v5: { spellEffects: [effect] } } })]);
  const preview = ctx.store.previewDispelPersistent(effect, { dispellerId: 'mage', roll: 5, distance: 5, visible: true });
  assert.equal(preview.ready, true, JSON.stringify(preview));
  assert.equal(preview.dispelled, true, JSON.stringify(preview));
  await ctx.store.applyDispelPersistent(preview);
  assert.deepEqual(ctx.powers(), [{ casterRef: 'p:mage', outcome: 'dispelled', domain: 'fire', targets: [{ ref: 'p:orc' }] }]);
});

test('domaines : chaque contrat du catalogue donne un domaine de la liste fermée', () => {
  const unknown = getAllSpellContracts().filter(contract => !POWER_MESSAGES['fx.spell'].fields.domain.includes(spellDomainOf(contract)));
  assert.deepEqual(unknown.map(contract => contract.name), []);
});

test('formes : lues sur les effets déclarés, omises quand rien ne les donne', () => {
  const pj = { id: 'a', camp: 'pj' }, ami = { id: 'b', camp: 'allie' }, orc = { id: 'c', camp: 'ennemi' };
  const form = (effects, ...targets) => spellFormOf({ effects }, pj, targets);
  for (const [name, expected] of [['Mur de Feu', 'wall'], ['Tempête Magmatique', 'vortex'], ['Téléportation', 'teleport'], ['Cautérisation', 'heal'], ['Relever les morts', 'summon']])
    assert.equal(spellFormOf(getSpellContract(name), pj, []), expected, name);
  const lasting = { type: 'traits', traits: [{ id: 'x' }] };
  assert.equal(form(lasting, ami), 'boon');
  assert.equal(form(lasting, orc), 'curse');
  assert.equal(form(lasting, ami, orc), null, 'deux camps : on ne tranche pas');
  assert.equal(form({ type: 'narrative' }, orc), null);
});

test('incident : table mineure ou majeure, rien s’il est évité', () => {
  assert.equal(miscastSeverityOf({ miscast: { table: 'MINOR' } }), 'minor');
  assert.equal(miscastSeverityOf({ miscast: { applied: true, miscast: { table: 'MAJOR' } } }), 'major');
  assert.equal(miscastSeverityOf({ miscast: { table: 'MAJOR', cancelled: true } }), null);
  assert.equal(miscastSeverityOf({}), null);
});

// --- Prières, attaques naturelles, Traits et points (§9.3, §9.5 à §9.7) ---------------------------------------------

const of = (ctx, type) => ctx.sent.filter(message => message.type === type).map(message => message.payload);
const conforme = ctx => assert.deepEqual(ctx.sent.flatMap(message => validerMessage(message)), []);
const v5Of = (person, patch) => ({ ...person, extensions: { ...person.extensions, v5: { ...person.extensions.v5, ...patch } } });

const priest = (sin = 0) => person('mage', 'pj', { kind: 'PJ', skills: [{ id: 'skill-pray', name: 'Prière', status: 'resolved', carac: 'Soc', total: 60 }],
  talents: [{ id: 'talent-bless', status: 'resolved', rank: 1, specialization: 'Sigmar' }, { id: 'talent-invoke', status: 'resolved', rank: 1, specialization: 'Sigmar' }],
  extensions: { v5: { divine: { sin } } } });
const BLESSING = getAllDivineContracts().find(row => row.type === 'blessing' && row.deity === 'Sigmar');

async function pray(roll, sin, more = {}) {
  const ctx = await setup([priest(sin), person('ami', 'allie'), person('orc', 'ennemi')]);
  const preview = ctx.store.previewDivineExecution(BLESSING.id, { actorId: 'mage', targetIds: ['ami'], roll, canSpeak: true, expiry: { phase: 'endOfTurn', round: 6, actorId: 'mage' },
    choices: { range: 0, targets: 0, duration: 0, effect: 0 }, facts: { targets: { ami: { withinRange: true } } }, ...more });
  assert.equal(preview.ready, true, `${preview.error} ${JSON.stringify(preview.needsInput)}`);
  const result = await ctx.store.applyDivineExecution(BLESSING.id, { preview });
  assert.equal(result.ready, true, result.error);
  conforme(ctx);
  return of(ctx, 'fx.prayer');
}

test('fx.prayer : exaucée sur le béni, sans réponse sans cible', async () => {
  assert.deepEqual(await pray(25, 0), [{ casterRef: 'p:mage', outcome: 'granted', god: 'sigmar', rite: 'blessing', targets: [{ ref: 'p:ami' }] }]);
  assert.deepEqual(await pray(95, 0), [{ casterRef: 'p:mage', outcome: 'unanswered', god: 'sigmar', rite: 'blessing' }]);
});

test('fx.prayer : chaque dieu du catalogue est dans la liste fermée', () => {
  const gods = POWER_MESSAGES['fx.prayer'].fields.god;
  const missing = getAllDivineContracts().filter(row => row.deity && !gods.includes(row.deity.normalize('NFD').toLowerCase()));
  assert.deepEqual(missing.map(row => row.deity), []);
});

test('fx.prayer : le Courroux se dit, sauf évité', () => {
  const facts = wrath => ({ power: 'prayer', actorId: 'a', contract: { deity: 'Ulric', type: 'miracle' }, result: { success: false, wrath } });
  const state = { combat: { participants: [] } };
  const wrathOf = wrath => commandEffectsOf({ type: 'v5-divine-prayer', facts: facts(wrath), before: state, after: state })[0].wrath;
  assert.equal(wrathOf({ triggered: true }), true);
  assert.equal(wrathOf({ triggered: true, avoided: true }), undefined);
  assert.equal(wrathOf({ triggered: false }), undefined);
});

test('fx.attack : une attaque naturelle dit sa famille et la nature du Souffle', async () => {
  for (const [trait, key, expected] of [['Breath (Fire)', 'breath', { weapon: 'breath', element: 'fire' }], ['Web (40)', 'web', { weapon: 'web' }], ['Petrifying Gaze', 'gaze', { weapon: 'gaze' }],
    ['Vomit', 'vomit', { weapon: 'vomit' }], ['Tentacles (4)', 'tentacles', { weapon: 'tentacles' }]]) {
    const beast = v5Of(person('mage', 'ennemi', { traits: [{ name: trait }] }), { hasMomentum: true });
    const attack = weaponOf => attackEffectOf({ status: 'applied', resolution: { attack: true, hit: true, targetId: 'orc', input: { actor: beast, target: { id: 'orc', hp: 10 },
      action: { type: 'attack' }, v5: { kind: 'ranged', context: { naturalAttack: key } } } }, state: { participants: [{ id: 'orc', hp: weaponOf }] } });
    const { weapon, element } = attack(6);
    assert.deepEqual({ weapon, ...(element ? { element } : {}) }, expected, trait);
    assert.equal(attack(6).damage, 4);
    assert.equal('damage' in attack(10), ['vomit', 'tentacles'].includes(key), `${trait} : 0 Blessure`);
  }
});

test('fx.trait : Se cabrer montre le Piétinement sur sa cible ; annuler ne montre rien', async () => {
  const cheval = await setup([person('mage', 'pj', { traits: ['Size (Large)'] }), person('orc', 'ennemi', { hp: 20 })]);
  const result = await cheval.store.rearUp('mage', 'orc', { rollLocation: () => 50, damage: 6 });
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.deepEqual(of(cheval, 'fx.trait').map(({ trait, targets }) => [trait, targets]), [['trample', [{ ref: 'p:orc' }]]]);
  await cheval.store.undo();
  assert.equal(of(cheval, 'fx.trait').length, 1);
  conforme(cheval);
});

test('fx.trait : Régénération et Scission, celle-ci avant le retrait du pion', async () => {
  const troll = await setup([person('mage', 'pj'), person('orc', 'ennemi', { hp: 20, traits: [{ name: 'Régénération' }] })]);
  assert.equal((await troll.store.applyRegeneration('orc', 6)).ok, true);
  assert.deepEqual(of(troll, 'fx.trait'), [{ ref: 'p:orc', trait: 'regeneration' }]);
  await troll.store.undo();
  assert.equal(of(troll, 'fx.trait').length, 1, 'annuler ne montre rien');
  conforme(troll);

  const L23 = JSON.parse(readFileSync(new URL('../../../js/data/bestiary/L23.json', import.meta.url), 'utf8')).profiles;
  const pink = buildParticipantFromBestiary('E0-P-789', { library: L23, camp: 'ennemi', zone: 'active', idFactory: () => 'orc' });
  const horror = await setup([person('mage', 'pj'), { ...pink, hp: 0, states: [] }]);
  assert.equal((await horror.store.applySplit('orc', { loadBook: async () => L23 })).ok, true);
  const types = horror.sent.map(message => message.type);
  assert.deepEqual(of(horror, 'fx.trait'), [{ ref: 'p:orc', trait: 'split' }]);
  assert.ok(types.indexOf('fx.trait') < types.indexOf('token.remove'), types.join(' '));
  assert.equal(of(horror, 'fx.death').length, 0, 'elle se scinde, elle ne meurt pas');
  await horror.store.undo();
  await horror.store.removeParticipant('orc');
  assert.equal(of(horror, 'fx.death').length, 1, 'scission annulée, puis retrait à 0 Blessure : elle meurt');
});

test('fx.trait : sang corrosif sur les éclaboussés, renaissance du phénix', () => {
  const link = [];
  const before = { log: [], combat: { participants: [v5Of(person('p', 'pj', { traits: [{ name: 'Renaissance du phénix' }] }), { dead: true }), v5Of(person('q', 'pj'), { dead: true })] } };
  const after = { log: [{ id: 'l', actorId: 'b', detail: { kind: 'trait-effect', key: 'corrosive', hits: [{ id: 'a', amount: 3 }] } }], combat: { participants: [person('p', 'pj', { traits: [{ name: 'Renaissance du phénix' }] }), person('q', 'pj')] } };
  link.push(...commandEffectsOf({ type: 'apply-resolution', before, after }));
  assert.deepEqual(link.map(row => [row.trait, row.authorId, row.targets]), [['corrosive', 'b', [{ id: 'a' }]], ['phoenix', 'p', undefined]]);
  assert.deepEqual(commandEffectsOf({ type: 'x', before: { ...before, log: after.log }, after }).map(row => row.trait), ['phoenix'], 'une ligne déjà au journal ne rejoue pas');
  assert.deepEqual(commandEffectsOf({ type: 'import-replace', before, after }), [], 'un import ne joue rien');
});

test('fx.point : ralliement, Élan, Chance ; une correction du MJ ne se montre pas', async () => {
  const ctx = await setup([person('mage', 'pj', { kind: 'PJ' }), person('ami', 'allie'), person('orc', 'ennemi')]);
  const point = () => of(ctx, 'fx.point').map(row => [row.ref, row.point]);
  await ctx.store.setFortune('mage', 5);
  assert.deepEqual(point(), [], 'gain : rien');
  await ctx.store.setFortune('mage', 4);
  assert.deepEqual(point(), [['p:mage', 'fortune']]);
  await ctx.store.setFortune('mage', 1);
  assert.equal(point().length, 1, 'trois points d’un coup : une correction');
  const orc = ctx.store.getCombat().participants.get('orc');
  await ctx.store.updateParticipant('orc', { extensions: v5Of(orc, { hasMomentum: true }).extensions });
  await ctx.store.updateParticipant('orc', { extensions: v5Of(orc, { hasMomentum: false }).extensions });
  assert.deepEqual(point().slice(1), [['p:orc', 'momentum'], ['p:orc', 'momentum-lost']]);
  const rallied = commandEffectsOf({ type: 'rally-allies-v5', before: { log: [] }, after: { log: [{ id: 'r', actorId: 'mage', detail: { kind: 'leadership-rally', targetIds: ['ami'] } }] } });
  assert.deepEqual(rallied.map(row => [row.point, row.targets]), [['rally', [{ id: 'ami' }]]]);
  conforme(ctx);
});

test('fx.point : un point de Corruption gagné se voit pour un PJ, jamais pour un PNJ', async () => {
  const ctx = await setup([person('mage', 'pj', { kind: 'PJ' }), person('ami', 'allie'), person('orc', 'ennemi')]);
  const seen = () => of(ctx, 'fx.point').filter(row => row.point === 'corruption').map(row => row.ref);
  const set = async (id, amount) => ctx.store.setCorruptionPoints(id, amount, { reason: 'test' });
  for (const id of ['ami', 'orc', 'mage']) await set(id, 1);
  assert.deepEqual(seen(), [], 'premier solde saisi : rien');
  await set('ami', 2);
  await set('orc', 2);
  assert.deepEqual(seen(), [], 'PNJ : rien');
  await set('mage', 2);
  assert.deepEqual(seen(), ['p:mage']);
  await set('mage', 5);
  await set('mage', 1);
  assert.equal(seen().length, 1, 'correction du MJ ou points retirés : rien');
  const preview = ctx.store.previewCorruptionExposure('mage', { influence: 'moderate', exposure: 'exposure', skillId: 'skill-52_e9_73_69_73_74_61_6e_63_65-base', roll: 99, manualScore: 30, manualScoreReason: 'test', declaredSources: 'malepierre' });
  assert.equal(preview.status, 'ready', JSON.stringify(preview));
  assert.ok(preview.gainedPoints > 0);
  await ctx.store.applyCorruptionExposure('mage', preview);
  assert.equal(seen().length, 2, 'exposition ratée');
  conforme(ctx);
});

test('fx.point : l’Élan pris au combat part après la blessure du même coup', async () => {
  const ctx = await setup();
  const preview = ctx.store.previewResolution({ resolutionId: 'hit', actorId: 'mage', targetId: 'orc', roll: 25, action: { type: 'attack', attr: 'CC', base: 60, damage: 5 }, v5: { kind: 'melee' },
    defense: { base: 35, roll: 80, v5: { kind: 'melee' } } });
  assert.equal((await ctx.store.applyResolution(preview)).status, 'applied');
  const types = ctx.sent.map(message => message.type);
  assert.ok(types.includes('fx.point'), types.join(' '));
  assert.ok(types.indexOf('fx.wound') < types.indexOf('fx.point'), types.join(' '));
});

test('fx.death : un démon Instable est renvoyé', () => {
  const state = tokenStateOf(v5Of(person('orc', 'ennemi', { hp: 0 }), { dead: true, deathCause: 'unstable' }), {});
  assert.equal(state.deathCause, 'banished');
});

test('fx.point : un point temporaire dépensé se voit, expiré ou retiré non ; le Destin ne double pas la Chance', () => {
  const hero = (fate, layers = []) => ({ log: [], combat: { participants: [v5Of(person('mage', 'pj'), { fate, resourceCharacterId: 'm', divineEffects: layers })] },
    extensions: { v5: { characterResources: [] } } });
  const points = (before, after, type = 'v5-combat-action') => commandEffectsOf({ type, before, after }).map(row => row.point);
  const layer = (left, key = 'remainingTempFortune') => [{ id: 'grace', [key]: left }];
  assert.deepEqual(points(hero(2, layer(1)), hero(2, layer(0))), ['fortune']);
  assert.deepEqual(points(hero(2, layer(1, 'remainingTempFate')), hero(2, layer(0, 'remainingTempFate'))), ['fate']);
  assert.deepEqual(points(hero(2, layer(1)), hero(2)), [], 'couche retirée');
  assert.deepEqual(points(hero(2, layer(1)), hero(1, layer(0))), ['fate']);
  assert.deepEqual(points(hero(3), hero(1), 'update-participant'), [], 'correction du MJ');
  assert.deepEqual(points(hero(2), hero(1), 'sync-fiches'), [], 'lecture des fiches');
  assert.deepEqual(points(hero(2), hero(1), 'fiche-writeback-conflict'), [], 'conflit tranché pour la fiche');
});

// --- Actions sans coup porté (§9.9), venin et soif de sang ---------------------------------------------------------------

const actions = ctx => of(ctx, 'fx.action');
const skillId = name => getReferenceCatalogue().skills.find(row => row.nom === name).id;
const talented = (id, camp, name, total, extra = {}) => person(id, camp, { skills: [{ id: skillId(name), name, status: 'resolved', total }], ...extra });
/** Annuler puis rétablir : rien de plus à l'écran. */
async function mute(ctx) {
  const shown = actions(ctx).length + of(ctx, 'fx.trait').length;
  await ctx.store.undo();
  await ctx.store.redo();
  assert.equal(actions(ctx).length + of(ctx, 'fx.trait').length, shown, 'annuler et rétablir ne montrent rien');
  conforme(ctx);
}

test('fx.action : visée avec sa cible, posture défensive sans cible', async () => {
  const bow = { id: 'arc', kind: 'weapon', name: 'Arc long', category: 'Arc', damage: '+4', range: '100', keywords: [] };
  for (const [input, expected] of [[{ kind: 'aim', targetId: 'orc', weaponId: 'arc', rangedWeaponHeldConfirmed: true }, { ref: 'p:mage', action: 'aim', targets: [{ ref: 'p:orc' }] }],
    [{ kind: 'defensive', skillId: 'esq' }, { ref: 'p:mage', action: 'guard' }]]) {
    const ctx = await setup([person('mage', 'pj', { equipment: [bow], skills: [{ id: 'esq', name: 'Esquive', total: 50 }] }), person('orc', 'ennemi')]);
    const plan = ctx.store.previewV5CombatAction({ actorId: 'mage', ...input });
    assert.equal(plan.ready, true, plan.error || plan.reason);
    assert.deepEqual(actions(ctx), [], 'rien à l’aperçu');
    assert.equal((await ctx.store.applyV5CombatAction(plan)).status, 'applied');
    assert.deepEqual(actions(ctx), [expected]);
    await mute(ctx);
  }
});

test('fx.action : la recharge dit sa jauge à chaque Test, raté compris ; la commencer ne montre rien', async () => {
  const fired = consumeV5WeaponShot(createV5ReloadState({ reloadSuccesses: 4 }).state).state;
  const crossbow = { id: 'arb', kind: 'weapon', name: 'Arbalète', category: 'Arbalète', damage: '+9', range: '60', keywords: [{ id: 'recharge', parameter: '4' }], extensions: { v5: { reloadState: fired } } };
  const ctx = await setup([person('mage', 'pj', { equipment: [crossbow, { ...crossbow, id: 'autre' }],
    skills: [{ id: 'arb-skill', name: 'Projectiles (Arbalète)', group: 'Projectiles', specialization: 'Arbalète', carac: 'CT', total: 55, advances: 15 }] }), person('orc', 'ennemi')]);
  const load = async more => { const plan = ctx.store.previewV5WeaponReload({ actorId: 'mage', equipmentId: 'arb', ...more }); assert.equal(plan.ready, true, plan.error); await ctx.store.applyV5WeaponReload(plan); };
  await load({ operation: 'begin' });
  assert.deepEqual(actions(ctx), []);
  for (const roll of [31, 90, 21]) {
    await load({ operation: 'progress', roll });
    await ctx.store.nextTurn();
    await ctx.store.nextTurn();
  }
  assert.deepEqual(actions(ctx).map(row => row.progress), [{ before: 0, gain: 2, total: 4 }, { before: 2, gain: 0, total: 4 }, { before: 2, gain: 2, total: 4 }]);
  assert.ok(actions(ctx).every(row => row.ref === 'p:mage' && row.action === 'reload'));
  conforme(ctx);
});

test('fx.action : une résolution qui avance une recharge la montre ; un tir qui vide l’arme, non', () => {
  const state = v5 => ({ log: [], combat: { participants: [person('mage', 'pj', { equipment: [{ id: 'g', kind: 'weapon', extensions: { v5 } }] })] } });
  const seen = (before, after) => commandEffectsOf({ type: 'apply-resolution', before: state(before), after: state(after) }).map(row => row.progress);
  const griffon = n => ({ griffonsfootReloadProgress: n, griffonsfootReloadRequiredSuccesses: 6 });
  assert.deepEqual(seen(griffon(1), griffon(3)), [{ before: 1, gain: 2, total: 6 }]);
  assert.deepEqual(seen(griffon(3), griffon(3)), []);
  const plainState = n => ({ reloadState: { accumulatedSuccesses: n, requiredSuccesses: 4 } });
  assert.deepEqual(seen(plainState(4), plainState(0)), []);
});

test('fx.action : le pavois se plante à la seconde Action, du côté protégé', async () => {
  const pavise = getReferenceCatalogue().items.find(row => row.id === 'shield-armures-bouclier-pavois-pavise');
  const ctx = await setup([person('mage', 'pj', { equipment: [pavise] }), person('orc', 'ennemi')]);
  const plant = async () => { const plan = ctx.store.previewV5PaviseDeployment({ actorId: 'mage', equipmentId: pavise.id, direction: 'east' }); assert.equal(plan.ready, true, plan.error); await ctx.store.applyV5PaviseDeployment(plan); };
  await plant();
  assert.deepEqual(actions(ctx), [], 'première Action : il n’est pas encore planté');
  await ctx.store.nextTurn();
  await ctx.store.nextTurn();
  await plant();
  assert.deepEqual(actions(ctx), [{ ref: 'p:mage', action: 'pavise', facing: 'east' }]);
  await mute(ctx);
});

test('fx.action : à couvert quand il s’y met, pas quand il y reste ou en sort', async () => {
  const ctx = await setup();
  await ctx.store.setParticipantPosition('ami', { cover: true });
  await ctx.store.setParticipantPosition('ami', { cover: true, prone: false });
  await ctx.store.setParticipantPosition('ami', { cover: false });
  assert.deepEqual(actions(ctx), [{ ref: 'p:ami', action: 'cover' }]);
  conforme(ctx);
});

test('fx.action : se désengager, seulement si c’est réussi ; le retrait par le MJ ne montre rien', async () => {
  const fight = async v5 => {
    const ctx = await setup([v5Of(person('mage', 'pj', { skills: [{ id: skillId('Esquive'), name: 'Esquive', status: 'resolved', total: 50 }] }), v5), person('orc', 'ennemi')]);
    await ctx.store.engageParticipants('mage', 'orc');
    return ctx;
  };
  const free = await fight({ hasMomentum: true });
  await free.store.applyDisengage('mage');
  assert.deepEqual(free.store.listEngagedWith('mage'), []);
  assert.deepEqual(actions(free), [{ ref: 'p:mage', action: 'disengage', targets: [{ ref: 'p:orc' }] }]);
  await mute(free);
  const failed = await fight({});
  await failed.store.applyDisengage('mage', { actorRoll: 95, opponentRoll: 1 });
  assert.deepEqual(failed.store.listEngagedWith('mage'), ['orc']);
  assert.deepEqual(actions(failed), [], 'raté : toujours engagé');
  const gm = await fight({});
  await gm.store.disengageParticipant('mage');
  assert.deepEqual(actions(gm), []);
});

test('fx.action : fuite d’un combattant engagé, et fuite d’un Brisé (pas son Sprint)', async () => {
  const ctx = await setup([person('mage', 'pj'), person('orc', 'ennemi')]);
  await ctx.store.engageParticipants('mage', 'orc');
  await ctx.store.applyFlee('mage');
  assert.deepEqual(actions(ctx), [{ ref: 'p:mage', action: 'flee' }]);
  await mute(ctx);
  const receipts = rows => ({ log: [], combat: { participants: [] }, extensions: { v5: { brokenEscape: { receipts: rows } } } });
  const escape = action => commandEffectsOf({ type: 'v5-broken-escape', before: receipts([]), after: receipts([{ id: 'x', actorId: 'mage', action: 'hide' }, { id: 'r', actorId: 'mage', action }]) });
  assert.deepEqual(escape('flee').map(row => [row.action, row.authorId]), [['flee', 'mage']]);
  assert.deepEqual(escape('sprint'), []);
});

test('fx.action : l’intimidation désigne ceux qui prennent peur, sans cible si personne ne cède', async () => {
  for (const [rolls, targets] of [[{ roll: 11, defenseRoll: 42 }, [{ ref: 'p:orc' }]], [{ roll: 95, defenseRoll: 1 }, undefined]]) {
    const ctx = await setup([talented('mage', 'pj', 'Intimidation', 60), talented('orc', 'ennemi', 'Calme', 50)]);
    await ctx.store.applyIntimidation('mage', { targetIds: ['orc'], ...rolls });
    assert.deepEqual(actions(ctx), [{ ref: 'p:mage', action: 'intimidate', ...(targets ? { targets } : {}) }]);
    await mute(ctx);
  }
  const feared = rating => ({ log: rating > 1 ? [{ id: 'l', actorId: 'mage', detail: { targetIds: ['orc'] } }] : [], combat: { participants: [person('orc', 'ennemi', { states: [{ key: 'fear-of-talent', rating }] })] } });
  assert.deepEqual(commandEffectsOf({ type: 'intimidate-v5', before: feared(1), after: feared(3) })[0].targets, [{ id: 'orc' }], 'une Peur aggravée se montre');
});

test('fx.trait : venin sur sa cible ; soif de sang depuis la dernière proie, rien sans Blessure regagnée', async () => {
  const snake = await setup([person('mage', 'pj', { traits: [{ name: 'Venom (Average)' }] }), person('orc', 'ennemi')]);
  const poisoned = await snake.store.applyCreatureVenom('mage', 'orc');
  assert.equal(poisoned.ok, true, poisoned.message);
  assert.deepEqual(of(snake, 'fx.trait'), [{ ref: 'p:mage', trait: 'venom', targets: [{ ref: 'p:orc' }] }]);
  await mute(snake);

  const vampire = await setup([person('mage', 'ennemi', { hp: 30, traits: [{ name: 'Vampirique' }] }), person('ami', 'pj'), person('orc', 'pj')]);
  const drink = async () => { const result = await vampire.store.applyVampiricHeal('mage', { wounds: 5, viaBite: true, preyAdmissible: true }); assert.notEqual(result.ok, false, result.message); };
  await drink();
  assert.deepEqual(of(vampire, 'fx.trait'), [{ ref: 'p:mage', trait: 'drain' }], 'sans attaque au journal, l’effet reste sur lui');
  for (const targetId of ['ami', 'orc']) {
    const preview = vampire.store.previewResolution({ resolutionId: `bite-${targetId}`, actorId: 'mage', targetId, roll: 25, action: { type: 'attack', attr: 'CC', base: 60, damage: 5 }, v5: { kind: 'melee' }, defense: { base: 35, roll: 80, v5: { kind: 'melee' } } });
    assert.equal((await vampire.store.applyResolution(preview)).status, 'applied');
  }
  await drink();
  assert.deepEqual(of(vampire, 'fx.trait').slice(1), [{ ref: 'p:mage', trait: 'drain', targets: [{ ref: 'p:orc' }] }]);
  await drink();
  assert.equal(vampire.hpOf('mage'), 40);
  assert.equal(of(vampire, 'fx.trait').length, 2, 'déjà indemne : rien');
  conforme(vampire);
});

test('fx.action : une progression qui ne tient pas debout n’est pas envoyée', () => {
  assert.deepEqual(progressOf({ before: 1, gain: 2, total: 3, autre: 1 }), { before: 1, gain: 2, total: 3 });
  for (const wrong of [undefined, { before: 2, gain: 2, total: 3 }, { before: -1, gain: 1, total: 3 }, { before: 0, gain: -1, total: 3 }, { before: 0, gain: 0, total: 0 }, { before: 0.5, gain: 1, total: 3 }]) assert.equal(progressOf(wrong), null);
});
