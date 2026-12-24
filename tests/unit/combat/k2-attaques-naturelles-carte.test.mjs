// K2 : `fx.attack` dit la famille des attaques naturelles imprimées (Vomissement du Troll, L06, livre V5), lue sur le nom de l'action
// pour l'affichage seulement ; `inferNaturalAttackKey`, qui décide des dégâts, garde son comportement. Toutes les attaques réelles du
// bestiaire (V4 et V5, anglais et français) sont passées : une arme ordinaire n'est jamais prise pour une attaque naturelle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { attackEffectOf, weaponFamilyOf } from '../../../js/core/map-link.js';
import { inferNaturalAttackKey } from '../../../js/core/creature-combat.js';
import { buildParticipantFromBestiary } from '../../../js/core/bestiary-profiles.js';

const NATURAL = ['breath', 'gaze', 'web', 'vomit', 'howl', 'tentacles'];
const fold = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const family = (actor, action, kind = 'melee') => weaponFamilyOf({ input: { actor, action, v5: { kind } } });
const dir = new URL('../../../js/data/bestiary/', import.meta.url);
const books = readdirSync(dir).filter(name => name.endsWith('.json')).map(name => JSON.parse(readFileSync(new URL(name, dir), 'utf8')));

test('K2 — Vomit du Troll (L06, livre V5) : fx.attack porte weapon « vomit », les dégâts ne changent pas', () => {
  const L06 = books.find(book => book.book === 'L06');
  const troll = buildParticipantFromBestiary('E0-P-088', { library: L06.profiles, camp: 'ennemi', zone: 'active', idFactory: () => 'troll' });
  const vomit = troll.actions.find(action => action.name === 'Vomit');
  assert.ok(vomit, troll.actions.map(action => action.name).join(', '));
  const v5Troll = { ...troll, extensions: { ...troll.extensions, v5: { ...troll.extensions?.v5, bestiary: { ...troll.extensions?.v5?.bestiary, edition: 'V5' } } } };
  for (const actor of [troll, v5Troll]) {
    for (const kind of ['melee', 'ranged']) assert.equal(family(actor, vomit, kind), 'vomit', kind);
    const effect = attackEffectOf({ status: 'applied', resolution: { attack: true, hit: true, targetId: 'tir', input: { actor, action: vomit, target: { id: 'tir', hp: 12 }, v5: { kind: 'ranged' } } },
      state: { participants: [{ id: 'tir', hp: 4 }] } });
    assert.equal(effect.weapon, 'vomit');
    assert.equal(effect.damage, 8);
    assert.equal(inferNaturalAttackKey(actor, vomit), null, 'inferNaturalAttackKey garde son comportement (dégâts imprimés du livre V5)');
  }
});

test('K2 — noms des familles en anglais et en français ; une arme ordinaire ou liée à l’équipement n’en est jamais une', () => {
  const actor = { id: 'b', traits: [], equipment: [{ id: 'eq', name: 'Toile', kind: 'weapon' }], extensions: { v5: { bestiary: { edition: 'V5' } } } };
  for (const [name, expected] of [['Breath', 'breath'], ['Souffle (Feu)', 'breath'], ['Petrifying Gaze', 'gaze'], ['Regard pétrifiant', 'gaze'], ['Web (40)', 'web'], ['Toile', 'web'],
    ['Vomit', 'vomit'], ['Vomissement', 'vomit'], ['Vomi', 'vomit'], ['Ghostly Howl', 'howl'], ['Hurlement fantomatique', 'howl'],
    ['Tentacles 3', 'tentacles'], ['Tentacules', 'tentacles'], ['Tentacules 2', 'tentacles']]) assert.equal(family(actor, { type: 'attack', name }), expected, name);
  for (const name of ['Arme à une main', 'Hand Weapon', 'Regard de Mork', 'Regard vengeur', 'Souffle X', 'Bite', 'Morsure', 'Épée', 'Webbed Feet'])
    assert.equal(NATURAL.includes(family(actor, { type: 'attack', name })), false, name);
  assert.equal(family(actor, { type: 'attack', name: 'Toile', extensions: { fiche: { equipmentId: 'eq' } } }), null, 'arme liée nommée « Toile »');
  assert.equal(family(actor, { type: 'attack', name: 'Tentacules', extensions: { equipment: { id: 'x', name: 'Tentacules' } } }), null, 'arme portée par l’action');
});

test('K2 — toutes les attaques du bestiaire : famille naturelle si et seulement si le nom imprimé la donne', () => {
  const expected = name => {
    const base = fold(name).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*\d+$/, '').trim();
    return /^(tentacles?|tentacules?)$/.test(base) ? 'tentacles' : /^(vomit|vomissement|vomi)$/.test(base) ? 'vomit' : /^(breath|souffle)$/.test(base) ? 'breath'
      : /^(web|toile)$/.test(base) ? 'web' : /^(petrifying gaze|regard petrifiant)$/.test(base) ? 'gaze' : /^(ghostly howl|hurlement fantomatique)$/.test(base) ? 'howl' : null;
  };
  let seen = 0, natural = 0;
  for (const book of books) for (const profile of book.profiles || []) {
    if (!profile.attacks?.length) continue;
    let actor;
    try { actor = buildParticipantFromBestiary(profile.id, { library: book.profiles, camp: 'ennemi', zone: 'active', idFactory: () => 'x' }); } catch { continue; }
    for (const action of actor.actions || []) for (const kind of ['melee', 'ranged']) {
      const got = family(actor, action, kind), want = expected(action.name);
      seen++;
      if (want) { natural++; assert.equal(got, want, `${book.book} ${profile.name} · ${action.name}`); }
      else assert.equal(NATURAL.includes(got), false, `${book.book} ${profile.name} · ${action.name} pris pour ${got}`);
    }
  }
  assert.ok(seen > 1000 && natural > 10, `${seen} attaques, ${natural} naturelles`);
});
