// fx.attack côté Warhammer (contrat §9.3, révision du 27/11/2026, version 3 inchangée) : à partir de vraies résolutions
// (aperçu du Store, puis application), la liaison poste l'issue de l'attaque sur la carte. Règle d'issue (Livre de base V4,
// test opposé) : touché + critique → critical ; touché → hit ; défense gagnante à l'Esquive → dodged ; défense gagnante
// au Corps à corps (parade, arme ou bouclier) → parried ; tout autre non touché (raté, maladresse, tir sans défense) → miss.
// Un critique infligé malgré l'opposition perdue (double réussi) blesse la cible : il se lit critical.
// On lit le message posté sur un faux canal, rien d'autre ; branchement identique à js/main.js (Bus du Store → liaison).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';
import { getReferenceCatalogue } from '../../../js/core/reference-catalog.js';
import { createMapLink, attackOutcomeOf, attackEffectOf, weaponFamilyOf } from '../../../js/core/map-link.js';

const person = (id, extra = {}) => ({
  id, name: id, kind: 'PNJ', camp: id === 'a' ? 'pj' : 'ennemi', zone: 'active', initiative: 60,
  hp: 40, maxHp: 40, caracs: { CC: 60, CT: 60, F: 40, E: 30, I: 50, Ag: 40, Dex: 40, Int: 60, FM: 60, Soc: 60, M: 4 },
  skills: [], talents: [], prayers: [], spells: [], equipment: [], traits: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 },
  extensions: { v5: { hasMomentum: false, divine: { sin: 0 }, magic: { reserve: { type: 'winds', sl: 0 } } } },
  ...extra
});

function memoryPersistence() {
  let saved = null;
  return { async load() { return saved && structuredClone(saved); }, async saveAtomic({ state }) { saved = structuredClone(state); return { ok: true }; } };
}

/** Store réel, Bus minimal, liaison Warhammer sur un faux canal, branchés comme dans js/main.js. */
async function setup({ actor = person('a'), target = person('b') } = {}) {
  const handlers = new Map();
  const bus = { on: (event, fn) => (handlers.get(event) || handlers.set(event, new Set()).get(event)).add(fn), emit: (event, payload) => handlers.get(event)?.forEach(fn => fn(payload)) };
  const store = createStore({ persistence: memoryPersistence(), storage: null, bus });
  await store.ready;
  await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'fx-attack', turnIndex: 1 } },
    combat: { round: 1, currentActorId: 'a', order: ['a', 'b'], participants: [actor, target] } });
  const sent = [];
  const link = createMapLink({ channel: { postMessage: message => sent.push(structuredClone(message)), onmessage: null },
    getParticipants: () => store.listParticipants(), now: () => 0, setTimer: () => 0, clearTimer: () => {} });
  bus.on('resolution:applied', link.onResolutionApplied);
  bus.on('combat', link.refresh);
  bus.on('combat:update', link.refresh);
  sent.length = 0;
  const hpOf = id => store.getCombat().participants.get(id).hp;
  return { store, link, sent, hpOf, attacks: () => sent.filter(message => message.type === 'fx.attack') };
}

const melee = (id, { roll, defense, ...extra } = {}) => ({ resolutionId: id, actorId: 'a', targetId: 'b', roll,
  action: { type: 'attack', attr: 'CC', base: 60, damage: 5 }, v5: { kind: 'melee' },
  ...(defense ? { defense } : {}), ...extra });
const parry = roll => ({ base: 35, roll, v5: { kind: 'melee' } });
const shield = roll => ({ base: 35, roll, label: 'Bouclier', v5: { kind: 'melee' } });
const dodge = roll => ({ base: 35, roll, label: 'Esquive', v5: { kind: 'test' } });
const shot = (id, roll, extra = {}) => ({ resolutionId: id, actorId: 'a', targetId: 'b', roll,
  action: { type: 'attack', attr: 'CT', base: 60, damage: 5 }, v5: { kind: 'ranged' }, ...extra });

/** Aperçu puis application par le Store ; rend le résultat de l'application. */
async function play(ctx, input) {
  const preview = ctx.store.previewResolution(input);
  assert.deepEqual(preview.unresolved || [], [], `aperçu complet : ${JSON.stringify(preview.unresolved)}`);
  return ctx.store.applyResolution(preview);
}

test('fx.attack Warhammer — touché : hit, ref des deux pions, Blessures perdues chiffrées', async () => {
  const ctx = await setup();
  const result = await play(ctx, melee('hit', { roll: 25, defense: parry(80) }));
  assert.equal(result.status, 'applied');
  const lost = 40 - ctx.hpOf('b');
  assert.ok(lost > 0, 'la cible a perdu des Blessures');
  assert.deepEqual(ctx.attacks().map(message => message.payload), [{ attackerRef: 'p:a', targetRef: 'p:b', outcome: 'hit', damage: lost }]);
});

