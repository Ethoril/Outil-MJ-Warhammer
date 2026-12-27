/**
 * Règles d'Imperium Maledictum (moteur pur).
 * Module pur : aucun accès au DOM, aucun hasard non injectable (les fonctions qui jettent des dés
 * reçoivent un générateur `rng` (() => [0, 1[) ou un `lancer(expression)` injecté).
 *
 * Source : Imperium Maledictum Core Book, qui fait foi. Les commentaires citent la page imprimée
 * du livre (page du PDF = page imprimée). Yards = mètres, même valeur sans conversion.
 * Imports autorisés : ./tables-critiques.js et l'analyse commune des expressions de dés (js/core/saisie-commune.js).
 */

import { TABLE_MALADRESSE, TABLES_CRITIQUES, consulterMaladresse, consulterCritique } from './tables-critiques.js';
import { analyserExpression, lancerExpression, bornesExpression } from '../js/core/saisie-commune.js';

export { TABLE_MALADRESSE, TABLES_CRITIQUES, consulterMaladresse, consulterCritique };

// ---------------------------------------------------------------------------
// Constantes
// ---------------------------------------------------------------------------

/** Les neuf Caractéristiques (p. 50). */
export const CARACS = Object.freeze(['CC', 'CT', 'F', 'E', 'Ag', 'Int', 'Per', 'FM', 'Soc']);

/**
 * Difficultés d'un test (p. 188). Libellés français selon le vocabulaire Warhammer :
 * « Accessible » (+20), « Intermédiaire » (+0).
 */
export const DIFFICULTES = Object.freeze({
  'tres-facile': Object.freeze({ id: 'tres-facile', libelle: 'Très facile', modif: +60, page: 188 }),
  'facile': Object.freeze({ id: 'facile', libelle: 'Facile', modif: +40, page: 188 }),
  'accessible': Object.freeze({ id: 'accessible', libelle: 'Accessible', modif: +20, page: 188 }),
  'intermediaire': Object.freeze({ id: 'intermediaire', libelle: 'Intermédiaire', modif: 0, page: 188 }),
  'difficile': Object.freeze({ id: 'difficile', libelle: 'Difficile', modif: -10, page: 188 }),
  'ardu': Object.freeze({ id: 'ardu', libelle: 'Ardu', modif: -20, page: 188 }),
  'tres-ardu': Object.freeze({ id: 'tres-ardu', libelle: 'Très ardu', modif: -30, page: 188 })
});

/** Portées (p. 201-202). */
export const PORTEES = Object.freeze(['immediate', 'courte', 'moyenne', 'longue', 'extreme']);

/** Vitesses (p. 202). */
export const VITESSES = Object.freeze(['lente', 'normale', 'rapide']);

/** Tailles (p. 201). */
export const TAILLES = Object.freeze(['minuscule', 'petite', 'moyenne', 'grande', 'enorme', 'monstrueuse']);

/** Couvert : bonus d'armure contre les attaques à distance (p. 204, 210). */
export const COUVERT = Object.freeze({ aucun: 0, leger: 2, moyen: 4, lourd: 6 });

/** Rôles de PNJ (p. 317). */
export const ROLES_PNJ = Object.freeze(['troupe', 'elite', 'chef']);

/**
 * États (Conditions, Annexe IV p. 356-357 ; `desespere` p. 197 ; `surpris` p. 199).
 * `niveaux` : l'état existe en deux paliers (mineur / majeur), p. 356-357.
 */
export const ETATS = Object.freeze([
  Object.freeze({ id: 'enflamme', libelle: 'Enflammé', niveaux: true, page: 356 }),
  Object.freeze({ id: 'hemorragique', libelle: 'Hémorragique', niveaux: true, page: 356 }),
  Object.freeze({ id: 'aveugle', libelle: 'Aveuglé', niveaux: false, page: 356 }),
  Object.freeze({ id: 'assourdi', libelle: 'Assourdi', niveaux: false, page: 356 }),
  Object.freeze({ id: 'extenue', libelle: 'Exténué', niveaux: true, page: 356 }),
  Object.freeze({ id: 'effraye', libelle: 'Effrayé', niveaux: true, page: 357 }),
  Object.freeze({ id: 'neutralise', libelle: 'Neutralisé', niveaux: false, page: 357 }),
  Object.freeze({ id: 'surcharge', libelle: 'Surchargé', niveaux: false, page: 357 }),
  Object.freeze({ id: 'empoisonne', libelle: 'Empoisonné', niveaux: true, page: 357 }),
  Object.freeze({ id: 'a-terre', libelle: 'À terre', niveaux: false, page: 357 }),
  Object.freeze({ id: 'entrave', libelle: 'Entravé', niveaux: true, page: 357 }),
  Object.freeze({ id: 'sonne', libelle: 'Sonné', niveaux: true, page: 357 }),
  Object.freeze({ id: 'inconscient', libelle: 'Inconscient', niveaux: false, page: 357 }),
  Object.freeze({ id: 'desespere', libelle: 'Désespéré', niveaux: false, page: 197 }),
  Object.freeze({ id: 'surpris', libelle: 'Surpris', niveaux: false, page: 199 })
]);

/** Localisations de touche (p. 211). */
export const LOCALISATIONS = Object.freeze(['tete', 'bras-g', 'bras-d', 'jambe-g', 'jambe-d', 'corps']);

// ---------------------------------------------------------------------------
// Caractéristiques dérivées
// ---------------------------------------------------------------------------

/** Une Malignité (ou mutation) notée par son id ou par son entrée de table. */
const porte = (liste, id) => (liste ?? []).some(x => (typeof x === 'string' ? x : x?.id) === id);

/** Corruption gagnée en plus à chaque gain : +1 avec la Malignité « Cœur noir » (p. 223). */
export const surcroitCoeurNoir = porteur => (porte(porteur?.malignites, 'coeur-noir') ? 1 : 0);

/** Corruption gagnée en plus à chaque jet sur la table des Périls du Warp : +1 avec « Éveil psychique » (p. 223). */
export const surcroitEveilPsychique = porteur => (porte(porteur?.malignites, 'eveil-psychique') ? 1 : 0);

/** « Régénération du Warp » (p. 222) : le Destin tombe à 0 et ne se regagne jamais. */
export const destinPerdu = porteur => porte(porteur?.mutations, 'regeneration-du-warp');

/** Bonus de caractéristique = premier chiffre (dizaines), p. 50 (ex. F 39 → 3, FM 51 → 5). */
export const bonusCarac = v => Math.floor((Number(v) || 0) / 10);

/** Blessures max = bonus de F + 2 × bonus d'E + bonus de FM (p. 88). */
export function blessuresMax(carac) {
  return bonusCarac(carac.F) + 2 * bonusCarac(carac.E) + bonusCarac(carac.FM);
}

/**
 * Blessures critiques max : 0 pour une Troupe, 1 pour une Élite, sinon bonus d'E (p. 88, 317).
 * Exceptions : un Tech-thrall de rôle Troupe reçoit des blessures critiques égales au bonus d'E
 * (Mechanicus Joueur p. 113), d'où l'option `techThrall` ; idem pour un Familier de rôle Troupe
 * (IPG p. 109), d'où l'option `familier`.
 */
export function critiquesMax(carac, role = 'pj', { techThrall = false, familier = false } = {}) {
  if (role === 'troupe') return (techThrall || familier) ? bonusCarac(carac.E) : 0; // IPG p. 109 : critiques = BE malgré le rôle Troupe
  if (role === 'elite') return 1;
  return bonusCarac(carac.E);
}

/** Initiative = bonus de Per + bonus d'Agi (p. 88, 198). */
export const initiativeDe = carac => bonusCarac(carac.Per) + bonusCarac(carac.Ag);

// ---------------------------------------------------------------------------
// Jets de pourcentage (d100)
// ---------------------------------------------------------------------------

/** Jet 1..100 ; la chaîne '00' vaut 100. */
export function normaliserJet(v) {
  const n = typeof v === 'string' && v.trim() === '00' ? 100 : Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 100) throw new RangeError(`Jet hors de 1-100 : ${v}`);
  return n;
}

/** K5 : total saisi d'une expression de dés (« 1d10 », « 1d5 »…), entier dans ses bornes, sinon RangeError comme un d100. */
export function normaliserLancer(v, expression) {
  const bornes = bornesExpression(expression);
  if (!bornes) return v;
  if (!Number.isInteger(v) || v < bornes.min || v > bornes.max) throw new RangeError(`Jet hors de ${bornes.min}-${bornes.max} : ${v} (${expression})`);
  return v;
}

/** Inverse dizaines et unités (Avantage/Désavantage, p. 189) : 100 reste 100, 72 → 27, 28 → 82. */
export function inverserJet(v) {
  const n = normaliserJet(v);
  return n === 100 ? 100 : (n % 10) * 10 + Math.floor(n / 10);
}

/**
 * Avantage / Désavantage (p. 189) : les sources s'annulent une pour une ; chaque source
 * restante au-delà de la première ajoute ±10 au seuil avant le DR.
 */
export function resumerAvantage({ avantages = [], desavantages = [] } = {}) {
  const net = avantages.length - desavantages.length;
  if (net > 0) return { net, inversion: 'facultative', modifSeuil: (net - 1) * 10 };
  if (net < 0) return { net, inversion: 'imposee', modifSeuil: (1 - Math.abs(net)) * 10 };
  return { net: 0, inversion: 'aucune', modifSeuil: 0 };
}

/** Palier de résultat d'après le DR (table des résultats, p. 187). */
export function palierResultat(dr, reussi) {
  if (reussi) {
    if (dr >= 5) return { id: '+5', libelle: 'Réussite éclatante' };
    if (dr >= 3) return { id: '+3', libelle: 'Réussite impressionnante' };
    if (dr >= 1) return { id: '+1', libelle: 'Réussite' };
    return { id: '+0', libelle: 'Réussite marginale' };
  }
  if (dr === 0) return { id: '-0', libelle: 'Échec marginal' };
  if (dr >= -2) return { id: '-1', libelle: 'Échec' };
  if (dr >= -4) return { id: '-3', libelle: 'Échec impressionnant' };
  return { id: '-5', libelle: 'Échec éclatant' };
}

/** Évalue un jet donné contre le seuil effectif (p. 186-188, 213). */
function evaluerJet({ seuilEffectif, jet, bonusDR = 0, kind = 'test' }) {
  const drBase = Math.floor(seuilEffectif / 10) - Math.floor(jet / 10); // p. 187 : dizaines du seuil - dizaines du jet
  let dr = drBase + bonusDR; // ajustements de DR (Ex. : Supériorité), p. 187
  let reussi;
  if (jet <= 5) {
    // p. 188 : 01-05 toujours un succès, même si le seuil effectif est < 05 (ex. Casseum) ;
    // si le jet dépasse le seuil et qu'aucun ajustement ne relève le DR, c'est une réussite marginale +0.
    reussi = true;
    if (dr < 0) dr = 0;
  } else if (jet >= 96) {
    // p. 188 : 96-00 toujours un échec, même si le seuil effectif est >= 96 ;
    // si le jet est sous le seuil, c'est au pire un échec marginal -0.
    reussi = false;
    if (dr >= 0) dr = 0;
  } else if (dr > 0) {
    reussi = true;
  } else if (dr === 0) {
    // p. 187 : un ajustement portant le DR à 0 donne une réussite marginale (+0) ; sans ajustement,
    // DR 0 réussit si le jet est sous le seuil, sinon échec marginal (-0).
    reussi = bonusDR !== 0 ? true : jet <= seuilEffectif;
  } else {
    reussi = false;
  }
  const combat = kind === 'melee' || kind === 'tir';
  const double = jet === 100 || jet % 11 === 0; // p. 213 : 11, 22, ... 99, 100
  const maladresseAuto = jet >= 99; // p. 188 : 99-00 est toujours une maladresse
  return {
    jet, dr, reussi,
    palier: palierResultat(dr, reussi),
    maladresseAuto,
    // p. 213 : double à DR positif (+0 compris) et succès → critique ; double à DR négatif
    // (-0 compris) ou échec → maladresse ; 99-00 → maladresse même en cas de succès.
    critique: combat && double && reussi,
    maladresse: combat && (maladresseAuto || (double && !reussi))
  };
}

/**
 * Apport d'une tentative à un test étendu (Core p. 190) : un succès ajoute toujours au moins 1 DR,
 * un échec en retire toujours au moins 1. `reussi` absent : lu sur le signe du DR
 * (0 = réussite marginale, p. 187), pour un DR saisi sans le test.
 */
export function apportTestEtendu({ reussi = null, dr = 0 } = {}) {
  const n = Math.trunc(Number(dr) || 0);
  const succes = reussi === null || reussi === undefined ? n >= 0 : reussi === true;
  return succes ? Math.max(1, n) : Math.min(-1, n);
}

/** Core p. 190 : un total qui passe sous 0 fait échouer (le test étendu peut être recommencé). */
export const testEtenduEchoue = total => Number(total) < 0;

/**
 * Prépare/évalue un test (p. 186-189, 213). `seuil` = compétence/caractéristique de base,
 * `difficulte` (défaut 'intermediaire'), `avantages`/`desavantages` (tableaux de sources, p. 189),
 * `bonusDR` = ajustement de DR (Ex. : Supériorité, p. 187), `kind` = 'test' | 'melee' | 'tir'.
 * Retourne un aperçu avec les options légales d'inversion des dés (p. 189) : `choixRequis` si
 * l'Avantage permet de choisir, `inversionForcee` si le Désavantage impose d'inverser.
 */
