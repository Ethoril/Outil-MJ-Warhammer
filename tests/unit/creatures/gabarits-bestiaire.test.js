// Gabarits du bestiaire (livre de base V5, p. 353-354) : valeurs du livre, calcul, choix du MJ, copie dans la Réserve par le vrai Store.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStore } from '../../../js/core/store.js';
import { Profile } from '../../../js/core/models.js';
import { applyBestiaryTemplates, buildTemplatedReserveProfile, completeSelection, loreChannelling, templateChoices, templatedRecord, templateRefusal } from '../../../js/core/bestiary-templates.js';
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

test('Blessures : Tribes and Tribulations p. 16 les recalcule ; Trolls : Cragtooth 80 (p. 92) et Sog’Kog 76 (p. 108) ; sinon gardées', () => {
  const L12 = book('L12');
  const chief = applyBestiaryTemplates(GOR, L12.find(row => row.id === 'E0-P-408')).record;
  assert.equal(chief.wounds, 14 + 2 + 2 + 2, 'F 50, E 55, FM 55');
  const troll = (...ids) => applyBestiaryTemplates(L12.find(row => row.id === 'E0-P-403'), ids.map(id => L12.find(row => row.id === id))).record;
  assert.equal(troll('E0-P-442', 'E0-P-446').wounds, 80, 'Old Stone Troll');
  assert.equal(troll('E0-P-444', 'E0-P-448').wounds, 76, 'Hulking Chaos Troll');
  const plain = applyBestiaryTemplates(GOR, book('L09').find(row => row.id === 'E0-P-338'));
  assert.equal(plain.record.wounds, GOR.wounds);
  assert.match(plain.reminders.join(' '), /n’imprime rien sur les Blessures/);
});

test('43 gabarits sur 44 s’appliquent, chaque choix rempli, sans toucher au profil d’origine ; la Mégère troll n’est pas proposée', () => {
  const troll = book('L12').find(row => row.id === 'E0-P-403');
  const all = ['L06', 'L09', 'L12', 'L13', 'L19'].flatMap(book).filter(row => row.kind === 'template');
  assert.equal(all.length, 44);
  assert.deepEqual(all.filter(row => templateRefusal(GOR, row) && templateRefusal(troll, row)).map(row => row.id), ['E0-P-449']);
  assert.deepEqual(all.filter(row => templateRefusal(GOR, row)).map(row => row.id), ['E0-P-442', 'E0-P-443', 'E0-P-444', 'E0-P-445', 'E0-P-446', 'E0-P-447', 'E0-P-448', 'E0-P-449'], 'gabarits de Troll : un Troll seulement');
  for (const row of all.filter(item => !item.withheld)) {
    const base = structuredClone(templateRefusal(GOR, row) ? troll : GOR), before = JSON.stringify(base);
    let selection = templateChoices(base, row).some(choice => choice.key === 'lore') ? { lore: ['fire'] } : {};
    selection = completeSelection(base, row, selection);
    if (selection.gifts) selection.gifts = ['Cry of War'];
    for (const choice of templateChoices(base, row, selection)) if (choice.count) selection[choice.key] = [...new Set([...selection[choice.key], ...choice.options.map(option => option.value)])].slice(0, choice.count);
    const result = buildTemplatedReserveProfile(base, row, { selection });
    assert.deepEqual(result.errors, [], row.id);
    assert.ok(result.changes.length, row.id);
    assert.ok(!result.profile.skills.some(skill => /\bany\b|\bor\b/i.test(skill.name)), row.id);
    assert.equal(JSON.stringify(base), before);
  }
});