test('fx.attack Warhammer — le trait part avant le token.state et le fx.wound du même coup', async () => {
  const ctx = await setup();
  await play(ctx, melee('order', { roll: 25, defense: parry(80) }));
  const types = ctx.sent.map(message => `${message.type}:${message.payload.ref ?? message.payload.targetRef ?? ''}`);
  const attack = types.indexOf('fx.attack:p:b'), state = types.indexOf('token.state:p:b'), wound = types.indexOf('fx.wound:p:b');
  assert.ok(attack >= 0 && state >= 0 && wound >= 0, types.join(' '));
  assert.ok(attack < state && state < wound, types.join(' '));
});

test('fx.attack Warhammer — touché sur un double réussi : critical', async () => {
  const ctx = await setup();
  const result = await play(ctx, melee('crit', { roll: 22, defense: parry(80), criticalRolls: { location: 57, effect: 20 } }));
  assert.equal(result.status, 'applied');
  assert.ok(result.resolution.hit && result.resolution.critical, 'aperçu touché et critique');
  const [message] = ctx.attacks();
  assert.equal(message.payload.outcome, 'critical');
  assert.equal(message.payload.damage, 40 - ctx.hpOf('b'));
});

test('fx.attack Warhammer — critique malgré l’opposition perdue (double réussi) : la cible est blessée, critical', async () => {
  const ctx = await setup();
  const result = await play(ctx, melee('crit-lost', { roll: 44, action: { type: 'attack', attr: 'CC', base: 50, damage: 4 },
    defense: { base: 60, roll: 12, label: 'Esquive', v5: { kind: 'test' } }, criticalRolls: { location: 57, effect: 20 } }));
  assert.equal(result.status, 'applied');
  assert.equal(result.resolution.hit, false);
  assert.ok(result.resolution.critical);
  assert.ok(ctx.hpOf('b') < 40, 'le critique a coûté des Blessures');
  assert.deepEqual(ctx.attacks().map(message => message.payload.outcome), ['critical']);
});

test('fx.attack Warhammer — raté sans défense (tir) : miss, sans damage', async () => {
  const ctx = await setup();
  const result = await play(ctx, shot('miss', 85));
  assert.equal(result.status, 'applied');
  assert.equal(result.resolution.hit, false);
  assert.deepEqual(ctx.attacks().map(message => message.payload), [{ attackerRef: 'p:a', targetRef: 'p:b', outcome: 'miss' }]);
});

test('fx.attack Warhammer — maladresse : miss, et `mishap` la dit', async () => {
  const ctx = await setup();
  const result = await play(ctx, shot('fumble', 99, { v5: { kind: 'ranged', context: { fumbleRoll: 1 } } }));
  assert.equal(result.status, 'applied');
  assert.ok(result.resolution.fumble, 'aperçu de maladresse');
  assert.deepEqual(ctx.attacks().map(message => message.payload), [{ attackerRef: 'p:a', targetRef: 'p:b', outcome: 'miss', mishap: 'fumble' }]);
});

test('fx.attack Warhammer — défense de Corps à corps gagnante : parried (arme comme bouclier)', async () => {
  for (const [id, defense] of [['parry', parry(12)], ['shield', shield(12)]]) {
    const ctx = await setup();
    const result = await play(ctx, melee(id, { roll: 85, defense }));
    assert.equal(result.status, 'applied', id);
    assert.equal(result.resolution.opposition.winner, 'defender', id);
    assert.deepEqual(ctx.attacks().map(message => message.payload), [{ attackerRef: 'p:a', targetRef: 'p:b', outcome: 'parried' }], id);
  }
});

test('fx.attack Warhammer — Esquive gagnante : dodged', async () => {
  const ctx = await setup();
  const result = await play(ctx, melee('dodge', { roll: 85, defense: dodge(12) }));
  assert.equal(result.status, 'applied');
  assert.equal(result.resolution.opposition.winner, 'defender');
  assert.deepEqual(ctx.attacks().map(message => message.payload), [{ attackerRef: 'p:a', targetRef: 'p:b', outcome: 'dodged' }]);
});

test('fx.attack Warhammer — un test qui n’est pas une attaque : rien', async () => {
  const ctx = await setup();
  const result = await play(ctx, { resolutionId: 'test', actorId: 'a', targetId: 'b', roll: 25, action: { type: 'test', attr: 'FM', base: 60 } });
  assert.equal(result.status, 'applied');
  assert.deepEqual(ctx.attacks(), []);
});