export function prevoirTest({ seuil, jet, difficulte = 'intermediaire', avantages = [], desavantages = [], bonusDR = 0, modifDifficulte = 0, kind = 'test' } = {}) {
  const diff = DIFFICULTES[difficulte];
  if (!diff) throw new RangeError(`Difficulté inconnue : ${difficulte}`);
  const j = normaliserJet(jet);
  const avantage = resumerAvantage({ avantages, desavantages });
  // p. 188 : la difficulté s'ajoute au seuil ; on peut lancer même si le seuil effectif est <= 0
  // grâce au succès automatique des 01-05 (ex. Casseum, p. 188).
  // `modifDifficulte` (défaut 0) : cran de difficulté supplémentaire (ex. relais Warp au-delà de
  // la Longue portée, IPG p. 108) — s'ajoute au seuil comme la difficulté, jamais au DR (p. 187).
  const seuilEffectif = Math.max(0, (Number(seuil) || 0) + diff.modif + (Number(modifDifficulte) || 0) + avantage.modifSeuil);
  const inverse = inverserJet(j);
  let options;
  let choixRequis = false;
  let inversionForcee = false;
  let optionAppliquee = 'keep';
  if (avantage.net > 0 && inverse < j) {
    // p. 189 : avec Avantage, on PEUT inverser si cela profite (ex. 72 → 27).
    options = [
      { id: 'keep', ...evaluerJet({ seuilEffectif, jet: j, bonusDR, kind }) },
      { id: 'reverse', ...evaluerJet({ seuilEffectif, jet: inverse, bonusDR, kind }) }
    ];
    choixRequis = true;
  } else if (avantage.net < 0 && inverse > j) {
    // p. 189 : avec Désavantage, on DOIT inverser si cela aggrave (ex. 28 → 82).
    options = [{ id: 'reverse', ...evaluerJet({ seuilEffectif, jet: inverse, bonusDR, kind }) }];
    inversionForcee = true;
    optionAppliquee = 'reverse';
  } else {
    options = [{ id: 'keep', ...evaluerJet({ seuilEffectif, jet: j, bonusDR, kind }) }];
  }
  const appliquee = options.find(o => o.id === optionAppliquee);
  return {
    seuil: Number(seuil) || 0, jetLance: j, difficulte, kind, bonusDR,
    avantage, seuilEffectif,
    choixRequis, inversionForcee, optionAppliquee,
    options,
    ...appliquee // `jet` du résultat = jet effectivement évalué (inversé si option 'reverse')
  };
}

/** Retourne le résultat figé de l'option choisie ('keep' ou 'reverse') d'un aperçu de test. */
export function selectionnerOptionTest(apercu, optionId) {
  const opt = apercu.options.find(o => o.id === optionId);
  if (!opt) throw new RangeError(`Option inconnue : ${optionId}`);
  return { ...apercu, ...opt, optionAppliquee: optionId, choixRequis: false };
}

/**
 * Test opposé (p. 190) : DR le plus haut l'emporte, `drNet` = différence ; à DR égal, la compétence
 * effective la plus haute l'emporte (`drNet` 0) ; sinon égalité parfaite laissée au MJ.
 * p. 187, 190, 213 : +0 (réussite marginale) est un DR positif, -0 (échec marginal) un DR négatif ;
 * si les deux camps ont un DR de 0 et qu'un seul a réussi, ce camp gagne avec `drNet` 0.
 */
export function resoudreTestOppose(init, adv) {
  if (init.dr === 0 && adv.dr === 0 && init.reussi !== adv.reussi) {
    return { gagnant: init.reussi ? 'init' : 'adv', drNet: 0, egaliteParfaite: false };
  }
  if (init.dr !== adv.dr) {
    return { gagnant: init.dr > adv.dr ? 'init' : 'adv', drNet: init.dr - adv.dr, egaliteParfaite: false };
  }
  if (init.seuilEffectif !== adv.seuilEffectif) {
    return { gagnant: init.seuilEffectif > adv.seuilEffectif ? 'init' : 'adv', drNet: 0, egaliteParfaite: false };
  }
  return { gagnant: null, egaliteParfaite: true, drNet: 0 };
}

/** Localisation de touche d'après le chiffre des unités du jet (p. 211) : 1 tête, 2 bras G, 3 bras D, 4 jambe G, 5 jambe D, 6-0 corps. */
export function localisationDuJet(jet) {
  const unite = normaliserJet(jet) % 10; // 100 → 0 → corps
  switch (unite) {
    case 1: return 'tete';
    case 2: return 'bras-g';
    case 3: return 'bras-d';
    case 4: return 'jambe-g';
    case 5: return 'jambe-d';
    default: return 'corps';
  }
}

// ---------------------------------------------------------------------------
// Armure, dégâts, blessures
// ---------------------------------------------------------------------------

function traitNormalise(t) {
  if (typeof t === 'string') {
    const m = t.match(/^penetrating\D*(\d+)\D*$/i);
    if (m) return { id: 'penetrating', valeur: Number(m[1]) };
    return { id: t.toLowerCase(), valeur: 0 };
  }
  return { id: String(t?.id ?? '').toLowerCase(), valeur: Number(t?.valeur) || 0 };
}

/**
 * Armure effective contre une attaque (p. 124-125, 204, 210). `Ineffective` double l'armure totale
 * (p. 124) ; `Penetrating(X)` ignore X points d'armure (min 0, p. 125) ; `ignoreCouvert` (Flamer p. 124,
 * action Cibler une localisation p. 210) ignore le couvert.
 * - `face` + `armureArriere` (MRG p. 62) : armure directionnelle (ex. 6 devant / 3 derrière) ;
 *   `face: 'arriere'` lit `armureArriere` (retombe sur `armureBase` si absent). Sans `face`, comportement
 *   inchangé.
 * - `modsArmure` (MRG p. 65) : `ceramite` ajoute +2 armure contre une arme `flamer` ou `spread` et ajoute
 *   le trait `loud` à l'armure ; `additional-plating` ajoute +1 armure et ajoute `loud` si l'armure
 *   (`traitsArmure`) n'a pas le trait `mesh`. Les deux mods interdisent tout autre mod (niveau données).
 */
export function calculerArmureEffective({ armureBase = 0, armureArriere = null, face = null, couvert = 0, traitsArme = [], modsArmure = [], traitsArmure = [], ignoreCouvert = false } = {}) {
  const traits = traitsArme.map(traitNormalise);
  const mods = modsArmure.map(traitNormalise);
  const traitsArm = traitsArmure.map(traitNormalise);
  const couvertApplique = ignoreCouvert ? 0 : (Number(couvert) || 0);
  // MRG p. 62 : armure directionnelle ; face 'arriere' -> armureArriere (défaut : armureBase).
  const baseEffective = face === 'arriere' ? (armureArriere ?? armureBase) : armureBase;
  // MRG p. 65 : mods d'armure.
  const idsArme = new Set(traits.map(t => t.id));
  const ceramique = mods.some(m => m.id === 'ceramite' || m.id === 'ceramique');
  const additionalPlating = mods.some(m => m.id === 'additional-plating' || m.id === 'plaques-supplementaires');
  let bonusMods = 0;
  if (ceramique && (idsArme.has('flamer') || idsArme.has('spread'))) bonusMods += 2; // p. 65 : +2 vs flamer/spread
  if (additionalPlating) bonusMods += 1; // p. 65 : +1 armure
  let total = (Number(baseEffective) || 0) + bonusMods + couvertApplique;
  const ineffective = traits.some(t => t.id === 'ineffective');
  if (ineffective) total *= 2; // p. 124 : toute l'armure est doublée contre une arme Ineffective
  const penetration = traits.filter(t => t.id === 'penetrating').reduce((s, t) => s + t.valeur, 0);
  const armureEffective = Math.max(0, total - penetration); // p. 125 : Penetrating ignore de l'armure
  const traitsAjoutes = [];
  if (ceramique) traitsAjoutes.push('loud'); // p. 65 : la céramite ajoute Loud
  // p. 65 : Loud si l'armure n'est pas Mesh (sans doublon si la céramite l'a déjà ajouté).
  if (additionalPlating && !traitsArm.some(t => t.id === 'mesh') && !traitsAjoutes.includes('loud')) traitsAjoutes.push('loud');
  return {
    armureEffective,
    detail: {
      armureBase: Number(armureBase) || 0, baseEffective: Number(baseEffective) || 0, face: face ?? null,
      couvertApplique, ineffective, penetration, bonusMods,
      mods: { ceramique, additionalPlating }, traitsAjoutes
    }
  };
}

/**
 * Encombrement ajouté par les mods d'armure (MRG p. 65) : le premier mod ne pénalise pas,
 * chaque mod supplémentaire ajoute +1 Enc. `encombrementModsArmure(0)` et `(1)` rendent 0.
 */
export function encombrementModsArmure(nbMods) {
  return Math.max(0, (Number(nbMods) || 0) - 1);
}

/**
 * Un mod d'armure est-il endommagé par un critique (MRG p. 65) ? Jet de sévérité BRUT (sans ajouts) :
 * un nombre impair endommage le mod.
 */
export function modArmureEndommage(jetSeveriteBrut) {
  return (Number(jetSeveriteBrut) || 0) % 2 === 1;
}

/** Dégâts finaux = dégâts de base + DR - armure effective, minimum 0 (p. 211-212). */
export function resoudreDegats({ degatsBase, dr = 0, armureEffective = 0 } = {}) {
  return Math.max(0, (Number(degatsBase) || 0) + (Number(dr) || 0) - (Number(armureEffective) || 0));
}

/**
 * Applique des dégâts à une cible (p. 214-216, 317).
 * - Blessures plafonnées au maximum (p. 214) ; l'excédent sert de bonus de sévérité (1d10 + excédent, p. 215).
 * - Atteindre le maximum de blessures avec un coup qui fait des dégâts → test d'Endurance (Douleur)
 *   (caractéristique E) Intermédiaire ou inconscient (p. 214), et tout coup suivant qui blesse est critique.
 * - Blessure critique si coup critique (double, p. 213) ou excédent > 0, sauf coup retenu (p. 215).
 * - Troupe : toute blessure critique la met hors combat (p. 317) ; Élite : idem dès sa deuxième
 *   blessure critique non traitée (p. 317) ; PJ/Chef : mort en fin de round si les blessures
 *   critiques non traitées dépassent le bonus d'E (p. 88, 214-215).
 */
export function appliquerDegats({ blessures, blessuresMax, critiquesNonTraitees = 0, critiquesMax = 0, role = 'pj', degats, coupCritique = false, retenirCoups = false } = {}) {
  const avant = Number(blessures) || 0;
  const max = Number(blessuresMax) || 0;
  const deg = Number(degats) || 0;
  const nouvellesBlessures = Math.min(max, avant + deg); // p. 214 : jamais plus que le maximum
  const excedent = Math.max(0, avant + deg - max); // p. 215 : bonus de sévérité du jet de critique
  const seuilAtteint = avant + deg >= max && deg > 0; // p. 214
  const critiqueDeclenche = !retenirCoups && (coupCritique || excedent > 0); // p. 215 (coup retenu : pas de critique)
  const nonTraitees = Number(critiquesNonTraitees) || 0;
  const critiquesApres = nonTraitees + (critiqueDeclenche ? 1 : 0);
  const mortSubiteRole = critiqueDeclenche && (role === 'troupe' || (role === 'elite' && nonTraitees >= 1)); // p. 317
  return {
    blessuresAvant: avant,
    blessures: nouvellesBlessures,
    degats: deg,
    excedent,
    jetEnduranceRequis: seuilAtteint, // p. 214 : test d'Endurance (Douleur) (E) Intermédiaire ou inconscient
    blesseCritiquementSeuil: seuilAtteint,
    critiqueDeclenche,
    severiteBonus: excedent, // p. 215 : la sévérité se lance à 1d10 + excédent
    critiquesNonTraiteesApres: critiquesApres,
    mourant: critiquesApres > (Number(critiquesMax) || 0), // p. 88, 214-215 : mort en fin de round
    mortSubiteRole,
    role
  };
}

/**
 * Esquive d'une attaque à distance (p. 212) : si le test d'esquive réussit, le DR de l'attaque est
 * réduit du DR de l'esquive ; à +0 ou moins, l'attaque manque entièrement.
 */
export function resoudreEsquiveDistance({ drAttaque, testDefense } = {}) {
  const attaque = Number(drAttaque) || 0;
  if (testDefense && testDefense.reussi) {
    const drDefense = Math.max(0, Number(testDefense.dr) || 0);
    const drFinal = attaque - drDefense;
    if (drFinal <= 0) return { touche: false, esquive: true, drAttaque: attaque, drDefense, drFinal: 0 };
    return { touche: true, esquive: false, drAttaque: attaque, drDefense, drFinal };
  }
  return { touche: true, esquive: false, drAttaque: attaque, drDefense: 0, drFinal: attaque };
}

/** Désespéré : au début du tour, Supériorité du groupe > Résolution du PNJ (p. 197). */
export const verifierDesespere = (superiorite, resolution) => (Number(superiorite) || 0) > (Number(resolution) || 0);

// ---------------------------------------------------------------------------
// Règles optionnelles du chapitre du MJ (p. 314) : désactivées par défaut
// ---------------------------------------------------------------------------

/** Options de règles du MJ (p. 314) : « Tir en mêlée » et « Résistance aux États », désactivées par défaut. */
export const OPTIONS_REGLES_DEFAUT = Object.freeze({ tirEnMelee: false, resistanceEtats: false });

/**
 * Résistance aux États (option p. 314) : compétence et spécialisation de résistance de chacune des
 * 12 conditions du tableau « Condition Resistance » p. 314. `caracFallback` = caractéristique de la
 * compétence parente (p. 92 : Athlétisme F, Réflexes Ag, Endurance E, Discipline FM).
 * Les états sans entrée (aveugle, desespere, surpris) ne se résistent pas → `competenceResistanceEtat` renvoie null.
 */
export const RESISTANCE_ETATS = Object.freeze({
  enflamme: Object.freeze({ competence: 'Réflexes (Esquive)', caracFallback: 'Ag', page: 314 }),
  hemorragique: Object.freeze({ competence: 'Endurance (Résistance)', caracFallback: 'E', page: 314 }),
  assourdi: Object.freeze({ competence: 'Endurance (Douleur)', caracFallback: 'E', page: 314 }),
  extenue: Object.freeze({ competence: 'Endurance (Résistance)', caracFallback: 'E', page: 314 }),
  effraye: Object.freeze({ competence: 'Discipline (Peur)', caracFallback: 'FM', page: 314 }),
  neutralise: Object.freeze({ competence: 'Endurance (Résistance)', caracFallback: 'E', page: 314 }),
  surcharge: Object.freeze({ competence: 'Athlétisme (Force)', caracFallback: 'F', page: 314 }),
  empoisonne: Object.freeze({ competence: 'Endurance (Poison)', caracFallback: 'E', page: 314 }),
  'a-terre': Object.freeze({ competence: 'Réflexes (Équilibre)', caracFallback: 'Ag', page: 314 }),
  entrave: Object.freeze({ competence: 'Athlétisme (Force)', caracFallback: 'F', page: 314 }),
  sonne: Object.freeze({ competence: 'Endurance (Douleur)', caracFallback: 'E', page: 314 }),
  inconscient: Object.freeze({ competence: 'Endurance (Résistance)', caracFallback: 'E', page: 314 })
});