// ── Suppléments relus contre leur livre ─────────────────────────────────────────────────────────────────────────────────────────
const SUPPLEMENTS = Object.fromEntries(['L09', 'L12', 'L13', 'L19'].flatMap(book).map(row => [row.id, row]));
const ELF = SUPPLEMENTS['E0-P-311'], TROLL = SUPPLEMENTS['E0-P-403'];
const copy = (base, id, selection = {}) => buildTemplatedReserveProfile(base, SUPPLEMENTS[id], { selection });
const added = (base, id, selection) => {
  const result = applyBestiaryTemplates(base, SUPPLEMENTS[id], { selections: { [id]: selection || {} } });
  assert.deepEqual(result.errors, [], id);
  const { record } = result;
  // Bonus reçu, hors changement de la caractéristique : relevé sur un profil sans compétence, où valeur = caractéristique + bonus.
  return { ...result, record, talents: record.talents.map(row => row.name + (row.rank > 1 ? ` ${row.rank}` : '')) };
};
const bare = base => ({ ...structuredClone(base), skills: [], talents: [] });
const bonus = (result, nameFr, carac) => { const value = result.record.skills.find(row => row.nameFr === nameFr)?.value; return value === undefined ? null : value - result.record.stats[carac]; };
const gear = result => result.profile.notes.split('\n')[0];

test('Temple of Spite p. 53, Guerrier : la compétence d’arme et l’équipement suivent le rôle ; Rechargement rapide ou Porte-bouclier, Lire/Écrire', () => {
  const skills = role => { const result = added(bare(ELF), 'E0-P-326', { role: [role] }); return [bonus(result, 'Corps à corps (Base)', 'CC'), bonus(result, 'Corps à corps (Armes d’hast)', 'CC'), bonus(result, 'Projectiles (Arbalète)', 'CT')]; };
  assert.deepEqual([skills('swordsman'), skills('spearman'), skills('crossbowman')], [[10, null, null], [null, 10, null], [null, null, 10]]);
  assert.deepEqual(added(bare(ELF), 'E0-P-326').talents, ['Rapid Reload', 'Read/Write']);
  assert.match(gear(copy(ELF, 'E0-P-326', { role: ['spearman'] })), /Bouclier, Lance/);
  assert.match(copy(ELF, 'E0-P-326', { role: ['pirate'] }).errors.join(' '), /Variante du gabarit : choix absent/);
});

test('Temple of Spite p. 53, Élite : Perception +10 pour tous ; soins, emprise, monte et leurs Talents aux seuls Chevaliers', () => {
  const foot = added(bare(ELF), 'E0-P-327'), knight = added(bare(ELF), 'E0-P-327', { role: ['knight'] });
  assert.equal(bonus(foot, 'Perception', 'I'), 10);
  assert.deepEqual(['Soin aux animaux (Cold One)', 'Emprise sur les animaux', 'Chevaucher (Cold One)'].map(name => bonus(foot, name, 'FM')), [null, null, null]);
  assert.deepEqual([bonus(knight, 'Soin aux animaux (Cold One)', 'Int'), bonus(knight, 'Emprise sur les animaux', 'FM'), bonus(knight, 'Chevaucher (Cold One)', 'Ag')], [10, 10, 20]);
  assert.ok(!foot.talents.includes('Trick Rider'));
  assert.deepEqual(knight.talents.slice(-2), ['Animal Affinity', 'Trick Rider']);
  assert.match(gear(copy(ELF, 'E0-P-327', { role: ['knight'] })), /Mount \(Cold One\), Pot of vrasha ointment/);
});

test('Temple of Spite p. 53-55 : Officier, armes facultatives des corsaires, Athlétisme de la Furie', () => {
  assert.ok(added(bare(ELF), 'E0-P-328', { 'talent:Rapid Reload or Shieldsman': ['Shieldsman'] }).talents.includes('Shieldsman'));
  for (const id of ['E0-P-329', 'E0-P-330']) {
    const box = templateChoices(ELF, SUPPLEMENTS[id]).find(row => row.key === 'trappings');
    assert.ok(box.options.some(row => row.value === 'Repeater Handbow and 21 Bolts') && !box.initial.includes('Repeater Handbow and 21 Bolts'), id);
  }
  assert.equal(bonus(added(bare(ELF), 'E0-P-336'), 'Athlétisme', 'Ag'), 15);
});

