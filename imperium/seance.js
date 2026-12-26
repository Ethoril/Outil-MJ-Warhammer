/**
 * Séance d’Imperium Maledictum (lot I6 du chantier multi-jeux) : état de jeu (réserve + rencontre + campagne),
 * historique annuler / rétablir, sauvegarde dans la base du jeu, fichier d’export et d’import.
 * Module pur, sans DOM : un test sous Node le joue sur `fake-indexeddb` ; l’interface (`app.js`) arrive dans un lot suivant.
 *
 * Imports : uniquement `imperium/` et les modules communs du chapeau (liste gardée par
 * tests/unit/chapeau/modules-communs.test.mjs). Rien de Warhammer. Le nom de la base et le préfixe des clés
 * viennent du registre `js/core/jeux.js` : aucune base ni clé `wfrp*` ni `cthulhu.*` n’est lue, écrite ni supprimée.
 */
import { lireIndexedDb } from '../js/core/persistence.js';
import { creerSeanceLocale } from '../js/core/seance-locale.js';
import { lireCompetences as lireCompetencesCommune, ecrireCompetences } from '../js/core/saisie-commune.js';
import { safeLocalStorage } from '../js/core/safe-storage.js';
import { JEUX } from '../js/core/jeux.js';
import { creerReserve, ajouterArme, ajouterProfil, supprimerProfil, trouverProfil, verifierTypePJ, valeursDerivees } from './profils.js';
import { creerCampagne } from './campagne.js';
import * as R from './rencontre.js';
import { reserveDeDepart } from './donnees-depart.js';

export const JEU = JEUX.find(jeu => jeu.id === 'imperium');
export const VERSION_ETAT = 1;
const CONTEXTE = 'local';

// ---------------------------------------------------------------------------
// État de départ, lecture d'une sauvegarde ou d'un fichier
// ---------------------------------------------------------------------------

export const etatDeDepart = () => ({ reserve: reserveDeDepart(), rencontre: null, campagne: creerCampagne() });

/** Clôture en une commande, sans toucher à la campagne ni aux autres données de séance. */
export function terminerRencontre(etat) {
  if (!etat.rencontre) throw new RangeError('Aucune rencontre à terminer.');
  return { ...etat, reserve: R.reporterSurReserve(etat.reserve, etat.rencontre), rencontre: null };
}

/** Un id supprimé redevient disponible pour un homonyme. Préserver le report des PJ et les liens de campagne. */
export function supprimerProfilDeSeance(etat, id) {
  const profil = trouverProfil(etat.reserve, id);
  if (!profil) throw new RangeError(`Profil introuvable : ${id}.`);
  // Comme reporterSurReserve, suivre le profil du participant, même si sa fiche a changé depuis la composition.
  if (etat.rencontre?.participants.some(p => p.kind === 'PJ' && p.profilId === id)) {
    throw new RangeError(`Terminez d’abord la rencontre pour reporter le suivi de « ${profil.nom} ».`);
  }

  const c = etat.campagne;
  const liens = [];
  if (Object.hasOwn(c?.influencePersonnelle ?? {}, id)) liens.push('Influence personnelle');
  if (c?.contacts?.some(contact => contact.persoId === id)) liens.push('contact');
  if (c?.hirelings?.some(h => h.persoId === id)) liens.push('mercenaire');
  if (c?.journal?.some(e => e.persoId === id || e.participant === id
    || e.contact?.persoId === id || e.hireling?.persoId === id)) liens.push('journal');
  if (liens.length) {
    throw new RangeError(`« ${profil.nom} » reste lié à la campagne (${liens.join(', ')}). Conservez ce profil pour éviter de transférer ses liens à un homonyme.`);
  }
  return { ...etat, reserve: supprimerProfil(etat.reserve, id) };
}

/** Réserve relue pièce à pièce par les fonctions de `profils.js` : tout ce qui est invalide est refusé en français. */
export function reconstruireReserve(brute) {
  if (!brute || typeof brute !== 'object' || !Array.isArray(brute.profils) || !brute.armes || typeof brute.armes !== 'object') {
    throw new RangeError('La réserve de ce fichier est illisible.');
  }
  let reserve = creerReserve();
  for (const arme of Object.values(brute.armes)) reserve = ajouterArme(reserve, arme);
  for (const profil of brute.profils) reserve = ajouterProfil(reserve, profil);
  return reserve;
}

/** La campagne d'une sauvegarde v1 (sans champ `campagne`) se lit comme une campagne neuve. */
export function verifierCampagne(brute) {
  if (brute === null || brute === undefined) return creerCampagne();
  if (typeof brute !== 'object' || Array.isArray(brute) || brute.version !== 1) {
    throw new RangeError('La campagne de ce fichier est illisible.');
  }
  return brute;
}

/**
 * `vehicules` et `options` sont facultatifs dans une rencontre : lus comme vides/défaut
 * s'ils manquent (rencontre v1), ils passent tels quels sinon (options Inquisition Q6,
 * `possessionDemoniaque`, `marquesPhysiquesChaos` ; la Subtilité Q5 vit dans
 * `campagne.subtilite`, pas dans les options de la rencontre).
 */
