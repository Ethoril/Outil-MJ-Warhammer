/**
 * Imperium Maledictum : moteur pur des Montures (Core Book p. 203), des Véhicules
 * (Core Book p. 225-227, réparation en combat : Adeptus Mechanicus Player Guide p. 103)
 * et des Tech-thralls (PL p. 112-114).
 *
 * Module sans DOM et sans hasard implicite : tous les dés viennent du fournisseur injecté
 * `des = { d100(meta) -> entier | { jet }, lancer(expression, meta) -> entier }`, un appel par dé
 * demandé ; un dé manquant lève un RangeError explicite (une UI peut donc prédire les dés
 * nécessaires en sondant le moteur).
 *
 * Seul import autorisé : ./regles.js. Interface et messages en français ; page du PDF = page
 * imprimée citée en commentaire ; aucun texte de livre recopié (paraphrase courte + page).
 * Yards = mètres, même valeur sans conversion. Aucune donnée d'entrée n'est mutée : les
 * fonctions renvoient de nouveaux objets. Un champ facultatif absent se lit comme vide au
 * point de lecture.
 */
import {
  TAILLES, DIFFICULTES,
  normaliserJet, prevoirTest, resoudreTestOppose, calculerArmureEffective, localisationDuJet,
  consulterQuirkDeficiency as consulterQuirkDeficiencyBase
} from './regles.js';

// ---------------------------------------------------------------------------
// Dés injectés : un appel par dé, RangeError si le dé manque
// ---------------------------------------------------------------------------

function d100(des, meta) {
  if (!des || typeof des.d100 !== 'function') throw new RangeError(`Fournisseur de dés absent : d100(${JSON.stringify(meta)}) requis.`);
  const r = des.d100(meta);
  // regles.js : jet 1..100, la chaîne '00' vaut 100.
  return normaliserJet(typeof r === 'number' ? r : r?.jet);
}

function lancerDes(des, expression, meta) {
  if (!des || typeof des.lancer !== 'function') throw new RangeError(`Fournisseur de dés absent : lancer(${expression}) requis.`);
  const v = des.lancer(expression, meta);
  if (!Number.isFinite(v)) throw new RangeError(`Dé manquant pour « ${expression} » (${JSON.stringify(meta)}).`);
  return v;
}

/**
 * Seuil d'un test de compétence (p. 92, 316) : valeur de la compétence, ou à défaut celle de la
 * compétence parente quand le nom est « Parent (Spécialisation) », sinon la caractéristique de
 * repli (p. 316). Caracs des compétences usuelles ici : Athlétisme F, Réflexes Ag, Pilotage Ag,
 * Rapport Soc, Tech Int (p. 92).
 */
function seuilDe(profil, nomCompetence, caracRepli) {
  const c = profil?.competences ?? {};
  const brut = c[nomCompetence];
  if (brut !== undefined && brut !== null && Number.isFinite(Number(brut))) return Number(brut);
  const m = String(nomCompetence).match(/^(.+)\s*\((.+)\)$/);
  if (m) {
    const parent = c[m[1].trim()];
    if (parent !== undefined && parent !== null && Number.isFinite(Number(parent))) return Number(parent);
  }
  return Number(profil?.carac?.[caracRepli]) || 0;
}

const clone = v => JSON.parse(JSON.stringify(v));

/** Normalise un trait (chaîne ou { id, valeur }) en id minuscule. */
const traitId = t => (typeof t === 'string' ? t : String(t?.id ?? '')).toLowerCase();

const aTrait = (traits, ...ids) => (traits ?? []).map(traitId).some(id => ids.includes(id));

// ---------------------------------------------------------------------------
// Constantes et tables
// ---------------------------------------------------------------------------

/**
 * Vitesses d'un véhicule, du plus lent au plus rapide. « immobilise » : le résultat Mobilité
 * réduit la vitesse sous « lente » (p. 227). « veloce » = Swift : le véhicule peut traverser
 * jusqu'à 3 Zones avec son Déplacement (p. 226).
 */
export const VITESSES_VEHICULE = Object.freeze(['immobilise', 'lente', 'normale', 'rapide', 'veloce']);

/**
 * Types de véhicule : roues (Wheeled, p. 226), chenilles (Tracked), marcheur (Walker),
 * aéronef (Flyer) et antigrav (grav) — catégories PL p. 103.
 */
export const TYPES_VEHICULE = Object.freeze(['roues', 'chenilles', 'marcheur', 'aeronef', 'antigrav']);

/**
 * Difficulté du test de Pilotage d'une manœuvre évasive selon la vitesse actuelle du véhicule
 * (table p. 227) : lente = Difficile (-10), normale = Intermédiaire (+0),
 * rapide ou mieux = Accessible (+20).
 */
export const DIFFICULTE_MANOEUVRE_EVASIVE = Object.freeze({
  lente: 'difficile',
  normale: 'intermediaire',
  rapide: 'accessible',
  veloce: 'accessible'
});

/**
 * Dégâts d'un éperonnage selon la taille du véhicule bélier (table p. 227) :
 * minuscule ou petite = 1 fixe ; moyenne et plus = base + DR du test de Pilotage ;
 * « Spread » si le bélier est de taille grande ou plus (p. 227).
 */
export const DEGATS_EPERONNAGE = Object.freeze({
  minuscule: Object.freeze({ fixe: 1, page: 227 }),
  petite: Object.freeze({ fixe: 1, page: 227 }),
  moyenne: Object.freeze({ base: 5, page: 227 }),
  grande: Object.freeze({ base: 10, page: 227 }),
  enorme: Object.freeze({ base: 15, page: 227 }),
  monstrueuse: Object.freeze({ base: 20, page: 227 })
});

/**
 * Table des coups critiques véhicule (p. 227, d10 2-3 à 16+).
 * - `controle` : difficulté du test de Pilotage exigé du conducteur (null = aucun) ; si le test
 *   échoue, le véhicule part hors de contrôle (p. 226-227).
 * - `controleSiConducteurTouche` : test exigé seulement si le conducteur a été touché (8-9, p. 227).
 * - `effet` : 'aucun' (rayé), 'bossele' (cabossé, +1 à tous les jets futurs de la table jusqu'à
 *   réparation), 'equipage' (un membre d'équipage/passager touché), 'cargaison', 'arme',
 *   'armureBrisee', 'mobilite', 'detruit'.
 */
export const TABLE_CRITIQUES_VEHICULE = Object.freeze([
  Object.freeze({ min: 2, max: 3, controle: null, effet: 'aucun', page: 227 }),
  Object.freeze({ min: 4, max: 7, controle: null, effet: 'bossele', page: 227 }),
  Object.freeze({ min: 8, max: 9, controle: null, controleSiConducteurTouche: 'intermediaire', effet: 'equipage', page: 227 }),
  Object.freeze({ min: 10, max: 10, controle: 'accessible', effet: 'cargaison', page: 227 }),
  Object.freeze({ min: 11, max: 11, controle: 'accessible', effet: 'arme', page: 227 }),
  Object.freeze({ min: 12, max: 13, controle: 'intermediaire', effet: 'armureBrisee', page: 227 }),
  Object.freeze({ min: 14, max: 15, controle: 'difficile', effet: 'mobilite', page: 227 }),
  Object.freeze({ min: 16, max: Infinity, controle: null, effet: 'detruit', page: 227 })
]);

/**
 * Table des coups critiques des AÉRONEFS (Flyer, MRG p. 72). Champs propres à cette table :
 * - 8-9 `chaqueOccupant` : chaque membre d'équipage/passager teste Endurance (+0) ou subit 1d10 ;
 * - 12-13 `dangerMineurSiVideOuToxique` : en atmosphère toxique ou dans le vide, danger mineur dans
 *   le véhicule jusqu'à réparation ;
 * - 14-15 `toucheMoteur` (Engine/Wing Hit) : -1 cran de vitesse, `malusPiloteControle` -10 aux tests
 *   de contrôle et manœuvres évasives du pilote ; sous « lente » → `sousLenteHorsDeControle` (hors de
 *   contrôle, p. 72) au lieu d'immobilisé.
 */
const TABLE_CRITIQUES_AERONEF = Object.freeze([
  Object.freeze({ min: 2, max: 3, controle: null, effet: 'aucun', page: 72 }),
  Object.freeze({ min: 4, max: 7, controle: null, effet: 'bossele', page: 72 }),
  Object.freeze({ min: 8, max: 9, controle: null, controleSiConducteurTouche: 'intermediaire', effet: 'equipage', chaqueOccupant: true, page: 72 }),
  Object.freeze({ min: 10, max: 10, controle: 'accessible', effet: 'cargaison', page: 72 }),
  Object.freeze({ min: 11, max: 11, controle: 'accessible', effet: 'arme', page: 72 }),
  Object.freeze({ min: 12, max: 13, controle: 'intermediaire', effet: 'armureBrisee', dangerMineurSiVideOuToxique: true, page: 72 }),
  Object.freeze({ min: 14, max: 15, controle: 'difficile', effet: 'mobilite', toucheMoteur: true, malusPiloteControle: -10, sousLenteHorsDeControle: true, page: 72 }),
  Object.freeze({ min: 16, max: Infinity, controle: null, effet: 'detruit', page: 72 })
]);

/**
 * Table des coups critiques des véhicules à CHENILLES (Tracked, MRG p. 72). 14-15 `toucheMoteur`
 * (Engine/Wheels Hit) : -1 cran de vitesse, immobilisé sous « lente » ; ignoré une fois par le trait
 * `armoured-tracks` (p. 78-80).
 */
const TABLE_CRITIQUES_CHENILLES = Object.freeze([
  Object.freeze({ min: 2, max: 3, controle: null, effet: 'aucun', page: 72 }),
  Object.freeze({ min: 4, max: 7, controle: null, effet: 'bossele', page: 72 }),
  Object.freeze({ min: 8, max: 9, controle: null, controleSiConducteurTouche: 'intermediaire', effet: 'equipage', page: 72 }),
  Object.freeze({ min: 10, max: 10, controle: 'accessible', effet: 'cargaison', page: 72 }),
  Object.freeze({ min: 11, max: 11, controle: 'accessible', effet: 'arme', page: 72 }),
  Object.freeze({ min: 12, max: 13, controle: 'intermediaire', effet: 'armureBrisee', page: 72 }),
  Object.freeze({ min: 14, max: 15, controle: 'difficile', effet: 'mobilite', toucheMoteur: true, page: 72 }),
  Object.freeze({ min: 16, max: Infinity, controle: null, effet: 'detruit', page: 72 })
]);

/**
 * Table des coups critiques des MARCHEURS (Walker, MRG p. 73). 8-9 = `equipageSonne` (Crew Stunned :
 * un membre d'équipage au hasard teste Endurance (+0) ou est sonné mineur 3 rounds) ; 10 = equipage
 * (Crew Hit, contrôle Routine +20) ; 14-15 = `chuteSiImmobilise` (Legs Hit : immobilisé sous « lente »
 * et le conducteur doit réussir un test de Pilotage sinon le marcheur chute).
 */
const TABLE_CRITIQUES_MARCHEUR = Object.freeze([
  Object.freeze({ min: 2, max: 3, controle: null, effet: 'aucun', page: 73 }),
  Object.freeze({ min: 4, max: 7, controle: null, effet: 'bossele', page: 73 }),
  Object.freeze({ min: 8, max: 9, controle: null, controleSiConducteurTouche: 'intermediaire', effet: 'equipageSonne', page: 73 }),
  Object.freeze({ min: 10, max: 10, controle: 'accessible', effet: 'equipage', page: 73 }),
  Object.freeze({ min: 11, max: 11, controle: 'accessible', effet: 'arme', page: 73 }),
  Object.freeze({ min: 12, max: 13, controle: 'intermediaire', effet: 'armureBrisee', page: 73 }),
  Object.freeze({ min: 14, max: 15, controle: 'difficile', effet: 'mobilite', chuteSiImmobilise: true, page: 73 }),
  Object.freeze({ min: 16, max: Infinity, controle: null, effet: 'detruit', page: 73 })
]);

