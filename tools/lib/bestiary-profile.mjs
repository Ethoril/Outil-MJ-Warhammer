/**
 * Lecture structurée d'un bloc de profil (voir bestiary-blocks.mjs) : caractéristiques, Blessures, armure, attaques, compétences,
 * Traits, talents, sorts. Ne garde que des NOMS et des CHIFFRES imprimés ; le texte des clauses n'est jamais conservé.
 */
import { splitSections, splitList, cellValue, clean } from './bestiary-blocks.mjs';

const CARAC_ORDER = ['M', 'CC', 'CT', 'F', 'E', 'I', 'Ag', 'Dex', 'Int', 'FM', 'Soc', 'W'];

/** Caractéristiques imprimées (null = absente) ; pour un gabarit : modificateurs signés. */
export function readStats(cells) {
  const stats = {};
  CARAC_ORDER.forEach((key, index) => { stats[key] = cellValue(cells[index]); });
  return stats;
}

const RATING = /^(?<name>[^()]*?[A-Za-z!'’.\- ]+?)(?:\s*\((?<param>[^]*)\))?(?:\s+(?<rating>[+-]?\d+(?:[-–�]\d+)?\+?))?(?:\s*\((?<printed>\d+)\))?$/;

/** Un élément de liste de Traits : « Armour 3 (7) », « Weapon (Spear) +8 », « Size (Large) », « Web 40 », « Bestial ». */
export function readTraitItem(text) {
  const trait = readTraitItemPlain(text);
  // Un astérisque final marque un Trait conditionnel (la note du bloc dit à quelle condition il tombe).
  return trait && /\*+\s*$/.test(text) ? { ...trait, conditional: true } : trait;
}

/** Équipement : la liste, et les notes à astérisque (« *These fade away… ») qui la suivent dans le bloc. */
export function readTrappings(rawText) {
  // L14 : « Whilst Dalroth could equip himself … he can be expected to have the following items to hand: Blade… » ; la phrase d'introduction n'est pas un objet.
  // « …his preferred attire consists of: Crown… » (L16 p. 32) et « …, add the following: Bandages » (L16 p. 45) : même chose en cours de liste.
  // « Trade Tools (Embalmer, Smith). Outside the hold, add the following: Bandages, Restorative Brew » (L16 p. 45) : variante de la liste, pas une phrase.
  // « The Disc is piled high with all manner of grimoires… » (L17 p. 213) : l'équipement est une phrase de description, gardée en note.
  if (/^The [A-Za-z ]+ (?:is|are) [^,]*\.\s/.test(rawText)) return { items: [], notes: [clean(rawText)] };
  // L'Encombrement « 15/2 » ferme la liste V4 ; le paragraphe de l'encadré voisin qui le suit (Maren Mauer, L20 p. 126) n'est pas de l'équipement.
  const text = rawText.replace(/((?:^|,\s)\d+\/(?:\d+|-))\s+[A-Z][a-z]+ [a-z].*$/, '$1').replace(/\.\s+Outside the hold(?=,\s*add the following:)/, '').replace(/^[A-Z][^:]{20,}\b(?:to hand|following items|equipped with|consists of):\s*/, '').replace(/(^|,\s*)(?:add )?the following:\s*/g, '$1');
  // « Sword * Adalbert is still… » (L02 p. 90) : l'astérisque peut être suivi d'une espace.
  const cut = /\s\*\s?(?=[A-Za-z])/.exec(text);
  // Titre en majuscules d'un profil voisin collé à la liste (« Zweihander, Dagger POWER FAMILIAR but familiars… », L17 p. 182) : la liste s'arrête avant.
  const neighbour = /\s[A-Z][A-Z'’-]{2,}(?:\s[A-Z][A-Z'’-]{2,})+\b/.exec(cut ? text.slice(0, cut.index) : text);
  const end = neighbour ? neighbour.index : (cut ? cut.index : text.length);
  // Descriptions d'objets collées à la liste (« …, Jewellery worth 1,750 GC Armour of Skaldour Master Rune of… », L16 p. 7) : un objet de la liste répété ensuite en intitulé coupe la liste.
  let listText = text.slice(0, end);
  const repeats = splitList(listText).filter(item => item.length >= 8).map(item => listText.indexOf(` ${item} `, listText.indexOf(item) + item.length)).filter(at => at > 0);
  if (repeats.length) listText = listText.slice(0, Math.min(...repeats));
  let items = splitList(listText);
  // Description d'un objet de la liste, collée à elle (« …, Throat Slitter, … Amulet of Thrice-Blessed Copper: A verdigris amulet… », L18 p. 60) :
  // l'élément qui contient « Nom : » répète un objet déjà listé ; il est coupé avant ce nom, la description n'est pas de l'équipement.
  const described = items.findIndex(item => /:\s/.test(item.replace(/\([^)]*\)/g, '')));
  if (described >= 0) {
    const before = clean(items[described].slice(0, items[described].indexOf(':')));
    const repeated = items.slice(0, described).filter(item => before.endsWith(item)).sort((a, b) => b.length - a.length)[0];
    const lead = repeated ? clean(before.slice(0, before.length - repeated.length)) : '';
    items = [...items.slice(0, described), ...(lead ? [lead] : [])];
  }
  return { items, notes: cut ? [clean(text.slice(cut.index))] : [] };
}