export function verifierRencontre(rencontre) {
  if (rencontre === null || rencontre === undefined) return null;
  if (typeof rencontre !== 'object' || rencontre.version !== R.VERSION_RENCONTRE || !Array.isArray(rencontre.participants)
    || !Array.isArray(rencontre.ordre) || !Array.isArray(rencontre.journal) || !Array.isArray(rencontre.zones)
    || !Array.isArray(rencontre.engages) || !rencontre.armes || typeof rencontre.armes !== 'object') {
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
  verifierTypePJ(ancien, donnees.kind);
  const avec = ajouterProfil(supprimerProfil(reserve, id), { ...donnees, id, suivi: ancien.suivi });
  const profils = avec.profils.slice(0, -1);
  profils.splice(rang, 0, avec.profils.at(-1));
  return { ...avec, profils };
}

const entierBorne = (libelle, valeur, max) => {
  const n = String(valeur ?? '').trim() === '' ? NaN : Number(valeur);
  if (!Number.isInteger(n) || n < 0 || n > max) throw new RangeError(`${libelle} : un nombre entier de 0 à ${max} est attendu.`);
  return n;
};

const entierPositif = (libelle, valeur) => {
  const n = String(valeur ?? '').trim() === '' ? NaN : Number(valeur);
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`${libelle} : un nombre entier positif ou nul est attendu.`);
  return n;
};

/** Destin qu'un PJ peut encore avoir : chaque point brûlé réduit le maximum pour toujours (p. 220). */
export const destinDisponible = profil => Math.max(0, (profil.destinMax ?? 3) - (profil.suivi?.destinBrule ?? 0));

/** Correction à la main, par le MJ, du Destin qui reste à un PJ entre deux rencontres : aucune règle de retour n'est appliquée. */
export function corrigerDestin(reserve, id, destin) {
  const profil = reserve.profils.find(p => p.id === id);
  if (!profil?.suivi) throw new RangeError('Aucun suivi à corriger pour ce profil.');
  const suivi = { ...profil.suivi, destin: entierBorne('Destin', destin, destinDisponible(profil)) };
  return { ...reserve, profils: reserve.profils.map(p => (p.id === id ? { ...p, suivi } : p)) };
}

/**
 * Correction à la main, par le MJ, du suivi d'un PJ entre deux rencontres : Blessures (0 au maximum du profil,
 * p. 88) et Corruption (entier positif, p. 221), par exemple après une activité entre missions (Sanitation
 * mentale, IPG p. 131) ou un repos (p. 219). Seuls les champs changés sont écrits ; une ligne `suivi-corrige`
 * va au journal de campagne. Rien de changé : l'état est rendu tel quel. `etat` = `{ reserve, campagne }`.
 */
export function corrigerSuivi(etat, id, { blessures, corruption } = {}) {
  const profil = etat.reserve.profils.find(p => p.id === id);
  if (!profil?.suivi) throw new RangeError('Aucun suivi à corriger pour ce profil.');
  const avant = { blessures: profil.suivi.blessures ?? 0, corruption: profil.suivi.corruption ?? 0 };
  const apres = {
    blessures: entierBorne('Blessures', blessures ?? avant.blessures, valeursDerivees(profil).blessuresMax),
    corruption: entierPositif('Corruption', corruption ?? avant.corruption)
  };
  const changes = ['blessures', 'corruption'].filter(k => apres[k] !== avant[k]);
  if (!changes.length) return etat;
  const suivi = { ...profil.suivi, ...Object.fromEntries(changes.map(k => [k, apres[k]])) };
  const campagne = etat.campagne ?? creerCampagne();
  const ligne = { type: 'suivi-corrige', persoId: id, ...Object.fromEntries(changes.map(k => [k, `${avant[k]} → ${apres[k]}`])) };
  return {
    ...etat,
    reserve: { ...etat.reserve, profils: etat.reserve.profils.map(p => (p.id === id ? { ...p, suivi } : p)) },
    campagne: { ...campagne, journal: [...(campagne.journal ?? []), ligne] }
  };
}

/** « Mêlée 40 » ou « Mêlée : 40 », une compétence par ligne (lecture commune, js/core/saisie-commune.js). */
export const lireCompetences = texte => lireCompetencesCommune(texte, { exemple: 'Mêlée 40' });
export { ecrireCompetences };

// ---------------------------------------------------------------------------
// Séance : état, historique, sauvegarde, fichiers
// ---------------------------------------------------------------------------

/**
 * `indexedDB` et `stockage` sont injectables (tests). `surSauvegarde(erreur | null)` est appelé après chaque écriture.
 * L'état est `{ reserve, rencontre, campagne }` ; chaque changement passe par `agir` et se retrouve dans l'historique.
 */
export function creerSeance({ indexedDB = lireIndexedDb(), stockage = safeLocalStorage(), maintenant = () => Date.now(), surSauvegarde = () => {} } = {}) {
  function lireInstantane(brut) {
    if (!brut || typeof brut !== 'object' || brut.version !== VERSION_ETAT) throw new RangeError('La sauvegarde est d’une version inconnue.');
    // Rétrocompatibilité v1 : une sauvegarde ou un export sans `campagne` se lit avec une campagne neuve.
    return { reserve: reconstruireReserve(brut.reserve), rencontre: verifierRencontre(brut.rencontre), campagne: verifierCampagne(brut.campagne) };
  }
  const partDurable = etat => ({ reserve: etat.reserve, rencontre: etat.rencontre, campagne: etat.campagne ?? creerCampagne() });

  const { seance } = creerSeanceLocale({
    indexedDB, jeu: JEU, contexte: CONTEXTE, version: VERSION_ETAT, maintenant, surSauvegarde,
    etatInitial: etatDeDepart, lireInstantane, partDurable,
    // Un changement de la seule campagne est une action à enregistrer.
    memeEtat: (avant, apres) => apres.reserve === avant.reserve && apres.rencontre === avant.rencontre && apres.campagne === avant.campagne,
    bilanImport: etat => ({ profils: etat.reserve.profils.length, armes: Object.keys(etat.reserve.armes).length, rencontre: etat.rencontre !== null, campagne: etat.campagne !== null && etat.campagne !== undefined })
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