/** Compétence de résistance d'un état (option p. 314) : `{ competence, caracFallback, page: 314 }`, ou null si l'état n'est pas dans le tableau. */
export function competenceResistanceEtat(etatId) {
  const entree = RESISTANCE_ETATS[etatId];
  if (!entree) return null;
  return { competence: entree.competence, caracFallback: entree.caracFallback, page: entree.page };
}

/**
 * Tir en mêlée (option p. 314) : -1 DR par combattant actuellement engagé avec la cible visée.
 * Malgré la pénalité, un succès touche la cible ; un échec qui aurait réussi sans la pénalité touche
 * à la place l'un des autres combattants engagés (le MJ choisit parmi `autreEngagesIds`).
 * 01-05 reste toujours réussi et 96-00 toujours raté (p. 188).
 * `apAttaque` = aperçu du tir avant pénalité (`{ jet, seuilEffectif, dr, reussi }`).
 */
export function resoudreTirEnMelee({ apAttaque, nbEngagesCible, autreEngagesIds = [] } = {}) {
  const jet = normaliserJet(apAttaque?.jet);
  const seuil = Number(apAttaque?.seuilEffectif) || 0;
  const drAjuste = (Number(apAttaque?.dr) || 0) - Math.max(0, Number(nbEngagesCible) || 0); // p. 314 : -1 DR par engagé
  let reussi;
  if (jet <= 5) reussi = true; // p. 188 : 01-05 toujours réussi
  else if (jet >= 96) reussi = false; // p. 188 : 96-00 toujours raté
  else reussi = drAjuste > 0 || (drAjuste === 0 && jet <= seuil);
  // p. 188 : une réussite automatique 01-05 est au pire une réussite marginale (+0) et un échec
  // automatique 96-00 au pire un échec marginal (-0) : on réutilise evaluerJet pour borner le DR final.
  const drBase = Math.floor(seuil / 10) - Math.floor(jet / 10); // p. 187 : dizaines du seuil - dizaines du jet
  const drFinal = evaluerJet({ seuilEffectif: seuil, jet, bonusDR: drAjuste - drBase, kind: 'tir' }).dr;
  const rateMaisReussiraitSansPenalite = apAttaque?.reussi === true && !reussi;
  if (rateMaisReussiraitSansPenalite && autreEngagesIds.length > 0) {
    // p. 314 : l'attaque touche l'un des autres combattants engagés avec la cible
    return { toucheCible: false, toucheAllieOuAutre: true, candidats: [...autreEngagesIds], drFinal, reussi, page: 314 };
  }
  return { toucheCible: reussi, toucheAllieOuAutre: false, candidats: [], drFinal, reussi, page: 314 };
}

/**
 * Manœuvre évasive d'un véhicule (p. 226-227) : le DR obtenu est un malus de DR au test des
 * attaques À DISTANCE contre le véhicule — une touche peut devenir un échec. 01-05 reste toujours
 * réussi et 96-00 toujours raté (p. 188). `apAttaque` = aperçu du tir avant malus
 * (`{ jet, seuilEffectif, dr, reussi }`) ; `malusDR` = DR de la manœuvre évasive.
 */
export function resoudreTirEvasif({ apAttaque, malusDR = 0 } = {}) {
  const jet = normaliserJet(apAttaque?.jet);
  const seuil = Number(apAttaque?.seuilEffectif) || 0;
  const malus = Math.max(0, Number(malusDR) || 0); // p. 227 : DR soustrait au test du tir
  const drAjuste = (Number(apAttaque?.dr) || 0) - malus;
  let reussi;
  if (jet <= 5) reussi = true; // p. 188 : 01-05 toujours réussi
  else if (jet >= 96) reussi = false; // p. 188 : 96-00 toujours raté
  else reussi = drAjuste > 0 || (drAjuste === 0 && jet <= seuil);
  // p. 188 : idem resoudreTirEnMelee, on réutilise evaluerJet pour borner le DR final
  const drBase = Math.floor(seuil / 10) - Math.floor(jet / 10); // p. 187 : dizaines du seuil - dizaines du jet
  const drFinal = evaluerJet({ seuilEffectif: seuil, jet, bonusDR: drAjuste - drBase, kind: 'tir' }).dr;
  return { reussi, touche: reussi, drFinal, malusDR: malus, page: 227 };
}

// ---------------------------------------------------------------------------
// Boucliers et Champs de force (p. 142)
// ---------------------------------------------------------------------------

/**
 * Bouclier (p. 142). `rating` = trait Bouclier (X) de l'équipement (p. 141).
 * - `rating > 0` : plus de Désavantage à parer une attaque de mêlée sans arme de mêlée ;
 * - si une arme de mêlée est portée en même temps, elle gagne le trait Defensive (p. 124) ;
 * - Avantage aux tests opposés d'Athlétisme (Force) pour Défendre une Zone (p. 207) ;
 * - si `attaqueDistanceHorsZone`, bonus d'armure de `rating` contre les attaques à distance
 *   venant d'une autre Zone, jusqu'au prochain tour (1 fois par round contre une Zone donnée) ;
 * - si `rend > 0` (trait Rend de l'attaque, p. 125) et que le bouclier est réellement porté
 *   (`rating > 0`) : le bouclier est détruit et ne confère plus aucun bonus d'armure ; si
 *   `rend > rating` les dégâts passent normalement, sinon l'attaque est annulée.
 */
export function resoudreBouclier({ rating, armeMelee = false, attaqueDistanceHorsZone = false, rend = 0 } = {}) {
  const r = Number(rating) || 0;
  const res = {
    rating: r,
    sansDesavantageMelee: r > 0,
    armeMeleeDefensive: r > 0 && armeMelee === true,
    avantageDefendreZone: r > 0, // Avantage Athlétisme (Force) pour Défendre une Zone, p. 142, 207
    bonusArmure: attaqueDistanceHorsZone && r > 0 ? r : 0,
    detruit: false,
    annulee: false,
    page: 142
  };
  const rendValeur = Number(rend) || 0;
  // p. 142 : « si vous utilisez un bouclier » contre une attaque Rend, le bouclier est détruit ;
  // sans bouclier (rating 0), Rend ne détruit rien et n'annule rien.
  if (r > 0 && rendValeur > 0) {
    res.detruit = true; // p. 142 : un bouclier utilisé contre une attaque Rend est détruit
    res.annulee = !(rendValeur > r); // Rend > Rating → dégâts normaux ; sinon attaque sans effet
    res.bonusArmure = 0; // bouclier détruit : plus aucun bonus d'armure, p. 142
  }
  return res;
}

/** Champs de force (p. 142) : Protection (expression de dés) et Overload (seuil de surcharge). */
export const CHAMPS_FORCE = Object.freeze({
  refractor: Object.freeze({ id: 'refractor', nom: 'Champ réfracteur', protection: '1d10', overload: 10, page: 142 }),
  conversion: Object.freeze({ id: 'conversion', nom: 'Champ de conversion', protection: '2d10', overload: 20, page: 142 }),
  // IPG p. 92 : l'Icône du Juste compte comme un champ de conversion (flash aveuglant si 10+ réduits)
  'icon-of-the-just': Object.freeze({ id: 'icon-of-the-just', nom: 'Icône du Juste', protection: '1d10+5', overload: 15, type: 'conversion', page: 92 })
});

/**
 * Alias des ids de champs de force utilisés par les catalogues (`imperium/donnees/*.js`) vers les ids
 * de `CHAMPS_FORCE`. Le rosarius est une variante de champ de conversion offerte à l'Ecclesiarchie
 * (p. 142). Aucun id n'est renommé : les deux formes coexistent.
 */
const ALIAS_CHAMPS_FORCE = Object.freeze({
  'champ-refracteur': 'refractor',
  'champ-de-conversion': 'conversion',
  'rosarius': 'conversion'
});

/**
 * Résout un id de champ de force vers la définition figée de `CHAMPS_FORCE`, que l'id soit dans la
 * forme moteur (`refractor`, `conversion`, `icon-of-the-just`) ou dans la forme catalogues
 * (`champ-refracteur`, `champ-de-conversion`, `rosarius`). Renvoie null si l'id est inconnu.
 */
export function champForceDe(id) {
  const cle = String(id ?? '');
  if (Object.prototype.hasOwnProperty.call(CHAMPS_FORCE, cle)) return CHAMPS_FORCE[cle];
  const alias = ALIAS_CHAMPS_FORCE[cle];
  return alias ? CHAMPS_FORCE[alias] : null;
}

/**
 * Champ de force (p. 142) : réduit les dégâts AVANT l'armure du résultat de `lancer(protection)`
 * (minimum 0), sans jamais réduire plus de dégâts que l'attaque n'en inflige. Si les dégâts entrants
 * atteignent l'Overload, les dégâts sont tout de même annulés mais le champ s'effondre (hors service
 * jusqu'à réparation). Un champ de conversion qui réduit 10+ dégâts d'une seule attaque embrase toute
 * la Zone (état `aveugle` 1 round, p. 142, 356) SAUF le porteur du champ (p. 142).
 * `lancer(expression)` est injecté (par défaut `lancerExpression`) ; `porteurId` (facultatif) est
 * recopié dans le résultat quand le flash se déclenche, avec `porteurExclu: true`.
 */
export function resoudreChampForce({ champ, degatsEntrants, lancer = null, porteurId = null, reductionMoitie = false } = {}) {
  const degats = Number(degatsEntrants) || 0;
  if (!champ || !champ.actif || champ.horsService) {
    return { degatsApresChamp: degats, surcharge: false, flashZone: false };
  }
  if (degats <= 0) {
    // Aucun dégât entrant : rien à réduire, on ne lance même pas la Protection, p. 142.
    return { degatsApresChamp: 0, reduction: 0, surcharge: false, horsService: false, flashZone: false, page: 142 };
  }
  const jette = lancer || (e => lancerExpression(e));
  const table = champForceDe(champ.id) ?? {};
  const pageChamp = table.page ?? 142;
  const protection = champ.protection ?? table.protection;
  const overload = champ.overload ?? table.overload;
  const estConversion = champ.id === 'conversion' || champ.type === 'conversion' || table.type === 'conversion' || table.id === 'conversion';
  if (overload !== null && overload !== undefined && degats >= overload) {
    // p. 142 : dégâts annulés mais le champ s'effondre et est hors service jusqu'à réparation.
    // Décision du MJ (27/11) : un champ de conversion qui annule ainsi 10 dégâts ou plus déclenche
    // aussi son flash (zone aveuglée, sauf le porteur).
    const flashSurcharge = estConversion && degats >= 10;
    const resSurcharge = { degatsApresChamp: 0, surcharge: true, horsService: true, flashZone: flashSurcharge, page: pageChamp };
    if (flashSurcharge) {
      resSurcharge.porteurExclu = true;
      if (porteurId !== null && porteurId !== undefined) resSurcharge.porteurId = porteurId;
    }
    return resSurcharge;
  }
  // p. 142 : réduction avant l'armure, plafonnée aux dégâts réellement entrants.
  // IPG p. 79 : une lame Xenophase ignore au moins la moitié de la réduction du champ
  // (`reductionMoitie`) -> seule la moitié arrondie à l'inférieur du jet de Protection compte.
  const protectionJetee = Math.max(0, jette(protection));
  const reduction = Math.min(degats, reductionMoitie ? Math.floor(protectionJetee / 2) : protectionJetee);
  // p. 142 : le flash de conversion se teste sur les dégâts réellement réduits (10+ d'une même attaque) ;
  // IPG p. 92 : l'Icône du Juste (type 'conversion') aveugle aussi toute la Zone sur 10+ réduits.
  const flashZone = estConversion && reduction >= 10; // état aveugle 1 round pour toute la Zone SAUF le porteur, p. 142, 356
  const res = {
    degatsApresChamp: Math.max(0, degats - reduction),
    reduction,
    surcharge: false,
    horsService: false,
    flashZone,
    page: pageChamp
  };
  if (reductionMoitie) res.protectionJetee = protectionJetee; // IPG p. 79 : jet avant la moitié Xenophase
  if (flashZone) {
    // p. 142 : le flash aveuglant « n'affecte pas autrement l'utilisateur » : le porteur du champ
    // n'est pas aveuglé. L'exclusion est rendue explicite dans le résultat.
    res.porteurExclu = true;
    if (porteurId !== null && porteurId !== undefined) res.porteurId = porteurId;
  }
  return res;
}

// ---------------------------------------------------------------------------
// Expressions de dés
// ---------------------------------------------------------------------------

// « 1d10+2 », « 2d10 », « -1 », « 0 » → termes `{ signe, n, faces }` (faces 0 = constante n), et leur tirage avec
// `rng` (() => [0, 1[) : analyse tolérante du module commun (js/core/saisie-commune.js), réexportée ici.
export { analyserExpression, lancerExpression };

/**
 * Dégâts subis par tour à cause d'un état (p. 356) : `enflamme` fait 1d5 (mineur) ou 1d10 (majeur)
 * au début du tour, `hemorragique` fait 1 (mineur) ou 3 (majeur) à la fin du tour, 0 sinon.
 * `lancer(expression)` est injecté (par défaut `lancerExpression`).
 */
export function degatsEtatTour(etat, niveau = 'mineur', lancer = null) {
  const jette = lancer || (e => lancerExpression(e));
  if (etat === 'enflamme') return jette(niveau === 'majeur' ? '1d10' : '1d5'); // début de tour, p. 356
  if (etat === 'hemorragique') return niveau === 'majeur' ? 3 : 1; // fin de tour, p. 356
  return 0;
}

// ---------------------------------------------------------------------------
// Quirks & Deficiencies (MRG p. 118-120) : armes, armures, équipement
// ---------------------------------------------------------------------------

/**
 * Tables Quirk & Deficiency du Macharian Requisition Guide (p. 118-120) : 10 quirks (boons) et
 * 10 deficiencies (traits négatifs) par catégorie, tirés au d10. Les quirks véhicules sont dans
 * `vehicules.js` (`QUIRKS_DEFICIENCIES_VEHICULE`) : 80 entrées au total.
 * Chaque entrée : `{ id, nom, nomEn, resume, page }` — `resume` est une paraphrase courte en français,
 * aucun texte du livre recopié. `consulterQuirkDeficiency(categorie, type, jet)` lit l'entrée au jet
 * (1-10) ; la catégorie 'vehicules' est gérée par `vehicules.js` (qui exporte sa propre version
 * couvrant les quatre catégories).
 */
const QD = (id, nom, nomEn, resume, page) => Object.freeze({ id, nom, nomEn, resume, page });

