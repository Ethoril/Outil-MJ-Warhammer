// Gabarits de bestiaire (lots T11 et « règles à brancher » D) : un gabarit (`kind: 'template'`, modificateurs signés imprimés) s'applique à un
// profil. Module pur : le profil d'origine n'est jamais modifié, rien n'est écrit. Livre de base V5 (L06), p. 353-354 :
//  - les modificateurs s'ajoutent aux caractéristiques ; compétences et attaques suivent leur caractéristique (D21, D22 des Traits optionnels) ;
//  - « Wounds need to be increased due to changes to S, T, and WP » : Blessures imprimées + écart de la formule (p. 361) ;
//  - « Any Two », « Basic or Polearm », domaine, sorts : choix du MJ, avec une proposition de départ quand le profil en donne une.
import { BESTIARY_STAT_KEYS, buildParticipantFromBestiary, buildReserveProfileFromBestiary, traitText, validateBestiaryRecord } from './bestiary-profiles.js';
import { canonicalCaracKey } from './carac-keys.js';
import { creatureSizeOf } from './creature-size.js';
import { cloneValue } from './models.js';
import { optionalTraitLabel, readOptionalChoices, toggleOptionalArmour, toggleOptionalAttack } from './optional-traits.js';
import { getReferenceCatalogue, resolveSkill, resolveTalent } from './reference-catalog.js';
import { creatureWounds } from './v5-magic-arbitrations.js';
import { LORE_ATTRIBUTES } from './v5-magic-attributes.js';
import { getAllSpellContracts } from './v5-spell-contracts.js';
import { weaponNameFr } from '../data/weapon-names-fr.js';

const nameOf = entry => (typeof entry === 'string' ? entry : entry?.name ?? '');
const fold = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'").toLowerCase().replace(/\s+/g, ' ').trim();
const sameName = (a, b) => fold(nameOf(a)) === fold(nameOf(b));
const isSize = trait => fold(nameOf(trait)) === 'size';
const isNumber = value => typeof value === 'number' && Number.isFinite(value);
const signed = value => `${value > 0 ? '+' : ''}${value}`;
const templateLabel = template => template.nameFr || template.name;
const splitSpec = text => { const match = /^(.*?)\s*\((.*)\)\s*$/.exec(String(text ?? '')); return match ? { family: match[1].trim(), spec: match[2].trim() } : { family: String(text ?? '').trim(), spec: '' }; };

// ── Compétences ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const SKILL_FAMILIES = Object.freeze({ melee: 'Corps à corps', ranged: 'Projectiles', stealth: 'Discrétion', channelling: 'Focalisation', language: 'Langue', lore: 'Savoir' });
const SPEC_FR = Object.freeze({ basic: 'Base', polearm: "Armes d'hast", 'two-handed': 'Deux mains', bow: 'Arc', sling: 'Fronde', throwing: 'Jet', rural: 'Rurale', underground: 'Souterrains', chemistry: 'Chimie', herbs: 'Herbes', poisons: 'Poison' });
const skillLabel = skill => skill.nameFr || skill.name;
const skillEntry = skill => { const found = resolveSkill(String(skillLabel(skill)).replace(/[’‘]/g, "'")); return found.status === 'resolved' ? found.entry : null; };
/** Clé de comparaison : identifiant du référentiel, sauf quand il a perdu la spécialité imprimée (« Focalisation (Ghur) » → Focalisation). */
const skillKey = skill => { const entry = skillEntry(skill); return entry && Boolean(splitSpec(entry.nom).spec) === Boolean(splitSpec(skillLabel(skill)).spec) ? entry.id : fold(skillLabel(skill)); };
const sameSkill = (a, b) => skillKey(a) === skillKey(b) || sameName(a, b);
function skillCarac(skill) {
  const entry = skillEntry(skill);
  if (entry) return canonicalCaracKey(entry.carac);
  const family = fold(splitSpec(skillLabel(skill)).family);
  return canonicalCaracKey(getReferenceCatalogue().skills.find(item => fold(item.group) === family)?.carac);
}
const inFamily = (skill, family) => fold(splitSpec(skillLabel(skill)).family) === fold(family);

