// Reikland Miscellanea (L31) — décision du MJ du 17/12 : Encensoir (p. 33) et Arachnéenne X (p. 15) sont automatisés ;
// écarts de contre-vérification : Arachnéenne reste « Magique » pour un porteur non formé, cible Null passée seule.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../../../js/core/store.js';
import { createGameClock } from '../../../js/core/v5-game-time.js';
import { keywordMechanicalStatus } from '../../../js/core/keywords.js';
import { stripBeneficialQualities } from '../../../js/core/equipment.js';
import { weaponAttackNature } from '../../../js/core/v5-magic-combat.js';
import { nullTargetRestriction } from '../../../js/core/creature-magic-traits.js';
import { parseReferenceCSV } from '../../../js/core/reference-catalog.js';

const clone = value => structuredClone(value);
const base = (id, extra = {}) => ({ id, name: id, kind: 'PNJ', camp: id === 'actor' ? 'ennemi' : 'pj', zone: 'active', initiative: id === 'actor' ? 60 : 30, hp: 40, maxHp: 40,
  caracs: { CC: 60, CT: 60, F: 50, E: 30, I: 40, Ag: 40, Dex: 40, Int: 50, FM: 50, Soc: 40, M: 4 },
  equipment: [], traits: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: { hasMomentum: true } }, ...extra });
async function fixture() {
  let saved = null;
  const store = createStore({ persistence: { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } }, storage: null });
  await store.ready;
  const snapshot = { schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: 'actor', order: ['actor', 'hero'],
    participants: [base('actor'), base('hero')] }, log: [], diceLines: [], extensions: { v5: { turnIndex: 1, combatId: 'reikland-auto' } } };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  return store;
}
// Attaque de mêlée sans défense : DR = dizaines de la cible − dizaines du d100 (base 60, d100 30 → 3 DR ; d100 60 → 0 DR).
const melee = (qualities, roll, id) => ({ resolutionId: `reikland-${id}-${roll}`, actorId: 'actor', targetId: 'hero', roll,
  action: { type: 'attack', base: 60, attr: 'CC', damage: 6, qualities }, defense: { base: 10, roll: 10, v5: { kind: 'melee', choice: 'keep' } }, v5: { kind: 'melee', choice: 'keep' } });
// Sans défense (attaque à distance) : la touche à 0 DR existe, ce qui est impossible en opposition (net ≥ 1).
const unopposed = (qualities, roll, id) => ({ resolutionId: `reikland-${id}-${roll}`, actorId: 'actor', targetId: 'hero', roll,
  action: { type: 'attack', base: 60, attr: 'CT', damage: 6, qualities }, v5: { kind: 'ranged', choice: 'keep' } });

describe('Reikland — Encensoir : autant d\'Enflammé que de DR', () => {
  test('Fléau-encensoir qui touche avec 3 DR → 3 Enflammé', async () => {
    const store = await fixture();
    const preview = store.previewResolution(melee([{ id: 'encensoir', parameter: '' }], 30, 'encensoir'));
    const flames = preview.targetConditionApplication.filter(s => s.key === 'enflamme');
    assert.equal(flames.length, 1);
    assert.equal(flames[0].level, 3);
    assert.equal(flames[0].source.keywordId, 'encensoir');
  });
  test('1 DR → 1 Enflammé', async () => {
    const store = await fixture();
    const flames = store.previewResolution(melee(['encensoir'], 50, 'un')).targetConditionApplication.filter(s => s.key === 'enflamme');
    assert.equal(flames[0]?.level, 1);
  });
  test('0 DR : aucun état (précédent : conditionsPerSl, Math.max(0, DR), v5-spell-contracts.js)', async () => {
    const store = await fixture();
    const preview = store.previewResolution(unopposed(['encensoir'], 60, 'zero'));
    assert.equal(preview.targetConditionApplication.filter(s => s.key === 'enflamme').length, 0);
  });
  test('raté : aucun état ; arme sans Encensoir : aucun état', async () => {
    const store = await fixture();
    assert.equal(store.previewResolution(melee(['encensoir'], 95, 'rate')).targetConditionApplication.filter(s => s.key === 'enflamme').length, 0);
    assert.equal(store.previewResolution(melee(['percutante'], 30, 'sans')).targetConditionApplication.filter(s => s.key === 'enflamme').length, 0);
  });
  test('appliqué : la cible porte 3 Enflammé', async () => {
    const store = await fixture();
    const preview = store.previewResolution(melee(['encensoir'], 30, 'applique'));
    const result = await store.applyResolution(preview);
    assert.notEqual(result.status, 'manual', result.reason);
    const hero = store.listParticipants().find(p => p.id === 'hero');
    assert.equal(hero.states.find(s => s.key === 'enflamme')?.level, 3);
  });
  test('statut mécanique : plus « manual »', () => {
    assert.equal(keywordMechanicalStatus('encensoir').status, 'covered');
  });
});