/** Quirks & Deficiencies des ARMES (MRG p. 118, d10). */
export const QUIRKS_DEFICIENCIES_ARMES = Object.freeze({
  quirks: Object.freeze([
    QD('blessing-of-abundance', 'Bénédiction d’abondance', 'Blessing of Abundance', 'Si l’attaque réduit le chargeur à 0, lancer 1d10 : sur 10, il reste 1 munition.', 118),
    QD('opening-salvo', 'Salve d’ouverture', 'Opening Salvo', 'Premier tir de la rencontre : critique sur les succès en multiple de 10 comme sur les doubles.', 118),
    QD('supremacy', 'Suprématie', 'Supremacy', 'Une fois par rencontre avec 1+ Supériorité : +1 dégât au premier coup porté.', 118),
    QD('keen-spirit', 'Esprit affûté', 'Keen Spirit', 'Premier tir de la rencontre : Avantage au test.', 118),
    QD('resilient-spirit', 'Esprit résilient', 'Resilient Spirit', 'Une fois par rencontre en ayant une blessure : ce test est fait avec Avantage.', 118),
    QD('emperors-guidance', 'Guidance de l’Empereur', 'The Emperor’s Guidance', 'Une fois par rencontre après avoir dépensé du Destin : le prochain tir gagne Avantage.', 118),
    QD('unrelenting-spirit', 'Esprit implacable', 'Unrelenting Spirit', 'Une fois par rencontre sur un critique : le chargeur regagne 1 munition.', 118),
    QD('unwavering-spirit', 'Esprit inébranlable', 'Unwavering Spirit', 'Une fois par rencontre : la première maladresse est ignorée.', 118),
    QD('defiant-spirit', 'Esprit défiant', 'Defiant Spirit', 'Une fois par rencontre en étant dépassé en nombre : Avantage au premier tir.', 118),
    QD('rebuking-spirit', 'Esprit réprobateur', 'Rebuking Spirit', 'Une fois par rencontre contre un démon ou une créature à Seuil de Warp : Avantage.', 118)
  ]),
  deficiencies: Object.freeze([
    QD('disgruntled-spirit', 'Esprit mécontent', 'Disgruntled Spirit', 'Gain de 1+ Corruption : au prochain usage de l’arme, lancer la table des maladresses.', 118),
    QD('expurgating-spirit', 'Esprit expuratoire', 'Expurgating Spirit', 'Avec 1+ Corruption au rechargement : 1d10, sur 10 l’arme s’enraye et le rechargement coûte une action de plus.', 118),
    QD('voracity', 'Voracité', 'Voracity', 'Attaque réduisant le chargeur : 1d10, sur 10 le chargeur perd 1 munition de plus.', 118),
    QD('curtailed', 'Portée réduite', 'Curtailed', 'Tant que l’action Viser n’a pas été faite : portée effective diminuée d’un cran.', 118),
    QD('drained-spirit', 'Esprit vidé', 'Drained Spirit', 'Une fois par rencontre : le premier critique infligé devient un coup normal.', 118),
    QD('surrounded', 'Encerclé', 'Surrounded', 'Une fois par rencontre en étant encerclé : lancer la table des maladresses.', 118),
    QD('misery', 'Misère', 'Misery', 'Une fois par rencontre en ayant une blessure : ce test est fait avec Désavantage.', 118),
    QD('condemn', 'Condamnation', 'Condemn', 'Après avoir brûlé du Destin : au prochain tir, lancer la table des maladresses.', 118),
    QD('odious-spirit', 'Esprit odieux', 'Odious Spirit', 'Une fois par rencontre avec une Mutation ou Malignité : ce test est fait avec Désavantage.', 118),
    QD('nyctophobia', 'Nyctophobie', 'Nyctophobia', 'Premier tir de la rencontre dans une zone sombre ou mal éclairée : table des maladresses.', 118)
  ])
});

/** Quirks & Deficiencies des ARMURES (MRG p. 119, d10). */
export const QUIRKS_DEFICIENCIES_ARMURES = Object.freeze({
  quirks: Object.freeze([
    QD('unsullied', 'Sans souillure', 'Unsullied', 'Toujours propre : aucune salissure ni souillure permanente.', 119),
    QD('buoyant', 'Flottante', 'Buoyant', 'Facilite la nage et le maintien à flot malgré le poids de l’armure.', 119),
    QD('quick-catches', 'Agrafes rapides', 'Quick Catches', 'Se met et se retire deux fois plus vite.', 119),
    QD('celerity', 'Célérité', 'Celerity', 'Une fois par rencontre avec 1+ Supériorité : vitesse Rapide pendant un tour.', 119),
    QD('defiant-grit', 'Rage défiante', 'Defiant Grit', 'Une fois par rencontre sans Supériorité et sur un critique subi : -1 au jet de la table des blessures.', 119),
    QD('unscoured', 'Non consumée', 'Unscoured', 'Une fois par rencontre avec 1+ Supériorité : la première condition Enflammé est ignorée.', 119),
    QD('instinct-spirit', 'Esprit instinctif', 'Instinct Spirit', 'Une fois par rencontre : +1 DR à l’Esquive contre les armes à dispersion (Blast/Spread).', 119),
    QD('domineering', 'Domination', 'Domineering', 'Une fois par rencontre : +1 DR aux tests de Présence (Intimidation).', 119),
    QD('fortified', 'Fortifiée', 'Fortified', 'Une fois par rencontre sur un critique subi avec un couvert : -1 au jet de la table des blessures.', 119),
    QD('righteous-bulwark', 'Rempart vertueux', 'Righteous Bulwark', 'Une fois par rencontre sur un critique subi en défendant une Zone : -1 au jet de la table des blessures.', 119)
  ]),
  deficiencies: Object.freeze([
    QD('contemptuous-spirit', 'Esprit méprisant', 'Contemptuous Spirit', 'Gain de 1+ Corruption : la prochaine attaque subie gagne Infliger (À terre).', 119),
    QD('malignant-rebuke', 'Rebuffade maligne', 'Malignant Rebuke', 'Avec 1+ Malignité ou Mutation, sur un critique subi : +1 au jet de la table des blessures.', 119),
    QD('alone-in-the-dark', 'Seul dans le noir', 'Alone In The Dark', 'Une fois par rencontre, en se déplaçant vers/dans une zone sombre : table des maladresses.', 119),
    QD('stumbling', 'Trébuchement', 'Stumbling', 'Une fois par rencontre sans Supériorité : vitesse Lente pendant un tour.', 119),
    QD('caught-out', 'Pris au dépourvu', 'Caught Out', 'Une fois par rencontre : -1 DR à l’Esquive contre les armes à dispersion.', 119),
    QD('crumbling', 'Effritement', 'Crumbling', 'Une fois par rencontre sans Supériorité et sur un critique subi : +1 au jet de la table des blessures.', 119),
    QD('burdened', 'Accablée', 'Burdened', 'Gain de 1+ Corruption en combat : vitesse Lente pour le reste de la rencontre.', 119),
    QD('ungainly', 'Maladroite', 'Ungainly', 'Une fois par rencontre à l’action Courir : 1d10, sur 10 table des maladresses.', 119),
    QD('overwhelmed', 'Débordée', 'Overwhelmed', 'Une fois par rencontre en étant dépassé en nombre : la première attaque subie inflige +1 dégât.', 119),
    QD('ill-fated', 'Malchanceuse', 'Ill-fated', 'Une fois par rencontre : double jet de localisation, l’attaquant choisit la localisation.', 119)
  ])
});

/** Quirks & Deficiencies de l’EQUIPEMENT (MRG p. 119 quirks, p. 120 deficiencies, d10). */
export const QUIRKS_DEFICIENCIES_EQUIPEMENT = Object.freeze({
  quirks: Object.freeze([
    QD('deceptive', 'Trompeuse', 'Deceptive', 'Ressemble à un autre type d’équipement et peut tromper.', 119),
    QD('enduring', 'Endurante', 'Enduring', 'Durée doublée, sinon particulièrement résistante aux chocs.', 119),
    QD('comfortable-fit', 'Ajustement confortable', 'Comfortable Fit', 'Encombrement de l’objet réduit de 1.', 119),
    QD('emblematic', 'Emblématique', 'Emblematic', 'Disposition positive des membres de la faction représentée.', 119),
    QD('exemplar', 'Exemplaire', 'Exemplar', 'Une fois par rencontre : +1 DR au test lié à l’objet.', 119),
    QD('reticent', 'Réticente', 'Reticent', 'Fonctionne plus discrètement que les objets similaires.', 119),
    QD('emboldening', 'Exaltante', 'Emboldening', 'Une fois par rencontre : +1 DR à tout test de Discipline.', 119),
    QD('expeditious', 'Expéditive', 'Expeditious', 'Remplit sa fonction rapidement, presque avec zèle.', 119),
    QD('unblemished', 'Sans tache', 'Unblemished', 'Se nettoie facilement et résiste aux toxines.', 119),
    QD('hallowed', 'Bénie', 'Hallowed', 'Semble devenue un objet de foi : fait office de Symbole sacré.', 119)
  ]),
  deficiencies: Object.freeze([
    QD('loud', 'Bruyante', 'Loud', 'Très bruyante à l’usage, peut attirer l’attention.', 120),
    QD('loathing-spirit', 'Esprit répugnant', 'Loathing Spirit', 'Gain de 1+ Corruption : test de Tech Intermédiaire (+0) avant usage, sinon l’objet refuse de fonctionner.', 120),
    QD('unorthodox', 'Peu orthodoxe', 'Unorthodox', 'Inutilisable sans un rituel inhabituel d’une heure chaque jour.', 120),
    QD('repugnant-spirit', 'Esprit abominable', 'Repugnant Spirit', 'Une fois par rencontre avec une Malignité ou Mutation à l’usage : table des maladresses.', 120),
    QD('bellicose-design', 'Allure belliqueuse', 'Bellicose Design', 'Apparence agressive : disposition négative d’une faction de l’Imperium.', 120),
    QD('unclean', 'Sordide', 'Unclean', 'Se salit facilement et accumule les contaminants.', 120),
    QD('inauspicious', 'Mauvais augure', 'Inauspicious', 'Après avoir dépensé ou brûlé du Destin : test de Tech Intermédiaire (+0) avant usage.', 120),
    QD('immaterial-abhorrence', 'Abhorrence immatérielle', 'Immaterial Abhorrence', 'Une fois par rencontre près d’un démon ou d’une créature à Seuil de Warp : test de Tech Intermédiaire (+0) ou l’objet cesse de fonctionner.', 120),
    QD('prone-to-mishap', 'Sujette aux accidents', 'Prone to Mishap', 'Supporte mal les dégâts et met plus longtemps à être réparée.', 120),
    QD('cascading-defeat', 'Défaite en cascade', 'Cascading Defeat', 'Une fois par rencontre, test raté lié à l’objet : il cesse de fonctionner jusqu’à réparation.', 120)
  ])
});

/** Tables Quirks & Deficiencies gérées ici (la catégorie 'vehicules' est dans vehicules.js). */
const TABLES_QUIRKS_DEFICIENCIES = Object.freeze({
  armes: QUIRKS_DEFICIENCIES_ARMES,
  armures: QUIRKS_DEFICIENCIES_ARMURES,
  equipement: QUIRKS_DEFICIENCIES_EQUIPEMENT
});

/**
 * Consulte une table Quirk & Deficiency (MRG p. 118-120) : `categorie` 'armes' | 'armures' |
 * 'equipement' ('vehicules' : voir vehicules.js), `type` 'quirk' | 'deficiency', `jet` 1-10.
 * Renvoie l’entrée figée `{ id, nom, nomEn, resume, page }`.
 */
export function consulterQuirkDeficiency(categorie, type, jet) {
  const table = TABLES_QUIRKS_DEFICIENCIES[categorie];
  if (!table) throw new RangeError(`Catégorie de quirk inconnue : ${categorie} (attendu : 'armes', 'armures', 'equipement' ; 'vehicules' est géré par vehicules.js)`);
  const liste = type === 'quirk' ? table.quirks : type === 'deficiency' ? table.deficiencies : null;
  if (!liste) throw new RangeError(`Type de quirk inconnu : ${type} (attendu : 'quirk' ou 'deficiency')`);
  const j = Number(jet);
  if (!Number.isInteger(j) || j < 1 || j > 10) throw new RangeError(`Jet de quirk hors de 1-10 : ${jet}`);
  return liste[j - 1];
}

// ---------------------------------------------------------------------------
// Talents du Macharian Requisition Guide, HORS XP (MRG p. 112-113)
// ---------------------------------------------------------------------------

/**
 * Les 8 talents MRG (p. 112-113), sans XP (décision MJ : effets en jeu et référence courte, sans XP) :
 * `{ id, nom, nomEn, prerequis, resume, source }`. Aucun champ de coût en XP.
 * Aides mécaniques : `estCritiqueTankbuster` (p. 113) et `testPassagersHothead` (p. 112).
 */