function readTraitItemPlain(text) {
  const item = clean(text.replace(/\*+$/, ''));
  if (!item) return null;
  // « Large » seul (Library Disc of Tzeentch, L17 p. 213) : la Taille imprimée comme Trait V4.
  if (/^(?:Tiny|Large|Enormous|Monstrous)$/.test(item)) return { name: 'Size', param: item };
  // « Breath +12 (Fire) » (Salamander, L07 p. 175) : le Souffle V4 porte ses dégâts imprimés, le type est la précision.
  // Quelques lettres de la colonne voisine peuvent s'intercaler (« Breath +17 nd (Brimstone Fire) », Hagdar L16 p. 84) : écartées.
  const breath = /^Breath\s*([+-]\d+)(?:\s+[a-z]{1,3})?\s*\(([^()]*)\)$/.exec(item) || /^Breath\s*([+-]\d+)\s*\(([^()]*)\)$/i.exec(item);
  if (breath) return { name: 'Breath', param: clean(breath[2]), rating: breath[1] };
  // « Breath 1 (Poison) » (Bog Mummy, L31 p. 34) : nombre imprimé sans signe, gardé tel quel.
  const breathPlain = /^Breath\s+(\d+)\s*\(([^()]*)\)$/.exec(item);
  if (breathPlain) return { name: 'Breath', param: clean(breathPlain[2]), rating: breathPlain[1] };
  // « 4 Tentacles (+5) » (Bloodsedge, L31 p. 92) : le bonus de dégâts imprimé entre parenthèses, avec le nombre d'attaques devant.
  const parenthesised = /^(?:(\d+)\s*[x×]?\s*)?(Bite|Horns|Tail|Claws?|Tentacles?|Beak|Slam)\s*\(([+-]\d+)\)$/i.exec(item);
  if (parenthesised) return { name: parenthesised[2].replace(/^./, letter => letter.toUpperCase()), rating: parenthesised[3], ...(parenthesised[1] ? { count: Number(parenthesised[1]) } : {}) };
  // Attaque (« Weapon (Fangs) +7 », « 2x Weapon (Claws) +10 », « Bite +9 ») suivie du nom d'une capacité collée dans la liste : on ne garde que l'attaque.
  const natural = /^(?:(\d+)\s*[x×\uFFFD]?\s*)?(Weapon|Ranged|Bite|Horns|Tail Attack|Tail|Claws?|Tentacles?|Beak|Slam|Tongue Attack)\b\s*(?:d\s*)?(?:\(([^()]*)\))?\s*([+-]\s?\d+)\*?(?:\s*\((\d+)\))?(?:\s*\(([A-Z][^()]*)\))?/i.exec(item);
  if (natural && !/[+-]\d/.test(natural[3] || '')) {
    const trait = { name: natural[2].replace(/^./, letter => letter.toUpperCase()), rating: natural[4].replace(/\s+/g, '') };
    if (natural[3]) trait.param = clean(natural[3]).replace(/([a-z])- (?=[A-Z])/g, '$1-');
    if (natural[1]) trait.count = Number(natural[1]);
    if (natural[5]) trait.printed = Number(natural[5]);
    // « Tail +9 (Pummel) », « Weapon (Obsidian Claws) +10 (Hack, Penetrating) » (Hagdar, L16 p. 84) : qualités de l'attaque entre parenthèses.
    // « Weapon +6 (Claws) » (Xirat'P L17 p. 213, Chaos Fury L23 p. 86) : sans nom avant les dégâts, la parenthèse est le nom de l'arme, pas une qualité.
    if (/^weapon$/i.test(natural[2]) && !natural[3] && natural[6] && !/^see\b/i.test(natural[6])) { trait.param = clean(natural[6]); return trait; }
    const qualities = natural[6] && !/^see\b/i.test(natural[6]) ? splitList(natural[6]).filter(part => /^[A-Z][A-Za-z' -]*(?: \d+)?$/.test(part) && part.split(/\s+/).length <= 3) : [];
    if (qualities.length) trait.qualities = qualities;
    return trait;
  }
  // « Dagger +5 » (Freya Husslhaus, L20 p. 101), « Unarmed +7 » (Willi Pick p. 36), « Melee (Crowbar) +9 » (Gustav Zasle p. 136) : arme V4 imprimée sans le mot « Weapon ».
  const bare = /^(Unarmed|Dagger|Sword|Club|Axe|Hammer|Spear|Staff|Mace|Knife|Fists|Rapier)\s*([+-]\d+)$/i.exec(item) || /^Melee\s*\(([^()]*)\)\s*([+-]\d+)$/i.exec(item);
  if (bare) return { name: 'Weapon', param: clean(bare[1]).replace(/^./, letter => letter.toUpperCase()), rating: bare[2] };
  // « Ranged (Dwarf Crossbow) (80) +10 (Damaging, Impale, Reload 1) » : portée imprimée avant les dégâts, qualités entre parenthèses.
  const ranged = /^(Ranged|Weapon)\s*\(([^()]*)\)\s*\((\d+)\)\s*([+-]\d+)\s*(?:\([^()]*\))?$/i.exec(item);
  // « Blowpipe +1 (20) » (Chameleon Skink, L07 p. 142) : arme à distance imprimée sans « Ranged ( ) » ; portée imprimée entre parenthèses.
  const pipe = /^(Blowpipe)\s*([+-]\d+)\s*\((\d+)\)$/i.exec(item);
  if (pipe) return { name: 'Ranged', param: 'Blowpipe', rating: pipe[2], printed: Number(pipe[3]) };
  // Césure de mise en page dans un nom d'arme (« Aqshy- Infused Powder », Gunna von Sperren L04 p. 65).
  if (ranged) return { name: ranged[1].replace(/^./, letter => letter.toUpperCase()), param: clean(ranged[2]).replace(/([a-z])- (?=[A-Z])/g, '$1-'), rating: ranged[4], printed: Number(ranged[3]) };
  const worn = /^(Armour|Armor)\s*\(([^()]*)\)\s*(\d+)\s*\((\d+)\)$/i.exec(item);
  if (worn) return { name: 'Armour', param: clean(worn[2]), rating: worn[3], printed: Number(worn[4]) };
  const grouped = /^(Weapon|Ranged|Armour|Armor)\s*\((.+)\)$/.exec(item);
  const found = RATING.exec(item);
  if (!found) return { name: item, raw: item };
  const { name, param, rating, printed } = found.groups;
  const trait = { name: clean(name) };
  if (param) trait.param = clean(param);
  // « Armour 1–3 » (Siren, L11 p. 86) : intervalle imprimé, tiret rendu en U+FFFD par le PDF.
  if (rating !== undefined) trait.rating = rating.replace(/[–�]/g, '-');
  if (printed !== undefined) trait.printed = Number(printed);
  // « Fly (80) », « Vol (80) » : une précision purement numérique est la valeur du Trait.
  if (trait.param && /^\d+\+?$/.test(trait.param) && trait.rating === undefined) { trait.rating = trait.param; delete trait.param; }
  // « Weapon (Warhammer +9, Sword +7) » : plusieurs armes dans les parenthèses.
  if (grouped && /\+\d/.test(grouped[2]) && rating === undefined) {
    trait.weapons = splitList(grouped[2]).map(part => {
      const weapon = /^(.*?)\s*([+-]\d+)$/.exec(part);
      return weapon ? { name: clean(weapon[1]), damage: Number(weapon[2]) } : { name: part, damage: null };
    });
    delete trait.param;
  }
  return trait;
}

/** Compétence : « Melee (Basic 65, Two-Handed 65) », « Entertain (Taunt) 27 », « Dodge +10 », « Cool 48 ». */
export function readSkills(text) {
  const skills = [];
  // Césures de mise en page (« Two- handed », « Pole- arm ») recollées ; « Pole-arm » et « Pole Arm » sont la spécialisation Polearm.
  // Fragment de la colonne voisine entre un nom et sa parenthèse (« Melee rd, (Basic 90, Two-handed 100) », Brokk Ironpick L16 p. 32) : écarté.
  // « Ride Horse 42 » (Renia Grünewald, L21 p. 41) : parenthèses oubliées par le livre.
  // « Language im (Wastelander) 51 » (Officer, L25 p. 127) : lettres du voisin sans virgule ; « Sleight 61, of Hand 51 » (Doktor, même page) : valeur du voisin coincée dans un nom coupé en fin de ligne.
  // « Lore (Elves) 59, Theology 69, Oceans 99) » (Triton, L25 p. 149) : parenthèse du livre fermée après le premier nom au lieu de la fin de la liste.
  // « Language (Arabyan 90, … Reikspiel 90) Leadership 90 » (Hulreth, L09 p. 118) : virgule oubliée après une parenthèse de valeurs.
  const joined = text.replace(/(\d)\)\s+(?=[A-Z][a-z]+(?:\s\(|\s\d))/g, '$1), ').replace(/(^|,\s*)Ride ([A-Z][a-z]+) (?=\d)/g, '$1Ride ($2) ').replace(/([\wà-ÿ])- (?=[a-zà-ÿ])/g, '$1-').replace(/\bPole[- ]arm\b/gi, 'Polearm').replace(/(\p{L}) [a-z]{1,3},?(?= \()/gu, '$1').replace(/\bSleight(?: \d+,)? of Hand\b/g, 'Sleight of Hand').replace(/\bLore \(([^()]*)\) (\d+), ([^()]*\d)\)(?=,|\s*$)/g, 'Lore ($1 $2, $3)');
  // Note à astérisque collée à la dernière compétence (« Swim 35 *All Tests connected with… », L01 p. 78) : la liste s'arrête avant.
  for (const rawItem of splitList(joined.replace(/\s\*\s?[A-Z][\s\S]*$/, '')).map(entry => entry.replace(/\s*\*+$/, ''))) {
    // « Language (Magick 74, Reikspiel) 48 » (L18 p. 97) : la dernière spécialisation a sa valeur après la parenthèse.
    // « Track 80 r » (Scorath, L09 p. 103) : lettre isolée de la colonne voisine après la dernière valeur.
    const item = rawItem.replace(/\s*\(\+\d+ SL[^)]*\)\s*$/, '').replace(/(\d)\s+[a-z]$/, '$1').replace(/^([A-Za-z][A-Za-z ]*?)\s*\((\d+)\)$/, '$1 $2').trim().replace(/^(.+?)\s*\(([^)]*\d[^)]*[^\d\s)])\)\s*(\d+)$/, '$1 ($2 $3)');
    // Une ou plusieurs spécialisations avec leur valeur dans la parenthèse : « Melee (Basic 76) », « Melee (Basic 65, Two-Handed 65) ».
    const grouped = /^(.+?)\s*\(([^)]*\d[^)]*)\)$/.exec(item);
    if (grouped) {
      // Valeurs collées sans virgule (« Basic 61 Polearm 51 ») ou séparées par un point (« Politics 73. Warfare 78 ») : coquilles du livre.
      for (const part of splitList(grouped[2].replace(/(\d)\.\s+(?=[A-Z])/g, '$1, ').replace(/(\d)\s+(?=[A-Z][a-z])/g, '$1, '))) {
        const sub = /^(.*?)\s+([+-]?\d+)$/.exec(part);
        if (sub) skills.push({ name: `${clean(grouped[1])} (${clean(sub[1])})`, value: Number(sub[2]), modifier: /^[+-]/.test(sub[2]) });
        // « Language (Bretonnian 90, Elthárin, Magick 95) » (Kernethar Grimwitch, L09 p. 126) : spécialisation imprimée sans valeur, signalée plutôt que perdue.
        else if (/^\p{Lu}[\p{L}'’ ]{2,25}$/u.test(part)) skills.push({ name: `${clean(grouped[1])} (${clean(part)})`, value: null, modifier: false, unvalued: true });
      }
      continue;
    }
    // « Secret Signs (Guilder)40 » : espace oublié par le livre après la parenthèse.
    const single = /^(.*?)\s+([+-]?\d+)$/.exec(item) || /^(.*\))([+-]?\d+)$/.exec(item);
    skills.push(single ? { name: clean(single[1]), value: Number(single[2]), modifier: /^[+-]/.test(single[2]) } : { name: item, value: null, modifier: false });
  }
  return skills;
}