/**
 * Les 4 tables de coups critiques par type de véhicule (MRG p. 72-73) : `roues` (Wheeled p. 73 =
 * Core p. 227, gardée telle quelle via `TABLE_CRITIQUES_VEHICULE`), `chenilles`, `marcheur`,
 * `aeronef` — et `antigrav`, alias de `aeronef` (p. 67 : les véhicules antigrav sont des aéronefs).
 */
export const TABLES_CRITIQUES_VEHICULE = Object.freeze({
  roues: TABLE_CRITIQUES_VEHICULE,
  chenilles: TABLE_CRITIQUES_CHENILLES,
  marcheur: TABLE_CRITIQUES_MARCHEUR,
  aeronef: TABLE_CRITIQUES_AERONEF,
  antigrav: TABLE_CRITIQUES_AERONEF
});

/** Entrée de la table des coups critiques atteinte par un total donné (>= 16+ au-delà), selon le type de véhicule (défaut 'roues' = Core p. 227). */
export function consulterCritiqueVehicule(total, type = 'roues') {
  const table = TABLES_CRITIQUES_VEHICULE[type] ?? TABLE_CRITIQUES_VEHICULE;
  const t = Number(total) || 0;
  return table.find(e => t >= e.min && t <= e.max) ?? table[0];
}

/** Liste des ids de quirks d'un véhicule (champ facultatif `quirks`, lu comme vide si absent). */
const quirksDe = v => (v?.quirks ?? []).map(traitId);

/** Ordre des difficultés, du plus facile au plus ardu (p. 188). */
const ORDRE_DIFFICULTES = Object.freeze(Object.keys(DIFFICULTES));

/** Décale une difficulté de `delta` crans (négatif = plus facile), borné aux extrêmes (p. 188). */
function decalerDifficulte(id, delta) {
  const i = ORDRE_DIFFICULTES.indexOf(id);
  if (i === -1) return id;
  return ORDRE_DIFFICULTES[Math.min(ORDRE_DIFFICULTES.length - 1, Math.max(0, i + delta))];
}

/** Valeur d'un trait `{ id, valeur }` parmi `ids` (null si absent). */
function valeurTrait(traits, ...ids) {
  for (const t of traits ?? []) {
    const id = traitId(t);
    if (ids.includes(id) && typeof t === 'object') return Number(t.valeur) || 0;
  }
  return null;
}

/**
 * Instincts de combat d'un Tech-thrall (table « Familiar Instincts », PL p. 113) :
 * mêlée, distance, traqueur, soutien.
 */
export const INSTINCTS_COMBAT = Object.freeze([
  Object.freeze({ id: 'melee', libelle: 'Mêlée', effet: 'Charge l’ennemi le plus proche ou défend son maître.', page: 113 }),
  Object.freeze({ id: 'distance', libelle: 'Distance', effet: 'Tire sur l’ennemi le plus proche et manœuvre pour garder la distance optimale.', page: 113 }),
  Object.freeze({ id: 'traqueur', libelle: 'Traqueur', effet: 'Se cache, attaque depuis la Discrétion et se désengage pour recommencer.', page: 113 }),
  Object.freeze({ id: 'soutien', libelle: 'Soutien', effet: 'Évite le combat et se consacre à aider les personnages (soins, réparations).', page: 113 })
]);

/**
 * Instincts de préservation d'un Tech-thrall (PL p. 113) : téméraire (jusqu’à la mort sauf
 * ordre de repli), brave (retraite à la moitié des blessures), prudent (un quart), lâche
 * (dès qu’il est menacé ou qu’il perd la moindre blessure).
 */
export const INSTINCTS_PRESERVATION = Object.freeze([
  Object.freeze({ id: 'temeraire', libelle: 'Téméraire', effet: 'Combat jusqu’à la mort, sauf ordre de repli.', page: 113 }),
  Object.freeze({ id: 'brave', libelle: 'Brave', effet: 'Se replie une fois la moitié de ses blessures perdues.', page: 113 }),
  Object.freeze({ id: 'prudent', libelle: 'Prudent', effet: 'Se replie après avoir perdu un quart de ses blessures.', page: 113 }),
  Object.freeze({ id: 'lache', libelle: 'Lâche', effet: 'Se replie s’il est menacé ou dès qu’il perd la moindre blessure.', page: 113 })
]);

// ---------------------------------------------------------------------------
// Montures (Core p. 203)
// ---------------------------------------------------------------------------

/**
 * Peut-on monter cette monture (p. 203) ? La monture doit être au moins une taille au-dessus du
 * cavalier, disponible et pas déjà montée. Retourne `{ ok, erreur? }` avec un message français.
 */
export function peutMonter(cavalier, monture) {
  if (!monture) return { ok: false, erreur: 'monture absente' };
  if (monture.disponible === false) return { ok: false, erreur: 'monture indisponible' };
  if (monture.monteePar || monture.estMontee === true) return { ok: false, erreur: 'monture déjà montée' };
  const tCavalier = TAILLES.indexOf(cavalier?.taille);
  const tMonture = TAILLES.indexOf(monture.taille);
  if (tCavalier === -1 || tMonture === -1) return { ok: false, erreur: 'taille inconnue (cavalier ou monture)' };
  if (tMonture < tCavalier + 1) return { ok: false, erreur: 'taille insuffisante : la monture doit faire au moins une taille de plus que le cavalier (p. 203)' };
  return { ok: true };
}

/**
 * Vitesse effective d'un participant (p. 203) : celle de sa monture s'il est monté
 * (`participant.montureId === monture.id`), sinon la sienne.
 */
export function vitesseEffective(participant, monture) {
  const monte = Boolean(participant?.montureId && monture && participant.montureId === monture.id);
  if (monte) return monture.vitesse ?? participant?.vitesse ?? 'normale';
  return participant?.vitesse ?? 'normale';
}

/**
 * Test de chute de monture (p. 203).
 * - `motif: 'deplacee'` : la monture est déplacée contre son gré. Si le cavalier est sanglé
 *   (arnachage), succès automatique ; sinon test Intermédiaire (+0) d'Athlétisme (Équitation)
 *   ou de Rapport (Animaux) — le cavalier choisit sa meilleure compétence. Échec : le cavalier
 *   est à terre (`a-terre`) dans la Zone (à portée immédiate de la monture).
 * - `motif: 'a-terre'` : la monture est à terre. Si le cavalier est sanglé, échec automatique ;
 *   sinon test Intermédiaire (+0) de Réflexes pour se relever sur ses pieds.
 */
export function verifierChuteMonture({ cavalier, arnachageSanglage = false, motif = 'deplacee' } = {}, des) {
  if (motif === 'deplacee') {
    if (arnachageSanglage) {
      // Sanglé à la monture : succès automatique du test (p. 203).
      return { motif, reussi: true, automatique: true, test: null, aTerre: false, page: 203 };
    }
    const seuil = Math.max(
      seuilDe(cavalier, 'Athlétisme (Équitation)', 'F'),
      seuilDe(cavalier, 'Rapport (Animaux)', 'Soc')
    );
    const test = prevoirTest({
      seuil, jet: d100(des, { motif: 'deplacee', competence: 'Athlétisme (Équitation) / Rapport (Animaux)' }),
      difficulte: 'intermediaire', kind: 'test'
    });
    return { motif, reussi: test.reussi, automatique: false, test, aTerre: !test.reussi, page: 203 };
  }
  if (motif === 'a-terre') {
    if (arnachageSanglage) {
      // Sanglé à une monture à terre : échec automatique (p. 203).
      return { motif, reussi: false, automatique: true, test: null, aTerre: true, page: 203 };
    }
    const seuil = seuilDe(cavalier, 'Réflexes', 'Ag');
    const test = prevoirTest({
      seuil, jet: d100(des, { motif: 'a-terre', competence: 'Réflexes' }),
      difficulte: 'intermediaire', kind: 'test'
    });
    return { motif, reussi: test.reussi, automatique: false, test, aTerre: !test.reussi, page: 203 };
  }
  throw new RangeError(`Motif de chute inconnu : ${motif}`);
}

// ---------------------------------------------------------------------------
// Véhicules (Core p. 225-227, PL p. 103)
// ---------------------------------------------------------------------------

/**
 * Normalise un véhicule (profils p. 225-226) : champs facultatifs absents lus comme vides.
 * `armes` : liste des armes montées (objets ou ids) ; `armesEndommagees` / `armesDetruites` :
 * ids des armes touchées par un critique « arme » (p. 227).
 */
export function normaliserVehicule(donnees = {}) {
  return {
    id: donnees.id ?? null,
    nom: donnees.nom ?? '',
    type: donnees.type ?? 'roues',
    armureAvant: Number(donnees.armureAvant) || 0,
    armureCote: Number(donnees.armureCote) || 0,
    // Armure d'origine (plafond de réparation en combat, PL p. 103) : par défaut l'armure actuelle.
    armureAvantMax: Number(donnees.armureAvantMax) || Number(donnees.armureAvant) || 0,
    armureCoteMax: Number(donnees.armureCoteMax) || Number(donnees.armureCote) || 0,
    vitesse: donnees.vitesse ?? 'normale',
    equipageMin: Number(donnees.equipageMin) || 0,
    equipageIds: [...(donnees.equipageIds ?? [])],
    passagersMax: Number(donnees.passagersMax) || 0,
    passagersIds: [...(donnees.passagersIds ?? [])],
    taille: donnees.taille ?? 'moyenne',
    traits: [...(donnees.traits ?? [])],
    armes: [...(donnees.armes ?? [])],
    armesEndommagees: [...(donnees.armesEndommagees ?? [])],
    armesDetruites: [...(donnees.armesDetruites ?? [])],
    bossele: Number(donnees.bossele) || 0,
    horsDeControle: donnees.horsDeControle === true,
    detruit: donnees.detruit === true,
    source: donnees.source ?? null
  };
}

/** Un objet est traité comme un véhicule s'il en a le type et les champs d'armure. */
export const estVehicule = c => Boolean(
  c && (c.estVehicule === true || (TYPES_VEHICULE.includes(c.type) && ('armureAvant' in c || 'armureCote' in c)))
);

/**
 * Attaque contre un véhicule (p. 226-227). Aucune entrée mutée : renvoie le nouveau véhicule.
 * - Armure selon `face` (« avant » = armure frontale, « cote » = latérale/arrière, p. 225),
 *   réduite par `Penetrating` et doublée contre `Ineffective` de l'arme (p. 124-125).
 * - Si les dégâts dépassent l'armure effective : chaque point d'excédent ajoute +1 au jet de
 *   1d10 de la table des coups critiques (p. 226) ; un véhicule Robuste (Rugged) lance deux fois
 *   et garde le plus bas (p. 226). Le total consulte la table p. 227 en ajoutant `bossele`
 *   (chaque critique « cabossé » ajoute +1 à tous les jets futurs, p. 227).
 * - Si la table exige un test de Pilotage et que le conducteur le rate, le véhicule part hors de
 *   contrôle (p. 226-227). Pour 8-9, le test n'est exigé que si le conducteur a été touché.
 * - Effets : 'bossele' +1 ; 'equipage' un membre touché (sans ajouter l'armure du véhicule si
 *   compartiment ouvert, p. 226 ; 1d10 dégâts si le résultat ne vient pas d'une attaque, p. 227) ;
 *   'cargaison' (repli sur 'equipage' sans cargaison) ; 'arme' (arme choisie au hasard ou via
 *   `armeCible` : 1re fois endommagée, 2e détruite, repli sur 'equipage' sans arme disponible,
 *   p. 227) ; 'armureBrisee' -1d5 sur la face touchée ; 'mobilite' -1 cran de vitesse (sous
 *   « lente » → immobilisé ; aéronef qui tombe, p. 227) ; 'detruit' : 1d10+10 dégâts et état
 *   `enflamme` pour tous les occupants (p. 227).
 * - Les replis de 10/11 vers 'equipage' se traitent comme un résultat 8-9 : test de Pilotage
 *   Intermédiaire (+0) exigé seulement si le conducteur a été touché (p. 227).
 * - Trait Manœuvrable : +1 DR à tous les tests de Pilotage (p. 226), y compris le contrôle.
 */