export const TALENTS_MRG = Object.freeze([
  Object.freeze({ id: 'ace-pilot', nom: 'Pilote émérite', nomEn: 'Ace Pilot', prerequis: '2 progressions en Pilotage (même spécialisation)', resume: 'Aux commandes d’un véhicule correspondant à sa spécialisation de Pilotage, peut dépenser du Destin pour ignorer tous les effets des dégâts critiques du véhicule jusqu’au début de son prochain tour, conditions comprises.', source: 'MRG p. 112' }),
  Object.freeze({ id: 'drilled-maintenance', nom: 'Maintenance rodée', nomEn: 'Drilled Maintenance', prerequis: null, resume: 'Dispose toujours d’un kit d’entretien d’armes et entretient les armes en moitié de temps, la sienne et celle d’un allié dans le même temps.', source: 'MRG p. 112' }),
  Object.freeze({ id: 'hothead', nom: 'Tête brûlée', nomEn: 'Hothead', prerequis: '2 progressions en Pilotage', resume: 'Peut se prendre plusieurs fois ; à chaque rang, une action de véhicule (p. 69-71) est faite avec Avantage, mais chaque fois tous les passagers doivent réussir un test Intermédiaire (+0) de Discipline (Sang-froid ou Peur) ou être neutralisés jusqu’à un arrêt convenable du véhicule. Voir `testPassagersHothead`.', source: 'MRG p. 112' }),
  Object.freeze({ id: 'improvised-explosives-expert', nom: 'Expert en explosifs improvisés', nomEn: 'Improvised Explosives Expert', prerequis: '1 progression en Tech (Ingénierie)', resume: 'Test Intermédiaire (+0) de Tech (Ingénierie) et 30 minutes pour modifier une grenade ou arme explosive : changer la spécialisation, ajouter Pénétrant (4), Blast, Infliger (Aveuglé/Assourdi/Sonné) ou la faire fonctionner en mine.', source: 'MRG p. 113' }),
  Object.freeze({ id: 'loyal-companion', nom: 'Compagnon loyal', nomEn: 'Loyal Companion', prerequis: 'PNJ établi (au moins 3 missions ensemble, termes au moins neutres)', resume: 'Un PNJ côtoyé sur au moins 3 missions, créé avec 30 en toutes caractéristiques puis ajusté par origine/faction/rôle ; le joueur peut dépenser et brûler ses propres points de Destin pour agir sur lui.', source: 'MRG p. 113' }),
  Object.freeze({ id: 'one-of-the-crew', nom: 'Un parmi l’équipage', nomEn: 'One of the Crew', prerequis: null, resume: 'Les équipages de vaisseaux spatiaux l’accueillent comme l’un des leurs : rumeurs partagées, faveurs diverses selon les bonds de confiance.', source: 'MRG p. 113' }),
  Object.freeze({ id: 'tankbuster', nom: 'Chasseur de chars', nomEn: 'Tankbuster', prerequis: '2 progressions en Tir (Artillerie)', resume: 'Contre un véhicule, tout test réussi en multiple de 10 (10, 20, 30…) compte comme un critique, en plus des doubles. Voir `estCritiqueTankbuster`.', source: 'MRG p. 113' }),
  Object.freeze({ id: 'tome-keeper', nom: 'Gardien des tomes', nomEn: 'Tome Keeper', prerequis: null, resume: 'Après chaque mission, obtient un livre offrant une compétence ou une option Commune/Rare de la section Livres.', source: 'MRG p. 113' })
]);

/** Le personnage possède-t-il ce talent (liste d’ids ou d’objets) ? */
export function possedeTalent(talents, id) {
  return (talents ?? []).some(t => (typeof t === 'string' ? t : t?.id) === id);
}

/**
 * Psyker, démon ou créature à Seuil Warp : sert à lister qui peut manifester ou abjurer (écrans).
 * Ce n'est PAS « a un Seuil Warp » : un démon n'en a pas, même s'il lance des pouvoirs (Core
 * p. 353-354, « As a daemon, they have no Warp Threshold ») — voir `aSeuilWarp`. Vrai si statut
 * psyker, talent Psyker, démon (`demon`, ancien nom `estDaemon`) ou Seuil Warp imprimé positif.
 * Un simple garde n'est rien de cela, même avec un bon bonus de FM (p. 163).
 */
export function estPsykerOuCreatureWarp(acteur) {
  return acteur?.demon === true || acteur?.estDaemon === true
    || Boolean(acteur?.psyker)
    || possedeTalent(acteur?.talents, 'psyker')
    || (Number(acteur?.seuilWarp) || 0) > 0;
}

/**
 * Tankbuster (MRG p. 113) : un test d'attaque réussi contre un véhicule est un critique sur tout
 * nombre divisible par 10 (10, 20, …, 90), en plus des doubles (11, 22, …, 99, 100, p. 213).
 * `reussi` (défaut true) = succès du test d'attaque : un jet de 96-00 est toujours un échec (p. 188),
 * donc un 96-00 ne déclare jamais de critique Tankbuster, même appelé sans `reussi` ; passer `test.reussi` à l'appel.
 */
export function estCritiqueTankbuster(jet, reussi = true) {
  if (reussi === false) return false; // p. 188 : test raté = jamais de critique
  if (normaliserJet(jet) >= 96) return false; // p. 188 : 96-00 est toujours un échec, donc jamais un critique Tankbuster
  return normaliserJet(jet) % 10 === 0;
}

/**
 * Hothead (MRG p. 112) : quand l’action de véhicule choisie est faite avec Avantage, chaque passager
 * doit réussir un test Intermédiaire (+0) de Discipline (Sang-froid ou Peur — la meilleure des deux
 * spécialisations) ou être neutralisé jusqu’à un arrêt convenable du véhicule.
 * `jets` = un jet d100 par passager (ordre identique).
 * Renvoie une entrée par passager `{ id, test, neutralise }`.
 */
export function testPassagersHothead({ passagers = [], jets = [] } = {}) {
  return (passagers ?? []).map((p, i) => {
    const c = p?.competences ?? {};
    // p. 112 : « Discipline (Composure or Fear) » -> au choix, donc la meilleure des deux.
    const specialisations = [Number(c['Discipline (Sang-froid)']), Number(c['Discipline (Peur)'])].filter(Number.isFinite);
    const seuil = Number(
      specialisations.length > 0 ? Math.max(...specialisations) : c['Discipline'] ?? p?.carac?.FM
    ) || 0;
    const test = prevoirTest({
      seuil, jet: normaliserJet(jets[i]), difficulte: 'intermediaire', kind: 'test'
    });
    return { id: p?.id ?? null, test, neutralise: !test.reussi }; // p. 112 : échec = neutralisé
  });
}

// ---------------------------------------------------------------------------
// Spécialisations de l'Inquisition (IPG p. 62), HORS XP
// ---------------------------------------------------------------------------

/**
 * Les 4 spécialisations de compétence des acolytes de l'Inquisition (IPG p. 62), sans XP :
 * `{ id, nom, nomEn, competence, competenceEn, carac, ... , resume, source }`. Aucun champ de coût en XP.
 */
export const SPECIALISATIONS_INQUISITION = Object.freeze([
  Object.freeze({ id: 'ordos-majeurs', nom: 'Ordos majeurs', nomEn: 'Major Ordos', competence: 'Erudition', competenceEn: 'Lore', carac: 'Int', restreinte: true, resume: 'Connaissance d’un Ordos au choix (Hereticus, Malleus ou Xenos) : inquisiteurs célèbres, méthodes, matériel emblématique et ennemis typiques ; permet de réquisitionner, commander ou fabriquer le matériel unique de l’Ordos.', source: 'IPG p. 62' }),
  Object.freeze({ id: 'xeno-argot', nom: 'Xéno-argot', nomEn: 'Xeno-Cant', competence: 'Rapport', competenceEn: 'Rapport', carac: 'Soc', resume: 'Étiquette, signes corporels et connaissances générales pour aborder et traiter sur un pied d’égalité diverses espèces xénos, surtout celles en contact avec l’Humanité.', source: 'IPG p. 62' }),
  Object.freeze({ id: 'deguisement', nom: 'Déguisement', nomEn: 'Disguise', competence: 'Discrétion', competences: Object.freeze(['Discrétion', 'Dextérité']), competenceEn: 'Stealth/Dexterity', carac: 'Ag', opposePar: 'Intuition', resume: 'Déguisement poussé (manières, langage corporel, indices verbaux) et pas seulement vêtements et accessoires ; éviter d’être découvert est plus facile qu’emprunter une identité. Habituellement opposé par l’Intuition.', source: 'IPG p. 62' }),
  Object.freeze({ id: 'usage-chimique', nom: 'Usage chimique', nomEn: 'Chem-Use', competence: 'Médecine', competenceEn: 'Medicae', carac: 'Int', resume: 'Chimie : reconnaître les échantillons chimiques et les signes de poisons ou toxines sur une créature ou un cadavre ; mieux fabriquer stimulants chimiques, poisons et toxines.', source: 'IPG p. 62' })
]);

// ---------------------------------------------------------------------------
// Talents de l'Inquisition (IPG p. 63-67), HORS XP — 22 entrées (le livre prime sur l'inventaire)
// ---------------------------------------------------------------------------

/**
 * Les 22 talents de l'Inquisition Player's Guide (IPG p. 63-67), sans XP (décision MJ : effets en
 * jeu et référence courte, sans XP) : `{ id, nom, nomEn, prerequis, resume, source }`.
 * Aucun champ de coût en XP. Aide mécanique : `bonusFMUnwaveringWill` (p. 67).
 */
export const TALENTS_INQUISITION_JOUEUR = Object.freeze([
  Object.freeze({ id: 'amalathian-apprentice', nom: 'Apprenti amalathien', nomEn: 'Amalathian Apprentice', prerequis: '2 progressions en Rapport', resume: 'Après une interaction positive avec le représentant d’une faction impériale, peut dépenser 1 Point de Destin et faire un test de Rapport (difficulté du MJ) pour en faire un Contact ; rangs suivants au choix.', source: 'IPG p. 63' }),
  Object.freeze({ id: 'apostle-of-the-lex', nom: 'Apôtre du Lex', nomEn: 'Apostle of the Lex', prerequis: null, resume: 'Connaissance du Lex Imperialis ; à chaque rang au choix : +2 DR aux tests d’Érudition pour se rappeler le droit et ses procédures ; +2 DR aux tests de Présence (Interrogation ou Intimidation) pour interroger ou intimider quelqu’un qui peut craindre les conséquences de la loi impériale ; +2 DR aux tests de Rapport pour travailler avec des enforcers (agents de l’ordre), des vigiles ou l’Adeptus Arbites, ou obtenir leur aide.', source: 'IPG p. 63' }),
  Object.freeze({ id: 'ballistic-forensics', nom: 'Balistique forensique', nomEn: 'Ballistic Forensics', prerequis: '1 progression en Logique (Investigation) et 1 en Tir', resume: 'Lors d’une enquête avec Logique (Investigation), apprend en plus quelles armes à distance ont été utilisées sur la scène et quelles munitions y ont été tirées ; un très bon DR peut indiquer l’entraînement des tireurs.', source: 'IPG p. 63' }),
  Object.freeze({ id: 'blunt-force-authority', nom: 'Autorité brutale', nomEn: 'Blunt Force Authority', prerequis: '2 progressions en Présence (Intimidation)', resume: 'Peut baisser sa Subtilité de 1 pour avoir Avantage à un test de Présence (Interrogation/Intimidation), ou de 1 pour +3 DR à un test de Rapport (Influence).', source: 'IPG p. 63' }),
  Object.freeze({ id: 'clandestine', nom: 'Clandestin', nomEn: 'Clandestine', prerequis: '2 progressions en Rapport et en Présence', resume: 'Tant que la Subtilité du groupe est à Suspect ou moins, peut dépenser 1 Point de Destin pour compter comme Discret pendant un jour, individuellement ; les baisses de Subtilité qu’il cause s’appliquent toujours au groupe.', source: 'IPG p. 64' }),
  Object.freeze({ id: 'condemnors-boon', nom: 'Faveur du condamnateur', nomEn: "Condemnor's Boon", prerequis: 'Volonté 40, talent Psyker ou Condamner le sorcier', resume: 'Avantage à tous les tests d’Abjurer le sorcier ; rang 2 : portée moyenne au lieu de courte ; rang 3 : portée longue (p. 64, voir `abjurerSorcier` dans psychique.js).', source: 'IPG p. 64' }),
  Object.freeze({ id: 'cult-infiltrator', nom: 'Infiltrateur de culte', nomEn: 'Cult Infiltrator', prerequis: '2 progressions en Discipline et en Rapport', resume: 'À chaque rang, un déguisement de culte au choix, mais +2 Corruption à chaque fois.', source: 'IPG p. 64' }),
  Object.freeze({ id: 'cypherist', nom: 'Cyphériste', nomEn: 'Cypherist', prerequis: '2 progressions en Linguistique (Chiffre) et en Logique', resume: 'Avantage aux tests pour reconnaître ou déchiffrer symboles, marques et codes secrets.', source: 'IPG p. 64' }),
  Object.freeze({ id: 'familiar-bonded', nom: 'Lié à un familier', nomEn: 'Familiar Bonded', prerequis: null, resume: 'Permet d’acquérir un Familier ordinaire ; rang 2 : Cyber- ou Psyber-Familier ; rang 3 : l’autre type (voir chapitre VI, p. 100-110).', source: 'IPG p. 65' }),
  Object.freeze({ id: 'gut-instinct', nom: 'Instinct sûr', nomEn: 'Gut Instinct', prerequis: '2 progressions en Logique (Investigation)', resume: 'Lors d’une enquête, peut dépenser 1 Point de Destin pour recevoir un indice personnel du MJ sur la prochaine piste, les connexions entre indices ou la personne à interroger.', source: 'IPG p. 65' }),
  Object.freeze({ id: 'hardened-suspicion', nom: 'Soupçon endurci', nomEn: 'Hardened Suspicion', prerequis: '2 progressions en Vigilance et en Intuition', resume: '+1 DR aux tests de Vigilance et d’Intuition contre les xénos et les créatures alignées sur le Chaos (cultistes, mutants, démons).', source: 'IPG p. 65' }),
  Object.freeze({ id: 'inspired-defiance', nom: 'Défi inspiré', nomEn: 'Inspired Defiance', prerequis: '3 progressions en Discipline', resume: 'Avantage aux tests d’Endurance (Résistance) et de Discipline pour résister à la Corruption (voir `inspiredDefiance` dans corruption.js).', source: 'IPG p. 65' }),
  Object.freeze({ id: 'logical-liar', nom: 'Menteur logique', nomEn: 'Logical Liar', prerequis: '2 progressions en Logique', resume: 'Test de Rapport (Tromperie) : peut dépenser 1 Point de Destin pour utiliser l’Intelligence comme caractéristique au lieu de la Sociabilité.', source: 'IPG p. 65' }),
  Object.freeze({ id: 'many-masks', nom: 'Multiples masques', nomEn: 'Many Masks', prerequis: '1 progression en Discrétion, plus 1 en Discrétion (Déguisement) ou Dextérité (Main leste)', resume: 'Avantage aux tests d’application d’un kit de déguisement et d’adoption d’une nouvelle identité ; rangs suivants : bouc émissaire ou révélation surprise avant le combat.', source: 'IPG p. 65' }),
  Object.freeze({ id: 'security-augur', nom: 'Augure de sécurité', nomEn: 'Security Augur', prerequis: '3 progressions en Tech (Sécurité)', resume: 'Avantage à tous les tests pour identifier les systèmes de sécurité, interagir avec eux, les saboter, les contourner ou y accéder ; rang 2 : test de Tech (Sécurité) pour effacer les traces après les avoir utilisés.', source: 'IPG p. 66' }),
  Object.freeze({ id: 'shadow-operative', nom: 'Opérateur de l’ombre', nomEn: 'Shadow Operative', prerequis: '3 progressions en Discrétion', resume: 'Ignore le Désavantage aux tests de Discrétion dû à la Subtilité courante.', source: 'IPG p. 66' }),
  Object.freeze({ id: 'subtle-influencer', nom: 'Influenceur discret', nomEn: 'Subtle Influencer', prerequis: null, resume: 'La première fois qu’il contribuerait à une perte de Subtilité lors d’une mission, cette perte ne s’applique pas à lui.', source: 'IPG p. 66' }),
  Object.freeze({ id: 'subtle-mutation', nom: 'Mutation subtile', nomEn: 'Subtle Mutation', prerequis: null, resume: 'À l’obtention puis à chaque future mutation/malignité due à la Corruption, peut tirer à la table des Mutations subtiles (p. 66) : les deux entrées (positive et négative) sont obligatoires, sans doublon (voir `utiliserMutationsSubtiles` dans corruption.js).', source: 'IPG p. 66' }),
  Object.freeze({ id: 'subtle-psyker', nom: 'Psyker subtil', nomEn: 'Subtle Psyker', prerequis: 'Volonté 40, talent Psyker et 3 progressions en Maîtrise psychique', resume: '-10 aux jets de Phénomènes psychiques ; test Intermédiaire (+0) de Discrétion pour ne perdre aucune Subtilité en manifestant un pouvoir (voir `subtlePsyker` dans psychique.js).', source: 'IPG p. 67' }),
  Object.freeze({ id: 'tainted-vessel', nom: 'Vase souillé', nomEn: 'Tainted Vessel', prerequis: 'Création de personnage uniquement ou discrétion du MJ ; pas un Sans-âme', resume: '-1 DR aux tests de Sociabilité ; immunisé contre les effets mutants de la Corruption ; +1 DR en Vigilance pour détecter démons et phénomènes démoniaques ; immunisé contre une nouvelle possession par la même entité (voir `taintedVessel` dans corruption.js).', source: 'IPG p. 67' }),
  Object.freeze({ id: 'unwavering-will', nom: 'Volonté inébranlable', nomEn: 'Unwavering Will', prerequis: 'Volonté 40 et 2 progressions en Discipline', resume: 'Action gratuite : dépense 1 Point de Destin, le bonus de Force mentale est doublé pour le reste de la rencontre. Voir `bonusFMUnwaveringWill`.', source: 'IPG p. 67' }),
  Object.freeze({ id: 'you-didnt-see-anything', nom: 'Vous n’avez rien vu', nomEn: "You Didn't See Anything", prerequis: '2 progressions réparties entre Logique (Investigation), Discrétion ou Tech (Sécurité)', resume: 'En quittant une rencontre, peut annuler la perte de Subtilité qu’il y aurait causée ; test au choix de Logique (Investigation), Discrétion ou Tech (Sécurité) selon la situation.', source: 'IPG p. 67' })
]);

