// Imperium Maledictum : bestiaire Core Book tranche 4 (lot I24) — 11 statblocks des pages
// 347 à 354 (menaces xenos p. 348-349 : Aeldari Ranger, Drukhari Kabalite Warrior, Purestrain
// Genestealer, Kroot Mercenary ; démons du Chaos p. 351-354 : Nurgling, Bloodletter, Plaguebearer,
// Daemonette, Pink Horror, Blue Horror, Brimstone Horror). Rien n'est inventé : chaque valeur
// de contrôle ci-dessous a été relevée à la main sur la page citée de core.txt / core.raw.txt
// (page PDF = page imprimée, décalage 0 ; les statblocks sont lus dans le .raw.txt, un champ
// par ligne).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BESTIAIRE_CORE_4, ARMES_BESTIAIRE_CORE_4 } from '../../../imperium/donnees/bestiaire-core-4.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, critiquesMax, initiativeDe } from '../../../imperium/regles.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque statblock de p. 347-354 : page, nom anglais imprimé, rôle
 * (Troop/Elite -> troupe/elite, p. 317), taille (Medium/Small), vitesse (Normal/Slow/Fast),
 * les 9 caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure (partie fixe imprimée devant
 * le 1d5 des démons), blessures, blessures critiques, initiative, résolution, compétences
 * imprimées, armes (ids) et attaques imprimées (dégâts imprimés, bonus de F inclus pour la
 * mêlée, p. 316).
 */
