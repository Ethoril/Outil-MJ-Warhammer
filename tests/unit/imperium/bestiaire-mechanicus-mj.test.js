// Imperium Maledictum : bestiaire du Guide Mechanicus MJ (lot I26) — 14 statblocks des pages
// 181, 183, 190 (Menaces du Secteur) et 200-205 (Annexe PNJ). Rien n'est inventé : chaque valeur
// de contrôle ci-dessous a été relevée à la main sur la page citée de mechanicus-mj.raw.txt
// (page PDF = page imprimée ; les statblocks sont lus dans le .raw.txt, un champ par ligne).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BESTIAIRE_MECHANICUS_MJ, ARMES_BESTIAIRE_MECHANICUS_MJ } from '../../../imperium/donnees/bestiaire-mechanicus-mj.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees, seuilCompetence } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, critiquesMax, initiativeDe } from '../../../imperium/regles.js';
import { seuilWarpDe } from '../../../imperium/psychique.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { ARMES_MECHANICUS } from '../../../imperium/donnees/armes-mechanicus.js';
import { ARMES_BESTIAIRE_CORE_1 } from '../../../imperium/donnees/bestiaire-core-1.js';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque statblock : page, nom anglais imprimé, rôle
 * (Troop/Elite/Leader -> troupe/elite/chef), taille (Medium), vitesse (Normal/Fast), les 9
 * caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures, blessures critiques,
 * initiative, résolution, compétences imprimées, armes (ids) et attaques imprimées (dégâts
 * imprimés, bonus de F inclus pour la mêlée, p. 316).
 */