/**
 * Unwavering Will (IPG p. 67) : action gratuite, 1 Point de Destin dépensé, le bonus de Force mentale (BFM)
 * est doublé pour le reste de la rencontre.
 */
export function bonusFMUnwaveringWill(acteur) {
  const bfm = bonusCarac(acteur?.carac?.FM);
  return { bfm, bfmDouble: bfm * 2, coutDestin: 1, page: 67 };
}


// ---------------------------------------------------------------------------
// Combat et effets d'armes de l'Inquisition (IPG p. 77-93)
// ---------------------------------------------------------------------------

/**
 * Démon : champ facultatif `demon: true` du profil (ligne de type « Daemon » des statblocks, Core
 * p. 345, 351-354 ; IGG p. 139, 149, 155, 173). L'ancien nom `estDaemon` reste lu. Absent = pas démon.
 */
export function estDemon(p) {
  return p?.demon === true || p?.estDaemon === true;
}

/** Psyker : statut psyker du profil (`psyker` non nul) ou talent Psyker (Core p. 161). */
export function estPsyker(p) {
  return Boolean(p?.psyker) || possedeTalent(p?.talents, 'psyker');
}

/**
 * Seuil Warp (Core p. 163) : tout psyker en a un (statut psyker ou talent Psyker), ainsi que toute
 * créature dont le Seuil est imprimé (`seuilWarp` > 0). Un démon n'en a JAMAIS, même s'il lance des
 * pouvoirs : « As a daemon, they have no Warp Threshold » (Core p. 353-354, Horreurs de Tzeentch).
 */
export function aSeuilWarp(p) {
  if (estDemon(p)) return false; // Core p. 353-354
  return estPsyker(p) || (Number(p?.seuilWarp) || 0) > 0;
}

/** « Un démon ou une créature à Seuil Warp » (IPG p. 83, 88, 92-93) : l'un ou l'autre. */
export function estDemonOuSeuilWarp(p) {
  return estDemon(p) || aSeuilWarp(p);
}

/**
 * Effets d'armes, de munitions et de protections de l'Inquisition reconnus par le moteur
 * (IPG p. 77-93) : `{ id, libelle, page }`. Un objet du catalogue les porte dans son champ
 * facultatif `effets: [{ id, … }]` (absent = aucun effet) ; aucune arme n'est reconnue à son nom.
 */
export const EFFETS_ARMES_INQUISITION = Object.freeze([
  Object.freeze({ id: 'tueuse-de-demons', libelle: 'Tueuse de démons (pas de dé d’armure)', page: 77 }), // p. 77-78
  Object.freeze({ id: 'arme-de-force', libelle: 'Arme de force (+ Charge Warp)', page: 78 }),
  Object.freeze({ id: 'aneantit-demon', libelle: 'Anéantit le démon frappé', page: 78 }),
  Object.freeze({ id: 'vrai-nom', libelle: 'Vrai nom gravé (anéantit ce démon)', page: 78 }),
  Object.freeze({ id: 'arme-null', libelle: 'Arme Null (Déchirant = Charge Warp, Périls)', page: 79 }),
  Object.freeze({ id: 'ignore-defensif', libelle: 'Ignore Défensif', page: 77 }),
  Object.freeze({ id: 'force-ou-agilite', libelle: 'Dégâts selon la Force ou l’Agilité', page: 79 }),
  Object.freeze({ id: 'enflamme-seuil-warp', libelle: 'Enflamme les créatures à Seuil Warp', page: 79 }),
  Object.freeze({ id: 'xenophase', libelle: 'Xenophase (moitié de l’armure et du champ)', page: 79 }),
  Object.freeze({ id: 'corrompue', libelle: 'Arme corrompue (+ Corruption)', page: 80 }),
  Object.freeze({ id: 'faim-etheree', libelle: 'Faim éthérique (bonus corrompu doublé)', page: 80 }),
  Object.freeze({ id: 'flamme-warp', libelle: 'Lame démoniaque, Flamme warp (Infliger Enflammé)', page: 80 }),
  Object.freeze({ id: 'toucher-fetide', libelle: 'Lame démoniaque, Toucher fétide (Infliger Exténué)', page: 80 }),
  Object.freeze({ id: 'toxine-soporifique', libelle: 'Lame démoniaque, Toxine soporifique (hallucinations à la première touche)', page: 80 }),
  Object.freeze({ id: 'miroir', libelle: 'Lame démoniaque, Miroir (Désavantage à la défense)', page: 80 }),
  Object.freeze({ id: 'horreur-hurlante', libelle: 'Lame démoniaque, Horreur hurlante (Infliger Effrayé)', page: 80 }),
  Object.freeze({ id: 'siphon', libelle: 'Lame démoniaque, Siphon (Infliger Hémorragique, rend 1 blessure)', page: 80 }),
  Object.freeze({ id: 'venin-impie', libelle: 'Lame démoniaque, Venin impie (Infliger Empoisonné)', page: 80 }),
  Object.freeze({ id: 'sangsue-mentale', libelle: 'Lame démoniaque, Sangsue mentale (Infliger Sonné)', page: 80 }),
  Object.freeze({ id: 'familier-demon', libelle: 'Lame démoniaque, Familier (+4 au Seuil Warp du porteur psyker)', page: 80 }),
  Object.freeze({ id: 'presomptueuse', libelle: 'Défaut, Présomptueuse (Désavantage pour se défendre)', page: 134 }),
  Object.freeze({ id: 'enivrante', libelle: 'Défaut, Enivrante (-1 DR contre les gaz et les poisons)', page: 134 }),
  Object.freeze({ id: 'oppressante', libelle: 'Défaut, Oppressante (+1 encombrement, à appliquer à la main)', page: 134 }),
  Object.freeze({ id: 'punitive', libelle: 'Défaut, Punitive (1 blessure à chaque attaque ratée)', page: 134 }),
  Object.freeze({ id: 'insoutenable', libelle: 'Défaut, Insoutenable (perte d’Influence, à appliquer à la main)', page: 134 }),
  Object.freeze({ id: 'psycannon', libelle: 'Psycannon (ignore l’armure warp)', page: 82 }),
  Object.freeze({ id: 'graviton', libelle: 'Graviton (+ armure, à terre)', page: 83 }),
  Object.freeze({ id: 'incinerateur', libelle: 'Psyflamme (+ bonus de FM)', page: 83 }),
  Object.freeze({ id: 'shuriken', libelle: 'Shuriken (+1 DR)', page: 84 }),
  Object.freeze({ id: 'malefique', libelle: 'Arme maléfique (+ Corruption)', page: 84 }),
  Object.freeze({ id: 'digitale', libelle: 'Arme digitale (ne se recharge pas)', page: 85 }),
  Object.freeze({ id: 'mine-cerebrale', libelle: 'Mine cérébrale (Sonné 1d5 rounds)', page: 89 }),
  Object.freeze({ id: 'gaz-hallucinogene', libelle: 'Gaz hallucinogène dans la zone, 3 rounds', page: 89 }),
  Object.freeze({ id: 'gaz-psychotroke', libelle: 'Gaz psychotroke dans la zone, 5 rounds', page: 90 }),
  Object.freeze({ id: 'bombe-incendiaire', libelle: 'Bombe incendiaire (une cible, ou une zone en danger mineur)', page: 135 }),
  Object.freeze({ id: 'psyk-out', libelle: 'Psyk-out (Seuil Warp -2, Sonné)', page: 91 }),
  Object.freeze({ id: 'rad', libelle: 'Rad (5 dégâts et Exténué)', page: 91 }),
  Object.freeze({ id: 'mindscrambler', libelle: 'Mindscrambler (non blessés : Discipline très ardu, Entravé 1d5 rounds)', page: 84, livre: 'Mechanicus Joueur' }), // seul effet hors IPG
  Object.freeze({ id: 'munition-benite', libelle: 'Munitions bénites (+ bonus de FM)', page: 88 }),
  Object.freeze({ id: 'munition-psybolt', libelle: 'Munitions psybolt (dégâts doublés)', page: 88 }),
  Object.freeze({ id: 'pieu-empoisonne', libelle: 'Pieu empoisonné (Empoisonné)', page: 88 }),
  Object.freeze({ id: 'pieu-purgatus', libelle: 'Pieu purgatus (Déchirant = bonus de FM)', page: 88 }),
  Object.freeze({ id: 'pieu-argent', libelle: 'Pieu d’argent (Sonné)', page: 88 }),
  Object.freeze({ id: 'munition-corrompue', libelle: 'Munitions corrompues (+ Corruption)', page: 88 }),
  Object.freeze({ id: 'anti-warp', libelle: 'Protection anti-Warp (malus aux tests contre le porteur)', page: 92 }), // p. 92-93
  Object.freeze({ id: 'anti-manifestation', libelle: 'Désavantage aux pouvoirs visant le porteur', page: 93 })
]);

/** Pouvoirs de lame démoniaque qui donnent Infliger (IPG p. 80) : effet -> état. */
const INFLIGER_LAME_DEMON = Object.freeze({
  'flamme-warp': 'enflamme', 'toucher-fetide': 'extenue', 'horreur-hurlante': 'effraye', siphon: 'hemorragique',
  'venin-impie': 'empoisonne', 'sangsue-mentale': 'sonne'
});

/**
 * Ce qu'une grenade laisse dans une zone, et pour combien de rounds : un gaz, avec le test de qui y commence son tour ou y
 * entre à son tour (IPG p. 89-90), ou des flammes, danger mineur de 5 dégâts (Core p. 135, 206).
 */
export const NUAGES_DE_ZONE = Object.freeze({
  'gaz-hallucinogene': Object.freeze({ nom: 'Gaz hallucinogène', rounds: 3, competence: 'Endurance (Poison)', difficulte: 'difficile', page: 89 }),
  'gaz-psychotroke': Object.freeze({ nom: 'Gaz psychotroke', rounds: 5, competence: 'Endurance (Résistance)', difficulte: 'tres-ardu', page: 90 }),
  'bombe-incendiaire': Object.freeze({ nom: 'Flammes', rounds: 3, danger: 5, page: 135 }),
  // Core p. 124 : zone visée au lance-flammes, danger mineur (5 dégâts, p. 206) « until the end of your next turn » : le round
  // en cours et le suivant (décompte en fin de round ; il peut durer un peu après le prochain tour du tireur)
  'lance-flammes': Object.freeze({ nom: 'Flammes du lance-flammes', rounds: 2, danger: 5, page: 124 })
});

/** Explosif de spécialisation Ingénierie : il se pose et se déclenche (Core p. 134, IPG p. 89), il ne se tire ni ne se lance.
 * Tout explosif a le trait Instable : la fusée de secours, qui se lance, ne l'a pas (Macharian p. 58-59). */
export const sePose = arme => (arme?.chargeur ?? null) === null && /^Tech\b/.test(arme?.specialisation ?? '') && (arme.traits ?? []).some(x => x.id === 'unstable');

/** Grenades sans le trait Explosion dont le texte vise pourtant la zone : Core p. 135, Mechanicus Joueur p. 84, Macharian p. 59. */
const GRENADES_DE_ZONE = Object.freeze(['grenade-suffocante', 'grenade-haywire', 'grenade-gaz-effroi']);

/** Arme qui vise une zone : trait Explosion (Core p. 124), ou grenade dont le texte vise la zone (chargée en lanceur comprise). */
export const viseUneZone = arme => arme?.type === 'tir' && !sePose(arme) && ((arme.traits ?? []).some(x => x.id === 'blast') || GRENADES_DE_ZONE.includes(arme.projectileId ?? arme.id));

/** Lance-grenades ou lance-missiles (Core p. 130, 132) : sans munition chargée, il n'a ni dégâts ni effet. */
export const estLanceur = arme => arme?.type === 'tir' && arme.famille === 'lanceur';