/** Une compétence imprimée du gabarit : `fixed` (telle quelle, une ou plusieurs) ou `choice` (options, nombre à prendre). */
function skillPlan(skill, base) {
  const { family, spec } = splitSpec(skill.name);
  const familyFr = SKILL_FAMILIES[fold(family)];
  const any = /^any\b\s*(one|two)?$/i.exec(spec);
  if (!familyFr || !(any || /,|\bor\b/i.test(spec))) return { fixed: [{ name: skill.name, nameFr: skill.nameFr, value: skill.value }] };
  const french = text => `${familyFr} (${SPEC_FR[fold(text)] || text})`;
  if (!any && !/\bor\b/i.test(spec)) return { fixed: spec.split(',').map(text => ({ name: `${family} (${text.trim()})`, nameFr: french(text.trim()), value: skill.value })) };
  const held = (base.skills || []).filter(item => inFamily(item, familyFr) && isNumber(item.value)).sort((a, b) => b.value - a.value);
  let options, initial;
  const count = fold(any?.[1]) === 'two' ? 2 : 1;
  if (any) {
    const isChannelling = familyFr === 'Focalisation';
    const listed = isChannelling ? [{ nameFr: 'Focalisation' }, ...Object.values(LORE_ATTRIBUTES).filter(lore => lore.wind).map(lore => ({ nameFr: `Focalisation (${lore.wind})` }))]
      : getReferenceCatalogue().skills.filter(item => item.group === familyFr && splitSpec(item.nom).spec).map(item => ({ nameFr: item.nom }));
    options = [...held.map(item => ({ name: item.name, nameFr: skillLabel(item) })), ...listed.map(item => ({ name: item.nameFr, ...item }))];
    // Les plus hautes du profil d'abord ; à défaut Base, puis Deux mains (exemples du livre : Skrakk p. 354, Ungrakk p. 355).
    initial = [...held.map(skillLabel), ...(familyFr === 'Corps à corps' ? ['Corps à corps (Base)', 'Corps à corps (Deux mains)'] : isChannelling ? ['Focalisation'] : [])];
  } else {
    options = spec.split(/\s*,\s*(?:or\s+)?|\s+or\s+/i).filter(Boolean).map(text => ({ name: `${family} (${text})`, nameFr: french(text) }));
    initial = [...options.filter(option => held.some(item => sameSkill(item, option))), ...options].map(skillLabel);
  }
  const unique = options.filter((option, at) => options.findIndex(other => sameSkill(option, other)) === at);
  const start = initial.map(label => unique.find(option => sameSkill(option, { name: label, nameFr: label }))).filter(Boolean).map(skillLabel);
  return { choice: { key: `skill:${skill.name}`, kind: 'select', label: `${familyFr} ${signed(skill.value)}`, count, options: unique.map(option => ({ value: skillLabel(option), label: skillLabel(option), skill: { ...option, value: skill.value } })), initial: [...new Set(start)].slice(0, count) } };
}

// ── Talents, domaine et sorts ───────────────────────────────────────────────────────────────────────────────────────────────────
const ANY_LORE = /^Arcane Magic(?: \(Any\))?(?: or .*)?$/i;
const EXTRA_LORES = [['hedgecraft', 'Domaine de la Magie naturelle'], ['witchcraft', 'Domaine de la Sorcellerie'], ['necromancy', 'Domaine de la Nécromancie'], ['daemonology', 'Domaine de la Démonologie']];
const CHAOS_LORES = ['nurgle', 'slaanesh', 'tzeentch'];
const COLOUR_LORES = ['beasts', 'death', 'fire', 'heavens', 'life', 'light', 'metal', 'shadow'];
const loreRows = () => [...Object.values(LORE_ATTRIBUTES).map(lore => [lore.id, lore.name, lore.wind]), ...EXTRA_LORES]
  .map(([id, label, wind]) => ({ id, label, spec: wind || label.replace(/^Domaine (?:de la |de |des |du )/, '') }));
const loreOptions = text => loreRows().filter(lore => !CHAOS_LORES.includes(lore.id) || /Chaos Magic/i.test(text));
/** Vent du domaine choisi (« Focalisation (Ghur) »), ou null. */
export const loreChannelling = loreId => (LORE_ATTRIBUTES[loreId]?.wind ? `Focalisation (${LORE_ATTRIBUTES[loreId].wind})` : null);

function talentEntry(name) {
  const text = String(name);
  const found = resolveTalent(text);
  const spec = found.specialization || splitSpec(text).spec;
  if (found.status !== 'resolved') return { name: text, nameFr: text, id: null, spec };
  return { name: text, nameFr: spec ? `${found.entry.nom} (${spec})` : found.entry.nom, id: found.entry.id, spec };
}
const sameTalent = (a, b) => { const left = talentEntry(nameOf(a)), right = talentEntry(nameOf(b)); return sameName(a, b) || (left.id && left.id === right.id && fold(left.spec) === fold(right.spec)); };

/** Nombre de sorts permis : « Choose up to 3 spells from the Petty Magic list and up to 3 from a suitable magical Lore ». */
function spellAllowance(template) {
  const text = (Array.isArray(template.spells?.notes) ? template.spells.notes : []).join(' ');
  const match = /up to (\d+) spells from the petty magic list and up to (\d+)/i.exec(text);
  return match ? { petty: Number(match[1]), lore: Number(match[2]), combined: /any combination/i.test(text) } : null;
}
const spellOptions = domains => [...new Set(getAllSpellContracts().filter(spell => domains.includes(spell.domain)).map(spell => spell.name))].sort((a, b) => a.localeCompare(b, 'fr')).map(value => ({ value, label: value }));

