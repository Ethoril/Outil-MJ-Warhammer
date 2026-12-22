/**
 * Gabarits des suppléments relus un par un contre leur livre (Temple of Spite L09 p. 53-56, Tribes and Tribulations L12 p. 16-17 et 88-89,
 * Up in Arms L13 p. 115, Middenheim L19 p. 116) : ce que l'extraction avait perdu ou mélangé. Les gabarits conformes n'y figurent pas.
 * Champs propres aux gabarits, lus par js/core/bestiary-templates.js :
 * - `roles` : variantes imprimées (« Knights only », « if spearman »), une seule choisie ; leur compétence remplace celle du même nom ;
 * - `gifts` : 1 à 3 Dons de Khaine ; `randomTalents` : Talents de départ aléatoires ; `allSkills` : modificateur de toutes les compétences ;
 * - `optionalTrappings` : équipement imprimé « Optional » ; `strengthAttacks` : attaques « SB +N » ; `removesArmour` : armure du profil retirée ;
 * - `admits` : profils admis, quand le livre réserve le gabarit ; `rules` : règle spéciale non calculée, portée en note ; `hints` : rappel ;
 * - `withheld` : raison pour laquelle le gabarit n'est pas proposé.
 */
const skill = (name, nameFr, value) => ({ name, nameFr, value, modifier: true });
const talents = (...names) => names.map(name => ({ name }));
const push = (record, key, ...items) => { (record[key] ||= []).push(...items); };
const drop = (record, key, ...names) => { record[key] = record[key].filter(item => !names.includes(item.name)); };

const ELF = 'gabarit prévu pour un des profils d’Elfe noir de la p. 44.';
const DARK_MAGIC = 'le livre permet aussi les sorts du Domaine de la Magie noire (p. 64), absents du catalogue : à ajouter à la main.';
const MOUNT = 'avec une monture (p. 19), ajouter Chevaucher (au choix) +15 (p. 16).';
const HIRELING = 'gabarit prévu pour un mercenaire ou un employé (p. 115).';
const UNTYPED_TROLLS = ['E0-P-088', 'E0-P-403'];
const TROLLS = [...UNTYPED_TROLLS, 'E0-P-030', 'E0-P-963'];
const HANDBOW = ['Repeater Handbow and 21 Bolts'];
const hint = text => record => push(record, 'hints', text);
const all = (...steps) => record => steps.forEach(step => step(record));
const bow = value => [{ key: 'none', label: 'Sans arc' }, { key: 'bow', label: 'Avec arc', skills: [skill('Ranged (Bow)', 'Projectiles (Arc)', value)], trappings: ['Bow and 12 Arrows'] }];

