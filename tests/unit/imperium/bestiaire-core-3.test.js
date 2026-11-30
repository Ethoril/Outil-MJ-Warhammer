// Imperium Maledictum : bestiaire Core Book tranche 3 (lot I23) — 11 statblocks des pages
// 339 à 346 (Citoyens et Infractionnistes p. 339-342 : Imperial Citizen, Dreg, Ganger, Smuggler,
// Bounty Hunter, Gang Leader ; Hérétiques p. 343-346 : Cultist, Accursed Cultist, Chaos Spawn,
// Cult Leader, Rogue Psyker). Rien n'est inventé : chaque valeur de contrôle ci-dessous
// a été relevée à la main sur la page citée de core.txt / core.raw.txt (page PDF = page imprimée,
// décalage 0 ; les statblocks sont lus dans le .raw.txt, un champ par ligne).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BESTIAIRE_CORE_3, ARMES_BESTIAIRE_CORE_3 } from '../../../imperium/donnees/bestiaire-core-3.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, critiquesMax, initiativeDe } from '../../../imperium/regles.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { POUVOIRS_CORE_1 } from '../../../imperium/donnees/pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from '../../../imperium/donnees/pouvoirs-core-2.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque statblock de p. 339-346 : page, nom anglais imprimé, rôle
 * (Troop/Elite/Leader -> troupe/elite/chef, p. 317), taille (Medium/Large), vitesse (Normal),
 * les 9 caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures,
 * blessures critiques, initiative, résolution, compétences imprimées,
 * armes (ids) et attaques imprimées (dégâts imprimés, bonus de F inclus pour la mêlée, p. 316).
 */
