/**
 * Réserve de profils d'Imperium Maledictum : PJ persistants, PNJ et armes.
 * Module pur : un état sérialisable et des actions `réserve → nouvelle réserve`, aucun accès au DOM ni au hasard.
 * Une absence de champ facultatif (image, notes, resolution, valeurs fixes…) se lit comme vide, sans réécrire les données.
 *
 * Réserve : `{ version: 1, profils: [profil], armes: { [id]: arme } }`.
 * Profil : `{ id, nom, kind: 'PJ' | 'PNJ', role: 'troupe' | 'elite' | 'chef' | null, camp, taille, vitesse, image,
 *   carac: { CC, CT, F, E, Ag, Int, Per, FM, Soc }, competences: { [nom]: valeur },
 *   armure: nombre | { tete, brasG, brasD, corps, jambeG, jambeD }, armes: [idArme],
 *   resolution, destinMax, blessuresMaxFixe, critiquesMaxFixe, initiativeFixe,
 *   traitsTexte, notes, source, suivi,
 *   psyker, champForce, bouclier, augmetiques, techThrall }`.
 * Champs facultatifs (lots I9 et suivants), lus comme vides s'ils manquent, jamais réécrits :
 * `psyker` (null | `{ assermente, seuilWarpBonus, pouvoirs }`), `champForce` (null | `{ id, nom, protection,
 * overload, actif, horsService }`, p. 142), `bouclier` (null | `{ nom, rating }`, p. 141-142),
 * `augmetiques` ([] d'ids/noms), `techThrall` (false ; Mechanicus Joueur p. 113 : un Tech-thrall de rôle
 * Troupe a des blessures critiques égales au bonus d'E).
 * `rouleauConsacre` (false ; Rouleau consacré, IPG p. 95 : relance une fois un jet de Phénomènes ou de
 * Périls du Warp, le rouleau est alors détruit) — champ facultatif, lu comme faux s'il est absent.
 * `demon` (absent = pas démon) et `protections` (absent = aucune), IPG p. 77-93 ; `bouclier.id` facultatif ;
 * `armureDes` (absent = aucun dé ; ex. '1d5', dé d'armure du trait Démon mineur, Core p. 351-354).
 * Arme : `{ id, nom, type: 'melee' | 'tir', specialisation, degatsBase, ajouteBF, portee, chargeur, traits, source,
 *   famille?, effets? }` (`famille` et `effets` facultatifs, absents = vides).
 * `suivi` (PJ, ou PNJ attaché à un PJ : voir `garderSuivi` ; `null` par défaut) : `{ blessures, critiques, destin,
 * destinBrule, etats }`, plus au choix `corruption`, `mutations`, `malignites`, `perilsTech`, `etat` (passés tels
 * quels, sans réécrire les données ; `etat` absent = « actif »).
 *
 * Source : Imperium Maledictum Core Book, qui fait foi. Les commentaires citent la page imprimée
 * du livre (page du PDF = page imprimée). Yards = mètres, même valeur sans conversion.
 * Seul import autorisé : ./regles.js.
 */
import {
  CARACS, PORTEES, VITESSES, TAILLES, ROLES_PNJ,
  bonusCarac, blessuresMax, critiquesMax, initiativeDe, destinPerdu, valeurCompetence
} from './regles.js';

export const VERSION_RESERVE = 1;
export const KINDS = Object.freeze(['PJ', 'PNJ']);
export const CAMPS = Object.freeze(['pj', 'ennemi', 'neutre']);
export const TYPES_ARME = Object.freeze(['melee', 'tir']);
/** Portée d'une arme de mêlée (p. 201-202 : Immédiate = contact). */
const PORTEE_MELEE = 'immediate';

const nombreOuNull = v => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const entierOuNull = v => (v === null || v === undefined || v === '' ? null : (Number.isInteger(Number(v)) ? Number(v) : NaN));
const copie = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/**
 * Personnage suivi d'une rencontre à l'autre : un PJ, ou un PNJ attaché à un PJ, qui est un individu et non un
 * modèle de bestiaire : familier (IPG p. 101 : Exténué ou perdu « until the full Upkeep Cost is paid »),
 * Tech-thrall (PL p. 112-114) ou monture liée (IGG p. 173).
 */