// ── Équipement ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const GEAR_FR = Object.freeze({ 'hand weapon': 'Arme simple', shield: 'Bouclier', 'light armour': 'Armure légère', 'medium armour': 'Armure moyenne', 'heavy armour': 'Armure lourde', 'leather armour': 'Armure de cuir', 'mail armour': 'Armure de mailles', 'plate armour': 'Armure de plates' });
const gearLabel = text => GEAR_FR[fold(text)] || weaponNameFr(text);
/** Équipement imprimé du gabarit, une case par objet ; dans une alternative (« A or B »), seul le premier est coché au départ. */
function trappingOptions(template) {
  const rows = [];
  for (const raw of template.trappings || []) {
    const text = String(raw).replace(/-\s+/g, '-').replace(/^Choice of appropriate\s+/i, '').trim();
    const alternative = /^or\s+/i.test(text);
    text.replace(/^or\s+/i, '').split(/\s+or\s+/i).forEach((part, at) => rows.push({ value: part, label: gearLabel(part), checked: !alternative && at === 0 }));
  }
  for (const part of template.optionalTrappings || []) rows.push({ value: part, label: gearLabel(part), checked: false });
  return rows.filter((row, at) => rows.findIndex(other => other.value === row.value) === at);
}
const equipmentOptions = (base, template) => [
  ...(base.attacks || []).filter(item => item.optional).map(item => ({ value: `attack:${item.name}`, label: item.nameFr || gearLabel(item.name) })),
  ...(template.removesArmour ? [] : base.armour?.parts || []).filter(item => item.optional).map(item => ({ value: `armour:${item.name}`, label: `${gearLabel(item.name)}${isNumber(item.ap) ? ` (${item.ap} PA)` : ''}` }))
];

// ── Variantes, Dons de Khaine, Talents aléatoires ───────────────────────────────────────────────────────────────────────────────
/** Dons de Khaine (Temple of Spite p. 68), noms imprimés. */
const GIFTS_OF_KHAINE = Object.freeze(['Cry of War', 'Dance of Doom', 'Dagger of Khaine', 'Eternal Torment', 'Hand of Khaine', 'Hidden Blade', 'Sting in the Tail', 'Touch of Khaine']);
/** Table des Talents aléatoires (livre de base V5, p. 23). */
const RANDOM_TALENTS = Object.freeze([['01-02', 'Acute Sense (Sight)'], ['03-05', 'Ambidextrous'], ['06-07', 'Artistic'], ['08-10', 'Attractive'], ['11-12', 'Briber'], ['13-15', 'Cardsharp'], ['16-17', 'Catfall'], ['18-20', 'Coolheaded'],
  ['21-22', 'Contortionist'], ['23-25', 'Flee!'], ['26-27', 'Gregarious'], ['28-30', 'Iron Jaw'], ['31-32', 'Lightning Reflexes'], ['33-35', 'Linguistics'], ['36-37', 'Marksman'], ['38-40', 'Mimic'], ['41-42', 'Night Vision'],
  ['43-45', 'Nimble Fingered'], ['46-47', 'Noble Blood'], ['48-50', 'Nose for Trouble'], ['51-52', 'Orientation'], ['53-55', 'Perfect Pitch'], ['56-57', 'Pure Soul'], ['58-60', 'Read/Write'], ['61-62', 'Resistant (Poison)'],
  ['63-65', 'Rover'], ['66-67', 'Savvy'], ['68-70', 'Sharp'], ['71-72', 'Stone Soup'], ['73-75', 'Strong Back'], ['76-77', 'Strong Legs'], ['78-80', 'Sturdy'], ['81-82', 'Suave'], ['83-85', 'Super Numerate'], ['86-87', 'Supportive'],
  ['88-90', 'Tinker'], ['91-92', 'Tunnel Fighter'], ['93-95', 'Very Resilient'], ['96-97', 'Very Strong'], ['98-00', 'Warrior Born']]);
/** « Gain +5 … » (livre de base V5, p. 117-128) : Talents qui relèvent une caractéristique, comptés quand ils sont tirés au hasard. */
const TALENT_BONUS = Object.freeze({ Coolheaded: 'FM', 'Lightning Reflexes': 'Ag', Marksman: 'CT', 'Nimble Fingered': 'Dex', Savvy: 'Int', Sharp: 'I', Suave: 'Soc', 'Very Resilient': 'E', 'Very Strong': 'F', 'Warrior Born': 'CC' });
const roleOf = (template, selection) => (template.roles || []).find(role => role.key === (selection.role ? selection.role[0] : template.roles[0].key));
/** Gabarit avec la variante choisie (« Knights only », « if spearman ») : sa compétence remplace celle du même nom, le reste s'ajoute. */
function withRole(template, selection) {
  const role = roleOf(template, selection);
  if (!role) return template;
  const own = role.skills || [];
  return { ...template, gifts: template.gifts || role.gifts,
    skills: [...(template.skills || []).filter(skill => !own.some(item => item.name === skill.name)), ...own],
    talents: [...(template.talents || []), ...(role.talents || [])], trappings: [...(template.trappings || []), ...(role.trappings || [])] };
}
/** Pourquoi ce gabarit n'est pas proposé pour ce profil (chaîne vide : il l'est). */
export function templateRefusal(base, template) {
  if (template.withheld) return template.withheld;
  return template.admits && !template.admits.includes(base.id) ? `réservé par le livre à d’autres créatures (${template.book} p. ${template.page}).` : '';
}