export const TEMPLATE_PATCHES = Object.freeze({
  // ── Temple of Spite, p. 53-56 ──
  'E0-P-326': all(hint(ELF), record => {
    record.talents = talents('Rapid Reload or Shieldsman', 'Read/Write');
    record.trappings = ['Black cloak', 'Dagger', 'Medium Armour'];
    record.roles = [
      { key: 'swordsman', label: 'Épéiste (bleaksword)', skills: [skill('Melee (Basic)', 'Corps à corps (Base)', 10)], trappings: ['Shield', 'Sword'] },
      { key: 'spearman', label: 'Lancier (dreadspear)', skills: [skill('Melee (Polearm)', 'Corps à corps (Armes d’hast)', 10)], trappings: ['Shield', 'Spear'] },
      { key: 'crossbowman', label: 'Arbalétrier (darkshard)', skills: [skill('Ranged (Crossbow)', 'Projectiles (Arbalète)', 10)], trappings: ['Repeater Crossbow with 21 Bolts', 'Sword or Spear'] }
    ];
  }),
  'E0-P-327': all(hint(ELF), record => {
    drop(record, 'skills', 'Charm Animal', 'Ride (Cold One)');
    push(record, 'skills', skill('Perception', 'Perception', 10));
    drop(record, 'talents', 'Trick Rider');
    record.roles = [
      { key: 'foot', label: 'À pied (Exécuteur, Garde noire)' },
      { key: 'knight', label: 'Chevalier sur Sang-froid (Cold One Knight)',
        skills: [skill('Animal Care (Cold One)', 'Soin aux animaux (Cold One)', 10), skill('Charm Animal', 'Emprise sur les animaux', 10), skill('Ride (Cold One)', 'Chevaucher (Cold One)', 20)],
        talents: talents('Animal Affinity', 'Trick Rider'), trappings: ['Mount (Cold One)', 'Pot of vrasha ointment'] }
    ];
  }),
  'E0-P-328': all(hint(ELF), record => push(record, 'talents', ...talents('Rapid Reload or Shieldsman'))),
  'E0-P-329': all(hint(ELF), record => { record.optionalTrappings = HANDBOW; }),
  'E0-P-330': all(hint(ELF), record => { record.optionalTrappings = HANDBOW; }),
  'E0-P-331': all(hint(ELF), record => {
    const stealth = record.skills.find(item => item.name === 'Stealth (Rural)' && item.value === 10);
    drop(record, 'skills', 'Charm Animal', 'Set Trap', 'Stealth (Rural)');
    push(record, 'skills', stealth, skill('Track', 'Pistage', 15));
    drop(record, 'talents', 'Striding Gait (Any)');
    record.trappings = ['Dark Cloak', 'Repeater Crossbow and 21 Bolts', 'Light Armour', 'Sword', 'Travel Clothes'];
    record.roles = [
      { key: 'shade', label: 'Ombre (Shade)', skills: [skill('Secret Signs (Autarii)', 'Signes secrets (Autarii)', 15), skill('Set Trap', 'Piégeage', 20), { ...stealth, value: 20 }],
        talents: talents('Rapid Reload', 'Striding Gait (Any)') },
      { key: 'rider', label: 'Cavalier noir (Dark Rider)', skills: [skill('Animal Care', 'Soin aux animaux', 10), skill('Charm Animal', 'Emprise sur les animaux', 10), skill('Ride (Horse)', 'Chevaucher (Cheval)', 20)],
        talents: talents('Trick Rider'), trappings: ['Dark Steed', 'Spear'] }
    ];
  }),
  'E0-P-332': hint(ELF),
  'E0-P-333': all(hint(ELF), record => {
    record.talents = record.talents.filter(item => !/^Gifts of Khaine/.test(item.name));
    record.roles = [{ key: 'other', label: 'Non élevé par les Khainites' }, { key: 'khainite', label: 'Élevé par les Khainites', gifts: true }];
  }),
  'E0-P-334': all(hint(ELF), hint(DARK_MAGIC)),
  'E0-P-335': all(hint(ELF), hint(DARK_MAGIC)),
  'E0-P-336': all(hint(ELF), record => record.skills.unshift(skill('Athletics', 'Athlétisme', 15))),
  'E0-P-337': all(hint(ELF), record => { drop(record, 'talents', 'Gifts of Khaine'); record.gifts = true; }),
  'E0-P-338': hint(ELF),
  'E0-P-339': hint(ELF),
  'E0-P-340': hint(ELF),
  // ── Tribes and Tribulations, p. 16-17 ──
  'E0-P-404': all(hint(MOUNT), record => {
    push(record, 'skills', skill('Melee (Basic or Polearm)', 'Corps à corps (Basic or Polearm)', 10));
    record.talents = talents('Combat Reflexes', 'Resolute');
    record.trappings = ['Hand Weapon', 'Leather Armour', 'Shield', 'Spear'];
  }),
  'E0-P-405': all(hint(MOUNT), record => { record.trappings = ['Bow or Short Bow or Sling with ammunition for 12 shots or Throwing Weapons', 'Hand Weapon']; }),
  'E0-P-406': all(hint(MOUNT), record => push(record, 'skills', skill('Melee (Basic, Polearm, or Two-Handed)', 'Corps à corps (Basic, Polearm, or Two-Handed)', 20))),
  'E0-P-408': all(hint(MOUNT), record => { push(record, 'trappings', 'Shield'); record.roles = bow(10); }),
  'E0-P-409': all(hint(MOUNT), record => { push(record, 'trappings', 'Shield'); record.roles = bow(15); }),
  'E0-P-410': all(hint(MOUNT), record => { record.removesArmour = true; }),
  'E0-P-411': all(hint(MOUNT), record => { record.removesArmour = true; }),
  // ── Tribes and Tribulations, p. 88-89 (Trolls) ──
  'E0-P-442': record => { record.admits = UNTYPED_TROLLS; },
  'E0-P-443': record => { record.admits = UNTYPED_TROLLS; },
  'E0-P-444': record => {
    record.admits = UNTYPED_TROLLS;
    record.rules = ['Bénédictions des Dieux sombres : lancer deux fois sur la table de Corruption physique (livre de base p. 184, ou colonne de Khorne d’Enemy in Shadows Companion p. 66) (p. 88).',
      'Vomissement corrupteur : ceux que touche son Vomissement risquent aussi une exposition à la Corruption (Modérée) (p. 88).'];
  },
  'E0-P-445': record => {
    record.admits = UNTYPED_TROLLS;
    push(record, 'traits', { name: 'Disease', param: 'The Bloody Flux', ref: 'E0-T-019' }, { name: 'Distracting', ref: 'E0-T-020' });
    record.rules = ['Régénération putride : sa Régénération rend 1d10 Blessures divisé par 2, arrondi à l’inférieur (p. 88).',
      'Vomissement de bile : son Vomissement suit les règles du sort Flot de corruption, Domaine de Nurgle (livre de base p. 257) (p. 88).'];
  },
  'E0-P-446': record => {
    record.admits = TROLLS;
    record.talents = talents('Strider (Home Terrain)');
    record.rules = ['Ce n’est pas un tertre : tant qu’il n’a ni bougé ni fait d’Action, il possède le Trait Discret (Stealthy) (p. 89).'];
  },
  'E0-P-447': record => {
    record.admits = TROLLS;
    record.rules = ['Repu : le gabarit cesse s’il dévore en paix une créature de Taille Moyenne ou plus (p. 89).',
      'Affamé : sans manger dans les 24 heures, il commence à souffrir de la faim (livre de base p. 181) (p. 89).'];
  },
  'E0-P-448': record => { record.admits = TROLLS; },
  'E0-P-449': record => { record.withheld = 'ne s’applique qu’à un Troll passé d’abord par le gabarit Troll des rivières (p. 88), et la bibliothèque n’applique qu’un gabarit par copie ; prendre le profil complet E0-P-031 (L11).'; },
  // ── Up in Arms, p. 115 ──
  'E0-P-466': hint(HIRELING),
  'E0-P-467': all(hint(HIRELING), record => { record.allSkills = -10; }),
  'E0-P-468': hint(HIRELING),
  'E0-P-469': hint(HIRELING),
  'E0-P-470': hint(HIRELING),
  'E0-P-471': all(hint(HIRELING), record => { record.randomTalents = 3; }),
  // ── Middenheim, p. 116 ──
  'E0-P-598': all(hint('gabarit de forme hybride, prévu pour un personnage Humain ; le MJ décide des compétences et Traits humains gardés (p. 116).'), record => {
    record.strengthAttacks = [{ name: 'Weapon', bonus: 4, trait: 'Weapon' }, { name: 'Bite', bonus: 3, trait: 'Bite' }];
    push(record, 'optionalTraits', { name: 'Size', param: 'Large', ref: 'E0-T-045' });
    record.rules = ['Métamorphose : deux actions pour passer d’une forme à l’autre (p. 116).'];
  })
});

export function applyTemplatePatch(record) { TEMPLATE_PATCHES[record.id]?.(record); return record; }