export const garderSuivi = p => p?.kind === 'PJ' || Boolean(p?.modeFamilier || p?.categorieFamilier || p?.techThrall === true || p?.montureLiee === true);

/**
 * Effets d'une activité entre missions qui durent jusqu'à la fin de la mission suivante, gardés par id d'activité dans
 * `suivi.effetsMission` (absent = aucun) : Culte fervent, +1 Destin total (Core p. 233) ; Sanitation mentale, -2
 * Blessures max, et Traitement de rejuvenat, +2 (IPG p. 131).
 */
export const EFFETS_MISSION = Object.freeze({
  'devout-worship': Object.freeze({ nom: 'Culte fervent', destinMax: 1 }),
  'mental-sanitisation': Object.freeze({ nom: 'Sanitation mentale', blessuresMax: -2 }),
  'rejuvenat-treatment': Object.freeze({ nom: 'Traitement de rejuvenat', blessuresMax: 2 })
});
const sommeEffetsMission = (profil, cle) => (profil?.suivi?.effetsMission ?? []).reduce((n, id) => n + (EFFETS_MISSION[id]?.[cle] ?? 0), 0);

/** Destin sans valeur saisie : 3 pour un PJ (p. 220), aucun pour un PNJ (le livre l'imprime quand il en a : Foi sincère, p. 331-332). */
export const destinDeBase = acteur => (acteur?.kind === 'PJ' ? 3 : 0);

/** Destin total d'un personnage : `destinDeBase` (3 pour un PJ, p. 220), +1 du Culte fervent jusqu'à la fin de la mission (p. 233), 0 avec « Régénération du Warp » (p. 222). */
export const destinMaxDe = profil => (destinPerdu(profil.suivi) ? 0 : (profil.destinMax ?? destinDeBase(profil)) + sommeEffetsMission(profil, 'destinMax'));

export const creerReserve = () => ({ version: VERSION_RESERVE, profils: [], armes: {} });