/**
 * Choix que le gabarit laisse au MJ : `{ key, kind: 'select'|'checks', label, count?, max?, options: [{ value, label }], initial }`.
 * `selection` : valeurs déjà choisies (`{ [key]: [valeurs] }`) ; la liste des sorts suit le domaine choisi.
 */
export function templateChoices(base, printed, selection = {}) {
  const template = withRole(printed, selection);
  const out = (template.roles || []).length ? [{ key: 'role', kind: 'select', label: 'Variante du gabarit', count: 1, options: template.roles.map(role => ({ value: role.key, label: role.label })), initial: [template.roles[0].key] }] : [];
  out.push(...(template.skills || []).map(skill => skillPlan(skill, base).choice).filter(Boolean));
  for (const talent of template.talents || []) {
    if (ANY_LORE.test(talent.name)) {
      out.push({ key: 'lore', kind: 'select', label: 'Domaine de magie', count: 1, options: loreOptions(talent.name).map(lore => ({ value: lore.id, label: lore.label })), initial: [] });
    } else if (/\s+or\s+/i.test(talent.name)) {
      const names = talent.name.split(/\s+or\s+/i);
      out.push({ key: `talent:${talent.name}`, kind: 'select', label: 'Talent', count: 1, options: names.map(name => ({ value: name, label: talentEntry(name).nameFr })), initial: [names[0]] });
    }
  }
  if (template.gifts) out.push({ key: 'gifts', kind: 'checks', label: 'Dons de Khaine (1 à 3)', min: 1, max: 3, options: GIFTS_OF_KHAINE.map(value => ({ value, label: value })), initial: [] });
  if (template.randomTalents) out.push({ key: 'randomTalents', kind: 'select', label: 'Talents aléatoires (d100, livre de base p. 23 ; un Talent déjà possédé se relance)', count: template.randomTalents, options: RANDOM_TALENTS.filter(([, name]) => !(base.talents || []).some(item => sameTalent(item, { name }))).map(([range, name]) => ({ value: name, label: `${range} ${talentEntry(name).nameFr}` })), initial: [] });
  const allowance = spellAllowance(template);
  if (allowance) {
    const lore = selection.lore?.[0];
    const domains = [...(allowance.combined ? [...COLOUR_LORES, 'witchcraft'] : []), ...(lore ? [lore] : []), 'arcane'];
    out.push({ key: 'petty', kind: 'checks', label: `Magie mineure (${allowance.petty} au plus)`, max: allowance.petty, options: spellOptions(['petty']), initial: [] });
    out.push({ key: 'spells', kind: 'checks', label: `Sorts du domaine et des Arcanes (${allowance.lore} au plus)`, max: allowance.lore, options: lore || allowance.combined ? spellOptions(domains) : [], initial: [] });
  }
  const trappings = trappingOptions(template);
  if (trappings.length) out.push({ key: 'trappings', kind: 'checks', label: 'Équipement du gabarit (ajouté aux notes)', options: trappings, initial: trappings.filter(item => item.checked).map(item => item.value) });
  const equipment = equipmentOptions(base, template);
  if (equipment.length) out.push({ key: 'equipment', kind: 'checks', label: 'Équipement facultatif du profil', options: equipment, initial: [] });
  return out;
}

/** Sélection complète : ce que le MJ a choisi, sinon la proposition de départ. */
export function completeSelection(base, template, selection = {}) {
  return Object.fromEntries(templateChoices(base, template, selection).map(choice => [choice.key, Array.isArray(selection[choice.key]) ? selection[choice.key].filter(Boolean) : choice.initial]));
}

function choiceErrors(choices, selection, label) {
  const errors = [];
  for (const choice of choices) {
    const picked = selection[choice.key];
    if (picked.some(value => !choice.options.some(option => option.value === value))) errors.push(`${label} · ${choice.label} : choix absent de la liste.`);
    if (choice.count && new Set(picked).size !== choice.count) errors.push(`${label} · ${choice.label} : ${choice.count > 1 ? `${choice.count} choix différents attendus` : 'à choisir'}.`);
    if (choice.min && picked.length < choice.min) errors.push(`${label} · ${choice.label} : à choisir.`);
    if (choice.max && new Set(picked).size !== picked.length) errors.push(`${label} · ${choice.label} : choix en double.`);
    if (choice.max && picked.length > choice.max) errors.push(`${label} · ${choice.label} : ${picked.length} choisis.`);
  }
  return errors;
}