const LIVRE = [
  {
    id: 'aeldari-ranger', page: 348, nomEn: 'Aeldari Ranger', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 30, CT: 60, F: 30, E: 30, Ag: 50, Int: 40, Per: 40, FM: 50, Soc: 20 },
    armure: 4, blessures: 14, critiques: 1, initiative: 9, resolution: 2,
    competences: { Athlétisme: 40, Vigilance: 50, 'Vigilance (Vue)': 60, 'Vigilance (Psyniscience)': 60, Endurance: 40, Intuition: 50, Mêlée: 40, Navigation: 50, 'Navigation (Surface)': 60, Tir: 60, 'Tir (Arme longue)': 80, Réflexes: 70, Discrétion: 70 },
    armes: ['fusil-long-aeldari', 'pistolet-shuriken'],
    attaques: [
      { id: 'fusil-long-aeldari', competence: 'Tir (Arme longue)', valeur: 70, degatsImprimes: 9, portee: 'extreme' },
      { id: 'pistolet-shuriken', competence: 'Tir (Pistolet)', valeur: 60, degatsImprimes: 6, portee: 'moyenne' }
    ]
  },
  {
    id: 'drukhari-kabalite-warrior', page: 348, nomEn: 'Drukhari Kabalite Warrior', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 55, CT: 40, F: 40, E: 30, Ag: 40, Int: 30, Per: 40, FM: 40, Soc: 20 },
    armure: 5, blessures: 14, critiques: 1, initiative: 8, resolution: 2,
    competences: { Athlétisme: 50, 'Endurance (Douleur)': 40, Intuition: 50, Mêlée: 60, 'Mêlée (Une main)': 75, Présence: 50, 'Présence (Interrogatoire)': 60, Tir: 60, Réflexes: 50, 'Rapport (Tromperie)': 30 },
    armes: ['fusil-splinter', 'couteau-kabalite'],
    attaques: [
      { id: 'fusil-splinter', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 4, portee: 'longue' },
      { id: 'couteau-kabalite', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'genesteler-pur', page: 349, nomEn: 'Purestrain Genestealer', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 60, CT: 10, F: 50, E: 60, Ag: 60, Int: 10, Per: 30, FM: 30, Soc: 10 },
    armure: 2, blessures: 20, critiques: 1, initiative: 10, resolution: 2,
    competences: { Athlétisme: 60, Vigilance: 50, Intuition: 50, Mêlée: 70, Réflexes: 70 },
    armes: ['griffes-et-ergots'],
    attaques: [
      { id: 'griffes-et-ergots', competence: 'Mêlée (Mains nues)', valeur: 70, degatsImprimes: 5, portee: 'immediate' }
    ]
  },
  {
    id: 'kroot-mercenaire', page: 349, nomEn: 'Kroot Mercenary', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 40, E: 30, Ag: 40, Int: 25, Per: 40, FM: 35, Soc: 20 },
    armure: 1, blessures: 11, critiques: 1, initiative: 8, resolution: 2,
    competences: { Athlétisme: 50, Vigilance: 50, Endurance: 40, Intuition: 50, Linguistique: 40, Mêlée: 50, 'Navigation (Surface)': 40, Tir: 50, Discrétion: 50 },
    armes: ['fusil-kroot', 'lames-de-fusil-kroot'],
    attaques: [
      { id: 'fusil-kroot', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 7, portee: 'longue' },
      { id: 'lames-de-fusil-kroot', competence: 'Mêlée (Deux mains)', valeur: 50, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'nurgling', page: 351, nomEn: 'Nurgling', role: 'troupe', taille: 'petite', vitesse: 'normale',
    carac: { CC: 20, CT: 10, F: 10, E: 20, Ag: 20, Int: 10, Per: 20, FM: 20, Soc: 10 },
    armure: 0, armureImprimee: '1d5', blessures: 7, critiques: 0, initiative: 4, resolution: 1,
    competences: { Mêlée: 30 },
    armes: ['griffes-et-dents-maladives'],
    attaques: [
      { id: 'griffes-et-dents-maladives', competence: 'Mêlée (Mains nues)', valeur: 30, degatsImprimes: 1, portee: 'immediate' }
    ]
  },
  {
    id: 'sanguinaire', page: 351, nomEn: 'Bloodletter', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 70, CT: 10, F: 60, E: 50, Ag: 40, Int: 10, Per: 40, FM: 40, Soc: 10 },
    armure: 2, armureImprimee: '2 + 1d5', blessures: 20, critiques: 1, initiative: 8, resolution: 3,
    competences: { Mêlée: 80 },
    armes: ['lame-des-enfers'],
    attaques: [
      { id: 'lame-des-enfers', competence: 'Mêlée (Deux mains)', valeur: 80, degatsImprimes: 10, portee: 'immediate' }
    ]
  },
  {
    id: 'portepeste', page: 352, nomEn: 'Plaguebearer', role: 'elite', taille: 'moyenne', vitesse: 'lente',
    carac: { CC: 30, CT: 10, F: 50, E: 70, Ag: 10, Int: 20, Per: 20, FM: 40, Soc: 20 },
    armure: 3, armureImprimee: '3 + 1d5', blessures: 23, critiques: 1, initiative: 3, resolution: 3,
    competences: { Endurance: 80, Médecine: 30, Mêlée: 40 },
    armes: ['epee-de-peste'],
    attaques: [
      { id: 'epee-de-peste', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 8, portee: 'immediate' }
    ]
  },
  {
    id: 'demonette', page: 352, nomEn: 'Daemonette', role: 'elite', taille: 'moyenne', vitesse: 'rapide',
    carac: { CC: 40, CT: 10, F: 30, E: 30, Ag: 60, Int: 40, Per: 60, FM: 40, Soc: 60 },
    armure: 1, armureImprimee: '1 + 1d5', blessures: 13, critiques: 1, initiative: 16, resolution: 3,
    competences: { Athlétisme: 40, Vigilance: 70, 'Vigilance (Vue)': 80, 'Vigilance (Odorat)': 80, 'Vigilance (Ouïe)': 80, 'Vigilance (Goût)': 80, 'Vigilance (Toucher)': 80, Endurance: 40, 'Endurance (Douleur)': 50, Linguistique: 50, 'Linguistique (Interdit)': 60, Mêlée: 50, 'Mêlée (Mains nues)': 60, Présence: 70, Rapport: 70, 'Rapport (Charme)': 80, 'Rapport (Tromperie)': 80, Réflexes: 70 },
    armes: ['griffes-perforantes'],
    attaques: [
      { id: 'griffes-perforantes', competence: 'Mêlée (Mains nues)', valeur: 60, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'horreur-rose', page: 353, nomEn: 'Pink Horror', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 30, E: 30, Ag: 30, Int: 70, Per: 30, FM: 70, Soc: 20 },
    armure: 2, armureImprimee: '2 + 1d5', blessures: 16, critiques: 1, initiative: 6, resolution: 3,
    competences: { Vigilance: 40, Intuition: 40, Linguistique: 80, Erudition: 80, 'Maîtrise psychique': 80, Tir: 50 },
    armes: ['flammes-coruscantes', 'griffes-demoniaques'],
    attaques: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 50, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 40, degatsImprimes: 3, portee: 'immediate' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 80, degatsImprimes: 9, portee: 'moyenne', warpRating: 2 }
    ],
    psyker: true
  },
  {
    id: 'horreur-bleue', page: 354, nomEn: 'Blue Horror', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 20, E: 20, Ag: 20, Int: 50, Per: 20, FM: 50, Soc: 20 },
    armure: 1, armureImprimee: '1 + 1d5', blessures: 12, critiques: 1, initiative: 4, resolution: 2,
    competences: { Vigilance: 30, Intuition: 30, Linguistique: 60, Erudition: 60, 'Maîtrise psychique': 60, Tir: 40 },
    armes: ['flammes-coruscantes', 'griffes-demoniaques'],
    attaques: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 40, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 30, degatsImprimes: 2, portee: 'immediate' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 60, degatsImprimes: 7, portee: 'moyenne', warpRating: 2 }
    ],
    psyker: true
  },
  {
    id: 'horreur-de-soufre', page: 354, nomEn: 'Brimstone Horror', role: 'troupe', taille: 'petite', vitesse: 'normale',
    carac: { CC: 20, CT: 20, F: 10, E: 10, Ag: 10, Int: 30, Per: 10, FM: 30, Soc: 10 },
    armure: 0, armureImprimee: '1d5', blessures: 6, critiques: 0, initiative: 2, resolution: 1,
    competences: { Vigilance: 20, Intuition: 20, Linguistique: 40, Erudition: 40, 'Maîtrise psychique': 40, Tir: 30 },
    armes: ['flammes-coruscantes', 'griffes-demoniaques'],
    attaques: [
      { id: 'flammes-coruscantes', competence: 'Tir (Lancer)', valeur: 30, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'griffes-demoniaques', competence: 'Mêlée (Mains nues)', valeur: 20, degatsImprimes: 1, portee: 'immediate' },
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 40, degatsImprimes: 5, portee: 'moyenne', warpRating: 2 }
    ],
    psyker: true
  }
];

