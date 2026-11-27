// Imperium Maledictum : lot Q3 — protections, champ de force, outils/equipements (19 entrées)
// et stimulants (3) du Guide du Joueur Inquisition p. 92-97, plus Bestiaire Familiers p. 111-115
// (9 profils), 11 augmetiques Cyber p. 105-106 et 14 Talents hors XP p. 103-104, 108.
// Rien n'est inventé : chaque valeur de contrôle ci-dessous a été relevée à la main sur la page
// citée du livre, tableaux et statblocks lus dans l'extraction raw (inquisition-joueur.raw.txt,
// une ligne par entrée ; page PDF = page imprimée, décalage 0). Dans le .txt avec mise en page,
// les colonnes AVAIL/TRAITS de p. 92, ENC de p. 94 et Cost/Avail de p. 111 (dès le Gyrinx) sont
// décalées : le raw fait foi.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  ARMURES_INQUISITION, CHAMPS_FORCE_INQUISITION, EQUIPEMENTS_INQUISITION,
  AUGMETIQUES_INQUISITION, STIMULANTS_COMBAT_GLAND
} from '../../../imperium/donnees/protections-inquisition.js';
import {
  BESTIAIRE_INQUISITION_JOUEUR, ARMES_BESTIAIRE_INQUISITION_JOUEUR,
  AUGMETIQUES_CYBER_FAMILIER, TALENTS_FAMILIERS_INQUISITION
} from '../../../imperium/donnees/bestiaire-inquisition-joueur.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees, seuilCompetence } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, initiativeDe } from '../../../imperium/regles.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du tableau ARMOUR p. 92 (raw) + fiches p. 92-93 :
 * [id, nomEn, page, localisations, armure, bouclierRating, traits, encombrement, cout, disponibilite, penaliteDemons].
 * « Special » = bouclier tenu en main (localisations vide, armure null).
 * Disponibilité : Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique'.
 */
const LIVRE_ARMURES = [
  ['crusader-storm-shield', 'Crusader Storm Shield', 92, [], null, 4, [], 4, 1000, 'Exotique', -10],
  ['praesidium-protectiva', 'Praesidium Protectiva', 93, [], null, 6, [], 4, 1500, 'Exotique', -20],
  ['truesilver-weave', 'Truesilver Weave', 93, ['bras', 'corps', 'jambe'], 3, null, [], 3, 5000, 'Exotique', -10],
  ['warded-armour', 'Warded Armour', 93, ['bras', 'corps', 'jambe'], 5, null, [['heavy', 4], ['loud']], 4, 8000, 'Exotique', -10]
];

/** Relevé du tableau FORCE FIELDS p. 92 : [id, nomEn, protection, overload, typeChamp, enc, cout, disponibilite, penaliteDemons]. */
const LIVRE_CHAMPS = [
  ['icon-of-the-just', 'Icon of the Just', '1d10+5', 15, 'conversion', 0, 7000, 'Exotique', -20]
];

/**
 * Relevé du tableau TOOLS, EQUIPMENT, AND AUGMETICS p. 94 (raw) :
 * [id, nomEn, categorie, cout, disponibilite, encombrement]. 9 équipements (6 outils + 3 personnels).
 */
const LIVRE_EQUIPEMENTS = [
  ['bio-sample-extractor', 'Bio-sample Extractor', 'outil', 150, 'Rare', 1],
  ['consecrated-scrolls', 'Consecrated Scrolls', 'outil', 250, 'Exotique', 1],
  ['hexagrammic-wards-equipement', 'Hexagrammic Wards (Personal Equipment)', 'equipement-personnel', 1000, 'Exotique', 0],
  ['inquisitorial-tome', 'Inquisitorial Tome', 'outil', 1000, 'Exotique', 0],
  ['listening-vox', 'Listening Vox', 'outil', 300, 'Très rare', 0],
  ['null-hood', 'Null Hood', 'equipement-personnel', 5000, 'Exotique', 1],
  ['polymorphine', 'Polymorphine', 'outil', 1000, 'Exotique', 0],
  ['psyocculum', 'Psyocculum', 'equipement-personnel', 5000, 'Exotique', 0],
  ['soulguilt-scanner', 'Soulguilt Scanner', 'outil', 2000, 'Exotique', 1]
];

/** Relevé du même tableau p. 94, entrées Augmetic (fiches p. 94-96) : [id, nomEn, cout, disponibilite]. */
const LIVRE_AUGMETIQUES = [
  ['combat-gland', 'Combat Gland', 10000, 'Exotique'],
  ['engram-implantation', 'Engram Implantation', 10000, 'Exotique'],
  ['hexagrammic-wards-augmetique', 'Hexagrammic Wards (Augmetic)', 5000, 'Exotique'],
  ['implanted-digital-weapon', 'Implanted Digital Weapon', 3000, 'Exotique'],
  ['memory-partition-cogitator', 'Memory Partition Cogitator', 10000, 'Exotique']
];

/** Stimulants de la Glande de combat, texte p. 95 : [id, nomEn, duree, bonusCible]. */
const LIVRE_STIMULANTS = [
  ['frenzon', 'Frenzon', '1d10 rounds', 'BF +1, immunité effraye'],
  ['onslaught', 'Onslaught', '1d10 rounds', 'DR +1 Vigilance/Réflexes, vitesse rapide'],
  ['spur', 'Spur', '1d10 rounds', 'DR +1 CT/CC, Avantage Esquive']
];

/**
 * Relevé du tableau FAMILIARS p. 111 (raw, une ligne par entrée : le .txt décale Cost/Avail dès le Gyrinx) :
 * [id, nomEn, cout, disponibilite].
 */
const LIVRE_FAMILIARS_COUTS = [
  ['cherubim', 'Cherubim', 15000, 'Rare'],
  ['cyber-mastiff', 'Cyber-Mastiff', 10000, 'Très rare'],
  ['gyrinx', 'Gyrinx', 25000, 'Exotique'],
  ['jokaero', 'Jokaero', 30000, 'Exotique'],
  ['multi-task-servitor', 'Multi-Task Servitor', 12000, 'Rare'],
  ['multi-task-servo-skull', 'Multi-Task Servo-Skull', 5000, 'Rare'],
  ['psyber-eagle', 'Psyber-Eagle', 10000, 'Rare'],
  ['razorwing', 'Razorwing', 25000, 'Très rare'],
  ['wyvach', 'Wyvach', 35000, 'Exotique']
];