test('fx.attack Warhammer — aperçu seul, aperçu périmé, application manuelle, doublon : rien de plus', async () => {
  const ctx = await setup();
  // Aperçu seul : rien.
  ctx.store.previewResolution(melee('preview', { roll: 25, defense: parry(80) }));
  assert.deepEqual(ctx.attacks(), [], 'aperçu sans application');
  // Périmé : la cible change entre l'aperçu et l'application.
  const stale = ctx.store.previewResolution(melee('stale', { roll: 25, defense: parry(80) }));
  await ctx.store.updateParticipant('b', { hp: 39 });
  ctx.sent.length = 0;
  assert.equal((await ctx.store.applyResolution(stale)).status, 'stale');
  assert.deepEqual(ctx.attacks(), [], 'stale');
  // Manuel : double réussi sans jet de localisation du critique.
  const manual = ctx.store.previewResolution(melee('manual', { roll: 22, defense: parry(80) }));
  assert.equal((await ctx.store.applyResolution(manual)).status, 'manual');
  assert.deepEqual(ctx.attacks(), [], 'manual');
  // Doublon : une seule émission par résolution.
  const once = ctx.store.previewResolution(melee('once', { roll: 25, defense: parry(80) }));
  assert.equal((await ctx.store.applyResolution(once)).status, 'applied');
  assert.equal((await ctx.store.applyResolution(once)).status, 'duplicate');
  assert.equal(ctx.attacks().length, 1, 'duplicate');
});

test('attackOutcomeOf — rien pour ce qui n’est pas une résolution d’attaque appliquée', () => {
  for (const value of [undefined, null, {}, { status: 'stale' }, { status: 'manual', resolution: { attack: true, hit: true } },
    { status: 'duplicate', resolution: { attack: true, hit: true } }, { status: 'applied', resolution: { attack: false, hit: true } }]) {
    assert.equal(attackOutcomeOf(value), null, JSON.stringify(value));
  }
});

// Précisions pour la vue joueurs (contrat §9.3, révision du 23/12/2026)
const detailsOf = ({ weapon, move, mishap, others }) => JSON.parse(JSON.stringify({ weapon, move, mishap, others }));

test('fx.attack Warhammer — la famille vient du groupe de l’arme du catalogue, jamais inventée', () => {
  const items = getReferenceCatalogue().items.filter(row => row.kind === 'weapon');
  const family = (name, kind) => {
    const item = items.find(row => row.name === name);
    assert.ok(item, `${name} au catalogue`);
    return weaponFamilyOf({ input: { v5: { kind }, action: { extensions: { fiche: { equipmentId: item.id } } }, actor: { equipment: [item] } } });
  };
  for (const [name, expected] of [['Arc long (2M)', 'arrow'], ['Arbalète (2M)', 'arrow'], ['Pistolet', 'powder'], ['Arquebuse à répétition (2M)', 'volley'],
    ['Hache de lancer', 'thrown'], ['Bombe', 'bomb'], ['Lasso (2M)', 'net'], ['Fronde', 'sling']]) assert.equal(family(name, 'ranged'), expected, name);
  for (const [name, expected] of [['Épée', null], ['Mains nues', 'brawl'], ['Fouet', 'whip'], ['Filet', 'net'], ['Hallebarde-Fusil (2M)', null]]) assert.equal(family(name, 'melee'), expected, name);
  assert.equal(weaponFamilyOf({ input: { v5: { kind: 'ranged' }, action: {}, actor: {} } }), null, 'attaque sans arme liée');
  assert.equal(weaponFamilyOf({ grapple: { ready: true }, input: { v5: { kind: 'melee' } } }), 'brawl', 'empoignade');
});

test('fx.attack Warhammer — charge et arme liée, par le Store', async () => {
  const fists = { ...structuredClone(getReferenceCatalogue().items.find(row => row.name === 'Mains nues')), id: 'poings' };
  const ctx = await setup({ actor: person('a', { equipment: [fists] }) });
  const input = melee('charge', { roll: 25, defense: parry(80) });
  await play(ctx, { ...input, action: { ...input.action, extensions: { fiche: { equipmentId: 'poings' } } }, v5: { kind: 'melee', charging: true } });
  assert.deepEqual(ctx.attacks().map(message => detailsOf(message.payload)), [{ weapon: 'brawl', move: 'charge' }]);
});