/** Identifiant tiré du nom : minuscules sans accents, tirets ; un suffixe `-2`, `-3`… évite les doublons. */
export function idDepuisNom(nom, existants = []) {
  const base = String(nom ?? '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'profil';
  if (!existants.includes(base)) return base;
  let n = 2;
  while (existants.includes(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// ---------------------------------------------------------------------------
// Armes
// ---------------------------------------------------------------------------

/**
 * Arme normalisée. `degatsBase` est le dégâts de base de l'arme (sans le bonus de F) ; `ajouteBF` dit si le
 * bonus de Force s'ajoute (armes de mêlée, p. 128 : « 2+StrB »). `chargeur` : `null` pour une arme de mêlée
 * ou à usage unique (grenade). `traits` : `[{ id, valeur? }]`, ex. `{ id: 'rend', valeur: 2 }`.
 */
export function normaliserArme(donnees = {}) {
  const type = donnees.type ?? 'melee';
  return {
    id: donnees.id ?? null,
    nom: String(donnees.nom ?? '').trim(),
    type,
    specialisation: String(donnees.specialisation ?? '').trim(),
    degatsBase: nombreOuNull(donnees.degatsBase) ?? 0,
    ajouteBF: donnees.ajouteBF === true,
    portee: donnees.portee ?? (type === 'melee' ? PORTEE_MELEE : 'moyenne'),
    chargeur: donnees.chargeur === undefined ? null : entierOuNull(donnees.chargeur),
    traits: (donnees.traits ?? []).map(t => ({
      id: String(t?.id ?? '').toLowerCase(),
      ...(t?.valeur !== undefined ? { valeur: t.valeur } : {}),
      ...(t?.niveau === 'majeur' ? { niveau: 'majeur' } : {}) // Inflict (état, majeur), MRG p. 80 ; absent = mineur
    })),
    source: String(donnees.source ?? ''),
    // Champs facultatifs (IPG p. 77-93), conservés seulement s'ils sont présents : `famille`
    // (rubrique du tableau d'armes : bolter, arbalete, projectiles-solides…) et `effets`
    // (`[{ id, … }]`, voir EFFETS_ARMES_INQUISITION de regles.js). Absents = vides, jamais réécrits.
    ...(donnees.famille !== undefined && donnees.famille !== null ? { famille: String(donnees.famille) } : {}),
    ...(Array.isArray(donnees.effets) ? { effets: copie(donnees.effets) } : {}),
    ...(donnees.bizarrerie ? { bizarrerie: String(donnees.bizarrerie) } : {}) // apparence d'une lame démoniaque (IPG p. 80)
  };
}

/** Liste des erreurs d'une arme normalisée (vide si valide), en français. */
export function validerArme(arme) {
  const erreurs = [];
  if (!arme.nom) erreurs.push('Le nom de l’arme est obligatoire.');
  if (!TYPES_ARME.includes(arme.type)) erreurs.push(`Type d’arme inconnu : ${arme.type} (attendu : melee ou tir).`);
  if (!Number.isInteger(arme.degatsBase) || arme.degatsBase < 0) erreurs.push('Les dégâts de base sont un entier supérieur ou égal à 0.');
  if (!PORTEES.includes(arme.portee)) erreurs.push(`Portée inconnue : ${arme.portee}.`);
  if (arme.chargeur !== null && (!Number.isInteger(arme.chargeur) || arme.chargeur < 1)) erreurs.push('Le chargeur est null ou un entier d’au moins 1.');
  for (const t of arme.traits ?? []) if (!t.id) erreurs.push('Chaque trait d’arme a un id.');
  if (arme.effets !== undefined && (!Array.isArray(arme.effets) || arme.effets.some(e => !e || typeof e.id !== 'string' || !e.id))) {
    erreurs.push('Les effets de l’arme sont une liste d’objets `{ id }` (IPG p. 77-93).');
  }
  return erreurs;
}

export function ajouterArme(reserve, donnees) {
  const arme = normaliserArme(donnees);
  if (!arme.id) throw new RangeError('L’id de l’arme est obligatoire.');
  if (reserve.armes[arme.id]) throw new RangeError(`Une arme porte déjà l’id « ${arme.id} ».`);
  const erreurs = validerArme(arme);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  return { ...reserve, armes: { ...reserve.armes, [arme.id]: arme } };
}

export function modifierArme(reserve, id, changements) {
  const ancienne = reserve.armes[id];
  if (!ancienne) throw new RangeError(`Arme introuvable : ${id}.`);
  if (changements.id !== undefined && changements.id !== id) throw new RangeError('L’id d’une arme ne se modifie pas.');
  const arme = normaliserArme({ ...ancienne, ...changements, id });
  const erreurs = validerArme(arme);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  return { ...reserve, armes: { ...reserve.armes, [id]: arme } };
}

/**
 * Suppression refusée tant qu'un profil de la réserve utilise l'arme (comme cthulhu/profils.js) :
 * on ne retire jamais proprement une arme encore équipée, le message liste les utilisateurs.
 */
export function supprimerArme(reserve, id) {
  if (!reserve.armes[id]) throw new RangeError(`Arme introuvable : ${id}.`);
  const utilisateurs = reserve.profils.filter(p => (p.armes ?? []).includes(id)).map(p => p.nom);
  if (utilisateurs.length) throw new RangeError(`L’arme « ${id} » sert encore à ${utilisateurs.join(', ')}.`);
  const { [id]: _retiree, ...reste } = reserve.armes;
  return { ...reserve, armes: reste };
}

// ---------------------------------------------------------------------------
// Profils
// ---------------------------------------------------------------------------

/** Localisations d'armure d'un profil : `{ tete, brasG, brasD, corps, jambeG, jambeD }` (p. 211, 316). Nombre = armure unique de PNJ (p. 316), objet = armure par localisation. */
const CLES_ARMURE = Object.freeze({ tete: 'tete', 'bras-g': 'brasG', 'bras-d': 'brasD', 'jambe-g': 'jambeG', 'jambe-d': 'jambeD', corps: 'corps' });

export function normaliserArmureLocalisations(v) {
  if (v === null || v === undefined || typeof v === 'number') return nombreOuNull(v) ?? 0;
  const a = {};
  for (const [src, dst] of [['tete', 'tete'], ['bras', 'bras'], ['brasG', 'brasG'], ['brasD', 'brasD'], ['jambe', 'jambe'], ['jambeG', 'jambeG'], ['jambeD', 'jambeD'], ['corps', 'corps']]) {
    const n = nombreOuNull(v[src]);
    if (n !== null) a[dst] = n;
  }
  return a;
}

/** Psyker facultatif : `null | { assermente, seuilWarpBonus, pouvoirs }` (pouvoirs psychique p. 161-163). Absent → null. */
function normaliserPsyker(v) {
  if (v === null || v === undefined) return null;
  return {
    assermente: v.assermente === true,
    seuilWarpBonus: nombreOuNull(v.seuilWarpBonus),
    pouvoirs: Array.isArray(v.pouvoirs) ? v.pouvoirs.map(String) : []
  };
}

/** Champ de force facultatif : `null | { id, nom, protection, overload, actif, horsService }` (p. 142 : réfracteur 1d10/10, conversion 2d10/20). Absent → null. */
function normaliserChampForce(v) {
  if (v === null || v === undefined) return null;
  return {
    id: String(v.id ?? ''),
    nom: String(v.nom ?? ''),
    protection: v.protection === undefined || v.protection === null ? null : String(v.protection),
    overload: nombreOuNull(v.overload),
    actif: v.actif === true,
    horsService: v.horsService === true
  };
}

/** Bouclier facultatif : `null | { nom, rating }` (trait Bouclier X, p. 141-142). Absent → null. */
function normaliserBouclier(v) {
  if (v === null || v === undefined) return null;
  // `id` facultatif (id du catalogue, ex. 'crusader-storm-shield', IPG p. 92-93) : conservé s'il est présent
  return { ...(v.id ? { id: String(v.id) } : {}), nom: String(v.nom ?? ''), rating: nombreOuNull(v.rating) ?? 0 };
}

/** Profil complet à partir de données saisies : champs facultatifs absents remplacés par leur valeur vide. */
export function normaliserProfil(donnees = {}) {
  const kind = donnees.kind ?? 'PNJ';
  const carac = {};
  for (const c of CARACS) carac[c] = nombreOuNull(donnees.carac?.[c]);
  const competences = {};
  for (const [nom, valeur] of Object.entries(donnees.competences ?? {})) competences[nom] = nombreOuNull(valeur);
  return {
    id: donnees.id ?? null,
    nom: String(donnees.nom ?? '').trim(),
    kind,
    role: donnees.role ?? null,
    camp: donnees.camp ?? (kind === 'PJ' ? 'pj' : 'ennemi'),
    taille: donnees.taille ?? 'moyenne',
    vitesse: donnees.vitesse ?? 'normale',
    image: donnees.image ?? null,
    carac,
    competences,
    armure: normaliserArmureLocalisations(donnees.armure),
    armes: (donnees.armes ?? []).map(String),
    resolution: nombreOuNull(donnees.resolution),
    destinMax: nombreOuNull(donnees.destinMax),
    blessuresMaxFixe: nombreOuNull(donnees.blessuresMaxFixe),
    critiquesMaxFixe: nombreOuNull(donnees.critiquesMaxFixe),
    initiativeFixe: nombreOuNull(donnees.initiativeFixe),
    traitsTexte: String(donnees.traitsTexte ?? ''),
    notes: String(donnees.notes ?? ''),
    source: String(donnees.source ?? ''),
    psyker: normaliserPsyker(donnees.psyker),
    champForce: normaliserChampForce(donnees.champForce),
    bouclier: normaliserBouclier(donnees.bouclier),
    augmetiques: Array.isArray(donnees.augmetiques) ? donnees.augmetiques.map(String) : [],
    techThrall: donnees.techThrall === true,
    rouleauConsacre: donnees.rouleauConsacre === true, // IPG p. 95 ; absent -> false
    // Familiers d'Inquisition (IPG p. 101-110, mode distinct des Tech-thralls) et monture liée (IGG p. 173) :
    // champs facultatifs, absents lus comme vides
    modeFamilier: donnees.modeFamilier ? String(donnees.modeFamilier) : null,
    categorieFamilier: donnees.categorieFamilier ? String(donnees.categorieFamilier) : null,
    montureLiee: donnees.montureLiee === true,
    suivi: garderSuivi({ ...donnees, kind }) ? copie(donnees.suivi) ?? null : null,
    // Champs facultatifs (IPG p. 77-93), conservés seulement s'ils sont présents, absents = vides :
    // `demon: true` (ligne de type « Daemon » du statblock : pas de Seuil Warp, Core p. 353-354) et
    // `protections` (ids des protections portées, ex. 'truesilver-weave', IPG p. 92-93).
    // Une valeur présente, même « non » ou vide, est gardée : c'est le choix du MJ (voir completerReserve, catalogue.js).
    ...(typeof donnees.demon === 'boolean' ? { demon: donnees.demon } : {}),
    ...(Array.isArray(donnees.protections) ? { protections: donnees.protections.map(String) } : {}),
    // `armureDes` (ex. '1d5') : dé d'armure du trait Démon mineur, lancé à chaque attaque qui touche et
    // ajouté à `armure` (Core p. 351-354 : « roll 1d5 + 2 to determine its Armour »). Absent = aucun dé.
    ...(typeof donnees.armureDes === 'string' ? { armureDes: donnees.armureDes.trim().toLowerCase() } : {}),
    // `formeEphemere` : immunisé aux traits Pénétrant et Déchirant (horreurs de Tzeentch, Core p. 353-354, IGG p. 139).
    // `protectionGaz` : 'bouchons' (+2 DR) ou 'respirateur' (réussite automatique) aux tests contre les gaz (Core p. 144).
    ...(typeof donnees.formeEphemere === 'boolean' ? { formeEphemere: donnees.formeEphemere } : {}),
    // `capacites` : ids de CAPACITES_PROFIL (regles.js), les capacités du profil que le moteur applique.
    ...(Array.isArray(donnees.capacites) ? { capacites: donnees.capacites.map(String) } : {}),
    ...(typeof donnees.protectionGaz === 'string' ? { protectionGaz: donnees.protectionGaz } : {})
  };
}

/** Liste des erreurs d'un profil normalisé (vide si valide), en français. */
export function validerProfil(profil) {
  const erreurs = [];
  if (!String(profil.nom ?? '').trim()) erreurs.push('Le nom est obligatoire.');
  if (!KINDS.includes(profil.kind)) erreurs.push(`Type de profil inconnu : ${profil.kind}.`);
  if (profil.role !== null && !ROLES_PNJ.includes(profil.role)) erreurs.push(`Rôle inconnu : ${profil.role} (troupe, elite ou chef).`);
  if (!CAMPS.includes(profil.camp)) erreurs.push(`Camp inconnu : ${profil.camp}.`);
  if (!TAILLES.includes(profil.taille)) erreurs.push(`Taille inconnue : ${profil.taille}.`);
  if (!VITESSES.includes(profil.vitesse)) erreurs.push(`Vitesse inconnue : ${profil.vitesse}.`);
  for (const c of CARACS) {
    const v = profil.carac?.[c];
    if (!Number.isFinite(v) || v < 0 || v > 999) erreurs.push(`La caractéristique ${c} est obligatoire (nombre de 0 à 999).`);
  }
  for (const [nom, valeur] of Object.entries(profil.competences ?? {})) {
    if (!Number.isFinite(valeur) || valeur < 0 || valeur > 999) erreurs.push(`La compétence ${nom} doit être un nombre de 0 à 999.`);
  }
  if (typeof profil.armure === 'number') {
    if (!(profil.armure >= 0)) erreurs.push('L’armure est un nombre positif ou nul.');
  } else {
    for (const [loc, v] of Object.entries(profil.armure ?? {})) {
      if (!Number.isFinite(v) || v < 0) erreurs.push(`L’armure de la localisation ${loc} est un nombre positif ou nul.`);
    }
  }
  if (!Array.isArray(profil.armes) || profil.armes.some(a => typeof a !== 'string')) erreurs.push('Les armes du profil sont une liste d’ids.');
  for (const champ of ['resolution', 'destinMax', 'blessuresMaxFixe', 'critiquesMaxFixe', 'initiativeFixe']) {
    const v = profil[champ];
    // Absent (undefined) = vide : champ facultatif lu comme null, jamais requis (réserve v1).
    if (v !== null && v !== undefined && (!Number.isFinite(v) || v < 0)) erreurs.push(`Le champ ${champ} est un nombre positif ou nul, ou null.`);
  }
  // Champs facultatifs (I9+) : un champ absent (undefined) se lit comme vide — jamais requis et
  // jamais réécrit dans les données — et n'est validé que s'il est présent et rempli (réserve v1).
  if (profil.armureDes && !/^\d*d\d+$/.test(String(profil.armureDes))) {
    erreurs.push('Le dé d’armure (armureDes) est une expression comme « 1d5 » (trait Démon mineur, Core p. 351).');
  }
  const psyker = profil.psyker ?? null;
  if (psyker !== null && (typeof psyker !== 'object' || Array.isArray(psyker)
    || typeof psyker.assermente !== 'boolean' || !Array.isArray(psyker.pouvoirs)
    || psyker.pouvoirs.some(p => typeof p !== 'string'))) {
    erreurs.push('Le champ psyker est null ou `{ assermente, seuilWarpBonus, pouvoirs }`.');
  }
  const champForce = profil.champForce ?? null;
  if (champForce !== null && (typeof champForce !== 'object' || Array.isArray(champForce)
    || typeof champForce.actif !== 'boolean' || typeof champForce.horsService !== 'boolean')) {
    erreurs.push('Le champ champForce est null ou `{ id, nom, protection, overload, actif, horsService }` (p. 142).');
  }
  const bouclier = profil.bouclier ?? null;
  if (bouclier !== null && (typeof bouclier !== 'object' || Array.isArray(bouclier)
    || !Number.isFinite(bouclier.rating) || bouclier.rating < 0)) {
    erreurs.push('Le champ bouclier est null ou `{ nom, rating }` avec un rating positif ou nul (p. 141-142).');
  }
  const augmetiques = profil.augmetiques ?? [];
  if (!Array.isArray(augmetiques) || augmetiques.some(a => typeof a !== 'string')) erreurs.push('Les augmétiques du profil sont une liste d’ids.');
  const techThrall = profil.techThrall ?? false;
  if (typeof techThrall !== 'boolean') erreurs.push('Le champ techThrall est un booléen.');
  const rouleauConsacre = profil.rouleauConsacre ?? false;
  if (typeof rouleauConsacre !== 'boolean') erreurs.push('Le champ rouleauConsacre est un booléen (Rouleau consacré, IPG p. 95).');
  return erreurs;
}

function verifierArmes(reserve, profil) {
  for (const id of profil.armes ?? []) {
    if (!reserve.armes[id]) throw new RangeError(`L’arme « ${id} » de ${profil.nom} n’existe pas dans la réserve.`);
  }
}

export const trouverProfil = (reserve, id) => reserve.profils.find(p => p.id === id) ?? null;

export function ajouterProfil(reserve, donnees) {
  const profil = normaliserProfil(donnees);
  const erreurs = validerProfil(profil);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  const ids = reserve.profils.map(p => p.id);
  if (profil.id !== null && ids.includes(profil.id)) throw new RangeError(`Un profil porte déjà l’id « ${profil.id} ».`);
  profil.id = profil.id ?? idDepuisNom(profil.nom, ids);
  verifierArmes(reserve, profil);
  return { ...reserve, profils: [...reserve.profils, profil] };
}

/** Un PJ conserve son type même si son suivi n’a pas encore commencé. */
export function verifierTypePJ(ancien, kind) {
  if (ancien.kind === 'PJ' && kind !== 'PJ') throw new RangeError('Un PJ ne peut pas devenir un PNJ.');
}

/** Fusionne `changements` (les caractéristiques et les compétences se fusionnent une à une). L'id ne change pas. */
export function modifierProfil(reserve, id, changements) {
  const ancien = trouverProfil(reserve, id);
  if (!ancien) throw new RangeError(`Profil introuvable : ${id}.`);
  if (changements.id !== undefined && changements.id !== id) throw new RangeError('L’id d’un profil ne se modifie pas.');
  const profil = normaliserProfil({
    ...ancien, ...changements, id,
    carac: { ...ancien.carac, ...changements.carac },
    competences: { ...ancien.competences, ...changements.competences }
  });
  verifierTypePJ(ancien, profil.kind);
  const erreurs = validerProfil(profil);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  verifierArmes(reserve, profil);
  return { ...reserve, profils: reserve.profils.map(p => (p.id === id ? profil : p)) };
}

export function supprimerProfil(reserve, id) {
  if (!trouverProfil(reserve, id)) throw new RangeError(`Profil introuvable : ${id}.`);
  return { ...reserve, profils: reserve.profils.filter(p => p.id !== id) };
}

// ---------------------------------------------------------------------------
// Valeurs dérivées
// ---------------------------------------------------------------------------

/**
 * Valeurs dérivées d'un profil (p. 88, 317). Piège du Core Book : certains statblocks de PNJ impriment des
 * valeurs différentes de la formule PJ (ex. Enforcer p. 327 : Per 40 + Ag 30 mais Initiative 6 imprimée ;
 * Chaos Spawn p. 345 : 14 blessures imprimées au lieu de 28). Les champs `blessuresMaxFixe`,
 * `critiquesMaxFixe` et `initiativeFixe` priment alors sur la formule.
 */
export function valeursDerivees(profil) {
  const bonus = {};
  for (const c of CARACS) bonus[c] = bonusCarac(profil.carac?.[c]);
  return {
    bonus,
    blessuresMax: Math.max(0, (profil.blessuresMaxFixe ?? blessuresMax(profil.carac)) + sommeEffetsMission(profil, 'blessuresMax')),
    // Tech-thrall de rôle Troupe : blessures critiques = bonus d'E (Mechanicus Joueur p. 113).
    critiquesMax: profil.critiquesMaxFixe ?? critiquesMax(profil.carac, profil.role ?? 'pj', { techThrall: profil.techThrall === true }),
    initiative: profil.initiativeFixe ?? initiativeDe(profil.carac),
    armure: profil.armure ?? 0
  };
}

/**
 * Armure d'une localisation (p. 211, 316). Si `armure` est un nombre, cette valeur s'applique à toutes les
 * localisations (p. 316 : armure des PNJ simplifiée en une seule valeur) ; si c'est un objet, on lit la
 * localisation (`bras-g` → `brasG`, ou `bras` à défaut, idem pour les jambes), 0 si absente.
 */
export function armureDe(profil, localisation) {
  const cle = CLES_ARMURE[localisation];
  if (!cle) throw new RangeError(`Localisation inconnue : ${localisation}.`);
  const armure = profil.armure ?? 0;
  if (typeof armure === 'number') return armure;
  const generique = cle.startsWith('bras') ? 'bras' : cle.startsWith('jambe') ? 'jambe' : null;
  return nombreOuNull(armure[cle]) ?? (generique ? nombreOuNull(armure[generique]) : null) ?? 0;
}

/**
 * Seuil d'un test de compétence (p. 92, 316) : la valeur de la compétence, ou à défaut celle de la
 * compétence parente si le nom est « Parent (Spécialisation) », sinon la caractéristique de repli
 * (p. 316 : un PNJ sans la compétence utilise la caractéristique correspondante).
 */
export function seuilCompetence(profil, nomCompetence, caracFallback) {
  const c = profil.competences ?? {};
  const direct = nombreOuNull(valeurCompetence(c, nomCompetence));
  if (direct !== null) return direct;
  const m = String(nomCompetence).match(/^(.+)\s*\((.+)\)$/);
  if (m) {
    const parent = nombreOuNull(c[m[1].trim()]);
    if (parent !== null) return parent;
  }
  return nombreOuNull(profil.carac?.[caracFallback]) ?? 0;
}