// ── Application ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Blessures à recalculer : astérisque du livre de base (p. 353-354) ; « Recalculate Wounds », Tribes and Tribulations p. 16 ; mêmes
// calculs pour les Trolls (p. 88-89) : Cragtooth, Taille Énorme, 80 Blessures (p. 92) ; Sog'Kog, 76 (p. 108).
const recomputesWounds = template => (template.starred || []).includes('wounds') || (template.book === 'L12' && [16, 17, 88, 89].includes(template.page));
const hardyOf = record => [...(record.traits || []), ...(record.talents || [])].reduce((sum, item) => (['hardy', 'dur a cuire'].includes(fold(nameOf(item))) ? sum + (Number(item?.rank) > 0 ? Number(item.rank) : 1) : sum), 0);
const sizeOf = record => creatureSizeOf({ traits: (record.traits || []).map(traitText), size: record.size }).key;
const isRanged = attack => isNumber(attack.rangeYards) || attack.ranged === true;

function applyWounds(record, before, template, label, reminders) {
  const size = sizeOf(before), grown = (template.traits || []).some(isSize) ? sizeOf({ traits: template.traits.filter(isSize) }) : size;
  if ((size === grown && !['F', 'E', 'FM'].some(key => record.stats[key] !== before.stats[key])) || Object.hasOwn(template.modifiers || {}, 'W')) return;
  if (!recomputesWounds(template)) { reminders.push(`${label} : ce gabarit n’imprime rien sur les Blessures, celles du profil sont gardées.`); return; }
  if (!isNumber(record.wounds)) { reminders.push(`${label} : Blessures non imprimées sur le profil, à fixer à la main.`); return; }
  try {
    const wounds = (source, sizeKey) => creatureWounds({ caracs: source.stats, size: sizeKey, hardy: hardyOf(before) }).wounds;
    record.wounds = Math.max(1, before.wounds + wounds(record, grown) - wounds(before, size));
  } catch { reminders.push(`${label} : Blessures inchangées, il manque F, E ou FM au profil pour les recalculer.`); }
}

function applySkills(record, before, rows, template) {
  record.skills ||= [];
  for (const skill of record.skills) {
    const carac = skillCarac(skill), from = before.stats[carac], to = record.stats[carac];
    if (isNumber(from) && isNumber(to) && isNumber(skill.value)) skill.value = Math.max(0, skill.value + to - from);
  }
  const missing = [];
  if (template.allSkills) {
    for (const skill of record.skills) if (isNumber(skill.value)) skill.value = Math.max(0, skill.value + template.allSkills);
    missing.push(`toutes les compétences ${signed(template.allSkills)} ; à compter aussi sur un Test d’une compétence absente du profil (p. ${template.page}).`);
  }
  for (const row of rows) {
    const held = record.skills.find(item => sameSkill(item, row));
    if (held) { held.value += row.value; continue; }
    const stat = record.stats[skillCarac(row)];
    if (!isNumber(stat)) { missing.push(`compétence ${skillLabel(row)} (${signed(row.value)}) non ajoutée, sa caractéristique est absente du profil.`); continue; }
    record.skills.push({ name: row.name, ...(row.nameFr ? { nameFr: row.nameFr } : {}), value: stat + row.value, fromTemplate: template.id });
  }
  return missing;
}

/** Une attaque suit la compétence d'arme dont elle porte la valeur (p. 318), sinon sa caractéristique ; ses dégâts de mêlée suivent le BF. */
function applyAttacks(record, before, label, reminders) {
  const strength = isNumber(before.stats.F) && isNumber(record.stats.F) ? Math.floor(record.stats.F / 10) - Math.floor(before.stats.F / 10) : 0;
  let ranged = false, melee = false, loose = null;
  (record.attacks || []).forEach((attack, at) => {
    const carac = isRanged(attack) ? 'CT' : 'CC', family = isRanged(attack) ? 'Projectiles' : 'Corps à corps';
    const printed = before.attacks[at].value;
    if (isNumber(printed)) {
      const index = printed === before.stats[carac] ? -1 : (before.skills || []).findIndex(skill => inFamily(skill, family) && skill.value === printed);
      if (index >= 0) attack.value = record.skills[index].value;
      else if (isNumber(before.stats[carac]) && isNumber(record.stats[carac])) {
        attack.value = Math.max(0, printed + record.stats[carac] - before.stats[carac]);
        const better = record.skills.find(skill => skill.fromTemplate && inFamily(skill, family) && skill.value > attack.value);
        if (better) loose ||= better;
      }
    }
    if (strength && isRanged(attack)) ranged = true;
    if (strength && !isRanged(attack) && isNumber(attack.damage)) { attack.damage += strength; melee = true; }
  });
  if (loose) reminders.push(`${label} : une attaque sans compétence suit sa caractéristique seule ; avec ${skillLabel(loose)}, sa valeur est ${loose.value}.`);
  if (ranged) reminders.push(`${label} : dégâts des tirs inchangés (à ajuster si l’arme ajoute le BF).`);
  if (melee && ['large', 'enormous', 'monstrous'].includes(sizeOf(before))) reminders.push(`${label} : le bonus de dégâts de la Taille n’est pas relevé avec la Force, à ajuster.`);
}

