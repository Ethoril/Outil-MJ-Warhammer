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
  TAILLES,
  normaliserJet, prevoirTest, resoudreTestOppose, calculerArmureEffective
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

/** Entrée de la table des coups critiques véhicule atteinte par un total donné (>= 16+ au-delà). */
export function consulterCritiqueVehicule(total) {
  const t = Number(total) || 0;
  return TABLE_CRITIQUES_VEHICULE.find(e => t >= e.min && t <= e.max) ?? TABLE_CRITIQUES_VEHICULE[0];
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
export function attaquerVehicule({ vehicule, degatsEntrants = 0, face = 'avant', arme = null, pilote = null, conducteurTouche = false, armeCible = null } = {}, des) {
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
  const robuste = aTrait(v.traits, 'robuste', 'rugged'); // p. 226 : Rugged, deux jets garder le bas
  let jetCritique;
  if (robuste) {
    const a = lancerDes(des, '1d10', { motif: 'critique-vehicule', jet: 1 });
    const b = lancerDes(des, '1d10', { motif: 'critique-vehicule', jet: 2 });
    jetCritique = Math.min(a, b);
  } else {
    jetCritique = lancerDes(des, '1d10', { motif: 'critique-vehicule' });
  }
  const total = jetCritique + excedent + v.bossele; // p. 227 : +1 par critique « cabossé » cumulé
  const entree = consulterCritiqueVehicule(total);
  const nv = clone(v);
  nv.armesEndommagees = [...v.armesEndommagees];
  nv.armesDetruites = [...v.armesDetruites];

  // Application de l'effet (p. 227). Replis de la table : sans cargaison, 'cargaison' devient
  // 'equipage' ; sans arme disponible (ou toutes détruites), 'arme' devient 'equipage' (p. 227).
  // Un repli vers 'equipage' se traite comme un résultat 8-9 (contrôle +0 si conducteur touché).
  const entreeEquipage = TABLE_CRITIQUES_VEHICULE.find(e => e.effet === 'equipage');
  const idArmeDe = a => (typeof a === 'string' ? a : a.id);
  const armesDisponibles = v.armes.filter(a => !v.armesDetruites.includes(idArmeDe(a)));
  let effet = entree.effet;
  let diffControle = entree.controle;
  let controleSiConducteurTouche = entree.controleSiConducteurTouche ?? null;
  if (effet === 'cargaison' && !aTrait(v.traits, 'cargo', 'cargaison')) {
    effet = 'equipage';
    diffControle = entreeEquipage.controle;
    controleSiConducteurTouche = entreeEquipage.controleSiConducteurTouche;
  }
  if (effet === 'arme' && armesDisponibles.length === 0) {
    effet = 'equipage';
    diffControle = entreeEquipage.controle;
    controleSiConducteurTouche = entreeEquipage.controleSiConducteurTouche;
  }

  // Test de contrôle exigé par la table (p. 227) : Pilotage du conducteur, difficulté de la
  // ligne ; trait Manœuvrable : +1 DR à tous les tests de Pilotage (p. 226).
  if (!diffControle && conducteurTouche && controleSiConducteurTouche) diffControle = controleSiConducteurTouche;
  let controle = { requis: false, test: null };
  if (diffControle) {
    const seuil = seuilDe(pilote, 'Pilotage', 'Ag');
    const bonusDR = aTrait(v.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0; // p. 226 : +1 DR
    const test = prevoirTest({
      seuil, jet: d100(des, { motif: 'controle-vehicule', competence: 'Pilotage', difficulte: diffControle }),
      difficulte: diffControle, bonusDR, kind: 'test'
    });
    controle = { requis: true, difficulte: diffControle, test, reussi: test.reussi };
    if (!test.reussi) nv.horsDeControle = true; // p. 226-227 : test raté, le véhicule part hors de contrôle
  }

  let detail = null;
  if (effet === 'bossele') {
    nv.bossele += 1; // « cabossé » : +1 à tous les jets futurs de la table jusqu'à réparation
    detail = { bossele: nv.bossele };
  } else if (effet === 'equipage') {
    const degatsEquipage = arme ? null : lancerDes(des, '1d10', { motif: 'equipage-touche' }); // p. 227 : hors attaque, 1d10
    // p. 227 : la victime peut ajouter l'armure du véhicule ; p. 226 (trait Open) : elle ne le peut pas
    detail = { equipageTouche: true, degatsEquipage, ignoreArmureVehicule: aTrait(v.traits, 'open', 'ouvert') };
  } else if (effet === 'cargaison') {
    detail = { cargaisonTouchee: true };
  } else if (effet === 'arme') {
    // p. 227 : une arme choisie au hasard est touchée ; `armeCible` permet au MJ de désigner l'arme.
    let idArme;
    if (armeCible && armesDisponibles.some(a => idArmeDe(a) === armeCible)) {
      idArme = armeCible;
    } else if (armesDisponibles.length === 1) {
      idArme = idArmeDe(armesDisponibles[0]);
    } else {
      const n = armesDisponibles.length;
      const jet = lancerDes(des, `1d${n}`, { motif: 'choix-arme', nbArmes: n }); // p. 227 : arme au hasard
      idArme = idArmeDe(armesDisponibles[(jet - 1) % n]);
    }
    if (v.armesEndommagees.includes(idArme)) {
      nv.armesEndommagees = nv.armesEndommagees.filter(x => x !== idArme);
      nv.armesDetruites = [...nv.armesDetruites, idArme]; // 2e résultat sur la même arme : détruite (p. 227)
      detail = { arme: idArme, etat: 'detruite' };
    } else {
      nv.armesEndommagees = [...nv.armesEndommagees, idArme]; // 1re fois : endommagée, inutilisable jusqu'à réparation (p. 227)
      detail = { arme: idArme, etat: 'endommagee' };
    }
  } else if (effet === 'armureBrisee') {
    const reduit = lancerDes(des, '1d5', { motif: 'armure-brisee', face }); // p. 227 : -1d5 sur la face touchée
    if (face === 'avant') nv.armureAvant = Math.max(0, nv.armureAvant - reduit);
    else nv.armureCote = Math.max(0, nv.armureCote - reduit);
    detail = { face, reduit, armureAvant: nv.armureAvant, armureCote: nv.armureCote };
  } else if (effet === 'mobilite') {
    const i = VITESSES_VEHICULE.indexOf(nv.vitesse);
    nv.vitesse = i > 0 ? VITESSES_VEHICULE[Math.max(0, i - 1)] : 'immobilise'; // sous « lente » : immobilisé (p. 227)
    if (nv.type === 'aeronef' || nv.type === 'antigrav') nv.tombe = true; // p. 227 : un aéronef touché tombe
    detail = { vitesse: nv.vitesse, tombe: nv.tombe === true };
  } else if (effet === 'detruit') {
    nv.detruit = true;
    const degatsOccupants = lancerDes(des, '1d10', { motif: 'vehicule-detruit' }) + 10; // p. 227 : 1d10+10 et enflammé
    detail = { degatsOccupants, etat: 'enflamme' };
  }

  return {
    vehicule: nv, touche: true, face, armureBase, armureEffective,
    degatsEntrants: degats, excedent, jetCritique, total,
    entree, controle, horsDeControle: nv.horsDeControle,
    effet, detail, page: 227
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
  const difficulte = DIFFICULTE_MANOEUVRE_EVASIVE[v.vitesse] ?? 'intermediaire';
  const seuil = seuilDe(pilote, 'Pilotage', 'Ag');
  const bonusDR = aTrait(v.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0; // p. 226 : +1 DR (Manœuvrable)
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
  const seuilAttaque = seuilDe(pilote, 'Pilotage', 'Ag');
  const bonusDRAttaque = aTrait(v.traits, 'manoeuvrable', 'maneuverable') ? 1 : 0; // p. 226 : +1 DR à tous les tests de Pilotage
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
  const table = DEGATS_EPERONNAGE[v.taille] ?? DEGATS_EPERONNAGE.moyenne;
  // p. 227 + 211 : attaque de mêlée, les dégâts ajoutent la différence de DR du test opposé.
  const dr = Math.max(0, oppose.drNet);
  const total = table.fixe !== undefined ? table.fixe : table.base + dr; // p. 227 : base + DR pour moyenne et plus
  const spread = TAILLES.indexOf(v.taille) >= TAILLES.indexOf('grande'); // p. 227 : Spread si grande ou plus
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