const LIVRE = [
  {
    id: 'tech-spawn', page: 181, nomEn: 'Tech-Spawn', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 50, F: 70, E: 70, Ag: 40, Int: 20, Per: 20, FM: 40, Soc: 20 },
    armure: 1, armureImprimee: '1 + 1d5', blessures: 25, critiques: 1, initiative: 6, resolution: 3,
    competences: { 'Athlétisme (Force)': 80, 'Vigilance (Psyniscience)': 40, 'Intuition (Alentours)': 25, 'Présence (Intimidation)': 60, 'Tech (Sécurité)': 40 },
    armes: ['ballistiques-tech-spawn', 'griffes-tech-spawn', 'tronconneuses-infernales', 'flammes-de-forge'],
    attaques: [
      { id: 'ballistiques-tech-spawn', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 6, portee: 'longue' },
      { id: 'griffes-tech-spawn', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 7, portee: 'immediate' },
      { id: 'tronconneuses-infernales', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 10, portee: 'immediate' },
      { id: 'flammes-de-forge', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' }
    ]
  },
  {
    id: 'salvager-hearthkyn', page: 183, nomEn: 'Hearthkyn Salvager', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 40, E: 60, Ag: 40, Int: 50, Per: 30, FM: 40, Soc: 40 },
    armure: 4, blessures: 20, critiques: 1, initiative: 7, resolution: 3,
    competences: { Dextérité: 50, Endurance: 65, 'Logique (Évaluation)': 60, Navigation: 60, Mêlée: 50, Tir: 50, 'Rapport (Tromperie)': 50, Tech: 60 },
    armes: ['bolter-autoch', 'pistolet-ion', 'hache-plasma', 'couteau-plasma'],
    attaques: [
      { id: 'bolter-autoch', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 8, portee: 'longue' },
      { id: 'pistolet-ion', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 7, portee: 'moyenne' },
      { id: 'hache-plasma', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 7, portee: 'immediate' },
      { id: 'couteau-plasma', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'vasarii-mercenary', page: 190, nomEn: 'Vasarii Mercenary', role: 'chef', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 60, CT: 50, F: 50, E: 50, Ag: 60, Int: 60, Per: 50, FM: 60, Soc: 40 },
    armure: 4, blessures: 21, critiques: 5, initiative: 11, resolution: 3,
    competences: { Athlétisme: 55, Discipline: 70, Endurance: 60, Erudition: 65, Médecine: 70, 'Médecine (Interdit, Abhumain)': 80, Mêlée: 70, 'Mêlée (Mains nues)': 75, 'Mêlée (Une main)': 80, Tir: 60, 'Rapport (Tromperie)': 50, 'Réflexes (Esquive)': 70, Discrétion: 65, Tech: 65, 'Tech (Augmétiques)': 70, 'Tech (Ingénierie)': 70 },
    armes: ['fusil-a-pompe-infernal', 'lame-chantante', 'globule-acide-biologique', 'lash-prehensile', 'griffes-retractables'],
    attaques: [
      { id: 'fusil-a-pompe-infernal', competence: 'Tir (Arme longue)', valeur: 60, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'lame-chantante', competence: 'Mêlée (Une main)', valeur: 80, degatsImprimes: 9, portee: 'immediate' },
      { id: 'globule-acide-biologique', competence: 'Mêlée (Mains nues)', valeur: 75, degatsImprimes: 5, portee: 'immediate' },
      { id: 'lash-prehensile', competence: 'Mêlée (Une main)', valeur: 80, degatsImprimes: 5, portee: 'immediate' },
      { id: 'griffes-retractables', competence: 'Mêlée (Mains nues)', valeur: 75, degatsImprimes: 5, portee: 'immediate' }
    ]
  },
  {
    id: 'heretek', page: 200, nomEn: 'Heretek', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 40, Int: 60, Per: 50, FM: 40, Soc: 20 },
    armure: 2, blessures: 18, critiques: 1, initiative: 9, resolution: 2,
    competences: { Endurance: 60, Logique: 70, Erudition: 70, Médecine: 70, Pilotage: 45, Tech: 70, 'Tech (Augmétiques)': 80, 'Tech (Ingénierie)': 80 },
    armes: ['arme-esoterique-distance', 'arme-esoterique-melee'],
    attaques: [
      { id: 'arme-esoterique-distance', competence: 'Tir (Arme longue)', valeur: 40, degatsImprimes: 9, portee: 'longue' },
      { id: 'arme-esoterique-melee', competence: 'Mêlée (Deux mains)', valeur: 40, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'imperial-navigator', page: 201, nomEn: 'Imperial Navigator', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 55, Int: 55, Per: 60, FM: 60, Soc: 30 },
    armure: 1, armureImprimee: '1+1d10', blessures: 15, critiques: 1, initiative: 11, resolution: 2,
    competences: { 'Vigilance (Psyniscience)': 70, Discipline: 70, 'Discipline (Psychique)': 80, 'Navigation (Warp)': 75, 'Maîtrise psychique': 70, 'Maîtrise psychique (Divination)': 75 },
    armes: ['pistolet-laser', 'baton-de-force'],
    attaques: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'baton-de-force', competence: 'Mêlée (Deux mains)', valeur: 30, degatsImprimes: 4, portee: 'immediate' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 70, degatsImprimes: 8, portee: 'moyenne' }
    ],
    seuilWarp: 12
  },
  {
    id: 'tech-adept', page: 201, nomEn: 'Tech-Adept', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 35, Ag: 30, Int: 45, Per: 30, FM: 30, Soc: 20 },
    armure: 1, blessures: 12, critiques: 0, initiative: 6, resolution: 1,
    competences: { Logique: 50, Médecine: 50, Pilotage: 35, Tech: 55 },
    armes: ['pistolet-laser', 'mechadendrite-d-utilite'],
    attaques: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'mechadendrite-d-utilite', competence: 'Mêlée (Une main)', valeur: 30, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'electro-priest', page: 202, nomEn: 'Electro-Priest', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 20, F: 40, E: 40, Ag: 50, Int: 40, Per: 50, FM: 50, Soc: 50 },
    armure: 1, blessures: 17, critiques: 1, initiative: 10, resolution: 2,
    competences: { Athlétisme: 50, Discipline: 60, Endurance: 50, Erudition: 50, Présence: 55, 'Réflexes (Acrobatie)': 60, 'Réflexes (Esquive)': 60, Tech: 50 },
    armes: ['gantelets-electrostatiques', 'baton-sangsue-electrique'],
    attaques: [
      { id: 'gantelets-electrostatiques', competence: 'Mêlée (Mains nues)', valeur: 40, degatsImprimes: 10, portee: 'immediate' },
      { id: 'baton-sangsue-electrique', competence: 'Mêlée (Deux mains)', valeur: 40, degatsImprimes: 8, portee: 'immediate' }
    ]
  },
  {
    id: 'enginseer', page: 202, nomEn: 'Enginseer', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 40, F: 45, E: 50, Ag: 45, Int: 60, Per: 40, FM: 40, Soc: 25 },
    armure: 2, blessures: 18, critiques: 1, initiative: 8, resolution: 2,
    competences: { Logique: 70, 'Logique (Enquête)': 75, Erudition: 70, Pilotage: 55, Tech: 70, 'Tech (Ingénierie)': 80, 'Tech (Sécurité)': 80 },
    armes: ['pistolet-eradication', 'hache-omnissienne-deux-mains'],
    attaques: [
      { id: 'pistolet-eradication', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 8, portee: 'courte' },
      { id: 'hache-omnissienne-deux-mains', competence: 'Mêlée (Deux mains)', valeur: 35, degatsImprimes: 10, portee: 'immediate' }
    ]
  },
  {
    id: 'lexmechanic', page: 203, nomEn: 'Lexmechanic', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 35, F: 30, E: 40, Ag: 55, Int: 60, Per: 60, FM: 50, Soc: 20 },
    armure: 2, blessures: 16, critiques: 1, initiative: 11, resolution: 2,
    competences: { Vigilance: 70, Linguistique: 75, Logique: 70, Erudition: 75, Médecine: 70, Tech: 75 },
    armes: ['carabine-stub', 'mains-nues'],
    attaques: [
      { id: 'carabine-stub', competence: 'Tir (Pistolet)', valeur: 35, degatsImprimes: 7, portee: 'courte' },
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 30, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'transmechanic', page: 203, nomEn: 'Transmechanic', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 40, F: 35, E: 45, Ag: 40, Int: 60, Per: 35, FM: 40, Soc: 50 },
    armure: 2, blessures: 15, critiques: 1, initiative: 7, resolution: 2,
    competences: { Vigilance: 50, Linguistique: 70, Logique: 70, Erudition: 70, Navigation: 70, Tech: 70, 'Tech (Sécurité)': 80 },
    armes: ['pistolet-a-arc', 'couteau'],
    attaques: [
      { id: 'pistolet-a-arc', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 10, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 35, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'artisan', page: 204, nomEn: 'Artisan', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 50, E: 50, Ag: 40, Int: 70, Per: 70, FM: 60, Soc: 60 },
    armure: 1, blessures: 21, critiques: 5, initiative: 11, resolution: 3,
    competences: { Vigilance: 80, Dextérité: 60, Discipline: 80, 'Erudition (Culte Mechanicus)': 80, 'Logique (Évaluation)': 75, 'Tech (Augmétiques)': 90, 'Tech (Automates)': 90, 'Tech (Ingénierie)': 90 },
    armes: ['pistolet-eradication', 'mains-nues'],
    attaques: [
      { id: 'pistolet-eradication', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 8, portee: 'courte' },
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 40, degatsImprimes: 5, portee: 'immediate' }
    ]
  },
  {
    id: 'genetor', page: 204, nomEn: 'Genetor', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 50, Int: 70, Per: 70, FM: 60, Soc: 50 },
    armure: 2, blessures: 18, critiques: 4, initiative: 12, resolution: 3,
    competences: { Vigilance: 80, Dextérité: 65, Endurance: 60, Logique: 80, Médecine: 90, 'Présence (Interrogatoire)': 70, 'Tech (Augmétiques)': 90, 'Tech (Biologis)': 90 },
    armes: ['pistolet-a-aiguilles', 'mains-nues'],
    attaques: [
      { id: 'pistolet-a-aiguilles', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 1, portee: 'moyenne' },
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'logis', page: 205, nomEn: 'Logis', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 50, F: 30, E: 40, Ag: 50, Int: 70, Per: 70, FM: 60, Soc: 60 },
    armure: 1, blessures: 17, critiques: 4, initiative: 12, resolution: 3,
    competences: { Vigilance: 80, Discipline: 75, 'Linguistique (Cant Mechanicus)': 80, 'Linguistique (Chiffre)': 80, 'Linguistique (Haut Gothique)': 80, Logique: 80, Erudition: 80, 'Erudition (Culte Mechanicus)': 90, 'Erudition (Secteur)': 90, Navigation: 80, Tech: 80, 'Tech (Sécurité)': 90 },
    armes: ['pistolet-gamma', 'mains-nues'],
    attaques: [
      { id: 'pistolet-gamma', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 9, portee: 'courte' },
      { id: 'mains-nues', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'magos', page: 205, nomEn: 'Magos', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 60, CT: 60, F: 50, E: 50, Ag: 40, Int: 70, Per: 50, FM: 50, Soc: 50 },
    armure: 2, blessures: 20, critiques: 5, initiative: 9, resolution: 3,
    competences: { 'Athlétisme (Force)': 70, Discipline: 60, Endurance: 65, Logique: 80, Mêlée: 70, Pilotage: 50, 'Présence (Commandement)': 70, Tech: 80, 'Tech (Ingénierie)': 90, 'Tech (Sécurité)': 90 },
    armes: ['pistolet-plasma', 'hache-omnissienne-deux-mains'],
    attaques: [
      { id: 'pistolet-plasma', competence: 'Tir (Pistolet)', valeur: 60, degatsImprimes: 10, portee: 'moyenne' },
      { id: 'hache-omnissienne-deux-mains', competence: 'Mêlée (Deux mains)', valeur: 70, degatsImprimes: 11, portee: 'immediate' }
    ]
  }
];

