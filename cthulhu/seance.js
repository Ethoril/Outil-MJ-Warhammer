/**
 * Séance de L'Appel de Cthulhu 7e : état de jeu (réserve + rencontre), historique annuler / rétablir, sauvegarde dans la
 * base du jeu, fichier d'export et d'import. Sans DOM : un test sous Node la joue sur `fake-indexeddb`.
 */
import { lireIndexedDb } from '../js/core/persistence.js';
import { safeLocalStorage } from '../js/core/safe-storage.js';
import { JEUX } from '../js/core/jeux.js';
import { creerSeanceLocale } from '../js/core/seance-locale.js';
import { lireCompetences as lireCompetencesCommune, ecrireCompetences } from '../js/core/saisie-commune.js';
import { creerReserve, ajouterArme, ajouterProfil, supprimerProfil, valeursDerivees } from './profils.js';
import * as R from './rencontre.js';
import { reserveDeDepart, completerDepuisDepart } from './donnees-depart.js';

export const JEU = JEUX.find(jeu => jeu.id === 'cthulhu');
export const VERSION_ETAT = 1;
const CONTEXTE = 'local';

// ---------------------------------------------------------------------------
// État de départ, lecture d'une sauvegarde ou d'un fichier
// ---------------------------------------------------------------------------

export const etatDeDepart = () => ({ reserve: reserveDeDepart(), rencontre: null });

/**
 * Réserve relue pièce à pièce par les fonctions de `profils.js` : tout ce qui est invalide est refusé en français. Les copies
 * des armes et créatures de départ reçoivent d'abord les champs nés depuis leur enregistrement (`completerDepuisDepart`).
 */
export function reconstruireReserve(brute) {
  if (!brute || typeof brute !== 'object' || !Array.isArray(brute.profils) || !brute.armes || typeof brute.armes !== 'object') {
    throw new RangeError('La réserve de ce fichier est illisible.');
  }
  const complete = completerDepuisDepart(brute);
  let reserve = creerReserve();
  for (const arme of Object.values(complete.armes)) reserve = ajouterArme(reserve, arme);
  for (const profil of complete.profils) reserve = ajouterProfil(reserve, profil);
  return { ...reserve, armesProposees: complete.armesProposees };
}

export function verifierRencontre(rencontre) {
  if (rencontre === null || rencontre === undefined) return null;
  if (typeof rencontre !== 'object' || rencontre.version !== R.VERSION_RENCONTRE || !Array.isArray(rencontre.participants)
    || !Array.isArray(rencontre.ordre) || !Array.isArray(rencontre.journal) || !rencontre.armes || typeof rencontre.armes !== 'object') {
    throw new RangeError('La rencontre de ce fichier est illisible.');
  }
  return rencontre;
}

/** Le jeu d'où vient un fichier : un fichier de l'outil nomme son jeu ; une sauvegarde de Warhammer d'avant le chapeau n'en nomme aucun. */
export { FORMAT_FICHIER, VERSION_FICHIER, jeuDuFichier } from '../js/core/seance-locale.js';

/** Remplace un profil sans changer son rang ni son suivi : les compétences retirées du formulaire disparaissent. */
export function remplacerProfil(reserve, id, donnees) {
  const rang = reserve.profils.findIndex(profil => profil.id === id);
  if (rang < 0) throw new RangeError(`Profil introuvable : ${id}.`);
  const ancien = reserve.profils[rang];
  // Une Chance corrigée dans la fiche vaut aussi pour la suite de la partie.
  // Le formulaire la rend en texte (« 40 ») : comparer des nombres, et lire une case vidée comme « pas de correction ».
  const saisie = String(donnees.chance ?? '').trim();
  const chanceCorrigee = ancien.suivi && saisie !== '' && Number.isFinite(Number(saisie)) && Number(saisie) !== Number(ancien.chance);
  let suivi = chanceCorrigee ? { ...ancien.suivi, chance: Number(saisie) } : ancien.suivi;
  if (suivi && 'sortsMaitrises' in donnees) {
    const liste = Array.isArray(donnees.sortsMaitrises) ? [...new Set(donnees.sortsMaitrises.map(s => String(s ?? '').trim()).filter(Boolean))] : [];
    const { sortsMaitrises: _old, ...reste } = suivi;
    suivi = liste.length ? { ...reste, sortsMaitrises: liste } : reste;
  }
  const avec = ajouterProfil(supprimerProfil(reserve, id), { ...donnees, id, suivi });
  const profils = avec.profils.slice(0, -1);
  profils.splice(rang, 0, avec.profils.at(-1));
  return { ...avec, profils };
}

