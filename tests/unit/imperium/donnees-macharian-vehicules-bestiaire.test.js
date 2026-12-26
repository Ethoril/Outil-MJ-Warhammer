// Imperium Maledictum : lot R3 — catalogue des véhicules du Macharian Requisition Guide
// (MRG p. 71, 74-85 : 17 châssis + 6 variantes = 23 fiches) et bestiaire des Mercenaires
// (MRG p. 99-103 : 8 statblocks). Rien n'est inventé : chaque valeur de contrôle ci-dessous
// a été relevée à la main sur la page citée du livre (page PDF = page imprimée, décalage 0 ;
// statblocks et tableau des coûts lus dans macharian.raw.txt, recoupés avec macharian.txt).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { VEHICULES_MACHARIAN } from '../../../imperium/donnees/vehicules-macharian.js';
import { BESTIAIRE_MACHARIAN, ARMES_BESTIAIRE_MACHARIAN } from '../../../imperium/donnees/bestiaire-macharian.js';
import { normaliserVehicule, estVehicule, attaquerVehicule, VITESSES_VEHICULE, TYPES_VEHICULE } from '../../../imperium/vehicules.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees, seuilCompetence } from '../../../imperium/profils.js';
import { TAILLES, PORTEES, bonusCarac, blessuresMax, critiquesMax, initiativeDe, resoudreChampForce } from '../../../imperium/regles.js';
import { seuilWarpDe } from '../../../imperium/psychique.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/** Dés scriptés : d100 et lancers prédéfinis, consommés dans l’ordre (comme vehicules.test.js). */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100(meta) {
      const e = jets.shift();
      if (e === undefined) throw new RangeError(`d100 non scripté demandé (${JSON.stringify(meta)})`);
      return typeof e === 'number' ? e : { jet: e.jet };
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    },
    restants: () => ({ d100: jets.length, lancer: valeurs.length })
  };
}

/**
 * Relevé du livre pour chaque véhicule MRG :
 * [id, page, nomEn, type, armureAvant, armureCote, vitesse, equipageMin, passagersMax,
 *  taille, cout, disponibilite, traits, armes, varianteDe].
 * traits : [[id] | [id, valeur]]. armes : [id, nomEn, type, specialisation, degatsBase,
 * ajouteBF, portee, traits]. Coûts/disponibilités : tableau VEHICLE COSTS p. 71
 * (Common 'Commune', Scarce 'Rare', Rare 'Très rare', Exotic 'Exotique').
 * Vitesses : Slow 'lente', Medium 'normale', Fast 'rapide', Swift 'veloce'.
 * Tailles : Medium 'moyenne', Large 'grande', Enormous 'enorme'.
 * Types : Flyer 'aeronef', Tracked 'chenilles', Walker 'marcheur', Wheeled 'roues'.
 */
