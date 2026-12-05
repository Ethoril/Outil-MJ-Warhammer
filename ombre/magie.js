/**
 * Moteur de magie de L'Ombre du Seigneur Démon (moteur pur).
 * Module autonome et pur : aucun module externe requis, aucun accès au DOM, aucun hasard —
 * les dés (d6 de la magie noire) sont toujours passés en paramètre par l'appelant.
 *
 * Toutes les fonctions renvoient une NOUVELLE donnée et ne modifient jamais l'entrée reçue.
 *
 * Source : L'Ombre du Seigneur Démon, livre de base (LDB), qui fait foi. Les commentaires citent
 * la page imprimée du livre (page du PDF = page imprimée + 2 pour les livres reliés).
 */

// ---------------------------------------------------------------------------
// Traditions (LDB p. 111 ; Philosophie occulte p. 6 ; Arcanes p. 132)
// ---------------------------------------------------------------------------

const T = (id, libelle, attribut, magieNoire = false, livre = 'LDB', page = 111) =>
  Object.freeze({ id, libelle, attribut, magieNoire, livre, page });

/**
 * Les 43 traditions de la magie, chacune avec son attribut de lancement ('intellect' ou
 * 'volonte') et son livre d'origine : les 31 du livre de base (LDB, p. 111), les 11
 * ajoutées par Philosophie occulte (PHI, p. 6) et la tradition mineure du Sang (ARC,
 * p. 132 ; attribut au choix du lanceur : Intellect ou Volonté, d’où `attribut: null`).
 * La magie noire (`magieNoire: true`) : Interdit, Malédiction, Nécromancie (LDB p. 111) ;
 * Démence, Démonologie, Mort (PHI p. 6).
 */
export const TRADITIONS = Object.freeze([
  T('arcanique', 'Arcanique', 'intellect'),
  T('combat', 'Combat', 'intellect'),
  T('divination', 'Divination', 'intellect'),
  T('enchantement', 'Enchantement', 'intellect'),
  T('illusion', 'Illusion', 'intellect'),
  T('interdit', 'Interdit', 'intellect', true),
  T('invocation', 'Invocation', 'intellect'),
  T('malediction', 'Malédiction', 'intellect', true),
  T('necromancie', 'Nécromancie', 'intellect', true),
  T('ombre', 'Ombre', 'intellect'),
  T('protection', 'Protection', 'intellect'),
  T('runique', 'Runique', 'intellect'),
  T('technomancie', 'Technomancie', 'intellect'),
  T('telepathie', 'Télépathie', 'intellect'),
  T('teleportation', 'Téléportation', 'intellect'),
  T('temps', 'Temps', 'intellect'),
  T('air', 'Air', 'volonte'),
  T('alteration', 'Altération', 'volonte'),
  T('celeste', 'Céleste', 'volonte'),
  T('chant', 'Chant', 'volonte'),
  T('chaos', 'Chaos', 'volonte'),
  T('destruction', 'Destruction', 'volonte'),
  T('eau', 'Eau', 'volonte'),
  T('feu', 'Feu', 'volonte'),
  T('nature', 'Nature', 'volonte'),
  T('primordiale', 'Primordiale', 'volonte'),
  T('tempete', 'Tempête', 'volonte'),
  T('terre', 'Terre', 'volonte'),
  T('theurgie', 'Théurgie', 'volonte'),
  T('transformation', 'Transformation', 'volonte'),
  T('vie', 'Vie', 'volonte'),
  // Nouvelles traditions de Philosophie occulte (PHI p. 6)
  T('alchimie', 'Alchimie', 'intellect', false, 'PHI', 6),
  T('convocation', 'Convocation', 'intellect', false, 'PHI', 6),
  T('demence', 'Démence', 'intellect', true, 'PHI', 6),
  T('demonologie', 'Démonologie', 'intellect', true, 'PHI', 6),
  T('feerie', 'Féérie', 'intellect', false, 'PHI', 6),
  T('ame', 'Âme', 'volonte', false, 'PHI', 6),
  T('metal', 'Métal', 'volonte', false, 'PHI', 6),
  T('mort', 'Mort', 'volonte', true, 'PHI', 6),
  T('ordre', 'Ordre', 'volonte', false, 'PHI', 6),
  T('spiritualisme', 'Spiritualisme', 'volonte', false, 'PHI', 6),
  T('telekinesie', 'Télékinésie', 'volonte', false, 'PHI', 6),
  // Tradition mineure de Sang (ARC p. 132) : lancée avec l’Intellect ou la Volonté au choix
  T('sang', 'Sang', null, false, 'ARC', 132)
]);

