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
import { creerReserve, ajouterArme, ajouterProfil, supprimerProfil, trouverProfil, verifierTypePJ, valeursDerivees, garderSuivi, destinMaxDe, EFFETS_MISSION } from './profils.js';
import { creerCampagne, resoudreActiviteEntreMissions, finirInfluenceDeMission } from './campagne.js';
import { seuilCorruptionDe } from './corruption.js';
import { ETATS, bonusCarac, surcroitCoeurNoir, destinPerdu } from './regles.js';
import * as R from './rencontre.js';
import { reserveDeDepart } from './donnees-depart.js';
import { completerEffetsArme } from './donnees/catalogue.js';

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

/**
 * Ce que la clôture efface sans le reporter (rien de tout cela ne passe d'une rencontre à l'autre) : Charge Warp
 * (p. 163 : la purge hors combat la retire et fait un jet de Phénomènes), pouvoirs soutenus (p. 162 : ils durent
 * tant que le psyker les soutient) et Périls du Warp en attente (p. 166 : au début de son prochain tour). Une phrase
 * par participant concerné, vide s'il n'y a rien : la confirmation de « Terminer » les nomme, sans bloquer.
 */
export function effacesALaCloture(rencontre) {
  return (rencontre?.participants ?? []).flatMap(p => {
    const restes = [
      (p.chargeWarp ?? 0) > 0 ? `Charge Warp ${p.chargeWarp}` : null,
      (p.pouvoirsSoutenus ?? []).length ? `pouvoir(s) soutenu(s) ${p.pouvoirsSoutenus.map(s => s.nom ?? s.id).join(', ')}` : null,
      p.perilsEnAttente ? 'Périls du Warp en attente' : null
    ].filter(Boolean);
    return restes.length ? [`${p.nom} : ${restes.join(', ')}`] : [];
  });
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
  // Rencontre en cours composée avant l'arrivée de `effets` : ses copies du catalogue le retrouvent à la lecture, comme à la
  // composition (completerReserve), sans quoi une arme à effet (grenade mindscrambler) garde l'ancien comportement.
  // Une clé présente, même vide (choix du MJ), est gardée ; une arme renommée reste telle quelle.
  const armes = Object.fromEntries(Object.entries(rencontre.armes).map(([id, a]) => [id, a && typeof a === 'object' ? completerEffetsArme(a) : a]));
  return Object.entries(armes).some(([id, a]) => a !== rencontre.armes[id]) ? { ...rencontre, armes } : rencontre;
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
export const destinDisponible = profil => Math.max(0, destinMaxDe(profil) - (profil.suivi?.destinBrule ?? 0));

/** Correction à la main, par le MJ, du Destin qui reste à un PJ entre deux rencontres : aucune règle de retour n'est appliquée. */
export function corrigerDestin(reserve, id, destin) {
  const profil = reserve.profils.find(p => p.id === id);
  if (!profil?.suivi) throw new RangeError('Aucun suivi à corriger pour ce profil.');
  const suivi = { ...profil.suivi, destin: entierBorne('Destin', destin, destinDisponible(profil)) };
  return { ...reserve, profils: reserve.profils.map(p => (p.id === id ? { ...p, suivi } : p)) };
}

/** États d'un personnage suivi d'une rencontre à l'autre (`suivi.etat`, absent = actif ; R.ETATS_SUIVIS, p. 214-215, IPG p. 101). */
const LIBELLE_CONDITION = Object.fromEntries(ETATS.map(e => [e.id, e.libelle]));
export const LIBELLE_ETAT_SUIVI = Object.freeze({ actif: 'Actif', inconscient: 'Inconscient', mourant: 'Mourant', mort: 'Mort', 'retire-du-service': 'Retiré du service' });

/**
 * Correction à la main, par le MJ, du suivi d'un personnage entre deux rencontres : Blessures (0 au maximum du
 * profil, p. 88), Corruption (entier positif, p. 221), état (`LIBELLE_ETAT_SUIVI` : un PJ soigné ou ranimé, un
 * familier racheté) et conditions retirées (`retirer` : ids, ex. Exténué une fois l'entretien payé, IPG p. 101),
 * par exemple après une activité entre missions (Sanitation mentale, IPG p. 131) ou un repos (p. 219). Seuls les
 * champs changés sont écrits ; une ligne `suivi-corrige` va au journal de campagne. Rien de changé : l'état est
 * rendu tel quel. `etat` = `{ reserve, campagne }`.
 */
export function corrigerSuivi(etat, id, { blessures, corruption, etat: etatPerso, retirer = [] } = {}) {
  const profil = etat.reserve.profils.find(p => p.id === id);
  if (!profil?.suivi) throw new RangeError('Aucun suivi à corriger pour ce profil.');
  const avant = { blessures: profil.suivi.blessures ?? 0, corruption: profil.suivi.corruption ?? 0, etat: profil.suivi.etat ?? 'actif' };
  if (etatPerso != null && !LIBELLE_ETAT_SUIVI[etatPerso]) throw new RangeError(`État inconnu : ${etatPerso}.`);
  const apres = {
    blessures: entierBorne('Blessures', blessures ?? avant.blessures, valeursDerivees(profil).blessuresMax),
    corruption: entierPositif('Corruption', corruption ?? avant.corruption),
    etat: etatPerso ?? avant.etat
  };
  const changes = ['blessures', 'corruption', 'etat'].filter(k => apres[k] !== avant[k]);
  // revenu à « Actif », il n'est plus Inconscient (p. 357) : la condition part avec l'état
  const aRetirer = new Set([...retirer, ...(changes.includes('etat') && apres.etat === 'actif' ? ['inconscient'] : [])]);
  const retires = (profil.suivi.etats ?? []).filter(e => aRetirer.has(e.id));
  if (!changes.length && !retires.length) return etat;
  const reste = { ...profil.suivi };
  delete reste.etat;
  const suivi = {
    ...reste,
    ...Object.fromEntries(changes.filter(k => k !== 'etat').map(k => [k, apres[k]])),
    ...(apres.etat !== 'actif' ? { etat: apres.etat } : {}), // absent = actif
    ...(retires.length ? { etats: profil.suivi.etats.filter(e => !aRetirer.has(e.id)) } : {})
  };
  const texte = k => (k === 'etat' ? `${LIBELLE_ETAT_SUIVI[avant.etat]} → ${LIBELLE_ETAT_SUIVI[apres.etat]}` : `${avant[k]} → ${apres[k]}`);
  const campagne = etat.campagne ?? creerCampagne();
  const ligne = {
    type: 'suivi-corrige', persoId: id, ...Object.fromEntries(changes.map(k => [k, texte(k)])),
    ...(retires.length ? { etatsRetires: retires.map(e => LIBELLE_CONDITION[e.id] ?? e.id).join(', ') } : {})
  };
  return {
    ...etat,
    reserve: { ...etat.reserve, profils: etat.reserve.profils.map(p => (p.id === id ? { ...p, suivi } : p)) },
    campagne: { ...campagne, journal: [...(campagne.journal ?? []), ligne] }
  };
}

// ---------------------------------------------------------------------------
// Entre deux rencontres : nouvelle séance, repos, fin de mission, effets des activités (choix du MJ du 26/12/2026)
// ---------------------------------------------------------------------------

const avecSuivi = (reserve, id, suivi) => ({ ...reserve, profils: reserve.profils.map(p => (p.id === id ? { ...p, suivi } : p)) });
const suiviDe = profil => profil.suivi ?? { blessures: 0, critiques: [], destin: destinDisponible(profil), destinBrule: 0, etats: [], corruption: 0, mutations: [], malignites: [], perilsTech: [] };
const noterCampagne = (etat, ligne) => {
  const campagne = etat.campagne ?? creerCampagne();
  return { ...etat, campagne: { ...campagne, journal: [...(campagne.journal ?? []), ligne] } };
};
const refuserPendantRencontre = (etat, quoi) => {
  if (etat.rencontre) throw new RangeError(`Terminez d’abord la rencontre en cours : ${quoi} se compte entre deux rencontres.`);
};

/**
 * Nouvelle séance : chaque PJ retrouve son Destin dépensé, jamais le Destin brûlé (Core p. 220). Un PJ de la rencontre
 * en cours le retrouve dans la rencontre, qui fait foi. « Régénération du Warp » interdit tout retour (p. 222).
 */
export function nouvelleSeance(etat) {
  const enJeu = new Map((etat.rencontre?.participants ?? []).filter(p => p.kind === 'PJ').map(p => [p.profilId, p]));
  let { reserve, rencontre } = etat;
  const rendus = [];
  for (const profil of etat.reserve.profils.filter(p => p.kind === 'PJ')) {
    const p = enJeu.get(profil.id);
    const avant = p ? p.destin ?? 0 : profil.suivi ? Math.min(profil.suivi.destin ?? 0, destinDisponible(profil)) : null;
    if (avant === null) continue; // jamais joué : Destin entier
    const apres = p ? (destinPerdu(p) ? 0 : Math.max(0, (p.destinMax ?? 3) - (p.destinBrule ?? 0))) : destinDisponible(profil);
    if (apres <= avant) continue;
    if (p) rencontre = { ...rencontre, participants: rencontre.participants.map(x => (x.id === p.id ? { ...x, destin: apres } : x)) };
    else reserve = avecSuivi(reserve, profil.id, { ...profil.suivi, destin: apres });
    rendus.push(`${profil.nom} ${avant} → ${apres}`);
  }
  return noterCampagne({ ...etat, reserve, rencontre }, { type: 'nouvelle-seance', destin: rendus.join(', ') || 'aucun point à rendre' });
}

/** Repos des PJ (Core p. 219) : une bonne nuit retire le bonus d'E en Blessures, une journée entière le double. */
export function reposer(etat, { journee = false } = {}) {
  refuserPendantRencontre(etat, 'le repos');
  let { reserve } = etat;
  const soignes = [];
  for (const profil of etat.reserve.profils.filter(p => p.kind === 'PJ' && p.suivi?.etat !== 'mort' && (p.suivi?.blessures ?? 0) > 0)) {
    const avant = profil.suivi.blessures;
    const apres = Math.max(0, avant - bonusCarac(profil.carac?.E) * (journee ? 2 : 1));
    if (apres === avant) continue;
    reserve = avecSuivi(reserve, profil.id, { ...profil.suivi, blessures: apres });
    soignes.push(`${profil.nom} ${avant} → ${apres}`);
  }
  return noterCampagne({ ...etat, reserve }, { type: journee ? 'repos-journee' : 'repos-nuit', blessures: soignes.join(', ') || 'personne n’est blessé' });
}

/** Fin de mission : les effets d'activités qui duraient jusque-là prennent fin (Core p. 233-234 ; IPG p. 131 ; MRG p. 114). */
export function finDeMission(etat) {
  refuserPendantRencontre(etat, 'la fin de mission');
  let { reserve } = etat;
  const finis = [];
  for (const profil of etat.reserve.profils.filter(p => p.suivi?.effetsMission?.length)) {
    const { effetsMission, ...reste } = profil.suivi;
    const sans = { ...profil, suivi: reste };
    reserve = avecSuivi(reserve, profil.id, {
      ...reste, blessures: Math.min(reste.blessures ?? 0, valeursDerivees(sans).blessuresMax),
      ...(reste.destin !== undefined ? { destin: Math.min(reste.destin, destinDisponible(sans)) } : {})
    });
    finis.push(`${profil.nom} (${effetsMission.map(id => EFFETS_MISSION[id]?.nom ?? id).join(', ')})`);
  }
  const campagne = finirInfluenceDeMission(etat.campagne ?? creerCampagne());
  return noterCampagne({ ...etat, reserve, campagne }, { type: 'fin-de-mission', effets: finis.join(', ') || 'aucun effet à retirer' });
}

/**
 * Corruption gagnée ou perdue par l'activité, test non compris : Sanitation mentale -1, -2 si réussie (IPG p. 131) ;
 * Infiltrer un culte, +1 à l'infiltré qui échoue (IPG p. 135) ; Apprendre un vrai nom, +1 par échec (IPG p. 135) ; Lame démoniaque,
 * +2 à l'achèvement (IPG p. 134). `concerne` : « infiltré », ou « lame achevée ».
 */
function corruptionActivite(activiteId, reussi, concerne) {
  if (activiteId === 'mental-sanitisation') return reussi ? -2 : -1;
  if (activiteId === 'infiltrate-a-cult') return concerne && !reussi ? 1 : 0;
  if (activiteId === 'learn-a-true-name') return reussi ? 0 : 1;
  if (activiteId === 'craft-daemonblade') return concerne ? 2 : 0;
  return 0;
}
const ACTIVITES_SUIVI = new Set([...Object.keys(EFFETS_MISSION), 'infiltrate-a-cult', 'learn-a-true-name', 'craft-daemonblade']);

/**
 * Activité entre missions : test et Influence par la campagne, puis ce que le livre chiffre sur le personnage
 * (Corruption, Destin total, Blessures max). Refusée si le PJ est dans la rencontre en cours, qui ferait foi.
 */
export function jouerActivite(etat, params, des) {
  const { activiteId, concerne = false } = params;
  const profil = etat.reserve.profils.find(p => p.id === params.participant?.id);
  const suivie = ACTIVITES_SUIVI.has(activiteId) && garderSuivi(profil);
  if (suivie && etat.rencontre?.participants.some(p => p.profilId === profil.id)) {
    throw new RangeError(`Terminez d’abord la rencontre de ${profil.nom} : cette activité change son suivi.`);
  }
  const { campagne, resultat } = resoudreActiviteEntreMissions(etat.campagne ?? creerCampagne(), params, des);
  const suite = { ...etat, campagne };
  if (!suivie) return suite;
  const suivi = { ...suiviDe(profil) };
  const reussi = resultat?.reussi === true;
  const ligne = { type: 'effet-activite', persoId: profil.id, activiteId };
  const avant = suivi.corruption ?? 0;
  let delta = corruptionActivite(activiteId, reussi, concerne);
  if (delta > 0) delta += surcroitCoeurNoir(suivi); // p. 223
  suivi.corruption = Math.max(0, avant + delta);
  if (suivi.corruption !== avant) ligne.corruption = `${avant} → ${suivi.corruption}${delta > 0 && surcroitCoeurNoir(suivi) ? ' (dont 1 de Cœur noir, p. 223)' : ''}`;
  const seuil = seuilCorruptionDe({ ...profil, ...suivi });
  if (delta > 0 && suivi.corruption > seuil) ligne.alerte = `Seuil de Corruption (${seuil}) dépassé, test à faire (Core p. 221)`;
  const effet = EFFETS_MISSION[activiteId];
  if (effet && !(suivi.effetsMission ?? []).includes(activiteId) && (activiteId !== 'devout-worship' || reussi)) {
    suivi.effetsMission = [...(suivi.effetsMission ?? []), activiteId];
    const nouveau = { ...profil, suivi };
    if (effet.destinMax && !destinPerdu(suivi)) {
      suivi.destin = Math.min((suivi.destin ?? 0) + effet.destinMax, destinDisponible(nouveau));
      ligne.destin = `+${effet.destinMax} au total, jusqu’à la fin de la mission`;
    }
    if (effet.blessuresMax) {
      suivi.blessures = Math.min(suivi.blessures ?? 0, valeursDerivees(nouveau).blessuresMax);
      ligne.blessuresMax = `${effet.blessuresMax > 0 ? '+' : ''}${effet.blessuresMax}, jusqu’à la fin de la mission`;
    }
  }
  if (Object.keys(ligne).length === 3) return suite; // rien à appliquer
  return noterCampagne({ ...suite, reserve: avecSuivi(etat.reserve, profil.id, suivi) }, ligne);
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