const estLanceMissiles = lanceur => lanceur?.id === 'lance-missiles' || /Missile Launcher/.test(lanceur?.nomEn ?? '');

/**
 * Munition qu'un lanceur peut tirer (Core p. 134 : spécialisation Ordnance ; p. 136). Un missile (Artillerie, sans Lancer) va au
 * lance-missiles ; une grenade de spécialisation Lancer et Artillerie, notée « lance-grenades » dans son résumé (p. 136, IPG p. 91),
 * va au lance-grenades (les missiles sont réservés au lance-missiles, résumé du lanceur). Rend `{ ok, raison? }`.
 */
export function projectileCompatible(lanceur, projectile) {
  if (!projectile || projectile.type !== 'tir' || projectile.famille !== 'grenades' || sePose(projectile)) return { ok: false, raison: 'ce n’est ni une grenade ni un missile' };
  // IPG p. 91 : ses grenades sont « Thrown, Ordnance » par la spécialisation, sans le trait
  const lancee = (projectile.traits ?? []).some(x => x.id === 'thrown') || /Lancer/.test(projectile.specialisation ?? '');
  if (estLanceMissiles(lanceur)) {
    return /Artillerie/.test(projectile.specialisation ?? '') && !lancee ? { ok: true } : { ok: false, raison: 'le lance-missiles ne tire que des missiles (p. 134)' };
  }
  return lancee && /lance-grenades/.test(projectile.resume ?? '') ? { ok: true } : { ok: false, raison: 'le lance-grenades ne tire que les grenades de spécialisation Artillerie (p. 134, 136)' };
}

/** Munitions du catalogue que ce lanceur peut tirer (Core p. 134, 136). */
export const projectilesDuLanceur = (lanceur, armes) => Object.values(armes ?? {}).filter(a => projectileCompatible(lanceur, a).ok);

/**
 * Lanceur chargé (Core p. 130 « Launchers' effects change dramatically depending on what Grenade or Missile they are loaded with ») :
 * dégâts, traits et effets de la munition ; id, portée, chargeur et spécialisation du lanceur, dont les traits propres (Lourd,
 * Bruyant, Deux mains) restent. Choix : sans Lancer (la munition est tirée) ni Instable (p. 134 : le trait de l'explosif ; il
 * détruirait le lanceur sur une maladresse, ce que le livre ne dit pas).
 */
export function armeChargee(lanceur, projectile) {
  const propres = lanceur.traits ?? [];
  const traits = [...propres, ...(projectile.traits ?? []).filter(x => !['thrown', 'unstable'].includes(x.id) && !propres.some(y => y.id === x.id))];
  return {
    ...projectile, id: lanceur.id, nom: `${lanceur.nom} (${projectile.nom})`, projectileId: projectile.id,
    specialisation: lanceur.specialisation, portee: lanceur.portee, chargeur: lanceur.chargeur, ajouteBF: false, traits
  };
}

/** Peut-elle viser une cible seule ? Une grenade à Explosion, non, sauf la bombe incendiaire (Core p. 135). */
export const viseUneCible = arme => !sePose(arme) && (!viseUneZone(arme) || (arme.chargeur ?? null) !== null
  || (arme.effets ?? []).some(e => e?.id === 'bombe-incendiaire'));

/**
 * Arme sans dégâts (« — », Core p. 123) : elle n'a que ses traits. Le livre distingue « 0 », auquel s'ajoute le DR : les fioles
 * chimiques, « 0 Damage » qui ignorent l'armure (IGG p. 147). L'arme digitale sans modèle (« * », IPG p. 87) garde son calcul.
 */
export const sansDegatsPropres = arme => !(arme?.degatsBase > 0) && !(arme?.traits ?? []).some(x => x.id === 'ignore-armure')
  && !(arme?.effets ?? []).some(e => e?.id === 'digitale');

/** Protection d'un participant contre les gaz (Core p. 144, 153) : réussite automatique (respirateur), ou bonus de DR. */
export function protectionContreGaz(p) {
  if (p?.protectionGaz === 'respirateur') return { automatique: true, bonusDR: 0 };
  return { automatique: false, bonusDR: (p?.protectionGaz === 'bouchons' ? 2 : 0) + ((p?.augmetiques ?? []).includes('systeme-respiratoire-augmetique') ? 2 : 0) };
}

const PAGE_EFFET = Object.freeze(Object.fromEntries(EFFETS_ARMES_INQUISITION.map(e => [e.id, e.page])));
const LIBELLE_EFFET = Object.freeze(Object.fromEntries(EFFETS_ARMES_INQUISITION.map(e => [e.id, e.libelle])));

/** Effets d'un objet (arme, munition, protection) : champ `effets` absent = aucun effet. */
export function effetsDe(objet) {
  return Array.isArray(objet?.effets) ? objet.effets.filter(e => e && typeof e.id === 'string') : [];
}

/** Effet `id` porté par l'objet, ou null. */
export function effetDe(objet, id) {
  return effetsDe(objet).find(e => e.id === id) ?? null;
}

/**
 * Munitions spéciales de l'Inquisition (IPG p. 88-89) : id du catalogue -> effet et armes compatibles
 * (`familles` = rubriques des tableaux d'armes ; `armes` = restriction à des ids précis).
 * Doit rester identique au champ `effets` de MUNITIONS_INQUISITION (test de cohérence).
 */
export const MUNITIONS_INQUISITION_EFFETS = Object.freeze({
  // p. 88-89 : « Any Bolt weapon, Crossbow, or Solid Projectile Weapon » (les fusils à pompe sont rangés sous les projectiles solides)
  'munitions-benites': Object.freeze({ effet: 'munition-benite', familles: Object.freeze(['bolter', 'arbalete', 'projectiles-solides', 'fusil-a-pompe']), page: 88 }),
  'munitions-psybolt': Object.freeze({ effet: 'munition-psybolt', familles: Object.freeze(['bolter']), page: 88 }), // p. 88 : « used with Bolt Weapons »
  'pieu-empoisonne': Object.freeze({ effet: 'pieu-empoisonne', familles: Object.freeze(['arbalete']), page: 88 }), // p. 88 : « Crossbow Weapons »
  // p. 88 : « used with the Purgatus Crossbow only »
  'pieu-purgatus': Object.freeze({ effet: 'pieu-purgatus', familles: Object.freeze(['arbalete']), armes: Object.freeze(['arbalete-purgatus']), page: 88 }),
  'pieu-argente': Object.freeze({ effet: 'pieu-argent', familles: Object.freeze(['arbalete']), page: 88 }), // p. 88 : « Crossbow Weapons »
  // p. 88 : « Solid Projectile or Bolt Weapons » (le tableau p. 89 exclut les fusils à pompe : texte retenu, comme le catalogue)
  'munitions-corrompues': Object.freeze({ effet: 'munition-corrompue', familles: Object.freeze(['projectiles-solides', 'fusil-a-pompe', 'bolter']), page: 88 })
});

/**
 * La munition `munitionId` est-elle utilisable avec cette arme (IPG p. 88-89) ?
 * `{ ok, munition, raison }` ; raison en français pour le journal.
 */
export function verifierMunition(arme, munitionId) {
  const m = MUNITIONS_INQUISITION_EFFETS[munitionId];
  if (!m) return { ok: false, munition: null, raison: `munition inconnue « ${munitionId} »` };
  const famille = arme?.famille ?? null;
  if (m.armes && !m.armes.includes(arme?.id)) return { ok: false, munition: m, raison: `réservée à ${m.armes.join(', ')} (IPG p. ${m.page})` };
  if (!famille || !m.familles.includes(famille)) return { ok: false, munition: m, raison: `incompatible avec la famille « ${famille ?? 'inconnue'} » (IPG p. ${m.page})` };
  return { ok: true, munition: m, raison: null };
}

/**
 * Munition effective d'un tir : `params.munitionId` si fourni ; sinon, pour un Psycannon, ses
 * munitions psybolt d'origine (IPG p. 82 : « In addition to the normal bonuses provided by its
 * Psybolt ammunition »), sauf `params.munitionOrdinaire === true` (munitions de bolter lourd ordinaires).
 */
export function munitionDuTir(arme, params = {}) {
  if (params?.munitionId) return params.munitionId;
  if (effetDe(arme, 'psycannon') && params?.munitionOrdinaire !== true) return 'munitions-psybolt';
  return null;
}

/**
 * Protections anti-Warp de l'Inquisition (IPG p. 92-93), id du catalogue -> effets. Doit rester
 * identique au champ `effets` des protections du catalogue (test de cohérence).
 */
export const PROTECTIONS_INQUISITION_EFFETS = Object.freeze({
  'crusader-storm-shield': Object.freeze([Object.freeze({ id: 'anti-warp', malus: -10 })]), // p. 92
  'icon-of-the-just': Object.freeze([Object.freeze({ id: 'anti-warp', malus: -20 })]), // p. 92
  'praesidium-protectiva': Object.freeze([Object.freeze({ id: 'anti-warp', malus: -20 })]), // p. 93
  'truesilver-weave': Object.freeze([Object.freeze({ id: 'anti-warp', malus: -10 })]), // p. 93
  // p. 93 : « daemon creatures have a -10 on all Tests against the wearer » + Désavantage aux manifestations visant le porteur ou sa Zone
  'warded-armour': Object.freeze([Object.freeze({ id: 'anti-warp', malus: -10, demonsSeulement: true }), Object.freeze({ id: 'anti-manifestation' })])
});

/** Nom français des protections anti-Warp, pour le journal (noms du catalogue, IPG p. 92-93). */
export const NOMS_PROTECTIONS_INQUISITION = Object.freeze({
  'crusader-storm-shield': 'Bouclier tempête de Croisé', 'icon-of-the-just': 'Icône du Juste',
  'praesidium-protectiva': 'Praesidium Protectiva', 'truesilver-weave': 'Tissage de vrai-argent',
  'warded-armour': 'Armure gravée de sceaux'
});

/** Page du livre de chaque protection anti-Warp (IPG p. 92-93). */
const PAGE_PROTECTION = Object.freeze({ 'crusader-storm-shield': 92, 'icon-of-the-just': 92, 'praesidium-protectiva': 93, 'truesilver-weave': 93, 'warded-armour': 93 });

/** Armures lourdes connues parmi les protections (IPG p. 92 : Warded Armour, Heavy (4)). */
const PROTECTIONS_LOURDES = Object.freeze(['warded-armour']);

/**
 * Ids des protections portées par un participant : champ facultatif `protections` (ids), plus le
 * champ de force et le bouclier du profil s'ils portent un id (absent = rien). Un bouclier détruit
 * par une attaque Déchirant (valeur 0, Core p. 142) ne protège plus.
 */
export function protectionsDe(p) {
  const bouclier = p?.bouclier?.rating > 0 ? p.bouclier.id : null;
  const detruit = p?.bouclier?.id && !bouclier ? String(p.bouclier.id) : null;
  const ids = (Array.isArray(p?.protections) ? p.protections : []).filter(id => String(id) !== detruit);
  for (const id of [p?.champForce?.id, bouclier]) if (id && !ids.includes(id)) ids.push(id);
  return ids.map(String);
}

/** Le participant porte-t-il une armure lourde connue (IPG p. 92) ? */
export function porteArmureLourde(p) {
  return protectionsDe(p).some(id => PROTECTIONS_LOURDES.includes(id));
}

/**
 * Malus aux tests d'un démon ou d'une créature à Seuil Warp contre le porteur de protections
 * anti-Warp (IPG p. 92-93) ; seul le plus fort s'applique. Armure gravée : démons seulement (p. 93).
 * Le malus porte sur le seuil du test, comme une difficulté (Core p. 188).
 * Retour `{ malus, protectionId, page }` (malus 0 si rien ne s'applique).
 */
export function malusProtectionsAntiWarp(attaquant, porteur) {
  const demon = estDemon(attaquant);
  const warp = demon || aSeuilWarp(attaquant);
  let meilleur = { malus: 0, protectionId: null, page: null };
  if (!warp) return meilleur;
  for (const id of protectionsDe(porteur)) {
    for (const e of PROTECTIONS_INQUISITION_EFFETS[id] ?? []) {
      if (e.id !== 'anti-warp') continue;
      if (e.demonsSeulement && !demon) continue; // p. 93 : démons seulement
      if (e.malus < meilleur.malus) meilleur = { malus: e.malus, protectionId: id, page: PAGE_PROTECTION[id] ?? 92 };
    }
  }
  return meilleur;
}

/** Le porteur impose-t-il un Désavantage aux manifestations qui le visent, lui ou sa Zone (Armure gravée, IPG p. 93) ? */
export function imposeDesavantageManifestation(porteur) {
  return protectionsDe(porteur).some(id => (PROTECTIONS_INQUISITION_EFFETS[id] ?? []).some(e => e.id === 'anti-manifestation'));
}

/**
 * Bonus de dégâts d'une arme ou munition Corrompue / Maléfique (IPG p. 80, 84, 88) :
 * `+min(Corruption, BFM)` ; doublé si l'arme a le défaut Faim éthérique (p. 80, « la prime de Tainted est doublée »).
 */
export function bonusDegatsTaintedMalefic(acteur, { aethericHunger = false } = {}) {
  const corruption = Number(acteur?.corruption ?? 0) || 0;
  const bfm = bonusCarac(acteur?.carac?.FM);
  const base = Math.min(corruption, bfm); // p. 80, 84, 88 : Corruption plafonnée au BFM
  return { bonus: aethericHunger ? base * 2 : base, base, corruption, bfm, aethericHunger, page: 80 };
}

/**
 * Arme Graviton (IPG p. 83) : dégâts supplémentaires égaux à l'armure de la cible, sans condition.
 * « Any creature that takes damage » : seule une cible qui SUBIT des dégâts (`degatsSubis` > 0,
 * après réductions) fait un test d'Endurance Intermédiaire (+0), à -1 DR si elle porte une armure
 * et -2 DR si l'armure est Lourde ; échec -> À terre. `jet` (1-100) facultatif : sans lui, seul le
 * bonus est calculé.
 */