const entierBorne = (libelle, valeur, max) => {
  const n = String(valeur ?? '').trim() === '' ? NaN : Number(valeur);
  if (!Number.isInteger(n) || n < 0 || n > max) throw new RangeError(`${libelle} : un nombre entier de 0 à ${max} est attendu.`);
  return n;
};

const ETATS_SUIVI = ['actif', 'inconscient', 'mourant', 'mort'];

/**
 * Correction à la main, par le Gardien, de ce qu'un investigateur garde entre deux rencontres. L'outil n'applique aucune
 * règle de réveil ni de guérison : il enregistre la décision. `changements` : { pv, chance, etat, blessureGrave, folie }.
 */
export function corrigerSuivi(reserve, id, changements) {
  const profil = reserve.profils.find(p => p.id === id);
  if (!profil?.suivi) throw new RangeError('Aucun suivi à corriger pour ce profil.');
  const suivi = { ...profil.suivi };
  if ('pv' in changements) suivi.pv = entierBorne('PV', changements.pv, valeursDerivees(profil).pvMax);
  if ('pm' in changements) {
    const n = String(changements.pm ?? '').trim() === '' ? NaN : Number(changements.pm);
    if (!Number.isInteger(n) || n < 0) throw new RangeError('PM : un nombre entier positif ou nul est attendu.');
    suivi.pm = n;
  }
  if ('chance' in changements) suivi.chance = entierBorne('Chance', changements.chance, 99);
  if ('etat' in changements) {
    if (!ETATS_SUIVI.includes(changements.etat)) throw new RangeError(`État inconnu : ${changements.etat}.`);
    suivi.etat = changements.etat;
  }
  if ('blessureGrave' in changements) suivi.blessureGrave = changements.blessureGrave === true;
  if ('folie' in changements) suivi.folie = changements.folie || null;
  // À 0 PV on est inconscient ou mourant (voir `appliquerBlessure`, regles.js) : un « actif » à 0 PV jouerait son tour.
  if (suivi.etat === 'actif' && suivi.pv === 0) throw new RangeError('À 0 PV, un investigateur ne peut pas être actif : rendez-lui d’abord des PV.');
  return { ...reserve, profils: reserve.profils.map(p => (p.id === id ? { ...p, suivi } : p)) };
}

/** « Esquive 40 » ou « Esquive : 40 », une compétence par ligne (lecture commune, js/core/saisie-commune.js). */
export const lireCompetences = texte => lireCompetencesCommune(texte, { exemple: 'Esquive 40' });
export { ecrireCompetences };

// ---------------------------------------------------------------------------
// Séance : état, historique, sauvegarde, fichiers
// ---------------------------------------------------------------------------

/**
 * `indexedDB` et `stockage` sont injectables (tests). `surSauvegarde(erreur | null)` est appelé après chaque écriture.
 * L'état est `{ reserve, rencontre }` ; chaque changement passe par `agir` et se retrouve dans l'historique.
 */
export function creerSeance({ indexedDB = lireIndexedDb(), stockage = safeLocalStorage(), maintenant = () => Date.now(), surSauvegarde = () => {} } = {}) {
  function lireInstantane(brut) {
    if (!brut || typeof brut !== 'object' || brut.version !== VERSION_ETAT) throw new RangeError('La sauvegarde est d’une version inconnue.');
    return { reserve: reconstruireReserve(brut.reserve), rencontre: verifierRencontre(brut.rencontre) };
  }

  const { seance } = creerSeanceLocale({
    indexedDB, jeu: JEU, contexte: CONTEXTE, version: VERSION_ETAT, etatInitial: etatDeDepart, lireInstantane,
    partDurable: etat => ({ reserve: etat.reserve, rencontre: etat.rencontre }),
    memeEtat: (avant, apres) => apres.reserve === avant.reserve && apres.rencontre === avant.rencontre,
    bilanImport: etat => ({ profils: etat.reserve.profils.length, armes: Object.keys(etat.reserve.armes).length, rencontre: etat.rencontre !== null }),
    maintenant, surSauvegarde
  });

  return Object.assign(seance, {
    /** Préférences de l'écran : clés préfixées par celui du jeu, jamais d'autres. */
    preference(nom) {
      try { return stockage?.getItem(`${JEU.prefixe}${nom}`) ?? null; } catch { return null; }
    },
    definirPreference(nom, valeur) {
      try { stockage?.setItem(`${JEU.prefixe}${nom}`, String(valeur)); } catch { /* stockage refusé : la préférence ne sera pas gardée */ }
    }
  });
}