const loreTalent = (talent, loreId) => {
  const lore = loreRows().find(item => item.id === loreId);
  const chaos = CHAOS_LORES.includes(loreId);
  return { name: `${chaos ? 'Chaos Magic' : 'Arcane Magic'} (${lore.spec})`, nameFr: `${chaos ? 'Magie du Chaos' : 'Magie des Arcanes'} (${lore.spec})`, specialization: lore.spec, ...(talent.rank ? { rank: talent.rank } : {}) };
};

/** Armure imprimée au gabarit : `ap` remplace celle du profil (Troll de pierre, « Armour 3 ») ; `detail` (« Hide 2 ») s'y ajoute en pièce. */
function applyArmour(record, template, label, reminders) {
  if (template.removesArmour && record.armour) {
    const { toughnessBonus } = record.armour;
    if (toughnessBonus === undefined) delete record.armour; else record.armour = { toughnessBonus };
    reminders.push(`${label} : armure du profil retirée (p. ${template.page}).`);
  }
  if (!template.armour) return;
  if (isNumber(template.armour.ap)) { record.armour = { ap: template.armour.ap }; return; }
  const [, name, ap] = /^(.*?)\s+(\d+)$/.exec(template.armour.detail || '') || [];
  if (ap && !isNumber(record.armour?.ap) && !record.armour?.detail) {
    record.armour = { ...(record.armour || {}), parts: [...(record.armour?.parts || []), { name, ap: Number(ap) }] };
    if (record.armour.parts.length > 1) reminders.push(`${label} : armure ${name} ${ap} ajoutée, son cumul avec l’armure portée est à régler (p. ${template.page}).`);
  } else reminders.push(`${label} : armure ${template.armour.detail} non fusionnée avec celle du profil, à régler (p. ${template.page}).`);
}

/** Attaques imprimées « SB +N » (Bonus de Force du profil modifié) ; une attaque du même nom garde sa valeur et ses options, ses dégâts sont remplacés. */
function applyStrengthAttacks(record, template) {
  for (const { name, bonus, trait } of template.strengthAttacks || []) {
    const attack = { name, damage: Math.floor(record.stats.F / 10) + bonus, ...(trait ? { trait } : {}) };
    const at = (record.attacks ||= []).findIndex(item => sameName(item, attack));
    if (at >= 0) record.attacks[at] = { ...record.attacks[at], ...attack }; else record.attacks.push(attack);
  }
}

function applyTalents(record, template, selection) {
  record.talents ||= [];
  const extra = [...(selection.randomTalents || []).map(name => ({ name })), ...(template.gifts ? [{ name: 'Gifts of Khaine', rank: selection.gifts.length }] : [])];
  for (const printed of [...(template.talents || []), ...extra]) {
    let talent = printed;
    if (ANY_LORE.test(printed.name)) talent = loreTalent(printed, selection.lore[0]);
    else if (/\s+or\s+/i.test(printed.name)) talent = { ...printed, name: selection[`talent:${printed.name}`][0] };
    const held = record.talents.find(item => sameTalent(item, talent));
    if (!held) { record.talents.push({ ...cloneValue(talent), nameFr: talent.nameFr || talentEntry(talent.name).nameFr }); continue; }
    if ((talent.rank || 1) > (Number(held.rank) || 1)) held.rank = talent.rank;
  }
}