const LIVRE = [
  {
    id: 'imperial-citizen', page: 340, nomEn: 'Imperial Citizen', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 30, Soc: 30 },
    armure: 0, blessures: 12, critiques: 0, initiative: 6, resolution: 1,
    competences: { Athlétisme: 40, Dextérité: 40, Erudition: 35 },
    armes: ['mains-nues-citoyen'],
    attaques: [
      { id: 'mains-nues-citoyen', competence: 'Mêlée (Mains nues)', valeur: 30, degatsImprimes: 1, portee: 'immediate' } // « 1 Damage. Ineffective. » : 1 dégât fixe, sans bonus de F
    ]
  },
  {
    id: 'dreg', page: 340, nomEn: 'Dreg', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 30, F: 30, E: 40, Ag: 30, Int: 20, Per: 30, FM: 20, Soc: 20 },
    armure: 0, blessures: 13, critiques: 0, initiative: 6, resolution: 1,
    competences: { Athlétisme: 40, Vigilance: 40, Discrétion: 40 },
    armes: ['revolver-automatique', 'couteau'],
    attaques: [
      { id: 'revolver-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'ganger', page: 340, nomEn: 'Ganger', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 40, Int: 20, Per: 30, FM: 20, Soc: 20 },
    armure: 2, blessures: 13, critiques: 0, initiative: 7, resolution: 1,
    competences: { Mêlée: 40, Présence: 40, Tir: 40, Discrétion: 50 },
    armes: ['fusil-automatique', 'pistolet-automatique-lourd', 'couteau'],
    attaques: [
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 40, degatsImprimes: 6, portee: 'longue' },
      { id: 'pistolet-automatique-lourd', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 6, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'smuggler', page: 341, nomEn: 'Smuggler', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 35, CT: 35, F: 30, E: 40, Ag: 50, Int: 30, Per: 50, FM: 20, Soc: 50 },
    armure: 1, armureImprimee: '1+1d10', blessures: 13, critiques: 1, initiative: 10, resolution: 2,
    competences: { Vigilance: 60, 'Discipline (Sang-froid)': 30, Linguistique: 40, 'Logique (Évaluation)': 40, Mêlée: 40, Tir: 40, Rapport: 60, Discrétion: 60 },
    armes: ['electro-matraque', 'revolver-silencieux'],
    attaques: [
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 5, portee: 'immediate' },
      { id: 'revolver-silencieux', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 6, portee: 'moyenne' }
    ]
  },
  {
    id: 'bounty-hunter', page: 342, nomEn: 'Bounty Hunter', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 50, F: 40, E: 50, Ag: 40, Int: 30, Per: 50, FM: 30, Soc: 30 },
    armure: 2, blessures: 17, critiques: 1, initiative: 9, resolution: 3,
    competences: { Athlétisme: 50, Vigilance: 60, 'Intuition (Humains)': 60, 'Logique (Enquête)': 50, 'Navigation (Pistage)': 50, Présence: 40, 'Rapport (Questionnement)': 50 },
    armes: ['epee-tronconneuse', 'electro-matraque', 'fusil-automatique', 'toilleur'],
    attaques: [
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 7, portee: 'immediate' },
      { id: 'electro-matraque', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 6, portee: 'immediate' },
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 6, portee: 'longue' },
      { id: 'toilleur', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 0, portee: 'moyenne' } // dégâts « — » imprimés
    ]
  },
  {
    id: 'gang-leader', page: 342, nomEn: 'Gang Leader', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 50, F: 50, E: 50, Ag: 50, Int: 30, Per: 30, FM: 40, Soc: 40 },
    armure: 2, blessures: 19, critiques: 5, initiative: 8, resolution: 2,
    competences: { Athlétisme: 60, Vigilance: 40, Discipline: 50, Intuition: 50, Mêlée: 60, Présence: 50, Tir: 60 },
    armes: ['arme-lourde', 'couteau', 'canon-a-main', 'bombe-incendiaire'],
    attaques: [
      { id: 'arme-lourde', competence: 'Mêlée (Deux mains)', valeur: 60, degatsImprimes: 9, portee: 'immediate' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 5, portee: 'immediate' },
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 60, degatsImprimes: 8, portee: 'moyenne' },
      { id: 'bombe-incendiaire', competence: 'Tir (Lancer)', valeur: 60, degatsImprimes: 0, portee: 'moyenne' } // dégâts « — » imprimés
    ]
  },
  {
    id: 'cultist', page: 344, nomEn: 'Cultist', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 30, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 30, Soc: 30 },
    armure: 1, blessures: 12, critiques: 0, initiative: 6, resolution: 1,
    competences: { 'Linguistique (Interdit)': 40, 'Erudition (Interdit)': 40, Mêlée: 40, Présence: 40, Tir: 40, 'Rapport (Tromperie)': 40, Discrétion: 40 },
    armes: ['fusil-automatique', 'pistolet-automatique', 'epee', 'couteau'],
    attaques: [
      { id: 'fusil-automatique', competence: 'Tir (Arme longue)', valeur: 40, degatsImprimes: 6, portee: 'longue' },
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'epee', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 5, portee: 'immediate' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'accursed-cultist', page: 344, nomEn: 'Accursed Cultist', role: 'troupe', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 50, CT: 30, F: 30, E: 30, Ag: 30, Int: 30, Per: 30, FM: 25, Soc: 25 },
    armure: 2, blessures: 11, critiques: 0, initiative: 6, resolution: 1,
    competences: { Vigilance: 40, 'Linguistique (Interdit)': 40, 'Erudition (Interdit)': 40, 'Mêlée (Mains nues)': 60, Présence: 30, Discrétion: 40 },
    armes: ['pistolet-automatique', 'griffes-warp', 'tentacule-flagellant'],
    attaques: [
      { id: 'pistolet-automatique', competence: 'Tir (Pistolet)', valeur: 30, degatsImprimes: 5, portee: 'moyenne' },
      { id: 'griffes-warp', competence: 'Mêlée (Mains nues)', valeur: 60, degatsImprimes: 3, portee: 'immediate' },
      { id: 'tentacule-flagellant', competence: 'Mêlée (Mains nues)', valeur: 60, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'chaos-spawn', page: 345, nomEn: 'Chaos Spawn', role: 'elite', taille: 'grande', vitesse: 'normale',
    carac: { CC: 50, CT: 10, F: 90, E: 90, Ag: 20, Int: 10, Per: 10, FM: 10, Soc: 10 },
    armure: 2, blessures: 14, critiques: 1, initiative: 3, resolution: 1,
    competences: { Vigilance: 20, Intuition: 20, Réflexes: 30 },
    armes: ['mutations-hideuses'],
    attaques: [
      { id: 'mutations-hideuses', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 9, portee: 'immediate' }
    ],
    vitesseImprimee: '—' // tiret imprimé p. 345 (voir Mouvement muté : 1d10 chaque tour)
  },
  {
    id: 'cult-leader', page: 346, nomEn: 'Cult Leader', role: 'chef', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 40, E: 50, Ag: 40, Int: 40, Per: 40, FM: 50, Soc: 50 },
    armure: 2, blessures: 19, critiques: 5, initiative: 8, resolution: 3,
    competences: { Vigilance: 50, Discipline: 60, 'Discipline (Peur)': 70, Endurance: 60, Intuition: 50, 'Linguistique (Interdit)': 50, 'Erudition (Interdit)': 50, Mêlée: 50, 'Mêlée (Une main)': 60, Présence: 60, 'Présence (Intimidation)': 70, 'Présence (Commandement)': 70, 'Rapport (Tromperie)': 60, Discrétion: 50 },
    armes: ['epee-tronconneuse', 'couteau', 'canon-a-main'],
    attaques: [
      { id: 'epee-tronconneuse', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 7, portee: 'immediate' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 60, degatsImprimes: 4, portee: 'immediate' },
      { id: 'canon-a-main', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 8, portee: 'moyenne' }
    ]
  },
  {
    id: 'rogue-psyker', page: 346, nomEn: 'Rogue Psyker', role: 'elite', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 25, CT: 25, F: 30, E: 30, Ag: 40, Int: 30, Per: 40, FM: 50, Soc: 30 },
    armure: 1, blessures: 14, critiques: 1, initiative: 8, resolution: 2,
    competences: { Vigilance: 50, 'Vigilance (Psyniscience)': 60, Endurance: 40, Intuition: 50, 'Linguistique (Interdit)': 40, 'Erudition (Interdit)': 40, 'Maîtrise psychique': 60 },
    armes: ['baton-du-chaos', 'pistolet-laser-renegat'],
    attaques: [
      { id: 'chatiment', competence: 'Maîtrise psychique', valeur: 60, degatsImprimes: 7, portee: 'moyenne' }, // 7 + DR, ignore l’armure, Warp Rating 2
      { id: 'baton-du-chaos', competence: 'Mêlée (Deux mains)', valeur: 25, degatsImprimes: 5, portee: 'immediate' }, // 5 + Charge Warp + DR imprimés (hors Charge Warp)
      { id: 'pistolet-laser-renegat', competence: 'Tir (Pistolet)', valeur: 25, degatsImprimes: 5, portee: 'moyenne' } // p. 346 : Rapprochée, Bruyant, Fiable seulement, sans Rafale (écart avec le tableau p. 132)
    ],
    seuilWarp: 5,
    assermente: false,
    pouvoirs: ['convocation-de-la-vermine', 'presence-angoissante', 'levitation', 'mauvais-presage', 'malefice', 'nova', 'chatiment', 'affliction', 'eclair-vital', 'hemorragie', 'sangsue-de-vie', 'fletrissement', 'interroger-le-warp', 'regard-de-voyance', 'tordre-le-destin', 'gate-of-infinity', 'vortex-of-doom', 'compel', 'dominate', 'mental-interrogation', 'psychic-shriek', 'terrifying-visions']
  }
];

