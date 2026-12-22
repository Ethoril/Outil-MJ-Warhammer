// Gabarits du bestiaire (livre de base V5, p. 353-354) : valeurs du livre, calcul, choix du MJ, copie dans la Réserve par le vrai Store.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../../../js/core/store.js';
import { Profile } from '../../../js/core/models.js';
import { applyBestiaryTemplates, buildTemplatedReserveProfile, completeSelection, loreChannelling, templateChoices, templatedRecord } from '../../../js/core/bestiary-templates.js';
import { optionalCandidates, readOptionalChoices } from '../../../js/core/optional-traits.js';
import { exportProfilesJson } from '../../../js/core/json-profile-export.js';
import { parseProfileJson } from '../../../js/core/json-profile-import.js';

const book = id => JSON.parse(readFileSync(new URL(`../../../js/data/bestiary/${id}.json`, import.meta.url), 'utf8')).profiles;
const L06 = book('L06');
const named = name => L06.find(row => row.name === name);
const [GOR, UNGOR, CLANRAT] = ['Gor', 'Ungor', 'Clanrat'].map(named);
const template = name => L06.find(row => row.kind === 'template' && row.name === name);
const skillOf = (record, nameFr) => record.skills.find(row => row.nameFr === nameFr)?.value;
const apply = (base, name, selection = {}) => applyBestiaryTemplates(base, template(name), { selections: { [template(name).id]: selection } });
const BEASTS = { lore: ['beasts'], 'skill:Channelling (Any)': ['Focalisation (Ghur)'] };

// Relu dans le livre, p. 353 (cinq premiers) et p. 354.
const PRINTED = {
  Lieutenant: [{ CC: 20, CT: 20, F: 20, E: 20, I: 20, Ag: 20, FM: 20, Soc: 10 },
    { Cool: 15, Dodge: 15, Intimidate: 15, Leadership: 15, 'Lore (Warfare)': 10, 'Melee (Any Two)': 15, Perception: 15 },
    ['Combat Aware', 'Combat Reflexes', 'Furious Assault', 'Inspiring', 'Resolute', 'War Leader']],
  Commander: [{ CC: 30, CT: 30, F: 20, E: 20, I: 30, Ag: 20, FM: 30, Soc: 15 },
    { Cool: 20, Dodge: 20, Intimidate: 20, Leadership: 30, 'Lore (Warfare)': 20, 'Melee (Any Two)': 20, Perception: 20 },
    ['Combat Aware', 'Combat Reflexes', 'Furious Assault', 'Inspiring', 'Luck', 'Resolute', 'Unshakeable', 'War Leader']],
  Soldier: [{ CC: 10, F: 10, E: 10, FM: 10 }, { Cool: 10, Dodge: 10, 'Melee (Basic or Polearm)': 10 }, []],
  Skirmisher: [{ CT: 10, I: 10, Ag: 10, FM: 10 }, { Dodge: 10, 'Ranged (Bow, Sling, or Throwing)': 10, 'Stealth (Rural or Underground)': 10 }, []],
  Elite: [{ CC: 15, F: 15, E: 15, I: 15, FM: 15 }, { Cool: 15, Dodge: 15, Intimidate: 10, Leadership: 5, 'Melee (Any Two)': 15, Perception: 15 },
    ['Combat Aware', 'Combat Reflexes', 'Resolute']],
  Spellcaster: [{ I: 10, Int: 10, FM: 10 },
    { 'Channelling (Any)': 10, Cool: 10, Dodge: 10, Intuition: 10, 'Language (Magick)': 15, 'Melee (Basic or Polearm)': 10, Perception: 10 },
    ['Aethyric Attunement or Instinctive Diction', 'Arcane Magic (Any) or Chaos Magic (Any)', 'Petty Magic', 'Second Sight']],
  'Spellcaster Lord': [{ CC: 10, I: 20, Ag: 15, Int: 30, FM: 20, Soc: 10 },
    { 'Channelling (Any)': 20, Cool: 20, Dodge: 20, Intuition: 20, 'Language (Magick)': 20, Leadership: 10, 'Melee (Basic or Polearm)': 10, Perception: 20 },
    ['Aethyric Attunement', 'Arcane Magic (Any) or Chaos Magic (Any)', 'Instinctive Diction 2', 'Luck', 'Magical Sense', 'Menacing', 'Petty Magic', 'Second Sight', 'Sixth Sense']]
};

for (const [name, [modifiers, skills, talents]] of Object.entries(PRINTED)) test(`p. 353-354, ${name} : modificateurs, compétences et Talents du livre`, () => {
  const row = template(name);
  assert.deepEqual(row.modifiers, modifiers);
  assert.deepEqual(Object.fromEntries(row.skills.map(skill => [skill.name, skill.value])), skills);
  assert.deepEqual((row.talents || []).map(talent => `${talent.name}${talent.rank > 1 ? ` ${talent.rank}` : ''}`), talents);
});