/** Talents : noms (avec spécialisation entre parenthèses, rang entier final), sans clause. */
export function readTalents(text) {
  return splitList(text).map(item => {
    // Titre en majuscules d'un profil voisin collé au dernier talent (« …(see page 186) SPELL FAMILIAR », L17 p. 182).
    item = item.replace(/\s+[A-Z][A-Z'’-]{2,}(?:\s+[A-Z][A-Z'’-]{2,})+$/, '');
    // Phrase du texte voisin collée après la parenthèse du dernier talent (« …(see page 186) The familiars formed in the halls… », L17 p. 182).
    item = item.replace(/(\))\s+(?:The|This|These|A|An)\s+[a-z][\s\S]*$/, '$1');
    // Une longue parenthèse est une clause de règle, sauf liste de spécialisations (« Arcane Magic (Beasts, Death, Fire, Heavens, Light, Life, Metal, Shadow) »).
    // Un astérisque final (« Strike Mighty Blow 2* », Krag-Breaker L11 p. 25) marque une valeur conditionnelle : le talent et son rang restent.
    const base = clean(item.replace(/[.*]+$/, '').replace(/\s*\((?:[^()]*\s){7,}[^()]*\)\s*$/, group => (/^\s*\((?:[A-Z][\w'’-]*(?: (?:of )?[A-Z][\w'’-]*){0,2})(?:, (?:[A-Z][\w'’-]*(?: (?:of )?[A-Z][\w'’-]*){0,2}))+\)\s*$/.test(group) ? group : '')).replace(/:.*$/, ''));
    const ranked = /^(.*?)\s+(\d+)$/.exec(base);
    // « Ancestral Grudge 2 (Orcs and Goblins, Skaven) » (Brokk Ironpick, L16 p. 32) : le rang précède la parenthèse de spécialisation.
    const rankedBefore = ranked ? null : /^(.*?)\s+(\d+)\s*(\([^()]*\))$/.exec(base);
    if (rankedBefore) return { name: clean(`${rankedBefore[1]} ${rankedBefore[3]}`), rank: Number(rankedBefore[2]) };
    return ranked ?{ name: clean(ranked[1]), rank: Number(ranked[2]) } : { name: base };
  });
}

