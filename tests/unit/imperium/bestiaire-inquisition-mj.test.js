// Imperium Maledictum : bestiaire du Guide Inquisition MJ (lot Q8) — 20 statblocks des pages
// 137-157 (Menaces du Secteur) et 172-174 (Annexe 1 Bestiaire), l'encart Ion Pistol (p. 168)
// et la table Twisted Science (p. 147). Rien n'est inventé : chaque valeur de contrôle
// ci-dessous a été relevée à la main sur la page citée de inquisition-mj.raw.txt
// (page PDF = page imprimée ; les statblocks sont lus dans le .raw.txt, un champ par ligne).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BESTIAIRE_INQUISITION_MJ, ARMES_BESTIAIRE_INQUISITION_MJ, TABLE_TWISTED_SCIENCE } from '../../../imperium/donnees/bestiaire-inquisition-mj.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, critiquesMax, initiativeDe } from '../../../imperium/regles.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { ARMES_MECHANICUS } from '../../../imperium/donnees/armes-mechanicus.js';
import { ARMES_INQUISITION } from '../../../imperium/donnees/armes-inquisition.js';
import { ARMES_MACHARIAN } from '../../../imperium/donnees/armes-macharian.js';
import { ARMES_BESTIAIRE_CORE_1 } from '../../../imperium/donnees/bestiaire-core-1.js';
import { ARMES_BESTIAIRE_CORE_2 } from '../../../imperium/donnees/bestiaire-core-2.js';
import { ARMES_BESTIAIRE_CORE_3 } from '../../../imperium/donnees/bestiaire-core-3.js';
import { ARMES_BESTIAIRE_CORE_4 } from '../../../imperium/donnees/bestiaire-core-4.js';
import { ARMES_BESTIAIRE_MECHANICUS_MJ } from '../../../imperium/donnees/bestiaire-mechanicus-mj.js';
import { ARMES_BESTIAIRE_MACHARIAN } from '../../../imperium/donnees/bestiaire-macharian.js';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';
import { POUVOIRS_INQUISITION } from '../../../imperium/donnees/pouvoirs-inquisition.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const parId = new Map(BESTIAIRE_INQUISITION_MJ.map(p => [p.id, p]));
const ROLES = { troupe: 'troupe', elite: 'elite', chef: 'chef', Troop: 'troupe', Elite: 'elite', Leader: 'chef' };
const CATALOGUES_EXISTANTS = Object.assign({}, ARMES_CORE, ARMES_MECHANICUS, ARMES_INQUISITION, ARMES_MACHARIAN,
  ARMES_BESTIAIRE_CORE_1, ARMES_BESTIAIRE_CORE_2, ARMES_BESTIAIRE_CORE_3, ARMES_BESTIAIRE_CORE_4,
  ARMES_BESTIAIRE_MECHANICUS_MJ, ARMES_BESTIAIRE_MACHARIAN);

/**
 * Relevé du livre pour chaque statblock : page, nom anglais imprimé, rôle, taille, vitesse,
 * les 9 caractéristiques, armure, blessures, critiques, initiative, résolution, compétences
 * imprimées, armes (ids) et attaques imprimées (dégâts imprimés, bonus de F inclus pour la
 * mêlée, p. 316 ; attaque psychique = ajouteBF false).
 */
