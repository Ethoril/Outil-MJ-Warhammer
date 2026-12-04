/**
 * Moteur de round de L'Ombre du Seigneur Démon (moteur pur).
 * Module autonome et pur : le seul import autorisé est './regles.js', aucun accès au DOM,
 * aucun hasard — les dés (1d3 des actions épiques) sont passés en paramètre par l'appelant.
 *
 * L'état d'un round est une donnée JSON sérialisable :
 * `{ numero, phase, surpris, actionsEpiques, toursJoues, declenchees }`.
 * Toutes les fonctions renvoient un NOUVEL état et ne modifient jamais l'état reçu.
 *
 * Source : L'Ombre du Seigneur Démon, livre de base (LDB), qui fait foi. Les commentaires citent
 * la page imprimée du livre (page du PDF = page imprimée + 2 pour les livres reliés).
 */
import { peutAgir, peutSeDeplacer, toursLentsSeulement } from './regles.js';

// ---------------------------------------------------------------------------
// Phases du round (p. 46)
// ---------------------------------------------------------------------------

/**
 * Les cinq phases d'un round, dans l'ordre (p. 46) : tours rapides des PJ, tours rapides
 * des créatures du MJ, tours lents des PJ, tours lents des créatures du MJ, fin de round.
 */
export const PHASES = Object.freeze(['rapide-pj', 'rapide-mj', 'lent-pj', 'lent-mj', 'fin-de-round']);

/** Un round dure 10 s : six rounds par minute (p. 31, p. 46 ; arbitrage du MJ du 04/12). */
export const ROUNDS_PAR_MINUTE = Object.freeze(6);

/** Copie profonde d'une donnée JSON (l'état reste sérialisable et jamais partagé après copie). */
const copier = (x) => JSON.parse(JSON.stringify(x));

/**
 * Caractéristiques d'une phase : `{ type, camp }` — `type` 'rapide' ou 'lent', `camp` 'pj' ou 'mj'
 * (les créatures dont le camp n'est pas 'pj' jouent dans les phases '-mj', p. 46).
 * Retourne null pour 'fin-de-round' : personne n'y choisit de tour (p. 46).
 */
function infosPhase(phase) {
  if (phase === 'rapide-pj') return { type: 'rapide', camp: 'pj' };
  if (phase === 'rapide-mj') return { type: 'rapide', camp: 'mj' };
  if (phase === 'lent-pj') return { type: 'lent', camp: 'pj' };
  if (phase === 'lent-mj') return { type: 'lent', camp: 'mj' };
  return null;
}

/**
 * Démarre un nouveau round (p. 46) : numero 1 par défaut, phase 'rapide-pj', personne n'a joué.
 * `options` : `{ numero, surpris, actionsEpiques }` —
 * - `surpris` : ids des créatures surprises, qui ne jouent pas au premier round (p. 46) ;
 * - `actionsEpiques` : `{ id: n }` actions épiques attribuées pour ce round (tirées en fin de
 *   round précédent, p. 247).
 * `participants` décrit les créatures du combat ; elles sont aussi passées à
 * `participantsAttendus` à chaque phase.
 */
/** Nombre d'actions épiques lisible : entier ≥ 0, sinon absent (la créature joue alors un tour normal). */
function nombreActions(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : undefined;
}

export function nouveauRound(participants = [], options = {}) {
  const epiques = {};
  for (const [id, v] of Object.entries(options.actionsEpiques || {})) {
    const n = nombreActions(v);
    if (n !== undefined) epiques[id] = n;
  }
  const numero = Number(options.numero);
  return {
    numero: Number.isInteger(numero) && numero >= 1 ? numero : 1,
    phase: PHASES[0], // 'rapide-pj' (p. 46)
    surpris: Array.isArray(options.surpris) ? [...new Set(options.surpris)] : [],
    actionsEpiques: epiques,
    toursJoues: {}, // id -> liste des types de tour déjà joués ce round
    declenchees: {} // id -> nombre d'actions déclenchées déjà utilisées ce round
  };
}

/**
 * Peut-on choisir un tour pour cette créature maintenant ?
 * Retourne `{ ok: true }` ou `{ ok: false, raison }`, raisons vérifiées dans l'ordre :
 * 'adversaire-epique' (p. 247), 'pas-sa-phase' (p. 46), 'deja-joue' (p. 46),
 * 'surpris' (p. 46), 'contraint' (p. 41), 'incapable' (p. 41-42), 'ralenti' (p. 42).
 * `type` : 'rapide' (seulement en phase 'rapide-*') ou 'lent' (seulement en phase 'lent-*').
 */