export function attaquerVehicule({ vehicule, degatsEntrants = 0, face = 'avant', arme = null, pilote = null, conducteurTouche = false, armeCible = null, occupants = [] } = {}, des) {
  const v = normaliserVehicule(vehicule);
  if (face !== 'avant' && face !== 'cote') throw new RangeError(`Face inconnue : ${face}`);
  const armureBase = face === 'cote' ? v.armureCote : v.armureAvant;
  const { armureEffective } = calculerArmureEffective({ armureBase, traitsArme: arme?.traits ?? [] });
  const degats = Number(degatsEntrants) || 0;
  if (degats <= armureEffective) {
    // L'attaque ne pénètre pas l'armure : aucun jet de critique (p. 226).
    return {
      vehicule: v, touche: false, face, armureBase, armureEffective,
      degatsEntrants: degats, excedent: 0, jetCritique: null, total: null,
      entree: null, controle: { requis: false }, horsDeControle: v.horsDeControle,
      effet: 'aucun', detail: null, page: 226
    };
  }
  const excedent = degats - armureEffective; // p. 226 : +1 au jet par point au-delà de l'armure
  // Jet de critique et application sur la table DU TYPE du véhicule (MRG p. 72-73 ; roues = Core p. 227).
  const crit = roulerCritiqueVehicule({ vehicule, bonus: excedent, face, arme, pilote, conducteurTouche, armeCible, occupants }, des);
  return {
    vehicule: crit.vehicule, touche: true, face, armureBase, armureEffective,
    degatsEntrants: degats, excedent, jetCritique: crit.jetCritique, total: crit.total,
    entree: crit.entree, controle: crit.controle, horsDeControle: crit.vehicule.horsDeControle,
    effet: crit.effet, detail: crit.detail, page: 227
  };
}

/**
 * Lance 1d10 sur la table des coups critiques DU TYPE du véhicule (MRG p. 72-73 ; roues = Core p. 227)
 * et applique le résultat. `bonus` s'ajoute au jet (ex. : excédent de dégâts, p. 226 ; +2 par point
 * contre un véhicule écrasé, p. 69). Aucune entrée mutée.
 * - Trait Robuste (p. 226) : 2x1d10 garder le plus bas ; trait Frail (MRG p. 84) : 2x1d10 garder le
 *   PLUS HAUT (pire résultat) ;
 * - Quirk Bulwark (p. 120) : -1 au total, minimum 1 ;
 * - Replis de la table du type : sans cargaison 'cargaison' → 'equipage' ; sans arme disponible
 *   'arme' → 'equipage' (p. 72-73) ; un repli vers 'equipage' reprend l'entrée equipage du type ;
 * - Quirk Selfish Preservation (p. 120) : sur cargaison/arme, 1d10, sur 6+ le résultat devient
 *   'equipage' ;
 * - Trait Armoured Tracks (p. 78-80) : ignore le premier Engine/Wheels Hit (14-15 chenilles),
 *   consommant `chenillesBlindeesUtilisees` (réarmé par une réparation) ;
 * - 8-9 aéronef `chaqueOccupant` : si `occupants` est fourni, chacun teste Endurance (+0) ou subit
 *   1d10 (p. 72) ; 8-9 marcheur `equipageSonne` : un occupant au hasard teste Endurance (+0) ou est
 *   sonné (mineur) 3 rounds (p. 73) ;
 * - Quirks Protective (p. 120, -1 dégâts min 1) et Tomb Vehicle (p. 120, +1 dégâts) sur les dégâts
 *   des occupants ;
 * - 14-15 aéronef : `malusControle` -10 stocké (p. 72) et sous « lente » → hors de contrôle ;
 * - 14-15 marcheur `chuteSiImmobilise` : sous « lente », test de Pilotage du conducteur, échec →
 *   `renverse` (le marcheur est à terre, p. 73) ;
 * - 16+ détruit : 1d10+10 et enflammé (p. 227) ; trait Volatile Cargo (p. 80) : l'explosion frappe
 *   toute la Zone (`detail.zoneEntiere`).
 * Champs facultatifs lus comme faux/0 si absents : `chenillesBlindeesUtilisees`, `malusControle`,
 * `renverse`, `quirks`.
 */