const ROLES = { troupe: 'troupe', elite: 'elite', chef: 'chef' };
const parId = new Map(BESTIAIRE_CORE_3.map(p => [p.id, p]));

test('exhaustivité p. 339-346 : les 11 statblocks relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(BESTIAIRE_CORE_3.length, 11, '11 statblocks sur p. 339-346');
  assert.deepEqual(BESTIAIRE_CORE_3.map(p => p.id), LIVRE.map(p => p.id));
  const pages = BESTIAIRE_CORE_3.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [340, 341, 342, 344, 345, 346]);
});

test('unicité des id et des noms anglais, slugs sans accents', () => {
  const ids = BESTIAIRE_CORE_3.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = BESTIAIRE_CORE_3.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  const idsArmes = Object.keys(ARMES_BESTIAIRE_CORE_3);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'id d’arme en double');
});

test('schéma de chaque profil : dossier PNJ ennemi, source dans la tranche, validation verte', () => {
  for (const p of BESTIAIRE_CORE_3) {
    assert.match(p.dossier, /^Livre de base \/ .+$/, `${p.id} : dossier`);
    assert.equal(p.kind, 'PNJ', `${p.id} : kind`);
    assert.equal(p.camp, 'ennemi', `${p.id} : camp`);
    assert.match(p.source, /^Livre de base p\. (340|341|342|344|345|346)$/, `${p.id} : source dans p. 339-346`);
    assert.equal(typeof p.nom, 'string', `${p.id} : nom`);
    assert.ok(p.nom.length > 0 && !/[A-Z]{3,}/.test(p.nom), `${p.id} : nom en français attendu`);
    assert.equal(typeof p.traitsTexte, 'string', `${p.id} : traitsTexte`);
    assert.equal(typeof p.notes, 'string', `${p.id} : notes`);
    // Le cœur du lot : chaque profil doit passer validerProfil(normaliserProfil(p)) sans erreur.
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a))', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_3)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
    assert.match(a.source, /^Livre de base p\. (340|341|342|344|345|346)$/, `arme propre à la tranche p. 339-346 : ${a.id}`);
  }
  const idsProfil = BESTIAIRE_CORE_3.flatMap(p => p.armes);
  for (const id of idsProfil) {
    assert.ok(ARMES_BESTIAIRE_CORE_3[id] || ARMES_CORE[id], `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire sont bien absentes de l’armurerie de base.
  for (const id of Object.keys(ARMES_BESTIAIRE_CORE_3)) {
    assert.ok(!ARMES_CORE[id], `arme ${id} déjà présente dans l’armurerie de base`);
  }
});

test('chaque profil correspond au relevé page par page du livre (p. 339-346)', () => {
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
  // Piège relevé : Chaos Spawn p. 345 imprime 14 blessures au lieu de 28 (formule p. 88 : 9 + 2x9 + 1).
  assert.equal(parId.get('chaos-spawn').blessuresMaxFixe, 14);
  assert.equal(blessuresMax(LIVRE.find(l => l.id === 'chaos-spawn').carac), 28);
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

test('psyker : Rogue Psyker p. 346 non assermenté, Seuil Warp 5 et pouvoirs des catalogues', () => {
  const idsPouvoirs = new Set([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2].map(p => p.id));
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    if (l.seuilWarp === undefined) {
      assert.ok(p.psyker === undefined || p.psyker === null, `${l.id} : pas de champ psyker attendu`);
      continue;
    }
    assert.ok(p.psyker, `${l.id} : psyker attendu`);
    assert.equal(p.psyker.assermente, l.assermente, `${l.id} : assermenté (p. ${l.page})`);
    // Seuil Warp = bonus de FM + seuilWarpBonus (p. 163).
    assert.equal(bonusCarac(l.carac.FM) + p.psyker.seuilWarpBonus, l.seuilWarp, `${l.id} : Seuil Warp`);
    assert.deepEqual(p.psyker.pouvoirs, l.pouvoirs, `${l.id} : pouvoirs imprimés p. ${l.page}`);
    assert.ok(p.psyker.pouvoirs.length > 0, `${l.id} : pouvoirs`);
    for (const id of p.psyker.pouvoirs) assert.ok(idsPouvoirs.has(id), `${l.id} : pouvoir inconnu des catalogues : ${id}`);
  }
  // Rogue Psyker p. 346 : 7 pouvoirs mineurs, 5 de Biomancie, 3 de Divination, 2 de Télékinésie, 5 de Télépathie.
  assert.equal(parId.get('rogue-psyker').psyker.pouvoirs.length, 22);
});

test('cas particuliers imprimés : armure 1+1d10 du contrebandier, vitesse « — » de la progéniture', () => {
  // Smuggler p. 341 : armure imprimée « 1+1d10 » -> armure 1 + champ réfracteur 1d10 (p. 142).
  const smuggler = parId.get('smuggler');
  assert.equal(smuggler.armure, 1);
  assert.match(smuggler.notes, /1\+1d10/, 'smuggler : armure imprimée 1+1d10 notée (p. 341)');
  // Chaos Spawn p. 345 : vitesse imprimée « — » (tiret), voir Mouvement muté.
  const spawn = parId.get('chaos-spawn');
  assert.equal(spawn.taille, 'grande', 'Large Daemon p. 345');
  assert.match(spawn.notes, /Mouvement muté/, 'spawn : vitesse « — » et Mouvement muté notés (p. 345)');
  assert.match(spawn.traitsTexte, /1d10/, 'spawn : Mouvement muté au début de chaque tour (p. 345)');
  assert.match(spawn.notes, /14 blessures imprimées au lieu de 28/, 'spawn : coquille du livre notée (p. 345)');
});

test('smuggler p. 341 : le champ réfracteur des Possessions est renseigné dans champForce (p. 142)', () => {
  const smuggler = parId.get('smuggler');
  // Le statblock imprime Armour « 1+1d10 » et « a Refractor Field » : le 1d10 n'est pas perdu,
  // il est la protection du champ de force (protection 1d10, surcharge 10, p. 142).
  assert.deepEqual(smuggler.champForce, {
    id: 'champ-refracteur', nom: 'Champ réfracteur', protection: '1d10', overload: 10, actif: true, horsService: false
  }, 'smuggler : champForce du champ réfracteur (p. 341, 142)');
  const n = normaliserProfil(smuggler);
  assert.deepEqual(n.champForce, smuggler.champForce, 'champForce conservé par la normalisation');
  assert.deepEqual(validerProfil(n), [], 'smuggler : profil valide avec champForce');
  assert.equal(n.armure, 1, 'armure de base imprimée 1 (le 1d10 est le champ, pas de l’armure)');
  assert.match(smuggler.notes, /champ réfracteur.*1d10|1d10.*surcharge 10/s, 'smuggler : notes rappellent protection 1d10, surcharge 10 (p. 142)');
});

test('rogue-psyker p. 346 : pistolet laser sans Rafale, arme dédiée pistolet-laser-renegat (écart avec p. 132)', () => {
  const renegat = ARMES_BESTIAIRE_CORE_3['pistolet-laser-renegat'];
  assert.ok(renegat, 'arme dédiée pistolet-laser-renegat présente dans ARMES_BESTIAIRE_CORE_3');
  assert.ok(!ARMES_CORE['pistolet-laser-renegat'], 'absente de l’armurerie de base');
  // Le statblock p. 346 imprime Close, Loud, Reliable seulement ; le tableau p. 132 ajoute Burst.
  assert.deepEqual(renegat.traits.map(x => x.id), ['close', 'loud', 'reliable'], 'pas de trait Rafale (Burst) sur le pistolet laser du statblock p. 346');
  assert.ok(ARMES_CORE['pistolet-laser'].traits.some(x => x.id === 'burst'), 'le tableau d’armurerie p. 132 imprime bien Burst (écart documenté)');
  assert.equal(renegat.degatsBase, 5, '5 + DR (p. 346)');
  assert.equal(renegat.chargeur, 4, 'chargeur 4 (p. 132, repris par le statblock p. 346)');
  assert.match(renegat.resume, /Rafale/, 'écart avec le tableau p. 132 noté dans le résumé');
  const psyker = parId.get('rogue-psyker');
  assert.ok(psyker.armes.includes('pistolet-laser-renegat'), 'rogue-psyker : armes référence pistolet-laser-renegat (et non pistolet-laser)');
  assert.ok(!psyker.armes.includes('pistolet-laser'), 'rogue-psyker : ne référence plus l’id pistolet-laser de l’armurerie (qui porte Burst)');
  assert.ok(psyker.armesProfil.some(a => a.id === 'pistolet-laser-renegat'), 'rogue-psyker : attaque pistolet-laser-renegat dans armesProfil');
  assert.match(psyker.notes, /Rapprochée, Bruyant, Fiable/, 'rogue-psyker : traits imprimés p. 346 notés en français');
});

test('bounty-hunter p. 342 : Poursuite implacable, le +1 DR d’attaque est une phrase distincte permanente', () => {
  const bh = parId.get('bounty-hunter');
  const t = bh.traitsTexte;
  assert.match(t, /Poursuite implacable/, 'trait présent');
  // p. 342, deux phrases : avantage pour retrouver la proie jusqu’au sommeil (conditionné à la blessure),
  // puis « also gains +1 SL to Attack Tests targeting their quarry » — permanent, hors condition.
  const iSommeil = t.indexOf('jusqu’à ce qu’il dorme');
  const iBonus = t.indexOf('+1 DR');
  assert.ok(iSommeil > -1, 'la durée « jusqu’à ce qu’il dorme » porte sur l’avantage de pistage');
  assert.ok(iBonus > iSommeil, 'le +1 DR forme une phrase distincte, après la condition de durée');
  assert.match(t, /aussi \+1 DR.*en permanence/s, 'le +1 DR n’est ni conditionné à la blessure ni limité au sommeil');
});

test('coquilles et écarts du Core notés visiblement (p. 128, 136, 150, 344)', () => {
  // Cultiste p. 344 : bonus dérivés des marques détaillés, coquille imprimée de Tzeentch notée, « de la p. 344 ».
  const cultist = parId.get('cultist');
  assert.match(cultist.traitsTexte, /de la p\. 344/, 'cultiste : « de la p. 344 » (et non « du p. 344 »)');
  assert.match(cultist.traitsTexte, /Slaanesh : \+10 Per et Soc, agit \+1 plus tôt/, 'marque de Slaanesh : +1 à l’ordre d’action (la Per y entre, p. 88)');
  assert.match(cultist.traitsTexte, /Tzeentch : \+10 Int et FM, \+1 blessure/, 'marque de Tzeentch : +1 blessure (la FM y entre, p. 88)');
  assert.match(cultist.traitsTexte, /coquille imprimée.*Tzeentch.*ni l’Int ni la FM/s, 'coquille imprimée notée : Tzeentch, +1 à l’ordre d’action non justifié par p. 88');
  // Bâton du Chaos p. 346 : écart avec le bâton de force du tableau p. 128 (1 + BF vs 2 + BF) et focus psy p. 150.
  const baton = ARMES_BESTIAIRE_CORE_3['baton-du-chaos'];
  assert.match(baton.resume, /écart.*p\. 128/s, 'bâton du Chaos : écart 2 + BF (p. 346) vs 1 + BF (p. 128) noté');
  assert.match(baton.resume, /focus psy.*p\. 150/s, 'bâton du Chaos : +1 DR du focus psy (p. 150) noté');
  const psyker = parId.get('rogue-psyker');
  const atBaton = psyker.armesProfil.find(a => a.id === 'baton-du-chaos');
  assert.match(atBaton.note, /p\. 128/, 'rogue-psyker : écart du bâton noté dans l’attaque (p. 128, 346)');
  assert.match(atBaton.note, /p\. 150/, 'rogue-psyker : focus psy noté dans l’attaque (p. 150, 346)');
  // Gang Leader p. 342 : omission du trait Lancer (moyenne) des bombes incendiaires (tableau p. 136).
  const gang = parId.get('gang-leader');
  assert.match(gang.notes, /Lancer \(moyenne\).*p\. 136/s, 'gang-leader : omission du trait Lancer (moyenne) p. 342 notée (tableau p. 136)');
  assert.match(gang.traitsTexte, /en cas de réussite, un nombre de gangers égal au DR/, 'gang-leader : Dirigeant d’infractionnistes, formulation du livre p. 342');
  // Progéniture p. 345 : « chaque DR réduit d’autant » rappelé aussi sur l’exposition modérée.
  const spawn = parId.get('chaos-spawn');
  const expoModeree = spawn.traitsTexte.split('exposition modérée')[1] ?? '';
  assert.match(expoModeree, /chaque DR réduit d’autant/, 'spawn : chaque DR réduit d’autant, aussi sur l’exposition modérée (p. 345)');
});

test('vocabulaire du dépôt : possessions et traits en français (protections-core.js, corruption.js)', () => {
  const bh = parId.get('bounty-hunter');
  assert.match(bh.notes, /bodyglove armé/, 'bounty-hunter : « bodyglove armé » (et non « gilet pare-balles")');
  for (const nom of ['sangsue de communications', 'longue-vue', 'passe-partout', 'recycleur']) {
    assert.ok(bh.notes.includes(nom), `bounty-hunter : possession « ${nom} »`);
  }
  const ganger = parId.get('ganger');
  assert.match(ganger.notes, /Heavy \(brute à arme lourde\)/, 'ganger : variante Heavy = brute à arme lourde (p. 340)');
  for (const p of [ganger, parId.get('gang-leader')]) {
    assert.ok(p.notes.includes('cuirs lourds') && p.notes.includes('bouchons filtrants'), `${p.id} : cuirs lourds / bouchons filtrants`);
  }
  assert.ok(parId.get('smuggler').notes.includes('multicompasse') && parId.get('smuggler').notes.includes('perle vox'), 'smuggler : multicompasse / perle vox');
  // Traits en français dans les textes : Inflige, Déchirant, Allonge, Rapprochée, Bruyant, Fiable.
  const ten = ARMES_BESTIAIRE_CORE_3['tentacule-flagellant'];
  assert.match(ten.resume, /Allonge, Inflige \(Entravé\), Déchirant \(1\)/, 'tentacule : Allonge / Inflige / Déchirant');
  assert.doesNotMatch(parId.get('dreg').traitsTexte, /malignance/, 'dreg : « malignité » (vocabulaire corruption.js)');
});

test('module pur : 0 import externe et données gelées', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/bestiaire-core-3.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'exportations nommées uniquement');
  assert.ok(Object.isFrozen(BESTIAIRE_CORE_3), 'BESTIAIRE_CORE_3 doit être gelé');
  assert.ok(Object.isFrozen(ARMES_BESTIAIRE_CORE_3), 'ARMES_BESTIAIRE_CORE_3 doit être gelé');
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_3)) assert.ok(Object.isFrozen(a), `arme gelée : ${a.id}`);
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des statblocks ;
  // « test », « psyker » et « Warp » sont aussi des mots français employés par le dépôt, exclus).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\binitiative\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  for (const p of BESTIAIRE_CORE_3) {
    for (const champ of ['traitsTexte', 'notes']) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(p[champ] ?? ''), `${p.id}.${champ} : reprise probable du texte anglais (${motif})`);
      }
    }
  }
  for (const a of Object.values(ARMES_BESTIAIRE_CORE_3)) {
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
  verifierGele(BESTIAIRE_CORE_3, 'BESTIAIRE_CORE_3');
  verifierGele(ARMES_BESTIAIRE_CORE_3, 'ARMES_BESTIAIRE_CORE_3');
  for (const p of BESTIAIRE_CORE_3) {
    // Les sous-structures d'un profil (carac, competences, armes, armesProfil, psyker) sont gelées aussi.
    assert.ok(Object.isFrozen(p.carac) && Object.isFrozen(p.competences) && Object.isFrozen(p.armes) && Object.isFrozen(p.armesProfil), `${p.id} : sous-structures gelées`);
    for (const a of p.armesProfil) assert.ok(Object.isFrozen(a), `${p.id} : attaque gelée`);
    if (p.psyker) {
      assert.ok(Object.isFrozen(p.psyker) && Object.isFrozen(p.psyker.pouvoirs), `${p.id} : psyker gelé`);
    }
  }
});
