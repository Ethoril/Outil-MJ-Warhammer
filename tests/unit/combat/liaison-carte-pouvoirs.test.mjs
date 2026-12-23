// fx.spell côté Warhammer (contrat §9.4) : de vrais sorts, focalisations et dissipations appliqués par le Store, lus sur un faux canal.
// Branchement identique à js/main.js : `power:applied` (Store) → liaison.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { createMapLink } from '../../../js/core/map-link.js';
import { spellFormOf, spellDomainOf, miscastSeverityOf } from '../../../js/core/map-link-effects.js';
import { POWER_MESSAGES } from '../../../js/core/map-link-protocol.js';
import { getAllSpellContracts, getSpellContract } from '../../../js/core/v5-spell-contracts.js';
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
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'fx-spell', turnIndex: 1 } },
    combat: { round: 1, currentActorId: 'mage', order: people.map(row => row.id), participants: people } });
  const sent = [];
  const link = createMapLink({ channel: { postMessage: message => sent.push(structuredClone(message)), onmessage: null },
    getParticipants: () => store.listParticipants(), now: () => 0, setTimer: () => 0, clearTimer: () => {} });
  bus.on('power:applied', link.onPowerApplied);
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