const LIVRE = [
  {
    id: 'poxwalker', page: 137, nomEn: 'Poxwalker', role: 'troupe', taille: 'moyenne', vitesse: 'lente',
    carac: { CC: 25, CT: 25, F: 35, E: 40, Ag: 25, Int: 25, Per: 20, FM: 20, Soc: 45 },
    armure: 0, blessures: 13, critiques: 0, initiative: 4, resolution: 2,
    competences: { Endurance: 50, Mêlée: 40 },
    armes: ['armes-improvisees-poxwalker'],
    attaques: [{ id: 'armes-improvisees-poxwalker', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 3, portee: 'immediate' }]
  },
  {
    id: 'gaazrek-weavemaster', page: 139, nomEn: 'Gaazrek Weavemaster', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 45, CT: 40, F: 30, E: 30, Ag: 35, Int: 75, Per: 30, FM: 70, Soc: 30 },
    armure: 2, armureVariable: '1d5+2', blessures: 16, critiques: 3, initiative: 6, resolution: 4,
    competences: { Vigilance: 50, Intuition: 40, Linguistique: 80, Erudition: 90, Mêlée: 50, 'Maîtrise psychique': 85, Tir: 50 },
    armes: ['flammes-coruscantes', 'griffes-demoniaques'],
    attaques: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 3, portee: 'immediate' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 85, degatsImprimes: 9, portee: 'moyenne', ajouteBF: false }
    ]
  },
  {
    id: 'mizrax-tallian', page: 141, nomEn: 'Mizrax Tallian', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 70, CT: 30, F: 80, E: 60, Ag: 50, Int: 50, Per: 50, FM: 50, Soc: 50 },
    armure: 2, blessures: 25, critiques: 6, initiative: 10, resolution: 3,
    competences: { Athlétisme: 80, Vigilance: 65, Dextérité: 65, Discipline: 60, Endurance: 75, Mêlée: 90, 'Présence (Intimidation)': 75, Réflexes: 65 },
    armes: ['hache-a-chaine'],
    attaques: [{ id: 'hache-a-chaine', competence: 'Mêlée (Une main)', valeur: 75, degatsImprimes: 11, portee: 'immediate' }]
  },
  {
    id: 'fideles-de-mizrax', page: 141, nomEn: "Mizrax's Faithful", role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 60, CT: 30, F: 60, E: 60, Ag: 40, Int: 30, Per: 30, FM: 50, Soc: 40 },
    armure: 0, blessures: 24, critiques: 1, initiative: 7, resolution: 3, blessuresMaxFixe: 24,
    competences: { Athlétisme: 75, Vigilance: 35, Dextérité: 45, Discipline: 55, Endurance: 70, Mêlée: 70, Présence: 55, Réflexes: 45 },
    armes: ['lame-gladiatoriale'],
    attaques: [{ id: 'lame-gladiatoriale', competence: 'Mêlée (Une main)', valeur: 70, degatsImprimes: 8, portee: 'immediate' }]
  },
  {
    id: 'naritor', page: 143, nomEn: "Nar'itor, Flesh Shaper", role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 40, F: 40, E: 50, Ag: 60, Int: 60, Per: 60, FM: 60, Soc: 60 },
    armure: 2, blessures: 20, critiques: 5, initiative: 12, resolution: 3,
    competences: { Athlétisme: 50, Vigilance: 70, Discipline: 70, Endurance: 60, Intuition: 70, Linguistique: 70, Mêlée: 60, 'Navigation (Surface)': 70, Présence: 70, Tir: 50, Rapport: 70, Discrétion: 70, Tech: 65 },
    armes: ['scattergun-kroot', 'lames-rituelles-doubles'],
    attaques: [
      { id: 'scattergun-kroot', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'lames-rituelles-doubles', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'le-murmureur', page: 145, nomEn: 'The Murmurer', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 10, CT: 10, F: 10, E: 10, Ag: 10, Int: 50, Per: 35, FM: 60, Soc: 40 },
    armure: 0, blessures: 9, critiques: 1, initiative: 4, resolution: 5,
    competences: { Vigilance: 45, 'Vigilance (Psyniscience)': 65, Erudition: 65, 'Erudition (Secteur Macharien)': 85, Présence: 70, 'Présence (Commandement)': 75, 'Maîtrise psychique': 75, 'Maîtrise psychique (Télépathie)': 95 },
    armes: [], attaques: []
  },
  {
    id: 'gantus-black', page: 147, nomEn: 'Gantus Black, Biophagus', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 40, Int: 70, Per: 60, FM: 70, Soc: 70 },
    armure: 2, blessures: 21, critiques: 5, initiative: 10, resolution: 4,
    competences: { Vigilance: 70, Dextérité: 55, 'Discipline (Sang-froid)': 80, 'Intuition (Humains)': 70, 'Logique (Enquête)': 80, 'Médecine (Interdit)': 80, 'Médecine (Humains)': 80, 'Présence (Commandement)': 80, 'Tir (Lancer)': 50, 'Rapport (Tromperie)': 80, 'Discrétion (Dissimulation)': 50, Tech: 80 },
    armes: ['pistolet-automatique', 'fioles-chimiques', 'aiguillon-injecteur'],
    attaques: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'fioles-chimiques', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 0, portee: 'moyenne' },
      { id: 'aiguillon-injecteur', competence: 'Mêlée (Deux mains)', valeur: 40, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'le-faucheur', page: 149, nomEn: 'The Reaper', role: 'chef', taille: 'moyenne', vitesse: 'lente',
    carac: { CC: 50, CT: 10, F: 60, E: 70, Ag: 10, Int: 20, Per: 20, FM: 40, Soc: 20 },
    armure: 3, armureVariable: '3+1d5', blessures: 24, critiques: 7, initiative: 3, resolution: 3,
    competences: { Endurance: 80, Médecine: 30, Mêlée: 60 },
    armes: ['fauchon-de-peste'],
    attaques: [{ id: 'fauchon-de-peste', competence: 'Mêlée (Deux mains)', valeur: 60, degatsImprimes: 8, portee: 'immediate' }]
  },
  {
    id: 'hernkyn-yaegir', page: 153, nomEn: 'Hernkyn Yaegir', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 40, E: 55, Ag: 35, Int: 50, Per: 30, FM: 40, Soc: 50 },
    armure: 3, blessures: 18, critiques: 1, initiative: 6, resolution: 3,
    competences: { Dextérité: 50, Endurance: 65, 'Logique (Évaluation)': 60, Mêlée: 50, Navigation: 60, Tir: 50, Tech: 60 },
    armes: ['revolver-bolt-igg', 'couteau-plasma-igg'],
    attaques: [
      { id: 'revolver-bolt-igg', competence: 'Tir (Pistolet)', valeur: 45, degatsImprimes: 9, portee: 'courte' },
      { id: 'couteau-plasma-igg', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'valastra', page: 155, nomEn: 'Valastra', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 10, F: 50, E: 60, Ag: 70, Int: 60, Per: 50, FM: 60, Soc: 70 },
    armure: 2, armureVariable: '1d5+2', blessures: 23, critiques: 6, initiative: 12, resolution: 3,
    competences: { Athlétisme: 70, Vigilance: 70, Dextérité: 80, Discipline: 70, 'Endurance (Douleur)': 80, 'Erudition (Interdit)': 70, 'Présence (Intimidation)': 75, 'Rapport (Charme)': 80, 'Rapport (Tromperie)': 80 },
    armes: ['grande-epee-igg', 'griffes-serrees'],
    attaques: [
      { id: 'grande-epee-igg', competence: 'Mêlée (Deux mains)', valeur: 50, degatsImprimes: 9, portee: 'immediate' },
      { id: 'griffes-serrees', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 9, portee: 'immediate' }
    ]
  },
  {
    id: 'mandrake', page: 157, nomEn: 'Mandrake', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 60, CT: 40, F: 50, E: 40, Ag: 50, Int: 30, Per: 30, FM: 50, Soc: 30 },
    armure: 1, blessures: 18, critiques: 1, initiative: 8, resolution: 3,
    competences: { Athlétisme: 60, Vigilance: 50, 'Mêlée (Une main)': 75, 'Présence (Intimidation)': 60, Discrétion: 70 },
    armes: ['lame-glimmersteel', 'baleblast-igg'],
    attaques: [
      { id: 'lame-glimmersteel', competence: 'Mêlée (Une main)', valeur: 75, degatsImprimes: 5, portee: 'immediate' },
      { id: 'baleblast-igg', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 4, portee: 'moyenne' }
    ]
  },
  {
    id: 'varon-vipersong', page: 157, nomEn: 'Varon Vipersong', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 35, Per: 35, FM: 40, Soc: 50 },
    armure: 5, blessures: 16, critiques: 1, initiative: 7, resolution: 5,
    competences: { Athlétisme: 50, 'Endurance (Douleur)': 50, Intuition: 40, 'Mêlée (Une main)': 75, 'Présence (Commandement)': 50, 'Présence (Interrogatoire)': 50, 'Tir (Pistolet)': 60, 'Rapport (Tromperie)': 60, Réflexes: 50 },
    armes: ['epees-sybarites', 'pistolet-blast-igg'],
    attaques: [
      { id: 'epees-sybarites', competence: 'Mêlée (Une main)', valeur: 75, degatsImprimes: 6, portee: 'immediate' },
      { id: 'pistolet-blast-igg', competence: 'Tir (Pistolet)', valeur: 60, degatsImprimes: 4, portee: 'moyenne' }
    ]
  },
  {
    id: 'acolyte-hybride', page: 172, nomEn: 'Acolyte Hybrid', role: 'elite', taille: 'moyenne', vitesse: 'normale', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 40, CT: 30, F: 50, E: 50, Ag: 60, Int: 30, Per: 40, FM: 60, Soc: 20 },
    armure: 2, blessures: 21, critiques: 1, initiative: 10, resolution: 3,
    competences: { 'Athlétisme (Escalade)': 65, Mêlée: 60, 'Mêlée (Mains nues)': 70, 'Présence (Intimidation)': 70, 'Tir (Pistolet)': 45, Discrétion: 60, 'Discrétion (Dissimulation)': 75 },
    armes: ['pistolet-automatique', 'couteau', 'griffes-rendantes'],
    attaques: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 5, portee: 'immediate' },
      { id: 'griffes-rendantes', competence: 'Mêlée (Mains nues)', valeur: 70, degatsImprimes: 5, portee: 'immediate' }
    ]
  },
  {
    id: 'hote-de-demon', page: 172, nomEn: 'Daemonhost', role: 'elite', taille: 'moyenne', vitesse: 'lente', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 30, CT: 30, F: 30, E: 60, Ag: 30, Int: 60, Per: 60, FM: 40, Soc: 50 },
    armure: 1, armureVariable: '1+1d5', blessures: 19, critiques: 5, initiative: 9, resolution: 3, critiquesMaxFixe: 5,
    competences: { 'Vigilance (Psyniscience)': 70, 'Discipline (Psychique)': 50, 'Endurance (Résistance)': 70, 'Linguistique (Interdit)': 70, 'Présence (Intimidation)': 55, 'Maîtrise psychique (Télékinésie)': 60 },
    armes: [],
    attaques: [
      { id: 'regard-impie', competence: 'Maîtrise psychique (Télékinésie)', valeur: 60, degatsImprimes: 3, portee: 'moyenne', ajouteBF: false },
      { id: 'prise-du-warp', competence: 'Maîtrise psychique (Télékinésie)', valeur: 60, degatsImprimes: 5, portee: 'immediate', ajouteBF: false }
    ]
  },
  {
    id: 'disque-de-tzeentch', page: 173, nomEn: 'Disc of Tzeentch', role: 'elite', taille: 'moyenne', vitesse: 'rapide', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 40, CT: 10, F: 30, E: 40, Ag: 30, Int: 40, Per: 30, FM: 40, Soc: 20 },
    armure: 1, armureVariable: '1d5+1', blessures: 15, critiques: 1, initiative: 6, resolution: 2,
    competences: { Vigilance: 40, 'Mêlée (Mains nues)': 50 },
    armes: ['morsure-lamproie'],
    attaques: [{ id: 'morsure-lamproie', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 3, portee: 'immediate' }]
  },
  {
    id: 'kroot-carnivore', page: 173, nomEn: 'Kroot Carnivore', role: 'troupe', taille: 'moyenne', vitesse: 'normale', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 30, CT: 30, F: 40, E: 30, Ag: 40, Int: 30, Per: 30, FM: 30, Soc: 30 },
    armure: 1, blessures: 13, critiques: 0, initiative: 7, resolution: 2,
    competences: { Athlétisme: 40, Vigilance: 35, Mêlée: 45, Tir: 35, Discrétion: 45 },
    armes: ['fusil-kroot-igg', 'fusil-kroot-lames-igg'],
    attaques: [
      { id: 'fusil-kroot-igg', competence: 'Tir (Arme longue)', valeur: 35, degatsImprimes: 7, portee: 'longue' },
      { id: 'fusil-kroot-lames-igg', competence: 'Mêlée (Deux mains)', valeur: 45, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'chien-kroot', page: 173, nomEn: 'Kroot Hound', role: 'troupe', taille: 'moyenne', vitesse: 'rapide', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 40, CT: 10, F: 30, E: 30, Ag: 50, Int: 30, Per: 40, FM: 30, Soc: 20 },
    armure: 1, blessures: 12, critiques: 0, initiative: 9, resolution: 2,
    competences: { Athlétisme: 35, Vigilance: 50, Mêlée: 45, Discrétion: 55 },
    armes: ['crocs-dechireurs'],
    attaques: [{ id: 'crocs-dechireurs', competence: 'Mêlée (Mains nues)', valeur: 45, degatsImprimes: 4, portee: 'immediate' }]
  },
  {
    id: 'garde-spectre', page: 174, nomEn: 'Wraithguard', role: 'elite', taille: 'grande', vitesse: 'lente', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 50, CT: 60, F: 60, E: 60, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 10 },
    armure: 5, blessures: 21, critiques: 1, initiative: 8, resolution: 3,
    competences: { Vigilance: 55, Discipline: 40, Endurance: 70, Intuition: 50, 'Réflexes (Équilibre)': 50, 'Tech (Aeldari)': 50 },
    armes: ['canon-spectre-igg', 'faux-d-igg', 'poing-ospectre-igg'],
    attaques: [
      { id: 'canon-spectre-igg', competence: 'Tir (Arme longue)', valeur: 60, degatsImprimes: 19, portee: 'longue' },
      { id: 'faux-d-igg', competence: 'Tir (Arme longue)', valeur: 60, degatsImprimes: 10, portee: 'longue' },
      { id: 'poing-ospectre-igg', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 5, portee: 'immediate', ajouteBF: false }
    ]
  },
  {
    id: 'garde-traitre', page: 174, nomEn: 'Traitor Guardsman', role: 'troupe', taille: 'moyenne', vitesse: 'normale', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 30, CT: 30, F: 40, E: 40, Ag: 30, Int: 25, Per: 30, FM: 25, Soc: 20 },
    armure: 4, blessures: 14, critiques: 0, initiative: 6, resolution: 2,
    competences: { 'Erudition (Interdit)': 30, Mêlée: 40, Tir: 40 },
    armes: ['fusil-laser', 'couteau'],
    attaques: [
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 40, degatsImprimes: 6, portee: 'longue' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'enforcer-traitre', page: 174, nomEn: 'Traitor Enforcer', role: 'chef', taille: 'moyenne', vitesse: 'normale', dossier: 'Inquisition MJ / Bestiaire',
    carac: { CC: 35, CT: 35, F: 40, E: 40, Ag: 30, Int: 25, Per: 40, FM: 30, Soc: 20 },
    armure: 4, blessures: 15, critiques: 4, initiative: 7, resolution: 3,
    competences: { Athlétisme: 50, Vigilance: 50, Endurance: 60, Mêlée: 50, Tir: 50, 'Tir (Arme longue)': 60, Réflexes: 40 },
    armes: ['fusil-laser', 'epee-energetique'],
    attaques: [
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 60, degatsImprimes: 6, portee: 'longue' },
      { id: 'epee-energetique', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 8, portee: 'immediate' }
    ]
  }
];
test('20 profils, chacun passe validerProfil(normaliserProfil(p)) === []', () => {
  assert.equal(BESTIAIRE_INQUISITION_MJ.length, 20, '20 statblocks attendus');
  for (const p of BESTIAIRE_INQUISITION_MJ) {
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `profil invalide : ${p.id}`);
    assert.equal(p.kind, 'PNJ');
    assert.equal(p.camp, 'ennemi');
  }
  assert.equal(parId.get('poxwalker').dossier, 'Inquisition MJ / Menaces du secteur');
  assert.equal(parId.get('enforcer-traitre').dossier, 'Inquisition MJ / Bestiaire');
  for (let i = 0; i < 12; i++) assert.equal(BESTIAIRE_INQUISITION_MJ[i].dossier, 'Inquisition MJ / Menaces du secteur', BESTIAIRE_INQUISITION_MJ[i].id);
  for (let i = 12; i < 20; i++) assert.equal(BESTIAIRE_INQUISITION_MJ[i].dossier, 'Inquisition MJ / Bestiaire', BESTIAIRE_INQUISITION_MJ[i].id);
});