const ROLES = { troupe: 'troupe', elite: 'elite', chef: 'chef' };
const parId = new Map(BESTIAIRE_MECHANICUS_MJ.map(p => [p.id, p]));
const CATALOGUES_EXISTANTS = { ...ARMES_CORE, ...ARMES_MECHANICUS, ...ARMES_BESTIAIRE_CORE_1 };

test('exhaustivité p. 181, 183, 190, 200-205 : les 14 statblocks relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(BESTIAIRE_MECHANICUS_MJ.length, 14, '14 statblocks');
  assert.deepEqual(BESTIAIRE_MECHANICUS_MJ.map(p => p.id), LIVRE.map(p => p.id));
  const pages = BESTIAIRE_MECHANICUS_MJ.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [181, 183, 190, 200, 201, 202, 203, 204, 205]);
});

test('unicité des id et des noms anglais, slugs sans accents', () => {
  const ids = BESTIAIRE_MECHANICUS_MJ.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = BESTIAIRE_MECHANICUS_MJ.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  const idsArmes = Object.keys(ARMES_BESTIAIRE_MECHANICUS_MJ);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'id d’arme en double');
  for (const id of idsArmes) assert.match(id, /^[a-z0-9-]+$/, `slug d’arme sans accents attendu : ${id}`);
});