export function resoudreArmeGraviton({ cible, armureCible = 0, armureLourde = false, degatsSubis = 0, jet = null } = {}) {
  const armure = Number(armureCible) || 0;
  const bonusDegats = armure; // p. 83 : +dégâts = armure de la cible
  const malusTest = armureLourde ? -2 : (armure > 0 ? -1 : 0); // p. 83 : -1 DR armure, -2 DR Heavy
  const testRequis = (Number(degatsSubis) || 0) > 0; // p. 83 : « takes damage »
  let test = null, aTerre = false;
  if (testRequis && jet !== null && jet !== undefined) {
    const seuil = seuilCompetenceActeur(cible, 'Endurance', 'E');
    test = prevoirTest({ seuil, jet: normaliserJet(jet), difficulte: 'intermediaire', kind: 'test', bonusDR: malusTest }); // Intermédiaire (+0), p. 83
    aTerre = !test.reussi; // p. 83 : échec -> à terre
  }
  return { bonusDegats, malusTest, testRequis, test, aTerre, page: 83 };
}

/**
 * Lame Xenophase (IPG p. 79, « Penetrating (4 or X) » p. 81) : ignore AU MOINS la moitié de la
 * réduction de l'armure, des champs de force ou des pouvoirs psychiques -> il n'en reste que la
 * moitié arrondie à l'inférieur (Pénétrant 4 s'il ignore davantage, voir `armureXenophase`).
 */
export function resoudreArmeXenophase({ armure = 0, champForce = 0, pouvoirPsychique = 0 } = {}) {
  const moitie = v => Math.floor((Number(v) || 0) / 2); // p. 79 : « au moins la moitié » ignorée
  return {
    armureRestante: moitie(armure),
    champForceRestant: moitie(champForce),
    pouvoirPsychiqueRestant: moitie(pouvoirPsychique),
    page: 79
  };
}

/**
 * Armure effective contre une lame Xenophase (IPG p. 79, 81 « Penetrating (4 or X) ») : la plus
 * faible entre l'armure après Pénétrant et la moitié de l'armure totale (avant Pénétrant).
 */
export function armureXenophase({ armureTotale = 0, armureApresPenetrant = 0 } = {}) {
  return Math.max(0, Math.min(Number(armureApresPenetrant) || 0, resoudreArmeXenophase({ armure: armureTotale }).armureRestante));
}

/**
 * Capacités de profil appliquées par le moteur : ids du champ facultatif `capacites` d'un profil ou d'un participant
 * (absent = aucune). Le texte complet reste dans `traitsTexte`.
 */
export const CAPACITES_PROFIL = Object.freeze({
  'nier-sorcier': Object.freeze({ nom: 'Abjurer le sorcier (trait)', resume: 'Réaction, test de FM à la difficulté du pouvoir, portée moyenne', page: 332 }),
  'paria': Object.freeze({ nom: 'Paria', resume: 'Désavantage aux manifestations qui visent sa zone ou se font à courte portée d’elle, danger mineur pour les démons, gagne les tests opposés contre un pouvoir', page: 320 }),
  'chasse-psykers': Object.freeze({ nom: 'Chasseuse de sorcières', resume: '+1 DR aux attaques contre un psyker', page: 320 }),
  'endurci-sorcellerie': Object.freeze({ nom: 'Endurci à la sorcellerie', resume: '+1 DR aux tests opposés contre un pouvoir psychique', page: 321 }),
  'tireur-apres-viser': Object.freeze({ nom: 'Tireur d’élite (Deadeye)', resume: '+1 DR au tir après Viser', page: 348 }),
  'focus-psy': Object.freeze({ nom: 'Focus psy', resume: '+1 DR aux tests de Maîtrise psychique', page: 150 })
});

/** Vrai si le profil ou le participant porte cette capacité. */
export const aCapacite = (acteur, id) => Array.isArray(acteur?.capacites) && acteur.capacites.includes(id);

/** Focus psy (Core p. 150) : +1 DR aux tests de Maîtrise psychique, un seul à la fois. */
export const drFocusPsy = acteur => (aCapacite(acteur, 'focus-psy') ? 1 : 0);

/** Le même, pour un test de `competence` : rien hors de la Maîtrise psychique. */
export const drFocusPsyTest = (acteur, competence) => (/^Maîtrise psychique/.test(competence ?? '') ? drFocusPsy(acteur) : 0);

/** Capacités du profil qui jouent sur ce test d'attaque : `[{ id, dr }]` (Core p. 320, 348). `cible` absente = attaque de zone. */
export const capacitesAttaque = (attaquant, cible, { tir = false } = {}) => [
  ...(cible && aCapacite(attaquant, 'chasse-psykers') && estPsyker(cible) ? [{ id: 'chasse-psykers', dr: 1 }] : []),
  ...(tir && attaquant?.viseeActive && aCapacite(attaquant, 'tireur-apres-viser') ? [{ id: 'tireur-apres-viser', dr: 1 }] : [])
];

// Rapport (Inquiry), Core p. 99 : deux noms français ont servi dans l'outil ; l'un se lit comme l'autre dans les fiches enregistrées.
const ALIAS_COMPETENCES = Object.freeze({ 'Rapport (Questionnement)': 'Rapport (Enquête)', 'Rapport (Enquête)': 'Rapport (Questionnement)' });

/** Valeur imprimée d'une compétence, sous son nom ou son autre nom connu ; undefined si elle n'y est pas. */
export const valeurCompetence = (competences, nom) => competences?.[nom] ?? competences?.[ALIAS_COMPETENCES[nom]];

/** Seuil d'un test de compétence d'un acteur brut (p. 92, 316) : compétence, compétence parente, caractéristique. */
function seuilCompetenceActeur(acteur, competence, carac) {
  const c = acteur?.competences ?? {};
  if (c[competence] !== null && c[competence] !== undefined) return Number(c[competence]) || 0;
  const m = String(competence).match(/^(.+)\s*\((.+)\)$/);
  if (m && c[m[1].trim()] !== null && c[m[1].trim()] !== undefined) return Number(c[m[1].trim()]) || 0;
  return Number(acteur?.carac?.[carac] ?? 0) || 0;
}

/**
 * Armes anti-démons (IPG p. 77-78 : Marteau démoniaque, Marteau Nemesis, Bâton de vrai nom), lues
 * dans le champ `effets` de l'arme :
 * - `tueuse-de-demons` : un démon frappé n'a aucun dé bonus d'armure (trait Démon mineur) ;
 * - `arme-de-force` : maniée par un personnage au talent Psyker, + Charge Warp actuelle du porteur,
 *   doublée contre un démon (p. 78 ; Nemesis toujours, Bâton de vrai nom seulement s'il porte l'effet) ;
 * - `aneantit-demon` (Nemesis) / `vrai-nom` (si `vraiNomGrave`) : un démon FRAPPÉ (même sans
 *   blessure) fait un test de Discipline Intermédiaire (+0) ou est anéanti (p. 78).
 * `jetDiscipline` (1-100) facultatif : sans lui, seul le test requis est signalé.
 */
export function resoudreArmeDaemonbane({ attaquant, cible, arme, jetDiscipline = null, vraiNomGrave = false } = {}) {
  const demon = estDemon(cible);
  const force = Boolean(effetDe(arme, 'arme-de-force')) && estPsyker(attaquant); // p. 78 : « character with the Psyker Talent »
  const chargeWarp = Number(attaquant?.chargeWarp ?? 0) || 0;
  const bonusDegatsWarp = force ? chargeWarp * (demon ? 2 : 1) : 0; // p. 78 : doublé contre un démon
  const testDisciplineRequis = demon && (Boolean(effetDe(arme, 'aneantit-demon')) || (Boolean(effetDe(arme, 'vrai-nom')) && vraiNomGrave === true)); // p. 78
  let test = null, detruit = false;
  if (testDisciplineRequis && jetDiscipline !== null && jetDiscipline !== undefined) {
    const seuil = seuilCompetenceActeur(cible, 'Discipline', 'FM');
    test = prevoirTest({ seuil, jet: normaliserJet(jetDiscipline), difficulte: 'intermediaire', kind: 'test' }); // Intermédiaire (+0), p. 78
    detruit = !test.reussi; // p. 78 : « utterly unmade »
  }
  return {
    annuleBonusArmureDaemon: demon && Boolean(effetDe(arme, 'tueuse-de-demons')), // p. 77-78
    bonusDegatsWarp,
    armeDeForce: Boolean(effetDe(arme, 'arme-de-force')),
    testDisciplineRequis,
    test,
    detruit,
    page: 78
  };
}

/**
 * Modificateurs de combat de l'arsenal de l'Inquisition (IPG p. 77-93), lus dans le champ `effets`
 * de l'arme et de la munition (id de MUNITIONS_INQUISITION_EFFETS), jamais dans un nom.
 * params : `{ arme, munitionId, attaquant, cible, caracDegats }` (participants ou acteurs bruts).
 * Retour (aucun effet = tout neutre) :
 * - `bonusDR` (Shuriken +1, p. 84) ; `ignoreDefensif` (Lame téléportante, p. 77) ;
 * - `caracDegats` : 'F' | 'Ag' | null (Épée aeldari : la meilleure par défaut, p. 79) ;
 * - `bonusDegats` : `[{ effet, valeur, page, libelle }]` (arme de force p. 78, corrompue/maléfique
 *   p. 80/84, psyflamme p. 83, munitions bénites/corrompues p. 88) ;
 * - `doublerApresReductions` (psybolt contre démon ou talent Psyker, p. 88) ;
 * - `rend` / `inflict` : traits gagnés pour cette attaque (`[{ effet, valeur|etat, page }]`, p. 79, 88) ;
 * - `enflammeSurTouche` (pieu de pouvoir contre une créature à Seuil Warp, p. 79) ;
 * - `perilsNull` (bâton de Null contre un psyker, p. 79) ; `graviton` (p. 83) ; `xenophase` (p. 79) ;
 * - `psycannon` (p. 82) ; `tueuseDeDemons` (p. 77-78) ; `daemonbane` (résultat de `resoudreArmeDaemonbane`).
 */
export function modificateursCombatInquisition({ arme = null, munitionId = null, attaquant = null, cible = null, caracDegats = null, vraiNomGrave = false } = {}) {
  const a = id => Boolean(effetDe(arme, id));
  const munition = munitionId ? MUNITIONS_INQUISITION_EFFETS[munitionId] ?? null : null;
  const m = id => munition?.effet === id;
  const bfm = bonusCarac(attaquant?.carac?.FM);
  const cibleDemonOuWarp = estDemonOuSeuilWarp(cible);
  const bonusDegats = [];
  const ajouter = (effet, valeur, libelle) => { if (valeur > 0) bonusDegats.push({ effet, valeur, page: PAGE_EFFET[effet], libelle }); };
  const daemonbane = resoudreArmeDaemonbane({ attaquant, cible, arme, vraiNomGrave });
  ajouter('arme-de-force', daemonbane.bonusDegatsWarp, `Charge Warp ${Number(attaquant?.chargeWarp ?? 0) || 0}${estDemon(cible) ? ' x2 contre un démon' : ''}`); // p. 78
  for (const effet of ['corrompue', 'malefique']) {
    if (!a(effet)) continue;
    const t = bonusDegatsTaintedMalefic(attaquant, { aethericHunger: effet === 'corrompue' && a('faim-etheree') }); // p. 80, 84
    ajouter(effet, t.bonus, `Corruption ${t.corruption}, plafond BFM ${t.bfm}${t.aethericHunger ? ', doublé par Faim éthérique (p. 80)' : ''}`);
  }
  if (a('incinerateur') && cibleDemonOuWarp) ajouter('incinerateur', bfm, `bonus de FM ${bfm}`); // p. 83
  if (m('munition-benite') && cibleDemonOuWarp) ajouter('munition-benite', bfm, `bonus de FM ${bfm}`); // p. 88
  if (m('munition-corrompue')) {
    const t = bonusDegatsTaintedMalefic(attaquant);
    ajouter('munition-corrompue', t.bonus, `Corruption ${t.corruption}, plafond BFM ${t.bfm}`); // p. 88
  }
  const rend = [];
  if (a('arme-null') && aSeuilWarp(cible)) { // p. 79 : « creature with a Warp Threshold »
    const charge = Number(cible?.chargeWarp ?? 0) || 0;
    if (charge > 0) rend.push({ effet: 'arme-null', valeur: charge, page: 79 });
  }
  if (m('pieu-purgatus') && cibleDemonOuWarp && bfm > 0) rend.push({ effet: 'pieu-purgatus', valeur: bfm, page: 88 }); // p. 88
  const inflict = [];
  for (const [effet, etat] of Object.entries(INFLIGER_LAME_DEMON)) if (a(effet)) inflict.push({ effet, etat, page: 80 });
  if (m('pieu-empoisonne')) inflict.push({ effet: 'pieu-empoisonne', etat: 'empoisonne', page: 88 }); // p. 88
  if (m('pieu-argent') && cibleDemonOuWarp) inflict.push({ effet: 'pieu-argent', etat: 'sonne', page: 88 }); // p. 88
  // p. 79 : Épée aeldari -> bonus de Force OU d'Agilité ; le meilleur par défaut
  let carac = null;
  if (a('force-ou-agilite')) {
    if (caracDegats === 'F' || caracDegats === 'Ag') carac = caracDegats;
    else carac = bonusCarac(attaquant?.carac?.Ag) > bonusCarac(attaquant?.carac?.F) ? 'Ag' : 'F';
  }
  return {
    bonusDR: a('shuriken') ? 1 : 0, // p. 84
    ignoreDefensif: a('ignore-defensif'), // p. 77
    caracDegats: carac,
    bonusDegats,
    doublerApresReductions: m('munition-psybolt') && (estDemon(cible) || estPsyker(cible)), // p. 88 : démons et talent Psyker
    rend,
    inflict,
    enflammeSurTouche: a('enflamme-seuil-warp') && aSeuilWarp(cible), // p. 79 : pas un démon (sans Seuil Warp)
    perilsNull: a('arme-null') && estPsyker(cible), // p. 79 : « strikes a psyker »
    graviton: a('graviton'), // p. 83
    desavantageDefense: a('miroir'), // p. 80 : défense ou esquive contre cette arme
    toxine: a('toxine-soporifique'), // p. 80
    siphon: a('siphon'), // p. 80
    xenophase: a('xenophase'), // p. 79
    psycannon: a('psycannon'), // p. 82
    tueuseDeDemons: daemonbane.annuleBonusArmureDaemon, // p. 77-78
    daemonbane,
    munition
  };
}

/** Libellé court et page d'un effet pour le journal (« Psyflamme (+ bonus de FM), IPG p. 83 »). */
export function libelleEffetInquisition(id) {
  return { libelle: LIBELLE_EFFET[id] ?? id, page: PAGE_EFFET[id] ?? null, livre: EFFETS_ARMES_INQUISITION.find(e => e.id === id)?.livre ?? 'IPG' };
}