function applyOne(record, printed, wanted, reminders, errors) {
  const label = templateLabel(printed);
  const before = cloneValue(record);
  const refusal = templateRefusal(before, printed);
  if (refusal) { errors.push(`${label} : ${refusal}`); return wanted; }
  const selection = completeSelection(before, printed, wanted);
  const template = withRole(printed, selection);
  const invalidChoices = choiceErrors(templateChoices(before, printed, selection), selection, label);
  errors.push(...invalidChoices);
  for (const [key, delta] of Object.entries(template.modifiers || {})) {
    if (key === 'W') {
      if (!isNumber(record.wounds)) errors.push(`${label} : Blessures absentes du profil, modificateur W non appliqué`);
      else record.wounds = Math.max(1, record.wounds + delta);
      continue;
    }
    if (!BESTIARY_STAT_KEYS.includes(key)) { errors.push(`${label} : modificateur ${key} inconnu`); continue; }
    if (!isNumber(record.stats[key])) { errors.push(`${label} : ${key} absente du profil (case vide), modificateur non appliqué`); continue; }
    record.stats[key] = Math.max(0, record.stats[key] + delta);
  }
  if (errors.length) return selection;
  for (const name of selection.randomTalents || []) {
    const key = TALENT_BONUS[name];
    if (key && isNumber(record.stats[key])) record.stats[key] += 5;
  }

  applyWounds(record, before, template, label, reminders);
  const rows = (template.skills || []).flatMap(skill => {
    const { fixed, choice } = skillPlan(skill, before);
    return fixed || selection[choice.key].map(value => choice.options.find(option => option.value === value).skill);
  });
  for (const text of applySkills(record, before, rows, template)) reminders.push(`${label} : ${text}`);
  applyAttacks(record, before, label, reminders);
  applyStrengthAttacks(record, template);
  applyArmour(record, template, label, reminders);
  applyTalents(record, template, selection);
  for (const trait of template.traits || []) {
    record.traits ||= [];
    const at = record.traits.findIndex(item => (isSize(trait) ? isSize(item) : sameName(item, trait)));
    if (at >= 0) record.traits[at] = cloneValue(trait); else record.traits.push(cloneValue(trait));
  }
  for (const trait of template.optionalTraits || []) {
    const same = item => sameName(item, trait) && fold(item.param) === fold(trait.param);
    if (![...(record.traits || []), ...(record.optionalTraits ||= [])].some(same)) record.optionalTraits.push(cloneValue(trait));
  }
  if (template.size) record.size = template.size;
  for (const keyword of template.keywords || []) if (!(record.keywords ||= []).includes(keyword)) record.keywords.push(keyword);
  for (const text of [...(template.rules || []), ...(template.hints || [])]) reminders.push(`${label} : ${text}`);
  if (spellAllowance(template) && !selection.petty.length && !selection.spells.length) reminders.push(`${label} : aucun sort choisi, le combat proposera tout le catalogue.`);
  for (const talent of record.talents) if (/\bany\b/i.test(nameOf(talent)) && !(before.talents || []).some(item => sameTalent(item, talent)))
    reminders.push(`${label} : Talent ${talent.nameFr || nameOf(talent)}, spécialité à choisir avec le livre (p. ${template.page}).`);
  // « a Savage Orc will use no armour other than a Shield » (Tribes and Tribulations p. 17).
  if (record.id === 'E0-P-398' && (selection.trappings || []).some(item => /Armour/.test(item))) reminders.push(`${label} : un Orc sauvage ne porte aucune armure, hors un bouclier (Tribes and Tribulations p. 17) : décocher l’armure.`);
  if (template.book !== 'L06') reminders.push(`${label} : gabarit d’un supplément, à comparer avec le livre (${template.book} p. ${template.page}).`);
  record.appliedTemplates.push(template.id);
  record.name = `${record.name} (${template.name})`;
  if (record.nameFr) record.nameFr = `${record.nameFr} (${label})`;
  return selection;
}

/**
 * Applique un ou plusieurs gabarits (dans l'ordre) à un profil. Refuse un profil qui est lui-même un gabarit, un gabarit qui n'en est pas un,
 * un choix incomplet, ou une caractéristique modifiée absente du profil (case vide : jamais inventée). `selections` : choix du MJ par
 * identifiant de gabarit. Résultat : `{ record, reminders, errors, selections }` ; `record` est null si `errors` n'est pas vide.
 */
export function applyBestiaryTemplates(base, templates, { selections = {} } = {}) {
  const list = Array.isArray(templates) ? templates : [templates];
  const errors = [];
  if (!base || base.kind === 'template') errors.push('un gabarit s’applique à un profil de créature ou de personnage, pas à un autre gabarit');
  if (!list.length || list.some(template => template?.kind !== 'template')) errors.push('gabarit attendu (genre « template »)');
  if (errors.length) return { record: null, reminders: [], errors, selections: {} };
  const record = cloneValue(base);
  const reminders = [], used = {};
  record.appliedTemplates = [...(base.appliedTemplates || [])];
  for (const template of list) used[template.id] = applyOne(record, template, selections[template.id] || {}, reminders, errors);
  if (errors.length) return { record: null, reminders, errors, selections: used };
  const invalid = validateBestiaryRecord(record);
  return invalid.length ? { record: null, reminders, errors: invalid, selections: used } : { record, reminders, errors: [], selections: used };
}

const armourText = armour => [isNumber(armour?.ap) ? `${armour.ap} PA` : '', armour?.detail || '', ...(armour?.parts || []).map(part => `${gearLabel(part.name)}${isNumber(part.ap) ? ` ${part.ap}` : ''}`)].filter(Boolean).join(', ') || null;