/** Liste « Nom : clause Nom : clause » (format V5) : noms reconnus d'après un dictionnaire, dans l'ordre d'apparition. */
export function readDescribedNames(text, dictionary) {
  const names = [];
  const escaped = [...dictionary].sort((a, b) => b.length - a.length).map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return names;
  const pattern = new RegExp(`(?:^|\\s)(${escaped.join('|')})(\\s*\\([^)]*\\))?(\\s+[+\\d][\\d+]*)?\\s*:`, 'g');
  for (const found of text.matchAll(pattern)) names.push(clean(`${found[1]}${found[2] || ''}${found[3] || ''}`));
  return names;
}

/** Attaques V5 : « Hooves and Tusks: (40/+6) Free Attack only when Charging » → { name, value, damage, note }. */
// Qualités, défauts et clauses qui suivent la valeur d'une attaque (le nom de la suivante vient juste après, sans séparateur).
const QUALITY_START = /^(?:Accurate|Blackpowder|Blast|Damaging|Defensive|Distract|Entangle|Fast|Hack|Impact|Impale|Penetrating|Pistol|Precise|Pummel|Repeater \d+|Repeater(?!\s+[A-Z])|Shield|Trap Blade|Unbreakable|Wrap|Dangerous|Imprecise|Reload(?: \d+)?|Slow|Tiring|Undamaging|Partial|Ugly|Magical|Unbalanced|Slashing|\d+ yards?|Damage inflict \d+ [A-Z][a-z]+ Conditions?|Free Attack only when Charging|Lose Momentum to make this Free Attack)\b,?\s*/i;

export function readAttacks(text) {
  const attacks = [];
  // Le deux-points est facultatif (L10 V5 : « Bow (50/+7) range of 50 yards with the Impale Quality Hand Weapon (42/+6) »).
  const pattern = /(?:^|\s)([A-Z][^:()]*?)(?:\s*\(([^()]*)\))?\s*(?::\s*)?\(\s*(\d+)\s*\/\s*([+-]?\d+)\s*\)/g;
  const marks = [...text.matchAll(pattern)];
  marks.forEach((mark, index) => {
    const end = index + 1 < marks.length ? marks[index + 1].index : text.length;
    const tail = clean(text.slice(mark.index + mark[0].length, end));
    let name = clean(mark[1]);
    // Sans deux-points, le nom suit la fin de la phrase de l'attaque précédente (« … Impale Quality Hand Weapon ») : coupé après « Quality ».
    // « Repeater Handbow and Bolts: (90/+6) » (L09 p. 122) est un nom d'attaque : « Repeater » n'est une qualité que seul ou suivi d'un nombre.
    const afterQuality = /^.*\b(?:Qualit(?:y|ies)|Flaws?)\s+(?=[A-Z])/.exec(name);
    if (afterQuality && attacks.length) { const previous = attacks[attacks.length - 1]; previous.tail = clean(`${previous.tail || ''} ${afterQuality[0]}`); name = name.slice(afterQuality[0].length); }
    const peeled = [];
    for (let found = QUALITY_START.exec(name); found && found[0].length < name.length; found = QUALITY_START.exec(name)) { peeled.push(found[0].replace(/,\s*$/, '').trim()); name = name.slice(found[0].length); }
    if (peeled.length && attacks.length) { const previous = attacks[attacks.length - 1]; previous.tail = clean(`${previous.tail || ''} ${peeled.join(', ')}`); }
    const attack = { name: clean(name), value: Number(mark[3]), damage: Number(mark[4]) };
    if (mark[2]) attack.detail = clean(mark[2]);
    if (/^Optional/i.test(attack.name)) { attack.optional = true; attack.name = clean(attack.name.replace(/^Optional\s*/i, '')); }
    if (tail) attack.tail = tail;
    attacks.push(attack);
  });
  return attacks;
}