test('exemples du livre : mêmes caractéristiques et mêmes Blessures (p. 352, 354-356)', () => {
  const same = (record, example, except = []) => {
    for (const [key, value] of Object.entries(named(example).stats)) if (!except.includes(key)) assert.equal(record.stats[key], value, `${example} ${key}`);
    assert.equal(record.wounds, named(example).wounds, `${example} Blessures`);
  };
  // Le livre imprime Ag 45 (Vermine de choc) et Dex 35 (Ungrakk), que le gabarit ne donne pas.
  same(apply(CLANRAT, 'Elite').record, 'Stormvermin', ['Ag']);
  same(apply(GOR, 'Commander').record, 'Ungrakk — Gor Beastlord (Commander)', ['Dex']);
  same(apply(GOR, 'Spellcaster', BEASTS).record, 'Swilegrakk — Bray Shaman (Spellcaster)');
  same(apply(UNGOR, 'Skirmisher').record, 'Guzgog — Ungor Skirmisher');
});

test('compétences et attaques suivent la caractéristique, puis le bonus ; compétence absente : caractéristique modifiée + bonus', () => {
  const { record } = apply(GOR, 'Commander');
  assert.equal(skillOf(record, 'Corps à corps (Base)'), 45 + 30 + 20);
  assert.equal(skillOf(record, 'Corps à corps (Deux mains)'), 65 + 20);
  assert.equal(skillOf(record, 'Calme'), 60 + 20);
  assert.equal(skillOf(record, 'Commandement'), 25 + 30);
  const [weapon, horns] = record.attacks;
  assert.deepEqual([weapon.value, weapon.damage], [95, 9], 'arme : sa compétence ; dégâts 7 + 2 de BF (p. 355 : +9)');
  assert.deepEqual([horns.value, horns.damage], [65, 9], 'Cornes : CC seule (p. 355 : 65/+9)');
  // Un tir suit la CT et sa compétence ; ses dégâts ne changent pas.
  const bow = apply(UNGOR, 'Skirmisher').record.attacks.find(row => row.rangeYards);
  assert.deepEqual([bow.value, bow.damage], [40 + 10 + 10, 6]);
});

test('choix du livre : Corps à corps, domaine, Talent, sorts ; refus en clair', () => {
  const caster = template('Spellcaster');
  const choices = templateChoices(GOR, caster, BEASTS);
  assert.deepEqual(choices.filter(row => row.kind === 'select').map(row => row.key), ['skill:Channelling (Any)', 'skill:Melee (Basic or Polearm)', 'talent:Aethyric Attunement or Instinctive Diction', 'lore']);
  assert.deepEqual([choices.find(row => row.key === 'petty').max, choices.find(row => row.key === 'spells').max], [3, 3]);
  assert.deepEqual(templateChoices(GOR, template('Spellcaster Lord'), BEASTS).filter(row => row.max).map(row => row.max), [6, 9]);
  assert.equal(loreChannelling('beasts'), 'Focalisation (Ghur)');
  assert.match(apply(GOR, 'Spellcaster').errors.join(' '), /Domaine de magie : à choisir/);
  const petty = choices.find(row => row.key === 'petty').options.slice(0, 4).map(row => row.value);
  assert.match(apply(GOR, 'Spellcaster', { ...BEASTS, petty }).errors.join(' '), /Magie mineure \(3 au plus\) : 4 choisis/);
  assert.match(apply(GOR, 'Elite', { 'skill:Melee (Any Two)': ['Corps à corps (Base)', 'Corps à corps (Base)'] }).errors.join(' '), /2 choix différents attendus/);
  assert.match(apply(GOR, 'Spellcaster', { ...BEASTS, spells: ['Sort inventé'] }).errors.join(' '), /absent de la liste/);
  const { record } = apply(GOR, 'Spellcaster', { ...BEASTS, 'talent:Aethyric Attunement or Instinctive Diction': ['Instinctive Diction'], 'skill:Melee (Basic or Polearm)': ["Corps à corps (Armes d'hast)"] });
  assert.deepEqual(record.talents.map(row => row.nameFr), ['Diction instinctive', 'Magie des Arcanes (Ghur)', 'Magie mineure', 'Seconde vue']);
  assert.equal(skillOf(record, 'Focalisation (Ghur)'), 40 + 10);
  assert.equal(skillOf(record, "Corps à corps (Armes d'hast)"), 35 + 10);
  assert.equal(skillOf(record, 'Corps à corps (Base)'), 45, 'compétence non choisie : inchangée');
  assert.equal(apply(GOR, 'Spellcaster', { lore: ['nurgle'] }).record.talents[1].nameFr, 'Magie du Chaos (Nurgle)');
});

test('Blessures : seulement où le livre le dit ; Tribes and Tribulations p. 16 les recalcule, les Trolls p. 88-89 non', () => {
  const L12 = book('L12');
  const chief = applyBestiaryTemplates(GOR, L12.find(row => row.id === 'E0-P-408')).record;
  assert.equal(chief.wounds, 14 + 2 + 2 + 2, 'F 50, E 55, FM 55');
  const troll = applyBestiaryTemplates(L12.find(row => row.id === 'E0-P-403'), L12.find(row => row.id === 'E0-P-448'));
  assert.match(troll.reminders.join(' '), /n’imprime rien sur les Blessures/);
});