/**
 * Relevé des 9 statblocks p. 111-115 (raw) : page, nomEn, categorieFamilier, taille, vitesse,
 * les 9 caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures, critiques,
 * initiative, compétences imprimées, armes (ids) et attaques imprimées (dégâts imprimés,
 * bonus de F inclus pour la mêlée, p. 316).
 */
const LIVRE_PROFILS = [
  {
    id: 'cherubim', page: 111, nomEn: 'Cherubim', categorie: 'cyber-familier', taille: 'petite', vitesse: 'normale',
    carac: { CC: 20, CT: 20, F: 20, E: 20, Ag: 30, Int: 25, Per: 35, FM: 15, Soc: 15 },
    armure: 2, blessures: 7, critiques: 2, initiative: 6,
    competences: { Athlétisme: 25, 'Athlétisme (Force)': 30, Vigilance: 40, Dextérité: 35, Endurance: 25, 'Endurance (Résistance)': 30, Linguistique: 30, 'Linguistique (Lingua-Technis)': 35, Logique: 30, Médecine: 30, Mêlée: 25, Tir: 25, Réflexes: 35, Tech: 30, 'Tech (Augmétiques)': 35 },
    armes: ['arme-de-main-cherubim', 'pistolet-automatique'],
    attaques: [
      { id: 'arme-de-main-cherubim', competence: 'Mêlée (Une main)', valeur: 25, degatsImprimes: 3, portee: 'immediate' },
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 25, degatsImprimes: 5, portee: 'moyenne' }
    ]
  },
  {
    id: 'cyber-mastiff', page: 112, nomEn: 'Cyber-Mastiff', categorie: 'cyber-familier', taille: 'petite', vitesse: 'normale',
    carac: { CC: 30, CT: 5, F: 30, E: 45, Ag: 40, Int: 10, Per: 30, FM: 10, Soc: 10 },
    armure: 2, blessures: 12, critiques: 4, initiative: 7,
    competences: { Athlétisme: 35, Vigilance: 35, 'Vigilance (Odorat)': 40, Endurance: 50, Mêlée: 35, Discrétion: 45, Tech: 15, 'Tech (Augmétiques)': 20 },
    armes: ['morsure-cyber-mastiff'],
    attaques: [
      { id: 'morsure-cyber-mastiff', competence: 'Mêlée (Mains nues)', valeur: 35, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'gyrinx', page: 112, nomEn: 'Gyrinx', categorie: 'psyber-familier', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 20, CT: 10, F: 20, E: 20, Ag: 30, Int: 15, Per: 30, FM: 30, Soc: 20 },
    armure: 0, blessures: 9, critiques: 2, initiative: 6,
    competences: { Athlétisme: 25, 'Athlétisme (Escalade)': 30, 'Athlétisme (Course)': 30, Vigilance: 35, 'Vigilance (Psyniscience)': 40, Dextérité: 35, Discipline: 35, 'Discipline (Psychique)': 40, Intuition: 35, Mêlée: 30, Navigation: 20, 'Navigation (Warp)': 25, Présence: 35, 'Maîtrise psychique': 35, Rapport: 25, 'Rapport (Charme)': 30, Réflexes: 35, 'Réflexes (Équilibre)': 40, Discrétion: 35, 'Discrétion (Déplacement silencieux)': 40 },
    armes: ['morsure-ou-griffe-gyrinx'],
    attaques: [
      { id: 'morsure-ou-griffe-gyrinx', competence: 'Mêlée (Mains nues)', valeur: 30, degatsImprimes: 2, portee: 'immediate' }
    ]
  },
  {
    id: 'jokaero', page: 113, nomEn: 'Jokaero', categorie: 'familier', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 15, CT: 20, F: 20, E: 20, Ag: 20, Int: 40, Per: 30, FM: 25, Soc: 10 },
    armure: 0, blessures: 8, critiques: 2, initiative: 5,
    competences: { Athlétisme: 25, 'Athlétisme (Escalade)': 30, Vigilance: 35, Dextérité: 25, 'Dextérité (Désamorçage)': 30, Intuition: 35, Logique: 45, 'Logique (Évaluation)': 50, Médecine: 45, Tir: 25, 'Tir (Pistolet)': 30, Tech: 45, 'Tech (Augmétiques)': 50, 'Tech (Ingénierie)': 50, 'Tech (Sécurité)': 50 },
    armes: ['sans-armes-jokaero', 'digi-laser'],
    attaques: [
      { id: 'sans-armes-jokaero', competence: 'Mêlée', valeur: 15, degatsImprimes: 2, portee: 'immediate' },
      { id: 'digi-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 5, portee: 'moyenne' }
    ]
  },
  {
    id: 'multi-task-servitor', page: 113, nomEn: 'Multi-Task Servitor', categorie: 'cyber-familier', taille: 'moyenne', vitesse: 'lente',
    carac: { CC: 25, CT: 25, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    armure: 2, blessures: 16, critiques: 5, initiative: 3,
    competences: { Athlétisme: 55, 'Athlétisme (Force)': 60, Vigilance: 15, Dextérité: 30, 'Endurance (Résistance)': 55, Linguistique: 15, 'Linguistique (Lingua-Technis)': 20, Logique: 15, Médecine: 15, Mêlée: 30, Tir: 30, Tech: 15, 'Tech (Augmétiques)': 20 },
    armes: ['servo-claw'],
    attaques: [
      { id: 'servo-claw', competence: 'Mêlée (Mains nues)', valeur: 30, degatsImprimes: 7, portee: 'immediate' }
    ]
  },
  {
    id: 'multi-task-servo-skull', page: 114, nomEn: 'Multi-Task Servo-Skull', categorie: 'cyber-familier', taille: 'minuscule', vitesse: 'normale',
    carac: { CC: 15, CT: 25, F: 15, E: 15, Ag: 45, Int: 25, Per: 30, FM: 15, Soc: 15 },
    armure: 1, blessures: 4, critiques: 1, initiative: 7,
    competences: { Vigilance: 35, Dextérité: 50, Endurance: 20, 'Endurance (Résistance)': 25, Linguistique: 30, 'Linguistique (Lingua-Technis)': 35, Logique: 30, Mêlée: 20, Tir: 30, Réflexes: 50, 'Réflexes (Esquive)': 60, Tech: 30 },
    armes: ['skull-bash'],
    attaques: [
      { id: 'skull-bash', competence: 'Mêlée (Mains nues)', valeur: 20, degatsImprimes: 0, portee: 'immediate' } // p. 114 : dégâts = DR seuls
    ]
  },
  {
    id: 'psyber-eagle', page: 114, nomEn: 'Psyber-Eagle', categorie: 'psyber-familier', taille: 'petite', vitesse: 'normale',
    carac: { CC: 20, CT: 10, F: 20, E: 20, Ag: 25, Int: 25, Per: 30, FM: 40, Soc: 20 },
    armure: 0, blessures: 10, critiques: 2, initiative: 5,
    competences: { Vigilance: 40, Discipline: 45, Intuition: 35, Navigation: 30, 'Navigation (Pistage)': 35, 'Maîtrise psychique': 45, Réflexes: 30, Discrétion: 30 },
    armes: ['bec-ou-griffes-psyber-eagle'],
    attaques: [
      { id: 'bec-ou-griffes-psyber-eagle', competence: 'Mêlée (Mains nues)', valeur: 20, degatsImprimes: 2, portee: 'immediate' }
    ]
  },
  {
    id: 'razorwing', page: 115, nomEn: 'Razorwing', categorie: 'familier', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 15, F: 20, E: 20, Ag: 40, Int: 10, Per: 35, FM: 15, Soc: 10 },
    armure: 1, blessures: 7, critiques: 2, initiative: 7,
    competences: { Athlétisme: 30, Vigilance: 40, 'Vigilance (Vue)': 45, Mêlée: 40, 'Mêlée (Mains nues)': 45, Navigation: 15, 'Navigation (Pistage)': 20, Présence: 20, 'Présence (Intimidation)': 25, Réflexes: 45, Discrétion: 45, 'Discrétion (Déplacement silencieux)': 50 },
    armes: ['morsure-ou-griffe-razorwing'],
    attaques: [
      { id: 'morsure-ou-griffe-razorwing', competence: 'Mêlée (Mains nues)', valeur: 45, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'wyvach', page: 115, nomEn: 'Wyvach', categorie: 'psyber-familier', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 5, F: 30, E: 30, Ag: 25, Int: 15, Per: 25, FM: 30, Soc: 10 },
    armure: 1, blessures: 12, critiques: 3, initiative: 4,
    // coquille imprimée p. 115 : « Presence, (Intimidation) 40 » -> 'Présence (Intimidation)': 40
    competences: { Athlétisme: 35, Vigilance: 30, 'Vigilance (Goût)': 35, 'Vigilance (Psyniscience)': 35, Discipline: 35, 'Discipline (Psychique)': 40, Intuition: 30, Mêlée: 35, 'Mêlée (Mains nues)': 40, Navigation: 20, 'Navigation (Pistage)': 25, 'Navigation (Warp)': 25, 'Présence (Intimidation)': 40, 'Maîtrise psychique': 35, Réflexes: 35, Discrétion: 35, 'Discrétion (Déplacement silencieux)': 45 },
    armes: ['morsure-ou-griffe-wyvach'],
    attaques: [
      { id: 'morsure-ou-griffe-wyvach', competence: 'Mêlée (Mains nues)', valeur: 40, degatsImprimes: 4, portee: 'immediate' }
    ]
  }
];
/** Relevé des 11 augmetiques Cyber-Familier p. 105-106 : [id, nomEn, page, cout]. */
const LIVRE_AUGMETIQUES_CYBER = [
  ['auto-medicae-suite', 'Auto-Medicae Suite', 105, 3000],
  ['auxiliary-behavioural-cogitator', 'Auxiliary Behavioural Cogitator', 105, 5000],
  ['chain-maw', 'Chain-Maw', 105, 1800],
  ['data-archive', 'Data Archive', 106, 800],
  ['discreet-storage', 'Discreet Storage', 106, 2000],
  ['mounted-weapon', 'Mounted Weapon', 106, 1500],
  ['pheromone-tracer', 'Pheromone Tracer', 106, 5000],
  ['rite-of-quickening', 'Rite of Quickening', 106, 3000],
  ['rite-of-solar-nourishment', 'Rite of Solar Nourishment', 106, 2500],
  ['silent-running', 'Silent Running', 106, 6000],
  ['surveillance-auspex', 'Surveillance Auspex', 106, 4000]
];

/** Relevé des 14 Talents p. 103-104 (généraux) et p. 108 (psyber) : [id, nomEn, categorie, prerequisImprime]. */
const LIVRE_TALENTS = [
  ['entwined-fates', 'Entwined Fates', 'general', null],
  ['indomitable', 'Indomitable', 'general', null],
  ['inflicting-attack', 'Inflicting Attack', 'general', 'création du familier ou +500 solars (cyber)'],
  ['judge-of-character', 'Judge of Character', 'general', null],
  ['natural-implements', 'Natural Implements', 'general', 'création du familier uniquement'],
  ['rite-of-fortification', 'Rite of Fortification', 'general', '500 solars à chaque fois'],
  ['uncanny-bond', 'Uncanny Bond', 'general', null],
  ['abhor-the-witch', 'Abhor the Witch', 'psyber', null],
  ['borrow-senses', 'Borrow Senses', 'psyber', null],
  ['castigating-echoes', 'Castigating Echoes', 'psyber', 'talent Châtiment psychique du maître (core p. 114)'],
  ['purgation-aide', 'Purgation Aide', 'psyber', null],
  ['soul-ground', 'Soul-Ground', 'psyber', null],
  ['warp-buffer', 'Warp Buffer', 'psyber', null],
  ['warp-relay', 'Warp Relay', 'psyber', null]
];

const parId = new Map(BESTIAIRE_INQUISITION_JOUEUR.map(p => [p.id, p]));
const parIdArmes = new Map(Object.entries(ARMES_BESTIAIRE_INQUISITION_JOUEUR));

// ---------------------------------------------------------------------------
// Protections / equipements / augmetiques / stimulants (p. 92-97)
// ---------------------------------------------------------------------------

test('exhaustivité p. 92-97 : 4 armures + 1 champ + 9 équipements + 5 augmétiques + 3 stimulants', () => {
  assert.equal(ARMURES_INQUISITION.length, 4, '4 armures p. 92');
  assert.equal(CHAMPS_FORCE_INQUISITION.length, 1, '1 champ de force p. 92');
  assert.equal(EQUIPEMENTS_INQUISITION.length, 9, '9 équipements (6 outils + 3 personnels) p. 94-97');
  assert.equal(AUGMETIQUES_INQUISITION.length, 5, '5 augmétiques p. 94');
  assert.equal(STIMULANTS_COMBAT_GLAND.length, 3, '3 stimulants p. 95');
  assert.equal(ARMURES_INQUISITION.length + CHAMPS_FORCE_INQUISITION.length + EQUIPEMENTS_INQUISITION.length + AUGMETIQUES_INQUISITION.length, 19, '19 entrées de protection/équipement/augmétique au total');
  assert.deepEqual(ARMURES_INQUISITION.map(a => a.id), LIVRE_ARMURES.map(a => a[0]));
  assert.deepEqual(EQUIPEMENTS_INQUISITION.map(e => e.id), LIVRE_EQUIPEMENTS.map(e => e[0]));
  assert.deepEqual(AUGMETIQUES_INQUISITION.map(a => a.id), LIVRE_AUGMETIQUES.map(a => a[0]));
  assert.deepEqual(STIMULANTS_COMBAT_GLAND.map(s => s.id), LIVRE_STIMULANTS.map(s => s[0]));
});

test('armures p. 92-93 : relevé ligne par ligne du tableau raw (localisations, armure, rating, traits, enc, coût, dispo, pénalité démons)', () => {
  for (const [id, nomEn, page, localisations, armure, rating, traits, enc, cout, dispo, penalite] of LIVRE_ARMURES) {
    const a = ARMURES_INQUISITION.find(x => x.id === id);
    assert.ok(a, `armure absente : ${id}`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.deepEqual(a.localisations, localisations, `${id} : localisations (« Special » -> vide)`);
    assert.equal(a.armure, armure, `${id} : armure (null = bouclier)`);
    assert.equal(a.bouclierRating, rating, `${id} : bouclierRating`);
    assert.deepEqual(a.traits.map(tr => (tr.valeur === undefined ? [tr.id] : [tr.id, tr.valeur])), traits, `${id} : traits`);
    assert.equal(a.encombrement, enc, `${id} : encombrement`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.disponibilite, dispo, `${id} : disponibilite`);
    assert.equal(a.penaliteDemons, penalite, `${id} : pénalité démons/Seuil Warp imprimée p. ${page}`);
    assert.equal(a.source, `Inquisition Joueur p. ${page}`, `${id} : source`);
  }
});

test('champ de force p. 92 : Icon of the Just, conversion 1d10+5 / surcharge 15, enc 0, 7 000 solars, Exotique, -20 démons', () => {
  const [id, nomEn, protection, overload, typeChamp, enc, cout, dispo, penalite] = LIVRE_CHAMPS[0];
  const c = CHAMPS_FORCE_INQUISITION[0];
  assert.equal(c.id, id);
  assert.equal(c.nomEn, nomEn);
  assert.equal(c.protection, protection);
  assert.equal(c.overload, overload);
  assert.equal(c.typeChamp, typeChamp);
  assert.equal(c.encombrement, enc);
  assert.equal(c.cout, cout);
  assert.equal(c.disponibilite, dispo);
  assert.equal(c.penaliteDemons, penalite);
  assert.equal(c.source, 'Inquisition Joueur p. 92');
});

test('équipements et augmétiques p. 94-97 : relevé du tableau raw (catégorie, coût, dispo, enc)', () => {
  for (const [id, nomEn, categorie, cout, dispo, enc] of LIVRE_EQUIPEMENTS) {
    const e = EQUIPEMENTS_INQUISITION.find(x => x.id === id);
    assert.ok(e, `équipement absent : ${id}`);
    assert.equal(e.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(e.categorie, categorie, `${id} : categorie (Tool / Personal Equipment)`);
    assert.equal(e.cout, cout, `${id} : cout`);
    assert.equal(e.disponibilite, dispo, `${id} : disponibilite (Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique')`);
    assert.equal(e.encombrement, enc, `${id} : encombrement`);
    assert.match(e.source, /^Inquisition Joueur p\. 9[4-7]$/, `${id} : source`);
  }
  for (const [id, nomEn, cout, dispo] of LIVRE_AUGMETIQUES) {
    const a = AUGMETIQUES_INQUISITION.find(x => x.id === id);
    assert.ok(a, `augmétique absente : ${id}`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.cout, cout, `${id} : cout`);
    assert.equal(a.disponibilite, dispo, `${id} : disponibilite`);
    assert.match(a.source, /^Inquisition Joueur p\. 9[4-6]$/, `${id} : source`);
  }
  // Le tome inquisitorial a des effets en jeu uniquement, hors XP (décision MJ).
  assert.match(EQUIPEMENTS_INQUISITION.find(e => e.id === 'inquisitorial-tome').resume, /hors XP/, 'tome inquisitorial : hors XP noted');
});

test('stimulants p. 95 : Frenzon/Onslaught/Spur, durée 1d10 rounds, règle de fin Endurance (+0) ou extenue mineur', () => {
  for (const [id, nomEn, duree] of LIVRE_STIMULANTS) {
    const s = STIMULANTS_COMBAT_GLAND.find(x => x.id === id);
    assert.ok(s, `stimulant absent : ${id}`);
    assert.equal(s.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(s.duree, duree, `${id} : durée`);
    assert.match(s.fin, /Endurance \(Résistance\).*\+0.*Exténué/i, `${id} : règle de fin imprimée p. 95 (Fortitude (Endurance), Fatigued) : « Endurance (Résistance) » et « Exténué » en prose`);
    assert.equal(s.source, 'Inquisition Joueur p. 95', `${id} : source`);
  }
  const frenzon = STIMULANTS_COMBAT_GLAND.find(s => s.id === 'frenzon');
  assert.equal(frenzon.bonus.BF, 1, 'Frenzon : +1 BF');
  assert.deepEqual(frenzon.bonus.immunite, ['effraye'], 'Frenzon : immunité effrayé');
  const onslaught = STIMULANTS_COMBAT_GLAND.find(s => s.id === 'onslaught');
  assert.equal(onslaught.bonus.DR.valeur, 1);
  assert.deepEqual(onslaught.bonus.DR.competences, ['Vigilance', 'Réflexes'], 'Onslaught : +1 DR Vigilance/Réflexes');
  assert.equal(onslaught.bonus.vitesse, 'rapide', 'Onslaught : vitesse rapide');
  const spur = STIMULANTS_COMBAT_GLAND.find(s => s.id === 'spur');
  assert.deepEqual(spur.bonus.DR.competences, ['CT', 'CC'], 'Spur : +1 DR CT/CC');
  assert.deepEqual(spur.bonus.avantage, ['Réflexes (Esquive)'], 'Spur : Avantage Esquive');
});

// ---------------------------------------------------------------------------
// Bestiaire Familiers p. 111-115, augmetiques Cyber p. 105-106, Talents p. 103-104/108
// ---------------------------------------------------------------------------

test('exhaustivité : 9 Familiers, 11 augmétiques Cyber, 14 Talents', () => {
  assert.equal(BESTIAIRE_INQUISITION_JOUEUR.length, 9, '9 statblocks p. 111-115');
  assert.deepEqual(BESTIAIRE_INQUISITION_JOUEUR.map(p => p.id), LIVRE_PROFILS.map(p => p.id));
  assert.equal(AUGMETIQUES_CYBER_FAMILIER.length, 11, '11 augmetiques Cyber p. 105-106');
  assert.deepEqual(AUGMETIQUES_CYBER_FAMILIER.map(a => a.id), LIVRE_AUGMETIQUES_CYBER.map(a => a[0]));
  assert.equal(TALENTS_FAMILIERS_INQUISITION.length, 14, '14 Talents (7 généraux + 7 psyber)');
  assert.deepEqual(TALENTS_FAMILIERS_INQUISITION.map(t => t.id), LIVRE_TALENTS.map(t => t[0]));
});

test('unicité des id sur toutes les entrées des deux catalogues', () => {
  const tout = [
    ...ARMURES_INQUISITION, ...CHAMPS_FORCE_INQUISITION, ...EQUIPEMENTS_INQUISITION,
    ...AUGMETIQUES_INQUISITION, ...STIMULANTS_COMBAT_GLAND,
    ...BESTIAIRE_INQUISITION_JOUEUR, ...AUGMETIQUES_CYBER_FAMILIER, ...TALENTS_FAMILIERS_INQUISITION,
    ...Object.values(ARMES_BESTIAIRE_INQUISITION_JOUEUR)
  ];
  const ids = tout.map(x => x.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  // Les armes propres au bestiaire ne doublonnent pas l'armurerie de base.
  for (const id of Object.keys(ARMES_BESTIAIRE_INQUISITION_JOUEUR)) {
    assert.ok(!ARMES_CORE[id], `arme ${id} déjà présente dans l'armurerie de base`);
  }
});

test('mode familier distinct des Tech-thralls : modeFamilier posé, jamais techThrall', () => {
  for (const p of BESTIAIRE_INQUISITION_JOUEUR) {
    assert.equal(p.modeFamilier, 'familier-inquisition', `${p.id} : modeFamilier`);
    assert.ok(p.techThrall !== true, `${p.id} : techThrall ne doit pas être true`);
    assert.equal(p.dossier, 'Inquisition Joueur / Familiers', `${p.id} : dossier`);
    assert.ok(['familier', 'cyber-familier', 'psyber-familier'].includes(p.categorieFamilier), `${p.id} : categorieFamilier`);
    // Lu comme vide par normaliserProfil : techThrall false après normalisation.
    assert.equal(normaliserProfil(p).techThrall, false, `${p.id} : techThrall false après normalisation`);
  }
});

test('chaque profil de Familier passe validerProfil(normaliserProfil(p)) === []', () => {
  for (const p of BESTIAIRE_INQUISITION_JOUEUR) {
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a)) === []', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_INQUISITION_JOUEUR)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
  }
  // Skull Bash p. 114 : dégâts de base 0 (dégâts = DR seuls).
  assert.equal(parIdArmes.get('skull-bash').degatsBase, 0);
  assert.equal(parIdArmes.get('skull-bash').ajouteBF, false);
  // Toutes les armes utilisées par les profils existent (catalogue bestiaire ou armurerie de base).
  for (const id of BESTIAIRE_INQUISITION_JOUEUR.flatMap(p => p.armes)) {
    assert.ok(parIdArmes.has(id) || ARMES_CORE[id], `arme utilisée mais inconnue : ${id}`);
  }
});

test('chaque profil correspond au relevé page par page du livre (p. 111-115)', () => {
  for (const l of LIVRE_PROFILS) {
    const p = parId.get(l.id);
    assert.ok(p, `profil absent : ${l.id}`);
    assert.equal(p.nomEn, l.nomEn, `${l.id} : nomEn`);
    assert.equal(p.categorieFamilier, l.categorie, `${l.id} : categorieFamilier`);
    assert.equal(p.role, 'troupe', `${l.id} : rôle Troupe (p. 109)`);
    assert.equal(p.kind, 'PNJ', `${l.id} : kind`);
    assert.equal(p.taille, l.taille, `${l.id} : taille (Small/Medium/Tiny)`);
    assert.equal(p.vitesse, l.vitesse, `${l.id} : vitesse`);
    assert.deepEqual(p.carac, l.carac, `${l.id} : carac`);
    assert.deepEqual(p.competences, l.competences, `${l.id} : competences`);
    assert.equal(p.armure, l.armure, `${l.id} : armure`);
    assert.deepEqual(p.armes, l.armes, `${l.id} : armes`);
    assert.equal(p.source, `Inquisition Joueur p. ${l.page}`, `${l.id} : source`);
    // Blessures critiques imprimées = bonus d'E malgré le rôle Troupe (p. 109) -> critiquesMaxFixe.
    assert.equal(p.critiquesMaxFixe, l.critiques, `${l.id} : critiquesMaxFixe = valeur imprimée`);
    assert.equal(l.critiques, bonusCarac(l.carac.E), `${l.id} : CW imprimées = BE`);
  }
  // Coûts et disponibilités du tableau FAMILIARS p. 111.
  for (const [id, nomEn, cout, dispo] of LIVRE_FAMILIARS_COUTS) {
    const p = parId.get(id);
    assert.equal(p.cout, cout, `${id} : coût (tableau p. 111)`);
    assert.equal(p.disponibilite, dispo, `${id} : disponibilité (Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique')`);
  }
});

test('valeurs dérivées cohérentes avec les valeurs imprimées (formule p. 88)', () => {
  for (const l of LIVRE_PROFILS) {
    const p = parId.get(l.id);
    const vd = valeursDerivees(normaliserProfil(p));
    assert.equal(vd.blessuresMax, l.blessures, `${l.id} : blessures max = imprimées`);
    assert.equal(vd.critiquesMax, l.critiques, `${l.id} : critiques max = imprimées (critiquesMaxFixe)`);
    assert.equal(vd.initiative, l.initiative, `${l.id} : initiative = imprimée`);
    assert.equal(blessuresMax(l.carac), l.blessures, `${l.id} : blessures imprimées = formule p. 88`);
    assert.equal(initiativeDe(l.carac), l.initiative, `${l.id} : initiative imprimée = formule p. 88`);
  }
});

test('attaques imprimées de chaque statblock (compétence, valeur, dégâts, portée)', () => {
  for (const l of LIVRE_PROFILS) {
    const p = parId.get(l.id);
    assert.ok(Array.isArray(p.armesProfil), `${l.id} : armesProfil`);
    assert.equal(p.armesProfil.length, l.attaques.length, `${l.id} : nombre d'attaques`);
    for (const at of l.attaques) {
      const a = p.armesProfil.find(x => x.id === at.id);
      assert.ok(a, `${l.id} : attaque ${at.id} absente de armesProfil`);
      assert.equal(a.competence, at.competence, `${l.id}/${at.id} : compétence d'attaque`);
      assert.equal(a.valeur, at.valeur, `${l.id}/${at.id} : valeur imprimée`);
      assert.equal(a.portee, at.portee, `${l.id}/${at.id} : portée`);
      // p. 316 : les dégâts de mêlée imprimés incluent le bonus de F.
      const degats = a.ajouteBF ? a.degatsBase + bonusCarac(l.carac.F) : a.degatsBase;
      assert.equal(degats, at.degatsImprimes, `${l.id}/${at.id} : dégâts imprimés (base + BF si mêlée)`);
    }
  }
});

test('augmetiques Cyber p. 105-106 : relevé des coûts imprimés (affichage seul)', () => {
  for (const [id, nomEn, page, cout] of LIVRE_AUGMETIQUES_CYBER) {
    const a = AUGMETIQUES_CYBER_FAMILIER.find(x => x.id === id);
    assert.ok(a, `augmétique cyber absente : ${id}`);
    assert.equal(a.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(a.cout, cout, `${id} : coût imprimé p. ${page}`);
    assert.equal(a.source, `Inquisition Joueur p. ${page}`, `${id} : source`);
  }
});

test('Talents p. 103-104/108 : 14 entrées, catégories, prérequis, aucun champ XP', () => {
  for (const [id, nomEn, categorie, prereq] of LIVRE_TALENTS) {
    const t = TALENTS_FAMILIERS_INQUISITION.find(x => x.id === id);
    assert.ok(t, `talent absent : ${id}`);
    assert.equal(t.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(t.categorie, categorie, `${id} : categorie general/psyber`);
    assert.ok(t.prerequis !== undefined, `${id} : prerequis présent (null si aucun)`);
    if (prereq !== null) assert.ok(t.prerequis && t.prerequis.length > 0, `${id} : prérequis attendu (${prereq})`);
    // Aucun champ XP (décision MJ : talents hors XP).
    for (const cle of Object.keys(t)) {
      assert.ok(!/xp/i.test(cle), `${id} : champ XP interdit, trouvé « ${cle} »`);
    }
    assert.match(t.source, /^Inquisition Joueur p\. (103|104|108)$/, `${id} : source`);
  }
  // Inflicting Attack p. 103 : les 5 états au choix.
  assert.deepEqual(TALENTS_FAMILIERS_INQUISITION.find(t => t.id === 'inflicting-attack').etats,
    ['sonne', 'empoisonne', 'enflamme', 'hemorragique', 'entrave']);
  assert.equal(TALENTS_FAMILIERS_INQUISITION.filter(t => t.categorie === 'general').length, 7, '7 talents généraux');
  assert.equal(TALENTS_FAMILIERS_INQUISITION.filter(t => t.categorie === 'psyber').length, 7, '7 talents psyber');
});

// ---------------------------------------------------------------------------
// Corrections de la vérification indépendante (VERIF-Q3.md)
// ---------------------------------------------------------------------------

test('correction bloquante : spécialisation canonique « Navigation (Pistage) » (p. 114-115), seuilCompetence conserve la valeur imprimée', () => {
  // Le dépôt utilise la clé 'Navigation (Pistage)' pour Navigation (Tracking) (donnees-depart.js p. 342).
  const attendues = { 'psyber-eagle': 35, razorwing: 20, wyvach: 25 }; // p. 114-115
  for (const p of BESTIAIRE_INQUISITION_JOUEUR) {
    for (const cle of Object.keys(p.competences)) {
      assert.ok(!cle.includes('(Piste)'), `${p.id} : spécialisation non canonique « ${cle} »`);
    }
  }
  for (const [id, valeur] of Object.entries(attendues)) {
    const p = parId.get(id);
    assert.equal(p.competences['Navigation (Pistage)'], valeur, `${id} : Navigation (Pistage) = ${valeur} (imprimé p. ${p.source.slice(-3)})`);
    // Sans la spécialisation sous la bonne clé, seuilCompetence retomberait sur 'Navigation' et perdrait le +5.
    assert.equal(seuilCompetence(normaliserProfil(p), 'Navigation (Pistage)', 'Int'), valeur, `${id} : seuilCompetence('Navigation (Pistage)') = spécialisation imprimée`);
    assert.equal(seuilCompetence(normaliserProfil(p), 'Navigation', 'Int'), p.competences.Navigation, `${id} : compétence parente`);
  }
  assert.match(parId.get('psyber-eagle').traitsTexte, /Navigation \(Pistage\)/, 'psyber-eagle : traitsTexte cite Navigation (Pistage) (Skulker p. 114)');
});

test('correction bloquante : discreet-storage p. 106, règle de détection complète (auspex automatique, Vigilance Très ardu -30, Tech Sécurité Ardu -20)', () => {
  const r = AUGMETIQUES_CYBER_FAMILIER.find(a => a.id === 'discreet-storage').resume;
  assert.match(r, /automatiquement/i, 'détection automatique par scanner auspex au premier achat (p. 106)');
  assert.match(r, /auspex/i, 'auspex mentionné');
  assert.match(r, /Vigilance Intermédiaire \(\+0\)/i, 'test de Vigilance Intermédiaire (+0) au premier achat (p. 106)');
  assert.match(r, /Vigilance Très ardu \(-30\)/i, 'second achat : inspection physique en Vigilance Très ardu (-30) (p. 106)');
  assert.match(r, /Tech \(Sécurité\) Ardu \(-20\)/i, 'second achat : scanner en Tech (Sécurité) Ardu (-20) (p. 106)');
});

test('correction bloquante : purgation-aide p. 108, la blessure par Charge Warp dissipée vaut dès le premier achat (phrase distincte du second achat)', () => {
  const r = TALENTS_FAMILIERS_INQUISITION.find(t => t.id === 'purgation-aide').resume;
  assert.match(r, /1 blessure par Charge Warp/i, '1 blessure par Charge Warp dissipée (p. 108)');
  const proposition = r.split('. ').find(s => /1 blessure/i.test(s));
  assert.ok(proposition, 'proposition « 1 blessure » trouvée');
  assert.ok(!/second achat/i.test(proposition), 'la blessure par Charge Warp ne doit pas être rattachée au second achat (phrase distincte p. 108)');
  assert.match(r, /[Ss]econd achat/, 'le second achat (Phénomènes psychiques) reste décrit à part');
});

test('remarques mineures : vocabulaire français conforme au dépôt dans protections-inquisition.js', () => {
  const armure = id => ARMURES_INQUISITION.find(a => a.id === id);
  assert.equal(armure('truesilver-weave').nom, 'Tissage de vrai-argent', 'Truesilver -> vrai-argent');
  assert.ok(!/truie-argent/i.test(armure('truesilver-weave').resume), 'resume : « vrai-argent », plus « truie-argent »');
  assert.equal(armure('warded-armour').nom, 'Armure gravée de sceaux', 'Warded Armour -> Armure gravée de sceaux');
  const wardsEquipement = EQUIPEMENTS_INQUISITION.find(e => e.id === 'hexagrammic-wards-equipement');
  assert.equal(wardsEquipement.nom, 'Sceaux hexagrammiques (équipement)', 'Wards -> Sceaux hexagrammiques');
  assert.match(wardsEquipement.resume, /cantiques/i, 'canticles -> cantiques');
  const wardsAugmetique = AUGMETIQUES_INQUISITION.find(a => a.id === 'hexagrammic-wards-augmetique');
  assert.equal(wardsAugmetique.nom, 'Sceaux hexagrammiques (augmétique)', 'Wards -> Sceaux hexagrammiques');
  assert.ok(!/truie-argent|Wards/i.test(wardsAugmetique.resume), 'resume augmétique : « vrai-argent » / « Sceaux », plus « truie-argent » / « Wards »');
  const poly = EQUIPEMENTS_INQUISITION.find(e => e.id === 'polymorphine');
  assert.match(poly.resume, /Endurance \(Résistance\)/i, 'Polymorphine p. 97 : Fortitude (Endurance) -> Endurance (Résistance)');
  assert.match(poly.resume, /Exténué/i, 'Polymorphine p. 97 : état Exténué en prose');
  assert.match(AUGMETIQUES_INQUISITION.find(a => a.id === 'memory-partition-cogitator').resume, /Logique \(Enquête\)/, 'Logique (Investigation) -> Logique (Enquête) (cohérence dépôt)');
  const onslaught = STIMULANTS_COMBAT_GLAND.find(s => s.id === 'onslaught');
  assert.match(onslaught.resume, /surnom « Slaught »/i, 'Onslaught p. 95 : « ’Slaught » est un surnom canonique, pas une coquille');
  for (const s of STIMULANTS_COMBAT_GLAND) {
    assert.match(s.fin, /Endurance \(Résistance\) Intermédiaire \(\+0\)/, `${s.id} : fin p. 95 avec Endurance (Résistance)`);
    assert.match(s.fin, /Exténué \(mineur\)/, `${s.id} : état Exténué en prose`);
  }
});

test('remarques mineures : vocabulaire français conforme au dépôt dans bestiaire-inquisition-joueur.js', () => {
  const profil = id => parId.get(id);
  const digiLaser = parIdArmes.get('digi-laser');
  assert.match(digiLaser.resume, /Rapprochée/, 'digi-laser p. 113 : trait Close -> Rapprochée (armes-core.js)');
  assert.ok(!/Courte/.test(digiLaser.resume), 'plus de « Courte » pour le trait Close');
  assert.match(profil('cherubim').notes, /élevé en cuve/i, 'Cherubim p. 111 : vat-grown -> élevé en cuve');
  assert.match(profil('cyber-mastiff').notes, /Canidé sélectionné/i, 'Cyber-Mastiff p. 112 : bred -> sélectionné');
  assert.match(profil('cyber-mastiff').traitsTexte, /Traqueur/, 'instinct Stalker -> Traqueur (vehicules.js)');
  assert.match(profil('gyrinx').traitsTexte, /Traqueur/, 'instinct Stalker -> Traqueur (vehicules.js)');
  const eagle = profil('psyber-eagle');
  assert.match(eagle.traitsTexte, /Rôdeur : en Navigation \(Pistage\)/, 'Skulker -> Rôdeur (distinct de l\'instinct Traqueur)');
  assert.match(eagle.traitsTexte, /Tampon Warp/, 'Warp Buffer -> Tampon Warp dans le texte');
  const razorwing = profil('razorwing');
  assert.ok(!/edges/i.test(razorwing.traitsTexte), 'plus d\'anglais résiduel « edges » dans traitsTexte');
  assert.ok(!/tranchant/i.test(razorwing.traitsTexte), 'la prose descriptive est déplacée hors du bloc TRAITS, en notes');
  assert.match(razorwing.notes, /bords tranchants comme une lame mono-fil/i, 'Razorwing p. 115 : bords tranchants en français, en notes');
  assert.equal(TALENTS_FAMILIERS_INQUISITION.find(t => t.id === 'natural-implements').nom, 'Armes naturelles', 'Natural Implements -> Armes naturelles');
  assert.match(TALENTS_FAMILIERS_INQUISITION.find(t => t.id === 'abhor-the-witch').resume, /abjurer le sorcier/i, 'Deny the Witch -> abjurer le sorcier (psychique.js)');
  const borrow = TALENTS_FAMILIERS_INQUISITION.find(t => t.id === 'borrow-senses').resume;
  assert.match(borrow, /tests de Vigilance où ces sens non humains sont pertinents/i, 'Borrow Senses p. 108 : accord « pertinents », tests de Vigilance précisés');
  assert.match(TALENTS_FAMILIERS_INQUISITION.find(t => t.id === 'entwined-fates').resume, /points de Destin de son maître/i, 'Fate Points -> points de Destin (profils.js)');
  assert.match(AUGMETIQUES_CYBER_FAMILIER.find(a => a.id === 'auto-medicae-suite').resume, /compétence Médecine plus élevée/i, 'Auto-Medicae Suite p. 105 : « higher Medicae Skill » -> compétence Médecine plus élevée');
});

// ---------------------------------------------------------------------------
// Pureté des modules et gel profond
// ---------------------------------------------------------------------------

test('modules purs : 0 import dans chaque fichier de données', () => {
  for (const f of ['imperium/donnees/protections-inquisition.js', 'imperium/donnees/bestiaire-inquisition-joueur.js']) {
    const src = readFileSync(join(racine, f), 'utf8');
    assert.ok(!/^\s*import\s/m.test(src), `aucun import autorisé : ${f}`);
    assert.ok(!/^\s*export\s+default/m.test(src), `exportations nommées uniquement : ${f}`);
  }
});

test('gel profond récursif : chaque objet/tableau des données est gelé', () => {
  const catalogues = [
    ARMURES_INQUISITION, CHAMPS_FORCE_INQUISITION, EQUIPEMENTS_INQUISITION,
    AUGMETIQUES_INQUISITION, STIMULANTS_COMBAT_GLAND,
    BESTIAIRE_INQUISITION_JOUEUR, ARMES_BESTIAIRE_INQUISITION_JOUEUR,
    AUGMETIQUES_CYBER_FAMILIER, TALENTS_FAMILIERS_INQUISITION
  ];
  const verifierGele = (o, chemin) => {
    if (o === null || typeof o !== 'object') return;
    assert.ok(Object.isFrozen(o), `objet non gelé : ${chemin}`);
    for (const [cle, v] of Object.entries(o)) verifierGele(v, `${chemin}.${cle}`);
  };
  for (const c of catalogues) verifierGele(c, c === ARMES_BESTIAIRE_INQUISITION_JOUEUR ? 'ARMES' : 'catalogue');
  for (const p of BESTIAIRE_INQUISITION_JOUEUR) {
    assert.ok(Object.isFrozen(p.carac) && Object.isFrozen(p.competences) && Object.isFrozen(p.armes) && Object.isFrozen(p.armesProfil), `${p.id} : sous-structures gelées`);
    for (const a of p.armesProfil) assert.ok(Object.isFrozen(a), `${p.id} : attaque gelée`);
  }
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des statblocks ;
  // « test », « psyker » et « Warp » sont aussi des mots français employés par le dépôt, exclus).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\binitiative\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  const champsTexte = (o, champs) => champs.flatMap(c => [o[c] ?? '']).filter(v => typeof v === 'string');
  for (const p of BESTIAIRE_INQUISITION_JOUEUR) {
    for (const texte of champsTexte(p, ['traitsTexte', 'notes'])) {
      for (const motif of extraitsInterdits) assert.ok(!motif.test(texte), `${p.id} : reprise probable du texte anglais (${motif}) : ${texte}`);
    }
  }
  for (const a of Object.values(ARMES_BESTIAIRE_INQUISITION_JOUEUR)) {
    for (const motif of extraitsInterdits) assert.ok(!motif.test(a.resume ?? ''), `arme ${a.id}.resume : reprise probable du texte anglais (${motif})`);
  }
  for (const e of [...ARMURES_INQUISITION, ...CHAMPS_FORCE_INQUISITION, ...EQUIPEMENTS_INQUISITION, ...AUGMETIQUES_INQUISITION, ...STIMULANTS_COMBAT_GLAND, ...AUGMETIQUES_CYBER_FAMILIER, ...TALENTS_FAMILIERS_INQUISITION]) {
    for (const motif of extraitsInterdits) assert.ok(!motif.test(e.resume ?? ''), `${e.id}.resume : reprise probable du texte anglais (${motif})`);
  }
});

test('sources : toutes les entrées citent une page du Guide du Joueur Inquisition', () => {
  const tout = [
    ...ARMURES_INQUISITION, ...CHAMPS_FORCE_INQUISITION, ...EQUIPEMENTS_INQUISITION,
    ...AUGMETIQUES_INQUISITION, ...STIMULANTS_COMBAT_GLAND,
    ...BESTIAIRE_INQUISITION_JOUEUR, ...Object.values(ARMES_BESTIAIRE_INQUISITION_JOUEUR),
    ...AUGMETIQUES_CYBER_FAMILIER, ...TALENTS_FAMILIERS_INQUISITION
  ];
  for (const e of tout) {
    assert.match(e.source, /^Inquisition Joueur p\. \d+$/, `${e.id} : source « Inquisition Joueur p. <page> » attendue`);
  }
});