const LIVRE_V = [
  // --- Aéronefs p. 74-77 ---
  ['valkyrie', 74, 'Valkyrie', 'aeronef', 12, 8, 'veloce', 4, 12, 'grande', 30000000, 'Rare',
    [['rugged']],
    [['valkyrie-multi-laser', 'Multi-Laser (Crew)', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', [['loud'], ['penetrating', 4], ['rapid-fire', 5]]],
     ['valkyrie-bolter-lourd', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [['loud'], ['penetrating', 5], ['rapid-fire', 3], ['spread']]],
     ['valkyrie-missiles-hellstrike', 'Hellstrike Missiles (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [['blast'], ['burst'], ['loud'], ['penetrating', 6]]]],
    null],
  ['valkyrie-sky-talon', 74, 'Valkyrie Sky Talon', 'aeronef', 12, 8, 'veloce', 2, 0, 'grande', 35000000, 'Très rare',
    [['cargo-hauler'], ['rugged']],
    [['valkyrie-sky-talon-bolter-lourd', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [['loud'], ['penetrating', 5], ['rapid-fire', 3], ['spread']]],
     ['valkyrie-sky-talon-missiles-hellstrike', 'Hellstrike Missiles (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'extreme', [['blast'], ['burst'], ['loud'], ['penetrating', 6]]]],
    null],
  ['jet-bike', 75, 'Jet Bike', 'aeronef', 6, 5, 'veloce', 1, 0, 'moyenne', 80000, 'Exotique',
    [['high-ground'], ['maneuverable'], ['mount-options', 2], ['open']], [], null],
  ['landspeeder', 76, 'Landspeeder', 'aeronef', 6, 6, 'rapide', 1, 3, 'moyenne', 180000, 'Exotique',
    [['maneuverable'], ['open']], [], null],
  ['aquila-lander', 77, 'Aquila Lander', 'aeronef', 15, 12, 'rapide', 1, 7, 'grande', 90000000, 'Très rare',
    [['cargo'], ['maneuverable'], ['rugged']],
    [['aquila-lander-bolter-lourd', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [['loud'], ['penetrating', 5], ['rapid-fire', 3], ['spread']]]],
    null],
  ['aquila-wings-of-faith', 76, "Aquila Lander 'Wings of Faith'", 'aeronef', 15, 12, 'rapide', 1, 7, 'grande', 90000000, 'Très rare',
    [['cargo'], ['maneuverable'], ['rugged']],
    [['aquila-wings-of-faith-bolter-lourd', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [['loud'], ['penetrating', 5], ['rapid-fire', 3], ['spread']]]],
    'aquila-lander'],
  ['arvus-lighter', 77, 'Arvus Lighter', 'aeronef', 14, 10, 'rapide', 1, 12, 'grande', 50000000, 'Rare',
    [['cargo'], ['rugged']], [], null],
  ['arvus-little-grox', 77, "Arvus Lighter 'Little Grox'", 'aeronef', 14, 10, 'rapide', 1, 0, 'grande', 50000000, 'Rare',
    [['cargo'], ['rugged']], [], 'arvus-lighter'],
  // --- Chenillés p. 78-80 ---
  ['chimera', 78, 'Chimera', 'chenilles', 14, 8, 'rapide', 3, 12, 'grande', 4200000, 'Rare',
    [['armoured-tracks'], ['rugged'], ['sturdy-tracks']],
    [['chimera-bolter-lourd', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [['loud'], ['penetrating', 5], ['rapid-fire', 3], ['spread']]],
     ['chimera-multi-laser', 'Multi-Laser (Crew)', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', [['loud'], ['penetrating', 4], ['rapid-fire', 5]]],
     ['chimera-batterie-lasguns', 'Lasgun Battery (6x Passenger)', 'tir', 'Tir (Arme longue)', 6, false, 'longue', [['burst'], ['loud'], ['reliable']]]],
    null],
  ['crassus', 79, 'Crassus', 'chenilles', 16, 14, 'normale', 4, 20, 'enorme', 5000000, 'Très rare',
    [['armoured-tracks'], ['rugged'], ['sturdy-tracks']],
    [['crassus-bolters-lourds', 'Heavy Bolters (4x Crew)', 'tir', 'Tir (Artillerie)', 10, false, 'longue', [['heavy', 4], ['penetrating', 5], ['loud'], ['rapid-fire', 3], ['spread']]]],
    null],
  ['hellhound', 80, 'Hellhound', 'chenilles', 14, 8, 'rapide', 3, 0, 'grande', 4500000, 'Très rare',
    [['armoured-tracks'], ['rugged'], ['sturdy-tracks'], ['volatile-cargo']],
    [['hellhound-bolter-lourd', 'Heavy Bolter (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'longue', [['loud'], ['penetrating', 5], ['rapid-fire', 3], ['spread']]],
     ['hellhound-canon-inferno', 'Inferno Cannon (Crew)', 'tir', 'Tir (Arme longue)', 12, false, 'moyenne', [['flamer'], ['inflict', 'enflamme'], ['loud'], ['penetrating', 2]]]],
    null],
  ['hellhound-bane-wolf', 79, "Hellhound 'Bane Wolf'", 'chenilles', 14, 8, 'rapide', 3, 0, 'grande', 4500000, 'Très rare',
    [['armoured-tracks'], ['rugged'], ['sturdy-tracks'], ['volatile-cargo']],
    [['hellhound-bane-wolf-canon-chimique', 'Chem-Cannon (Crew)', 'tir', 'Tir (Arme longue)', 12, false, 'moyenne', [['flamer'], ['inflict', 'empoisonne'], ['loud'], ['penetrating', 2]]],
     ['hellhound-bane-wolf-multi-melta', 'Multi-melta (Crew)', 'tir', 'Tir (Artillerie)', 16, false, 'longue', [['blast'], ['heavy', 4], ['loud'], ['rend', 5], ['two-handed']]]],
    'hellhound'],
  ['taurox', 80, 'Taurox', 'chenilles', 12, 8, 'veloce', 2, 10, 'grande', 3500000, 'Très rare',
    [['maneuverable'], ['rugged'], ['sturdy-tracks']],
    [['taurox-autocanons-jumeles', 'Paired Autocannons (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 4], ['rapid-fire', 2]]]],
    null],
  // --- Marcheurs p. 81-82 ---
  ['strider', 81, 'Strider', 'marcheur', 5, 4, 'rapide', 1, 1, 'moyenne', 110000, 'Rare',
    [['high-ground'], ['maneuverable'], ['open']], [], null],
  ['strider-marshstrider', 81, "Strider 'Marshstrider'", 'marcheur', 2, 2, 'rapide', 1, 0, 'moyenne', 110000, 'Rare',
    [['high-ground'], ['maneuverable'], ['open'], ['cargo']], [], 'strider'],
  ['strider-compliance-platform', 81, "Strider 'Vigilite Compliance Platform'", 'marcheur', 5, 4, 'normale', 1, 1, 'moyenne', 110000, 'Rare',
    [['high-ground'], ['maneuverable'], ['mount-options', 3], ['open']], [], 'strider'],
  ['sentinel', 82, 'Sentinel', 'marcheur', 6, 4, 'rapide', 2, 0, 'moyenne', 220000, 'Très rare',
    [['high-ground'], ['maneuverable'], ['mount-options', 3], ['open'], ['rugged']], [], null],
  ['sentinel-enclosed', 82, "Sentinel 'Enclosed Variant'", 'marcheur', 5, 4, 'normale', 2, 0, 'moyenne', 242000, 'Très rare',
    [['high-ground'], ['maneuverable'], ['mount-options', 3], ['rugged']], [], 'sentinel'],
  // --- Roues p. 84-85 ---
  ['cargo-8', 84, 'Cargo-8', 'roues', 10, 8, 'lente', 2, 8, 'grande', 100000, 'Commune',
    [['cargo'], ['rugged'], ['sluggish']],
    [['cargo-8-autocanons-jumeles', 'Paired Autocannons (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 4], ['rapid-fire', 2]]]],
    null],
  ['goliath-truck', 84, 'Goliath Truck', 'roues', 12, 8, 'normale', 2, 8, 'grande', 1500000, 'Rare',
    [['rugged'], ['open-passengers']], // p. 84 « Open (Passengers) » : variante du moteur, seul un passager n'ajoute pas l'armure
    [['goliath-truck-mitrailleuse-lourde', 'Heavy Stubber (Passenger)', 'tir', 'Tir (Arme longue)', 8, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4]]],
     ['goliath-truck-autocanons-jumeles', 'Twin-Autocannons (Crew)', 'tir', 'Tir (Arme longue)', 10, false, 'extreme', [['loud'], ['penetrating', 4], ['rapid-fire', 4]]]],
    null],
  ['ground-car', 84, 'Ground Car', 'roues', 5, 5, 'rapide', 1, 6, 'grande', 50000, 'Rare',
    [['cargo'], ['frail']], [], null],
  ['quadbike', 85, 'Quad Bike', 'roues', 5, 4, 'rapide', 1, 1, 'moyenne', 3000, 'Commune',
    [['maneuverable'], ['mount-options', 3], ['rugged']], [], null],
  ['ridgerunner', 85, 'Ridgerunner', 'roues', 7, 5, 'rapide', 3, 2, 'grande', 120000, 'Rare',
    [['auspex-suite'], ['rugged'], ['sturdy-wheels']],
    [['ridgerunner-mitrailleuse-lourde', 'Heavy Stubber (Crew)', 'tir', 'Tir (Artillerie)', 8, false, 'extreme', [['loud'], ['penetrating', 3], ['rapid-fire', 4]]],
     ['ridgerunner-laser-minier', 'Mining Laser (Passenger)', 'tir', 'Tir (Artillerie)', 12, false, 'longue', [['loud'], ['penetrating', 8]]]],
    null]
];

/**
 * Relevé du livre pour chaque statblock mercenaire de p. 99-103 : page, nomEn, rôle,
 * caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures, critiques,
 * initiative, résolution, compétences, armes (ids) et attaques imprimées
 * (dégâts imprimés, bonus de F inclus pour la mêlée, p. 316 du Livre de base).
 */
const LIVRE_B = [
  {
    id: 'fence', page: 99, nomEn: 'Fence', role: 'elite',
    carac: { CC: 35, CT: 35, F: 30, E: 30, Ag: 40, Int: 50, Per: 40, FM: 30, Soc: 60 },
    armure: 1, blessures: 12, critiques: 1, initiative: 8, resolution: 2,
    competences: { 'Discipline (Sang-froid)': 40, 'Logique (Évaluation)': 60, Mêlée: 40, Présence: 40, Tir: 40, 'Rapport (Tromperie)': 70, 'Rapport (Marchandage)': 70, Discrétion: 45 },
    armes: ['pistolet-laser', 'couteau'],
    attaques: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'hired-muscle', page: 100, nomEn: 'Hired Muscle', role: 'troupe',
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 35, Int: 30, Per: 30, FM: 30, Soc: 30 },
    armure: 3, blessures: 14, critiques: 0, initiative: 6, resolution: 1,
    competences: { Athlétisme: 50, Vigilance: 40, Endurance: 60, Mêlée: 50, Tir: 50, Réflexes: 40 },
    armes: ['gantelets-de-laiton', 'epee-tronconneuse', 'arme-lourde', 'couteau', 'matraque-a-choc', 'fusil-de-combat', 'canon-a-main', 'pistolet-laser', 'fusil-laser', 'las-long-homme-de-main'],
    attaques: [
      { id: 'gantelets-de-laiton', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 4, portee: 'immediate' },
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 7, portee: 'immediate' },
      { id: 'arme-lourde', competence: 'Mêlée (Deux mains)', valeur: 50, degatsImprimes: 8, portee: 'immediate' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 4, portee: 'immediate' },
      { id: 'matraque-a-choc', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 6, portee: 'immediate' },
      { id: 'fusil-de-combat', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 8, portee: 'moyenne' },
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 6, portee: 'longue' },
      { id: 'las-long-homme-de-main', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 6, portee: 'extreme' } // sans Bruyant (statblock p. 100, contre armurerie p. 132)
    ]
  },
  {
    id: 'infiltrator', page: 101, nomEn: 'Infiltrator', role: 'elite',
    carac: { CC: 35, CT: 35, F: 40, E: 40, Ag: 55, Int: 45, Per: 55, FM: 40, Soc: 35 },
    armure: 2, blessures: 16, critiques: 1, initiative: 9, resolution: 2,
    competences: { Athlétisme: 55, Vigilance: 55, Dextérité: 60, Discipline: 50, 'Intuition (Humains)': 50, 'Logique (Enquête)': 50, Mêlée: 55, 'Navigation (Pistage)': 55, Tir: 55, 'Rapport (Tromperie)': 40, Discrétion: 60 },
    armes: ['pistolet-a-aiguilles-infiltrateur', 'couteau'],
    attaques: [
      { id: 'pistolet-a-aiguilles-infiltrateur', competence: 'Tir (Pistolet)', valeur: 55, degatsImprimes: 0, portee: 'moyenne' }, // « — Damage » p. 101 (tiret cadratin = 0 dégât, sans DR) ; Perforant (6) de l'armurerie p. 133 absent du statblock
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 55, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'local-guide', page: 101, nomEn: 'Local Guide', role: 'troupe',
    carac: { CC: 30, CT: 30, F: 30, E: 35, Ag: 34, Int: 35, Per: 35, FM: 25, Soc: 25 },
    armure: 1, blessures: 12, critiques: 0, initiative: 6, resolution: 1,
    competences: { Athlétisme: 40, Vigilance: 40, 'Intuition (Alentours)': 40, 'Erudition (Planète locale)': 40, Mêlée: 35, 'Navigation (Surface)': 45, Présence: 30, Tir: 35, 'Réflexes (Équilibre)': 40 },
    armes: ['pistolet-automatique', 'couteau'],
    attaques: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 35, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 35, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'medicae-professional', page: 102, nomEn: 'Medicae Professional', role: 'troupe',
    carac: { CC: 25, CT: 25, F: 25, E: 30, Ag: 35, Int: 40, Per: 35, FM: 35, Soc: 30 },
    armure: 1, blessures: 12, critiques: 0, initiative: 6, resolution: 1,
    competences: { Dextérité: 40, 'Logique (Enquête)': 45, 'Erudition (Anatomie)': 50, 'Médecine (Humains)': 50, Mêlée: 30, Présence: 40, Tir: 30, 'Rapport (Charme)': 35 },
    armes: ['pistolet-laser', 'couteau'],
    attaques: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 30, degatsImprimes: 2, portee: 'immediate' }
    ]
  },
  {
    id: 'pilot', page: 102, nomEn: 'Pilot', role: 'troupe',
    carac: { CC: 30, CT: 35, F: 30, E: 30, Ag: 40, Int: 30, Per: 30, FM: 30, Soc: 25 },
    armure: 1, blessures: 12, critiques: 0, initiative: 6, resolution: 1,
    competences: { Vigilance: 40, 'Médecine (Animaux)': 40, 'Tech (Ingénierie)': 40, Mêlée: 35, 'Navigation (Surface)': 40, 'Pilotage (Aéronautique, Civile ou Militaire)': 50, Tir: 40 },
    armes: ['pistolet-automatique', 'couteau'],
    attaques: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 35, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'sanctioned-psyker', page: 103, nomEn: 'Sanctioned Psyker', role: 'troupe',
    carac: { CC: 25, CT: 25, F: 25, E: 35, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 25 },
    armure: 1, blessures: 12, critiques: 0, initiative: 6, resolution: 3,
    competences: { 'Vigilance (Psyniscience)': 50, 'Discipline (Psychique)': 60, 'Maîtrise psychique': 60, 'Maîtrise psychique (discipline au choix)': 60 },
    armes: ['baton-de-force-sanctionne'],
    attaques: [
      { id: 'baton-de-force-sanctionne', competence: 'Mêlée (Deux mains)', valeur: 25, degatsImprimes: 4, portee: 'immediate' }, // 4 + DR + Charge Warp imprimés (2 + bonus de F 2 + Charge Warp)
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 50, degatsImprimes: 8, portee: 'moyenne' }
    ],
    seuilWarp: 10
  },
  {
    id: 'scholar', page: 103, nomEn: 'Scholar', role: 'troupe',
    carac: { CC: 25, CT: 25, F: 25, E: 25, Ag: 35, Int: 40, Per: 35, FM: 30, Soc: 30 },
    armure: 1, blessures: 9, critiques: 0, initiative: 6, resolution: 1,
    competences: { Vigilance: 40, Dextérité: 40, 'Intuition (Personnes)': 40, Linguistique: 50, 'Logique (Enquête)': 50, 'Erudition (deux au choix)': 40, Rapport: 35, 'Mêlée (Une main)': 40 }, // ATTACKS p. 103 : Knife Melee (One-handed) 40, absent de Skills
    armes: ['couteau'],
    attaques: [
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 2, portee: 'immediate' }
    ]
  }
];

const enTuples = traits => traits.map(tr => (tr.valeur === undefined ? [tr.id] : [tr.id, tr.valeur]));
const enTuplesArmes = armes => armes.map(a => [a.id, a.nomEn, a.type, a.specialisation, a.degatsBase, a.ajouteBF, a.portee, enTuples(a.traits)]);
const parIdV = new Map(VEHICULES_MACHARIAN.map(v => [v.id, v]));
const parIdB = new Map(BESTIAIRE_MACHARIAN.map(p => [p.id, p]));

// ---------------------------------------------------------------------------
// Véhicules MRG (p. 71, 74-85)
// ---------------------------------------------------------------------------

test('exhaustivité véhicules : les 23 fiches (17 châssis du tableau p. 71 + 6 variantes) sont présentes, dans l’ordre des pages 74-85', () => {
  assert.equal(VEHICULES_MACHARIAN.length, 23, '23 véhicules : 17 châssis + 6 variantes');
  assert.deepEqual(VEHICULES_MACHARIAN.map(v => v.id), LIVRE_V.map(l => l[0]));
  const variantes = VEHICULES_MACHARIAN.filter(v => v.varianteDe !== undefined);
  assert.deepEqual(variantes.map(v => v.id).sort(),
    ['aquila-wings-of-faith', 'arvus-little-grox', 'hellhound-bane-wolf', 'sentinel-enclosed', 'strider-compliance-platform', 'strider-marshstrider'],
    'les 6 variantes du brief');
  const parPage = { 74: 2, 75: 1, 76: 2, 77: 3, 78: 1, 79: 2, 80: 2, 81: 3, 82: 2, 84: 3, 85: 2 };
  for (const [page, attendu] of Object.entries(parPage)) {
    assert.equal(VEHICULES_MACHARIAN.filter(v => v.page === Number(page)).length, attendu, `véhicules p. ${page}`);
  }
  // Les 17 châssis du tableau p. 71 ont un coût et une disponibilité imprimés.
  const chasssis = VEHICULES_MACHARIAN.filter(v => v.varianteDe === undefined);
  assert.equal(chasssis.length, 17, '17 châssis (lignes du tableau p. 71, dont la Valkyrie Sky Talon)');
  for (const v of chasssis) {
    assert.ok(Number.isInteger(v.cout) && v.cout > 0, `${v.id} : coût du tableau p. 71`);
    assert.ok(['Commune', 'Rare', 'Très rare', 'Exotique'].includes(v.disponibilite), `${v.id} : disponibilité du tableau p. 71`);
  }
});

test('unicité des id, des noms et des noms anglais (véhicules)', () => {
  const ids = VEHICULES_MACHARIAN.map(v => v.id);
  assert.equal(new Set(ids).size, ids.length, 'id de véhicule en double');
  const noms = VEHICULES_MACHARIAN.map(v => v.nom);
  assert.equal(new Set(noms).size, noms.length, 'nom en double');
  const nomsEn = VEHICULES_MACHARIAN.map(v => v.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
});

test('validité moteur : chaque fiche passe estVehicule(normaliserVehicule(v)) et le vocabulaire de vehicules.js/regles.js', () => {
  for (const v of VEHICULES_MACHARIAN) {
    const n = normaliserVehicule(v);
    assert.equal(estVehicule(n), true, `${v.id} : estVehicule(normaliserVehicule(v))`);
    assert.equal(n.id, v.id, `${v.id} : id conservé`);
    assert.equal(n.type, v.type, `${v.id} : type conservé`);
    assert.equal(n.armureAvant, v.armureAvant, `${v.id} : armureAvant conservée`);
    assert.equal(n.armureCote, v.armureCote, `${v.id} : armureCote conservée`);
    assert.equal(n.vitesse, v.vitesse, `${v.id} : vitesse conservée`);
    assert.equal(n.equipageMin, v.equipageMin, `${v.id} : equipageMin conservé`);
    assert.equal(n.passagersMax, v.passagersMax, `${v.id} : passagersMax conservé`);
    assert.equal(n.taille, v.taille, `${v.id} : taille conservée`);
    assert.deepEqual(n.traits, v.traits, `${v.id} : traits conservés`);
    assert.deepEqual(n.armes, v.armes, `${v.id} : armes conservées`);
    assert.ok(TYPES_VEHICULE.includes(v.type), `${v.id} : type dans TYPES_VEHICULE`);
    assert.ok(VITESSES_VEHICULE.includes(v.vitesse), `${v.id} : vitesse dans VITESSES_VEHICULE`);
    assert.ok(TAILLES.includes(v.taille), `${v.id} : taille dans TAILLES`);
    assert.ok(Number.isInteger(v.armureAvant) && v.armureAvant > 0, `${v.id} : armureAvant entière > 0`);
    assert.ok(Number.isInteger(v.armureCote) && v.armureCote > 0, `${v.id} : armureCote entière > 0`);
    assert.ok(Number.isInteger(v.equipageMin) && v.equipageMin >= 1, `${v.id} : équipage min au moins 1 (le conducteur)`);
    assert.ok(Number.isInteger(v.passagersMax) && v.passagersMax >= 0, `${v.id} : passagersMax entier >= 0`);
  }
});

test('chaque véhicule correspond au relevé page par page du livre (statistiques, traits, armes, coût/disponibilité p. 71, varianteDe)', () => {
  for (const [id, page, nomEn, type, armureAvant, armureCote, vitesse, equipageMin, passagersMax, taille, cout, disponibilite, traits, armes, varianteDe] of LIVRE_V) {
    const v = parIdV.get(id);
    assert.ok(v, `véhicule absent du catalogue : ${id} (${nomEn}, p. ${page})`);
    assert.equal(v.livre, 'Macharian Requisition Guide', `${id} : livre`);
    assert.equal(v.page, page, `${id} : page`);
    assert.equal(v.source, `Macharian p. ${page}`, `${id} : source`);
    assert.equal(v.nomEn, nomEn, `${id} : nomEn`);
    assert.equal(v.type, type, `${id} : type`);
    assert.equal(v.armureAvant, armureAvant, `${id} : armureAvant`);
    assert.equal(v.armureCote, armureCote, `${id} : armureCote`);
    assert.equal(v.vitesse, vitesse, `${id} : vitesse`);
    assert.equal(v.equipageMin, equipageMin, `${id} : equipageMin`);
    assert.equal(v.passagersMax, passagersMax, `${id} : passagersMax`);
    assert.equal(v.taille, taille, `${id} : taille`);
    assert.equal(v.cout, cout, `${id} : cout (tableau p. 71)`);
    assert.equal(v.disponibilite, disponibilite, `${id} : disponibilite (tableau p. 71)`);
    assert.deepEqual(enTuples(v.traits), traits, `${id} : traits`);
    assert.deepEqual(enTuplesArmes(v.armes), armes, `${id} : armes embarquées`);
    assert.equal(v.varianteDe ?? null, varianteDe, `${id} : varianteDe`);
  }
});

test('armes embarquées : schéma cohérent, ids uniques par véhicule, portée dans PORTEES', () => {
  for (const v of VEHICULES_MACHARIAN) {
    const ids = v.armes.map(a => a.id);
    assert.equal(new Set(ids).size, ids.length, `${v.id} : id d’arme embarquée en double`);
    for (const a of v.armes) {
      assert.match(a.id, /^[a-z0-9-]+$/, `${v.id} : slug d’arme : ${a.id}`);
      assert.ok(a.nom && a.nomEn, `${a.id} : nom et nomEn renseignés`);
      assert.ok(a.type === 'melee' || a.type === 'tir', `${a.id} : type melee/tir`);
      assert.ok(Number.isInteger(a.degatsBase) && a.degatsBase > 0, `${a.id} : degatsBase entier > 0`);
      assert.ok(PORTEES.includes(a.portee), `${a.id} : portee dans PORTEES`);
      assert.equal(a.ajouteBF, false, `${a.id} : dégâts imprimés en fixe (pas de bonus de F pour une arme embarquée)`);
      assert.equal(a.chargeur, null, `${a.id} : pas de chargeur pour une arme embarquée`);
      for (const tr of a.traits) assert.match(tr.id, /^[a-z-]+$/, `${a.id} : id de trait en slug`);
      assert.ok(a.resume.length >= 20, `${a.id} : resume`);
    }
  }
});

test('coquille §3 n°1 : Sentinel Enclosed Variant (p. 82) — texte prioritaire 5/4, vitesse normale, sans open, coût 242 000, note visible', () => {
  const v = parIdV.get('sentinel-enclosed');
  assert.equal(v.armureAvant, 5, 'armure avant 5 (texte Enclosed, pas le 6/4 de base)');
  assert.equal(v.armureCote, 4, 'armure côté 4');
  assert.equal(v.vitesse, 'normale', 'vitesse abaissée à normale (texte p. 82)');
  assert.ok(!v.traits.some(tr => tr.id === 'open'), 'trait open retiré (texte p. 82)');
  assert.equal(v.cout, 242000, 'coût +10 % (220 000 x 1,10 = 242 000, p. 82)');
  assert.equal(v.varianteDe, 'sentinel', 'variante du Sentinel');
  assert.ok(v.noteCoquille && /Coquille MRG p\. 82/.test(v.noteCoquille) && /5\/4 retenu/.test(v.noteCoquille), 'noteCoquille visible avec l’écart et la page');
  assert.match(v.resume, /Coquille MRG p\. 82/, 'coquille aussi notée dans le resume');
  // Le Sentinel de base garde ses valeurs imprimées 6/4, rapide, open.
  const base = parIdV.get('sentinel');
  assert.equal(base.armureAvant, 6);
  assert.equal(base.armureCote, 4);
  assert.equal(base.vitesse, 'rapide');
  assert.ok(base.traits.some(tr => tr.id === 'open'));
  assert.equal(base.cout, 220000);
});

test('coquille §3 n°2 : Ridgerunner Mining Laser (p. 85) — 12 dégâts retenus contre 18 en armurerie p. 51, note visible', () => {
  const v = parIdV.get('ridgerunner');
  const laser = v.armes.find(a => a.id === 'ridgerunner-laser-minier');
  assert.ok(laser, 'laser minier embarqué présent');
  assert.equal(laser.degatsBase, 12, '12 dégâts retenus (p. 85)');
  assert.equal(laser.portee, 'longue', 'longue portée (p. 85)');
  assert.deepEqual(enTuples(laser.traits), [['loud'], ['penetrating', 8]], 'bruyant, perforant (8) (p. 85)');
  assert.ok(v.noteCoquille && /12 dégâts/.test(v.noteCoquille) && /18/.test(v.noteCoquille) && /p\. 51/.test(v.noteCoquille) && /p\. 85/.test(v.noteCoquille), 'noteCoquille visible avec l’écart p. 51/85');
  assert.match(v.resume, /12 retenu/, 'écart aussi noté dans le resume');
  assert.match(laser.resume, /12 dégâts/, 'écart aussi noté dans le resume de l’arme');
});

test('variantes : les 6 variantes pointent vers une fiche de base existante et cohérente', () => {
  for (const v of VEHICULES_MACHARIAN.filter(x => x.varianteDe !== undefined)) {
    const base = parIdV.get(v.varianteDe);
    assert.ok(base, `${v.id} : varianteDe ${v.varianteDe} existe`);
    assert.equal(v.type, base.type, `${v.id} : même type que la base`);
    assert.equal(v.taille, base.taille, `${v.id} : même taille que la base`);
    assert.equal(v.equipageMin, base.equipageMin, `${v.id} : même équipage que la base`);
  }
  // Sky Talon : ligne propre au tableau p. 71 (coût 35 000 000, propre ligne).
  assert.equal(parIdV.get('valkyrie-sky-talon').cout, 35000000);
  // Little Grox : passagers ramenés à 0 (p. 77).
  assert.equal(parIdV.get('arvus-little-grox').passagersMax, 0);
  // Marshstrider : armure 2/2, 0 passager (p. 81).
  const marsh = parIdV.get('strider-marshstrider');
  assert.equal(marsh.armureAvant, 2);
  assert.equal(marsh.armureCote, 2);
  assert.equal(marsh.passagersMax, 0);
  // Compliance Platform : vitesse abaissée à normale (p. 81).
  assert.equal(parIdV.get('strider-compliance-platform').vitesse, 'normale');
  // Bane Wolf : canon chimique + multi-melta à la place du canon inferno et du bolter lourd (p. 79-80).
  const bane = parIdV.get('hellhound-bane-wolf');
  assert.deepEqual(bane.armes.map(a => a.id), ['hellhound-bane-wolf-canon-chimique', 'hellhound-bane-wolf-multi-melta']);
});

test('disponibilité p. 71 : Valkyrie Scarce -> Rare (la Valkyrie Sky Talon seule est Rare -> Très rare)', () => {
  assert.equal(parIdV.get('valkyrie').disponibilite, 'Rare', 'tableau p. 71 : « Valkyrie (Flyer) 30,000,000 Scarce »');
  assert.equal(parIdV.get('valkyrie-sky-talon').disponibilite, 'Très rare', 'tableau p. 71 : « Valkyrie Sky Talon (Flyer) 35,000,000 Rare »');
  assert.match(parIdV.get('valkyrie').resume, /Rare \(tableau p\. 71/, 'resume à jour');
});

test('Sentinel p. 82 : options de montage « arme à distance encombrement 3 ET tronçonneuse (allonge) OU élévateur » (le livre dit « and ... or »)', () => {
  const v = parIdV.get('sentinel');
  assert.match(v.resume, /encombrement 3 et une tronçonneuse de sentinelle \(avec allonge\) ou un élévateur/, '« et » du livre conservé, pas un « ou » exclusif');
});

test('Marshstrider p. 81 : trait cargo présent ; marcheur, le critique 10 suit la table des marcheurs (équipage touché, MRG p. 73)', () => {
  const marsh = parIdV.get('strider-marshstrider');
  assert.ok(marsh.traits.some(tr => tr.id === 'cargo'), 'trait cargo (p. 81 : « Cargo 50 »)');
  assert.equal(marsh.type, 'marcheur');
  // Armure 2, dégâts 10 -> excédent 8 ; jet 1d10 = 2 -> total 10. La table des marcheurs (MRG p. 73) n'a pas
  // de résultat « cargaison » : 10 = équipage touché, 1d10 dégâts hors attaque. La soute ne change rien ici.
  const des = desScriptes({ d100: [10], lancer: [['1d10', 2], ['1d10', 4]] });
  const r = attaquerVehicule({ vehicule: marsh, degatsEntrants: 10, face: 'avant' }, des);
  assert.equal(r.total, 10);
  assert.equal(r.effet, 'equipage', 'critique 10 d’un marcheur = équipage touché (p. 73)');
  assert.equal(r.detail.equipageTouche, true);
  // Témoin : le Strider de base (sans soute) donne le même résultat sur le même jet.
  const base = parIdV.get('strider');
  const des2 = desScriptes({ d100: [10], lancer: [['1d10', 2], ['1d10', 5]] }); // contrôle Accessible (+20) du 10 (p. 73)
  const r2 = attaquerVehicule({ vehicule: base, degatsEntrants: 13, face: 'avant' }, des2); // armure 5, excédent 8, total 10
  assert.equal(r2.effet, 'equipage', 'marcheur sans soute : équipage touché (p. 73)');
  assert.equal(r2.detail.equipageTouche, true);
});

test('Goliath Truck p. 84 : trait « Open (Passengers) » = variante open-passengers ; seul un passager touché perd l’armure du véhicule', () => {
  const v = parIdV.get('goliath-truck');
  assert.ok(v.traits.some(tr => tr.id === 'open-passengers'), 'trait open-passengers présent (p. 84 : « Open (Passengers) »)');
  assert.ok(!v.traits.some(tr => tr.id === 'open'), 'pas de trait « open » complet : l’équipage reste protégé (p. 84)');
  assert.ok(!v.traits.some(tr => tr.id === 'open-passagers'), 'id franglais supprimé');
  // Armure 12, dégâts 14 -> excédent 2 ; Rugged : deux 1d10, min(9,6)=6 -> total 8 -> effet 'equipage' ;
  // victime 1d2 parmi [équipage, passager] ; dégâts de la victime 1d10 (hors arme, p. 227).
  const avec = { ...v, equipageIds: ['chauffeur'], passagersIds: ['passager'] };
  const occupants = [{ id: 'chauffeur' }, { id: 'passager' }];
  let des = desScriptes({ lancer: [['1d10', 9], ['1d10', 6], ['1d2', 2], ['1d10', 7]] });
  let r = attaquerVehicule({ vehicule: avec, degatsEntrants: 14, face: 'avant', occupants }, des);
  assert.equal(r.effet, 'equipage');
  assert.equal(r.detail.victime, 'passager');
  assert.equal(r.detail.ignoreArmureVehicule, true, 'passager touché (p. 84) : pas d’armure du véhicule');
  assert.deepEqual(des.restants(), { d100: 0, lancer: 0 }, 'tous les dés scriptés consommés');
  des = desScriptes({ lancer: [['1d10', 9], ['1d10', 6], ['1d2', 1], ['1d10', 7]] });
  r = attaquerVehicule({ vehicule: avec, degatsEntrants: 14, face: 'avant', occupants }, des);
  assert.equal(r.detail.victime, 'chauffeur');
  assert.equal(r.detail.ignoreArmureVehicule, false, 'membre d’équipage touché (p. 84) : il ajoute l’armure du véhicule');
});

// ---------------------------------------------------------------------------
// Bestiaire Mercenaires MRG (p. 99-103)
// ---------------------------------------------------------------------------

test('exhaustivité bestiaire : les 8 statblocks de p. 99-103 sont présents, dans l’ordre du livre', () => {
  assert.equal(BESTIAIRE_MACHARIAN.length, 8, '8 mercenaires (l’Astropath p. 99 renvoie au Livre de base p. 320, non dupliqué)');
  assert.deepEqual(BESTIAIRE_MACHARIAN.map(p => p.id), LIVRE_B.map(l => l.id));
  const pages = BESTIAIRE_MACHARIAN.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  assert.deepEqual(pages, [99, 100, 101, 101, 102, 102, 103, 103]);
});

test('unicité des id et des noms anglais (bestiaire et armes bestiaires), slugs sans accents', () => {
  const ids = BESTIAIRE_MACHARIAN.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id de profil en double');
  const nomsEn = BESTIAIRE_MACHARIAN.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  const idsArmes = Object.keys(ARMES_BESTIAIRE_MACHARIAN);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'id d’arme en double');
});

test('schéma de chaque profil mercenaire : dossier, kind PNJ, camp neutre, validation verte', () => {
  for (const p of BESTIAIRE_MACHARIAN) {
    assert.equal(p.dossier, 'Macharian / Mercenaires', `${p.id} : dossier`);
    assert.equal(p.kind, 'PNJ', `${p.id} : kind`);
    assert.equal(p.camp, 'neutre', `${p.id} : camp`);
    assert.match(p.source, /^Macharian p\. (99|100|101|102|103)$/, `${p.id} : source dans p. 99-103`);
    assert.ok(p.role === 'troupe' || p.role === 'elite', `${p.id} : role troupe/elite (p. 317 du Livre de base)`);
    assert.equal(p.taille, 'moyenne', `${p.id} : taille Medium`);
    assert.equal(p.vitesse, 'normale', `${p.id} : vitesse Normal`);
    assert.equal(typeof p.traitsTexte, 'string', `${p.id} : traitsTexte`);
    assert.equal(typeof p.notes, 'string', `${p.id} : notes`);
    // Le cœur du lot : chaque profil doit passer validerProfil(normaliserProfil(p)) sans erreur.
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque profil correspond au relevé page par page du livre (p. 99-103)', () => {
  for (const l of LIVRE_B) {
    const p = parIdB.get(l.id);
    assert.ok(p, `profil absent du catalogue : ${l.id} (${l.nomEn}, p. ${l.page})`);
    assert.equal(p.nomEn, l.nomEn, `${l.id} : nomEn`);
    assert.equal(p.role, l.role, `${l.id} : role`);
    assert.deepEqual(p.carac, l.carac, `${l.id} : carac`);
    assert.deepEqual(p.competences, l.competences, `${l.id} : competences`);
    assert.equal(p.armure, l.armure, `${l.id} : armure`);
    assert.equal(p.resolution ?? null, l.resolution, `${l.id} : resolution`);
    assert.deepEqual(p.armes, l.armes, `${l.id} : armes`);
    assert.equal(p.source, `Macharian p. ${l.page}`, `${l.id} : source`);
  }
});

test('valeurs dérivées cohérentes avec les valeurs imprimées (piège de la formule PJ p. 88 du Livre de base)', () => {
  for (const l of LIVRE_B) {
    const p = parIdB.get(l.id);
    const n = normaliserProfil(p);
    const vd = valeursDerivees(n);
    assert.equal(vd.blessuresMax, l.blessures, `${l.id} : blessures max dérivées = imprimées`);
    assert.equal(vd.critiquesMax, l.critiques, `${l.id} : critiques max dérivées = imprimées`);
    assert.equal(vd.initiative, l.initiative, `${l.id} : initiative dérivée = imprimée`);
    // Un champ ...Fixe n'est renseigné que quand le statblock s’écarte de la formule p. 88.
    const formuleBlessures = blessuresMax(l.carac);
    const formuleCritiques = critiquesMax(l.carac, l.role);
    const formuleInitiative = initiativeDe(l.carac);
    assert.equal(p.blessuresMaxFixe !== undefined, formuleBlessures !== l.blessures, `${l.id} : blessuresMaxFixe seulement si écart à la formule`);
    assert.equal(p.critiquesMaxFixe !== undefined, formuleCritiques !== l.critiques, `${l.id} : critiquesMaxFixe seulement si écart à la formule`);
    assert.equal(p.initiativeFixe !== undefined, formuleInitiative !== l.initiative, `${l.id} : initiativeFixe seulement si écart à la formule`);
    if (p.blessuresMaxFixe !== undefined) assert.equal(p.blessuresMaxFixe, l.blessures, `${l.id} : blessuresMaxFixe = valeur imprimée`);
    if (p.initiativeFixe !== undefined) assert.equal(p.initiativeFixe, l.initiative, `${l.id} : initiativeFixe = valeur imprimée`);
  }
  // Pièges relevés : Hired Muscle p. 100 (14 blessures imprimées au lieu de 17),
  // Infiltrator p. 101 (initiative 9 au lieu de 10), Local Guide p. 101 et
  // Medicae Professional p. 102 (12 blessures au lieu de 11), Pilot p. 102 et
  // Sanctioned Psyker p. 103 (initiative 6 au lieu de 7), Sanctioned Psyker (12 au lieu de 13).
  assert.equal(parIdB.get('hired-muscle').blessuresMaxFixe, 14);
  assert.equal(parIdB.get('infiltrator').initiativeFixe, 9);
  assert.equal(parIdB.get('local-guide').blessuresMaxFixe, 12);
  assert.equal(parIdB.get('medicae-professional').blessuresMaxFixe, 12);
  assert.equal(parIdB.get('pilot').initiativeFixe, 6);
  assert.equal(parIdB.get('sanctioned-psyker').blessuresMaxFixe, 12);
  assert.equal(parIdB.get('sanctioned-psyker').initiativeFixe, 6);
  // Fence et Scholar : conformes à la formule, aucun champ ...Fixe.
  assert.equal(parIdB.get('fence').blessuresMaxFixe, undefined);
  assert.equal(parIdB.get('fence').initiativeFixe, undefined);
  assert.equal(parIdB.get('scholar').blessuresMaxFixe, undefined);
});

test('attaques imprimées de chaque statblock mercenaire (compétence, dégâts imprimés, portée)', () => {
  for (const l of LIVRE_B) {
    const p = parIdB.get(l.id);
    assert.ok(Array.isArray(p.armesProfil), `${l.id} : armesProfil`);
    assert.equal(p.armesProfil.length, l.attaques.length, `${l.id} : nombre d’attaques`);
    for (const at of l.attaques) {
      const a = p.armesProfil.find(x => x.id === at.id);
      assert.ok(a, `${l.id} : attaque ${at.id} absente de armesProfil`);
      assert.equal(a.competence, at.competence, `${l.id}/${at.id} : compétence d’attaque`);
      assert.equal(a.valeur, at.valeur, `${l.id}/${at.id} : valeur de compétence imprimée`);
      assert.equal(a.portee, at.portee, `${l.id}/${at.id} : portée`);
      // p. 316 du Livre de base : les dégâts de mêlée imprimés incluent le bonus de F.
      const degats = a.ajouteBF ? a.degatsBase + bonusCarac(l.carac.F) : a.degatsBase;
      assert.equal(degats, at.degatsImprimes, `${l.id}/${at.id} : dégâts imprimés (base + BF si mêlée)`);
    }
  }
});

test('Fence p. 99 : champ réfracteur actif, armure imprimée « 1 + 1d10 » = armure 1 + protection 1d10 du champ (Core p. 142)', () => {
  const p = parIdB.get('fence');
  const n = normaliserProfil(p);
  assert.equal(n.armure, 1, 'armure 1 (le « + 1d10 » imprimé relève du champ, p. 99)');
  assert.ok(n.champForce, 'champForce présent');
  assert.equal(n.champForce.id, 'refractor', 'champ réfracteur (p. 142 du Livre de base)');
  assert.equal(n.champForce.protection, '1d10', 'protection « 1d10 » de la table p. 142 (pas « 1 + 1d10 » : resoudreChampForce réduit déjà avant l’armure 1)');
  assert.equal(n.champForce.overload, 10, 'overload du réfracteur (p. 142 du Livre de base)');
  assert.equal(n.champForce.actif, true, 'champ actif');
  assert.equal(n.champForce.horsService, false);
  // Preuve moteur : la protection demandée au lancer est bien « 1d10 » seule (sinon l’armure 1
  // serait doublée en « 2 + 1d10 » au lieu du « 1 + 1d10 » imprimé p. 99).
  let expression = null;
  const r = resoudreChampForce({ champ: n.champForce, degatsEntrants: 9, lancer: e => { expression = e; return 4; } });
  assert.equal(expression, '1d10', 'expression de protection lancée');
  assert.equal(r.reduction, 4, 'réduction = 1d10 avant l’armure (p. 142)');
  assert.equal(r.degatsApresChamp, 5, 'dégâts après champ, avant armure 1');
  // Overload 10 (p. 142) : 10+ dégâts entrants annulent mais effondrent le champ.
  const r2 = resoudreChampForce({ champ: n.champForce, degatsEntrants: 10, lancer: () => 10 });
  assert.equal(r2.surcharge, true, 'overload 10 atteint : champ hors service (p. 142)');
  assert.equal(r2.horsService, true);
});

test('Sanctioned Psyker p. 103 : psyker assermenté, Seuil Warp 10 = 2 x bonus de FM 5', () => {
  const p = parIdB.get('sanctioned-psyker');
  const n = normaliserProfil(p);
  assert.ok(n.psyker, 'champ psyker présent');
  assert.equal(n.psyker.assermente, true, 'psyker assermenté (p. 103)');
  // RV3 : Seuil Warp = double du bonus de FM pour un psyker assermenté (talent Psyker assermenté), p. 115 du Livre de base, rappel p. 163 ; + seuilWarpBonus
  assert.equal(seuilWarpDe(n), 10, 'Seuil Warp calculé = 10 imprimé (p. 103)');
  assert.equal(10, 2 * bonusCarac(l0(p).FM), 'Seuil Warp = double du bonus de FM (assermenté)');
  assert.ok(n.psyker.pouvoirs.includes('chatiment'), 'Châtiment connu (p. 103)');
  function l0(pp) { return parIdB.get(pp.id).carac; }
});

test('chaque arme du catalogue bestiaire macharian passe validerArme(normaliserArme(a)), et chaque arme de profil est connue', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_MACHARIAN)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
    assert.match(a.source, /^Macharian p\. (99|100|101|103)$/, `arme propre aux statblocks p. 99-103 : ${a.id}`);
  }
  const idsProfil = BESTIAIRE_MACHARIAN.flatMap(p => [...p.armes, ...p.armesProfil.map(a => a.id)]);
  for (const id of new Set(idsProfil)) {
    assert.ok(ARMES_BESTIAIRE_MACHARIAN[id] || ARMES_CORE[id], `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire macharian sont absentes de l’armurerie de base.
  for (const id of Object.keys(ARMES_BESTIAIRE_MACHARIAN)) {
    assert.ok(!ARMES_CORE[id], `arme ${id} déjà présente dans l’armurerie de base`);
  }
  // La matraque à choc du Hired Muscle n’a aucun trait imprimé sur le statblock p. 100.
  assert.deepEqual(ARMES_BESTIAIRE_MACHARIAN['matraque-a-choc'].traits, [], 'Shock Maul sans traits imprimés (p. 100)');
});

test('Infiltrator p. 101 : pistolet à aiguilles dédié « — Damage » (0 dégât, sans Perforant 6 du Core p. 133), branché dans armes et armesProfil', () => {
  const a = ARMES_BESTIAIRE_MACHARIAN['pistolet-a-aiguilles-infiltrateur'];
  assert.ok(a, 'arme dédiée présente');
  assert.equal(a.degatsBase, 0, '« — Damage » p. 101 = 0 dégât (tiret cadratin, même convention que p. 58 et Core p. 335), sans DR');
  assert.equal(a.ajouteBF, false, 'pas de bonus de DR');
  assert.ok(!a.traits.some(tr => tr.id === 'penetrating'), 'Perforant (6) absent du statblock p. 101 (imprimé p. 133 du Livre de base)');
  assert.deepEqual(a.traits.map(tr => tr.id), ['close', 'inflict', 'subtle'], 'Rapprochée, Empoisonné, Discret (p. 101)');
  assert.deepEqual(validerArme(normaliserArme(a)), [], 'arme valide (degatsBase 0 autorisé)');
  assert.ok(!ARMES_CORE['pistolet-a-aiguilles-infiltrateur'], 'absente de l’armurerie de base');
  // Le profil ne pointe plus vers ARMES_CORE['pistolet-a-aiguilles'] (1 + DR, Perforant 6).
  const p = parIdB.get('infiltrator');
  assert.ok(p.armes.includes('pistolet-a-aiguilles-infiltrateur'), 'armes -> arme dédiée');
  assert.ok(!p.armes.includes('pistolet-a-aiguilles'), 'armes ne pointe plus vers l’armurerie de base');
  const at = p.armesProfil.find(x => x.id === 'pistolet-a-aiguilles-infiltrateur');
  assert.equal(at.degatsBase, 0, 'attaque imprimée : 0 dégât (p. 101)');
  assert.match(at.note, /Perforant \(6\)/, 'écart avec Core p. 133 noté visiblement');
});

test('Hired Muscle p. 100 : las long dédié sans Bruyant (armurerie Core p. 132 l’imprime), branché dans armes et armesProfil', () => {
  const a = ARMES_BESTIAIRE_MACHARIAN['las-long-homme-de-main'];
  assert.ok(a, 'variante dédiée présente');
  assert.equal(a.degatsBase, 6);
  assert.equal(a.portee, 'extreme');
  assert.ok(!a.traits.some(tr => tr.id === 'loud'), 'Bruyant absent du statblock p. 100');
  assert.deepEqual(a.traits.map(tr => tr.id), ['burst', 'penetrating', 'reliable', 'two-handed'], 'Rafale, Perforant (1), Fiable, Deux mains (p. 100)');
  assert.ok(ARMES_CORE['las-long'].traits.some(tr => tr.id === 'loud'), 'l’armurerie de base imprime bien Bruyant (p. 132) : écart réel');
  assert.match(a.resume, /p\. 132/, 'écart avec Core p. 132 noté visiblement');
  const p = parIdB.get('hired-muscle');
  assert.ok(p.armes.includes('las-long-homme-de-main') && !p.armes.includes('las-long'), 'armes -> variante dédiée');
  assert.ok(p.armesProfil.some(x => x.id === 'las-long-homme-de-main' && x.degatsBase === 6), 'armesProfil branché');
});

test('Scholar p. 103 : « Mêlée (Une main) » 40 renseignée (ligne attaques), seuilCompetence = 40 et non CC 25', () => {
  const p = parIdB.get('scholar');
  assert.equal(p.competences['Mêlée (Une main)'], 40, 'compétence d’attaque p. 103 (Knife: Melee (One-handed) 40, ATTACKS)');
  const n = normaliserProfil(p);
  assert.equal(seuilCompetence(n, 'Mêlée (Une main)', 'CC'), 40, 'seuil d’attaque = 40');
  assert.equal(seuilCompetence(n, 'Mêlée', 'CC'), 25, 'sans la spécialisation, retombe sur CC 25 (seule CC est dans Skills)');
  assert.match(p.notes, /ligne attaques/, 'provenance notée visiblement dans notes');
});

// ---------------------------------------------------------------------------
// Pureté des modules et paraphrases
// ---------------------------------------------------------------------------

test('modules purs : 0 import, pas d’export default, gel profond récursif des deux fichiers de données', () => {
  for (const rel of ['imperium/donnees/vehicules-macharian.js', 'imperium/donnees/bestiaire-macharian.js']) {
    const src = readFileSync(join(racine, rel), 'utf8');
    assert.ok(!/^\s*import\s/m.test(src), `aucun import autorisé dans ${rel}`);
    assert.ok(!/^\s*export\s+default/m.test(src), `exportations nommées uniquement dans ${rel}`);
  }
  assert.ok(Object.isFrozen(VEHICULES_MACHARIAN), 'VEHICULES_MACHARIAN gelé');
  assert.ok(Object.isFrozen(BESTIAIRE_MACHARIAN), 'BESTIAIRE_MACHARIAN gelé');
  assert.ok(Object.isFrozen(ARMES_BESTIAIRE_MACHARIAN), 'ARMES_BESTIAIRE_MACHARIAN gelé');
  const verifierGele = (o, chemin) => {
    if (o === null || typeof o !== 'object') return;
    assert.ok(Object.isFrozen(o), `objet non gelé : ${chemin}`);
    for (const [cle, v] of Object.entries(o)) verifierGele(v, `${chemin}.${cle}`);
  };
  verifierGele(VEHICULES_MACHARIAN, 'VEHICULES_MACHARIAN');
  verifierGele(BESTIAIRE_MACHARIAN, 'BESTIAIRE_MACHARIAN');
  verifierGele(ARMES_BESTIAIRE_MACHARIAN, 'ARMES_BESTIAIRE_MACHARIAN');
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des blocs
  // de véhicules et de statblocks ; « test », « psyker », « Warp » et « DR » sont aussi des
  // mots employés par le dépôt, exclus de la liste).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\brange\b/i, /\bdamage\b/i, /\bcrew\b/i, /\bpassenger/i, /\bvehicle\b/i, /\bweapon\b/i, /\btarget\b/i, /\battack\b/i, /\barmour\b/i, /\bspeed\b/i, /\bsize\b/i, /\bwounds\b/i, /\binitiative\b/i, /\bresolve\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  const entrees = [];
  for (const v of VEHICULES_MACHARIAN) {
    entrees.push({ id: v.id, champs: [v.nom, v.resume, v.noteCoquille ?? ''] });
    for (const a of v.armes) entrees.push({ id: `${v.id}/${a.id}`, champs: [a.nom, a.resume] });
  }
  for (const p of BESTIAIRE_MACHARIAN) {
    entrees.push({ id: p.id, champs: [p.nom, p.traitsTexte, p.notes] });
  }
  for (const a of Object.values(ARMES_BESTIAIRE_MACHARIAN)) {
    entrees.push({ id: `arme/${a.id}`, champs: [a.nom, a.resume] });
  }
  for (const e of entrees) {
    for (const champ of e.champs) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(champ), `${e.id} : reprise probable du texte anglais (${motif}) dans : ${champ}`);
      }
    }
  }
  for (const v of VEHICULES_MACHARIAN) assert.ok(v.resume.length >= 20, `${v.id} : resume trop court`);
});

test('vocabulaire du dépôt : aucun « SL », « Contact » ou « rafales (X) » dans les deux modules de données', () => {
  for (const rel of ['imperium/donnees/vehicules-macharian.js', 'imperium/donnees/bestiaire-macharian.js']) {
    const src = readFileSync(join(racine, rel), 'utf8');
    assert.ok(!/\bSL\b/.test(src), `${rel} : « SL » à remplacer par « DR »`);
    assert.ok(!/\bContact\b/.test(src), `${rel} : « Contact » à remplacer par « Rapprochée »`);
    assert.ok(!/rafales\s*\(/i.test(src), `${rel} : « rafales (X) » à remplacer par « Tir rapide (X) » (distinct de Rafale/Burst)`);
  }
});
