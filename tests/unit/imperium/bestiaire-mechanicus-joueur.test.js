// Imperium Maledictum : bestiaire de l'Adeptus Mechanicus Player's Guide (lot I25) — 12 statblocks :
// 8 Tech-thralls p. 116-120 (Kastelan Robot, Kataphron Breacher, Kataphron Destroyer, Serberys Cybercanid,
// Auto-Proxy Servitor, Breacher Servitor, Combat Servitor, Technomedic Servitor) et 4 Skitarii p. 150-151
// (Ranger Alpha, Ranger, Vanguard Alpha, Vanguard). Rien n'est inventé : chaque valeur de contrôle
// ci-dessous a été relevée à la main sur la page citée de mechanicus-joueur.txt / mechanicus-joueur.raw.txt
// (page PDF = page imprimée, décalage 0 ; les statblocks sont lus dans le .raw.txt, un champ par ligne).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { BESTIAIRE_MECHANICUS_JOUEUR, ARMES_BESTIAIRE_MECHANICUS_JOUEUR } from '../../../imperium/donnees/bestiaire-mechanicus-joueur.js';
import { normaliserProfil, validerProfil, normaliserArme, validerArme, valeursDerivees, seuilCompetence } from '../../../imperium/profils.js';
import { bonusCarac, blessuresMax, critiquesMax, initiativeDe } from '../../../imperium/regles.js';
import { ARMES_CORE } from '../../../imperium/donnees/armes-core.js';
import { ARMES_MECHANICUS } from '../../../imperium/donnees/armes-mechanicus.js';
import { ARMES_BESTIAIRE_CORE_1 } from '../../../imperium/donnees/bestiaire-core-1.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/**
 * Relevé du livre pour chaque statblock : page, nom anglais imprimé, rôle (Troop/Elite ->
 * troupe/elite), taille (Medium/Large -> moyenne/grande), vitesse (Normal/Slow -> normale/lente),
 * les 9 caractéristiques (WS BS Str Tgh Ag Int Per Wil Fel), armure, blessures, blessures critiques,
 * initiative, résolution, compétences imprimées, armes (ids) et attaques imprimées (dégâts imprimés,
 * bonus de F inclus pour la mêlée, p. 316). techThrall : Tech-thralls p. 116-120 (règle p. 113).
 */
