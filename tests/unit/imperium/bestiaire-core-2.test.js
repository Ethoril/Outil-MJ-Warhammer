// Imperium Maledictum : bestiaire Core Book tranche 2 (lot I22) — 13 statblocks des pages
// 328 à 338 (Astra Militarum p. 329-330, Adeptus Ministorum p. 331-332, Inquisition p. 334-335,
// Navis Imperialis & Libres-Marchands p. 337-338). Rien n'est inventé : chaque valeur de contrôle
// ci-dessous a été relevée à la main sur la page citée de core.txt / core.raw.txt (page PDF = page
// imprimée, décalage 0 ; les statblocks sont lus dans le .raw.txt, un champ par ligne).
// Différence brief/livre : le brief annonce un « Navigator » p. 338 ; la page 338 imprime
// MERCHANT TRADER (Élite) — le livre gagne, le 13e profil relevé est le libre-marchand.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BESTIAIRE_CORE_2, ARMES_BESTIAIRE_CORE_2 } from '../../../imperium/donnees/bestiaire-core-2.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees, seuilCompetence } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, critiquesMax, initiativeDe } from '../../../imperium/regles.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque statblock de p. 328-338 : page, nom anglais imprimé, rôle
 * (Troop/Elite/Leader -> troupe/elite/chef, p. 317), taille (Medium), vitesse (Normal), les 9
 * caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure (base imprimée ; « 1 + 1d10 » et
 * « 2 + 1d10 » = champ de force p. 316, 142), blessures, blessures critiques, initiative,
 * résolution, compétences imprimées, armes (ids) et attaques imprimées (dégâts imprimés, bonus
 * de F inclus pour la mêlée, p. 316).
 */