test('les 44 gabarits s’appliquent, chaque choix rempli, sans toucher au profil d’origine', () => {
  const base = structuredClone(GOR), before = JSON.stringify(base);
  const all = ['L06', 'L09', 'L12', 'L13', 'L19'].flatMap(book).filter(row => row.kind === 'template');
  assert.equal(all.length, 44);
  for (const row of all) {
    let selection = templateChoices(base, row).some(choice => choice.key === 'lore') ? { lore: ['fire'] } : {};
    selection = completeSelection(base, row, selection);
    for (const choice of templateChoices(base, row, selection)) if (choice.count) selection[choice.key] = [...new Set([...selection[choice.key], ...choice.options.map(option => option.value)])].slice(0, choice.count);
    const result = buildTemplatedReserveProfile(base, row, { selection });
    assert.deepEqual(result.errors, [], row.id);
    assert.ok(result.changes.length, row.id);
    assert.ok(!result.profile.skills.some(skill => /\bany\b|\bor\b/i.test(skill.name)), row.id);
  }
  assert.equal(JSON.stringify(base), before);
});

// ── Vrai Store ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const memory = () => { let saved = null; return { async load() { return saved && structuredClone(saved); }, async saveAtomic({ state }) { saved = structuredClone(state); return { ok: true }; } }; };
const open = async persistence => { const store = createStore({ persistence, storage: null }); await store.ready; return store; };
const facts = profile => ({ name: profile.name, hp: profile.hp, maxHp: profile.maxHp, caracs: profile.caracs, skills: profile.skills.map(row => [row.name, row.total]), talents: profile.talents.map(row => row.name), spells: (profile.spells || []).map(row => row.nom), notes: profile.notes, lines: profile.diceLines.map(row => [row.note || row.name, row.base, row.damage]) });

test('Store : la copie va dans la Réserve, s’annule en une fois, survit au rechargement et à l’export/import, puis entre en rencontre', async () => {
  const disk = memory(), store = await open(disk);
  const petty = templateChoices(GOR, template('Spellcaster')).find(row => row.key === 'petty').options.slice(0, 2).map(row => row.value);
  const spell = templateChoices(GOR, template('Spellcaster'), BEASTS).find(row => row.key === 'spells').options[0].value;
  const { profile } = buildTemplatedReserveProfile(GOR, template('Spellcaster'), { selection: { ...BEASTS, petty, spells: [spell], equipment: ['armour:Light Armour'] }, group: 'Bestiaire' });
  await store.addProfile(new Profile(profile));
  const [copy] = store.listProfiles();
  assert.deepEqual([copy.name, copy.group, copy.hp, copy.caracs.FM], ['Gor (Lanceur de sorts)', 'Bestiaire', 15, 40]);
  await store.undo();
  assert.equal(store.listProfiles().length, 0);
  await store.redo();
  const wanted = facts(store.listProfiles()[0]);
  assert.deepEqual(wanted.spells, [...petty, spell]);
  await store.whenIdle?.();

  assert.deepEqual(facts((await open(disk)).listProfiles()[0]), wanted, 'rechargement');
  const other = await open(memory());
  await other.loadFromJSON(JSON.parse(store.getFullJSON()));
  assert.deepEqual(facts(other.listProfiles()[0]), wanted, 'export et import de la séance');
  const parsed = parseProfileJson(exportProfilesJson(store.listProfiles()[0]));
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.status, 'ready');
  const third = await open(memory());
  await third.addProfile(new Profile(parsed.profiles[0]));
  const imported = facts(third.listProfiles()[0]);
  for (const key of ['name', 'hp', 'caracs', 'spells', 'notes', 'lines']) assert.deepEqual(imported[key], wanted[key], `JSON du profil : ${key}`);
  // L'import des fiches écrit « Focalisation » sans le Vent, comme pour un profil imprimé (Swilegrakk) : comparaison par identifiant.
  for (const row of store.listProfiles()[0].skills) assert.equal(third.listProfiles()[0].skills.find(other => other.id === row.id)?.total, row.total, `JSON du profil : ${row.name}`);

  await other.addProfilesToCombat([other.listProfiles()[0].id], { zone: 'active' });
  const [fighter] = other.listParticipants();
  assert.deepEqual([fighter.name, fighter.maxHp, fighter.caracs.Int, fighter.armor.body], ['Gor (Lanceur de sorts)', 15, 30, 1]);
});

test('Traits optionnels d’une copie : l’attaque facultative garde la valeur du gabarit', async () => {
  const { profile } = buildTemplatedReserveProfile(UNGOR, template('Skirmisher'), { selection: { equipment: ['attack:Shortbow and Arrows'] } });
  assert.equal(profile.extensions.v5.optionalChoices.attacks[0].actions[0].base, 60);
  const record = await templatedRecord(UNGOR, profile.extensions.v5.bestiary, async id => book(id));
  assert.equal(record.attacks.find(row => row.optional).value, 60);
  assert.ok(optionalCandidates(record, readOptionalChoices(profile)).some(row => row.kind === 'attack' && row.checked));
  assert.equal(await templatedRecord(UNGOR, {}, async () => []), UNGOR);
});