/** Armure V5 : « Toughness Bonus: 4 Hide: +1 AP Optional Light Armour: +1 AP » ; V4 : trait Armour. */
export function readArmour(text) {
  const result = { parts: [] };
  // « Toughness Bonus: +3 » (Elsbeth Blattner, L10 p. 15) : signe imprimé devant le nombre.
  const tb = /Toughness Bonus:\s*\+?(\d+)/.exec(text);
  if (tb) result.toughnessBonus = Number(tb[1]);
  // « Shield: +2 AP when Opposing an attack with Dodge or Melee » (Damina Hroska, L09 p. 73) : PA conditionnels, jamais ajoutés d'office (partie facultative avec sa condition).
  for (const part of text.matchAll(/(Optional\s+)?([A-Z][A-Za-z' -]*?):\s*\+(\d+)\s*AP(?:\s+to\s+([A-Za-z ,and]+?)|\s+((?:Body|Head|Arms?|Legs?)(?:(?:,\s*|\s+and\s+)(?:Body|Head|Arms?|Legs?))*)(?=\s|$))?(?:\s+and\s+\+(\d+)\s*SL)?(?:\s+(when\s+[A-Za-z ,]+?))?(?=\s+(?:Optional|[A-Z][A-Za-z' -]*:)|$)/g)) {
    if (/^Toughness Bonus/.test(part[2])) continue;
    // « Breastplate: +2 AP Body » (L10 p. 85) : la zone suit « AP » sans « to ».
    const locations = part[4] || part[5];
    // « Optional Shield: +2 AP and +1 SL when Opposing an attack with Dodge or Melee » (L06 p. 343 et autres) : bonus de DR conditionnel, gardé tel qu'imprimé.
    result.parts.push({ name: clean(part[2]), ap: Number(part[3]), optional: Boolean(part[1]) || Boolean(part[7]), ...(locations ? { locations: clean(locations) } : {}), ...(part[6] ? { slBonus: Number(part[6]) } : {}), ...(part[7] ? { condition: clean(part[7]) } : {}) });
  }
  return result;
}

// Intitulés de listes de sorts : « Petty », « Petty Magic Spells », « Arcane and Lore », « Lore of Light », « Light » (Domaine seul), « Lore of Death Magic »… (sans deux-points).
const BARE_LORES = 'Beasts|Death|Fire|Heavens|Life|Light|Metal|Shadows|Hedgecraft|Necromancy|Daemonology|Witchcraft|Tzeentch|Nurgle|Slaanesh|Khorne|Dark Magic';
const SPELL_LABELS = String.raw`Petty(?: Magic(?: Spells)?| Spells)?|Arcane(?: Magic)?(?: and Lore)?(?: Spells)?|Lore of the Big Waaagh!|Lore of [A-Z][^:,]*?|Magic of [A-Z][a-z]+|High Magic|Chaos Magic|(?:${BARE_LORES})(?: Spells)?|[^\s:,]+ Marsh Magic|Little Waaagh!`;
const SPELL_LABEL_ONLY = new RegExp(`^(?:${SPELL_LABELS})$`);
const SPELL_PIECE = new RegExp(`(?:^|\\s)(${SPELL_LABELS}):`);
// Prose à la place d'une liste (« Choose up to 3 spells… », « All Lore of Death spells, at GM's discretion », « As above, plus… »).
const SPELL_PROSE = /\b(?:spells?|knows|Choose|memorised|discretion)\b|^As above/;

/** Intitulé canonique : « Petty Magic Spells » → « Petty », « Lore of Death Magic » → « Lore of Death », « Light » → « Lore of Light ». */
export function canonicalSpellLabel(label) {
  const text = clean(label);
  if (/^Petty\b/.test(text)) return 'Petty';
  if (/^Arcane\b.*\bLore\b/.test(text)) return 'Arcane and Lore';
  if (/^Arcane\b/.test(text)) return 'Arcane';
  const bare = new RegExp(`^(${BARE_LORES})(?: Spells)?$`).exec(text);
  if (bare) return bare[1] === 'Dark Magic' ? 'Lore of Dark Magic' : `Lore of ${bare[1]}`;
  return text.replace(/ Spells$/, '').replace(/^(Lore of (?!Dark Magic$)[A-Z][a-z]+) Magic$/, '$1');
}

/** Noms de sorts d'une liste imprimée : numéros de page, renvois « (see page 137) », césures et point final retirés. */
export function spellNames(text) {
  const sentence = String(text).search(/\.\s/);
  const list = (sentence >= 0 ? text.slice(0, sentence) : text).replace(/\.\s*$/, '');
  return splitList(list.replace(/\(?(?:see )?page \d+\)?/gi, ' ').replace(/(?<=[a-z])-\s+(?=[A-Z])/g, '-').replace(/\s\d{1,3}(?=\s|,|$)/g, ' ').replace(/\*/g, ''))
    .map(item => clean(item)).filter(Boolean);
}

/**
 * Sorts : { « Petty »: [...], « Arcane »: [...], « Lore of X »: [...], spells: [liste sans intitulé], notes: [prose] }.
 * Les intitulés viennent de sections propres (V4) ou du texte d'une section (« Petty Magic: A, B Lore of Death: C », V5 ou liste collée à la précédente).
 */
export function readSpells(sections) {
  const spells = {};
  const addList = (label, text) => {
    const value = clean(text);
    // Une phrase du texte voisin qui commence par « Spells » (« Spells from Colour Magic Lores… », L09 p. 52) n'est pas une liste.
    if (!value || /^[a-z]/.test(value)) return;
    if (SPELL_PROSE.test(value)) { (spells.notes ||= []).push(value.split(/(?<=\.)\s+(?=[A-Z])/).slice(0, 2).join(' ').replace(/\s+\d{1,3}$/, '')); return; }
    const names = spellNames(value);
    if (!names.length) return;
    const key = label === null ? 'spells' : canonicalSpellLabel(label);
    spells[key] = [...(spells[key] || []), ...names.filter(name => !(spells[key] || []).includes(name))];
  };
  const addText = (label, text) => {
    const pieces = String(text).split(SPELL_PIECE);
    addList(label, pieces[0]);
    for (let i = 1; i + 1 < pieces.length; i += 2) addList(pieces[i], pieces[i + 1]);
  };
  for (const [label, text] of Object.entries(sections)) {
    if (label === 'Spells') addText(null, text);
    else if (SPELL_LABEL_ONLY.test(label)) addText(label, text);
  }
  return spells;
}