const LIVRE = [
  {
    id: 'trooper', page: 329, nomEn: 'Astra Militarum Trooper', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 40, E: 40, Ag: 30, Int: 25, Per: 30, FM: 30, Soc: 25 },
    armure: 4, blessures: 15, critiques: 0, initiative: 6, resolution: 2,
    competences: { Discipline: 40, Médecine: 30, Mêlée: 40, Tir: 40 },
    armes: ['fusil-laser', 'couteau', 'grenade-fragmentation', 'grenade-krak'],
    attaques: [
      { id: 'fusil-laser', competence: 'Tir (Arme longue)', valeur: 40, degatsImprimes: 6, portee: 'longue' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 4, portee: 'immediate' },
      { id: 'grenade-fragmentation', competence: 'Tir (Lancer)', valeur: 30, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'grenade-krak', competence: 'Tir (Lancer)', valeur: 30, degatsImprimes: 12, portee: 'moyenne' }
    ]
  },
  {
    id: 'tempestus-scion', page: 330, nomEn: 'Tempestus Scion', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 45, F: 50, E: 50, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 25 },
    armure: 6, blessures: 18, critiques: 1, initiative: 8, resolution: 3,
    competences: { Athlétisme: 60, Vigilance: 50, Discipline: 50, Endurance: 60, Médecine: 40, Mêlée: 50, Navigation: 40, Tir: 50, 'Tir (Arme longue)': 60, Réflexes: 50 },
    armes: ['fusil-laser-hot-shot', 'couteau', 'grenade-fragmentation', 'grenade-krak'],
    attaques: [
      { id: 'fusil-laser-hot-shot', competence: 'Tir (Arme longue)', valeur: 60, degatsImprimes: 8, portee: 'longue' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 5, portee: 'immediate' },
      { id: 'grenade-fragmentation', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'grenade-krak', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 12, portee: 'moyenne' }
    ]
  },
  {
    id: 'commissar', page: 330, nomEn: 'Commissar', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 45, CT: 45, F: 40, E: 50, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 },
    armure: 3, blessures: 19, critiques: 5, initiative: 7, resolution: 3,
    competences: { Athlétisme: 50, Vigilance: 50, Discipline: 60, 'Discipline (Peur)': 70, 'Intuition (Humains)': 50, Erudition: 50, Mêlée: 50, 'Mêlée (Une main)': 60, Présence: 50, 'Présence (Intimidation)': 70, 'Présence (Commandement)': 60, Tir: 50, 'Tir (Pistolet)': 60, Rapport: 50 },
    armes: ['pistolet-bolter', 'epee-energetique'],
    attaques: [
      { id: 'pistolet-bolter', competence: 'Tir (Pistolet)', valeur: 60, degatsImprimes: 8, portee: 'moyenne' },
      { id: 'epee-energetique', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 8, portee: 'immediate' }
    ]
  },
  {
    id: 'devout', page: 331, nomEn: 'Devout', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 25, F: 25, E: 35, Ag: 30, Int: 30, Per: 25, FM: 40, Soc: 35 },
    armure: 0, blessures: 12, critiques: 0, initiative: 5, resolution: 1, destinMax: 1,
    competences: { Discipline: 50, 'Endurance (Douleur)': 40, Erudition: 40, 'Erudition (Théologie)': 50, Présence: 40, Rapport: 40 },
    armes: ['fouet'],
    attaques: [
      { id: 'fouet', competence: 'Mêlée (Une main)', valeur: 25, degatsImprimes: 2, portee: 'immediate' }
    ]
  },
  {
    id: 'battle-sister', page: 332, nomEn: 'Battle Sister', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 50, F: 60, E: 50, Ag: 30, Int: 25, Per: 40, FM: 50, Soc: 25 },
    armure: 10, blessures: 19, critiques: 1, initiative: 7, resolution: 3, destinMax: 1,
    competences: { Athlétisme: 70, Vigilance: 50, Discipline: 60, 'Discipline (Peur)': 70, 'Discipline (Psychique)': 70, Endurance: 60, Erudition: 30, 'Erudition (Théologie)': 40, Médecine: 30, 'Médecine (Humains)': 40, Mêlée: 60, Présence: 40, Tir: 60, 'Tir (Arme longue)': 70, Réflexes: 40 },
    armes: ['bolter', 'pistolet-bolter-soeur', 'grenade-fragmentation', 'grenade-krak'],
    attaques: [
      { id: 'bolter', competence: 'Tir (Arme longue)', valeur: 70, degatsImprimes: 8, portee: 'longue' },
      { id: 'pistolet-bolter-soeur', competence: 'Tir (Pistolet)', valeur: 60, degatsImprimes: 8, portee: 'courte' },
      { id: 'grenade-fragmentation', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'grenade-krak', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 12, portee: 'moyenne' }
    ]
  },
  {
    id: 'ministorum-priest', page: 332, nomEn: 'Ministorum Priest', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 },
    armure: 1, armureChampForce: '1d10', blessures: 14, critiques: 1, initiative: 7, resolution: 1, destinMax: 1,
    competences: { Vigilance: 50, Discipline: 60, 'Intuition (Humains)': 50, 'Linguistique (Haut Gothique)': 50, Erudition: 50, 'Erudition (Théologie)': 60, Présence: 50, 'Présence (Commandement)': 60, Rapport: 50 },
    armes: ['pistolet-automatique', 'epee-tronconneuse'],
    attaques: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 30, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'acolyte', page: 334, nomEn: 'Acolyte', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 },
    armure: 2, blessures: 16, critiques: 1, initiative: 7, resolution: 2,
    competences: { Vigilance: 50, Discipline: 60, Endurance: 50, Intuition: 50, 'Intuition (Humains)': 60, Linguistique: 50, Logique: 50, 'Logique (Enquête)': 60, Erudition: 50, 'Mêlée (Une main)': 40, Présence: 60, 'Présence (Intimidation)': 70, Tir: 40, 'Tir (Pistolet)': 50, Rapport: 50, 'Rapport (Tromperie)': 60, 'Rapport (Questionnement)': 60, Réflexes: 40, Discrétion: 40 },
    armes: ['pistolet-automatique-lourd-silencieux', 'electro-matraque', 'grenade-fumigene'],
    attaques: [
      { id: 'pistolet-automatique-lourd-silencieux', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 5, portee: 'immediate' },
      { id: 'grenade-fumigene', competence: 'Tir (Lancer)', valeur: 30, degatsImprimes: 0, portee: 'moyenne' }
    ]
  },
  {
    id: 'death-cult-assassin', page: 334, nomEn: 'Death Cult Assassin', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 45, CT: 30, F: 40, E: 40, Ag: 50, Int: 25, Per: 35, FM: 50, Soc: 25 },
    armure: 2, blessures: 17, critiques: 1, initiative: 8, resolution: 3,
    competences: { Athlétisme: 60, Vigilance: 50, Dextérité: 60, Discipline: 60, Endurance: 50, 'Erudition (Théologie)': 40, Mêlée: 50, 'Mêlée (Une main)': 60, Tir: 40, 'Tir (Arme longue)': 50, Réflexes: 60, Discrétion: 60 },
    armes: ['lame-de-pouvoir-de-culte', 'fusil-de-sniper', 'couteau'],
    attaques: [
      { id: 'lame-de-pouvoir-de-culte', competence: 'Mêlée (Une main)', valeur: 65, degatsImprimes: 8, portee: 'immediate' },
      { id: 'fusil-de-sniper', competence: 'Tir (Arme longue)', valeur: 45, degatsImprimes: 8, portee: 'extreme' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 65, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'interrogator', page: 335, nomEn: 'Interrogator', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 30, F: 30, E: 40, Ag: 40, Int: 50, Per: 50, FM: 50, Soc: 40 },
    armure: 5, blessures: 16, critiques: 4, initiative: 9, resolution: 3,
    competences: { Vigilance: 60, Dextérité: 50, Discipline: 60, Endurance: 50, Intuition: 60, 'Logique (Enquête)': 60, Erudition: 60, Médecine: 60, Mêlée: 60, Présence: 60, 'Présence (Interrogatoire)': 70, Tir: 40, Rapport: 50 },
    armes: ['pistolet-a-aiguilles', 'couteau-de-pouvoir', 'grenade-suffocante'],
    attaques: [
      { id: 'pistolet-a-aiguilles', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 1, portee: 'moyenne' },
      { id: 'couteau-de-pouvoir', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 5, portee: 'immediate' },
      { id: 'grenade-suffocante', competence: 'Tir (Lancer)', valeur: 40, degatsImprimes: 0, portee: 'moyenne' }
    ]
  },
  {
    id: 'voidsman', page: 337, nomEn: 'Voidsman', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 30, F: 30, E: 30, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 25 },
    armure: 3, blessures: 12, critiques: 0, initiative: 8, resolution: 1,
    competences: { Athlétisme: 40, Navigation: 40, Pilotage: 50, Tir: 40, 'Tech (Ingénierie)': 40 },
    armes: ['pistolet-laser'],
    attaques: [
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 5, portee: 'moyenne' }
    ]
  },
  {
    id: 'armsman', page: 337, nomEn: 'Armsman', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 40, F: 25, E: 30, Ag: 30, Int: 30, Per: 40, FM: 40, Soc: 30 },
    armure: 1, blessures: 12, critiques: 0, initiative: 7, resolution: 2,
    competences: { Athlétisme: 30, 'Vigilance (Vue)': 50, Discipline: 50, 'Intuition (Humains)': 50, Navigation: 40, Pilotage: 50, Présence: 50, Tir: 50 },
    armes: ['fusil-de-combat', 'pistolet-laser'],
    attaques: [
      { id: 'fusil-de-combat', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'pistolet-laser', competence: 'Tir (Pistolet)', valeur: 50, degatsImprimes: 5, portee: 'moyenne' }
    ]
  },
  {
    id: 'voidship-captain', page: 338, nomEn: 'Voidship Captain', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 30, E: 40, Ag: 50, Int: 50, Per: 50, FM: 40, Soc: 50 },
    armure: 2, armureChampForce: '1d10', blessures: 15, critiques: 4, initiative: 10, resolution: 3,
    competences: { Vigilance: 60, Discipline: 50, 'Discipline (Sang-froid)': 60, 'Discipline (Peur)': 60, Intuition: 60, Logique: 60, Mêlée: 50, Navigation: 60, 'Navigation (Stellaire)': 70, Pilotage: 60, 'Pilotage (Vaisseau)': 70, 'Présence (Commandement)': 60, Tir: 50, 'Tir (Pistolet)': 60 },
    armes: ['pistolet-laser-hot-shot', 'epee'],
    attaques: [
      { id: 'pistolet-laser-hot-shot', competence: 'Tir (Pistolet)', valeur: 60, degatsImprimes: 8, portee: 'moyenne' },
      { id: 'epee', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 5, portee: 'immediate' }
    ]
  },
  {
    // p. 338 imprime MERCHANT TRADER (Élite), pas « Navigator » comme l'annonçait le brief.
    id: 'merchant-trader', page: 338, nomEn: 'Merchant Trader', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 50, Int: 40, Per: 50, FM: 30, Soc: 50 },
    armure: 0, armureChampForce: '1d10', blessures: 13, critiques: 1, initiative: 10, resolution: 1,
    competences: { 'Discipline (Sang-froid)': 50, Intuition: 60, Linguistique: 50, 'Logique (Évaluation)': 50, Erudition: 50, Navigation: 50, Présence: 60, Pilotage: 60, Rapport: 60, 'Rapport (Marchandage)': 70 },
    armes: ['revolver-automatique', 'epee-mono'],
    attaques: [
      { id: 'revolver-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'epee-mono', competence: 'Mêlée (Une main)', valeur: 30, degatsImprimes: 5, portee: 'immediate' }
    ]
  }
];