/** Retrouve une tradition par son id ; null si l'id est inconnu (LDB p. 111 ; PHI p. 6 ; ARC p. 132). */
export function traditionDe(id) {
  return TRADITIONS.find((t) => t.id === id) || null;
}

// ---------------------------------------------------------------------------
// Apprentissage et utilisations (p. 111-112 ; Philosophie occulte p. 7)
// ---------------------------------------------------------------------------

/**
 * Table des utilisations par Puissance (0-10) et rang du sort (0-10) (p. 112 ;
 * même table dans Philosophie occulte p. 7).
 */
const UTILISATIONS = Object.freeze([
  Object.freeze([1]),
  Object.freeze([2, 1]),
  Object.freeze([3, 2, 1]),
  Object.freeze([4, 2, 1, 1]),
  Object.freeze([5, 2, 2, 1, 1]),
  Object.freeze([6, 3, 2, 2, 1, 1]),
  Object.freeze([7, 3, 2, 2, 2, 1, 1]),
  Object.freeze([8, 3, 2, 2, 2, 1, 1, 1]),
  Object.freeze([9, 3, 3, 2, 2, 2, 1, 1, 1]),
  Object.freeze([10, 3, 3, 3, 2, 2, 1, 1, 1, 1]),
  Object.freeze([11, 3, 3, 3, 3, 2, 1, 1, 1, 1, 1])
]);

/**
 * Utilisations d'un sort selon la Puissance du lanceur (0-10) et le rang du sort (0-10)
 * (p. 112 ; Philosophie occulte p. 7) ; hors table : 0. RangeError hors de 0-10.
 */
export function utilisationsParRang(puissance, rang) {
  const p = puissance === null || puissance === undefined || puissance === '' ? NaN : Number(puissance);
  const r = rang === null || rang === undefined || rang === '' ? NaN : Number(rang);
  if (!Number.isInteger(p) || p < 0 || p > 10) throw new RangeError(`Puissance hors de 0-10 : ${puissance}`);
  if (!Number.isInteger(r) || r < 0 || r > 10) throw new RangeError(`Rang hors de 0-10 : ${rang}`);
  return UTILISATIONS[p][r] ?? 0; // '—' de la table = 0 utilisation (p. 112)
}

/** Un sort peut être appris quand son rang est inférieur ou égal à la Puissance (p. 111). */
export function peutApprendre(puissance, rang) {
  return (Number(rang) || 0) <= (Number(puissance) || 0);
}

/**
 * Réserve d'utilisations d'un personnage connaissant `sorts` (`[{ id, rang }]`) avec la
 * Puissance donnée (p. 112) : chaque sort connu a ses propres utilisations.
 * Exemple du livre : Puissance 2, deux sorts de rang 0, un de rang 1, un de rang 2 -> 3, 3, 2, 1 (p. 112).
 */
export function creerReserve(sorts, puissance) {
  const reserve = {};
  for (const s of Array.isArray(sorts) ? sorts : []) {
    if (s && s.id !== undefined && s.id !== null) reserve[s.id] = utilisationsParRang(puissance, s.rang);
  }
  return reserve;
}

/**
 * Dépense une utilisation d'un sort de la réserve, sans jamais modifier la réserve reçue.
 * Retourne `{ ok: true, reserve }` (nouvelle réserve) ou `{ ok: false, raison, reserve }` ;
 * raisons : 'sort-inconnu', 'plus-d-utilisation' (0 utilisation restante, p. 112).
 */
function depenserUtilisation(reserve, sortId) {
  const r = reserve || {};
  if (!Object.prototype.hasOwnProperty.call(r, sortId)) {
    return { ok: false, raison: 'sort-inconnu', reserve: r };
  }
  const restantes = Number(r[sortId]) || 0;
  if (restantes <= 0) return { ok: false, raison: 'plus-d-utilisation', reserve: r }; // p. 112 : plus d'utilisation, plus de lancement
  return { ok: true, reserve: { ...r, [sortId]: restantes - 1 } };
}