export function roulerCritiqueVehicule({ vehicule, bonus = 0, face = 'avant', arme = null, pilote = null, conducteurTouche = false, armeCible = null, occupants = [] } = {}, des) {
  const v = normaliserVehicule(vehicule);
  // Champs facultatifs (quirks, malusControle, chenillesBlindeesUtilisees, renverse, tombe) :
  // lus sur l'entrée brute, pas sur la copie normalisée (absents = vides), et recopiés en sortie.
  const quirks = quirksDe(vehicule);
  const occupantsL = occupants ?? [];
  const fragile = aTrait(v.traits, 'frail', 'fragile'); // MRG p. 84 : 2x1d10, garder le pire
  const robuste = aTrait(v.traits, 'robuste', 'rugged'); // p. 226 : 2x1d10, garder le bas
  let jetCritique;
  if (fragile) {
    const a = lancerDes(des, '1d10', { motif: 'critique-vehicule', jet: 1 });
    const b = lancerDes(des, '1d10', { motif: 'critique-vehicule', jet: 2 });
    jetCritique = Math.max(a, b); // p. 84 : garder le plus haut
  } else if (robuste) {
    const a = lancerDes(des, '1d10', { motif: 'critique-vehicule', jet: 1 });
    const b = lancerDes(des, '1d10', { motif: 'critique-vehicule', jet: 2 });
    jetCritique = Math.min(a, b); // p. 226 : garder le bas
  } else {
    jetCritique = lancerDes(des, '1d10', { motif: 'critique-vehicule' });
  }
  let total = jetCritique + (Number(bonus) || 0) + v.bossele; // p. 227 : +1 par critique « cabossé » cumulé
  if (quirks.includes('bulwark')) total = Math.max(1, total - 1); // MRG p. 120 : -1 au jet, min 1
  const entree = consulterCritiqueVehicule(total, v.type);
  const nv = clone(v);
  nv.armesEndommagees = [...v.armesEndommagees];
  nv.armesDetruites = [...v.armesDetruites];
  for (const k of ['quirks', 'malusControle', 'chenillesBlindeesUtilisees', 'renverse', 'tombe']) {
    if (vehicule?.[k] !== undefined) nv[k] = Array.isArray(vehicule[k]) ? [...vehicule[k]] : vehicule[k];
  }

  // Replis de la table DU TYPE (p. 72-73) : sans cargaison, 'cargaison' devient 'equipage' ; sans arme
  // disponible (ou toutes détruites), 'arme' devient 'equipage'. Un repli vers 'equipage' se traite
  // comme l'entrée equipage de la table du type (contrôle +0 si conducteur touché pour 8-9, etc.).
  const tableType = TABLES_CRITIQUES_VEHICULE[v.type] ?? TABLE_CRITIQUES_VEHICULE;
  const entreeEquipage = tableType.find(e => e.effet === 'equipage');
  const idArmeDe = a => (typeof a === 'string' ? a : a.id);
  const armesDisponibles = v.armes.filter(a => !v.armesDetruites.includes(idArmeDe(a)));
  let effet = entree.effet;
  let diffControle = entree.controle;
  let controleSiConducteurTouche = entree.controleSiConducteurTouche ?? null;
  // Entrée effectivement appliquée (un repli 10/11 vers 'equipage' reprend l'entrée equipage du
  // type, p. 72-73 : ex. 8-9 aéronef `chaqueOccupant`).
  let entreeEff = entree;
  const repliEquipage = () => {
    effet = 'equipage';
    entreeEff = entreeEquipage ?? entree;
    diffControle = entreeEff?.controle ?? null;
    controleSiConducteurTouche = entreeEff?.controleSiConducteurTouche ?? null;
  };
  if (effet === 'cargaison' && !aTrait(v.traits, 'cargo', 'cargaison')) repliEquipage();
  if (effet === 'arme' && armesDisponibles.length === 0) repliEquipage();
  // Selfish Preservation (MRG p. 120) : sur cargaison/arme, 1d10 ; sur 6+ le résultat devient equipage.
  let selfishPreservation = false;
  if (quirks.includes('selfish-preservation') && (effet === 'cargaison' || effet === 'arme')) {
    const jet = lancerDes(des, '1d10', { motif: 'selfish-preservation' }); // p. 120 : 1d10, 6+
    if (jet >= 6) {
      selfishPreservation = true;
      repliEquipage();
    }
  }
  // Armoured Tracks (MRG p. 78-80) : ignore le premier Engine/Wheels Hit (chenilles 14-15) ; l'effet
  // est réarmé une fois le véhicule réparé (`chenillesBlindeesUtilisees` remis à faux par la réparation).
  let chenillesBlindeesIgnore = false;
  if (entree.toucheMoteur && v.type === 'chenilles' && aTrait(v.traits, 'armoured-tracks', 'chenilles-blindees') && nv.chenillesBlindeesUtilisees !== true) {
    chenillesBlindeesIgnore = true;
    effet = 'aucun';
    diffControle = null;
    controleSiConducteurTouche = null;
    nv.chenillesBlindeesUtilisees = true;
  }

  // Test de contrôle exigé par la table (p. 227, 72-73) : Pilotage du conducteur, difficulté de la
  // ligne, avec le malus Engine/Wing Hit (MRG p. 72 : -10) ; trait Manœuvrable : +1 DR (p. 226).
  if (!diffControle && conducteurTouche && controleSiConducteurTouche) diffControle = controleSiConducteurTouche;
  let controle = { requis: false, test: null };
  if (diffControle) {
    const seuil = seuilDe(pilote, 'Pilotage', 'Ag') + (Number(nv.malusControle) || 0); // MRG p. 72 : -10 au Pilotage
    const bonusDR = aTrait(v.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0; // p. 226 : +1 DR
    const test = prevoirTest({
      seuil, jet: d100(des, { motif: 'controle-vehicule', competence: 'Pilotage', difficulte: diffControle }),
      difficulte: diffControle, bonusDR, kind: 'test'
    });
    controle = { requis: true, difficulte: diffControle, test, reussi: test.reussi };
    if (!test.reussi) nv.horsDeControle = true; // p. 226-227 : test raté, le véhicule part hors de contrôle
  }

  const appliquerQuirksDegatsOccupants = d => {
    let x = Number(d) || 0;
    if (quirks.includes('protective')) x = Math.max(1, x - 1); // p. 120 : -1 dégâts, min 1
    if (quirks.includes('tomb-vehicle')) x += 1; // p. 120 : +1 dégâts
    return x;
  };

  let detail = null;
  if (chenillesBlindeesIgnore) {
    detail = { chenillesBlindeesIgnore: true }; // MRG p. 78-80 : premier Engine/Wheels Hit ignoré
  } else if (effet === 'bossele') {
    nv.bossele += 1; // « cabossé » : +1 à tous les jets futurs de la table jusqu'à réparation
    detail = { bossele: nv.bossele };
  } else if (effet === 'equipage' || effet === 'equipageSonne') {
    const openTout = aTrait(v.traits, 'open', 'ouvert');
    const openPassagers = aTrait(v.traits, 'open-passengers', 'passagers-ouverts'); // MRG p. 84 : variante
    // 8-9 aéronef : CHAQUE occupant teste, aucun dé de choix n'est consommé (p. 72).
    const chaqueOccupant = effet === 'equipage' && entreeEff.chaqueOccupant === true && occupantsL.length > 0;
    // p. 72-73 : sinon, un individu choisi au hasard parmi l'équipage/les passagers.
    const choisirVictime = () => {
      if (occupantsL.length === 0) return null;
      const n = occupantsL.length;
      const jet = lancerDes(des, `1d${n}`, { motif: 'choix-occupant', nbOccupants: n });
      return occupantsL[(jet - 1) % n];
    };
    const victime = chaqueOccupant ? null : choisirVictime();
    // p. 227 : la victime peut ajouter l'armure du véhicule ; p. 226 (Open) elle ne le peut pas ;
    // p. 84 (Open Passengers) : idem pour un passager.
    const ignoreArmureVehicule = openTout || (openPassagers && victime != null && (v.passagersIds ?? []).includes(victime.id));
    if (chaqueOccupant) {
      // MRG p. 72 (Flyer 8-9) : CHAQUE occupant teste Endurance (+0) ou subit 1d10 à une localisation aléatoire.
      const liste = occupantsL.map(o => {
        const test = prevoirTest({
          seuil: seuilDe(o, 'Endurance (Résistance)', 'E'), // p. 72 : Fortitude (Endurance), repli E (p. 92)
          jet: d100(des, { motif: 'occupant-endurance', occupant: o?.id ?? null }),
          difficulte: 'intermediaire', kind: 'test'
        });
        let degats = null;
        if (!test.reussi) degats = appliquerQuirksDegatsOccupants(lancerDes(des, '1d10', { motif: 'occupant-touche', occupant: o?.id ?? null }));
        return { id: o?.id ?? null, test, degats };
      });
      detail = { equipageTouche: true, chaqueOccupant: true, occupants: liste, ignoreArmureVehicule: openTout };
    } else if (effet === 'equipageSonne') {
      // MRG p. 73 (Walker 8-9, Crew Stunned) : Endurance (+0) ou sonné (mineur) 3 rounds.
      let testSonne = null;
      let sonne = false;
      if (victime) {
        testSonne = prevoirTest({
          seuil: seuilDe(victime, 'Endurance (Résistance)', 'E'), // p. 73 : Fortitude (Endurance), repli E (p. 92)
          jet: d100(des, { motif: 'equipage-sonne', occupant: victime?.id ?? null }),
          difficulte: 'intermediaire', kind: 'test'
        });
        sonne = !testSonne.reussi;
      }
      detail = {
        equipageSonne: true, victime: victime?.id ?? null, test: testSonne, sonne,
        etat: sonne ? 'sonne' : null, niveau: sonne ? 'mineur' : null, dureeRounds: sonne ? 3 : 0
      };
    } else {
      const degatsEquipage = arme ? null : appliquerQuirksDegatsOccupants(lancerDes(des, '1d10', { motif: 'equipage-touche' })); // p. 227 : hors attaque, 1d10
      detail = { equipageTouche: true, chaqueOccupant: entreeEff.chaqueOccupant === true, victime: victime?.id ?? null, degatsEquipage, ignoreArmureVehicule };
    }
  } else if (effet === 'cargaison') {
    detail = { cargaisonTouchee: true };
  } else if (effet === 'arme') {
    // p. 72-73 : une arme choisie au hasard est touchée ; `armeCible` permet au MJ de désigner l'arme.
    let idArme;
    if (armeCible && armesDisponibles.some(a => idArmeDe(a) === armeCible)) {
      idArme = armeCible;
    } else if (armesDisponibles.length === 1) {
      idArme = idArmeDe(armesDisponibles[0]);
    } else {
      const n = armesDisponibles.length;
      const jet = lancerDes(des, `1d${n}`, { motif: 'choix-arme', nbArmes: n }); // arme au hasard
      idArme = idArmeDe(armesDisponibles[(jet - 1) % n]);
    }
    if (v.armesEndommagees.includes(idArme)) {
      nv.armesEndommagees = nv.armesEndommagees.filter(x => x !== idArme);
      nv.armesDetruites = [...nv.armesDetruites, idArme]; // 2e résultat sur la même arme : détruite
      detail = { arme: idArme, etat: 'detruite' };
    } else {
      nv.armesEndommagees = [...nv.armesEndommagees, idArme]; // 1re fois : endommagée, inutilisable jusqu'à réparation
      detail = { arme: idArme, etat: 'endommagee' };
    }
  } else if (effet === 'armureBrisee') {
    const reduit = lancerDes(des, '1d5', { motif: 'armure-brisee', face }); // p. 72-73 : -1d5 sur la face touchée
    if (face === 'avant') nv.armureAvant = Math.max(0, nv.armureAvant - reduit);
    else nv.armureCote = Math.max(0, nv.armureCote - reduit);
    detail = { face, reduit, armureAvant: nv.armureAvant, armureCote: nv.armureCote };
    if (entree.dangerMineurSiVideOuToxique) detail.dangerMineurSiVideOuToxique = true; // p. 72 : danger mineur en vide/toxique
  } else if (effet === 'mobilite') {
    const i = VITESSES_VEHICULE.indexOf(nv.vitesse);
    nv.vitesse = i > 0 ? VITESSES_VEHICULE[Math.max(0, i - 1)] : 'immobilise'; // sous « lente » : immobilisé (p. 227)
    if (nv.type === 'aeronef' || nv.type === 'antigrav') nv.tombe = true; // p. 227 : un aéronef touché tombe
    if (entree.malusPiloteControle) nv.malusControle = entree.malusPiloteControle; // MRG p. 72 : -10 aux contrôles/évasives
    if (entree.sousLenteHorsDeControle && nv.vitesse === 'immobilise') nv.horsDeControle = true; // MRG p. 72 : sous lente, hors de contrôle
    if (entree.chuteSiImmobilise && nv.vitesse === 'immobilise') {
      // MRG p. 73 (Legs Hit) : sous « lente », le conducteur doit réussir un test de Pilotage
      // approprié (Intermédiaire par défaut) ou le marcheur chute et reste à terre.
      const testChute = prevoirTest({
        seuil: seuilDe(pilote, 'Pilotage', 'Ag') + (Number(nv.malusControle) || 0),
        jet: d100(des, { motif: 'chute-marcheur', competence: 'Pilotage', difficulte: 'intermediaire' }),
        // p. 226 : Manœuvrable +1 DR à tous les tests de Pilotage.
        difficulte: 'intermediaire', bonusDR: aTrait(v.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0, kind: 'test'
      });
      if (!testChute.reussi) nv.renverse = true;
      detail = { vitesse: nv.vitesse, tombe: nv.tombe === true, testChute, renverse: nv.renverse === true };
    } else {
      detail = { vitesse: nv.vitesse, tombe: nv.tombe === true };
    }
  } else if (effet === 'detruit') {
    nv.detruit = true;
    const degatsOccupants = appliquerQuirksDegatsOccupants(lancerDes(des, '1d10', { motif: 'vehicule-detruit' }) + 10); // p. 227 : 1d10+10 et enflammé
    detail = {
      degatsOccupants, etat: 'enflamme',
      zoneEntiere: aTrait(v.traits, 'volatile-cargo', 'cargaison-volatile') // MRG p. 80 : l'explosion frappe toute la Zone
    };
  }

  return {
    vehicule: nv, jetCritique, total, entree, controle,
    horsDeControle: nv.horsDeControle, effet, detail, selfishPreservation,
    page: entree.page
  };
}

/**
 * Manœuvre évasive (p. 227) : le conducteur fait un test de Pilotage dont la difficulté dépend de
 * la vitesse actuelle (`DIFFICULTE_MANOEUVRE_EVASIVE`, p. 227). Trait Manœuvrable : +1 DR à tous
 * les tests de Pilotage (p. 226). Sur un succès, le DR obtenu est soustrait aux attaques à
 * distance contre le véhicule jusqu'au prochain tour du conducteur (p. 226-227).
 */
export function manoeuvreEvasive({ vehicule, pilote } = {}, des) {
  const v = normaliserVehicule(vehicule);
  const quirks = quirksDe(vehicule); // champ facultatif lu sur l'entrée brute
  let difficulte = DIFFICULTE_MANOEUVRE_EVASIVE[v.vitesse] ?? 'intermediaire';
  // MRG p. 120 : Quicksilver Machine rend la manœuvre évasive plus facile d'un cran ; Wrathful plus dure d'un cran.
  if (quirks.includes('quicksilver-machine')) difficulte = decalerDifficulte(difficulte, -1);
  if (quirks.includes('wrathful')) difficulte = decalerDifficulte(difficulte, +1);
  // MRG p. 72 (Engine/Wing Hit) : le pilote subit -10 (`malusControle`) aux manœuvres évasives.
  const seuil = seuilDe(pilote, 'Pilotage', 'Ag') + (Number(vehicule?.malusControle) || 0);
  // p. 226 : Manœuvrable +1 DR ; MRG p. 120 : quirk Daring +1 DR aux actions de véhicule.
  const bonusDR = (aTrait(v.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0) + (quirks.includes('daring') ? 1 : 0);
  const test = prevoirTest({
    seuil, jet: d100(des, { motif: 'manoeuvre-evasive', competence: 'Pilotage', difficulte }),
    difficulte, bonusDR, kind: 'test'
  });
  return {
    vehicule: v,
    test, reussi: test.reussi,
    bonusDR: test.reussi ? Math.max(0, test.dr) : 0, // p. 227 : DR soustrait aux tirs jusqu'au prochain tour
    page: 227
  };
}

/**
 * Éperonnage (p. 227) : test de Pilotage Intermédiaire (+0) du conducteur, opposé à Réflexes
 * (Esquive) de la cible à pied, ou à Pilotage (`piloteCible`, repli sur la cible) si la cible est
 * un véhicule. Le bélier doit pouvoir entrer dans la Zone de la cible.
 * - Traité comme une attaque de mêlée (p. 227, 211) : sur un succès, les dégâts ajoutent la
 *   différence de DR du test opposé (`oppose.drNet`).
 * - Les dégâts dépendent de la taille du véhicule bélier (`DEGATS_EPERONNAGE`, p. 227) : 1 fixe
 *   pour minuscule/petite, base + DR sinon ; « Spread » si grande ou plus.
 * - Véhicule contre véhicule : les deux subissent les dégâts (p. 227). La cible est touchée sur
 *   la face choisie (`faceCible` : 'avant' ou 'cote') ; les dégâts subis par le bélier sont
 *   toujours résolus contre son armure frontale.
 * - Trait Manœuvrable : +1 DR à tous les tests de Pilotage (p. 226), des deux côtés.
 */
export function eperonner({ vehicule, pilote, cible, defenseMode = 'esquive', faceCible = 'avant', piloteCible = null } = {}, des) {
  if (faceCible !== 'avant' && faceCible !== 'cote') throw new RangeError(`Face de la cible inconnue : ${faceCible}`);
  const v = normaliserVehicule(vehicule);
  const quirks = quirksDe(vehicule); // champ facultatif lu sur l'entrée brute
  const seuilAttaque = seuilDe(pilote, 'Pilotage', 'Ag');
  // p. 226 : Manœuvrable +1 DR à tous les tests de Pilotage ; MRG p. 120 : quirk Daring +1 DR aux actions de véhicule.
  const bonusDRAttaque = (aTrait(v.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0) + (quirks.includes('daring') ? 1 : 0);
  const testAttaque = prevoirTest({
    seuil: seuilAttaque, jet: d100(des, { motif: 'eperonner', competence: 'Pilotage' }),
    difficulte: 'intermediaire', bonusDR: bonusDRAttaque, kind: 'melee'
  });
  const cibleEstVehicule = estVehicule(cible);
  let modeDefense = defenseMode;
  let testDefense;
  if (cibleEstVehicule || defenseMode === 'pilotage') {
    modeDefense = 'pilotage'; // p. 227 : opposé par le Pilotage de la cible véhicule
    const bonusDRDefense = aTrait(cible?.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0; // p. 226
    testDefense = prevoirTest({
      seuil: seuilDe(piloteCible ?? cible, 'Pilotage', 'Ag'), jet: d100(des, { motif: 'eperonner-defense', competence: 'Pilotage' }),
      difficulte: 'intermediaire', bonusDR: bonusDRDefense, kind: 'melee'
    });
  } else {
    modeDefense = 'esquive'; // p. 227 : à pied, la cible n'oppose que Réflexes (Esquive)
    testDefense = prevoirTest({
      seuil: seuilDe(cible, 'Réflexes (Esquive)', 'Ag'), jet: d100(des, { motif: 'eperonner-defense', competence: 'Réflexes (Esquive)' }),
      difficulte: 'intermediaire', kind: 'melee'
    });
  }
  const oppose = resoudreTestOppose(testAttaque, testDefense);
  const reussi = oppose.gagnant === 'init';
  if (!reussi) {
    return {
      vehicule: v, reussi: false, touche: false, oppose, modeDefense, faceCible,
      testAttaque, testDefense, degats: null, cibleEstVehicule, page: 227
    };
  }
  // MRG p. 120 (Meteoric Impact) : la taille du bélier compte un cran au-dessus pour les dégâts.
  let tailleEff = v.taille;
  if (quirks.includes('meteoric-impact')) {
    const i = TAILLES.indexOf(v.taille);
    if (i !== -1) tailleEff = TAILLES[Math.min(TAILLES.length - 1, i + 1)];
  }
  const table = DEGATS_EPERONNAGE[tailleEff] ?? DEGATS_EPERONNAGE.moyenne;
  // p. 227 + 211 : attaque de mêlée, les dégâts ajoutent la différence de DR du test opposé.
  const dr = Math.max(0, oppose.drNet);
  const total = table.fixe !== undefined ? table.fixe : table.base + dr; // p. 227 : base + DR pour moyenne et plus
  const spread = TAILLES.indexOf(tailleEff) >= TAILLES.indexOf('grande'); // p. 227 : Spread si grande ou plus
  let degatsCible = total;
  let degatsAttaquant = null;
  if (cibleEstVehicule) {
    const c = normaliserVehicule(cible);
    const armureCible = faceCible === 'cote' ? c.armureCote : c.armureAvant; // p. 227 : la cible peut être touchée de côté
    degatsCible = Math.max(0, total - armureCible);
    degatsAttaquant = Math.max(0, total - v.armureAvant); // p. 227 : dégâts du bélier toujours contre son armure frontale
  }
  return {
    vehicule: v, reussi: true, touche: true, oppose, modeDefense, faceCible,
    testAttaque, testDefense,
    degats: { tailleBelier: v.taille, table, drNet: oppose.drNet, dr, total, spread },
    cibleEstVehicule, degatsCible, degatsAttaquant, page: 227
  };
}

/**
 * Réparation risquée en combat (PL p. 103) : test de Tech (Ingénierie) Très ardu (-30) par un
 * personnage à bord (hors conducteur). Sur un succès, le véhicule gagne deux réparations au choix
 * parmi : retirer un « cabossé » (-1 bossele), réparer une arme endommagée, +1 armure frontale ou
 * latérale (sans dépasser l'armure d'origine), +1 cran de vitesse (jusqu'à `vitesseMax`,
 * la vitesse d'origine, PL p. 103). Sur un échec, le réparateur subit une blessure ignorant
 * l'armure (PL p. 103).
 */
export function reparerVehiculeEnCombat({ vehicule, technicien, choix = [], vitesseMax = 'veloce' } = {}, des) {
  const v = normaliserVehicule(vehicule);
  const seuil = seuilDe(technicien, 'Tech (Ingénierie)', 'Int');
  const test = prevoirTest({
    seuil, jet: d100(des, { motif: 'reparation-combat', competence: 'Tech (Ingénierie)' }),
    difficulte: 'tres-ardu', kind: 'test' // PL p. 103 : Very Hard (-30)
  });
  const nv = clone(v);
  nv.armesEndommagees = [...v.armesEndommagees];
  nv.armesDetruites = [...v.armesDetruites];
  const appliquees = [];
  if (test.reussi) {
    // MRG p. 78-80 : le trait Armoured Tracks est réarmé une fois le véhicule réparé
    // (champ facultatif : absent = réarmé ; on le remet explicitement à faux s'il était consommé).
    if (vehicule?.chenillesBlindeesUtilisees === true) nv.chenillesBlindeesUtilisees = false;
    for (const c of (choix ?? []).slice(0, 2)) { // PL p. 103 : deux bénéfices au choix
      if (c === 'bossele' && nv.bossele > 0) {
        nv.bossele -= 1;
        appliquees.push('bossele');
      } else if (c === 'arme' && nv.armesEndommagees.length > 0) {
        const id = nv.armesEndommagees[0];
        nv.armesEndommagees = nv.armesEndommagees.filter(x => x !== id);
        appliquees.push('arme');
      } else if (c === 'armure-avant') {
        if (nv.armureAvant < nv.armureAvantMax) { // PL p. 103 : on répare sans dépasser l'armure d'origine
          nv.armureAvant += 1;
          appliquees.push('armure-avant');
        }
      } else if (c === 'armure-cote') {
        if (nv.armureCote < nv.armureCoteMax) { // PL p. 103 : idem côté
          nv.armureCote += 1;
          appliquees.push('armure-cote');
        }
      } else if (c === 'vitesse') {
        const i = VITESSES_VEHICULE.indexOf(nv.vitesse);
        const j = VITESSES_VEHICULE.indexOf(vitesseMax);
        if (i >= 0 && i < j) {
          nv.vitesse = VITESSES_VEHICULE[i + 1];
          appliquees.push('vitesse');
        }
      }
    }
  }
  return {
    vehicule: nv, test, reussi: test.reussi,
    reparationsAppliquees: appliquees,
    blessureReparateur: test.reussi ? 0 : 1, // PL p. 103 : échec, le réparateur subit une blessure ignorant l'armure
    page: 103
  };
}

// ---------------------------------------------------------------------------
// Tech-thralls (PL p. 112-114)
// ---------------------------------------------------------------------------

/**
 * Entretien d'un Tech-thrall, déduit du grade de solde du maître (PL p. 113) :
 * 10 % pour un rôle Troupe, 20 % pour un rôle Élite. Si l'entretien n'est pas payé, le
 * Tech-thrall ne peut pas être utilisé en mission tant que le maître ne s'en acquitte
 * (PL p. 113) : `soldeRestant` est le grade de solde après déduction.
 */
export function entretienTechThrall(role, soldePatron) {
  const solde = Number(soldePatron) || 0;
  const taux = role === 'troupe' ? 0.10 : role === 'elite' ? 0.20 : 0; // PL p. 113
  const montant = solde * taux;
  return { role: role ?? null, taux, montant, soldeRestant: solde - montant, page: 113 };
}

/**
 * Changer un instinct d'un Tech-thrall (PL p. 113) : test de Tech (Automates) Ardu (-20) par le
 * Tech-Adept. Succès : le nouvel instinct est choisi librement (doit appartenir à la table du
 * `type` : 'combat' ou 'preservation'). Échec : l'instinct ne change pas. Échec critique : le MJ
 * choisit un instinct à la place, à l'insu du joueur (signalé par `echecCritique`).
 * Aucune entrée mutée : renvoie le nouveau Tech-thrall.
 */
export function changerInstinctTechThrall({ technicien, techThrall, type, nouvelInstinct } = {}, des) {
  const table = type === 'combat' ? INSTINCTS_COMBAT : type === 'preservation' ? INSTINCTS_PRESERVATION : null;
  if (!table) throw new RangeError(`Type d'instinct inconnu : ${type} (attendu : 'combat' ou 'preservation')`);
  if (!table.some(i => i.id === nouvelInstinct)) {
    throw new RangeError(`Instinct inconnu pour le type ${type} : ${nouvelInstinct}`);
  }
  const seuil = seuilDe(technicien, 'Tech (Automates)', 'Int');
  const test = prevoirTest({
    seuil, jet: d100(des, { motif: 'changer-instinct', competence: 'Tech (Automates)' }),
    difficulte: 'ardu', kind: 'test' // PL p. 113 : Hard (-20)
  });
  // PL p. 113 : échec critique, le MJ choisit à la place. p. 188 : 99-00 est toujours une
  // maladresse automatique (96-98 est au pire un échec marginal -0, quel que soit le seuil).
  const echecCritique = test.maladresseAuto === true;
  const nouveau = clone(techThrall ?? {});
  if (test.reussi) {
    nouveau.instincts = { ...(nouveau.instincts ?? {}), [type]: nouvelInstinct };
  }
  return { reussi: test.reussi, echecCritique, test, techThrall: nouveau, page: 113 };
}

// ---------------------------------------------------------------------------
// Traits de vehicule supplementaires (Macharian Requisition Guide, p. 74-85)
// ---------------------------------------------------------------------------

export const TRAITS_VEHICULE_MRG = Object.freeze({
  frail: Object.freeze({
    id: 'frail',
    nom: 'Fragile',
    nomEn: 'Frail',
    resume: 'Lance 2d10 pour un crit de vehicule et garde le pire resultat (p. 84).',
    page: 84,
  }),
  'armoured-tracks': Object.freeze({
    id: 'armoured-tracks',
    nom: 'Chenilles blindees',
    nomEn: 'Armoured Tracks',
    resume: 'Ignore le premier Engine/Wheels Hit subi ; reinitialise apres reparation (p. 78-80).',
    page: 80,
  }),
  'volatile-cargo': Object.freeze({
    id: 'volatile-cargo',
    nom: 'Cargaison volatile',
    nomEn: 'Volatile Cargo',
    resume: 'Si le vehicule est detruit, toute la Zone subit les degats (p. 80).',
    page: 80,
  }),
  sluggish: Object.freeze({
    id: 'sluggish',
    nom: 'Lent',
    nomEn: 'Sluggish',
    resume: 'Demarre en lente ; +1 cran de vitesse par tour si deplace, sans depasser rapide (p. 84).',
    page: 84,
  }),
  'sturdy-tracks': Object.freeze({
    id: 'sturdy-tracks',
    nom: 'Chenilles robustes',
    nomEn: 'Sturdy Tracks',
    resume: 'Ignore les terrains difficiles (p. 78-80).',
    page: 80,
  }),
  'sturdy-wheels': Object.freeze({
    id: 'sturdy-wheels',
    nom: 'Roues robustes',
    nomEn: 'Sturdy Wheels',
    resume: 'Ignore les terrains difficiles (p. 85).',
    page: 85,
  }),
  'high-ground': Object.freeze({
    id: 'high-ground',
    nom: 'Sur les hauteurs',
    nomEn: 'High Ground',
    resume: 'Avantage aux tests du pilote contre une cible en contrebas (p. 75, 81-82).',
    page: 82,
  }),
  'cargo-hauler': Object.freeze({
    id: 'cargo-hauler',
    nom: 'Transporteur de cargaison',
    nomEn: 'Cargo Hauler',
    resume: 'Peut transporter un vehicule de taille inferieure ou egale a grande, ou un conteneur (p. 74).',
    page: 74,
  }),
  'mount-options': Object.freeze({
    id: 'mount-options',
    nom: 'Options de montage',
    nomEn: 'Mount Options',
    resume: "L'encombrement maximal d'une arme montee vaut la valeur du trait (2 ou 3 selon le vehicule) (p. 75, 82, 85).",
    page: 85,
  }),
  'auspex-suite': Object.freeze({
    id: 'auspex-suite',
    nom: "Suite d'auspex",
    nomEn: 'Auspex Suite',
    resume: 'Auspex extreme, multicompasse et vox caster integres (p. 85).',
    page: 85,
  }),
});

// Variante du trait open-passengers (p. 84) : vehicule a passagers ouverts.
export const VARIANTES_TRAITS_VEHICULE = Object.freeze({
  'open-passengers': Object.freeze({
    id: 'open-passengers',
    nom: 'Passagers a decouvert',
    nomEn: 'Open Passengers',
    resume: "Les passagers sont a decouvert : jets de protection et jets d'ejection simplifiees (p. 84).",
    page: 84,
  }),
});

// Tous les traits supplementaires connus, y compris les variantes.
export function tousLesTraitsVehicule() {
  return { ...TRAITS_VEHICULE_MRG, ...VARIANTES_TRAITS_VEHICULE };
}

// ---------------------------------------------------------------------------
// Effets des traits de vehicule MRG (p. 74-85)
// ---------------------------------------------------------------------------

/**
 * Trait High Ground (p. 75, 81-82) : le pilote obtient un Avantage à ses tests contre une
 * cible en contrebas (`cible.enContrebas === true`). Renvoie la liste d'avantages a appliquer.
 */
export function avantagesHighGround(vehicule, cible = null) {
  if (!aTrait(vehicule?.traits, 'high-ground') || cible?.enContrebas !== true) return [];
  return ['avantage'];
}

/** Traits Sturdy Tracks / Sturdy Wheels (p. 78-80, 85) : le vehicule ignore les terrains difficiles. */
export function terrainsDifficilesIgnores(vehicule) {
  return aTrait(vehicule?.traits, 'sturdy-tracks', 'sturdy-wheels');
}

/**
 * Trait Sluggish (p. 84) : le vehicule demarre en lente et gagne +1 cran de vitesse par tour
 * s'il se deplace, sans depasser rapide. Renvoie la vitesse apres progression (identique si
 * le trait est absent ou la vitesse deja rapide).
 */
export function progressionSluggish(vehicule, vitesseActuelle = 'lente') {
  if (!aTrait(vehicule?.traits, 'sluggish')) return vitesseActuelle;
  const i = VITESSES_VEHICULE.indexOf(vitesseActuelle);
  // « immobilise » (sous « lente », p. 227) ne progresse pas : le trait part de « lente » (p. 84).
  if (i <= 0 || i >= VITESSES_VEHICULE.indexOf('rapide')) return vitesseActuelle;
  return VITESSES_VEHICULE[i + 1];
}

/**
 * Trait Cargo Hauler (p. 74) : peut transporter un vehicule de taille inferieure ou egale a
 * grande, ou un conteneur (`cargaison.type === 'conteneur'`).
 */
export function peutTransporterCargaison(vehicule, cargaison = null) {
  if (!aTrait(vehicule?.traits, 'cargo-hauler')) return false;
  if (!cargaison) return false;
  if (cargaison.type === 'conteneur') return true;
  const i = TAILLES.indexOf(cargaison.taille ?? '');
  return i !== -1 && i <= TAILLES.indexOf('grande');
}

/**
 * Trait Mount Options (p. 75, 82, 85) : encombrement maximal d'une arme montee sur le vehicule
 * (valeur du trait : 2, 3 ou 3). Renvoie null si le vehicule n'a pas le trait.
 */
export function encArmeMonteeMax(vehicule) {
  return valeurTrait(vehicule?.traits, 'mount-options');
}

/** Une arme montee est possible si le vehicule a Mount Options et `arme.encombrement` <= max. */
export function peutMonterArmeMontee(vehicule, arme = null) {
  const max = encArmeMonteeMax(vehicule);
  if (max === null || !arme) return false;
  return (Number(arme.encombrement) || 0) <= max;
}

/** Equipement fourni par la Suite d'auspex (p. 85) : auspex extreme, multicompasse, vox caster. */
export const EQUIPEMENT_AUSPEX_SUITE = Object.freeze(['auspex-extreme', 'multicompasse', 'vox-caster']);

/** Renvoie l'equipement de la Suite d'auspex si le vehicule a le trait, sinon une liste vide. */
export function equipementAuspexSuite(vehicule) {
  return aTrait(vehicule?.traits, 'auspex-suite') ? [...EQUIPEMENT_AUSPEX_SUITE] : [];
}

/**
 * Test d'éjection quand le véhicule est hors de contrôle (Core p. 226, variante Open Passengers
 * MRG p. 84) : test Intermédiaire (+0) de Réflexes du passager (p. 226, 84) ; sur un échec, il est
 * projeté. Le livre n'imprime aucun dégât à l'éjection : `degatsEjection` n'est pris en compte que
 * s'il est fourni explicitement (ex. crash, 1d10 p. 226).
 */
export function testEjectionHorsDeControle({ occupant, degatsEjection = null, difficulte = 'intermediaire' } = {}, des) {
  const test = prevoirTest({
    seuil: seuilDe(occupant, 'Réflexes', 'Ag'), // p. 226/84 : Réflexes (repli Ag, p. 92)
    jet: d100(des, { motif: 'ejection-hors-de-controle', competence: 'Réflexes', difficulte }),
    difficulte, kind: 'test'
  });
  const ejecte = !test.reussi;
  let degats = null;
  if (ejecte && degatsEjection) {
    degats = { expression: degatsEjection, valeur: lancerDes(des, degatsEjection, { motif: 'ejection-hors-de-controle-degats' }) };
  }
  return { occupant, test, reussi: test.reussi, ejecte, degats, page: 84 };
}

// ---------------------------------------------------------------------------
// Actions de vehicule MRG (p. 69-71)
// ---------------------------------------------------------------------------

export const ACTIONS_VEHICULE_MRG = Object.freeze([
  Object.freeze({ id: 'abattre-aeronef', nom: 'Abattre un aeronef', nomEn: 'Bring It Down', competence: 'Tir', oppose: null, resume: 'Attaque à distance sur un véhicule volant : sur un succès, la cible descend d’1 Zone vers le sol au lieu de subir un crit ; si elle touche le sol, elle subit un crit (p. 69).', noteCoquille: 'p. 69 : le livre écrit « si le véhicule touche le sol après avoir raté ce test » (formulation reprise de l’atterrissage d’urgence) ; appliqué : attaque à distance, descente d’1 Zone, crit uniquement au contact du sol.', page: 69 }),
  Object.freeze({ id: 'ecraser-vehicule', nom: 'Ecraser', nomEn: 'Crush', competence: 'Pilotage', oppose: 'Pilotage ou Esquive (+0)', resume: 'Chenilles/marcheur, taille >= cible : Pilotage Difficile (-10) ; piéton touché = blessure critique directe, véhicule = +2 au crit par point au-delà de l’armure (p. 69-70).', page: 70 }),
  Object.freeze({ id: 'atterrissage-urgence', nom: 'Atterrissage d\'urgence', nomEn: 'Emergency Landing', competence: 'Pilotage', oppose: null, resume: 'Réaction, aéronef : Pilotage (+0) ; succès = atterrissage lourd sans dégâts ; échec = descente d’1 Zone + table Flyer, et 1d5 dégâts par passager si le sol est touché (p. 69).', page: 69 }),
  Object.freeze({ id: 'se-rapprocher', nom: 'Se rapprocher', nomEn: 'Get in Close', competence: 'Pilotage', oppose: null, resume: 'Pilotage (+0) simple contre un véhicule de la même Zone : succès = portée immédiate (p. 70).', page: 70 }),
  Object.freeze({ id: 'sauter-sur-vehicule', nom: 'Sauter sur un vehicule', nomEn: 'Make the Jump', competence: 'Athlétisme', oppose: 'Athlétisme/Réflexes si la cible est pleine', resume: 'Après Se rapprocher : Athlétisme -10 passager / -20 conducteur (le véhicule part hors de contrôle) ; cible pleine = test opposé, sinon 1 round accroché ; chute = |DR| (p. 70).', page: 70 }),
  Object.freeze({ id: 'prendre-le-volant', nom: 'Prendre le volant', nomEn: 'Take the Wheel', competence: 'Pilotage', oppose: 'Pilotage si le volant est tenu', resume: 'Passager : Pilotage (+0), ou opposé si le conducteur résiste ; échec sans opposant = hors de contrôle (p. 71).', page: 71 }),
  Object.freeze({ id: 'faufiler-vehicule', nom: 'Se faufiler', nomEn: 'Thread the Needle', competence: 'Pilotage', oppose: null, resume: 'Pilotage Difficile (-10) : rejoindre la Zone d’une cible ou rompre un « Se rapprocher » (p. 71).', page: 71 }),
  Object.freeze({ id: 'utiliser-arme-vehicule', nom: 'Utiliser une arme de vehicule', nomEn: 'Use Vehicle Weapon', competence: 'selon arme', oppose: null, resume: 'Test avec une arme montée de série : tag de rôle équipage/passager et arme intacte requis (p. 71).', page: 71 }),
]);

/** MRG p. 120 : quirk Daring, +1 DR aux actions de vehicule. */
function bonusDRActionVehicule(v) {
  return quirksDe(v).includes('daring') ? 1 : 0;
}

/** p. 226 : Manœuvrable +1 DR à tous les tests de Pilotage ; MRG p. 120 : Daring +1 DR aux actions de véhicule. */
function bonusDRPilotage(v) {
  return (aTrait(v?.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0) + bonusDRActionVehicule(v);
}

/** Seuil de Pilotage du pilote, moins le malus de controle (MRG p. 72, Engine/Wing Hit). */
function seuilPilotageAvecMalus(v, pilote) {
  return seuilDe(pilote, 'Pilotage', 'Ag') + (Number(v?.malusControle) || 0);
}

/**
 * Abattre un aeronef (Bring It Down, p. 69) : ATTAQUE À DISTANCE (Tir) contre un véhicule volant.
 * Sur un succès, au lieu de rouler sur la table Flyer, la cible descend d'1 Zone vers le sol ;
 * elle ne subit un crit que si elle touche le sol en descendant. `auSol` = la cible n'est plus
 * qu'à 1 Zone du sol (sa descente lui fait toucher le sol, p. 69).
 * Note : la coquille de la p. 69 est documentee dans ACTIONS_VEHICULE_MRG.
 */
export function abattreAeronef({ vehiculeCible, attaquant, piloteCible = null, occupants = [], auSol = false, portee = null, difficulte = 'intermediaire' } = {}, des) {
  const v = normaliserVehicule(vehiculeCible);
  if (v.type !== 'aeronef' && v.type !== 'antigrav') {
    throw new RangeError(`Cible non volante : type « ${v.type} » (aéronef/antigrav requis, p. 69)`);
  }
  const test = prevoirTest({
    seuil: seuilDe(attaquant, 'Tir', 'CT'), // p. 92 : Tir (Ranged) -> CT
    jet: d100(des, { motif: 'abattre-aeronef', competence: 'Tir', portee }),
    difficulte, bonusDR: 0, kind: 'tir'
  });
  if (!test.reussi) {
    return { vehiculeCible: v, reussi: false, test, descendUneZone: false, toucheLeSol: false, critique: null, page: 69 };
  }
  // Succès : la cible descend d'1 Zone au lieu de subir un crit (p. 69).
  const toucheLeSol = auSol === true;
  let critique = null;
  let cibleApres = { ...v, descendUneZone: true };
  if (toucheLeSol) {
    // p. 69 : si le véhicule touche le sol, il subit un crit (table du type, p. 72).
    // Véhicule BRUT transmis (quirks p. 120, malusControle p. 72) : la copie normalisée les perdrait.
    critique = roulerCritiqueVehicule({ vehicule: vehiculeCible, pilote: piloteCible, occupants }, des);
    cibleApres = { ...critique.vehicule, descendUneZone: true };
  }
  return { vehiculeCible: cibleApres, reussi: true, test, descendUneZone: true, toucheLeSol, critique, page: 69 };
}

/**
 * Ecraser (Crush, p. 69-70) : Pilotage Difficile (-10) du conducteur, opposé à +0 par le Pilotage
 * de la cible véhicule ou les Réflexes (Esquive) de la cible à pied (la difficulté -10 est celle de
 * l'action, p. 190 : le MJ fixe la difficulté de chaque participant, +0 par défaut).
 * - Restriction p. 69 : véhicule à chenilles ou marcheur, et taille au moins égale à celle de la cible.
 * - Traité comme une attaque de mêlée (dégâts selon la taille du véhicule, comme l'éperonnage p. 227) ;
 *   « Spread » si le véhicule est de taille grande ou plus (p. 69).
 * - Cible à pied touchée : blessure critique DIRECTE (1d10 seul pour la table + localisation,
 *   p. 69) à la place de tout dégât normal.
 * - Cible véhicule touchée : chaque point de dégâts au-delà de l'armure de la cible ajoute +2 au
 *   jet de sa table de crit (p. 69) ; le véhicule écraseur ne subit aucun dégât (contrairement à
 *   l'éperonnage, p. 227).
 */
export function ecraserVehicule({ vehicule, pilote, cible, piloteCible = null, faceCible = 'avant', occupantsCible = [] } = {}, des) {
  const v = normaliserVehicule(vehicule);
  if (v.type !== 'chenilles' && v.type !== 'marcheur') {
    throw new RangeError(`Crush réservé aux véhicules à chenilles ou marcheur : type « ${v.type} » (p. 69)`);
  }
  const tailleCible = estVehicule(cible) ? (cible.taille ?? 'moyenne') : (cible?.taille ?? 'moyenne');
  if (TAILLES.indexOf(v.taille) < TAILLES.indexOf(tailleCible)) {
    throw new RangeError(`Taille insuffisante : ${v.taille} < ${tailleCible} (p. 69 : taille au moins égale à la cible)`);
  }
  const testAttaque = prevoirTest({
    seuil: seuilPilotageAvecMalus(vehicule, pilote),
    jet: d100(des, { motif: 'ecraser-vehicule', competence: 'Pilotage', difficulte: 'difficile' }),
    difficulte: 'difficile', bonusDR: bonusDRPilotage(vehicule), kind: 'melee'
  });
  const cibleEstVehicule = estVehicule(cible);
  const testDefense = prevoirTest({
    // p. 69 : opposé par le Pilotage (véhicule) ou les Réflexes (Esquive) de la cible, à +0.
    seuil: cibleEstVehicule ? seuilPilotageAvecMalus(cible, piloteCible ?? cible) : seuilDe(cible, 'Réflexes (Esquive)', 'Ag'),
    jet: d100(des, { motif: 'ecraser-vehicule-defense', competence: cibleEstVehicule ? 'Pilotage' : 'Réflexes (Esquive)', difficulte: 'intermediaire' }),
    difficulte: 'intermediaire', bonusDR: cibleEstVehicule ? bonusDRPilotage(cible) : 0, kind: 'melee'
  });
  const oppose = resoudreTestOppose(testAttaque, testDefense);
  const reussi = oppose.gagnant === 'init';
  if (!reussi) {
    return { vehicule: v, reussi: false, touche: false, oppose, testAttaque, testDefense, degats: null, page: 70 };
  }
  // Attaque de mêlée : dégâts selon la taille du véhicule écraseur (table p. 227) + DR.
  const table = DEGATS_EPERONNAGE[v.taille] ?? DEGATS_EPERONNAGE.moyenne;
  const dr = Math.max(0, oppose.drNet);
  const total = table.fixe !== undefined ? table.fixe : table.base + dr;
  const spread = TAILLES.indexOf(v.taille) >= TAILLES.indexOf('grande'); // p. 69 : Spread si grande ou plus
  const degats = { taille: v.taille, table, drNet: oppose.drNet, dr, total, spread };
  if (!cibleEstVehicule) {
    // p. 69 : cible à pied touchée = blessure critique directe, 1d10 seul + localisation (p. 211),
    // sans aucun dégât normal.
    const jetBlessure = lancerDes(des, '1d10', { motif: 'ecraser-blessure-critique' });
    const blessureCritique = { jet: jetBlessure, localisation: localisationDuJet(testAttaque.jet) };
    return {
      vehicule: v, reussi: true, touche: true, oppose, testAttaque, testDefense,
      degats, cibleEstVehicule, degatsCible: null, degatsAttaquant: null, blessureCritique, page: 70
    };
  }
  // Cible véhicule : dégâts au-delà de son armure, chaque point ajoute +2 au jet de crit (p. 69).
  const c = normaliserVehicule(cible);
  const armureCible = faceCible === 'cote' ? c.armureCote : c.armureAvant;
  const degatsCible = Math.max(0, total - armureCible);
  // p. 68 : seule une attaque qui PÉNÈTRE l'armure provoque un jet sur la table des crits ;
  // aucun point de dégâts au-delà de l'armure -> aucun jet (comme attaquerVehicule, p. 226).
  // Véhicule BRUT transmis à la table (quirks p. 120, malusControle p. 72, chenillesBlindeesUtilisees p. 80).
  const critique = degatsCible > 0
    ? roulerCritiqueVehicule({ vehicule: cible, bonus: degatsCible * 2, face: faceCible, pilote: piloteCible, occupants: occupantsCible }, des)
    : null;
  return {
    vehicule: v, reussi: true, touche: true, oppose, testAttaque, testDefense,
    degats, cibleEstVehicule, degatsCible, degatsAttaquant: null, critique, page: 70
  };
}

/**
 * Atterrissage d'urgence (Emergency Landing, p. 69) : réaction du pilote d'un AÉRONEF
 * (antigrav compris, p. 67), Pilotage Intermédiaire (+0). Succès : l'aéronef descend à pleine
 * vitesse et se pose lourdement sans aucun dégât (p. 69). Échec : le moteur cale, l'aéronef
 * descend d'1 Zone vers le sol et le pilote roule sur la table Flyer (p. 69, 72) ; si le véhicule
 * touche le sol ce faisant (`auSol`), il subit le crit ET tous les passagers subissent 1d5 dégâts
 * en plus (p. 69).
 */
export function atterrissageUrgence({ vehicule, pilote, occupants = [], auSol = false, difficulte = 'intermediaire' } = {}, des) {
  const v = normaliserVehicule(vehicule);
  if (v.type !== 'aeronef' && v.type !== 'antigrav') {
    throw new RangeError(`Atterrissage d'urgence réservé aux aéronefs : type « ${v.type} » (p. 69)`);
  }
  const test = prevoirTest({
    seuil: seuilPilotageAvecMalus(vehicule, pilote),
    jet: d100(des, { motif: 'atterrissage-urgence', competence: 'Pilotage', difficulte, reaction: true }),
    difficulte, bonusDR: bonusDRPilotage(vehicule), kind: 'reaction'
  });
  if (test.reussi) {
    // p. 69 : atterrissage lourd à pleine vitesse, en visant à éviter tout dégât de l'impact.
    return { vehicule: v, test, reussi: true, atterri: true, descendUneZone: false, toucheLeSol: false, critique: null, degatsPassagers: null, page: 69 };
  }
  // Échec : descente d'1 Zone et le pilote roule sur la table Flyer (p. 69, 72).
  // Véhicule BRUT transmis (quirks p. 120, malusControle p. 72) : la copie normalisée les perdrait.
  const critique = roulerCritiqueVehicule({ vehicule, pilote, occupants }, des);
  const toucheLeSol = auSol === true;
  let degatsPassagers = null;
  if (toucheLeSol) {
    // p. 69 : si le véhicule touche le sol, tous les passagers subissent 1d5 dégâts en plus.
    const valeur = lancerDes(des, '1d5', { motif: 'atterrissage-urgence-sol' });
    degatsPassagers = { expression: '1d5', valeur, passagers: occupants.map(o => o?.id ?? null) };
  }
  return {
    vehicule: critique.vehicule, test, reussi: false, atterri: false,
    descendUneZone: true, toucheLeSol, critique, degatsPassagers, page: 69
  };
}

/**
 * Se rapprocher (Get in Close, p. 70) : Pilotage Intermédiaire (+0) SIMPLE (pas de test opposé)
 * contre un véhicule situé dans la MÊME Zone. Succès : le véhicule se place à portée immédiate
 * de la cible et y reste (sauf si la cible s'éloigne, ex. Se faufiler). Échec : il ne se rapproche pas.
 */
export function seRapprocher({ vehicule, pilote, cible } = {}, des) {
  const v = normaliserVehicule(vehicule);
  if (!estVehicule(cible)) throw new RangeError(`Cible non véhicule : « Se rapprocher » vise un véhicule de la même Zone (p. 70)`);
  const test = prevoirTest({
    seuil: seuilPilotageAvecMalus(vehicule, pilote),
    jet: d100(des, { motif: 'se-rapprocher', competence: 'Pilotage', difficulte: 'intermediaire' }),
    difficulte: 'intermediaire', bonusDR: bonusDRPilotage(vehicule), kind: 'test'
  });
  const reussi = test.reussi;
  // p. 70 : succès, le véhicule est déplacé à portée immédiate de la cible.
  const vehiculeApres = reussi
    ? { ...v, porteeCible: 'immediate', dansLaMemeZoneQue: normaliserVehicule(cible).id ?? true }
    : v;
  return { vehicule: vehiculeApres, cible, reussi, test, page: 70 };
}

/**
 * Sauter sur un vehicule (Make the Jump, p. 70) : Athlétisme Difficult (-10) pour un passager,
 * Ardu (-20) pour le conducteur — repli sur la Force (Athletics -> Str, p. 92). Le conducteur qui
 * saute fait partir son véhicule hors de contrôle (p. 70). Si la cible n'a plus de place de
 * passager, test opposé DISTINCT Athlétisme (+0) contre Réflexes (+0) pour pousser un occupant
 * dehors (le test de saut -10/-20 n'est pas réutilisé) ; en cas d'échec, le personnage s'accroche
 * au flanc et a 1 round de plus. Échec du test : chute, dégâts = |DR| (p. 70).
 */
export function sauterSurVehicule({ personnage, vehicule = null, vehiculeCible = null, conducteur = false, occupantCible = null } = {}, des) {
  const v = vehicule ? normaliserVehicule(vehicule) : null;
  const cible = vehiculeCible ? normaliserVehicule(vehiculeCible) : null;
  const difficulte = conducteur ? 'ardu' : 'difficile'; // p. 70 : -10 passager, -20 conducteur
  const test = prevoirTest({
    seuil: seuilDe(personnage, 'Athlétisme', 'F'), // p. 92 : Athlétisme (Athletics) -> F
    jet: d100(des, { motif: 'sauter-sur-vehicule', competence: 'Athlétisme', difficulte, conducteur }),
    difficulte, bonusDR: vehicule ? bonusDRActionVehicule(vehicule) : 0, kind: 'test'
  });
  const chute = !test.reussi;
  const degatsChute = chute ? Math.abs(Math.min(0, test.dr)) : 0; // p. 70 : chute = |DR|
  // p. 70 : si c'est le conducteur qui saute, le véhicule part hors de contrôle
  // (sauf si quelqu'un reprend le volant avant son prochain tour).
  const vehiculeApres = v && conducteur ? { ...v, horsDeControle: true } : v;
  // p. 70 : s'il n'y a plus de place de passager sur la cible, test opposé Athlétisme/Réflexes.
  const ciblePleine = Boolean(cible) && (cible.passagersMax || 0) > 0 && (cible.passagersIds ?? []).length >= (cible.passagersMax || 0);
  let opposition = null;
  let testOpposition = null;
  let pousseDehors = false;
  let accroche = false;
  if (test.reussi && ciblePleine) {
    // p. 70 : pousser un occupant dehors = test opposé DISTINCT, Athlétisme (+0) contre
    // Réflexes (+0) — le test de saut (-10/-20) n'est pas réutilisé.
    testOpposition = prevoirTest({
      seuil: seuilDe(personnage, 'Athlétisme', 'F'), // p. 92 : Athlétisme (Athletics) -> F
      jet: d100(des, { motif: 'sauter-sur-vehicule-opposition', competence: 'Athlétisme' }),
      difficulte: 'intermediaire', kind: 'test'
    });
    const testDefense = prevoirTest({
      seuil: seuilDe(occupantCible ?? cible, 'Réflexes', 'Ag'),
      jet: d100(des, { motif: 'sauter-sur-vehicule-defense', competence: 'Réflexes' }),
      difficulte: 'intermediaire', kind: 'test'
    });
    opposition = resoudreTestOppose(testOpposition, testDefense);
    pousseDehors = opposition.gagnant === 'init';
    accroche = !pousseDehors; // s'accroche au flanc : 1 round de plus pour tenter de pousser le conducteur
  }
  return {
    personnage, vehicule: vehiculeApres, vehiculeCible: cible,
    test, reussi: test.reussi, chute, degatsChute, conducteur,
    horsDeControle: Boolean(v && conducteur),
    ciblePleine, opposition, testOpposition, pousseDehors, accroche, accrocheRounds: accroche ? 1 : 0,
    page: 70
  };
}

/**
 * Prendre le volant (Take the Wheel, p. 71) : un passager fait un Pilotage Intermédiaire (+0) quand
 * le conducteur est incapable ou absent ; contre un conducteur valide, test OPPOSÉ de Pilotage
 * (`opposePar`), le gagnant prend le contrôle. Échec sans opposant : le véhicule part hors de
 * contrôle (p. 71, 68).
 */
export function prendreLeVolant({ vehicule, nouveauConducteur, opposePar = null } = {}, des) {
  const v = normaliserVehicule(vehicule);
  const testAttaque = prevoirTest({
    seuil: seuilDe(nouveauConducteur, 'Pilotage', 'Ag'),
    jet: d100(des, { motif: 'prendre-le-volant', competence: 'Pilotage', difficulte: 'intermediaire' }),
    difficulte: 'intermediaire', bonusDR: bonusDRPilotage(vehicule), kind: 'test'
  });
  let oppose = null;
  let reussi = testAttaque.reussi;
  if (opposePar) {
    const testDefense = prevoirTest({
      seuil: seuilPilotageAvecMalus(vehicule, opposePar),
      jet: d100(des, { motif: 'prendre-le-volant-defense', competence: 'Pilotage', difficulte: 'intermediaire' }),
      difficulte: 'intermediaire', bonusDR: bonusDRPilotage(vehicule), kind: 'test'
    });
    oppose = resoudreTestOppose(testAttaque, testDefense);
    reussi = oppose.gagnant === 'init';
  }
  let vehiculeApres = v;
  if (reussi) {
    vehiculeApres = { ...v, conducteur: nouveauConducteur?.id ?? nouveauConducteur?.nom ?? true };
  } else if (!opposePar) {
    // p. 71 : échec (conducteur incapable/absent), le véhicule part hors de contrôle.
    vehiculeApres = { ...v, horsDeControle: true };
  }
  return { vehicule: vehiculeApres, reussi, oppose, testAttaque, page: 71 };
}

/**
 * Se faufiler (Thread the Needle, p. 71) : Pilotage Difficile (-10) pour rejoindre la Zone d'un
 * véhicule cible ou s'éloigner d'un véhicule qui a réussi « Se rapprocher ».
 */
export function faufilerVehicule({ vehicule, pilote, difficulte = 'difficile' } = {}, des) {
  const v = normaliserVehicule(vehicule);
  const test = prevoirTest({
    seuil: seuilPilotageAvecMalus(vehicule, pilote),
    jet: d100(des, { motif: 'faufiler-vehicule', competence: 'Pilotage', difficulte }),
    difficulte, bonusDR: bonusDRPilotage(vehicule), kind: 'test'
  });
  return { vehicule: v, test, reussi: test.reussi, faufile: test.reussi, page: 71 };
}

/**
 * Utiliser une arme de vehicule (Use Vehicle Weapon, p. 71) : attaque avec une arme montée DE
 * SÉRIE sur le véhicule (présente dans `vehicule.armes`, intacte : ni endommagée ni détruite,
 * p. 72-73), dont le tag de rôle (équipage/passager) correspond au rôle du tireur dans le véhicule.
 * Le test est celui de l'arme montée (ex. Tir, repli CT p. 92), avec les stats de l'arme.
 */
export function utiliserArmeVehicule({ vehicule, tireur, arme, role = null, cible = null, difficulte = 'intermediaire', portee = null } = {}, des) {
  const v = normaliserVehicule(vehicule);
  const idArme = typeof arme === 'string' ? arme : arme?.id;
  const armeMontee = v.armes.find(a => (typeof a === 'string' ? a : a?.id) === idArme);
  if (!armeMontee) throw new RangeError(`Arme non montée sur ce véhicule : « ${idArme ?? '(inconnue)'} » (p. 71)`);
  if (v.armesEndommagees.includes(idArme) || v.armesDetruites.includes(idArme)) {
    throw new RangeError(`Arme « ${idArme} » inutilisable : endommagée ou détruite (p. 72-73)`);
  }
  // p. 71 : le tag de rôle de l'arme (Crew/Passenger) doit correspondre au rôle du tireur.
  const tagRole = String((typeof armeMontee === 'object' ? (armeMontee.tagRole ?? armeMontee.role) : null) ?? (typeof arme === 'object' ? arme.tagRole : '') ?? '').toLowerCase();
  const roleTireur = String(
    role
    ?? (tireur && (v.equipageIds ?? []).includes(tireur.id) ? 'equipage'
      : (tireur && (v.passagersIds ?? []).includes(tireur.id) ? 'passager' : tireur?.role))
    ?? ''
  ).toLowerCase();
  const tagNormalise = { crew: 'equipage', passenger: 'passager', equipage: 'equipage', passager: 'passager' }[tagRole] ?? null;
  if (tagNormalise && roleTireur && tagNormalise !== roleTireur) {
    throw new RangeError(`Tag de rôle « ${tagRole} » requis pour cette arme (rôle du tireur : « ${roleTireur} », p. 71)`);
  }
  const competence = (typeof armeMontee === 'object' && armeMontee.competence) || (typeof arme === 'object' && arme.competence) || 'Tir';
  const estTir = /tir/i.test(competence);
  const estMelee = /m[eê]l[eé]e/i.test(competence);
  // p. 92 : Tir (Ranged) -> CT, Mêlée (Melee) -> CC.
  const caracRepli = estTir ? 'CT' : estMelee ? 'CC' : 'Ag';
  const test = prevoirTest({
    seuil: seuilDe(tireur, competence, caracRepli),
    jet: d100(des, { motif: 'utiliser-arme-vehicule', competence, difficulte, portee }),
    difficulte, bonusDR: bonusDRActionVehicule(v), kind: estTir ? 'tir' : estMelee ? 'melee' : 'test'
  });
  return { vehicule: v, tireur, arme: armeMontee, role: roleTireur || null, cible, test, reussi: test.reussi, page: 71 };
}

// ---------------------------------------------------------------------------
// Quirks & Deficiencies des VEHICULES (MRG p. 120, tables d10)
// ---------------------------------------------------------------------------

/** Entrée de table Quirk & Deficiency : id, noms, paraphrase courte avec page (pas de texte copié). */
function QDV(id, nom, nomEn, resume, page) {
  return Object.freeze({ id, nom, nomEn, resume, page });
}

/**
 * Quirks & Deficiencies des véhicules (MRG p. 120, d10 chacune).
 * Effets mécaniques pris en charge par le moteur : bulwark, daring, quicksilver-machine,
 * wrathful, meteoric-impact, protective, tomb-vehicle, selfish-preservation.
 */
export const QUIRKS_DEFICIENCIES_VEHICULE = Object.freeze({
  quirks: Object.freeze([
    QDV('spirit-of-navigation', 'Esprit de navigation', 'Spirit of Navigation', 'S’aligne sans erreur sur le champ magnétique du monde : meilleure guidance par mauvais temps ou interférences.', 120),
    QDV('resplendent', 'Resplendissant', 'Resplendent', 'Très résistant à la saleté ; un chem-nettoyage rapide le rend comme neuf.', 120),
    QDV('protective', 'Protecteur', 'Protective', 'Un équipier/passager subissant des dégâts de crit ou de hors de contrôle les réduit de 1 (minimum 1).', 120),
    QDV('quick-fix', 'Réparation rapide', 'Quick Fix', 'Répond vite aux réparations d’urgence ou approfondies, comme désireux de reprendre l’action.', 120),
    QDV('daring', 'Téméraire', 'Daring', 'Le conducteur gagne +1 DR aux actions de véhicule (p. 70-71).', 120),
    QDV('quicksilver-machine', 'Machine foudroyante', 'Quicksilver Machine', 'La manœuvre évasive (p. 70) est plus facile d’un cran de difficulté.', 120),
    QDV('meteoric-impact', 'Impact météorique', 'Meteoric Impact', 'À l’éperonnage (p. 70), la taille du véhicule compte un cran au-dessus pour les dégâts.', 120),
    QDV('hunter', 'Chasseur', 'Hunter', 'Une fois par rencontre, le conducteur gagne +1 DR au Pilotage pour poursuivre un autre véhicule.', 120),
    QDV('steady-machine', 'Machine stable', 'Steady Machine', 'Presque anormalement stabilisé : embarquement et débarquement facilités pour tous.', 120),
    QDV('bulwark', 'Rempart', 'Bulwark', 'Sur un crit de véhicule, le résultat du jet est réduit de 1 (minimum 1).', 120)
  ]),
  deficiencies: Object.freeze([
    QDV('unsettling-sonics', 'Sons inquiétants', 'Unsettling Sonics', 'Moteurs plus bruyants que la normale, accompagnés d’un hurlement à peine audible qui use les esprits.', 120),
    QDV('selfish-preservation', 'Préservation égoïste', 'Selfish Preservation', 'Sur un crit Cargo Hit ou Weapon Hit : 1d10, sur 6+ le résultat devient Crew/Passengers Hit.', 120),
    QDV('squalid-machine', 'Machine sordide', 'Squalid Machine', 'Difficile à nettoyer, accumule saletés et contaminants des zones et champs de bataille.', 120),
    QDV('abhorrent-enemy', 'Ennemi abhorré', 'Abhorrent Enemy', 'L’esprit machine abhorre un ennemi de l’Imperium (démon, hérétique, mutant, xénos) : -10 pour s’en approcher.', 120),
    QDV('tomb-vehicle', 'Véhicule tombeau', 'Tomb Vehicle', 'Un équipier/passager subissant des dégâts de crit ou de hors de contrôle les voit augmentés de 1.', 120),
    QDV('trundling', 'Traînard', 'Trundling', 'Une fois par jour, refuse d’aller plus vite que Lent pendant son premier tour.', 120),
    QDV('withdraw', 'Repli', 'Withdraw', 'Après un crit subi, au tour suivant le conducteur doit réussir un test de Pilotage Intermédiaire (+0) ou le véhicule fait aussitôt une manœuvre évasive.', 120),
    QDV('scarred', 'Meurtri', 'Scarred', 'Supporte mal ses dégâts : réparations plus longues que la normale.', 120),
    QDV('wrathful', 'Féroce', 'Wrathful', 'L’esprit machine abhorre la ruse et l’esquive : la manœuvre évasive est plus difficile d’un cran.', 120),
    QDV('appeasement', 'Apaisement', 'Appeasement', 'Refuse de démarrer vite et réclame un rituel long et minutieux pour être apaisé.', 120)
  ])
});

/**
 * Consulte une table Quirk & Deficiency (MRG p. 118-120) : `categorie` 'vehicules' | 'armes' |
 * 'armures' | 'equipement', `type` 'quirk' | 'deficiency', `jet` 1-10.
 * Renvoie l’entrée figée `{ id, nom, nomEn, resume, page }` ; les catégories autres que
 * 'vehicules' sont déléguées à regles.js.
 */
export function consulterQuirkDeficiency(categorie, type, jet) {
  if (categorie === 'vehicules') {
    const liste = type === 'quirk' ? QUIRKS_DEFICIENCIES_VEHICULE.quirks
      : type === 'deficiency' ? QUIRKS_DEFICIENCIES_VEHICULE.deficiencies : null;
    if (!liste) throw new RangeError(`Type de quirk inconnu : ${type} (attendu : 'quirk' ou 'deficiency')`);
    const j = Number(jet);
    if (!Number.isInteger(j) || j < 1 || j > 10) throw new RangeError(`Jet de quirk hors de 1-10 : ${jet}`);
    return liste[j - 1];
  }
  return consulterQuirkDeficiencyBase(categorie, type, jet);
}