const ROLES = { troupe: 'troupe', elite: 'elite', chef: 'chef' };
const parId = new Map(BESTIAIRE_CORE_2.map(p => [p.id, p]));

test('exhaustivité p. 328-338 : les 13 statblocks relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(BESTIAIRE_CORE_2.length, 13, '13 statblocks sur p. 328-338');
  assert.deepEqual(BESTIAIRE_CORE_2.map(p => p.id), LIVRE.map(p => p.id));
  const pages = BESTIAIRE_CORE_2.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [329, 330, 331, 332, 334, 335, 337, 338]);
});

test('unicité des id et des noms anglais, slugs sans accents', () => {
  const ids = BESTIAIRE_CORE_2.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = BESTIAIRE_CORE_2.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  const idsArmes = Object.keys(ARMES_BESTIAIRE_CORE_2);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'id d’arme en double');
});

test('schéma de chaque profil : dossier PNJ ennemi, source dans la tranche, validation verte', () => {
  for (const p of BESTIAIRE_CORE_2) {
    assert.match(p.dossier, /^Livre de base \/ .+$/, `${p.id} : dossier`);
    assert.equal(p.kind, 'PNJ', `${p.id} : kind`);
    assert.equal(p.camp, 'ennemi', `${p.id} : camp`);
    assert.match(p.source, /^Livre de base p\. (32[89]|33[0-8])$/, `${p.id} : source dans p. 328-338`);
    assert.equal(typeof p.nom, 'string', `${p.id} : nom`);
    assert.ok(p.nom.length > 0 && !/[A-Z]{3,}/.test(p.nom), `${p.id} : nom en français attendu`);
    assert.equal(typeof p.traitsTexte, 'string', `${p.id} : traitsTexte`);
    assert.equal(typeof p.notes, 'string', `${p.id} : notes`);
    // Le cœur du lot : chaque profil doit passer validerProfil(normaliserProfil(p)) sans erreur.
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a))', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_2)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
    assert.match(a.source, /^Livre de base p\. (332|334|338)$/, `arme propre à la tranche p. 332/334/338 : ${a.id}`);
  }
  const idsProfil = BESTIAIRE_CORE_2.flatMap(p => p.armes);
  for (const id of idsProfil) {
    assert.ok(ARMES_BESTIAIRE_CORE_2[id] || ARMES_CORE[id], `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire sont bien absentes de l’armurerie de base.
  for (const id of Object.keys(ARMES_BESTIAIRE_CORE_2)) {
    assert.ok(!ARMES_CORE[id], `arme ${id} déjà présente dans l’armurerie de base`);
  }
});

test('chaque profil correspond au relevé page par page du livre (p. 328-338)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    assert.ok(p, `profil absent du catalogue : ${l.id} (${l.nomEn}, p. ${l.page})`);
    assert.equal(p.nomEn, l.nomEn, `${l.id} : nomEn`);
    assert.equal(p.role, ROLES[l.role], `${l.id} : role`);
    assert.equal(p.taille, l.taille, `${l.id} : taille`);
    assert.equal(p.vitesse, l.vitesse, `${l.id} : vitesse`);
    assert.deepEqual(p.carac, l.carac, `${l.id} : carac`);
    assert.deepEqual(p.competences, l.competences, `${l.id} : competences`);
    assert.equal(p.armure, l.armure, `${l.id} : armure (base imprimée)`);
    assert.equal(p.resolution ?? null, l.resolution, `${l.id} : resolution`);
    assert.equal(p.destinMax ?? null, l.destinMax ?? null, `${l.id} : destinMax (Foi sincère = 1)`);
    assert.deepEqual(p.armes, l.armes, `${l.id} : armes`);
    assert.equal(p.source, `Livre de base p. ${l.page}`, `${l.id} : source`);
    // Armure imprimée avec champ de force (« 1 + 1d10 », « 1d10 », « 2 + 1d10 », p. 316, 142).
    if (l.armureChampForce !== undefined) {
      assert.ok(p.champForce, `${l.id} : champForce attendu (armure « … + 1d10 » p. ${l.page})`);
      assert.equal(p.champForce.protection, l.armureChampForce, `${l.id} : protection du champ`);
    } else {
      assert.ok(p.champForce === undefined || p.champForce === null, `${l.id} : pas de champ de force attendu`);
    }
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
  // Pièges relevés : Sœur de bataille p. 332 (19 blessures imprimées au lieu de 21) et
  // Libre-marchand p. 338 (13 blessures imprimées au lieu de 12).
  assert.equal(parId.get('battle-sister').blessuresMaxFixe, 19);
  assert.equal(parId.get('merchant-trader').blessuresMaxFixe, 13);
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

test('module pur : 0 import externe et données gelées en profondeur', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/bestiaire-core-2.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'exportations nommées uniquement');
  assert.ok(Object.isFrozen(BESTIAIRE_CORE_2), 'BESTIAIRE_CORE_2 doit être gelé');
  assert.ok(Object.isFrozen(ARMES_BESTIAIRE_CORE_2), 'ARMES_BESTIAIRE_CORE_2 doit être gelé');
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_2)) {
    assert.ok(Object.isFrozen(a), `arme gelée : ${a.id}`);
    assert.ok(Object.isFrozen(a.traits), `traits gelés : ${a.id}`);
    for (const tr of a.traits) assert.ok(Object.isFrozen(tr), `trait gelé : ${a.id}/${tr.id}`);
  }
  // Gel profond (figer récursif, comme bestiaire-core-1.js) : aucun des 13 profils ni leurs
  // sous-objets (carac, competences, armes, armesProfil, champForce) ne doit rester modifiable.
  for (const p of BESTIAIRE_CORE_2) {
    assert.ok(Object.isFrozen(p), `profil gelé : ${p.id}`);
    assert.ok(Object.isFrozen(p.carac), `${p.id} : carac gelé`);
    assert.ok(Object.isFrozen(p.competences), `${p.id} : competences gelées`);
    assert.ok(Object.isFrozen(p.armes), `${p.id} : armes gelé`);
    assert.ok(Object.isFrozen(p.armesProfil), `${p.id} : armesProfil gelé`);
    for (const at of p.armesProfil) assert.ok(Object.isFrozen(at), `${p.id}/${at.id} : attaque gelée`);
    if (p.champForce) assert.ok(Object.isFrozen(p.champForce), `${p.id} : champForce gelé`);
  }
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des statblocks ;
  // « test », « psyker » et « Warp » sont aussi des mots français employés par le dépôt, exclus).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\binitiative\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  for (const p of BESTIAIRE_CORE_2) {
    for (const champ of ['traitsTexte', 'notes']) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(p[champ] ?? ''), `${p.id}.${champ} : reprise probable du texte anglais (${motif})`);
      }
    }
  }
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_2)) {
    for (const motif of extraitsInterdits) {
      assert.ok(!motif.test(a.resume ?? ''), `arme ${a.id}.resume : reprise probable du texte anglais (${motif})`);
    }
  }
});

test('Sœur de bataille : le pistolet bolter garde sa portée courte imprimée p. 332 (arme dédiée)', () => {
  const soeur = parId.get('battle-sister');
  // normaliserProfil ne conserve pas armesProfil : l’attaque résolue via `armes` doit garder
  // la portée imprimée du statblock, d’où une arme dédiée dans ARMES_BESTIAIRE_CORE_2.
  assert.ok(soeur.armes.includes('pistolet-bolter-soeur'), 'battle-sister : arme dédiée pistolet-bolter-soeur');
  const arme = ARMES_BESTIAIRE_CORE_2['pistolet-bolter-soeur'];
  assert.equal(arme.portee, 'courte', 'portée courte imprimée p. 332');
  assert.equal(ARMES_CORE['pistolet-bolter'].portee, 'moyenne', 'portée moyenne du tableau d’armes p. 132');
  assert.equal(arme.degatsBase, ARMES_CORE['pistolet-bolter'].degatsBase, 'mêmes dégâts que l’arme p. 132');
  assert.deepEqual(arme.traits.map(t => t.id), ARMES_CORE['pistolet-bolter'].traits.map(t => t.id), 'mêmes traits p. 332/132');
  const at = soeur.armesProfil.find(a => a.id === 'pistolet-bolter-soeur');
  assert.equal(at.portee, 'courte', 'armesProfil : portée courte p. 332');
  assert.match(soeur.notes, /p\. 132/, 'écart de portée noté dans notes');
});

test('Prêtre du Ministorum : spécialisation Haut Gothique 50 et Rosarius nommé, valeurs imprimées conservées', () => {
  const pretre = parId.get('ministorum-priest');
  // p. 332 imprime Linguistics (High Gothic) 50 : spécialisation distincte (p. 95), pas « Gothique ».
  assert.equal(pretre.competences['Linguistique (Haut Gothique)'], 50);
  assert.equal(pretre.competences['Linguistique (Gothique)'], undefined, 'pas de spécialisation « Gothique » imprimée');
  const n = normaliserProfil(pretre);
  assert.equal(seuilCompetence(n, 'Linguistique (Haut Gothique)', 'Int'), 50, 'seuil de la spécialisation = 50 (pas le repli Int 40)');
  // Armure « 1 + 1d10 » p. 332 conservée, mais le champ est nommé Rosarius (possessions p. 332) ;
  // coquille interne notée : un rosarius est une variante de champ de conversion 2d10/20 (p. 142).
  assert.equal(pretre.armure, 1);
  assert.equal(pretre.champForce.nom, 'Rosarius');
  assert.equal(pretre.champForce.protection, '1d10', 'valeur imprimée p. 332 conservée');
  assert.match(pretre.notes, /coquille/i);
  assert.match(pretre.notes, /p\. 142/);
});

test('traits corrigés p. 330 : Killing Zone à distance, Troupe de choc Intermédiaire (+0), Exécution sommaire', () => {
  const scion = parId.get('tempestus-scion');
  // « who make a Ranged Attack » p. 330 : le +1 DR ne s’applique qu’aux attaques à distance.
  assert.match(scion.traitsTexte, /les autres Scions Tempestus qui font une attaque à distance contre la même cible/);
  // « Challenging (+0) » p. 330 = Intermédiaire (+0) ; Difficile vaut -10 (regles.js).
  assert.match(scion.traitsTexte, /test Intermédiaire \(\+0\) de Discipline \(Peur\)/);
  assert.doesNotMatch(scion.traitsTexte, /Difficile \(\+0\)/);
  const commissar = parId.get('commissar');
  // « an NPC of the Commissar » / « makes a roll on the Perils of the Warp Table » p. 330.
  assert.match(commissar.traitsTexte, /un PNJ sous ses ordres à courte portée qui échoue un test de Discipline ou fait un jet sur la table des Périls du Warp/);
});

test('Interrogateur : la note de la grenade suffocante est dans notes (Endurance (Résistance), entrée/début de tour, 3 rounds)', () => {
  const inter = parId.get('interrogator');
  const g = inter.armesProfil.find(a => a.id === 'grenade-suffocante');
  assert.equal(g.degatsBase, 0, '« — » p. 335 = 0 dégât');
  assert.equal(g.note, undefined, 'la note de zone est déplacée dans notes');
  assert.match(inter.notes, /Endurance \(Résistance\)/, 'test ardu (-20) d’Endurance (Résistance) p. 335');
  assert.match(inter.notes, /entre ou commence son tour dans la zone pendant les 3 prochains rounds/);
});