/** Valeurs changées par le gabarit, pour l'aperçu : `{ field, before, after }` (`before` null : ajouté). */
export function templateChanges(base, record) {
  const out = [];
  const push = (field, before, after) => { if (before !== after) out.push({ field, before: before ?? null, after }); };
  for (const key of BESTIARY_STAT_KEYS) push(key, base.stats[key], record.stats[key]);
  push('Blessures', base.wounds, record.wounds);
  push('Armure', armourText(base.armour), armourText(record.armour) ?? 'aucune');
  (record.attacks || []).forEach((attack, at) => {
    const name = attack.nameFr || gearLabel(attack.name);
    push(`Attaque ${name}`, base.attacks?.[at]?.value, attack.value);
    push(`Dégâts ${name}`, base.attacks?.[at]?.damage, attack.damage);
  });
  (record.skills || []).forEach((skill, at) => push(skillLabel(skill), base.skills?.[at]?.value, skill.value));
  (record.talents || []).forEach((talent, at) => {
    const name = talent.nameFr || talentEntry(nameOf(talent)).nameFr;
    if (!base.talents?.[at]) push(`Talent ${name}`, null, talent.rank > 1 ? `rang ${talent.rank}` : 'ajouté');
    else push(`Talent ${name}`, base.talents[at].rank ?? 1, talent.rank ?? 1);
  });
  const detail = trait => (trait ? String(trait.param ?? trait.rating ?? 'présent') : null);
  (record.traits || []).forEach((trait, at) => push(`Trait ${optionalTraitLabel(trait.name)}`, detail(base.traits?.[at]), detail(trait)));
  return out;
}

/**
 * Copie pour la Réserve d'un profil passé par un gabarit : `{ profile, changes, reminders, errors }` ; `profile` est null en cas d'erreur.
 * Les sorts choisis vont dans `spells` (lançables), l'équipement du gabarit dans les notes, l'équipement facultatif du profil dans les
 * coches des Traits optionnels. Le gabarit et les choix restent dans `extensions.v5.bestiary` (`templatedRecord`).
 */
export function buildTemplatedReserveProfile(base, template, { selection = {}, group = '' } = {}) {
  const { record, reminders, errors, selections } = applyBestiaryTemplates(base, template, { selections: { [template?.id]: selection } });
  if (!record) return { profile: null, changes: [], reminders, errors };
  const used = selections[template.id];
  const profile = buildReserveProfileFromBestiary(record.id, { library: [record], group });
  Object.assign(profile.extensions.v5.bestiary, { appliedTemplates: [...record.appliedTemplates], templateRefs: [{ id: template.id, book: template.book, selection: cloneValue(used) }], templateReminders: [...reminders] });
  let choices = readOptionalChoices(null);
  for (const value of used.equipment || []) {
    const [kind, ...rest] = value.split(':');
    const result = (kind === 'attack' ? toggleOptionalAttack : toggleOptionalArmour)(record, choices, rest.join(':'));
    if (!result.ok) return { profile: null, changes: [], reminders, errors: [result.error] };
    choices = result.choices;
  }
  if (used.equipment?.length) profile.extensions.v5.optionalChoices = choices;
  const spells = [...(used.petty || []), ...(used.spells || [])];
  if (spells.length) profile.spells = spells.map(nom => ({ nom }));
  const label = templateLabel(template);
  profile.notes = [profile.notes, used.trappings?.length ? `Équipement (${label}) : ${used.trappings.map(gearLabel).join(', ')}.` : '',
    used.gifts?.length ? `Dons de Khaine (${template.book} p. 68) : ${used.gifts.join(', ')}.` : '', ...(template.rules || []).map(text => `${label}, ${text}`)].filter(Boolean).join('\n');
  return { profile, changes: templateChanges(base, record), reminders, errors: [] };
}

/** Fiche du bestiaire d'une copie passée par un gabarit, refaite avec ses choix ; `base` tel quel pour un profil sans gabarit. */
export async function templatedRecord(base, printed, loadBook) {
  const refs = Array.isArray(printed?.templateRefs) ? printed.templateRefs : [];
  if (!base || !refs.length) return base;
  const templates = await Promise.all(refs.map(async ref => (await loadBook(ref.book)).find(row => row.id === ref.id)));
  if (templates.some(template => !template)) return base;
  return applyBestiaryTemplates(base, templates, { selections: Object.fromEntries(refs.map(ref => [ref.id, ref.selection || {}])) }).record || base;
}

/** Participant ordinaire d'un profil de la bibliothèque après application de gabarits (identifiants d'inventaire). */
export function buildParticipantFromTemplatedBestiary(baseId, templateIds, options = {}) {
  const { library, selections } = options;
  if (!Array.isArray(library)) throw new Error('bibliothèque de profils requise');
  const base = library.find(profile => profile.id === baseId);
  if (!base) throw new Error(`profil de bestiaire inconnu : ${baseId}`);
  const templates = templateIds.map(id => library.find(profile => profile.id === id));
  if (templates.some(template => !template)) throw new Error('gabarit de bestiaire inconnu');
  const { record, reminders, errors } = applyBestiaryTemplates(base, templates, { selections });
  if (!record) throw new Error(`gabarit inapplicable : ${errors.join(' ; ')}`);
  const participant = buildParticipantFromBestiary(baseId, { ...options, library: [record] });
  participant.extensions.v5.bestiary.appliedTemplates = [...record.appliedTemplates];
  participant.extensions.v5.bestiary.templateReminders = reminders;
  return participant;
}