test('Temple of Spite p. 54, Éclaireur : Ombre ou Cavalier noir', () => {
  const shade = added(bare(ELF), 'E0-P-331'), rider = added(bare(ELF), 'E0-P-331', { role: ['rider'] });
  assert.deepEqual([shade, rider].map(row => bonus(row, 'Pistage', 'I')), [15, 15]);
  assert.deepEqual([shade, rider].map(row => bonus(row, 'Discrétion (Rurale)', 'Ag')), [20, 10]);
  assert.deepEqual([shade, rider].map(row => bonus(row, 'Signes secrets (Autarii)', 'Int')), [15, null]);
  assert.deepEqual([shade, rider].map(row => bonus(row, 'Piégeage', 'Dex')), [20, null]);
  assert.deepEqual([shade, rider].map(row => bonus(row, 'Chevaucher (Cheval)', 'Ag')), [null, 20]);
  assert.deepEqual([shade.talents.slice(4), rider.talents.slice(4)], [['Rapid Reload', 'Striding Gait (Any)'], ['Trick Rider']]);
  assert.match(gear(copy(ELF, 'E0-P-331', { role: ['rider'] })), /Armure légère, Épée, Travel Clothes, Dark Steed, Lance/);
});

test('Temple of Spite p. 54, 56 et 68 : un à trois Dons de Khaine, pour la Harpie et l’Assassin élevé par les Khainites', () => {
  const throwing = { 'skill:Ranged (Any One)': ['Projectiles (Jet)'] };
  assert.ok(!added(ELF, 'E0-P-333', throwing).talents.some(name => /Khaine/.test(name)));
  assert.ok(added(ELF, 'E0-P-333', { ...throwing, role: ['khainite'], gifts: ['Hidden Blade', 'Cry of War'] }).talents.includes('Gifts of Khaine 2'));
  assert.match(copy(ELF, 'E0-P-337').errors.join(' '), /Dons de Khaine \(1 à 3\) : à choisir/);
  assert.match(copy(ELF, 'E0-P-337', { gifts: ['Cry of War', 'Dance of Doom', 'Hidden Blade', 'Hand of Khaine'] }).errors.join(' '), /4 choisis/);
  const hag = copy(ELF, 'E0-P-337', { gifts: ['Touch of Khaine'] });
  assert.match(hag.profile.notes, /Dons de Khaine \(L09 p\. 68\) : Touch of Khaine\./);
});

test('Temple of Spite p. 55, Sorcières : les sorts de Magie noire manquent au catalogue, le rappel le dit', () => {
  for (const id of ['E0-P-334', 'E0-P-335']) assert.match(copy(ELF, id, { lore: ['witchcraft'] }).reminders.join(' '), /Magie noire \(p\. 64\)/);
});

test('Tribes and Tribulations p. 16-17 : Soldat, Élite, arc facultatif du Chef et du Seigneur de guerre, bouclier', () => {
  const soldier = added(bare(GOR), 'E0-P-404');
  assert.equal(bonus(soldier, 'Corps à corps (Base)', 'CC'), 10);
  assert.deepEqual(soldier.talents, ['Combat Reflexes', 'Resolute']);
  assert.equal(gear(copy(GOR, 'E0-P-404')), 'Équipement (Soldat) : Arme simple, Armure de cuir, Bouclier, Lance.');
  const melee = 'skill:Melee (Basic, Polearm, or Two-Handed)';
  assert.deepEqual(templateChoices(GOR, SUPPLEMENTS['E0-P-406']).find(row => row.key === melee).options.map(row => row.value), ['Corps à corps (Base)', "Corps à corps (Armes d'hast)", 'Corps à corps (Deux mains)']);
  assert.equal(bonus(added(bare(GOR), 'E0-P-406', { [melee]: ['Corps à corps (Deux mains)'] }), 'Corps à corps (Deux mains)', 'CC'), 20);
  for (const [id, value] of [['E0-P-408', 10], ['E0-P-409', 15]]) {
    assert.equal(bonus(added(bare(UNGOR), id), 'Projectiles (Arc)', 'CT'), null, id);
    assert.equal(bonus(added(bare(UNGOR), id, { role: ['bow'] }), 'Projectiles (Arc)', 'CT'), value, id);
    assert.match(gear(copy(UNGOR, id, { role: ['bow'] })), /Bouclier, Bow and 12 Arrows/);
  }
  assert.deepEqual(templateChoices(GOR, SUPPLEMENTS['E0-P-405']).find(row => row.key === 'trappings').initial, ['Bow', 'Hand Weapon'], 'une seule arme de tir');
});