/**
 * Liste de Traits d'une section : V4 = liste à virgules (une règle spéciale « Nom : clause » arrête la liste et n'est gardée que par son
 * nom) ; V5 = « Nom : clause Nom : clause », noms reconnus d'après le dictionnaire.
 */
export function listTraits(text, mode, dictionary, key) {
  const out = { [key]: [] };
  if (mode === 'v5' && dictionary.size && /:/.test(text)) {
    out[key] = readDescribedNames(text, dictionary).map(readTraitItem).filter(Boolean);
    return out;
  }
  const rules = [];
  // « Ranged (Warp Blade) +7 (48) or Ranged (Warplock Pistol) +9 (20) » (Warlock Engineer, L11 p. 95) : l'arme après « or » est une alternative, lue comme une attaque facultative.
  const entries = splitList(text).flatMap(item => {
    const parts = item.split(/\s+or\s+(?=(?:Ranged|Weapon)\s*\()/);
    return parts.map((part, index) => ({ item: part, alternative: index > 0 }));
  });
  for (const { item, alternative } of entries) {
    // Un « : » dans une parenthèse (« Acute Sense (Vision: as Character Talent) ») fait partie du Trait, pas d'une règle spéciale.
    // « Venom Spiteful � Drakwald Mancatchers… » (L11 p. 13) : la règle spéciale s'ouvre sur un tiret au lieu d'un deux-points ; le Trait qui la précède est celui du dictionnaire.
    const masked = item.replace(/\([^)]*\)/g, group => ' '.repeat(group.length));
    const dash = dictionary.size && masked.indexOf(':') < 0 ? masked.search(/\s[�–—]\s/) : -1;
    // Le tiret ne compte que derrière un nom du dictionnaire suivi d'un titre (« Venom Spiteful ») ; ailleurs la liste continue comme avant.
    const dashHead = dash >= 0 ? clean(item.slice(0, dash)) : '';
    const dashed = dash >= 0 && [...dictionary].some(name => dashHead.startsWith(`${name} `) && /^[A-Z][A-Za-z'’ -]*$/.test(dashHead.slice(name.length + 1)));
    const colon = dashed ? dash : masked.indexOf(':');
    if (colon >= 0) {
      const head = clean(item.slice(0, colon));
      // « Weapon (Claws) +11 Toxic Bile: … », « Weapon +8 Font of Flame: … » : l'attaque imprimée est un Trait, le titre qui la suit est la règle spéciale.
      const attackHead = /^((?:Weapon|Ranged|Bite|Horns|Tail(?: Attack)?|Claws?|Tentacles?|Beak|Slam|Tongue Attack)\b.*?[+-]\s?\d+(?:\s*\(\d+\))?)\s+([A-Z][A-Za-z'’-]*(?:\s+(?:(?:of|the|and|in|to|with)\s+)?[A-Z][A-Za-z'’-]*){0,3})$/.exec(head);
      if (attackHead) { const attack = readTraitItem(attackHead[1]); if (attack) out[key].push(attack); rules.push(attackHead[2]); break; }
      const known = [...dictionary].filter(name => head === name || head.startsWith(`${name} `)).sort((a, b) => b.length - a.length)[0];
      if (known && head !== known) { out[key].push(readTraitItem(known)); rules.push(clean(head.slice(known.length))); } else rules.push(head);
      break;
    }
    const trait = readTraitItem(item);
    if (trait) out[key].push(alternative ? { ...trait, alternative: true } : trait);
  }
  if (rules.length) out.specialRules = rules;
  return out;
}

/** Profil structuré d'un bloc : { stats, sections… } (aucune clause recopiée). */
export function parseBlock(block, { traitDictionary = new Set(), talentDictionary = new Set() } = {}) {
  const { sections, lead, mode } = splitSections(block.bodyLines);
  const profile = { title: block.title, stats: readStats(block.cells) };
  // Valeurs suivies d'un astérisque (note de bas de bloc, valeur conditionnelle) : signalées, la valeur imprimée reste celle du tableau.
  const starred = CARAC_ORDER.filter((key, index) => /\*/.test(String(block.cells[index] ?? '')));
  if (starred.length) profile.starred = starred;
  const warnings = [];
  if (sections.Attacks) profile.attacks = readAttacks(sections.Attacks);
  if (sections.Armour) profile.armour = readArmour(sections.Armour);
  // « Weapon (Rapier) +10 or (Zweihander) +11 » (Luthor Harkon, L07 p. 73) : deux armes au choix, deux Traits Weapon.
  if (sections.Traits !== undefined) Object.assign(profile, listTraits(mode === 'v4' ? sections.Traits.replace(/\bWeapon \(([^()]+)\) (\+\d+) or \(([^()]+)\) (\+\d+)/g, 'Weapon ($1) $2, Weapon ($3) $4') : sections.Traits, mode, traitDictionary, 'traits'));
  // L10 (V5) : « Armour +3 AP All Locations » ouvre la liste des Traits ; c'est l'armure du profil, sur toutes les zones.
  const traitArmour = /^Armour\s+\+(\d+)\s+AP\b/.exec(sections.Traits || '');
  if (traitArmour && !profile.armour?.parts?.length) profile.armour = { parts: [{ name: 'Armour', ap: Number(traitArmour[1]) }] };
  // « Traits*: » : tous les Traits de la rubrique sont conditionnels (la note à astérisque dit à quelle condition).
  if (profile.traits && /\bTraits\*\s*:/.test(block.body || '')) profile.traits = profile.traits.map(trait => ({ ...trait, conditional: true }));
  if (sections.Traits === undefined && mode === 'v5' && traitDictionary.size) {
    const scanned = readDescribedNames(block.body, traitDictionary).map(readTraitItem).filter(Boolean);
    if (scanned.length) profile.traits = scanned;
  }
  // L10 (V5) : rubrique « Traits and Talents » ; un nom du catalogue des talents est un talent, le reste un Trait.
  if (sections['Traits and Talents']) {
    // Traits décrits (« Nom : clause. ») suivis de la liste des talents sur la ligne suivante (L09 p. 122) : la liste ne reste pas collée à la dernière clause.
    const mixed = sections['Traits and Talents'];
    const cut = /:/.test(mixed) ? mixed.lastIndexOf('. ') : -1;
    // Liste décrite en entier (« Hatred (High Elves): See… Night Vision: See… Accurate Shot: … », L09 p. 81) : noms reconnus d'après les deux dictionnaires.
    const outsideParens = mixed.replace(/\([^)]*\)/g, group => ' '.repeat(group.length));
    const described = /:/.test(mixed) && (outsideParens.indexOf(',') < 0 || outsideParens.indexOf(',') > outsideParens.indexOf(':'));
    const union = new Set([...traitDictionary, ...talentDictionary]);
    const plainTail = cut >= 0 && !/:/.test(mixed.slice(cut + 2));
    const describedItems = described && union.size ? readDescribedNames(plainTail ? mixed.slice(0, cut + 1) : mixed, union) : [];
    const items = describedItems.length ? [...describedItems, ...(plainTail ? splitList(mixed.slice(cut + 2)) : [])] : (plainTail ? [...splitList(mixed.slice(0, cut + 1)), ...splitList(mixed.slice(cut + 2))] : splitList(mixed));
    // « Arcane Magick (Beasts) Bookish » (Kelrathi, L09 p. 104) : coquille du livre, Magick pour Magic.
    const baseName = item => clean(item.replace(/\.$/, '').replace(/\s*\(.*\)\s*$/, '').replace(/\s+\d+$/, '').replace(/^Arcane Magick\b/, 'Arcane Magic'));
    const flat = name => name.toLowerCase().replace(/[-\s]+/g, '');
    const talentNames = new Set([...talentDictionary].map(flat));
    // « Acute Sense (Taste) Attractive » : virgule oubliée après une parenthèse, chaque moitié doit être un talent (séparées plus tard par `splitGluedTalent`).
    const isTalent = item => talentNames.has(flat(baseName(item))) || (/\)\s+[A-Z]/.test(item) && item.split(/(?<=\))\s+/).length === 2 && item.split(/(?<=\))\s+/).every(part => talentNames.has(flat(baseName(part)))));
    // Un nom connu des deux dictionnaires (Night Vision, Fearless) reste aussi un Trait, comme avant la lecture de cette rubrique.
    // Tous les éléments passent aussi par la lecture des Traits : l'étape suivante (`cleanTraits`) ne garde que les noms de Trait connus.
    const traits = items.map(readTraitItem).filter(Boolean);
    // Le balayage des Traits décrits a déjà lu ceux de cette rubrique : pas de doublon.
    const known = new Set((profile.traits || []).map(trait => `${trait.name}|${trait.param || ''}`));
    const fresh = traits.filter(trait => !known.has(`${trait.name}|${trait.param || ''}`));
    if (fresh.length) profile.traits = [...(profile.traits || []), ...fresh];
    const talents = readTalents(items.filter(isTalent).join(', '));
    if (talents.length) profile.talents = [...(profile.talents || []), ...talents];
  }
  // « Breath (Fire or Poison): See the WFRP Core Rulebook… » dans la ligne Attacks (V5, War Hydra L09 p. 47, Dragon L06 p. 330) : le Souffle est un Trait, sans dégâts imprimés.
  const breathLine = /\bBreath\s*\(([^()]*)\)/.exec(sections.Attacks || '');
  if (breathLine && !(profile.traits || []).some(trait => trait.name === 'Breath')) profile.traits = [...(profile.traits || []), { name: 'Breath', param: clean(breathLine[1]) }];
  // « … beat them senseless for later torture. Ranged (Net 3) (6) » (Night Goblins, L11 p. 28) : arme facultative imprimée dans la prose, sans dégâts (Net 3, portée 6) ; gardée en note du profil, jamais comme attaque inventée.
  const printedOption = sections['Attack Traits'] === undefined ? null : /\.\s+[^.]*?\b(Ranged \([A-Za-z -]+ \d+\) \(\d+\))/.exec(sections['Attack Traits']);
  if (printedOption) profile.notes = [...(profile.notes || []), `Option: ${printedOption[1]}`];
  if (sections['Attack Traits'] !== undefined) Object.assign(profile, listTraits(sections['Attack Traits'], mode, traitDictionary, 'attackTraits'));
  const optional = sections['Optional Traits'] ?? sections.Optional ?? sections.Options;
  // « … Trained (Broken, Drive) Note: The small but vicious dog… » (L06 p. 325) : la note qui suit la liste n'en fait pas partie.
  // « Trained (Broken, Guard) When facing an especially irksome… » (Drakwald Mancatcher, L11 p. 13) : la prose qui suit la dernière parenthèse n'est pas un Trait.
  // « Optional: Stealthy Before a Night Goblin tribe commits… » (L11 p. 28), « …, Mutation The Warlock Engineers that lead… » (L11 p. 95) : le dernier nom, sans parenthèse, est suivi de la prose voisine.
  // « Optional: Swarm Posterior Flame: The Fireleech will… » (L07 p. 168) : la règle spéciale d'un Trait facultatif suit la liste ; la liste s'arrête au nom du dictionnaire qui précède le titre de la règle.
  const optionalHead = (() => {
    if (optional === undefined || !traitDictionary.size) return optional;
    const masked = optional.replace(/\([^)]*\)/g, group => ' '.repeat(group.length));
    const colon = masked.indexOf(':');
    if (colon < 0) return optional;
    const items = splitList(optional.slice(0, colon));
    const last = items.pop() || '';
    const known = [...traitDictionary].filter(name => last.startsWith(`${name} `) && /^[A-Z][A-Za-z'’ -]*$/.test(last.slice(name.length + 1))).sort((a, b) => b.length - a.length)[0];
    return known ? [...items, known].join(', ') : optional;
  })();
  // « …, Territorial, Trained (War). » (Carrion, L26 p. 118) : le point final de la liste ne fait pas partie du dernier Trait.
  // « Trained (Broken, Guard, Magic, Mount, War) Remove Bestial, Change Size… » (Wyvern, L11 p. 32) : virgule oubliée par le livre avant une option « Remove ».
  const optionalList = optionalHead === undefined ? '' : optionalHead.replace(/\)\s+(?=Remove\b)/, '), ').replace(/\s+Note:.*$/, '').replace(/\)\s+(?=[A-Z][a-z]+\s+[a-z]+\s+[a-z]+).*$/, ')').replace(/(^|,\s*)([A-Z][A-Za-z'’-]+(?: [A-Z][A-Za-z'’-]+)??)\s+(?=(?:[`‘]\w+|[A-Z][a-z]+\s+[a-z]+\s+[a-z]+\s+[a-z]+|[A-Z][A-Za-z']+(?:\s+[A-Z][A-Za-z']+){0,3}\s+(?:are|is|was|were|has|have|can|will|may)\s+[a-z]+|(?:The|A|An|Before|After|When|While|If|Some|Many|Most|These|Those|This|That|In|On|At|For|With|Each|All|Any|Only|Once|Although|Unlike)\s+[A-Za-z]+\s+[A-Za-z]+)).*$/, '$1$2');
  // « Options: Three of the Plague Monks are suffering from Foaming Lungrot… » (Plague Monk, L16 p. 90) : de la prose, pas une liste de Traits ; gardée en note du profil.
  const optionalProse = optional !== undefined && sections.Options !== undefined && /^(?:[A-Z][a-z]+ (?:of|are|is|may|can|have|has)\b|Unless\b)/.test(optionalList);
  // « Any Creature Traits the GM feels appropriate » (Mutant, L06 p. 347) : consigne imprimée, pas un Trait ; gardée en note du profil.
  const optionalAny = optional !== undefined && /^Any\b[^,]*\bthe GM\b/.test(optionalList);
  if (optionalAny) profile.notes = [...(profile.notes || []), `Optional Traits: ${clean(optionalList)}`];
  if (optional !== undefined && !optionalProse && !optionalAny) profile.optional = splitList(optionalList.replace(/\.\s*$/, '')).map(readTraitItem).filter(Boolean);
  if (optionalProse) profile.notes = [...(profile.notes || []), `Options: ${clean(optionalList)}`];
  // Q34a : la note imprimée (Traits du chien de ratier, L06 p. 325) est gardée en note du profil, jamais perdue.
  const optionalNote = optional === undefined ? null : /\s+(Note:.*)$/.exec(optional);
  if (optionalNote) profile.notes = [...(profile.notes || []), clean(optionalNote[1])];
  if (sections.Skills) profile.skills = readSkills(sections.Skills);
  // Liste décrite (V5) : le premier deux-points précède la première virgule. Liste simple avec une clause (« Criminal, …, Doomed: "…", … », L04 p. 64) : lue comme liste.
  const describedTalents = sections.Talents && /:/.test(sections.Talents) && talentDictionary.size && !(sections.Talents.indexOf(',') >= 0 && sections.Talents.indexOf(',') < sections.Talents.indexOf(':'));
  // « Read/Write *Parzival's Status has been effectively reduced… » (L18 p. 115) : la note à astérisque qui suit les talents est une note du profil.
  const talentStar = sections.Talents ? /\s\*\s?(?=[A-Z])/.exec(sections.Talents) : null;
  const talentsText = talentStar ? sections.Talents.slice(0, talentStar.index) : sections.Talents;
  if (talentsText) profile.talents = describedTalents ? readDescribedNames(talentsText, talentDictionary).map(name => ({ name })) : readTalents(talentsText);
  // « Possessions: Mail coat, helmet, axe » (L18 p. 117) : l'équipement d'un mort-vivant.
  const trappingsText = sections.Trappings || sections.Possessions;
  if (trappingsText) {
    const { items, notes } = readTrappings(trappingsText);
    profile.trappings = items;
    if (notes.length) profile.notes = [...(profile.notes || []), ...notes];
  }
  if (sections['Traits note']) profile.notes = [...(profile.notes || []), `* ${clean(sections['Traits note'])}`];
  // Q27d : "Marks: Mark of Hysh, Stoicism" (Magiciens, L17) : note du profil.
  // L10 (V5) : rubriques « Blessings » (Cacciatore p. 14) et « Miracles: » (Seiren Walburg p. 92), listes de noms gardées en note du profil.
  for (const label of ['Blessings', 'Miracles']) if (mode === 'v5' && sections[label]) profile.notes = [...(profile.notes || []), `${label}: ${clean(sections[label])}`];
  // « Fate Points: 2 » (Brunner, L04 p. 111 ; Gotrek, L16 p. 79) : Points de Destin imprimés, gardés tels quels.
  const fate = /^(\d+)\b/.exec(sections['Fate Points'] || sections['Fate Point'] || '');
  if (fate) profile.fatePoints = Number(fate[1]);
  if (sections.Marks) profile.notes = [...(profile.notes || []), `Marks: ${clean(sections.Marks)}`];
  if (talentStar) profile.notes = [...(profile.notes || []), clean(sections.Talents.slice(talentStar.index).replace(/\s*\*\s*/, ''))];
  if (sections.Mutations) profile.mutations = splitList(sections.Mutations);
  const spells = readSpells(sections);
  if (Object.keys(spells).length) profile.spells = spells;
  if (lead && !/^M\b/.test(lead)) profile.hasLead = true;
  return { profile, warnings, sections };
}