export function peutChoisir(etat, creature, type) {
  const id = creature.id;
  // p. 247 : un Adversaire épique doté d'un nombre d'actions épiques pour ce round ne choisit
  // aucun tour, il dépense ses actions épiques à la place
  const actionsEpiques = (etat.actionsEpiques || {})[id];
  if (creature.adversaireEpique === true && typeof actionsEpiques === 'number') {
    return { ok: false, raison: 'adversaire-epique' };
  }
  // p. 46 : les PJ ('camp: pj') jouent dans les phases '-pj', les autres dans les phases '-mj' ;
  // un tour rapide seulement en phase 'rapide-*', un tour lent seulement en phase 'lent-*'
  const infos = infosPhase(etat.phase);
  if (!infos || infos.type !== type || (infos.camp === 'pj') !== (creature.camp === 'pj')) {
    return { ok: false, raison: 'pas-sa-phase' };
  }
  // p. 46 : un seul tour par round ; p. 218 (Deux têtes) : un rapide ET un lent
  const joues = (etat.toursJoues || {})[id] || [];
  if (joues.includes(type) || (creature.deuxTetes !== true && joues.length > 0)) {
    return { ok: false, raison: 'deja-joue' };
  }
  // p. 46 : les créatures surprises ne prennent pas de tour au premier round seulement
  if ((Number(etat.numero) || 1) <= 1 && (etat.surpris || []).includes(id)) {
    return { ok: false, raison: 'surpris' };
  }
  const afflictions = creature.afflictions || [];
  if (afflictions.includes('contraint')) return { ok: false, raison: 'contraint' }; // p. 41
  // p. 41-42 : qui ne peut ni agir ni se déplacer ne choisit pas de tour
  if (!peutAgir(afflictions) && !peutSeDeplacer(afflictions)) {
    return { ok: false, raison: 'incapable' };
  }
  if (toursLentsSeulement(afflictions) && type !== 'lent') return { ok: false, raison: 'ralenti' }; // p. 42
  return { ok: true };
}

/**
 * Choisit un tour pour la créature (p. 46).
 * Retourne `{ ok: true, etat }` avec un NOUVEL état, ou `{ ok: false, raison, etat }`
 * (état inchangé) si `peutChoisir` refuse.
 */
export function choisirTour(etat, creature, type) {
  const avis = peutChoisir(etat, creature, type);
  if (!avis.ok) return { ok: false, raison: avis.raison, etat };
  const nouveau = copier(etat);
  const joues = [...((etat.toursJoues || {})[creature.id] || []), type];
  nouveau.toursJoues = { ...(etat.toursJoues || {}), [creature.id]: joues };
  return { ok: true, etat: nouveau };
}

/**
 * Ids des participants dont on attend un tour dans la phase courante (p. 46) : ceux pour qui
 * `peutChoisir` est ok avec le type de la phase, dans l'ordre de la liste. Vide en 'fin-de-round'.
 */
export function participantsAttendus(etat, participants = []) {
  const infos = infosPhase(etat.phase);
  if (!infos) return [];
  return (participants || [])
    .filter((p) => p && p.id !== undefined && p.id !== null && peutChoisir(etat, p, infos.type).ok)
    .map((p) => p.id);
}

/**
 * Passe à la phase suivante (p. 46) et retourne un NOUVEL état ;
 * retourne null après 'fin-de-round'.
 */
export function phaseSuivante(etat) {
  const i = PHASES.indexOf(etat.phase);
  if (i === -1 || i === PHASES.length - 1) return null;
  const nouveau = copier(etat);
  nouveau.phase = PHASES[i + 1];
  return nouveau;
}

// ---------------------------------------------------------------------------
// Actions déclenchées (p. 49)
// ---------------------------------------------------------------------------

/**
 * Utilise une action déclenchée (p. 49) : une seule par round et par créature, deux avec
 * Deux têtes (p. 218) ; remise à zéro au round suivant. Utilisable dans n'importe quelle phase.
 * Retourne `{ ok: true, etat }` ou `{ ok: false, raison, etat }` — 'incapable' si la créature
 * ne peut pas agir (p. 41-42), 'deja-utilisee' si son quota du round est épuisé (p. 49).
 */
/** Créature surprise au premier round : ni action ni déplacement (p. 42, p. 46). */
const surpriseCeRound = (etat, id) => (Number(etat.numero) || 1) <= 1 && (etat.surpris || []).includes(id);

export function utiliserDeclenchee(etat, creature) {
  if (surpriseCeRound(etat, creature.id)) return { ok: false, raison: 'surpris', etat }; // p. 42
  const afflictions = creature.afflictions || [];
  if (!peutAgir(afflictions)) return { ok: false, raison: 'incapable', etat }; // p. 41-42, p. 49
  const max = creature.deuxTetes === true ? 2 : 1; // p. 49 ; deux avec Deux têtes (p. 218)
  const utilisees = (etat.declenchees || {})[creature.id] || 0;
  if (utilisees >= max) return { ok: false, raison: 'deja-utilisee', etat }; // p. 49
  const nouveau = copier(etat);
  nouveau.declenchees = { ...(etat.declenchees || {}), [creature.id]: utilisees + 1 };
  return { ok: true, etat: nouveau };
}