test('Tribes and Tribulations p. 17 : l’armure du profil est retirée à un Chaman', () => {
  const base = { ...structuredClone(CLANRAT), armour: { ap: 2 } };
  for (const id of ['E0-P-410', 'E0-P-411']) {
    const { record, reminders } = added(base, id, { lore: ['beasts'] });
    assert.equal(record.armour, undefined, id);
    assert.match(reminders.join(' '), /armure du profil retirée \(p\. 17\)/);
  }
  assert.ok(!templateChoices(GOR, SUPPLEMENTS['E0-P-410'], { lore: ['beasts'] }).some(row => (row.options || []).some(option => /^armour:/.test(option.value))));
});

test('Tribes and Tribulations p. 88-89 : armure, Traits, Talent et règles spéciales des Trolls', () => {
  assert.deepEqual(added(TROLL, 'E0-P-442').record.armour, { ap: 3 });
  const chaos = copy(TROLL, 'E0-P-444').profile.notes, bile = copy(TROLL, 'E0-P-445');
  assert.match(chaos, /lancer deux fois sur la table de Corruption physique[\s\S]*Corruption \(Modérée\)/);
  const traits = added(TROLL, 'E0-P-445').record.traits.map(row => `${row.name}${row.param ? ` (${row.param})` : ''}`);
  assert.ok(['Corrosive Blood', 'Corruption (Moderate)', 'Disease (The Bloody Flux)', 'Distracting'].every(name => traits.includes(name)));
  assert.match(bile.profile.notes, /1d10 Blessures divisé par 2[\s\S]*Flot de corruption/);
  assert.ok(added(TROLL, 'E0-P-446').talents.includes('Strider (Home Terrain)'));
  assert.match(copy(TROLL, 'E0-P-446').profile.notes, /ni bougé ni fait d’Action/);
  assert.match(copy(TROLL, 'E0-P-447').profile.notes, /Repu[\s\S]*24 heures/);
  assert.match(copy(GOR, 'E0-P-442').errors.join(' '), /réservé par le livre à d’autres créatures/);
  assert.match(copy(TROLL, 'E0-P-449').errors.join(' '), /Troll des rivières \(p\. 88\)/);
});