const ROLES = { troupe: 'troupe', elite: 'elite' };
const parId = new Map(BESTIAIRE_CORE_4.map(p => [p.id, p]));

test('exhaustivité p. 347-354 : les 11 statblocks relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(BESTIAIRE_CORE_4.length, 11, '11 statblocks sur p. 347-354');
  assert.deepEqual(BESTIAIRE_CORE_4.map(p => p.id), LIVRE.map(p => p.id));
  const pages = BESTIAIRE_CORE_4.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  assert.deepEqual(pages, [348, 348, 349, 349, 351, 351, 352, 352, 353, 354, 354]);
});

test('unicité des id et des noms anglais, slugs sans accents', () => {
  const ids = BESTIAIRE_CORE_4.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = BESTIAIRE_CORE_4.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  const idsArmes = Object.keys(ARMES_BESTIAIRE_CORE_4);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'id d’arme en double');
});

test('schéma de chaque profil : dossier PNJ ennemi, source dans la tranche, validation verte', () => {
  for (const p of BESTIAIRE_CORE_4) {
    assert.match(p.dossier, /^Livre de base \/ .+$/, `${p.id} : dossier`);
    assert.equal(p.kind, 'PNJ', `${p.id} : kind`);
    assert.equal(p.camp, 'ennemi', `${p.id} : camp`);
    assert.match(p.source, /^Livre de base p\. (34[89]|35[0-4])$/, `${p.id} : source dans p. 348-354`);
    assert.equal(typeof p.nom, 'string', `${p.id} : nom`);
    assert.ok(p.nom.length > 0 && !/[A-Z]{3,}/.test(p.nom), `${p.id} : nom en français attendu`);
    assert.equal(typeof p.traitsTexte, 'string', `${p.id} : traitsTexte`);
    assert.equal(typeof p.notes, 'string', `${p.id} : notes`);
    // Le cœur du lot : chaque profil doit passer validerProfil(normaliserProfil(p)) sans erreur.
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a))', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_4)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
    assert.match(a.source, /^Livre de base p\. (348|349|351|352|353-354)$/, `arme propre à la tranche p. 348-354 : ${a.id}`);
  }
  const idsProfil = BESTIAIRE_CORE_4.flatMap(p => p.armes);
  for (const id of idsProfil) {
    assert.ok(ARMES_BESTIAIRE_CORE_4[id] || ARMES_CORE[id], `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire sont bien absentes de l’armurerie de base.
  for (const id of Object.keys(ARMES_BESTIAIRE_CORE_4)) {
    assert.ok(!ARMES_CORE[id], `arme ${id} déjà présente dans l’armurerie de base`);
  }
});

test('chaque profil correspond au relevé page par page du livre (p. 347-354)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    assert.ok(p, `profil absent du catalogue : ${l.id} (${l.nomEn}, p. ${l.page})`);
    assert.equal(p.nomEn, l.nomEn, `${l.id} : nomEn`);
    assert.equal(p.role, ROLES[l.role], `${l.id} : role`);
    assert.equal(p.taille, l.taille, `${l.id} : taille`);
    assert.equal(p.vitesse, l.vitesse, `${l.id} : vitesse`);
    assert.deepEqual(p.carac, l.carac, `${l.id} : carac`);
    assert.deepEqual(p.competences, l.competences, `${l.id} : competences`);
    assert.equal(p.armure, l.armure, `${l.id} : armure (partie fixe imprimée devant le 1d5)`);
    assert.equal(p.resolution ?? null, l.resolution, `${l.id} : resolution`);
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
  // Pièges relevés p. 349, 352, 354 : Genesteler initiative 10 (au lieu de 9), Kroot 11 blessures
  // (au lieu de 13), Démonette initiative 16 (12 + 4 du trait Vivacité argentée inclus),
  // Horreur bleue 12 blessures (au lieu de 11).
  assert.equal(parId.get('genesteler-pur').initiativeFixe, 10);
  assert.equal(parId.get('kroot-mercenaire').blessuresMaxFixe, 11);
  assert.equal(parId.get('demonette').initiativeFixe, 16);
  assert.equal(parId.get('horreur-bleue').blessuresMaxFixe, 12);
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
      if (at.warpRating !== undefined) assert.equal(a.warpRating, at.warpRating, `${l.id}/${at.id} : Warp Rating`);
    }
  }
});

test('psykers démoniaques (horreurs de Tzeentch) : Châtiment connu, pas de Seuil Warp', () => {
  const idsPouvoirs = new Set([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2].map(p => p.id));
  assert.ok(idsPouvoirs.has('chatiment'), 'Châtiment (Smite) présent dans les catalogues de pouvoirs');
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    if (!l.psyker) {
      assert.ok(p.psyker === undefined || p.psyker === null, `${l.id} : pas de champ psyker attendu`);
      continue;
    }
    assert.ok(p.psyker, `${l.id} : psyker attendu (p. ${l.page})`);
    assert.equal(p.psyker.assermente, false, `${l.id} : pas assermenté (démon, p. ${l.page})`);
    assert.equal(p.psyker.seuilWarpBonus, null, `${l.id} : pas de Seuil Warp (démon, p. ${l.page})`);
    assert.deepEqual(p.psyker.pouvoirs, ['chatiment'], `${l.id} : connaît seulement Châtiment (p. ${l.page})`);
    for (const id of p.psyker.pouvoirs) assert.ok(idsPouvoirs.has(id), `${l.id} : pouvoir inconnu des catalogues : ${id}`);
  }
});

test('armures en dés des démons : partie fixe dans le champ armure, 1d5 décrit dans les traits et notes', () => {
  for (const l of LIVRE) {
    if (l.armureImprimee === undefined) continue;
    const p = parId.get(l.id);
    const fixe = Number(String(l.armureImprimee).split('+')[0].trim()) || 0;
    assert.equal(p.armure, fixe, `${l.id} : armure = partie fixe de « ${l.armureImprimee} » (p. ${l.page})`);
    assert.match(p.traitsTexte, /1d5/, `${l.id} : le jet de dé 1d5 est décrit dans traitsTexte (p. ${l.page})`);
    assert.match(p.notes, /1d5/, `${l.id} : l’armure imprimée « ${l.armureImprimee} » est rappelée dans notes (p. ${l.page})`);
  }
  // Relevé exact : Nurgling et Horreur de soufre « 1d5 » (armure 0), Sanguinaire « 2 + 1d5 »,
  // Portepeste « 3 + 1d5 », Démonette et Horreur bleue « 1 + 1d5 », Horreur rose « 2 + 1d5 ».
  assert.equal(parId.get('nurgling').armure, 0);
  assert.equal(parId.get('horreur-de-soufre').armure, 0);
  assert.equal(parId.get('sanguinaire').armure, 2);
  assert.equal(parId.get('portepeste').armure, 3);
  assert.equal(parId.get('demonette').armure, 1);
  assert.equal(parId.get('horreur-bleue').armure, 1);
  assert.equal(parId.get('horreur-rose').armure, 2);
});

test('module pur : 0 import externe et données gelées', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/bestiaire-core-4.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'exportations nommées uniquement');
  assert.ok(Object.isFrozen(BESTIAIRE_CORE_4), 'BESTIAIRE_CORE_4 doit être gelé');
  assert.ok(Object.isFrozen(ARMES_BESTIAIRE_CORE_4), 'ARMES_BESTIAIRE_CORE_4 doit être gelé');
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_4)) assert.ok(Object.isFrozen(a), `arme gelée : ${a.id}`);
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des statblocks ;
  // « test », « psyker » et « Warp » sont aussi des mots français employés par le dépôt, exclus).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\binitiative\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  for (const p of BESTIAIRE_CORE_4) {
    for (const champ of ['traitsTexte', 'notes']) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(p[champ] ?? ''), `${p.id}.${champ} : reprise probable du texte anglais (${motif})`);
      }
    }
  }
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_4)) {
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
  verifierGele(BESTIAIRE_CORE_4, 'BESTIAIRE_CORE_4');
  verifierGele(ARMES_BESTIAIRE_CORE_4, 'ARMES_BESTIAIRE_CORE_4');
  for (const p of BESTIAIRE_CORE_4) {
    // Les sous-structures d'un profil (carac, competences, armes, armesProfil, psyker) sont gelées aussi.
    assert.ok(Object.isFrozen(p.carac) && Object.isFrozen(p.competences) && Object.isFrozen(p.armes) && Object.isFrozen(p.armesProfil), `${p.id} : sous-structures gelées`);
    for (const a of p.armesProfil) assert.ok(Object.isFrozen(a), `${p.id} : attaque gelée`);
    if (p.psyker) {
      assert.ok(Object.isFrozen(p.psyker) && Object.isFrozen(p.psyker.pouvoirs), `${p.id} : psyker gelé`);
    }
  }
});

test('traits et notes des profils xenos et démons : paraphrases fidèles aux pages citées', () => {
  // Aeldari Ranger p. 348 : cape caméléoline (avantage Discrétion sans se déplacer), sensibilité
  // psychique, tireur d’élite (+1 DR en Viser).
  const ranger = parId.get('aeldari-ranger').traitsTexte;
  assert.match(ranger, /Cape caméléoline/, 'ranger : cape caméléoline');
  assert.match(ranger, /Psyniscience/, 'ranger : sensibilité psychique (Psyniscience)');
  assert.match(ranger, /Viser/, 'ranger : tireur d’élite, action Viser');
  // Drukhari p. 348 : maître d’armes (Pénétrant +1 arme tranchante) et table 1d10 de la douleur.
  const drukhari = parId.get('drukhari-kabalite-warrior').traitsTexte;
  assert.match(drukhari, /Maître d’armes/, 'drukhari : maître d’armes');
  assert.match(drukhari, /Puissance tirée de la douleur/, 'drukhari : puissance tirée de la douleur');
  assert.match(drukhari, /1d10/, 'drukhari : table 1d10');
  // Genesteler p. 349 : esprit-ruche +1 résolution.
  assert.match(parId.get('genesteler-pur').traitsTexte, /Esprit-ruche.*\+1/, 'genesteler : esprit-ruche');
  // Kroot p. 349 : embuscade et +1 armure grâce au couvert.
  const kroot = parId.get('kroot-mercenaire').traitsTexte;
  assert.match(kroot, /Embuscade/, 'kroot : embuscade');
  assert.match(kroot, /\+1 armure grâce au couvert/, 'kroot : chasseur discret');
  // Nurgling p. 351 : résilience dégoûtante, démon mineur (1d5), fauteurs de troubles, corruption.
  const nurgling = parId.get('nurgling').traitsTexte;
  assert.match(nurgling, /Résilience dégoûtante/, 'nurgling : résilience dégoûtante');
  assert.match(nurgling, /Démon mineur : à chaque attaque subie, lancer 1d5/, 'nurgling : démon mineur 1d5');
  assert.match(nurgling, /Fauteurs de troubles/, 'nurgling : fauteurs de troubles');
  assert.match(nurgling, /Source de corruption/, 'nurgling : source de corruption');
  // Sanguinaire p. 351 : ferocité inarrêtable (charge).
  assert.match(parId.get('sanguinaire').traitsTexte, /Férocité inarrêtable.*charge/i, 'sanguinaire : férocité inarrêtable');
  // Horreurs p. 353-354 : nier le sorcier, forme éphémère, division.
  for (const id of ['horreur-rose', 'horreur-bleue', 'horreur-de-soufre']) {
    assert.match(parId.get(id).traitsTexte, /Nier le sorcier/, `${id} : nier le sorcier`);
    assert.match(parId.get(id).traitsTexte, /Forme éphémère/, `${id} : forme éphémère`);
    assert.match(parId.get(id).traitsTexte, /Démon mineur/, `${id} : démon mineur`);
  }
  assert.match(parId.get('horreur-rose').traitsTexte, /2 horreurs bleues/, 'horreur rose : division en 2 horreurs bleues');
  assert.match(parId.get('horreur-bleue').traitsTexte, /2 horreurs de soufre/, 'horreur bleue : division en 2 horreurs de soufre');
  // Démonette p. 352 : vivacité argentée (+4 inclus dans le 16 imprimé).
  assert.match(parId.get('demonette').traitsTexte, /Vivacité argentée.*16/, 'démonette : vivacité argentée');
});
