// Imperium Maledictum : bestiaire Core Book tranche 1 (lot I21) — 14 statblocks des pages
// 319 à 327 (Adeptus Astra Telepathica p. 320-321, Adeptus Mechanicus p. 323-324,
// Adeptus Administratum p. 325-327). Rien n'est inventé : chaque valeur de contrôle ci-dessous
// a été relevée à la main sur la page citée de core.txt / core.raw.txt (page PDF = page imprimée,
// décalage 0 ; les statblocks sont lus dans le .raw.txt, un champ par ligne).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BESTIAIRE_CORE_1, ARMES_BESTIAIRE_CORE_1 } from '../../../imperium/donnees/bestiaire-core-1.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees, seuilCompetence } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, critiquesMax, initiativeDe } from '../../../imperium/regles.js';
import { seuilWarpDe } from '../../../imperium/psychique.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque statblock de p. 319-327 : page, nom anglais imprimé, rôle
 * (Troop/Elite/Leader -> troupe/elite/chef, p. 317), taille (Medium/Small), vitesse (Normal/
 * Slow/Fast), les 9 caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures,
 * blessures critiques, initiative, résolution (null = « See Traits »), compétences imprimées,
 * armes (ids) et attaques imprimées (dégâts imprimés, bonus de F inclus pour la mêlée, p. 316).
 */