const LIVRE = [
  {
    id: 'kastelan-robot', page: 116, nomEn: 'Kastelan Robot', role: 'elite', taille: 'grande', vitesse: 'lente', techThrall: true,
    carac: { CC: 50, CT: 50, F: 60, E: 70, Ag: 40, Int: 30, Per: 40, FM: 30, Soc: 30 },
    armure: 5, blessures: 23, critiques: 7, initiative: 8, resolution: null,
    competences: { 'Athlétisme (Force)': 80, Vigilance: 55, Logique: 40, 'Mêlée (Mains nues)': 60, 'Navigation (Surface)': 40, 'Tir (Artillerie)': 60, Réflexes: 50 },
    armes: ['poing-kastelan', 'combustor-incendine'],
    attaques: [
      { id: 'poing-kastelan', competence: 'Mêlée (Mains nues)', valeur: 60, degatsImprimes: 6, portee: 'immediate' },
      { id: 'combustor-incendine', competence: 'Tir (Artillerie)', valeur: 60, degatsImprimes: 7, portee: 'moyenne' }
    ]
  },
  {
    id: 'kataphron-breacher', page: 117, nomEn: 'Kataphron Breacher', role: 'elite', taille: 'grande', vitesse: 'lente', techThrall: true,
    carac: { CC: 50, CT: 50, F: 60, E: 70, Ag: 40, Int: 20, Per: 50, FM: 30, Soc: 30 },
    armure: 5, blessures: 23, critiques: 7, initiative: 9, resolution: null,
    competences: { 'Athlétisme (Force)': 70, 'Vigilance (Vue)': 60, 'Mêlée (Mains nues)': 60, 'Navigation (Surface)': 35, 'Présence (Intimidation)': 40, 'Tir (Artillerie)': 60, 'Tech (Sécurité)': 30 },
    armes: ['griffe-a-arc', 'fusil-a-arc-lourd-kataphron'],
    attaques: [
      { id: 'griffe-a-arc', competence: 'Mêlée (Mains nues)', valeur: 60, degatsImprimes: 6, portee: 'immediate' },
      // p. 117 : « Burst, Loud » seuls imprimés (ni Lourde (4) ni Deux mains, contrairement à l'armurerie p. 78)
      { id: 'fusil-a-arc-lourd-kataphron', competence: 'Tir (Artillerie)', valeur: 60, degatsImprimes: 18, portee: 'longue' }
    ]
  },
  {
    id: 'kataphron-destroyer', page: 118, nomEn: 'Kataphron Destroyer', role: 'elite', taille: 'grande', vitesse: 'lente', techThrall: true,
    carac: { CC: 50, CT: 60, F: 50, E: 70, Ag: 40, Int: 20, Per: 50, FM: 30, Soc: 30 },
    armure: 5, blessures: 22, critiques: 7, initiative: 9, resolution: null,
    // p. 118 coquille : « Melee Athletics (Might) 60 » imprimé, lu Athlétisme (Force) 60
    competences: { 'Athlétisme (Force)': 60, 'Vigilance (Vue)': 60, 'Mêlée (Mains nues)': 60, 'Navigation (Surface)': 35, 'Présence (Intimidation)': 40, 'Tir (Artillerie)': 70, 'Tech (Sécurité)': 30 },
    armes: ['canon-grav-lourd', 'blaster-phosphore'],
    attaques: [
      { id: 'canon-grav-lourd', competence: 'Tir (Artillerie)', valeur: 70, degatsImprimes: 8, portee: 'longue' },
      { id: 'blaster-phosphore', competence: 'Tir (Artillerie)', valeur: 70, degatsImprimes: 8, portee: 'moyenne' }
    ]
  },
  {
    id: 'serberys-cybercanid', page: 118, nomEn: 'Serberys Cybercanid', role: 'troupe', taille: 'moyenne', vitesse: 'normale', techThrall: true, montureCandidate: true,
    // p. 118 : le livre imprime « Medium Construct » (et non Large) ; monture de cavalerie Skitarii (Livre de base p. 203)
    carac: { CC: 20, CT: 20, F: 40, E: 50, Ag: 50, Int: 10, Per: 40, FM: 30, Soc: 20 },
    armure: 2, blessures: 17, critiques: 5, initiative: 9, resolution: null,
    competences: { 'Athlétisme (Course)': 50, 'Endurance (Résistance)': 60, 'Réflexes (Équilibre)': 55, 'Tir (Artillerie)': 25 }, // p. 118 ; Tir (Artillerie) 25 non imprimé dans les compétences, relevée du bloc d'attaques (souffle au soufre) comme pour le Serviteur armé p. 323
    armes: ['morsure', 'pattes-griffues', 'souffle-soufre'],
    attaques: [
      { id: 'morsure', competence: 'Mêlée (Mains nues)', valeur: 20, degatsImprimes: 4, portee: 'immediate' },
      { id: 'pattes-griffues', competence: 'Mêlée (Mains nues)', valeur: 20, degatsImprimes: 4, portee: 'immediate' },
      { id: 'souffle-soufre', competence: 'Tir (Artillerie)', valeur: 25, degatsImprimes: 3, portee: 'courte' }
    ]
  },
  {
    id: 'auto-proxy-servitor', page: 119, nomEn: 'Auto-Proxy Servitor', role: 'troupe', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    carac: { CC: 40, CT: 40, F: 40, E: 60, Ag: 40, Int: 10, Per: 40, FM: 20, Soc: 10 },
    armure: 2, blessures: 18, critiques: 6, initiative: 8, resolution: null,
    competences: { 'Athlétisme (Force)': 50, 'Vigilance (Vue)': 50, 'Endurance (Résistance)': 65 },
    armes: ['aiguillon-taser'],
    attaques: [
      { id: 'aiguillon-taser', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'breacher-servitor', page: 119, nomEn: 'Breacher Servitor', role: 'troupe', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    carac: { CC: 40, CT: 40, F: 50, E: 50, Ag: 30, Int: 20, Per: 30, FM: 20, Soc: 20 },
    armure: 3, blessures: 17, critiques: 5, initiative: 6, resolution: null,
    competences: { 'Athlétisme (Force)': 60, 'Endurance (Résistance)': 60, 'Tech (Sécurité)': 25 },
    armes: ['pinces-hydrauliques', 'lascutter-de-breche'],
    attaques: [
      { id: 'pinces-hydrauliques', competence: 'Mêlée (Mains nues)', valeur: 40, degatsImprimes: 8, portee: 'immediate' },
      { id: 'lascutter-de-breche', competence: 'Tir (Pistolet)', valeur: 40, degatsImprimes: 6, portee: 'courte' }
    ]
  },
  {
    id: 'combat-servitor', page: 120, nomEn: 'Combat Servitor', role: 'troupe', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    carac: { CC: 50, CT: 50, F: 40, E: 50, Ag: 30, Int: 20, Per: 20, FM: 20, Soc: 20 },
    armure: 4, blessures: 16, critiques: 5, initiative: 5, resolution: null,
    competences: { 'Athlétisme (Force)': 50, 'Endurance (Résistance)': 60, 'Tech (Sécurité)': 25 },
    armes: ['griffe-serviteur-combat', 'igniteur-incendine', 'fusil-melta-serviteur', 'blaster-phosphore'],
    attaques: [
      // p. 120 coquille : 7 + DR imprimés = 3 + bonus de F 4 (F 40), contre 2 + bonus de F pour la griffe de serviteur p. 323 (6 pour F 40)
      { id: 'griffe-serviteur-combat', competence: 'Mêlée (Mains nues)', valeur: 50, degatsImprimes: 7, portee: 'immediate' },
      { id: 'igniteur-incendine', competence: 'Tir (Artillerie)', valeur: 50, degatsImprimes: 6, portee: 'longue' },
      // p. 120 : « Loud, Rend (5) » seuls imprimés (pas de Deux mains, contrairement à l'armurerie Livre de base p. 133)
      { id: 'fusil-melta-serviteur', competence: 'Tir (Arme longue)', valeur: 50, degatsImprimes: 16, portee: 'moyenne' },
      { id: 'blaster-phosphore', competence: 'Tir (Artillerie)', valeur: 50, degatsImprimes: 8, portee: 'moyenne' }
    ]
  },
  {
    id: 'technomedic-servitor', page: 120, nomEn: 'Technomedic Servitor', role: 'troupe', taille: 'moyenne', vitesse: 'lente', techThrall: true,
    carac: { CC: 20, CT: 20, F: 40, E: 60, Ag: 30, Int: 40, Per: 30, FM: 30, Soc: 30 },
    armure: 3, blessures: 19, critiques: 6, initiative: 6, resolution: null,
    competences: { 'Athlétisme (Force)': 50, 'Médecine (Humains)': 55 },
    armes: ['instruments-medicaux'],
    attaques: [
      { id: 'instruments-medicaux', competence: 'Mêlée (Mains nues)', valeur: 20, degatsImprimes: 4, portee: 'immediate' }
    ]
  },
  {
    id: 'skitarii-ranger-alpha', page: 150, nomEn: 'Skitarii Ranger Alpha', role: 'elite', taille: 'moyenne', vitesse: 'normale', techThrall: false,
    carac: { CC: 40, CT: 40, F: 40, E: 40, Ag: 60, Int: 40, Per: 60, FM: 30, Soc: 30 },
    armure: 2, blessures: 15, critiques: 4, initiative: 17, resolution: 5,
    competences: { Athlétisme: 50, 'Vigilance (Vue)': 70, 'Vigilance (Ouïe)': 70, Discipline: 40, 'Intuition (Alentours)': 70, 'Navigation (Pistage)': 50, 'Présence (Commandement)': 40, 'Tir (Arme longue)': 45 },
    armes: ['fusil-galvanique', 'caliver-plasma', 'masse-a-choc-skitarii'],
    attaques: [
      { id: 'fusil-galvanique', competence: 'Tir (Arme longue)', valeur: 45, degatsImprimes: 8, portee: 'longue' },
      { id: 'caliver-plasma', competence: 'Tir (Arme longue)', valeur: 45, degatsImprimes: 10, portee: 'longue' },
      { id: 'masse-a-choc-skitarii', competence: 'Mêlée (Une main)', valeur: 40, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'skitarii-ranger', page: 150, nomEn: 'Skitarii Ranger', role: 'troupe', taille: 'moyenne', vitesse: 'normale', techThrall: false,
    carac: { CC: 25, CT: 40, F: 30, E: 35, Ag: 30, Int: 30, Per: 35, FM: 35, Soc: 20 },
    armure: 2, blessures: 12, critiques: 0, initiative: 11, resolution: 3,
    competences: { 'Vigilance (Vue)': 45, 'Navigation (Pistage)': 40, 'Tir (Arme longue)': 45 },
    armes: ['fusil-galvanique', 'couteau'],
    attaques: [
      { id: 'fusil-galvanique', competence: 'Tir (Arme longue)', valeur: 45, degatsImprimes: 8, portee: 'longue' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 25, degatsImprimes: 3, portee: 'immediate' }
    ]
  },
  {
    id: 'skitarii-vanguard-alpha', page: 151, nomEn: 'Skitarii Vanguard Alpha', role: 'elite', taille: 'moyenne', vitesse: 'normale', techThrall: false,
    carac: { CC: 40, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 50, FM: 40, Soc: 40 },
    armure: 2, blessures: 16, critiques: 4, initiative: 14, resolution: 5,
    competences: { 'Vigilance (Vue)': 55, 'Intuition (Humains)': 60, 'Logique (Enquête)': 55, 'Mêlée (Une main)': 50, 'Présence (Interrogatoire)': 50, 'Tir (Arme longue)': 55, 'Rapport (Questionnement)': 50, 'Tech (Sécurité)': 50 },
    armes: ['carabine-radium', 'masse-a-choc-skitarii'],
    attaques: [
      { id: 'carabine-radium', competence: 'Tir (Arme longue)', valeur: 55, degatsImprimes: 8, portee: 'moyenne' },
      { id: 'masse-a-choc-skitarii', competence: 'Mêlée (Une main)', valeur: 50, degatsImprimes: 6, portee: 'immediate' }
    ]
  },
  {
    id: 'skitarii-vanguard', page: 151, nomEn: 'Skitarii Vanguard', role: 'troupe', taille: 'moyenne', vitesse: 'normale', techThrall: false,
    // p. 151 coquille : initiative 11 imprimée contre 4 (Ag 25 + Per 25) + 5 Protocoles = 9 ; valeur imprimée retenue (initiativeFixe)
    carac: { CC: 30, CT: 35, F: 35, E: 40, Ag: 25, Int: 35, Per: 25, FM: 35, Soc: 20 },
    armure: 2, blessures: 14, critiques: 0, initiative: 11, resolution: 3,
    competences: { 'Logique (Enquête)': 45, 'Tir (Arme longue)': 45, 'Tech (Sécurité)': 40 },
    armes: ['carabine-radium', 'couteau'],
    attaques: [
      { id: 'carabine-radium', competence: 'Tir (Arme longue)', valeur: 45, degatsImprimes: 8, portee: 'moyenne' },
      { id: 'couteau', competence: 'Mêlée (Une main)', valeur: 30, degatsImprimes: 3, portee: 'immediate' }
    ]
  }
];

const ROLES = { troupe: 'troupe', elite: 'elite' };
const parId = new Map(BESTIAIRE_MECHANICUS_JOUEUR.map(p => [p.id, p]));
const CATALOGUES = [ARMES_CORE, ARMES_MECHANICUS, ARMES_BESTIAIRE_CORE_1, ARMES_BESTIAIRE_MECHANICUS_JOUEUR];
const TOUS_IDS_ARMES = new Set(CATALOGUES.flatMap(c => Object.keys(c)));

test('exhaustivité p. 116-120 et 150-151 : les 12 statblocks relevés dans le livre sont tous présents, dans l’ordre', () => {
  assert.equal(BESTIAIRE_MECHANICUS_JOUEUR.length, 12, '12 statblocks (8 Tech-thralls p. 116-120, 4 Skitarii p. 150-151)');
  assert.deepEqual(BESTIAIRE_MECHANICUS_JOUEUR.map(p => p.id), LIVRE.map(p => p.id));
  const pages = BESTIAIRE_MECHANICUS_JOUEUR.map(p => Number(p.source.match(/p\. (\d+)/)[1]));
  assert.deepEqual([...new Set(pages)].sort((a, b) => a - b), [116, 117, 118, 119, 120, 150, 151]);
});

test('unicité des id et des noms anglais, slugs sans accents', () => {
  const ids = BESTIAIRE_MECHANICUS_JOUEUR.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'id en double');
  const nomsEn = BESTIAIRE_MECHANICUS_JOUEUR.map(p => p.nomEn);
  assert.equal(new Set(nomsEn).size, nomsEn.length, 'nomEn en double');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/, `slug sans accents attendu : ${id}`);
  const idsArmes = Object.keys(ARMES_BESTIAIRE_MECHANICUS_JOUEUR);
  assert.equal(new Set(idsArmes).size, idsArmes.length, 'id d’arme en double');
});

test('schéma de chaque profil : dossier PNJ ennemi, source dans la tranche, validation verte', () => {
  for (const p of BESTIAIRE_MECHANICUS_JOUEUR) {
    assert.match(p.dossier, /^Mechanicus Joueur \/ .+$/, `${p.id} : dossier`);
    assert.equal(p.kind, 'PNJ', `${p.id} : kind`);
    assert.equal(p.camp, 'ennemi', `${p.id} : camp`);
    assert.match(p.source, /^Mechanicus Joueur p\. (11[6-9]|120|15[01])$/, `${p.id} : source dans p. 116-120, 150-151`);
    assert.equal(typeof p.nom, 'string', `${p.id} : nom`);
    assert.ok(p.nom.length > 0 && !/[A-Z]{3,}/.test(p.nom), `${p.id} : nom en français attendu`);
    assert.equal(typeof p.traitsTexte, 'string', `${p.id} : traitsTexte`);
    assert.equal(typeof p.notes, 'string', `${p.id} : notes`);
    // Le cœur du lot : chaque profil doit passer validerProfil(normaliserProfil(p)) sans erreur.
    assert.deepEqual(validerProfil(normaliserProfil(p)), [], `${p.id} : validerProfil(normaliserProfil(p))`);
  }
});

test('chaque arme du catalogue bestiaire passe validerArme(normaliserArme(a))', () => {
  for (const a of Object.values(ARMES_BESTIAIRE_MECHANICUS_JOUEUR)) {
    assert.deepEqual(validerArme(normaliserArme(a)), [], `arme ${a.id}`);
    assert.match(a.source, /^Mechanicus Joueur p\. (11[6-9]|120|150)$/, `arme propre à la tranche : ${a.id}`);
  }
  const idsProfil = BESTIAIRE_MECHANICUS_JOUEUR.flatMap(p => p.armes);
  for (const id of idsProfil) {
    assert.ok(TOUS_IDS_ARMES.has(id), `arme utilisée mais inconnue des catalogues : ${id}`);
  }
  // Les armes propres au bestiaire sont bien absentes des armureries existantes.
  for (const id of Object.keys(ARMES_BESTIAIRE_MECHANICUS_JOUEUR)) {
    assert.ok(!ARMES_CORE[id] && !ARMES_MECHANICUS[id] && !ARMES_BESTIAIRE_CORE_1[id], `arme ${id} déjà présente dans une armurerie`);
  }
});

test('chaque profil correspond au relevé page par page du livre (p. 116-120, 150-151)', () => {
  for (const l of LIVRE) {
    const p = parId.get(l.id);
    assert.ok(p, `profil absent du catalogue : ${l.id} (${l.nomEn}, p. ${l.page})`);
    assert.equal(p.nomEn, l.nomEn, `${l.id} : nomEn`);
    assert.equal(p.role, ROLES[l.role], `${l.id} : role`);
    assert.equal(p.taille, l.taille, `${l.id} : taille`);
    assert.equal(p.vitesse, l.vitesse, `${l.id} : vitesse`);
    assert.equal(Boolean(p.techThrall), l.techThrall, `${l.id} : techThrall (absent = false)`);
    assert.equal(Boolean(p.montureCandidate), Boolean(l.montureCandidate), `${l.id} : montureCandidate (absent = false)`);
    assert.deepEqual(p.carac, l.carac, `${l.id} : carac`);
    assert.deepEqual(p.competences, l.competences, `${l.id} : competences`);
    assert.equal(p.armure, l.armure, `${l.id} : armure`);
    assert.equal(p.resolution ?? null, l.resolution, `${l.id} : resolution`);
    assert.deepEqual(p.armes, l.armes, `${l.id} : armes`);
    assert.equal(p.source, `Mechanicus Joueur p. ${l.page}`, `${l.id} : source`);
  }
});

test('règle Tech-thrall (p. 113) : techThrall true sur les 8 Tech-thralls, critiques des Troupes = bonus d’E', () => {
  const techThralls = BESTIAIRE_MECHANICUS_JOUEUR.filter(p => p.techThrall === true);
  assert.equal(techThralls.length, 8, '8 Tech-thralls p. 116-120');
  assert.deepEqual(techThralls.map(p => p.id).sort(),
    ['auto-proxy-servitor', 'breacher-servitor', 'combat-servitor', 'kastelan-robot', 'kataphron-breacher', 'kataphron-destroyer', 'serberys-cybercanid', 'technomedic-servitor']);
  const skitarii = BESTIAIRE_MECHANICUS_JOUEUR.filter(p => p.dossier.endsWith('Skitarii'));
  assert.equal(skitarii.length, 4);
  for (const p of skitarii) assert.notEqual(p.techThrall, true, `${p.id} : Skitarii = humain, pas un Tech-thrall`);
  // Pour chaque Tech-thrall de rôle Troupe, les blessures critiques dérivées = bonus d'E = valeur imprimée (p. 113).
  for (const l of LIVRE.filter(x => x.techThrall && x.role === 'troupe')) {
    const vd = valeursDerivees(normaliserProfil(parId.get(l.id)));
    assert.equal(vd.critiquesMax, bonusCarac(l.carac.E), `${l.id} : critiquesMax = bonus d’E (p. 113)`);
    assert.equal(vd.critiquesMax, l.critiques, `${l.id} : critiquesMax dérivées = imprimées`);
  }
});

test('Serberys Cybercanid (p. 118) : monture candidate, Grande taille selon le brief mais Medium selon le livre', () => {
  const c = parId.get('serberys-cybercanid');
  assert.equal(c.montureCandidate, true, 'montureCandidate true (monture Skitarii, Livre de base p. 203)');
  assert.equal(c.taille, 'moyenne', 'le livre imprime « Medium Construct » p. 118 (le brief disait Grande : le livre fait foi)');
  for (const p of BESTIAIRE_MECHANICUS_JOUEUR) {
    if (p.id !== 'serberys-cybercanid') assert.ok(p.montureCandidate !== true, `${p.id} : pas montureCandidate`);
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
    const formuleCritiques = critiquesMax(l.carac, l.role, { techThrall: l.techThrall === true });
    const formuleInitiative = initiativeDe(l.carac);
    assert.equal(p.blessuresMaxFixe !== undefined, formuleBlessures !== l.blessures, `${l.id} : blessuresMaxFixe seulement si écart à la formule`);
    assert.equal(p.critiquesMaxFixe !== undefined, formuleCritiques !== l.critiques, `${l.id} : critiquesMaxFixe seulement si écart à la formule`);
    assert.equal(p.initiativeFixe !== undefined, formuleInitiative !== l.initiative, `${l.id} : initiativeFixe seulement si écart à la formule`);
    if (p.critiquesMaxFixe !== undefined) assert.equal(p.critiquesMaxFixe, l.critiques, `${l.id} : critiquesMaxFixe = valeur imprimée`);
    if (p.initiativeFixe !== undefined) assert.equal(p.initiativeFixe, l.initiative, `${l.id} : initiativeFixe = valeur imprimée`);
  }
  // Pièges relevés : les 3 constructs Élites p. 116-118 impriment 7 critiques (formule Élite = 1) ;
  // les 4 Skitarii impriment une initiative incluant +5 des Protocoles de commandement (p. 150-151).
  for (const id of ['kastelan-robot', 'kataphron-breacher', 'kataphron-destroyer']) assert.equal(parId.get(id).critiquesMaxFixe, 7);
  for (const id of ['skitarii-ranger-alpha', 'skitarii-vanguard-alpha']) assert.equal(parId.get(id).critiquesMaxFixe, 4);
  assert.equal(parId.get('skitarii-ranger-alpha').initiativeFixe, 17);
  assert.equal(parId.get('skitarii-ranger').initiativeFixe, 11);
  assert.equal(parId.get('skitarii-vanguard-alpha').initiativeFixe, 14);
  assert.equal(parId.get('skitarii-vanguard').initiativeFixe, 11);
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
      // p. 316 : les dégâts de mêlée imprimés incluent le bonus de F (« X + SL difference »).
      const degats = a.ajouteBF ? a.degatsBase + bonusCarac(l.carac.F) : a.degatsBase;
      assert.equal(degats, at.degatsImprimes, `${l.id}/${at.id} : dégâts imprimés (base + BF si mêlée)`);
    }
  }
});