test('schéma de chaque profil : dossier PNJ ennemi, source dans la tranche, validation verte', () => {
  for (const p of BESTIAIRE_MECHANICUS_MJ) {
    assert.match(p.dossier, /^Mechanicus MJ \/ .+$/, `${p.id} : dossier`);
    assert.equal(p.kind, 'PNJ', `${p.id} : kind`);
    assert.equal(p.camp, 'ennemi', `${p.id} : camp`);
    assert.match(p.source, /^Mechanicus MJ p\. (181|183|190|20[0-5])$/, `${p.id} : source dans p. 181, 183, 190, 200-205`);
    assert.equal(typeof p.nom, 'string', `${p.id} : nom`);
    assert.ok(p.nom.length > 0 && !/[A-Z]{3,}/.test(p.nom), `${p.id} : nom attendu`);
    assert.equal(typeof p.traitsTexte, 'string', `${p.id} : traitsTexte`);
    assert.equal(typeof p.notes, 'string', `${p.id} : notes`);
    // Le cœur du lot : chaque profil doit passer validerProfil(normaliserProfil(p)) sans erreur.
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a))', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_MECHANICUS_MJ)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
    assert.match(a.source, /^Mechanicus MJ p\. (181|183|190|200)$/, `arme propre à une page de statblock : ${a.id}`);
  }
  const idsProfil = BESTIAIRE_MECHANICUS_MJ.flatMap(p => p.armes);
  for (const id of idsProfil) {
    assert.ok(ARMES_BESTIAIRE_MECHANICUS_MJ[id] || CATALOGUES_EXISTANTS[id], `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire sont bien absentes des armureries existantes.
  for (const id of Object.keys(ARMES_BESTIAIRE_MECHANICUS_MJ)) {
    assert.ok(!CATALOGUES_EXISTANTS[id], `arme ${id} déjà présente dans une armurerie existante`);
  }
});

test('chaque profil correspond au relevé page par page du livre', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    assert.ok(p, `profil absent du catalogue : ${l.id} (${l.nomEn}, p. ${l.page})`);
    assert.equal(p.nomEn, l.nomEn, `${l.id} : nomEn`);
    assert.equal(p.role, ROLES[l.role], `${l.id} : role`);
    assert.equal(p.taille, l.taille, `${l.id} : taille`);
    assert.equal(p.vitesse, l.vitesse, `${l.id} : vitesse`);
    assert.deepEqual(p.carac, l.carac, `${l.id} : carac`);
    assert.deepEqual(p.competences, l.competences, `${l.id} : competences`);
    assert.equal(p.armure, l.armure, `${l.id} : armure`);
    assert.equal(p.resolution ?? null, l.resolution, `${l.id} : resolution`);
    assert.deepEqual(p.armes, l.armes, `${l.id} : armes`);
    assert.equal(p.source, `Mechanicus MJ p. ${l.page}`, `${l.id} : source`);
  }
});

test('valeurs dérivées cohérentes avec les valeurs imprimées (formule p. 88)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    const n = normaliserProfil(p);
    const vd = valeursDerivees(n);
    assert.equal(vd.blessuresMax, l.blessures, `${l.id} : blessures max dérivées = imprimées`);
    assert.equal(vd.critiquesMax, l.critiques, `${l.id} : critiques max dérivées = imprimées`);
    assert.equal(vd.initiative, l.initiative, `${l.id} : initiative dérivée = imprimée`);
    // Aucun champ ...Fixe : les 14 statblocks suivent la formule p. 88.
    const formuleBlessures = blessuresMax(l.carac);
    const formuleCritiques = critiquesMax(l.carac, l.role);
    const formuleInitiative = initiativeDe(l.carac);
    assert.equal(p.blessuresMaxFixe !== undefined, formuleBlessures !== l.blessures, `${l.id} : blessuresMaxFixe seulement si écart à la formule`);
    assert.equal(p.critiquesMaxFixe !== undefined, formuleCritiques !== l.critiques, `${l.id} : critiquesMaxFixe seulement si écart à la formule`);
    assert.equal(p.initiativeFixe !== undefined, formuleInitiative !== l.initiative, `${l.id} : initiativeFixe seulement si écart à la formule`);
  }
});

test('armures aléatoires imprimées notées (Tech-Spawn p. 181 « 1 + 1d5 », Navigator p. 201 « 1+1d10 »)', () => {
  const ts = parId.get('tech-spawn');
  assert.equal(ts.armure, 1, 'valeur numérique valide retenue pour « 1 + 1d5 »');
  assert.match(ts.notes, /1 \+ 1d5/, 'Tech-Spawn : armure aléatoire notée');
  assert.match(ts.notes, /1d5/, 'Tech-Spawn : le 1d5 lancé à chaque attaque subie est noté');
  const nav = parId.get('imperial-navigator');
  assert.equal(nav.armure, 1, 'valeur numérique valide retenue pour « 1+1d10 »');
  assert.match(nav.notes, /1\+1d10/, 'Navigator : armure aléatoire notée');
});

test('attaques imprimées de chaque statblock (compétence, dégâts, portée)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    assert.ok(Array.isArray(p.armesProfil), `${l.id} : armesProfil`);
    assert.equal(p.armesProfil.length, l.attaques.length, `${l.id} : nombre d’attaques`);
    for (const at of l.attaques) {
      const a = p.armesProfil.find(x => x.id === at.id);
      assert.ok(a, `${l.id} : attaque ${at.id} absente de armesProfil`);
      assert.equal(a.competence, at.competence, `${l.id}/${at.id} : compétence d’attaque`);
      assert.equal(a.valeur, at.valeur, `${l.id}/${at.id} : valeur de compétence imprimée`);
      assert.equal(a.portee, at.portee, `${l.id}/${at.id} : portée`);
      // p. 316 : les dégâts de mêlée imprimés incluent le bonus de F.
      const degats = a.ajouteBF ? a.degatsBase + bonusCarac(l.carac.F) : a.degatsBase;
      assert.equal(degats, at.degatsImprimes, `${l.id}/${at.id} : dégâts imprimés (base + BF si mêlée)`);
    }
  }
});

test('psyker : Navigator impérial assermenté, Seuil Warp 12 imprimé et pouvoirs des catalogues', () => {
  const idsPouvoirs = new Set([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2].map(p => p.id));
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    if (l.seuilWarp === undefined) {
      assert.ok(p.psyker === undefined || p.psyker === null, `${l.id} : pas de champ psyker attendu`);
      continue;
    }
    assert.ok(p.psyker, `${l.id} : psyker attendu`);
    assert.equal(p.psyker.assermente, true, `${l.id} : psyker assermenté (Seuil Warp doublé, p. ${l.page})`);
    // RV3 : Seuil Warp = double du bonus de FM pour un psyker assermenté (talent Psyker assermenté), p. 115 du Livre de base, rappel p. 163 ; + seuilWarpBonus
    assert.equal(seuilWarpDe(p), l.seuilWarp, `${l.id} : Seuil Warp`);
    assert.equal(l.seuilWarp, 2 * bonusCarac(l.carac.FM), `${l.id} : Seuil Warp = double du bonus de FM`);
    assert.ok(p.psyker.pouvoirs.length > 0, `${l.id} : pouvoirs`);
    for (const id of p.psyker.pouvoirs) assert.ok(idsPouvoirs.has(id), `${l.id} : pouvoir inconnu des catalogues : ${id}`);
  }
  // Navigator p. 201 : pouvoirs mineurs Vision des âmes et Châtiment ; Divination Radiesthésie,
  // Prémonition, Regard de voyance ; Télépathie Balise, Voile de nuit, Visions terrifiantes.
  assert.deepEqual(parId.get('imperial-navigator').psyker.pouvoirs,
    ['vision-des-ames', 'chatiment', 'radiesthesie', 'premonition', 'regard-de-voyance', 'beacon', 'nightshroud', 'terrifying-visions']);
});

test('module pur : 0 import externe et données gelées', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/bestiaire-mechanicus-mj.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'exportations nommées uniquement');
  assert.ok(Object.isFrozen(BESTIAIRE_MECHANICUS_MJ), 'BESTIAIRE_MECHANICUS_MJ doit être gelé');
  assert.ok(Object.isFrozen(ARMES_BESTIAIRE_MECHANICUS_MJ), 'ARMES_BESTIAIRE_MECHANICUS_MJ doit être gelé');
  for (const a of Object.values(ARMES_BESTIAIRE_MECHANICUS_MJ)) assert.ok(Object.isFrozen(a), `arme gelée : ${a.id}`);
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des statblocks ;
  // « test », « psyker » et « Warp » sont aussi des mots français employés par le dépôt, exclus).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\binitiative\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  for (const p of BESTIAIRE_MECHANICUS_MJ) {
    for (const champ of ['traitsTexte', 'notes']) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(p[champ] ?? ''), `${p.id}.${champ} : reprise probable du texte anglais (${motif})`);
      }
    }
  }
  for (const a of Object.values(ARMES_BESTIAIRE_MECHANICUS_MJ)) {
    for (const motif of extraitsInterdits) {
      assert.ok(!motif.test(a.resume ?? ''), `arme ${a.id}.resume : reprise probable du texte anglais (${motif})`);
    }
  }
});

test('gel profond récursif : chaque objet/tableau des données est gelé', () => {
  const verifierGele = (o, chemin) => {
    if (o === null || typeof o !== 'object') return;
    assert.ok(Object.isFrozen(o), `objet non gelé : ${chemin}`);
    for (const [cle, v] of Object.entries(o)) verifierGele(v, `${chemin}.${cle}`);
  };
  verifierGele(BESTIAIRE_MECHANICUS_MJ, 'BESTIAIRE_MECHANICUS_MJ');
  verifierGele(ARMES_BESTIAIRE_MECHANICUS_MJ, 'ARMES_BESTIAIRE_MECHANICUS_MJ');
  for (const p of BESTIAIRE_MECHANICUS_MJ) {
    assert.ok(Object.isFrozen(p.carac) && Object.isFrozen(p.competences) && Object.isFrozen(p.armes) && Object.isFrozen(p.armesProfil), `${p.id} : sous-structures gelées`);
    for (const a of p.armesProfil) assert.ok(Object.isFrozen(a), `${p.id} : attaque gelée`);
    if (p.psyker) {
      assert.ok(Object.isFrozen(p.psyker) && Object.isFrozen(p.psyker.pouvoirs), `${p.id} : psyker gelé`);
    }
    if (p.champForce) {
      assert.ok(Object.isFrozen(p.champForce), `${p.id} : champForce gelé`);
    }
  }
});

test('champ réfracteur du Navigator impérial renseigné (Possessions p. 201, champ p. 142)', () => {
  const nav = parId.get('imperial-navigator');
  assert.equal(nav.armure, 1, 'armure de base 1 conservée');
  assert.deepEqual(nav.champForce, { id: 'champ-refracteur', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false });
  assert.ok(Object.isFrozen(nav.champForce), 'champForce gelé dans les données');
  const n = normaliserProfil(nav);
  assert.deepEqual(n.champForce, { id: 'champ-refracteur', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false }, 'champForce conservé après normaliserProfil (plus de champForce: null)');
  assert.match(nav.notes, /champ réfracteur/, 'note en français de table (recette RV1 : plus de nom de champ entre accents graves)');
  // Aucun autre profil du bestiaire n’a de champ de force en Possessions (p. 181, 183, 190, 200-205).
  for (const p of BESTIAIRE_MECHANICUS_MJ) {
    if (p.id === 'imperial-navigator') continue;
    assert.equal(normaliserProfil(p).champForce, null, `${p.id} : pas de champ de force attendu`);
  }
});

test('Linguistique (Haut Gothique) : spécialisation distincte (p. 95), Logis p. 205 et salvager p. 183', () => {
  const logis = parId.get('logis');
  assert.equal(logis.competences['Linguistique (Haut Gothique)'], 80, 'Logis p. 205 : Linguistics (High Gothic) 80');
  assert.equal(logis.competences['Linguistique (Gothique)'], undefined, 'la spécialisation imprimée est Haut Gothique, pas Gothique');
  // Sans la bonne clé, seuilCompetence retombe sur la caractéristique Int (70) : 80 attendu ici.
  assert.equal(seuilCompetence(normaliserProfil(logis), 'Linguistique (Haut Gothique)', 'Int'), 80);
  assert.match(parId.get('salvager-hearthkyn').traitsTexte, /Linguistique \(Haut Gothique\) 60/, 'liste des compétences supplémentaires du salvager, p. 183');
});

test('destinMax : Fidèle de l’Omnissiah accorde 1 point de Destin au Transmécanicien (p. 203)', () => {
  const tm = parId.get('transmechanic');
  assert.equal(tm.destinMax, 1, 'donnée brute');
  assert.equal(normaliserProfil(tm).destinMax, 1, 'point de Destin conservé après normaliserProfil');
  for (const p of BESTIAIRE_MECHANICUS_MJ) {
    if (p.id === 'transmechanic') continue;
    assert.equal(normaliserProfil(p).destinMax, null, `${p.id} : aucun point de Destin imprimé`);
  }
});

test('coquille notée du Transmécanicien : pistolet à arc imprimé Tir (Pistolet) 30 contre CT 40 (p. 203)', () => {
  const tm = parId.get('transmechanic');
  const at = tm.armesProfil.find(a => a.id === 'pistolet-a-arc');
  assert.equal(at.valeur, 30, 'valeur imprimée conservée dans armesProfil');
  assert.equal(tm.carac.CT, 40);
  assert.equal(seuilCompetence(normaliserProfil(tm), 'Tir (Pistolet)', 'CT'), 40, 'sans compétence Tir, le seuil retombe sur CT');
  assert.match(tm.notes, /Tir \(Pistolet\) 30/, 'coquille notée : valeur imprimée');
  assert.match(tm.notes, /CT vaut 40/, 'coquille notée : CT 40');
});

test('Heretek : Avantage limité aux tests de Tech interagissant avec la technologie visée (p. 200)', () => {
  const h = parId.get('heretek').traitsTexte;
  assert.match(h, /xéno-technicien \(Avantage aux tests de Tech interagissant avec la technologie xenos choisie/, 'xéno-technicien');
  assert.match(h, /forgeron du Warp \(Avantage aux tests de Tech interagissant avec la technologie corrompue par le Warp/, 'forgeron du Warp');
  assert.ok(!/Avantage contre la technologie/.test(h), 'plus d’extension de l’Avantage à tout test');
  assert.match(h, /Cœur bionique : en action, test Intermédiaire \(\+0\) d’Endurance \(Résistance\)/, 'Cœur bionique : Fortitude (Endurance), p. 200');
});

test('flammes de forge du Tech-Spawn : souffle démoniaque, seul Inflict (Ablaze) imprimé (p. 181)', () => {
  const f = ARMES_BESTIAIRE_MECHANICUS_MJ['flammes-de-forge'];
  assert.equal(f.specialisation, 'Tir (Lancer)', 'compétence imprimée Ranged (Thrown) conservée');
  assert.deepEqual(f.traits, [{ id: 'inflict', valeur: 'enflamme' }], 'pas de trait Lancer de grenade ajouté');
  assert.ok(!/p\. 136/.test(f.resume), 'plus de renvoi à la règle générale des armes de jet p. 136');
});

test('vocabulaire du dépôt : DR, états et noms français (remarques de la vérification)', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_MECHANICUS_MJ)) {
    assert.ok(!/\bSL\b/.test(a.resume), `arme ${a.id}.resume : SL → DR`);
    assert.ok(!/rafale \(\d/.test(a.resume), `arme ${a.id}.resume : rafale → Tir rapide`);
  }
  assert.ok(ARMES_BESTIAIRE_MECHANICUS_MJ['ballistiques-tech-spawn'].resume.includes('Tir rapide (3)'), 'Tir rapide (3), distinct de Rafale');
  assert.ok(ARMES_BESTIAIRE_MECHANICUS_MJ['bolter-autoch'].resume.includes('Tir rapide (2)'), 'Tir rapide (2), distinct de Rafale');
  assert.match(ARMES_BESTIAIRE_MECHANICUS_MJ['globule-acide-biologique'].resume, /Rapprochée/, 'contact → Rapprochée');
  assert.equal(ARMES_BESTIAIRE_MECHANICUS_MJ['lash-prehensile'].nom, 'Fouet préhensile', 'Lash → Fouet');
  for (const p of BESTIAIRE_MECHANICUS_MJ) {
    for (const champ of ['traitsTexte', 'notes']) {
      assert.ok(!/\bSL\b/.test(p[champ] ?? ''), `${p.id}.${champ} : SL → DR`);
    }
    for (const a of p.armesProfil) assert.ok(!/\bSL\b/.test(a.note ?? ''), `${p.id}/${a.id}.note : SL → DR`);
  }
  const ts = parId.get('tech-spawn');
  assert.match(ts.traitsTexte, /Démon mineur/, 'Démon inférieur → Démon mineur');
  assert.ok(!/Démon inférieur/.test(ts.traitsTexte + ts.notes), 'plus de Démon inférieur');
  assert.match(ts.traitsTexte, /1d10 ou au choix/, 'mutation : 1d10 ou au choix, p. 181');
  assert.match(ts.traitsTexte, /9-0 : quand blessé par une attaque, inflige Empoisonné à toutes les créatures à courte portée/, 'mutation 9-0, p. 181');
  assert.match(ts.traitsTexte, /exposition modérée, test Intermédiaire \(\+0\) d’Endurance contre 2 points, chaque DR réduit d’autant/, 'exposition modérée : chaque DR réduit d’autant, p. 181');
  const va = parId.get('vasarii-mercenary');
  assert.match(va.traitsTexte, /Hémorragique ou Exténué/, 'Fatigué → Exténué, p. 190');
  assert.match(parId.get('salvager-hearthkyn').notes, /acte de revendication/, 'writ → acte de revendication, p. 183');
  const h = parId.get('heretek').traitsTexte;
  assert.match(h, /Sens bioniques/, 'Sens bionics → Sens bioniques, p. 200');
  assert.ok(!/bionics|archeotech/.test(h), 'archeotech → archéotech, p. 200');
  assert.match(parId.get('lexmechanic').notes, /Carabine stub/, 'Carbine stub → Carabine stub, p. 203');
});

test('renvois de pages des augmétiques (p. 201, 202) et Maître artisan « armes équipées » (p. 204)', () => {
  const ta = parId.get('tech-adept');
  assert.ok(!/liste p\. 202/.test(ta.traitsTexte), 'liste des 5 augmétiques imprimée p. 201, pas p. 202');
  assert.match(ta.notes, /Liste des 5 augmétiques imprimée p\. 201/, 'renvoi corrigé dans notes');
  assert.match(ta.notes, /en utilisant ce bras/, 'bras augmétique : en utilisant ce bras, p. 201');
  assert.match(ta.notes, /en utilisant cette jambe/, 'jambe augmétique : en utilisant cette jambe, p. 201');
  assert.ok(!/et 204/.test(parId.get('enginseer').traitsTexte), 'Enginseer : liste des Tech-adeptes augmentés p. 202, pas p. 204');
  assert.match(parId.get('artisan').traitsTexte, /ses objets et armes équipés et ses augmétiques/, 'Maître artisan : objets et armes équipés, augmétiques, p. 204');
});