const LIVRE = [
  {
    id: 'astropath', page: 320, nomEn: 'Astropath', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 25, F: 25, E: 25, Ag: 25, Int: 40, Per: 60, FM: 60, Soc: 25 },
    armure: 1, blessures: 13, critiques: 1, initiative: 6, resolution: 3,
    competences: { 'Vigilance (Psyniscience)': 70, Discipline: 70, 'Discipline (Psychique)': 80, Linguistique: 50, Erudition: 50, 'Maîtrise psychique': 70, 'Maîtrise psychique (Divination)': 80 },
    armes: ['pistolet-laser', 'baton-de-force'],
    attaques: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 25, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'baton-de-force', competence: 'Mêlée (Deux mains)', valeur: 25, degatsImprimes: 3, portee: 'immediate' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 80, degatsImprimes: 8, portee: 'moyenne' }
    ],
    seuilWarp: 12
  },
  {
    id: 'sister-of-silence', page: 320, nomEn: 'Sister of Silence', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 50, F: 50, E: 50, Ag: 50, Int: 40, Per: 40, FM: 50, Soc: 20 },
    armure: 9, blessures: 20, critiques: 5, initiative: 9, resolution: 3,
    competences: { Vigilance: 50, Discipline: 60, 'Discipline (Psychique)': 70, Endurance: 60, Intuition: 50, 'Linguistique (Thoughtmark)': 50, Mêlée: 60, 'Mêlée (Deux mains)': 70, Tir: 60, 'Tir (Arme longue)': 70, Réflexes: 60 },
    armes: ['bolter', 'lame-executioner', 'grenade-psyk-out'],
    attaques: [
      { id: 'bolter', competence: 'Tir (Arme longue)', valeur: 70, degatsImprimes: 8, portee: 'longue' },
      { id: 'lame-executioner', competence: 'Mêlée (Deux mains)', valeur: 70, degatsImprimes: 11, portee: 'immediate' },
      { id: 'grenade-psyk-out', competence: 'Tir (Lancer)', valeur: 60, degatsImprimes: 0, portee: 'moyenne' }
    ]
  },
  {
    id: 'primaris-psyker', page: 321, nomEn: 'Primaris Psyker', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 25, F: 25, E: 40, Ag: 30, Int: 40, Per: 50, FM: 60, Soc: 25 },
    armure: 1, blessures: 16, critiques: 1, initiative: 8, resolution: 3,
    competences: { 'Vigilance (Psyniscience)': 60, 'Discipline (Psychique)': 70, 'Maîtrise psychique': 70, 'Maîtrise psychique (Télékinésie)': 80 },
    armes: ['baton-de-force-primaris'],
    attaques: [
      { id: 'baton-de-force-primaris', competence: 'Mêlée (Deux mains)', valeur: 25, degatsImprimes: 4, portee: 'immediate' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 70, degatsImprimes: 8, portee: 'moyenne' }
    ],
    seuilWarp: 12
  },
  {
    id: 'black-ship-crewmember', page: 321, nomEn: 'Black Ship Crewmember', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 25, F: 30, E: 35, Ag: 30, Int: 30, Per: 35, FM: 40, Soc: 20 },
    armure: 2, blessures: 13, critiques: 0, initiative: 6, resolution: 3,
    competences: { Vigilance: 40, Discipline: 50, Endurance: 40, Intuition: 40, Mêlée: 40 },
    armes: ['electro-matraque', 'fusil-a-pompe', 'grenade-suffocante'],
    attaques: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 5, portee: 'immediate' },
      { id: 'fusil-a-pompe', competence: 'Tir (Arme longue)', valeur: 25, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 25, degatsImprimes: 0, portee: 'moyenne' }
    ]
  },
  {
    id: 'servitor', page: 323, nomEn: 'Servitor', role: 'troupe', taille: 'moyenne', vitesse: 'lente',
    carac: { CC: 30, CT: 30, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    armure: 2, blessures: 16, critiques: 0, initiative: 3, resolution: null,
    competences: { 'Athlétisme (Force)': 60, Dextérité: 30 },
    armes: ['servoclaw'],
    attaques: [
      { id: 'servoclaw', competence: 'Mêlée (Mains nues)', valeur: 30, degatsImprimes: 7, portee: 'immediate' }
    ]
  },
  {
    id: 'labourer', page: 323, nomEn: 'Manufactorum Labourer', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 25, F: 35, E: 35, Ag: 35, Int: 25, Per: 30, FM: 30, Soc: 30 },
    armure: 0, blessures: 12, critiques: 0, initiative: 6, resolution: 1,
    competences: { Athlétisme: 40, 'Athlétisme (Force)': 50, Dextérité: 40, Endurance: 40, 'Endurance (Résistance)': 50, 'Endurance (Douleur)': 50 },
    armes: ['arme-improvisee-une-main'],
    attaques: [
      { id: 'arme-improvisee-une-main', competence: 'Mêlée (Une main)', valeur: 25, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'gun-servitor', page: 323, nomEn: 'Gun Servitor', role: 'elite', taille: 'moyenne', vitesse: 'lente',
    // p. 323 n'imprime pas de ligne de compétences pour le Gun Servitor : le 40 est le score
    // imprimé dans le bloc ATTACKS (Tir (Artillerie) 40)
    carac: { CC: 30, CT: 30, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    armure: 2, blessures: 16, critiques: 1, initiative: 3, resolution: null,
    competences: { 'Tir (Artillerie)': 40 },
    armes: ['bolter-lourd', 'multi-melta', 'canon-plasma'],
    attaques: [
      { id: 'bolter-lourd', competence: 'Tir (Artillerie)', valeur: 40, degatsImprimes: 10, portee: 'longue' },
      { id: 'multi-melta', competence: 'Tir (Artillerie)', valeur: 40, degatsImprimes: 16, portee: 'longue' },
      { id: 'canon-plasma', competence: 'Tir (Artillerie)', valeur: 40, degatsImprimes: 12, portee: 'extreme' }
    ]
  },
  {
    id: 'servo-skull', page: 323, nomEn: 'Servo-Skull', role: 'troupe', taille: 'petite', vitesse: 'normale',
    carac: { CC: 10, CT: 20, F: 10, E: 10, Ag: 40, Int: 20, Per: 30, FM: 10, Soc: 10 },
    armure: 0, blessures: 4, critiques: 0, initiative: 7, resolution: 1,
    competences: {},
    armes: ['coup-de-crane'],
    attaques: [
      { id: 'coup-de-crane', competence: 'Mêlée (Mains nues)', valeur: 10, degatsImprimes: 1, portee: 'immediate' }
    ]
  },
  {
    id: 'medicae-servitor', page: 323, nomEn: 'Medicae Servitor', role: 'troupe', taille: 'moyenne', vitesse: 'lente',
    // p. 323 n'imprime pas de table pour le Medicae Servitor : ligne du Serviteur reprise, rôle Troupe (0 critique)
    carac: { CC: 30, CT: 30, F: 50, E: 50, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    armure: 2, blessures: 16, critiques: 0, initiative: 3, resolution: null,
    competences: { Dextérité: 40, Médecine: 30, 'Médecine (Humains)': 50, 'Tech (Augmétiques)': 50 },
    armes: [],
    attaques: []
  },
  {
    id: 'tech-priest', page: 324, nomEn: 'Tech-Priest', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 30, CT: 30, F: 30, E: 40, Ag: 40, Int: 60, Per: 30, FM: 40, Soc: 20 },
    armure: 2, blessures: 15, critiques: 1, initiative: 7, resolution: 2,
    competences: { Vigilance: 40, Endurance: 50, Logique: 70, 'Logique (Mathématiques)': 80, Erudition: 70, Médecine: 70, Pilotage: 50, Tech: 70, 'Tech (Augmétiques)': 80, 'Tech (Ingénierie)': 80 },
    armes: ['mechadendrite-d-utilite', 'pistolet-plasma'],
    attaques: [
      { id: 'mechadendrite-d-utilite', competence: 'Mêlée (Une main)', valeur: 30, degatsImprimes: 4, portee: 'immediate' },
      { id: 'pistolet-plasma', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 10, portee: 'moyenne' }
    ]
  },
  {
    id: 'administratum-adept', page: 325, nomEn: 'Administratum Adept', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 25, F: 25, E: 25, Ag: 35, Int: 40, Per: 35, FM: 30, Soc: 30 },
    armure: 1, blessures: 9, critiques: 0, initiative: 6, resolution: 1,
    competences: { Vigilance: 40, Dextérité: 40, 'Intuition (Humains)': 40, Linguistique: 50, Logique: 50, Erudition: 50, Rapport: 40 },
    armes: ['poings-flasques'],
    attaques: [
      { id: 'poings-flasques', competence: 'Mêlée (Mains nues)', valeur: 25, degatsImprimes: 1, portee: 'immediate' }
    ]
  },
  {
    id: 'overseer', page: 326, nomEn: 'Overseer', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 25, F: 25, E: 30, Ag: 25, Int: 35, Per: 40, FM: 35, Soc: 35 },
    armure: 1, blessures: 11, critiques: 0, initiative: 6, resolution: 2,
    competences: { Vigilance: 50, Discipline: 40, 'Intuition (Humains)': 50, Linguistique: 40, Logique: 40, Erudition: 40, 'Mêlée (Une main)': 40, Présence: 40, 'Présence (Intimidation)': 50, 'Présence (Commandement)': 50, Rapport: 40 },
    armes: ['electro-matraque'],
    attaques: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'enforcer', page: 327, nomEn: 'Enforcer', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 35, F: 40, E: 40, Ag: 30, Int: 25, Per: 40, FM: 40, Soc: 25 },
    armure: 5, blessures: 16, critiques: 1, initiative: 6, resolution: 2,
    competences: { Athlétisme: 50, Vigilance: 50, Discipline: 50, Endurance: 50, Intuition: 50, Mêlée: 40, 'Mêlée (Une main)': 50, Présence: 50, 'Présence (Interrogatoire)': 60, 'Présence (Intimidation)': 60, Tir: 40, Rapport: 30 },
    armes: ['electro-matraque', 'fusil-automatique', 'revolver-automatique', 'grenade-suffocante'],
    attaques: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 6, portee: 'immediate' },
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 40, degatsImprimes: 6, portee: 'longue' },
      { id: 'revolver-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 40, degatsImprimes: 0, portee: 'moyenne' }
    ]
  },
  {
    id: 'arbitrator', page: 327, nomEn: 'Arbitrator', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 50, E: 50, Ag: 40, Int: 40, Per: 50, FM: 40, Soc: 30 },
    armure: 5, blessures: 19, critiques: 5, initiative: 9, resolution: 3,
    competences: { Athlétisme: 60, Vigilance: 60, Discipline: 50, 'Discipline (Sang-froid)': 60, 'Discipline (Peur)': 60, Endurance: 60, Intuition: 60, Mêlée: 50, 'Mêlée (Une main)': 60, Présence: 50, 'Présence (Interrogatoire)': 60, 'Présence (Intimidation)': 60, Tir: 50, 'Tir (Arme longue)': 60, Rapport: 40 },
    armes: ['electro-matraque', 'canon-a-main', 'fusil-de-combat', 'grenade-suffocante'],
    attaques: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 7, portee: 'immediate' },
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 8, portee: 'moyenne' },
      { id: 'fusil-de-combat', competence: 'Tir (Arme longue)', valeur: 60, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 45, degatsImprimes: 0, portee: 'moyenne' }
    ]
  }
];