test('unicité des id (profils et armes)', () => {
  const ids = BESTIAIRE_INQUISITION_MJ.map(p => p.id);
  assert.equal(new Set(ids).size, 20, 'ids de profils en double');
  const idsArmes = Object.keys(ARMES_BESTIAIRE_INQUISITION_MJ);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'ids d’armes en double');
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a))', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_INQUISITION_MJ)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
  }
  const idsProfil = BESTIAIRE_INQUISITION_MJ.flatMap(p => p.armes);
  for (const id of idsProfil) {
    assert.ok(ARMES_BESTIAIRE_INQUISITION_MJ[id] || CATALOGUES_EXISTANTS[id], `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire sont absentes des armureries existantes.
  for (const id of Object.keys(ARMES_BESTIAIRE_INQUISITION_MJ)) {
    assert.ok(!CATALOGUES_EXISTANTS[id], `arme ${id} déjà présente dans une armurerie existante`);
  }
});

test('chaque profil correspond au relevé page par page du livre', () => {
  assert.equal(LIVRE.length, 20);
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
    if (l.armureVariable !== undefined) assert.equal(p.armureVariable, l.armureVariable, `${l.id} : armureVariable`);
    assert.equal(p.resolution ?? null, l.resolution, `${l.id} : resolution`);
    assert.deepEqual(p.armes, l.armes, `${l.id} : armes`);
    assert.equal(p.source, `Inquisition MJ p. ${l.page}`, `${l.id} : source`);
  }
});

test('valeurs dérivées cohérentes avec les valeurs imprimées (formule p. 88)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    const vd = valeursDerivees(normaliserProfil(p));
    assert.equal(vd.blessuresMax, l.blessures, `${l.id} : blessures max dérivées = imprimées`);
    assert.equal(vd.critiquesMax, l.critiques, `${l.id} : critiques max dérivées = imprimées`);
    assert.equal(vd.initiative, l.initiative, `${l.id} : initiative dérivée = imprimée`);
    const fB = blessuresMax(l.carac), fC = critiquesMax(l.carac, l.role), fI = initiativeDe(l.carac);
    assert.equal(p.blessuresMaxFixe !== undefined, fB !== l.blessures, `${l.id} : blessuresMaxFixe seulement si écart`);
    assert.equal(p.critiquesMaxFixe !== undefined, fC !== l.critiques, `${l.id} : critiquesMaxFixe seulement si écart`);
    assert.equal(p.initiativeFixe !== undefined, fI !== l.initiative, `${l.id} : initiativeFixe seulement si écart`);
  }
  // Les deux écarts imprimés du lot : Fidèles de Mizrax blessures 24, Daemonhost critiques 5.
  assert.equal(parId.get('fideles-de-mizrax').blessuresMaxFixe, 24, 'Fidèles de Mizrax p. 141 : blessuresMaxFixe 24');
  assert.equal(parId.get('hote-de-demon').critiquesMaxFixe, 5, 'Daemonhost p. 172 : critiquesMaxFixe 5');
});

test('attaques imprimées de chaque statblock (compétence, valeur, dégâts, portée)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    assert.ok(Array.isArray(p.armesProfil), `${l.id} : armesProfil`);
    assert.equal(p.armesProfil.length, l.attaques.length, `${l.id} : nombre d’attaques`);
    for (const at of l.attaques) {
      const a = p.armesProfil.find(x => x.id === at.id);
      assert.ok(a, `${l.id} : attaque ${at.id} absente de armesProfil`);
      assert.equal(a.competence, at.competence, `${l.id}/${at.id} : compétence`);
      assert.equal(a.valeur, at.valeur, `${l.id}/${at.id} : valeur imprimée`);
      assert.equal(a.portee, at.portee, `${l.id}/${at.id} : portée`);
      // p. 316 : dégâts de mêlée imprimés = base + bonus de F ; tir et attaques psychiques : ajouteBF false.
      const cat = ARMES_BESTIAIRE_INQUISITION_MJ[at.id] || CATALOGUES_EXISTANTS[at.id];
      const ajouteBF = at.ajouteBF === false || (cat && cat.type === 'tir') ? false : true;
      assert.equal(a.ajouteBF, ajouteBF, `${l.id}/${at.id} : ajouteBF`);
      const degats = ajouteBF ? a.degatsBase + bonusCarac(l.carac.F) : a.degatsBase;
      assert.equal(degats, at.degatsImprimes, `${l.id}/${at.id} : dégâts imprimés`);
    }
  }
});
test('TABLE_TWISTED_SCIENCE (p. 147) : 5 plages couvrant 1-10 sans trou ni chevauchement', () => {
  assert.equal(TABLE_TWISTED_SCIENCE.length, 5);
  let attendu = 1;
  for (const e of TABLE_TWISTED_SCIENCE) {
    assert.equal(e.min, attendu, 'plage continue depuis 1');
    assert.ok(e.max >= e.min);
    assert.ok(e.nom && e.nomEn && e.effet, `entrée ${e.min}-${e.max} : nom, nomEn, effet`);
    assert.equal(e.source, 'Inquisition MJ p. 147');
    attendu = e.max + 1;
  }
  assert.equal(attendu, 11, 'couverture complète 1-10 (imprimé 9-0 lu 9-10)');
  assert.deepEqual(TABLE_TWISTED_SCIENCE.map(e => e.nomEn),
    ['Heightened Senses', 'Regenerating Mass', 'Hulking Frame', 'Carapaced Flesh', 'Combat Instincts']);
});

test('Ion Pistol (encart p. 168) : 7 + DR, portée moyenne, Déchirant (2), Supercharge (4), chargeur null', () => {
  const a = ARMES_BESTIAIRE_INQUISITION_MJ['pistolet-ion-igg'];
  assert.ok(a, 'pistolet-ion-igg présent');
  assert.equal(a.type, 'tir');
  assert.equal(a.specialisation, 'Tir (Pistolet)');
  assert.equal(a.degatsBase, 7);
  assert.equal(a.ajouteBF, false);
  assert.equal(a.portee, 'moyenne');
  assert.equal(a.chargeur, null, 'chargeur non imprimé p. 168');
  assert.deepEqual(a.traits, [{ id: 'rend', valeur: 2 }, { id: 'supercharge', valeur: 4 }]);
  assert.equal(a.source, 'Inquisition MJ p. 168');
  assert.match(a.noteCoquille, /Mechanicus MJ p\. 183/, 'note de doublon avec le Mechanicus MJ p. 183');
  assert.deepEqual(validerArme(normaliserArme(a)), []);
});

test('coquilles IGG tranchées : valeurs retenues + note visible (noteCoquille et notes)', () => {
  // Baleblast p. 157 : 4 dégâts sans + DR.
  const bale = ARMES_BESTIAIRE_INQUISITION_MJ['baleblast-igg'];
  assert.equal(bale.degatsBase, 4);
  assert.equal(bale.ajouteBF, false);
  assert.match(bale.noteCoquille, /4 dégâts imprimés sans \+ DR/);
  assert.match(bale.noteCoquille, /Core p\. 208/);
  assert.match(parId.get('mandrake').noteCoquille, /Baleblast/);
  // Blast Pistol p. 157 : 4 dégâts sans + DR, Blast sans rang.
  const blast = ARMES_BESTIAIRE_INQUISITION_MJ['pistolet-blast-igg'];
  assert.equal(blast.degatsBase, 4);
  assert.equal(blast.ajouteBF, false);
  assert.ok(blast.traits.some(x => x.id === 'blast' && x.valeur === undefined), 'Blast sans rang numérique, rien d’inventé');
  assert.match(blast.noteCoquille, /Blast sans valeur numérique/);
  assert.match(parId.get('varon-vipersong').noteCoquille, /Blast Pistol/);
  // Écarts Skills contre attaques (règle PNJ Core p. 316 : les Skills priment dans competences).
  const mizrax = parId.get('mizrax-tallian');
  assert.equal(mizrax.competences['Mêlée'], 90, 'Mêlée 90 retenu dans Skills (p. 141)');
  assert.equal(mizrax.armesProfil.find(a => a.id === 'hache-a-chaine').valeur, 75, 'attaque Chainaxe 75 (p. 141)');
  assert.match(mizrax.noteCoquille, /Mêlée 90 dans Skills contre 75 sur Chainaxe/);
  assert.match(mizrax.noteCoquille, /Armure 2 imprimée sans pièce d’armure dans Possessions/);
  const yaegir = parId.get('hernkyn-yaegir');
  assert.equal(yaegir.competences['Tir'], 50);
  assert.equal(yaegir.competences['Mêlée'], 50);
  assert.equal(yaegir.armesProfil.find(a => a.id === 'revolver-bolt-igg').valeur, 45);
  assert.equal(yaegir.armesProfil.find(a => a.id === 'couteau-plasma-igg').valeur, 40);
  assert.match(yaegir.noteCoquille, /Tir\/Mêlée 50 dans Skills contre 45 sur Bolt Revolver et 40 sur Plasma Knife/);
  const acolyte = parId.get('acolyte-hybride');
  assert.equal(acolyte.competences['Tir (Pistolet)'], 45);
  assert.equal(acolyte.armesProfil.find(a => a.id === 'pistolet-automatique').valeur, 40);
  assert.match(acolyte.noteCoquille, /Tir \(Pistolet\) 45 dans Skills contre 40 sur Autopistol/);
  // Renvoi du Disc of Tzeentch p. 139 (imprimé p. 172, statblock p. 173).
  assert.equal(parId.get('disque-de-tzeentch').source, 'Inquisition MJ p. 173');
  assert.match(parId.get('gaazrek-weavemaster').noteCoquille, /renvoie au Disc of Tzeentch p\. 172 alors que le statblock est p\. 173/);
  // Orthographe : Drukhari (p. 157), Aeldari (p. 174).
  assert.match(parId.get('mandrake').noteCoquille, /imprimé Druhkari/);
  assert.match(parId.get('varon-vipersong').noteCoquille, /imprimé Druhkari/);
  assert.match(parId.get('garde-spectre').noteCoquille, /imprimé Aeldrai/);
  assert.equal(parId.get('garde-spectre').competences['Tech (Aeldari)'], 50);
});

test('armures variables des démons : base fixe dans armure + armureVariable + note', () => {
  for (const [id, base, variable] of [
    ['gaazrek-weavemaster', 2, '1d5+2'],
    ['le-faucheur', 3, '3+1d5'],
    ['valastra', 2, '1d5+2'],
    ['hote-de-demon', 1, '1+1d5'],
    ['disque-de-tzeentch', 1, '1d5+1']
  ]) {
    const p = parId.get(id);
    assert.equal(p.armure, base, `${id} : armure`);
    assert.equal(p.armureVariable, variable, `${id} : armureVariable`);
    assert.match(p.notes, /lancé à chaque attaque subie/, `${id} : note armure variable`);
  }
});

test('Disque de Tzeentch (p. 173) : vol, monture liée, trait nommé Bound Mount, vitesse rapide', () => {
  const d = parId.get('disque-de-tzeentch');
  assert.equal(d.vol, true);
  assert.equal(d.montureLiee, true);
  assert.equal(d.vitesse, 'rapide');
  assert.ok(d.traitsNoms.includes('Bound Mount'), 'traitsNoms : Bound Mount (lot Q6, vehicules.js)');
  assert.ok(d.traitsNoms.includes('Lesser Daemon'));
  assert.ok(d.traitsNoms.includes('Source of Corruption'));
});

test('psyker : Gaazrek (Châtiment, aucun plafond de Seuil Warp) et le Murmureur (Seuil 6, 12 pouvoirs)', () => {
  const idsPouvoirs = new Set([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2, ...POUVOIRS_INQUISITION].map(p => p.id));
  const gaazrek = parId.get('gaazrek-weavemaster');
  assert.ok(gaazrek.psyker, 'psyker Gaazrek');
  assert.equal(gaazrek.psyker.assermente, false);
  assert.equal(gaazrek.psyker.seuilWarpBonus, null, 'démon : aucun plafond de Seuil Warp imprimé (p. 139)');
  assert.deepEqual(gaazrek.psyker.pouvoirs, ['chatiment']);
  assert.match(gaazrek.traitsTexte, /aucun plafond à son Seuil Warp/);
  const murmureur = parId.get('le-murmureur');
  assert.ok(murmureur.psyker, 'psyker Murmureur');
  assert.equal(bonusCarac(murmureur.carac.FM) + murmureur.psyker.seuilWarpBonus, 6, 'Seuil Warp 6 = bonus de FM 6 + 0 (p. 145, 163)');
  assert.equal(murmureur.psyker.pouvoirs.length, 12, '12 pouvoirs imprimés (p. 145)');
  for (const id of murmureur.psyker.pouvoirs) assert.ok(idsPouvoirs.has(id), `pouvoir inconnu des catalogues : ${id}`);
  assert.deepEqual(murmureur.psyker.pouvoirs, ['beacon', 'convocation-de-la-vermine', 'graine-de-code', 'compel', 'dominate', 'presence-angoissante', 'erasure', 'hallucination', 'mental-interrogation', 'statique-psychique', 'vision-des-ames', 'telepathic-link']);
  // Seuls ces deux profils portent un champ psyker.
  for (const p of BESTIAIRE_INQUISITION_MJ) {
    if (p.id === 'gaazrek-weavemaster' || p.id === 'le-murmureur') continue;
    assert.ok(p.psyker === undefined || p.psyker === null, `${p.id} : pas de champ psyker attendu`);
  }
});

test('Le Murmureur (p. 145) : taille absente notée, caractéristiques « * » expliquées en notes', () => {
  const m = parId.get('le-murmureur');
  assert.equal(m.taille, 'moyenne');
  assert.match(m.notes, /Taille non imprimée/, 'taille absente notée');
  assert.match(m.notes, /astérisque|« \* »|\*/, 'caractéristiques dynamiques expliquées');
  assert.match(m.notes, /corps possédé/, 'valeurs « * » = corps possédé (p. 145)');
});

test('Daemonhost (p. 172) : résolution 3* et note Sarcophagus of Chains -> 5', () => {
  const h = parId.get('hote-de-demon');
  assert.equal(h.resolution, 3);
  assert.match(h.notes, /Sarcophagus de Chains/, 'note Sarcophagus of Chains (p. 172)');
  assert.match(h.notes, /5/, 'résolution portée à 5 quand libéré (p. 172)');
  assert.ok(h.traitsNoms.includes('Conduit to the Warp'), 'traitsNoms : Conduit to the Warp (lot Q6, psychique.js)');
});

test('module pur : 0 import, gel profond récursif, paraphrases françaises (pas d’anglais recopié)', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/bestiaire-inquisition-mj.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'exportations nommées uniquement');
  const verifierGele = (o, chemin) => {
    if (o === null || typeof o !== 'object') return;
    assert.ok(Object.isFrozen(o), `objet non gelé : ${chemin}`);
    for (const [cle, v] of Object.entries(o)) verifierGele(v, `${chemin}.${cle}`);
  };
  verifierGele(BESTIAIRE_INQUISITION_MJ, 'BESTIAIRE_INQUISITION_MJ');
  verifierGele(ARMES_BESTIAIRE_INQUISITION_MJ, 'ARMES_BESTIAIRE_INQUISITION_MJ');
  verifierGele(TABLE_TWISTED_SCIENCE, 'TABLE_TWISTED_SCIENCE');
  // « initiative » est un mot français légitime dans le dépôt (profils.js), exclu de l’heuristique.
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i];
  for (const p of BESTIAIRE_INQUISITION_MJ) {
    for (const champ of ['traitsTexte', 'notes']) {
      const texte = p[champ] ?? '';
      for (const motif of extraitsInterdits) assert.ok(!motif.test(texte), `${p.id}.${champ} : reprise probable du texte anglais (${motif})`);
      assert.ok(!/\bSL\b/.test(texte), `${p.id}.${champ} : SL -> DR`);
    }
    // noteCoquille : formulation imposée par le brief (citations courtes des écarts, ex. « Skills »).
    assert.ok(!/\bSL\b/.test(p.noteCoquille ?? ''), `${p.id}.noteCoquille : SL -> DR`);
    for (const a of p.armesProfil ?? []) assert.ok(!/\bSL\b/.test(a.note ?? ''), `${p.id}/${a.id}.note : SL -> DR`);
  }
  for (const a of Object.values(ARMES_BESTIAIRE_INQUISITION_MJ)) {
    for (const motif of extraitsInterdits) assert.ok(!motif.test(a.resume ?? ''), `arme ${a.id}.resume : texte anglais (${motif})`);
    assert.ok(!/\bSL\b/.test(a.resume ?? ''), `arme ${a.id}.resume : SL -> DR`);
    assert.ok(!/\bSL\b/.test(a.noteCoquille ?? ''), `arme ${a.id}.noteCoquille : SL -> DR`);
  }
});