/**
 * Lance un sort (p. 112) : dépense une utilisation de ce sort dans la réserve.
 * Retourne `{ ok: true, reserve }` ou `{ ok: false, raison, reserve }`.
 */
export function lancerSort(reserve, sortId) {
  return depenserUtilisation(reserve, sortId); // p. 112
}

/**
 * Sacrifice (p. 115) : dépense une utilisation du sort sacrifié.
 * Retourne `{ ok: true, reserve }` ou `{ ok: false, raison, reserve }`.
 */
export function sacrifierSort(reserve, sortId) {
  return depenserUtilisation(reserve, sortId); // p. 115
}

/** Après un repos, toutes les utilisations reviennent (p. 112). */
export function regagnerApresRepos(sorts, puissance) {
  return creerReserve(sorts, puissance); // p. 112
}

// ---------------------------------------------------------------------------
// Seuil d'un sort et cible (p. 112, p. 114)
// ---------------------------------------------------------------------------

/**
 * Seuil du jet d'un sort contre une cible (p. 112, p. 114) :
 * - sort d'attaque (`type: 'attaque'`) : jet contre la Défense (`contre: 'defense'`, défaut)
 *   ou l'attribut nommé de la cible (p. 114) ; valeur absente chez la cible -> `seuil: null` ;
 * - sort utilitaire (`type: 'utilitaire'`) sur une cible non consentante (`consentante: false`) :
 *   jet d'attaque de l'attribut de la tradition contre l'Agilité de la cible (p. 112) ;
 * - sinon (cible consentante ou autre type) : aucun jet.
 * Retourne `{ jet, seuil }`.
 */
export function seuilDuSort(sort = {}, cible = {}, options = {}) {
  const c = cible || {};
  const s = sort || {};
  const valeur = (v) => (v === undefined || v === null ? null : v);
  // p. 217 : une créature sans un attribut (« — ») est immunisée contre les effets qui le ciblent
  const ATTR = ['force', 'agilite', 'intellect', 'volonte'];
  if (s.type === 'attaque') {
    const contre = s.contre || 'defense'; // p. 114 : Défense ou l'attribut nommé
    if (ATTR.includes(contre) && valeur(c[contre]) === null) return { jet: false, seuil: null, immunise: true };
    return { jet: true, seuil: valeur(c[contre]) };
  }
  if (s.type === 'utilitaire' && options && options.consentante === false) {
    if (valeur(c.agilite) === null) return { jet: false, seuil: null, immunise: true };
    return { jet: true, seuil: valeur(c.agilite) }; // p. 112 : contre l'Agilité de la cible non consentante
  }
  return { jet: false, seuil: null };
}

// ---------------------------------------------------------------------------
// Magie noire : Corruption et Folie (p. 111, p. 35)
// ---------------------------------------------------------------------------

/** Découvrir une tradition de magie noire coûte 1 Corruption (p. 111) ; 0 sinon. */
export function corruptionDecouverte(traditionId) {
  const t = traditionDe(traditionId);
  return t && t.magieNoire ? 1 : 0; // p. 111
}

/**
 * Apprendre un sort de magie noire (p. 111) : 1d6, et 1 Corruption si le résultat est
 * strictement inférieur au « nombre total de sorts de magie noire que vous avez appris »,
 * celui qu'on vient d'apprendre compris (`totalSortsNoirsAppris`, passé par l'appelant).
 */
export function corruptionApprentissage(d6, totalSortsNoirsAppris) {
  const n = Number(d6);
  if (d6 === null || d6 === undefined || d6 === '' || !Number.isInteger(n) || n < 1 || n > 6) throw new RangeError(`d6 attendu (1-6), reçu : ${d6}`);
  return (Number(d6) || 0) < (Number(totalSortsNoirsAppris) || 0) ? 1 : 0; // p. 111
}

/**
 * Avantages contre la Folie (p. 35, p. 111) : chaque sort de magie noire appris donne 1 avantage
 * pour résister à un gain de Folie. `traditions` : ids des traditions des sorts appris ;
 * absent -> 0.
 */
export function avantagesContreFolie(traditions) {
  if (!Array.isArray(traditions)) return 0;
  return traditions.filter((id) => {
    const t = traditionDe(id);
    return t !== null && t.magieNoire === true;
  }).length;
}