const ROLES = { troupe: 'troupe', elite: 'elite', chef: 'chef' };
const parId = new Map(BESTIAIRE_CORE_1.map(p => [p.id, p]));

test('exhaustivité p. 319-327 : les 14 statblocks relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(BESTIAIRE_CORE_1.length, 14, '14 statblocks sur p. 319-327');
  assert.deepEqual(BESTIAIRE_CORE_1.map(p => p.id), LIVRE.map(p => p.id));
  const pages = BESTIAIRE_CORE_1.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [320, 321, 323, 324, 325, 326, 327]);
});

test('unicité des id et des noms anglais, slugs sans accents', () => {
  const ids = BESTIAIRE_CORE_1.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = BESTIAIRE_CORE_1.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  const idsArmes = Object.keys(ARMES_BESTIAIRE_CORE_1);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'id d’arme en double');
});

test('schéma de chaque profil : dossier PNJ ennemi, source dans la tranche, validation verte', () => {
  for (const p of BESTIAIRE_CORE_1) {
    assert.match(p.dossier, /^Livre de base \/ .+$/, `${p.id} : dossier`);
    assert.equal(p.kind, 'PNJ', `${p.id} : kind`);
    assert.equal(p.camp, 'ennemi', `${p.id} : camp`);
    assert.match(p.source, /^Livre de base p\. (319|32[0-7])$/, `${p.id} : source dans p. 319-327`);
    assert.equal(typeof p.nom, 'string', `${p.id} : nom`);
    assert.ok(p.nom.length > 0 && !/[A-Z]{3,}/.test(p.nom), `${p.id} : nom en français attendu`);
    assert.equal(typeof p.traitsTexte, 'string', `${p.id} : traitsTexte`);
    assert.equal(typeof p.notes, 'string', `${p.id} : notes`);
    // Le cœur du lot : chaque profil doit passer validerProfil(normaliserProfil(p)) sans erreur.
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a))', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_1)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
    assert.match(a.source, /^Livre de base p\. (320|321|323|324|325)$/, `arme propre à la tranche p. 320-325 : ${a.id}`);
  }
  const idsProfil = BESTIAIRE_CORE_1.flatMap(p => p.armes);
  for (const id of idsProfil) {
    assert.ok(ARMES_BESTIAIRE_CORE_1[id] || ARMES_CORE[id], `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire sont bien absentes de l’armurerie de base.
  for (const id of Object.keys(ARMES_BESTIAIRE_CORE_1)) {
    assert.ok(!ARMES_CORE[id], `arme ${id} déjà présente dans l’armurerie de base`);
  }
});

test('chaque profil correspond au relevé page par page du livre (p. 319-327)', () => {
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
    assert.equal(p.resolution ?? null, l.resolution, `${l.id} : resolution (« voir traits » -> null)`);
    assert.deepEqual(p.armes, l.armes, `${l.id} : armes`);
    assert.equal(p.source, `Livre de base p. ${l.page}`, `${l.id} : source`);
  }
});

test('valeurs dérivées cohérentes avec les valeurs imprimées (piège de la formule PJ p. 88)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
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
    if (p.critiquesMaxFixe !== undefined) assert.equal(p.critiquesMaxFixe, l.critiques, `${l.id} : critiquesMaxFixe = valeur imprimée`);
    if (p.initiativeFixe !== undefined) assert.equal(p.initiativeFixe, l.initiative, `${l.id} : initiativeFixe = valeur imprimée`);
  }
  // Pièges relevés : Astropath p. 320 (13 blessures imprimées au lieu de 12, initiative 6 au lieu de 8)
  // et Enforcer p. 327 (initiative 6 imprimée au lieu de 7).
  assert.equal(parId.get('astropath').blessuresMaxFixe, 13);
  assert.equal(parId.get('astropath').initiativeFixe, 6);
  assert.equal(parId.get('enforcer').initiativeFixe, 6);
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

test('psykers : assermenté, Seuil Warp imprimé et pouvoirs des catalogues', () => {
  const idsPouvoirs = new Set([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2].map(p => p.id));
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    if (l.seuilWarp === undefined) {
      assert.ok(p.psyker === undefined || p.psyker === null, `${l.id} : pas de champ psyker attendu`);
      continue;
    }
    assert.ok(p.psyker, `${l.id} : psyker attendu`);
    assert.equal(p.psyker.assermente, true, `${l.id} : psyker assermenté (p. ${l.page})`);
    // RV3 : Seuil Warp = double du bonus de FM pour un psyker assermenté (talent Psyker assermenté), p. 115, rappel p. 162 ; + seuilWarpBonus
    assert.equal(seuilWarpDe(p), l.seuilWarp, `${l.id} : Seuil Warp`);
    assert.equal(l.seuilWarp, 2 * bonusCarac(l.carac.FM), `${l.id} : Seuil Warp = double du bonus de FM`);
    assert.ok(p.psyker.pouvoirs.length > 0, `${l.id} : pouvoirs`);
    for (const id of p.psyker.pouvoirs) assert.ok(idsPouvoirs.has(id), `${l.id} : pouvoir inconnu des catalogues : ${id}`);
  }
  // Astropathe p. 320 : Châtiment, Vision des âmes + 6 pouvoirs de Divination ; Psyker primaris p. 321 :
  // 7 pouvoirs mineurs + 4 pouvoirs de Télékinésie.
  assert.deepEqual(parId.get('astropath').psyker.pouvoirs,
    ['chatiment', 'vision-des-ames', 'radiesthesie', 'premonition', 'prescience', 'psychometrie', 'regard-de-voyance', 'sentinelle']);
  assert.deepEqual(parId.get('primaris-psyker').psyker.pouvoirs,
    ['presence-angoissante', 'levitation', 'accalmie', 'chatiment', 'vision-des-ames', 'spasme', 'mains-spectrales', 'abjuration-mechanicum', 'crush', 'psychic-barrier', 'psychic-maelstrom']);
});

test('module pur : 0 import externe et données gelées', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/bestiaire-core-1.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'exportations nommées uniquement');
  assert.ok(Object.isFrozen(BESTIAIRE_CORE_1), 'BESTIAIRE_CORE_1 doit être gelé');
  assert.ok(Object.isFrozen(ARMES_BESTIAIRE_CORE_1), 'ARMES_BESTIAIRE_CORE_1 doit être gelé');
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_1)) assert.ok(Object.isFrozen(a), `arme gelée : ${a.id}`);
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des statblocks ;
  // « test », « psyker » et « Warp » sont aussi des mots français employés par le dépôt, exclus).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\binitiative\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  for (const p of BESTIAIRE_CORE_1) {
    for (const champ of ['traitsTexte', 'notes']) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(p[champ] ?? ''), `${p.id}.${champ} : reprise probable du texte anglais (${motif})`);
      }
    }
  }
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_1)) {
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
  verifierGele(BESTIAIRE_CORE_1, 'BESTIAIRE_CORE_1');
  verifierGele(ARMES_BESTIAIRE_CORE_1, 'ARMES_BESTIAIRE_CORE_1');
  for (const p of BESTIAIRE_CORE_1) {
    // Les sous-structures d'un profil (carac, competences, armes, armesProfil, psyker) sont gelées aussi.
    assert.ok(Object.isFrozen(p.carac) && Object.isFrozen(p.competences) && Object.isFrozen(p.armes) && Object.isFrozen(p.armesProfil), `${p.id} : sous-structures gelées`);
    for (const a of p.armesProfil) assert.ok(Object.isFrozen(a), `${p.id} : attaque gelée`);
    if (p.psyker) {
      assert.ok(Object.isFrozen(p.psyker) && Object.isFrozen(p.psyker.pouvoirs), `${p.id} : psyker gelé`);
    }
  }
});

test('corrections de la revue I21 : compétence d’attaque du Gun Servitor (p. 323)', () => {
  // p. 323 : pas de ligne de compétences imprimée pour le Gun Servitor, le bloc d’attaques imprime
  // Tir (Artillerie) 40 ; sans compétence renseignée, le repli sur CT 30 donnerait 30 au lieu de 40.
  const gun = parId.get('gun-servitor');
  assert.deepEqual(gun.competences, { 'Tir (Artillerie)': 40 });
  assert.equal(seuilCompetence(normaliserProfil(gun), 'Tir (Artillerie)', 'CT'), 40, 'seuil de Tir (Artillerie) = 40 imprimé p. 323');
  for (const at of gun.armesProfil) assert.equal(at.valeur, 40, `${at.id} : valeur imprimée p. 323`);
});

test('corrections de la revue I21 : armes de profil fidèles aux statblocks (p. 321, 325)', () => {
  // Adepte de l’Administratum p. 325 : poings flasques, 1 + DR fixe sans bonus de F, Inefficace
  // (et non « mains nues » de l’armurerie de base, 0 + BF = 2 + DR pour F 25).
  const adept = parId.get('administratum-adept');
  assert.deepEqual(adept.armes, ['poings-flasques']);
  const poings = ARMES_BESTIAIRE_CORE_1['poings-flasques'];
  assert.equal(poings.degatsBase, 1);
  assert.equal(poings.ajouteBF, false, 'pas de bonus de F : 1 + DR et non 2 + DR pour F 25');
  assert.ok(poings.traits.some(tr => tr.id === 'ineffective'), 'trait Inefficace');
  assert.ok(!ARMES_CORE['poings-flasques'], 'arme propre, absente de l’armurerie de base');
  // Psyker primaris p. 321 : bâton de force 4 + DR + Charge Warp (2 + BF pour F 25), et non le
  // bâton de l’armurerie p. 128 (1 + BF = 3 + DR) ; écart noté dans le resume.
  const primaris = parId.get('primaris-psyker');
  assert.deepEqual(primaris.armes, ['baton-de-force-primaris']);
  const baton = ARMES_BESTIAIRE_CORE_1['baton-de-force-primaris'];
  assert.equal(baton.degatsBase, 2);
  assert.equal(baton.ajouteBF, true, '2 + bonus de F 2 = 4 + DR imprimés p. 321');
  assert.match(baton.resume, /p\. 128/, 'écart avec le tableau d’armurerie p. 128 noté');
  assert.ok(!ARMES_CORE['baton-de-force-primaris'], 'arme propre, absente de l’armurerie de base');
});

test('corrections de la revue I21 : trait Paria de la Sœur du Silence fidèle à p. 320', () => {
  const t = parId.get('sister-of-silence').traitsTexte;
  assert.match(t, /Sociabilité/, 'la plupart des tests de Sociabilité (et non « camaraderie » seulement)');
  assert.match(t, /un individu dans sa zone/, 'manifestations ciblant un individu dans sa zone');
  assert.match(t, /portée Courte d’elle/, 'manifestations effectuées à portée Courte d’elle');
  assert.match(t, /esprit-ruche psychique/, 'individus liés à un esprit-ruche psychique');
  assert.match(t, /commençant leur tour dans sa zone ou y entrant/, 'commencer son tour dans la zone ou y entrer');
  assert.match(t, /Intermédiaire \(\+0\) de Discipline \(Sang-froid\)/, 'test Intermédiaire (+0) de Discipline (Sang-froid)');
  assert.match(t, /Sonnés \(mineur\)/, 'sinon Sonné (mineur)');
});

test('corrections de la revue I21 : resume de la grenade psyk-out (Explosion de zone, p. 320)', () => {
  const g = ARMES_BESTIAIRE_CORE_1['grenade-psyk-out'];
  assert.ok(g.traits.some(tr => tr.id === 'blast' && tr.valeur === 4), 'trait blast (4)');
  assert.match(g.resume, /Explosion de zone \(4\)/, 'Blast (4) = Explosion de zone (4)');
  assert.ok(!/Dispersion/.test(g.resume), 'plus de « Dispersion » (Spread) dans le resume');
});

test('corrections de la revue I21 : coquilles internes du livre notées visiblement', () => {
  assert.match(parId.get('astropath').notes, /Coquille du livre.*80.*70/s, 'astropathe : Châtiment 80 vs Maîtrise psychique 70 (p. 320)');
  assert.match(parId.get('black-ship-crewmember').notes, /Coquille du livre/, 'membre d’équipage de vaisseau noir : fusil à pompe 6 dégâts sans + DR (p. 321)');
  const notesArb = parId.get('arbitrator').notes;
  assert.match(notesArb, /Coquilles? du livre/, 'arbitre : coquilles p. 327 notées');
  assert.match(notesArb, /45/, 'grenade suffocante imprimée Tir (Lancer) 45 (p. 327)');
  assert.match(notesArb, /Présence \(Intuition\)/, 'Présumé coupable imprimé avec Présence (Intuition) non listée (p. 327)');
});

test('corrections de la revue I21 : détails des traits et notes complétés', () => {
  // Grenade suffocante (p. 321, 327, 136) : quiconque entre ou commence son tour dans la zone
  // pendant les 3 prochains rounds fait le même test.
  for (const id of ['black-ship-crewmember', 'enforcer', 'arbitrator']) {
    assert.match(parId.get(id).notes, /entre ou commence son tour dans la zone pendant les 3 prochains rounds/, `${id} : clause d’entrée dans la zone`);
  }
  // Appel à la rescousse / Commandant arbitre : en action (p. 327).
  assert.match(parId.get('enforcer').traitsTexte, /Appel à la rescousse : en action/, 'enforcer : appel à la rescousse en action');
  assert.match(parId.get('arbitrator').traitsTexte, /Commandant arbitre : en action/, 'arbitre : commandant en action');
  assert.match(parId.get('arbitrator').traitsTexte, /Appel à la rescousse : en action/, 'arbitre : appel à la rescousse en action');
  // Tech-prêtre p. 324 : cœur augmétique en test Intermédiaire (+0) sur soi-même, toxines aéroportées.
  const tech = parId.get('tech-priest').traitsTexte;
  assert.match(tech, /test Intermédiaire \(\+0\) d’Endurance sur soi-même/, 'cœur augmétique : Intermédiaire (+0) sur soi-même');
  assert.match(tech, /toxines aéroportées et les gaz empoisonnés/, 'système respiratoire : toxines aéroportées et gaz empoisonnés');
  // Astropathe p. 320 : le MJ module difficulté et durée selon distance et interférences du Warp.
  assert.match(parId.get('astropath').traitsTexte, /le MJ peut moduler la difficulté du test et la durée du rituel/, 'astropathe : modulation MJ distance/interférences Warp');
});
