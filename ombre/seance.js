/**
 * Séance de L'Ombre du Seigneur Démon (lot O6d du chantier multi-jeux) : état de jeu (réserve + rencontre),
 * historique annuler / rétablir, sauvegarde dans la base du jeu, fichier d’export et d’import.
 * Module pur, sans DOM : un test sous Node le joue sur `fake-indexeddb` ; l’interface arrive dans un lot suivant.
 *
 * Imports : uniquement `ombre/` et les modules communs du chapeau (liste gardée par
 * tests/unit/chapeau/modules-communs.test.mjs). Rien de Warhammer, de Cthulhu ni d’Imperium.
 * Le nom de la base et le préfixe des clés viennent du registre `js/core/jeux.js` : aucune base
 * ni clé `wfrp*` ni `cthulhu.*` n’est lue, écrite ni supprimée.
 */
import { lireIndexedDb } from '../js/core/persistence.js';
import { creerSeanceLocale } from '../js/core/seance-locale.js';
import { safeLocalStorage } from '../js/core/safe-storage.js';
import { JEUX } from '../js/core/jeux.js';
import { creerReserve, ajouterProfil } from './profils.js';
import { ARMURES } from './regles.js';
import * as R from './rencontre.js';
import { reserveDeDepart } from './donnees-depart.js';

export const JEU = JEUX.find(jeu => jeu.id === 'ombre');
export const VERSION_ETAT = 1;
const CONTEXTE = 'local';

// ---------------------------------------------------------------------------
// État de départ, lecture d'une sauvegarde ou d'un fichier
// ---------------------------------------------------------------------------

export const etatDeDepart = () => ({ reserve: reserveDeDepart(), rencontre: null });

/**
 * Réserve relue pièce à pièce par les fonctions de `profils.js` : tout ce qui est invalide est
 * refusé en français. La réserve de L'Ombre est `{ version, profils }` (pas de table d'armes :
 * les armures sont des ids du livre, p. 101). Le `suivi` d'un PJ (report de sa dernière
 * rencontre, posé par `reporterSurReserve`) n'est pas un champ de `normaliserProfil` : il est
 * remis tel quel sur le profil relu.
 */
export function reconstruireReserve(brute) {
  if (!brute || typeof brute !== 'object' || Array.isArray(brute) || !Array.isArray(brute.profils)) {
    throw new RangeError('La réserve de ce fichier est illisible.');
  }
  let reserve = creerReserve();
  for (const brut of brute.profils) {
    reserve = ajouterProfil(reserve, brut); // le suivi d'un PJ est gardé par normaliserProfil
  }
  return reserve;
}

/**
 * Rencontre relue telle quelle : `{ version, participants, round, actif, journal,
 * derniereAttaque, dernierTest }` (`round` vaut null avant le début du combat).
 * Chaque participant doit avoir un `id` et un `nom` textuels et une `sante` entière
 * strictement positive (p. 34, p. 46) : sinon la rencontre importée est refusée comme
 * « illisible ». L'`armure` d'un participant, quand elle est renseignée, doit être un id
 * d'armure connu (p. 101) : sinon la rencontre est refusée comme « illisible ».
 */
export function verifierRencontre(rencontre) {
  if (rencontre === null || rencontre === undefined) return null;
  if (typeof rencontre !== 'object' || Array.isArray(rencontre) || rencontre.version !== R.VERSION_RENCONTRE
    || !Array.isArray(rencontre.participants) || !Array.isArray(rencontre.journal)
    || !('round' in rencontre) || !('actif' in rencontre) || !('derniereAttaque' in rencontre) || !('dernierTest' in rencontre)) {
    throw new RangeError('La rencontre de ce fichier est illisible.');
  }
  for (const p of rencontre.participants) {
    if (!p || typeof p !== 'object' || Array.isArray(p)
      || typeof p.id !== 'string' || !p.id
      || typeof p.nom !== 'string' || !p.nom
      || !Number.isInteger(p.sante) || !(p.sante > 0)) {
      throw new RangeError('La rencontre de ce fichier est illisible : un participant n’a pas d’id, de nom ou de Santé valide (p. 34, p. 46).');
    }
    if (p.armure !== null && p.armure !== undefined && p.armure !== '' && !ARMURES.some(a => a.id === p.armure)) {
      // une armure inconnue ferait planter la projection (malus d'armure, p. 100) : refus (p. 101)
      throw new RangeError(`La rencontre de ce fichier est illisible : l’armure « ${p.armure} » de ${p.nom} est inconnue (p. 101).`);
    }
  }
  return rencontre;
}

/** Le jeu d'où vient un fichier : un fichier de l'outil nomme son jeu ; une sauvegarde de Warhammer d'avant le chapeau n'en nomme aucun. */
export { FORMAT_FICHIER, VERSION_FICHIER, jeuDuFichier } from '../js/core/seance-locale.js';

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
  const partDurable = etat => ({ reserve: etat.reserve, rencontre: etat.rencontre });

  const { seance } = creerSeanceLocale({
    indexedDB, jeu: JEU, contexte: CONTEXTE, version: VERSION_ETAT, maintenant, surSauvegarde,
    etatInitial: etatDeDepart, lireInstantane, partDurable,
    memeEtat: (avant, apres) => apres.reserve === avant.reserve && apres.rencontre === avant.rencontre,
    bilanImport: etat => ({ profils: etat.reserve.profils.length, rencontre: etat.rencontre !== null })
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