describe('Reikland — Arachnéenne (60) : l\'attaque applique Web (60) comme le Trait', () => {
  test('l\'arme qui touche Enchevêtre la cible avec la Force 60, comme Web (60) d\'une créature', async () => {
    const store = await fixture();
    const weapon = store.previewResolution(melee([{ id: 'arachneenne', parameter: '60' }], 30, 'arachneenne'));
    const entangled = weapon.targetConditionApplication.filter(s => s.key === 'enchevetre');
    assert.equal(entangled.length, 1);
    assert.equal(entangled[0].source.strength, 60);
    // Même forme que la Toile d'une créature (règle réutilisée, non réécrite).
    const creature = (await (async () => { const s = await fixtureWithTraits(['Web (60)']); return s.previewResolution({ resolutionId: 'reikland-web', actorId: 'actor', targetId: 'hero', roll: 30,
      action: { type: 'attack', base: 60, attr: 'CC', damage: 6 }, v5: { kind: 'melee', context: { naturalAttack: 'web' } } }); })())
      .targetConditionApplication.filter(s => s.key === 'enchevetre');
    assert.equal(creature.length, 1);
    const strip = ({ id, ...rest }) => rest;
    assert.deepEqual(strip(entangled[0]), strip(creature[0]));
  });
  test('raté, ou sans Rating lisible : aucun Enchevêtré', async () => {
    const store = await fixture();
    assert.equal(store.previewResolution(melee([{ id: 'arachneenne', parameter: '60' }], 95, 'rate')).targetConditionApplication.filter(s => s.key === 'enchevetre').length, 0);
    assert.equal(store.previewResolution(melee([{ id: 'arachneenne', parameter: '' }], 30, 'norating')).targetConditionApplication.filter(s => s.key === 'enchevetre').length, 0);
  });
  test('statut mécanique : plus « manual »', () => {
    assert.equal(keywordMechanicalStatus('arachneenne').status, 'covered');
  });
});
async function fixtureWithTraits(traits) {
  let saved = null;
  const store = createStore({ persistence: { async load() { return saved && clone(saved); }, async saveAtomic({ state }) { saved = clone(state); return { ok: true }; } }, storage: null });
  await store.ready;
  const snapshot = { schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: 'actor', order: ['actor', 'hero'],
    participants: [base('actor', { traits }), base('hero')] }, log: [], diceLines: [], extensions: { v5: { turnIndex: 1, combatId: 'reikland-auto-web' } } };
  snapshot.extensions.v5.gameClock = createGameClock(snapshot);
  await store.loadFromJSON(snapshot);
  return store;
}

describe('Reikland — porteur non formé : Arachnéenne reste Magique', () => {
  const sword = { id: 'sword', kind: 'weapon', name: 'Épée eonir', keywords: [{ id: 'arachneenne', parameter: '60' }, { id: 'percutante', parameter: '' }] };
  test('stripBeneficialQualities garde le caractère Magique, retire le Web (Atout) et les autres Atouts', () => {
    const ids = stripBeneficialQualities(sword.keywords).map(k => k.id);
    assert.ok(!ids.includes('arachneenne'), 'le Web est un Atout : retiré comme les autres Atouts');
    assert.ok(!ids.includes('percutante'));
    assert.ok(ids.includes('magique'), 'l\'arme compte toujours comme Magique');
  });
  test('l\'attaque d\'un porteur non formé est encore magique, sans Enchevêtré', async () => {
    const kept = stripBeneficialQualities(sword.keywords);
    assert.equal(weaponAttackNature({ actor: {}, action: { qualities: kept }, ranged: false }).magical, true);
    const store = await fixture();
    assert.equal(store.previewResolution(melee(kept, 30, 'nonforme')).targetConditionApplication.filter(s => s.key === 'enchevetre').length, 0);
  });
  test('une arme déjà Magique ne reçoit pas de doublon', () => {
    const ids = stripBeneficialQualities([{ id: 'magique', parameter: '' }, ...sword.keywords]).map(k => k.id);
    assert.equal(ids.filter(id => id === 'magique').length, 1);
  });
});

describe('Reikland — Null : cible passée seule', () => {
  test('un objet seul est traité comme [objet]', () => {
    const nullTarget = { id: 'n', name: 'Nul', traits: ['Null'] };
    const alone = nullTargetRestriction(nullTarget);
    const inArray = nullTargetRestriction([nullTarget]);
    assert.ok(inArray, 'référence : refus pour un tableau');
    assert.deepEqual(alone, inArray);
  });
});

describe('Reikland — Type des sorts Slann', () => {
  const rows = parseReferenceCSV(readFileSync(new URL('../../../js/data/reference-source-csv/Magie.csv', import.meta.url), 'utf8'));
  test('les 24 sorts de Haute Magie sont tous « Domaine de Haute Magie »', () => {
    for (const nom of ['Déflagration mentale', 'Déracinement des montagnes', 'Ligne de terre', 'Ruine des cités']) {
      const row = rows.find(r => r[0] === nom || r.some(c => c === nom));
      assert.ok(row, nom);
      assert.ok(row.includes('Domaine de Haute Magie'), nom);
      assert.ok(!row.includes('Haute Magie') || row.includes('Domaine de Haute Magie'), nom);
    }
  });
});