// ---------------------------------------------------------------------------
// Adversaire épique (p. 247, Mégère ; Gorgone p. 237)
// ---------------------------------------------------------------------------

/**
 * Tirage des actions épiques d'un Adversaire épique pour le round suivant (p. 247) :
 * 1d3 + 1 actions. Le dé est passé en paramètre ; RangeError hors de 1-3.
 */
export function tirerActionsEpiques(d3) {
  const n = Number(d3);
  if (!Number.isInteger(n) || n < 1 || n > 3) throw new RangeError(`1d3 attendu (1-3), reçu : ${d3}`);
  return n + 1; // p. 247 : 1d3 + 1
}

/**
 * Dépense une action épique (p. 247), dans n'importe quelle phase, avant les PJ compris.
 * Retourne `{ ok: true, etat, restantes }` (restantes après la dépense) ou
 * `{ ok: false, raison: 'plus-d-action', restantes: 0, etat }` quand il n'en reste plus.
 */
export function utiliserActionEpique(etat, creature) {
  const reste = (etat.actionsEpiques || {})[creature.id] ?? 0;
  if (surpriseCeRound(etat, creature.id)) return { ok: false, raison: 'surpris', restantes: reste, etat }; // p. 42
  // « au cours de n'importe quel tour » (p. 247) : la fin de round n'est pas un tour
  if (etat.phase === 'fin-de-round') return { ok: false, raison: 'pas-sa-phase', restantes: reste, etat };
  if (!peutAgir(creature.afflictions || [])) return { ok: false, raison: 'incapable', restantes: (etat.actionsEpiques || {})[creature.id] ?? 0, etat }; // p. 41-42
  const dispo = (etat.actionsEpiques || {})[creature.id];
  if (typeof dispo !== 'number' || dispo <= 0) {
    return { ok: false, raison: 'plus-d-action', restantes: 0, etat }; // p. 247
  }
  const nouveau = copier(etat);
  nouveau.actionsEpiques = { ...(etat.actionsEpiques || {}), [creature.id]: dispo - 1 };
  return { ok: true, etat: nouveau, restantes: dispo - 1 };
}

// ---------------------------------------------------------------------------
// Durées des effets (p. 46, p. 113 ; 1 min = 6 rounds, arbitrage du MJ du 04/12)
// ---------------------------------------------------------------------------

/**
 * Round de FIN d'un effet, c'est-à-dire le round à la fin duquel il cesse (p. 46, p. 113) :
 * - `duree: { type: 'fin-du-round' }` : fin du round de lancement -> `debutRound` ;
 * - `duree: { type: 'rounds', n }` : n rounds après le lancement -> `debutRound + n` ;
 * - `duree: { type: 'minutes', n }` : n minutes après -> `debutRound + 6n` (p. 31, p. 46) ;
 * - autre (`'permanent'`, etc.) : pas de fin en rounds -> null.
 */
export function finEffet({ debutRound = 0, duree = null } = {}) {
  const entier = (n) => (Number.isInteger(Number(n)) && Number(n) >= 0 ? Number(n) : null);
  const debut = Number(debutRound) || 0;
  if (!duree || typeof duree !== 'object') return null;
  if (duree.type === 'fin-du-round') return debut; // p. 113 : « jusqu'à la fin du round »
  if (duree.type === 'rounds') return entier(duree.n) === null ? null : debut + entier(duree.n); // p. 113 : « 1 round »
  if (duree.type === 'minutes') return entier(duree.n) === null ? null : debut + ROUNDS_PAR_MINUTE * entier(duree.n); // p. 113 : « 1 min » = 6 rounds (p. 31, p. 46)
  return null; // sans fin en rounds (p. 113 : « permanent »)
}

/**
 * L'effet est-il expiré au round `numeroRound` (p. 46) ? Vrai quand le round courant atteint
 * le round de fin calculé par `finEffet` ; faux si l'effet n'a pas de fin en rounds (null).
 */
export function effetExpire(effet, numeroRound) {
  const fin = finEffet(effet || {});
  if (fin === null) return false;
  return (Number(numeroRound) || 0) >= fin;
}

// ---------------------------------------------------------------------------
// Fin de round (p. 46)
// ---------------------------------------------------------------------------

/**
 * Ordre de résolution des effets en fin de round (p. 46) : les effets des PJ
 * (`camp: 'pj'`) d'abord, puis ceux des autres créatures, ordre conservé dans chaque camp.
 * Retourne [] si `effets` est absent.
 */
export function ordreFinDeRound(effets) {
  const liste = Array.isArray(effets) ? effets : [];
  return [
    ...liste.filter((e) => e && e.camp === 'pj'),
    ...liste.filter((e) => e && e.camp !== 'pj')
  ];
}