test('Up in Arms p. 115 : Infirme, toutes les compétences −10 ; Diamant brut, trois Talents aléatoires différents', () => {
  const { record } = added(GOR, 'E0-P-467');
  for (const [at, skill] of record.skills.entries()) if (/^Corps à corps/.test(skill.nameFr)) assert.equal(skill.value, GOR.skills[at].value - 10 - 10, 'CC −10, puis −10');
  assert.match(copy(GOR, 'E0-P-471').errors.join(' '), /3 choix différents attendus/);
  assert.match(copy(GOR, 'E0-P-471', { randomTalents: ['Rover', 'Rover', 'Sharp'] }).errors.join(' '), /3 choix différents attendus/);
  assert.deepEqual(added(bare(GOR), 'E0-P-471', { randomTalents: ['Rover', 'Sharp', 'Tinker'] }).talents, ['Rover', 'Sharp', 'Tinker']);
  assert.equal(templateChoices(GOR, SUPPLEMENTS['E0-P-471']).find(row => row.key === 'randomTalents').options.length, 40);
  // « Gain +5 Initiative » (p. 125) ; « If you roll a Talent you already have, re-roll » (p. 23).
  const plain = applyBestiaryTemplates(GOR, SUPPLEMENTS['E0-P-471'], { selections: { 'E0-P-471': { randomTalents: ['Rover', 'Tinker', 'Catfall'] } } }).record;
  const sharp = applyBestiaryTemplates(GOR, SUPPLEMENTS['E0-P-471'], { selections: { 'E0-P-471': { randomTalents: ['Rover', 'Sharp', 'Very Strong'] } } }).record;
  assert.deepEqual([sharp.stats.I - plain.stats.I, sharp.stats.F - plain.stats.F], [5, 5]);
  const held = { ...structuredClone(GOR), talents: [{ name: 'Sharp' }] };
  assert.equal(templateChoices(held, SUPPLEMENTS['E0-P-471']).find(row => row.key === 'randomTalents').options.some(item => item.value === 'Sharp'), false);
  assert.match(copy(held, 'E0-P-471', { randomTalents: ['Rover', 'Sharp', 'Tinker'] }).errors.join(' '), /Talents aléatoires/);
});

test('Middenheim p. 116, Enfant d’Ulric : Arme BF +4, Morsure BF +3, Peau 2, Options proposées en Traits optionnels', () => {
  const human = { ...structuredClone(GOR), armour: undefined, traits: [], optionalTraits: [] };
  const { record } = added(human, 'E0-P-598');
  const strength = Math.floor(record.stats.F / 10);
  assert.deepEqual(['Weapon', 'Bite'].map(name => record.attacks.find(row => row.name === name).damage), [strength + 4, strength + 3]);
  assert.deepEqual(record.armour.parts, [{ name: 'Hide', ap: 2 }]);
  assert.equal(record.optionalTraits.length, 11);
  assert.ok(copy(human, 'E0-P-598').changes.some(row => row.field === 'Dégâts Morsure' && row.before === null), 'attaque ajoutée : montrée dans l’aperçu');
  const { profile } = copy(human, 'E0-P-598');
  assert.equal(profile.armor.body, 2);
  assert.match(profile.notes, /deux actions/);
});

test('équipement du gabarit : les objets cochés vont dans les notes, rien d’autre', () => {
  const lord = SUPPLEMENTS['E0-P-408'], box = templateChoices(GOR, lord).find(row => row.key === 'trappings');
  assert.ok(box.options.length > 1);
  const one = buildTemplatedReserveProfile(GOR, lord, { selection: { trappings: [box.options[0].value] } }).profile;
  assert.equal(one.notes, `Équipement (${lord.nameFr}) : ${box.options[0].label}.`);
  assert.equal(buildTemplatedReserveProfile(GOR, lord, { selection: { trappings: [] } }).profile.notes, '');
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

test('aperçu de l’armure, attaque du profil gardée, Don en double refusé, spécialité et Orc sauvage rappelés', () => {
  const L12 = book('L12'), troll = L12.find(row => row.id === 'E0-P-403');
  assert.ok(copy(troll, 'E0-P-442').changes.some(row => row.field === 'Armure' && /3 PA/.test(row.after)), 'Troll de pierre');
  const vampire = named('Vampire');
  const bite = record => record.attacks.find(item => item.name === 'Bite');
  const ulric = applyBestiaryTemplates(vampire, SUPPLEMENTS['E0-P-598']).record;
  assert.ok(Number.isFinite(bite(ulric).value), 'valeur gardée');
  assert.equal(bite(ulric).free, bite(vampire).free);
  assert.match(copy(GOR, 'E0-P-337', { gifts: ['Cry of War', 'Cry of War'] }).errors.join(' '), /en double/);
  assert.match(copy(GOR, 'E0-P-332').reminders.join(' '), /spécialité à choisir/);
  assert.match(copy(L12.find(row => row.id === 'E0-P-398'), 'E0-P-404').reminders.join(' '), /Orc sauvage ne porte aucune armure/);
});