test('module pur : 0 import externe et données gelées', () => {
  const src = readFileSync(join(racine, 'imperium/donnees/bestiaire-mechanicus-joueur.js'), 'utf8');
  assert.ok(!/^\s*import\s/m.test(src), 'aucun import autorisé dans ce module de données');
  assert.ok(!/^\s*export\s+default/m.test(src), 'exportations nommées uniquement');
  assert.ok(Object.isFrozen(BESTIAIRE_MECHANICUS_JOUEUR), 'BESTIAIRE_MECHANICUS_JOUEUR doit être gelé');
  assert.ok(Object.isFrozen(ARMES_BESTIAIRE_MECHANICUS_JOUEUR), 'ARMES_BESTIAIRE_MECHANICUS_JOUEUR doit être gelé');
  for (const a of Object.values(ARMES_BESTIAIRE_MECHANICUS_JOUEUR)) assert.ok(Object.isFrozen(a), `arme gelée : ${a.id}`);
});

test('paraphrases françaises courtes, sans recopier le texte anglais du livre', () => {
  // Heuristique : aucun extrait verbatim du livre (mots-outils anglais courants des statblocks ;
  // « test », « psyker », « Warp » et « initiative » sont aussi des mots français employés par le
  // dépôt, exclus).
  const extraitsInterdits = [/\bthe\b/i, /\band\b/i, /\byou\b/i, /\byour\b/i, /\bwithin\b/i, /\buntil\b/i, /\bdamage\b/i, /\brange\b/i, /\barmour\b/i, /\bwounds\b/i, /\bresolve\b/i, /\bspeed\b/i, /\bskills?\b/i, /\battacks?\b/i, /\bsee traits\b/i];
  for (const p of BESTIAIRE_MECHANICUS_JOUEUR) {
    for (const champ of ['traitsTexte', 'notes']) {
      for (const motif of extraitsInterdits) {
        assert.ok(!motif.test(p[champ] ?? ''), `${p.id}.${champ} : reprise probable du texte anglais (${motif})`);
      }
    }
  }
  for (const a of Object.values(ARMES_BESTIAIRE_MECHANICUS_JOUEUR)) {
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
  verifierGele(BESTIAIRE_MECHANICUS_JOUEUR, 'BESTIAIRE_MECHANICUS_JOUEUR');
  verifierGele(ARMES_BESTIAIRE_MECHANICUS_JOUEUR, 'ARMES_BESTIAIRE_MECHANICUS_JOUEUR');
  for (const p of BESTIAIRE_MECHANICUS_JOUEUR) {
    assert.ok(Object.isFrozen(p.carac) && Object.isFrozen(p.competences) && Object.isFrozen(p.armes) && Object.isFrozen(p.armesProfil), `${p.id} : sous-structures gelées`);
    for (const a of p.armesProfil) assert.ok(Object.isFrozen(a), `${p.id} : attaque gelée`);
  }
});

test('coquilles du livre notées visiblement (p. 118, 119, 120, 150, 151)', () => {
  assert.match(parId.get('kataphron-destroyer').notes, /Coquille du livre/, 'Kataphron Destroyer : compétence imprimée p. 118 mélangeant Mêlée et Athlétisme');
  assert.match(parId.get('combat-servitor').notes, /Coquille du livre/, 'Combat Servitor : servo-griffe 7 + DR p. 120 = 3 + bonus de F 4 (F 40), contre 2 + bonus de F pour la griffe de serviteur p. 323 (p. 120)');
  assert.match(parId.get('combat-servitor').armesProfil[0].note, /coquille/i, 'attaque griffe-serviteur-combat : coquille notée');
  assert.match(parId.get('auto-proxy-servitor').notes, /Coquille du livre/, 'Auto-Proxy Servitor : formulation du couvert p. 119');
  assert.match(parId.get('technomedic-servitor').notes, /12 000.*15 000/s, 'Technomedic Servitor : coût 12 000 p. 120 vs 15 000 table p. 116');
  assert.match(parId.get('skitarii-ranger-alpha').notes, /Coquille du livre/, 'Ranger Alpha : le trait omnispex du bloc répète le mot Vanguard (p. 150)');
  assert.match(parId.get('skitarii-ranger').notes, /Coquille du livre/, 'Ranger p. 150 : mêmes coquilles « Vanguard » (omnispex) et « Rangerrs » (protocoles) que le Ranger Alpha');
  assert.match(parId.get('skitarii-vanguard').notes, /Coquille du livre.*initiative 11/s, 'Vanguard p. 151 : initiative 11 imprimée contre 4 (Ag 25 + Per 25) + 5 Protocoles = 9');
  assert.match(parId.get('serberys-cybercanid').notes, /contradiction/, 'Cybercanid p. 118 : « Medium Construct » vs règle des montures (Livre de base p. 203)');
});

test('serberys p. 118 : compétence Tir (Artillerie) 25 relevée du bloc d’attaques, seuilCompetence = 25 (et non CT 20)', () => {
  const c = parId.get('serberys-cybercanid');
  assert.equal(c.carac.CT, 20, 'sans compétence imprimée, le repli serait CT 20 (p. 316)');
  assert.equal(c.competences['Tir (Artillerie)'], 25, 'score imprimé dans le bloc d’attaques (souffle au soufre, p. 118), comme le Serviteur armé p. 323');
  assert.match(c.notes, /bloc d’attaques/, 'provenance notée dans notes');
  // normaliserProfil ne conserve pas armesProfil : la compétence ajoutée garantit le bon seuil
  assert.equal(seuilCompetence(normaliserProfil(c), 'Tir (Artillerie)', 'CT'), 25);
});

test('serberys p. 118 : Pattes augmétiques = +1 DR (et non +1 bonus de F) aux tests de Force concernés', () => {
  const c = parId.get('serberys-cybercanid');
  assert.match(c.traitsTexte, /Pattes augmétiques : \+1 DR aux tests de Force concernés/, 'p. 118 : « +1 SL » = +1 DR');
  assert.ok(!/Pattes augmétiques : \+1 bonus de F/.test(c.traitsTexte), 'le livre n’imprime pas un bonus de Force');
  assert.match(c.traitsTexte, /chercher ou traquer/, 'p. 118 : +2 DR pour chercher ou traquer une cible sentie');
});

test('armes dédiées fidèles aux statblocks p. 117 et 120 (écarts avec les armureries notés)', () => {
  // Kataphron Breacher p. 117 : « Burst, Loud » seuls ; l’armurerie p. 78 ajoute Lourde (4) et Deux mains
  const arc = ARMES_BESTIAIRE_MECHANICUS_JOUEUR['fusil-a-arc-lourd-kataphron'];
  assert.equal(arc.degatsBase, 18);
  assert.equal(arc.portee, 'longue');
  assert.deepEqual(arc.traits.map(x => x.id), ['burst', 'loud'], 'traits imprimés p. 117 seulement');
  assert.ok(ARMES_MECHANICUS['fusil-a-arc-lourd'].traits.some(x => x.id === 'heavy' && x.valeur === 4), 'écart documenté : Lourde (4) dans l’armurerie p. 78');
  assert.ok(ARMES_MECHANICUS['fusil-a-arc-lourd'].traits.some(x => x.id === 'two-handed'), 'écart documenté : Deux mains dans l’armurerie p. 78');
  const breacher = parId.get('kataphron-breacher');
  assert.ok(breacher.armes.includes('fusil-a-arc-lourd-kataphron') && !breacher.armes.includes('fusil-a-arc-lourd'));
  assert.ok(breacher.armesProfil.some(a => a.id === 'fusil-a-arc-lourd-kataphron'));
  // Combat Servitor p. 120 : melta « Loud, Rend (5) » sans Deux mains (armurerie Livre de base p. 133), chargeur non imprimé
  const melta = ARMES_BESTIAIRE_MECHANICUS_JOUEUR['fusil-melta-serviteur'];
  assert.equal(melta.degatsBase, 16);
  assert.equal(melta.portee, 'moyenne');
  assert.deepEqual(melta.traits.map(x => x.id), ['loud', 'rend'], 'traits imprimés p. 120 seulement');
  assert.equal(melta.traits.find(x => x.id === 'rend').valeur, 5);
  assert.equal(melta.chargeur, null, 'chargeur non imprimé dans le statblock p. 120');
  assert.ok(ARMES_CORE['fusil-melta'].traits.some(x => x.id === 'two-handed'), 'écart documenté : Deux mains dans l’armurerie p. 133');
  // Combat Servitor p. 120 : servo-griffe 7 + DR = 3 + bonus de F 4, contre 2 + bonus de F pour la griffe de serviteur p. 323
  const griffe = ARMES_BESTIAIRE_MECHANICUS_JOUEUR['griffe-serviteur-combat'];
  assert.equal(griffe.degatsBase, 3);
  assert.equal(griffe.ajouteBF, true);
  assert.deepEqual(griffe.traits.map(x => x.id), ['penetrating']);
  assert.equal(ARMES_BESTIAIRE_CORE_1['servoclaw'].degatsBase, 2, 'griffe de serviteur de l’armurerie (p. 323) : 2 + bonus de F');
  const cs = parId.get('combat-servitor');
  assert.ok(cs.armes.includes('griffe-serviteur-combat') && !cs.armes.includes('servoclaw'));
  assert.ok(cs.armes.includes('fusil-melta-serviteur') && !cs.armes.includes('fusil-melta'));
  assert.equal(cs.armesProfil[0].id, 'griffe-serviteur-combat');
  assert.equal(cs.armesProfil[0].degatsBase, 3);
  assert.equal(cs.armesProfil[0].degatsBase + bonusCarac(cs.carac.F), 7, '7 + DR imprimés p. 120 pour F 40');
});

test('disponibilités de la table p. 116 : Rare du livre = « Très rare » dans le dépôt (armes-core.js)', () => {
  const attendu = {
    'kastelan-robot': /1 000 000 solars, Exotique \(table p\. 116\)/,
    'kataphron-breacher': /250 000 solars, Très rare \(table p\. 116\)/,
    'kataphron-destroyer': /300 000 solars, Très rare \(table p\. 116\)/,
    'serberys-cybercanid': /200 000 solars, Exotique \(table p\. 116\)/,
    'auto-proxy-servitor': /15 000 solars, Très rare \(table p\. 116\)/,
    'breacher-servitor': /15 000 solars, Très rare \(table p\. 116\)/,
    'combat-servitor': /15 000 solars, Très rare \(table p\. 116\)/,
    'technomedic-servitor': /12 000 solars.*15 000 solars, Très rare/s
  };
  for (const [id, motif] of Object.entries(attendu)) {
    assert.match(parId.get(id).notes, motif, `${id} : coût et disponibilité de la table p. 116`);
  }
  // Scarce et Rare coexistent dans la table p. 116 : « Rare » du livre se traduit « Très rare » (pas « Rare »)
  for (const p of BESTIAIRE_MECHANICUS_JOUEUR) {
    assert.ok(!/Rare \(table p\. 116\)/.test(p.notes), `${p.id} : « Rare » du livre doit s’écrire « Très rare »`);
  }
});

test('dégâts de mêlée notés « X + DR » (p. 316 : le livre imprime « X + SL », bonus de F inclus dans le X)', () => {
  const armesMelee = Object.values(ARMES_BESTIAIRE_MECHANICUS_JOUEUR).filter(a => a.ajouteBF === true);
  assert.ok(armesMelee.length >= 8, 'armes de mêlée du catalogue');
  for (const a of armesMelee) {
    assert.match(a.resume, /\+ DR pour F \d+/, `arme ${a.id}.resume : « X + DR pour F NN »`);
    assert.ok(!/\+ bonus de F pour F/.test(a.resume), `arme ${a.id}.resume : plus de « X + bonus de F pour F »`);
  }
  // note du Kastelan p. 117 : arme de corps à corps optionnelle 7 + DR pour F 60 (1 + bonus de F)
  assert.match(parId.get('kastelan-robot').notes, /7 \+ DR pour F 60 soit 1 \+ bonus de F/, 'arme de corps à corps optionnelle du Kastelan (p. 117)');
  // notes des attaques de profil
  const notesAttaques = BESTIAIRE_MECHANICUS_JOUEUR.flatMap(p => p.armesProfil).map(a => a.note ?? '').join(' ');
  assert.ok(!/\+ bonus de F imprimés/.test(notesAttaques), 'notes d’attaques : dégâts imprimés notés « X + DR imprimés », jamais « X + bonus de F imprimés »');
  assert.match(notesAttaques, /7 \+ DR imprimés p\. 120 = 3 \+ bonus de F 4/, 'servo-griffe p. 120');
  // aucun « X + bonus de F » ne subsiste dans les textes du module
  for (const p of BESTIAIRE_MECHANICUS_JOUEUR) {
    for (const champ of ['traitsTexte', 'notes']) {
      assert.ok(!/\+ bonus de F pour F/.test(p[champ] ?? ''), `${p.id}.${champ} : « X + DR », pas « X + bonus de F pour F »`);
    }
  }
});

test('vocabulaire du dépôt et remarques mineures (p. 113, 118, 128, 150, 151)', () => {
  // possessions : « raiments de Skitarii » (et non « haillons »), « maître » (et non « handler »)
  for (const id of ['skitarii-ranger-alpha', 'skitarii-ranger', 'skitarii-vanguard-alpha', 'skitarii-vanguard']) {
    assert.match(parId.get(id).notes, /raiments de Skitarii/, `${id} : possessions p. 150-151`);
    assert.ok(!/haillons/.test(parId.get(id).notes), `${id} : plus de « haillons »`);
  }
  for (const p of BESTIAIRE_MECHANICUS_JOUEUR) {
    assert.ok(!/handler/i.test(p.traitsTexte ?? ''), `${p.id} : « handler » -> « maître » (vehicules.js)`);
  }
  assert.match(parId.get('serberys-cybercanid').traitsTexte, /ordre de son maître/, 'Bien dressé p. 118');
  assert.match(parId.get('auto-proxy-servitor').traitsTexte, /à son maître/, 'Vision partagée p. 119');
  // noms du dépôt : Galette doctrinale, Œil d’Achille, trait Close = « Rapprochée »
  assert.match(parId.get('kastelan-robot').traitsTexte, /Galette doctrinale/, 'Doctrina wafer -> Galette doctrinale (protections-mechanicus.js)');
  assert.ok(!/Doctrina wafer/i.test(parId.get('kastelan-robot').traitsTexte));
  assert.match(parId.get('auto-proxy-servitor').traitsTexte, /Œil d’Achille/, 'Achillan Eye -> Œil d’Achille (protections-mechanicus.js)');
  assert.ok(!/achillien/i.test(parId.get('auto-proxy-servitor').traitsTexte));
  assert.match(ARMES_BESTIAIRE_MECHANICUS_JOUEUR['blaster-phosphore'].resume, /Rapprochée/, 'trait Close -> « Rapprochée » (armes-core.js)');
  assert.ok(!/\bCourte\b/.test(ARMES_BESTIAIRE_MECHANICUS_JOUEUR['blaster-phosphore'].resume), 'plus de « Courte » pour le trait Close');
  // instincts alignés sur vehicules.js (table p. 113) : Distance, Téméraire, « ou défend son maître »
  assert.match(parId.get('kastelan-robot').traitsTexte, /Distance \(tire sur l’ennemi le plus proche/, 'instinct Distance (p. 113, 116)');
  assert.match(parId.get('combat-servitor').traitsTexte, /Mêlée ou Distance, Téméraire/, 'instincts p. 120');
  assert.match(parId.get('kataphron-breacher').traitsTexte, /Mêlée \(charge l’ennemi le plus proche ou défend son maître\)/, 'instinct Mêlée p. 113, 117');
  assert.ok(!/Sans peur|À distance/.test(BESTIAIRE_MECHANICUS_JOUEUR.map(p => p.traitsTexte).join(' ')), 'plus de « Sans peur » ni « À distance »');
  // cohérence compétences : « Logique (Enquête) » comme donnees-depart.js et bestiaire-core
  assert.equal(parId.get('skitarii-vanguard-alpha').competences['Logique (Enquête)'], 55, 'p. 151');
  assert.equal(parId.get('skitarii-vanguard').competences['Logique (Enquête)'], 45, 'p. 151');
  // slug dédié pour la masse à choc des Skitarii (nomEn « Shock Maul » aussi porté par l’électro-matraque, Core p. 128)
  assert.ok(ARMES_BESTIAIRE_MECHANICUS_JOUEUR['masse-a-choc-skitarii'], 'slug masse-a-choc-skitarii');
  assert.ok(!ARMES_BESTIAIRE_MECHANICUS_JOUEUR['masse-a-choc'], 'plus d’id masse-a-choc');
  assert.ok(!ARMES_CORE['masse-a-choc-skitarii'] && !ARMES_CORE['masse-a-choc'], 'l’électro-matraque reste la seule masse à choc du Core');
  for (const id of ['skitarii-ranger-alpha', 'skitarii-vanguard-alpha']) {
    assert.ok(parId.get(id).armes.includes('masse-a-choc-skitarii'), `${id} : masse à choc skitarii`);
  }
});