// ---------------------------------------------------------------------------
// Concentration (p. 48-49, p. 113)
// ---------------------------------------------------------------------------

/**
 * Démarre une Concentration (p. 48, p. 113) : l'effet dure normalement 1 round, c'est-à-dire
 * jusqu'à la fin du round suivant -> `finRound = debutRound + 1`.
 * Retourne `{ debutRound, maxRounds, finRound, finie: false }`.
 */
export function debutConcentration({ debutRound = 0, maxRounds = null } = {}) {
  const debut = Number(debutRound) || 0;
  // durée maximale en rounds ; absente : pas de plafond (null)
  const max = maxRounds === null || maxRounds === undefined || maxRounds === '' ? null : Number(maxRounds);
  return { debutRound: debut, maxRounds: max, finRound: debut + 1, finie: false }; // p. 48, p. 113
}

/**
 * Action Concentrer (p. 48, p. 113) : prolonge la Concentration jusqu'à la fin du prochain
 * round (`finRound = roundCourant + 1`), sans dépasser la durée maximale
 * (`debutRound + maxRounds`). Retourne un NOUVEL effet, l'effet reçu est inchangé.
 */
export function seConcentrer(effet, roundCourant) {
  const e = effet || {};
  if (e.finie) return { ...e }; // une Concentration perdue ne se prolonge pas
  const plafond = e.maxRounds === null || e.maxRounds === undefined ? Infinity : (Number(e.debutRound) || 0) + Number(e.maxRounds); // p. 113 : durée maximale
  const fin = Math.min((Number(roundCourant) || 0) + 1, plafond);
  return { ...e, finRound: Math.max(Number(e.finRound) || 0, fin) }; // se concentrer ne raccourcit jamais l'effet
}

/**
 * Dégâts ou Folie pendant la Concentration (p. 49) : test de Volonté ; en cas d'échec,
 * la Concentration cesse (`finie: true`). `options.volonteReussie` : true si le test est réussi.
 * Retourne un NOUVEL effet, l'effet reçu est inchangé.
 */
export function perdreConcentration(effet, { volonteReussie = false } = {}) {
  const e = effet || {};
  return { ...e, finie: e.finie === true || !volonteReussie }; // p. 49 ; une Concentration perdue ne revient pas
}

// ---------------------------------------------------------------------------
// Non-cumul des sorts sur une cible (p. 115)
// ---------------------------------------------------------------------------

/**
 * Applique un sort sur une cible (p. 115) : le même sort ne se cumule pas, le plus récent
 * remplace l'ancien (même `sortId`) ; les sorts différents se cumulent.
 * Retourne la NOUVELLE liste des effets actifs ; la liste reçue est inchangée.
 */
export function appliquerSortSurCible(actifs, effet) {
  const liste = Array.isArray(actifs) ? actifs : [];
  const e = effet || {};
  const i = liste.findIndex((x) => x && x.sortId === e.sortId);
  if (i === -1) return [...liste, { ...e }]; // p. 115 : sorts différents, on cumule
  const res = liste.slice();
  res[i] = { ...e }; // p. 115 : le plus récent remplace l'ancien
  return res;
}

// ---------------------------------------------------------------------------
// Auras (donnée des sorts et talents)
// ---------------------------------------------------------------------------

/**
 * Rayon d'une aura en mètres. `aura.rayonM` : nombre fixe de mètres, ou formule
 * `{ facteurPuissance, plus }` (facteur x Puissance + plus, ex. Éclat sanctifié p. 72 :
 * deux fois la Puissance), ou `{ rangPlus }` (rang du sort + rangPlus, ex. Présence fatale).
 * Aura ou rayon absent -> null (pas d'aura).
 */
export function rayonAura(aura, { puissance = 0, rang = 0 } = {}) {
  if (!aura || aura.rayonM === null || aura.rayonM === undefined) return null;
  const rm = aura.rayonM;
  if (typeof rm === 'number') return rm;
  if (typeof rm === 'object') {
    if (typeof rm.rangPlus === 'number') return (Number(rang) || 0) + rm.rangPlus;
    const facteur = typeof rm.facteurPuissance === 'number' ? rm.facteurPuissance : 0;
    const plus = typeof rm.plus === 'number' ? rm.plus : 0;
    return facteur * (Number(puissance) || 0) + plus;
  }
  return null;
}