test('fx.attack Warhammer — Explosion : l’autre victime part avec les Blessures qu’elle a perdues', async () => {
  const ctx = await setup();
  await ctx.store.addParticipant(person('c', { zone: 'active' }));
  ctx.sent.length = 0;
  await play(ctx, shot('blast', 21, { attackContext: { ranged: true }, action: { type: 'attack', attr: 'CT', base: 60, damage: 8, qualities: [{ id: 'explosion', parameter: '3' }] },
    v5: { kind: 'ranged', context: { explosionTargetIds: ['b', 'c'], explosionLocationRollsById: { c: 35 } } } }));
  const lost = 40 - ctx.hpOf('c');
  assert.ok(lost > 0);
  assert.deepEqual(ctx.attacks().map(message => detailsOf(message.payload)), [{ others: [{ ref: 'p:c', damage: lost }] }]);
});

test('fx.attack Warhammer — Tourbillon et arme qui éclate, lus sur la résolution', () => {
  const effect = (extra, input = {}) => detailsOf(attackEffectOf({ status: 'applied', state: { participants: [] },
    resolution: { attack: true, hit: false, targetId: 'b', input: { actor: { id: 'a' }, v5: { kind: 'melee' }, ...input }, ...extra } }));
  assert.deepEqual(effect({}, { combatPrelude: { whirlwind: { active: true } }, v5: { kind: 'melee', charging: true } }), { move: 'sweep' });
  assert.deepEqual(effect({ fumble: {}, combatFailure: { effects: [{ type: 'weapon-explosion', targetId: 'a' }] } }), { mishap: 'explosion' });
  assert.deepEqual(effect({ fumble: {}, combatFailure: { effects: [{ type: 'weapon-explosion', targetId: 'b' }] } }), { mishap: 'fumble' }, 'l’arme du défenseur ne se montre pas chez l’attaquant');
});

test('fx.attack — le protocole omet une précision hors contrat et une cible sans pion, le coup part', async () => {
  const ctx = await setup();
  ctx.link.attack({ attackerId: 'a', targetId: 'b', outcome: 'hit', weapon: 'Arc long', move: 'saut', mishap: 'explosion', others: [{ id: 'fantome' }, { id: 'a' }, null] });
  assert.deepEqual(ctx.attacks().map(message => message.payload), [{ attackerRef: 'p:a', targetRef: 'p:b', outcome: 'hit', mishap: 'explosion' }]);
});

test('fx.attack Warhammer — attaque naturelle nommée par la partie du corps, la première citée l’emporte', () => {
  const natural = (name, more = {}) => weaponFamilyOf({ hit: true, input: { v5: { kind: 'melee' }, action: { name, ...more }, actor: { traits: [] }, target: {} } });
  for (const [name, expected] of [['Griffes +7', 'claws'], ['Sickle Claws', 'claws'], ['Morsure +6', 'bite'], ['Fanged Maw', 'bite'], ['Cornes', 'horns'], ['Queue épineuse', 'tail'], ['Tongue Attack', 'whip'],
    ['Claws and Teeth', 'claws'], ['Teeth and Claws', 'bite'], ['Chill Grasp', 'chill'], ['Engloutissement', 'engulf'], ['Tentacules 2', 'tentacles'], ['Épée', null], ['Clawhammer', null]]) assert.equal(natural(name), expected, name);
  assert.equal(natural('Griffes', { extensions: { fiche: { equipmentId: 'gant' } } }), null, 'une arme liée n’est pas une partie du corps');
});

test('fx.attack Warhammer — Engloutissement : au contact, touché, cible pas plus grande, Tailles connues', () => {
  const sized = (size, traits = []) => ({ id: size || 'inconnue', traits: [...traits, ...(size ? [{ name: `Size (${size})` }] : [])] });
  const eat = ({ hit = true, kind = 'melee', from = 'Large', to = 'Average', trait = 'Engulf', action = { name: 'Weapon' } } = {}) =>
    weaponFamilyOf({ hit, input: { v5: { kind }, action, actor: sized(from, [{ name: trait }]), target: sized(to) } });
  assert.equal(eat(), 'engulf');
  assert.equal(eat({ to: 'Large' }), 'engulf', 'même Taille');
  assert.equal(eat({ to: '' }), 'engulf', 'cible sans Taille : Moyenne');
  assert.equal(eat({ trait: 'Engloutissement' }), 'engulf');
  assert.equal(eat({ to: 'Enormous' }), null, 'plus grande');
  assert.equal(eat({ hit: false }), null, 'raté');
  assert.equal(eat({ kind: 'ranged' }), null, 'à distance');
  assert.equal(eat({ trait: 'Armour' }), null, 'sans le Trait');
  assert.equal(eat({ from: '' }), null, 'Taille de la créature supposée');
  assert.equal(eat({ action: { name: 'Épée', extensions: { fiche: { equipmentId: 'x' } } } }), null, 'avec une arme');
});
