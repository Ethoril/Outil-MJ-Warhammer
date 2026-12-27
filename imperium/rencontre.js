/**
 * Imperium Maledictum : moteur de rencontre pur (état -> nouvel état), chapitre VII Combat du Core Book.
 * Module sans DOM et sans hasard implicite : tous les dés viennent du fournisseur injecté
 * `des = { d100(meta) -> entier | { jet }, lancer(expression, meta) -> entier }`, un appel par dé demandé ;
 * un dé manquant lève un RangeError explicite (permet à une UI de prédire les dés nécessaires en sondant le moteur).
 *
 * Toutes les règles passent par regles.js / profils.js / psychique.js / corruption.js / vehicules.js
 * (lots I1-I2, I9-I12, R4, Q4, Q6, I27) : aucune formule n'est réimplémentée ici.
 * Seuls imports autorisés : ./regles.js, ./profils.js, ./psychique.js, ./corruption.js, ./vehicules.js.
 *
 * Conventions : interface et journal en français ; page du PDF = page imprimée du Core Book citée en commentaire ;
 * aucune donnée d'entrée mutée (état sérialisable en JSON) ; yards = mètres sans conversion.
 * Garde : tant que `enAttente` est non nul, toute action autre que choisirInversion / trancherEgalite /
 * resoudreEgaliteInitiative est refusée (note 'erreur' au journal, état inchangé par ailleurs).
 */
import {
  COUVERT, PORTEES, ETATS, DIFFICULTES,
  bonusCarac, normaliserJet, normaliserLancer, prevoirTest, selectionnerOptionTest, resoudreTestOppose, localisationDuJet, palierResultat,
  calculerArmureEffective, resoudreDegats, appliquerDegats, resoudreEsquiveDistance,
  verifierDesespere, degatsEtatTour, consulterMaladresse, consulterCritique,
  competenceResistanceEtat, resoudreTirEnMelee, resoudreTirEvasif,
  resoudreBouclier, resoudreChampForce,
  aSeuilWarp, modificateursCombatInquisition, malusProtectionsAntiWarp, imposeDesavantageManifestation,
  verifierMunition, munitionDuTir, resoudreArmeGraviton, resoudreArmeDaemonbane, armureXenophase, libelleEffetInquisition, porteArmureLourde,
  destinPerdu, surcroitCoeurNoir, surcroitEveilPsychique,
  NOMS_PROTECTIONS_INQUISITION, NUAGES_DE_ZONE, protectionContreGaz, viseUneZone, viseUneCible, sePose, sansDegatsPropres,
  estLanceur, projectileCompatible, armeChargee,
  CAPACITES_PROFIL, aCapacite, capacitesAttaque, drFocusPsy, drFocusPsyTest
} from './regles.js';
import { TABLE_EFFETS_HALLUCINOGENES } from './donnees/armes-inquisition.js';
import { trouverProfil, valeursDerivees, armureDe, seuilCompetence, modifierProfil, garderSuivi, destinMaxDe, destinDeBase } from './profils.js';
import {
  seuilWarpDe, manifesterPouvoir as moteurManifesterPouvoir, purgerWarp as moteurPurgerWarp,
  cesserSoutien, soutenirPouvoir, verifierDepassementWarp, resoudrePerilsWarp,
  abjurerSorcier as moteurAbjurerSorcier, opposerAttaqueDaemonhost as moteurOpposerAttaqueDaemonhost,
  resoudrePsykOutGrenade as moteurResoudrePsykOutGrenade,
  finRoundPsykOut, resoudreNullRodSurPsyker as moteurResoudreNullRodSurPsyker,
  soulGroundFinDeTour, appliquerWarpBuffer as moteurAppliquerWarpBuffer
} from './psychique.js';
import {
  OPTIONS_INQUISITION_DEFAUT, seuilCorruptionDe, resoudreExpositionCorruption, resoudreTestSeuilCorruption,
  resoudreRiteBinaire, connexionNoosphere, duelNoospherique as moteurDuelNoospherique,
  palierPossessionDe, avecPalierPossession,
  initierPossession as moteurInitierPossession, resisterPossession as moteurResisterPossession,
  dechainementDemon as moteurDechainementDemon, resoudreExorcisme, resoudreLienDemon,
  resoudreTirageDaemonblade, resoudreFortifySanctity, corruptionArmeTainted,
  resoudreInvocationDemon as moteurResoudreInvocationDemon,
  nomDissolution
} from './corruption.js';
import {
  peutMonter, verifierChuteMonture, normaliserVehicule, estVehicule,
  attaquerVehicule as moteurAttaquerVehicule, manoeuvreEvasive, eperonner, reparerVehiculeEnCombat, resoudreSpread,
  ACTIONS_VEHICULE_MRG, abattreAeronef, ecraserVehicule, atterrissageUrgence, seRapprocher,
  sauterSurVehicule, prendreLeVolant, faufilerVehicule, utiliserArmeVehicule, roulerCritiqueVehicule,
  tousLesTraitsVehicule, consulterQuirkDeficiency, QUIRKS_DEFICIENCIES_VEHICULE,
  avantagesHighGround, terrainsDifficilesIgnores, progressionSluggish, peutTransporterCargaison,
  encArmeMonteeMax, peutMonterArmeMontee, equipementAuspexSuite,
  estImmuniseCorruptionMontureLiee, testEjectionHorsDeControle as moteurTestEjectionHorsDeControle,
  changerInstinctTechThrall as moteurChangerInstinctTechThrall,
  evaluerObeissanceFamilier as moteurEvaluerObeissanceFamilier,
  verifierEntretienImpayeFamilier as moteurVerifierEntretienImpayeFamilier
} from './vehicules.js';

export const VERSION_RENCONTRE = 1;

const clone = v => JSON.parse(JSON.stringify(v));

// ---------------------------------------------------------------------------
// Dés injectés : un appel par dé, RangeError si le dé manque
// ---------------------------------------------------------------------------

function d100(des, meta) {
  if (!des || typeof des.d100 !== 'function') throw new RangeError(`Fournisseur de dés absent : d100(${JSON.stringify(meta)}) requis.`);
  const r = des.d100(meta);
  const jet = typeof r === 'number' ? r : r?.jet;
  return normaliserJet(jet); // RangeError si hors 1-100
}

function lancerDes(des, expression, meta) {
  if (!des || typeof des.lancer !== 'function') throw new RangeError(`Fournisseur de dés absent : lancer(${expression}) requis.`);
  const v = des.lancer(expression, meta);
  if (!Number.isFinite(v)) throw new RangeError(`Dé manquant pour « ${expression} » (${JSON.stringify(meta)}).`);
  return normaliserLancer(v, expression); // RangeError si hors des bornes du dé (K5)
}

/** Jet d'un acteur ; si Destin brûlé « Pour l'Empereur » (p. 220), le joueur a choisi le résultat. */
function jetActeur(s, p, des, meta) {
  if (p.destinPourEmpereur !== null && p.destinPourEmpereur !== undefined) return normaliserJet(p.destinPourEmpereur);
  return d100(des, meta);
}

// ---------------------------------------------------------------------------
// Outils d'état (aucune mutation : helpers de copie)
// ---------------------------------------------------------------------------

export const participant = (state, id) => state.participants.find(p => p.id === id);
const maj = (state, id, demande) => {
  const avant = participant(state, id);
  // p. 223 « Cœur noir » : chaque gain de Corruption, d'où qu'il vienne, en apporte 1 de plus
  const surcroit = (demande.corruption ?? 0) > (avant?.corruption ?? 0) ? surcroitCoeurNoir(avant) : 0;
  let changement = demande;
  if (surcroit) {
    changement = { ...demande, corruption: demande.corruption + surcroit };
    const possession = demande.possession ?? avant.possession;
    if (possession?.actif) changement.possession = avecPalierPossession({ corruption: changement.corruption, possession }).possession; // IGG p. 81
  }
  if (destinPerdu(demande) && !destinPerdu(avant)) changement = { ...changement, destin: 0, destinMax: 0 }; // p. 222 : Régénération du Warp
  const suite = {
    ...state, participants: state.participants.map(p => (p.id === id ? { ...p, ...changement } : p)),
    ...(surcroit ? { journal: [...state.journal, { round: state.round, texte: `${avant.nom}, Cœur noir : 1 Corruption de plus à ce gain, total ${changement.corruption} (p. 223).`, type: 'corruption' }] } : {})
  };
  return 'etat' in changement || 'etats' in changement || 'vehiculeId' in changement || 'posteVehicule' in changement ? perteEquipage(state, suite, avant?.vehiculeId) : suite;
};
const noter = (state, texte, type = 'info') => ({ ...state, journal: [...state.journal, { round: state.round, texte, type }] });
/**
 * Fait à montrer sur la carte (contrat §9) : `{ acte, id, … }`, `acte` = action du moteur ou suite d'une règle. La liaison envoie
 * les faits ajoutés par l'action qui vient de se jouer (`projection-carte.js`) ; seuls les derniers sont gardés.
 */
const FAITS_MAX = 24;
const noterFait = (state, acte, id, precisions = {}) => ({ ...state, faits: [...(state.faits ?? []), { acte, id, ...precisions }].slice(-FAITS_MAX) });
const armeDe = (state, id) => state.armes[id];
const traitDe = (arme, id) => (arme?.traits ?? []).find(t => t.id === id);
const aTrait = (arme, id) => Boolean(traitDe(arme, id));

/** Élision de « de » devant une voyelle ou un h muet : de('Acolyte') -> « d'Acolyte » (recette RV5). */
export function de(nom) {
  const s = String(nom ?? '');
  const n = s.trim();
  const voyelle = 'aeiouyàâäéèêëîïôöùûüœæ';
  const hAspire = /^h(?:ur|ors|ach|arp|all|amm|ard)/i.test(n); // h aspiré : « de Hurleur »
  const elision = new RegExp(`^[${voyelle}]`, 'i').test(n) || (new RegExp(`^h[${voyelle}]`, 'i').test(n) && !hAspire);
  return elision ? `d'${s}` : `de ${s}`;
}

/** Libellés français des options de règles pour le journal, avec la page propre à chaque option (p. 314 ; IGG p. 50, 79). */
const OPTION_REGLE_JOURNAL = Object.freeze({
  tirEnMelee: { libelle: 'Tir en mêlée', page: 'p. 314' },
  resistanceEtats: { libelle: 'Résistance aux états', page: 'p. 314' },
  possessionDemoniaque: { libelle: 'Possession démoniaque', page: 'IGG p. 79' },
  marquesPhysiquesChaos: { libelle: 'Marques physiques du Chaos', page: 'IGG p. 50' }
});

/** Libellés français des niveaux d'exposition à la Corruption (Core p. 221). */
const LIBELLE_NIVEAU_EXPOSITION = Object.freeze({ aucune: 'nulle', mineure: 'mineure', moderee: 'modérée', majeure: 'majeure' });

/** Libellés français des raisons de refus des moteurs possession/noosphère (ids internes -> phrases, recette RV5). */
const LIBELLE_RAISON = Object.freeze({
  'brule-destin': '1 point de Destin brûlé pour refuser la possession (Core p. 220)',
  'pariah-blank': 'gène Pariah (Blank), non possédable (IGG p. 79)',
  'tainted-vessel-meme-demon': 'talent Vase souillé : immunisé contre ce même démon (IPG p. 67)',
  'option-possession-desactivee': 'option « Possession démoniaque » inactive (IGG p. 79)',
  'non-possede': 'personnage non possédé',
  'palier-indetermine': 'palier de possession indéterminé',
  'tentatives-epuisees': 'tentatives de résistance épuisées pour la journée (IGG p. 82)',
  'palier-impossible': 'palier « Élu » : exorcisme impossible (IGG p. 81-82)',
  'data-tether-noospherique-absent': 'augmétique Data-Tether noosphérique absente (PL p. 97)'
});

/** Libellé français d'un motif de table interne affiché au journal (phénomènes / périls du Warp). */
const LIBELLE_MOTIF_TABLE = Object.freeze({ phenomenes: 'Phénomènes psychiques', perils: 'Périls du Warp' });

/** En jeu : ni mort, ni vaincu, ni enfui, ni retiré du service (familier, IPG p. 101). */
export const enJeu = p => p && !['mort', 'vaincu', 'fui', 'retire-du-service'].includes(p.etat);
/** Seul un participant actif a un tour. */
export const peutAgir = p => p && p.etat === 'actif';
export const acteurCourant = state => (state.ordre.length > state.indexTour ? participant(state, state.ordre[state.indexTour]) : null);

/** Garde : bloque toute action tant qu'une décision est en attente (libellés français au journal, recettes RV1/RV5). */
function refuserSiEnAttente(state) {
  return state.enAttente ? noter(state, 'Faites d\'abord le choix en attente ci-dessus.', 'erreur') : null;
}

const CAMP_SURPRENANT = surprise => (surprise === 'pj' ? 'pj' : 'ennemi');
const estCibleIncapable = c => c.etat === 'inconscient' || c.etats.some(e => e.id === 'neutralise' || e.id === 'surpris'); // p. 357, 199, 214

function seuilDe(p, competence, caracFallback = null) {
  // p. 92, 316 : compétence, sinon compétence parente « Parent (Spéc) », sinon caractéristique de repli
  return seuilCompetence(p, competence, caracFallback ?? competence);
}

function ajouterEngagement(s, a, b) {
  const paire = [a, b].sort();
  if (s.engages.some(e => e[0] === paire[0] && e[1] === paire[1])) return s;
  return { ...s, engages: [...s.engages, paire] };
}

function retirerEngagement(s, a, b) {
  const paire = [a, b].sort();
  return { ...s, engages: s.engages.filter(e => !(e[0] === paire[0] && e[1] === paire[1])) };
}

/** Nombre de participants d'un camp engagés avec un participant donné (`camp = null` : tous les camps, tireur compris, p. 314). */
function engagesAvec(state, id, camp) {
  return state.engages.filter(([a, b]) => a === id || b === id)
    .map(([a, b]) => (a === id ? b : a))
    .filter(other => (camp === null || participant(state, other)?.camp === camp) && enJeu(participant(state, other))).length;
}

/** Ids des participants d'un camp engagés avec `id` (sans `id` lui-même ; `camp = null` : tous les camps, p. 314). */
function engagesIdsAvec(state, id, camp) {
  return state.engages.filter(([a, b]) => a === id || b === id)
    .map(([a, b]) => (a === id ? b : a))
    .filter(other => other !== id && (camp === null || participant(state, other)?.camp === camp) && enJeu(participant(state, other)));
}

// ---------------------------------------------------------------------------
// Pont vers les moteurs purs (psychique.js / corruption.js / vehicules.js) — I27
// ---------------------------------------------------------------------------

/**
 * Participant vu comme « acteur » par les moteurs purs : le champ `pouvoirsSoutenus` de la rencontre
 * est exposé sous le nom `soutenus` attendu par psychique.js (p. 162).
 */
function versActeur(p) {
  return { ...p, soutenus: p.pouvoirsSoutenus ?? p.soutenus ?? [] };
}

/** Recopie le résultat d'un moteur dans le participant : `soutenus` redevient `pouvoirsSoutenus`. */
function depuisActeur(acteur) {
  const { soutenus, ...reste } = acteur;
  return { ...reste, pouvoirsSoutenus: soutenus ?? [] };
}

/** Applique le `acteur` renvoyé par un moteur au participant `id` de l'état. */
function majActeur(s, id, acteur) {
  return maj(s, id, depuisActeur(acteur));
}

/**
 * Fournisseur de dés « rejeu » : les jets dont le `motif` est listé dans `jetsParMotif` sont
 * remplacés par les valeurs scriptées (un tableau dépile les valeurs dans l'ordre), tous les
 * autres dés sont délégués au fournisseur réel. Sert à rejouer un moteur avec le jet déjà choisi
 * par `choisirInversion` (p. 189) + `optionId`, sans réimplémenter la règle.
 */
function desRejeu(jetsParMotif, des) {
  return {
    d100(meta) {
      const cle = meta?.motif;
      const file = jetsParMotif[cle];
      if (file !== undefined) {
        const v = Array.isArray(file) ? file.shift() : file;
        if (v === undefined) throw new RangeError(`Jet de rejeu épuisé pour le motif ${cle}.`);
        return v;
      }
      return d100(des, meta);
    },
    lancer(expression, meta) { return lancerDes(des, expression, meta); }
  };
}

/**
 * Fournisseur « mémoire » : enregistre chaque jet d100 consommé (`{ motif, jet }`, dans l'ordre)
 * pour pouvoir rejouer l'appel à l'identique. Sert au Rouleau consacré (p. 95) : « garder le
 * résultat » ne doit pas relancer le premier jet.
 */
function desMemoire(des) {
  if (!des || typeof des.d100 !== 'function') return { des, vus: null };
  const vus = [];
  return {
    vus,
    des: {
      d100(meta) { const j = d100(des, meta); vus.push({ motif: meta?.motif ?? null, jet: j }); return j; },
      lancer(expression, meta) { return lancerDes(des, expression, meta); }
    }
  };
}

/**
 * Rejoue les jets enregistrés par `desMemoire` (chaque motif à sa première occurrence, dans
 * l'ordre) ; tout autre dé est tiré normalement. Ainsi `relancerScroll(false)` rejoue le premier
 * jet tel quel, et `relancerScroll(true)` ne relance que le jet désigné (p. 95).
 */
function desRejouer(vus, des) {
  const reste = (vus ?? []).map(v => ({ ...v }));
  return {
    d100(meta) {
      // p. 95 : le jet désigné par le Rouleau consacré est relancé pour de vrai (second jet retenu)
      if (meta?.relanceScroll === true) return d100(des, meta);
      const i = reste.findIndex(v => v.motif === (meta?.motif ?? null));
      if (i !== -1) return reste.splice(i, 1)[0].jet;
      return d100(des, meta);
    },
    lancer(expression, meta) { return lancerDes(des, expression, meta); }
  };
}

/** Ouvre une attente d'inversion (p. 189) pour une action de moteur déléguée (I27). */
function enAttenteMoteur(s, action, params, apercus, inversions) {
  return noter({ ...s, enAttente: { type: 'inversion', action, params: clone(params), apercus, inversions } },
    `Choix d'inversion des dés en attente (${inversions.map(i => i.cote).join(', ')}, p. 189) : inverser le jet.`, 'alerte');
}

// ---------------------------------------------------------------------------
// Supériorité (p. 196-197)
// ---------------------------------------------------------------------------

function ajusterSuperioriteInterne(state, delta, motif = '') {
  const superiorite = Math.max(0, state.superiorite + (Number(delta) || 0)); // jamais sous 0, p. 197
  let s = { ...state, superiorite };
  if (motif) s = noter(s, `Supériorité ${state.superiorite} -> ${superiorite} (${motif}).`, 'superiorite');
  return s;
}

/** Ajuste la Supériorité du groupe (min 0, p. 197). */
export function ajusterSuperiorite(state, delta, motif = '') {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  return ajusterSuperioriteInterne(state, delta, motif);
}

/**
 * Résolution effective d'un PNJ : la plus élevée entre la sienne et celle d'un Chef allié en jeu (p. 197, 318).
 * Un profil sans Résolution (Serviteur p. 323, « voir traits » lu comme null) ne devient jamais Désespéré.
 */
function resolutionEffective(state, p) {
  if (p.resolution === null || p.resolution === undefined) return null; // p. 323 : sans Résolution -> jamais Désespéré, même avec un Chef
  const chef = state.participants.find(q => q.camp === p.camp && q.role === 'chef' && enJeu(q) && q.resolution !== null && q.resolution !== undefined);
  if (chef) return Math.max(chef.resolution, p.resolution); // p. 197 : la Résolution du Chef, si elle est plus élevée
  return p.resolution;
}

/** Gains de Supériorité quand un ennemi est vaincu/mis hors combat (p. 197 : un ennemi mort, incapacité, qui se rend ou fuit est vaincu). */
function gainsDefaiteEnnemi(s, p) {
  let r = s;
  if (p.role === 'chef' || p.role === 'elite') {
    r = ajusterSuperioriteInterne(r, +1, `${p.nom} (${p.role === 'chef' ? 'Chef' : 'Élite'}) vaincu : +1 Supériorité (p. 197).`);
  } else if (p.role === 'troupe') {
    const res = resolutionEffective(r, p) ?? 0;
    const n = r.troupesVaincuesCeRound + 1;
    // p. 197 : vaincre un nombre de Troupes >= leur Résolution en un même tour -> +1
    // (choix : « tour » lu comme le round courant, voir troupesVaincuesCeRound)
    if (res > 0 && n >= res) {
      r = ajusterSuperioriteInterne(r, +1, `${n} Troupe(s) vaincue(s) (>= Résolution ${res}) ce round : +1 Supériorité (p. 197).`);
      r = { ...r, troupesVaincuesCeRound: 0 };
    } else {
      r = { ...r, troupesVaincuesCeRound: n };
    }
  }
  return r;
}

/** Changement d'état avec gains/pertes automatiques de Supériorité (p. 197). */
function appliquerChangementEtat(s, id, etat) {
  const p = participant(s, id);
  if (!p || p.etat === etat) return s;
  if (etat === 'mort' && p.destinSurvie) {
    // p. 220 : Destin brûlé « Vivre un autre jour » — au lieu de mourir, hors de combat pour la rencontre
    let r = maj(s, id, { destinSurvie: false, etat: 'inconscient' });
    r = noter(r, `${p.nom} échappe à la mort (Destin brûlé « Vivre un autre jour », p. 220) et est mis hors de combat.`, 'destin');
    return r;
  }
  let r = maj(s, id, { etat });
  if (etat === 'vaincu' || etat === 'mort') {
    if (p.camp !== 'pj') {
      r = gainsDefaiteEnnemi(r, p); // p. 197 : un ennemi vaincu/mort rapporte de la Supériorité
    } else {
      r = ajusterSuperioriteInterne(r, -1, `${p.nom} (PJ) vaincu : -1 Supériorité (p. 197).`);
    }
  }
  return r;
}

// ---------------------------------------------------------------------------
// États (Conditions, annexe IV p. 356-357)
// ---------------------------------------------------------------------------

const ETAT_DEFS = Object.fromEntries(ETATS.map(e => [e.id, e]));

function appliquerEtatInterne(s, id, etatId, niveau = 'mineur', des = null) {
  const def = ETAT_DEFS[etatId];
  if (!def) throw new RangeError(`État inconnu : ${etatId}.`);
  // option p. 314 « Résistance aux États » : la cible peut tenter un test (tableau p. 314) pour
  // éviter de subir la condition, quelle que soit son origine (attaque, critique, dégâts, etc.)
  if (des && s.options?.resistanceEtats === true) {
    const resDef = competenceResistanceEtat(etatId);
    if (resDef) {
      const cible = participant(s, id);
      const seuil = seuilDe(cible, resDef.competence, resDef.caracFallback);
      const jet = d100(des, { id, competence: resDef.competence, motif: 'resistance-etat', etat: etatId });
      const ap = prevoirTest({ seuil, jet, difficulte: 'intermediaire', bonusDR: etatId === 'empoisonne' ? malusEnivrante(s, cible) : 0, kind: 'test' }); // p. 314 : Test Intermédiaire (+0)
      const r0 = noter(s, `${cible.nom} — ${resDef.competence} ${jet} : ${ap.reussi ? 'succès' : 'échec'} (résistance à la condition « ${ETAT_DEFS[etatId]?.libelle ?? etatId} », option p. 314).`, 'test');
      if (ap.reussi) return r0; // p. 314 : la condition est évitée
      return appliquerEtatInterne(r0, id, etatId, niveau, null);
    }
  }
  const p = participant(s, id);
  let etats;
  if (def.niveaux) {
    const niv = niveau === 'majeur' ? 'majeur' : 'mineur';
    const existant = p.etats.find(e => e.id === etatId);
    if (existant) {
      // p. 356 : subir à nouveau la Condition fait passer à l'effet Majeur
      etats = p.etats.map(e => (e.id === etatId ? { id: etatId, niveau: 'majeur' } : e));
    } else {
      etats = [...p.etats, { id: etatId, niveau: niv }];
    }
  } else {
    etats = p.etats.some(e => e.id === etatId) ? p.etats : [...p.etats, { id: etatId }];
  }
  return maj(s, id, { etats, ...sansEtatTemporaire(p, etatId) });
}

/** Une nouvelle cause, ou un retrait, détache l'état de l'effet temporaire qui l'avait posé (IPG p. 89-90). */
const sansEtatTemporaire = (p, etatId) => ({
  ...(p.etatsTemporaires?.includes(etatId) ? { etatsTemporaires: p.etatsTemporaires.filter(e => e !== etatId) } : {}),
  ...(p.etatsMontesTemporaires?.includes(etatId) ? { etatsMontesTemporaires: p.etatsMontesTemporaires.filter(e => e !== etatId) } : {})
});

/** Applique une Condition à un participant (p. 356-357). */
export function appliquerEtat(state, { id, etat, niveau = 'mineur' }, des = null) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  const s = appliquerEtatInterne(state, id, etat, niveau, des);
  const r = noter(s, `${p.nom} subit la condition ${ETAT_DEFS[etat]?.libelle ?? etat}${ETAT_DEFS[etat]?.niveaux ? ` (${niveau})` : ''}.`, 'etat');
  // p. 203 : une monture qui vient d'être mise À terre fait tester la chute de son cavalier
  return chuteCavalierSiMontureATerre(r, id, des);
}

function retirerEtatInterne(s, id, etatId) {
  const p = participant(s, id);
  return maj(s, id, { etats: p.etats.filter(e => e.id !== etatId), ...sansEtatTemporaire(p, etatId) });
}

/** Retire une Condition d'un participant. */
export function retirerEtat(state, { id, etat }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!p.etats.some(e => e.id === etat)) return noter(state, `${p.nom} n'a pas la condition « ${etat} ».`, 'erreur');
  return noter(retirerEtatInterne(state, id, etat), `${p.nom} n'est plus ${ETAT_DEFS[etat]?.libelle ?? etat}.`, 'etat');
}

// ---------------------------------------------------------------------------
// Blessures, critiques, mort (p. 214-216, 317, 355)
// ---------------------------------------------------------------------------

/** Blessures critiques non traitées d'un participant (p. 215 : celles dont le traitement n'a pas été fait). */
const critiquesNonTraitees = p => p.critiques.filter(c => c.traitementRequis && !c.traitee).length;

/**
 * Enregistre une blessure critique (p. 215, 358-361) : entrée de table, conditions, mort immédiate,
 * mort subite des Troupes/Élites (p. 216, 317), Mourant si critiques non traitées > max (p. 215),
 * -1 Supériorité à la première critique d'un PJ (p. 197).
 */
function enregistrerCritique(s, id, localisation, severite, des = null) {
  const p = participant(s, id);
  const entree = consulterCritique(localisation, severite); // p. 358-361
  let r = s;
  const critique = {
    id: entree.id, nom: entree.nom, localisation, severite,
    traitementRequis: entree.traitementRequis, traitee: false,
    mortImmediate: entree.mortImmediate, blessure: entree.blessure, page: entree.page
  };
  r = maj(r, id, { critiques: [...p.critiques, critique] });
  r = noter(r, `${p.nom} subit une blessure critique (${localisation}, sévérité ${severite}) : ${entree.nom} (p. ${entree.page}).`, 'critique');
  for (const e of entree.etats) r = appliquerEtatInterne(r, id, e.id, e.niveau, des);
  let q = participant(r, id);
  if (q.kind === 'PJ' && !q.aSubiPremiereCritique) {
    r = maj(r, id, { aSubiPremiereCritique: true });
    r = ajusterSuperioriteInterne(r, -1, `première blessure critique ${de(q.nom)} (p. 197)`); // p. 197 : -1 la première fois
  }
  q = participant(r, id);
  if (entree.mortImmediate) {
    r = noter(r, `${q.nom} meurt sur le coup (p. ${entree.page}).`, 'alerte');
    r = appliquerChangementEtat(r, id, 'mort');
  } else if (q.role === 'troupe') {
    // p. 216, 317 : une seule blessure critique vainc une Troupe
    r = appliquerChangementEtat(r, id, 'vaincu');
    r = noter(r, `${q.nom} (Troupe) est vaincu par sa blessure critique (p. 216, 317).`, 'alerte');
  } else if (q.role === 'elite' && critiquesNonTraitees(q) >= 2) {
    // p. 317 : une Élite est vaincue par sa deuxième blessure critique
    r = appliquerChangementEtat(r, id, 'vaincu');
    r = noter(r, `${q.nom} (Élite) est vaincu par sa deuxième blessure critique (p. 317).`, 'alerte');
  } else if (enJeu(q) && critiquesNonTraitees(q) > q.critiquesMax) {
    // p. 215 : Mourant si les critiques non traitées dépassent le bonus d'E (critiquesMax = bonus E pour PJ/Chef, p. 88)
    // (peu importe que le participant soit déjà Inconscient : Mourant s'applique à tout participant en jeu)
    r = maj(r, id, { etat: 'mourant' });
    r = noter(r, `${q.nom} est Mourant (critiques non traitées ${critiquesNonTraitees(q)} > ${q.critiquesMax}, p. 215).`, 'alerte');
  }
  return r;
}

/**
 * Armes spécialisées (Core p. 131) : arme à toile (Webber) -> Entravé (majeur) si le DR final du test de Tir
 * atteint +4 ; arme à aiguilles (Needle) -> Empoisonné (majeur) si l'attaque touche la tête. Reconnues par
 * leur id (pistolet à toile, toilleur, armes à aiguilles, copies comprises) ; une grenade (Explosion) n'en est pas.
 * Rend la raison (pour le journal) ou null.
 */
function majeurArmeSpecialisee(arme, etatId, dr, localisation) {
  if (!arme || arme.type !== 'tir' || aTrait(arme, 'blast')) return null;
  const id = String(arme.id ?? '');
  if (etatId === 'entrave' && /toile|toilleur/.test(id) && (Number(dr) || 0) >= 4) return 'DR final +4 ou plus, arme à toile, p. 131';
  if (etatId === 'empoisonne' && /aiguilles/.test(id) && localisation === 'tete') return 'tête touchée, arme à aiguilles, p. 131';
  return null;
}

/**
 * Applique des dégâts à une cible via appliquerDegats (p. 214-215) : blessures plafonnées, excédent,
 * critique (localisation au 1d10 pour un coup critique p. 215, sinon localisation de l'attaque p. 211),
 * test d'Endurance (Douleur) si blessures au max (p. 214), Rend (p. 125), Inflict (p. 124).
 * Champ de force (p. 142) : si `degatsBase`/`dr`/`armureEffective` sont fournis et que la cible a un
 * champ actif, resoudreChampForce réduit les dégâts AVANT l'armure (Surcharge -> champ hors service,
 * flash aveuglant de la Zone pour un champ de conversion, p. 142, 356).
 */
function appliquerDegatsCible(s, cibleId, { degats, degatsBase = null, dr = 0, armureEffective = null, coupCritique, retenirCoups = false, localisation = null, viaDouble = false, arme = null, des, champMoitie = false, doublerApresReductions = false, sansDegats = false }) {
  const c = participant(s, cibleId);
  if (!enJeu(c)) return { state: s, res: null };
  let r = s;
  // p. 220 : Destin brûlé « L'Empereur vous protège » -> aucun dégât ni effet (critique compris)
  if (c.eviterDegatsActif) {
    r = maj(r, cibleId, { eviterDegatsActif: false });
    r = noter(r, `${c.nom} évite tous les dégâts et effets (Destin brûlé « L'Empereur vous protège », p. 220).`, 'destin');
    return { state: r, res: null };
  }
  // p. 142 : champ de force avant l'armure (uniquement pour une attaque avec degatsBase/dr).
  // p. 211 : les Dégâts de l'attaque = dégâts de l'arme + DR du test ; c'est ce total que le champ
  // réduit avant l'armure, et auquel il compare sa Surcharge (Overload).
  let degatsAAppliquer = degats;
  if (degatsBase !== null && c.champForce?.actif === true && !c.champForce.horsService) {
    const champRes = resoudreChampForce({
      champ: c.champForce, degatsEntrants: (Number(degatsBase) || 0) + (Number(dr) || 0),
      lancer: e => lancerDes(des, e, { id: cibleId, motif: 'champ-force', champ: c.champForce.id }),
      porteurId: cibleId,
      ...(champMoitie ? { reductionMoitie: true } : {}) // IPG p. 79 : Xenophase, moitié de la réduction du champ
    });
    degatsAAppliquer = armureEffective !== null
      ? resoudreDegats({ degatsBase: champRes.degatsApresChamp, dr: 0, armureEffective })
      : champRes.degatsApresChamp;
    if (champMoitie && champRes.protectionJetee !== undefined) {
      r = noter(r, `Lame Xenophase : le champ de force ${de(c.nom)} ne réduit que la moitié de sa Protection (${champRes.protectionJetee} -> ${Math.floor(champRes.protectionJetee / 2)}) (IPG p. 79).`, 'effet');
    }
    r = noter(r, `Champ de force ${de(c.nom)} : ${champRes.reduction ?? 0} dégâts absorbés, ${champRes.degatsApresChamp} restants${champRes.surcharge ? ' — Surcharge, le champ s\'effondre (hors service, p. 142)' : ''} (p. 142).`, 'protection');
    if (champRes.surcharge || champRes.flashZone || (champRes.reduction ?? 0) > 0) {
      r = noterFait(r, 'champForce', cibleId, { resultat: champRes.surcharge ? 'surcharge' : champRes.flashZone ? 'flash' : 'tient' }); // p. 142
    }
    if (champRes.surcharge || champRes.horsService) {
      r = maj(r, cibleId, { champForce: { ...c.champForce, actif: false, horsService: true } });
    }
    if (champRes.flashZone) {
      // p. 142, 356 : flash aveuglant de conversion -> toute la Zone est Aveuglée 1 round, SAUF le porteur
      for (const q of r.participants.filter(x => x.zoneId === c.zoneId && x.id !== cibleId && enJeu(x))) {
        if (!q.etats.some(e => e.id === 'aveugle')) r = appliquerEtatInterne(r, q.id, 'aveugle', 'mineur', des);
      }
      r = noter(r, `Flash du champ de conversion : toute la zone est Aveuglée 1 round, sauf ${c.nom} (p. 142, 356).`, 'alerte');
    }
  }
  // IPG p. 88 : munitions psybolt contre un démon ou un psyker — dégâts doublés APRÈS les réductions (champ, armure)
  if (doublerApresReductions && (degatsAAppliquer ?? 0) > 0) {
    r = noter(r, `Munitions psybolt contre ${c.nom} : dégâts doublés après réductions, ${degatsAAppliquer} -> ${degatsAAppliquer * 2} (IPG p. 88).`, 'effet');
    degatsAAppliquer *= 2;
  }
  const res = appliquerDegats({
    blessures: participant(r, cibleId).blessures, blessuresMax: c.blessuresMax,
    critiquesNonTraitees: critiquesNonTraitees(participant(r, cibleId)), critiquesMax: c.critiquesMax,
    role: c.role ?? 'pj', degats: degatsAAppliquer ?? 0, coupCritique, retenirCoups
  });
  r = maj(r, cibleId, { blessures: res.blessures });
  r = noter(r, `${c.nom} subit ${res.degats} dégâts (${res.blessuresAvant} -> ${res.blessures}/${c.blessuresMax} blessures).`, 'degats');
  const ignoreCritiques = c.ignoreCritiquesTour; // p. 220 : ignorer les effets des critiques jusqu'au prochain tour
  if (res.critiqueDeclenche && !ignoreCritiques) {
    // p. 215 : coup critique (double) -> localisation au 1d10 ; sinon localisation de l'attaque (unités du jet, p. 211)
    const locCrit = (viaDouble || !localisation) ? localisationDuJet(lancerDes(des, '1d10', { id: cibleId, motif: 'localisation-critique' })) : localisation;
    const sevJet = lancerDes(des, '1d10', { id: cibleId, motif: 'severite-critique' });
    r = enregistrerCritique(r, cibleId, locCrit, sevJet + res.severiteBonus); // p. 215 : 1d10 + excédent
  }
  // p. 216, 317 : mort subite du rôle (Troupe/Élite) déclarée par le moteur (appliquerDegats) — relayée
  // telle quelle, même si les effets des critiques sont ignorés (p. 220) : une Troupe vaincue par tout critique
  if (res.mortSubiteRole && enJeu(participant(r, cibleId))) {
    const cM = participant(r, cibleId);
    r = appliquerChangementEtat(r, cibleId, 'vaincu');
    r = noter(r, `${cM.nom} (${cM.role}) est vaincu sur le coup, mort subite du rôle (p. 216, 317).`, 'alerte');
  }
  // p. 125 : Rend(X) réduit l'armure de la localisation touchée quand l'attaque a infligé des blessures
  // p. 123-124 : une arme sans dégâts (« — ») n'a qu'à toucher pour infliger son état
  if (arme && (res.degats > 0 || sansDegats)) {
    // chaque trait Rend porté (ex. Déchirant gagné contre une créature à Seuil Warp, IPG p. 79, 88)
    for (const rend of (arme.traits ?? []).filter(t => t.id === 'rend')) {
      if (localisation) r = reduireArmure(r, cibleId, localisation, Number(rend.valeur) || 0);
    }
    // p. 124 : Inflict(Condition) si l'attaque inflige des blessures ; la résistance p. 314
    // (toute condition subie) est testée dans appliquerEtatInterne. Chaque trait Inflict s'applique
    // (ex. Griffe venimeuse scythienne : Hémorragique ET Empoisonné, IPG p. 77).
    // Mindscrambler (PL p. 84) : le trait ne s'applique qu'à ceux que les dégâts n'ont PAS blessés, après un test (attaquerZone)
    for (const inflict of effetDeArme(arme, 'mindscrambler') ? [] : (arme.traits ?? []).filter(t => t.id === 'inflict')) {
      const etatId = String(inflict.valeur ?? 'sonne');
      // Fusée de secours (« Inflict (Ablaze)* », Macharian p. 58-59) : seulement sur une matière inflammable, que l'outil
      // ne connaît pas. Un rappel ; le MJ applique l'état. Par l'id : une copie déjà enregistrée suit la même règle.
      if (arme.id === 'fusee-de-secours' && etatId === 'enflamme') {
        r = noter(r, `${arme.nom} : Enflammé seulement au contact d'une matière inflammable, à appliquer à ${participant(r, cibleId).nom} par le MJ (Macharian p. 58-59).`, 'alerte');
        continue;
      }
      const nbEtatsAvant = participant(r, cibleId).etats.length;
      // niveau porté par la donnée (« Inflict (Ablaze, Major) », MRG p. 80) ; sans niveau : mineur ;
      // p. 131 : arme à toile -> Entravé (majeur) si le DR final atteint +4, arme à aiguilles -> Empoisonné (majeur) à la tête
      const majeurSpecialise = majeurArmeSpecialisee(arme, etatId, dr, localisation);
      const majeur = inflict.niveau === 'majeur' || Boolean(majeurSpecialise);
      const niveauAvant = participant(r, cibleId).etats.find(e => e.id === etatId)?.niveau;
      r = appliquerEtatInterne(r, cibleId, etatId, majeur ? 'majeur' : 'mineur', des); // durée par défaut : 1 round, p. 124
      if (participant(r, cibleId).etats.length !== nbEtatsAvant || participant(r, cibleId).etats.find(e => e.id === etatId)?.niveau !== niveauAvant) {
        r = noter(r, `${participant(r, cibleId).nom} subit la condition ${ETAT_DEFS[etatId]?.libelle ?? etatId}${majeur ? ' (majeur)' : ''} (Inflict, p. 124${majeurSpecialise ? `, ${majeurSpecialise}` : ''}).`, 'etat');
      }
    }
  }
  // p. 214 : blessures au maximum -> test d'Endurance (Douleur) Intermédiaire (+0) ou inconscient ;
  // le test se répète à chaque nouveau coup qui blesse, même si ce coup rend Mourant (p. 214-215)
  const c2 = participant(r, cibleId);
  // p. 214 : le test d'Endurance (Douleur) est dû dès que les blessures atteignent le maximum
  // (le test se répète à chaque coup suivant), même si le même coup rend Mourant
  if (res.jetEnduranceRequis && enJeu(c2)) r = testEnduranceDouleur(r, cibleId, des);
  // p. 203 : une monture qui vient d'être mise À terre fait tester la chute de son cavalier
  r = chuteCavalierSiMontureATerre(r, cibleId, des);
  return { state: r, res };
}

/** Un Inconscient reprend conscience dès qu'il récupère au moins 1 Blessure (p. 214) ; il reste À terre. */
function reveiller(s, id) {
  const p = participant(s, id);
  if (p.etat !== 'inconscient') return s;
  const r = maj(s, id, { etat: 'actif', etats: p.etats.filter(e => e.id !== 'inconscient') }); // Onde de choc (p. 165) : la condition part avec l'état
  return noter(r, `${p.nom} reprend conscience (p. 214).`, 'soin');
}

/** Test d'Endurance (Douleur) à blessures max (p. 214) : E Intermédiaire (+0) (p. 188). */
function testEnduranceDouleur(s, id, des) {
  const p = participant(s, id);
  const seuil = seuilDe(p, 'Endurance (Douleur)', 'E'); // p. 214, 316
  const jet = jetActeur(s, p, des, { id, competence: 'Endurance (Douleur)', motif: 'blessures-max' });
  const ap = prevoirTest({ seuil, jet, difficulte: 'intermediaire', kind: 'test' });
  let r = noter(s, `${p.nom} — Endurance (Douleur) ${seuil} : ${String(ap.jet).padStart(2, '0')} -> ${ap.reussi ? 'succès' : 'échec'} (DR ${ap.dr >= 0 ? '+' : ''}${ap.dr}, p. 214).`, 'test');
  if (!ap.reussi) {
    const q = participant(r, id);
    // p. 215 : un Mourant qui échoue reste Mourant (mort en fin de round), pas Inconscient
    if (enJeu(q) && q.etat !== 'mourant') {
      r = maj(r, id, { etat: 'inconscient' });
      r = appliquerEtatInterne(r, id, 'a-terre', 'mineur', des); // p. 357 : Inconscient -> À terre + incapacité
      r = noter(r, `${p.nom} perd connaissance (p. 214, 357).`, 'alerte');
    }
  }
  return r;
}

/** Dégâts d'état ignorant l'armure (p. 356) ; excédent -> critique puis arrêt du saignement (p. 356). */
function appliquerDegatsIgnorantArmure(s, id, degats, des, { arreterApresCritique = null } = {}) {
  const p = participant(s, id);
  if (!enJeu(p) || !(degats > 0)) return s;
  let r = s;
  const avant = p.blessures;
  const excedent = Math.max(0, avant + degats - p.blessuresMax);
  r = maj(r, id, { blessures: Math.min(p.blessuresMax, avant + degats) });
  r = noter(r, `${p.nom} subit ${degats} dégâts ignorant l'armure (${avant} -> ${Math.min(p.blessuresMax, avant + degats)}/${p.blessuresMax}).`, 'degats');
  if (excedent > 0) {
    // p. 356 : le saignement qui fait dépasser le max -> critique ; p. 211 : pas d'attaque -> localisation au 1d10
    const loc = localisationDuJet(lancerDes(des, '1d10', { id, motif: 'localisation-critique' }));
    const sevJet = lancerDes(des, '1d10', { id, motif: 'severite-critique' });
    r = enregistrerCritique(r, id, loc, sevJet + excedent, des); // p. 215 : 1d10 + excédent
    // p. 356 : une fois le critique subi, on ne souffre plus des dégâts de la condition
    if (arreterApresCritique) r = retirerEtatInterne(r, id, arreterApresCritique);
  }
  const q = participant(r, id);
  if (enJeu(q) && critiquesNonTraitees(q) > q.critiquesMax) {
    // p. 215 : Mourant si les critiques non traitées dépassent le maximum, quel que soit l'état en jeu
    r = maj(r, id, { etat: 'mourant' });
    r = noter(r, `${q.nom} est Mourant (critiques non traitées > ${q.critiquesMax}, p. 215).`, 'alerte');
  }
  // p. 214 : au maximum de Blessures, test d'Endurance (Douleur), répété à chaque nouvelle Blessure, quelle qu'en soit la cause
  if (avant + degats >= p.blessuresMax && enJeu(participant(r, id))) r = testEnduranceDouleur(r, id, des);
  // p. 203 : une monture qui vient d'être mise À terre fait tester la chute de son cavalier
  return chuteCavalierSiMontureATerre(r, id, des);
}

/** Réduit l'armure d'une localisation (Rend p. 125, maladresse p. 355). */
function reduireArmure(s, id, loc, montant) {
  const p = participant(s, id);
  if (typeof p.armure === 'number') return maj(s, id, { armure: Math.max(0, p.armure - montant) }); // p. 316 : armure PNJ simplifiée
  const cle = { tete: 'tete', 'bras-g': 'brasG', 'bras-d': 'brasD', 'jambe-g': 'jambeG', 'jambe-d': 'jambeD', corps: 'corps' }[loc];
  if (!cle) return s;
  const armure = { ...p.armure };
  armure[cle] = Math.max(0, (armure[cle] ?? 0) - montant);
  return maj(s, id, { armure });
}

// ---------------------------------------------------------------------------
// Maladresse (p. 213, 355) et traits Reliable / Unstable (p. 125)
// ---------------------------------------------------------------------------

function appliquerMaladresse(s, id, arme, des, { surcharge = false } = {}) {
  const p = participant(s, id);
  const jet = lancerDes(des, '1d10', { id, motif: 'maladresse' }); // p. 355 : table 1d10
  let r = s;
  // p. 125 : Reliable — sur une maladresse, 1d10, sur 4+ la maladresse est ignorée
  if (aTrait(arme, 'reliable')) {
    const jetR = lancerDes(des, '1d10', { id, motif: 'reliable' });
    if (jetR >= 4) return noter(r, `Maladresse ${de(p.nom)} (1d10=${jet}) annulée par Reliable (1d10=${jetR} >= 4, p. 125).`, 'resultat');
  }
  r = noterFait(r, 'maladresse', id);
  // p. 125 : Unstable — 5+ sur la table, l'arme se détruit et inflige ses dégâts au bras qui la tient ;
  // p. 130 : une arme plasma qui s'enraye en Surcharge rate d'office ce test et détone
  const detoneEnSurcharge = surcharge && aTrait(arme, 'unstable');
  if (aTrait(arme, 'unstable') && (jet >= 5 || detoneEnSurcharge)) {
    r = noter(r, detoneEnSurcharge && jet < 5
      ? `Maladresse ${jet} en Surcharge : ${arme.nom} rate d'office son test d'Unstable et détone (p. 130).`
      : `Maladresse ${jet} + Unstable : ${arme.nom} se détruit (p. 125).`, 'alerte');
    r = maj(r, id, { armes: p.armes.filter(x => x !== arme.id) }); // l'arme est détruite
    // p. 125 : dégâts au bras qui tient l'arme, ou à un bras aléatoire si Deux mains
    const loc = aTrait(arme, 'two-handed') ? localisationDuJet(lancerDes(des, '1d10', { id, motif: 'bras-aleatoire' })) : 'bras-d';
    const degatsBase = (arme?.degatsBase ?? 0) + (arme?.ajouteBF ? bonusCarac(p.carac.F) : 0);
    const armure = armureDe(p, loc);
    const deg = resoudreDegats({ degatsBase, dr: 0, armureEffective: armure });
    return appliquerDegatsCible(r, id, { degats: deg, coupCritique: false, localisation: loc, arme: null, des }).state;
  }
  const entree = consulterMaladresse(jet); // p. 355
  r = noter(r, `Maladresse ${de(p.nom)} (1d10=${jet}) : ${entree.nom} (p. 355).`, 'maladresse');
  switch (entree.effet) {
    case 'initiativeBas': // p. 355 : bas de l'ordre d'Initiative au prochain round
      r = maj(r, id, { maladresseInitBas: true });
      break;
    case 'desavantageTour': // p. 355 : Désavantage à tous les tests jusqu'à la fin du prochain tour (effacé au début de son prochain tour)
      r = maj(r, id, { desavantageTour: true });
      break;
    case 'lacherArme': // p. 355 : lâche l'arme, ramassable en action gratuite -> journal seulement
      break;
    case 'aTerre': // p. 355, 357
      r = appliquerEtatInterne(r, id, 'a-terre', 'mineur', des);
      break;
    case 'vitesseLente': // p. 355 : vitesse Lente jusqu'à la fin de la rencontre
      r = maj(r, id, { vitesse: 'lente', ...(participant(r, id).vitesseAvant ? { vitesseAvant: null } : {}) }); // une hallucination qui finit ne la rend plus
      break;
    case 'armeInstable': // p. 355 + p. 125 : l'arme gagne le trait Unstable jusqu'à réparation
      r = { ...r, armes: { ...r.armes, [arme.id]: { ...arme, traits: [...arme.traits.filter(t => t.id !== 'unstable'), { id: 'unstable' }] } } };
      break;
    case 'aveugleOuAssourdi': // p. 355 : au choix du MJ ; défaut Aveuglé (choix noté)
      r = appliquerEtatInterne(r, id, 'aveugle', 'mineur', des);
      break;
    case 'armureMoins1': { // p. 355 : armure d'une localisation aléatoire -1, ou 1 blessure si aucune armure
      const loc = localisationDuJet(lancerDes(des, '1d10', { id, motif: 'armure-localisation' }));
      if (armureDe(p, loc) > 0) {
        r = reduireArmure(r, id, loc, 1);
        r = noter(r, `Armure ${de(p.nom)} en ${loc} réduite de 1 (p. 355).`, 'alerte');
      } else {
        r = appliquerDegatsCible(r, id, { degats: 1, coupCritique: false, localisation: loc, arme: null, des }).state;
      }
      break;
    }
    case 'sonneOuHemorragique': // p. 355 : au choix du MJ ; défaut Sonné (choix noté)
      r = appliquerEtatInterne(r, id, 'sonne', 'mineur', des);
      break;
    case 'toucheAllie': { // p. 355 : touche un allié à portée avec +0 DR, localisation aléatoire ; soi-même sinon
      const allies = s.participants.filter(q => q.id !== id && q.camp === p.camp && enJeu(q) && q.zoneId === p.zoneId);
      const cible = allies[0] ?? p; // allié déterministe (premier de la liste), soi-même s'il n'y en a pas
      const loc = localisationDuJet(lancerDes(des, '1d10', { id, motif: 'touche-allie' }));
      const degatsBase = (arme?.degatsBase ?? 0) + (arme?.ajouteBF ? bonusCarac(p.carac.F) : 0);
      const deg = resoudreDegats({ degatsBase, dr: 0, armureEffective: armureDe(cible, loc) });
      r = noter(r, `${p.nom} touche ${cible.nom} avec +0 DR (maladresse 10, p. 355).`, 'alerte');
      r = appliquerDegatsCible(r, cible.id, { degats: deg, coupCritique: false, retenirCoups: true, localisation: loc, arme: null, des }).state;
      break;
    }
  }
  return r;
}

// ---------------------------------------------------------------------------
// Composition depuis la réserve, report sur la réserve
// ---------------------------------------------------------------------------

function idExemplaire(profilId, rang, idsPris) {
  let suffixe = rang;
  while (idsPris.has(`${profilId}-${suffixe}`)) suffixe++;
  const id = `${profilId}-${suffixe}`;
  idsPris.add(id);
  return id;
}

/**
 * Compose une rencontre depuis la réserve. `entrees` : ids de profils ou `{ id, zoneId }`.
 * Un PJ ne figure qu'une fois ; un PNJ peut être multiplié (`ganger`, `ganger-2`, nom « Ganger 2 »).
 * `options.zones` : zones du champ de bataille (défaut une seule zone) ; `superioriteInitiale` plafonnée
 * entre 0 et 3 (p. 196) ; `surprise` : null | 'pj' | 'ennemi' — si non nul, ouvre un round de surprise
 * (roundSurprise, p. 199) où seul le camp surprenant agit et où le camp surpris gagne la condition 'surpris'.
 */
export function composerRencontre(reserve, entrees, { zones = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }], superioriteInitiale = 0, surprise = null, optionsRegles = null } = {}) {
  if (!Array.isArray(entrees) || !entrees.length) throw new RangeError('Une rencontre a besoin d’au moins un participant.');
  if (surprise !== null && surprise !== 'pj' && surprise !== 'ennemi') throw new RangeError(`Surprise inconnue : ${surprise} (attendu : null, 'pj' ou 'ennemi').`);
  if (!Array.isArray(zones) || !zones.length) throw new RangeError('La rencontre a besoin d’au moins une zone.');
  // Chaque profil sélectionné garde son id, même si une copie précédente aurait reçu ce suffixe.
  const idsPris = new Set(entrees.map(e => typeof e === 'string' ? e : e?.id));
  const vus = Object.create(null);
  const participants = entrees.map(entree => {
    const { id: profilId, zoneId = null } = typeof entree === 'string' ? { id: entree } : entree;
    const profil = trouverProfil(reserve, profilId);
    if (!profil) throw new RangeError(`Profil introuvable : ${profilId}.`);
    for (const a of profil.armes ?? []) if (!reserve.armes[a]) throw new RangeError(`L’arme « ${a} » de ${profil.nom} n’existe pas dans la réserve.`);
    const n = (vus[profilId] = (vus[profilId] ?? 0) + 1);
    if (n > 1 && profil.kind === 'PJ') throw new RangeError(`${profil.nom} ne peut figurer qu’une fois dans la rencontre.`);
    const id = n === 1 ? profilId : idExemplaire(profilId, n, idsPris);
    const nom = n === 1 ? profil.nom : `${profil.nom} ${n}`;
    const d = valeursDerivees(profil);
    // Un PJ, ou un PNJ attaché à un PJ (premier exemplaire seulement : c'est lui que reporterSurReserve suit)
    const suivi = garderSuivi(profil) && n === 1 ? profil.suivi : null;
    const zone = zoneId ?? zones[0].id;
    if (!zones.some(z => z.id === zone)) throw new RangeError(`Zone inconnue : ${zone}.`);
    // IGG p. 81 : un Daemonhost (bestiaire Q8) entre en rencontre à 70 de Corruption sur son suivi de
    // Possession, uniquement avec l'option `possessionDemoniaque` active (p. 79-81).
    const estDaemonhost = profil.id === 'hote-de-demon'
      || String(profil.nomEn ?? '').toLowerCase() === 'daemonhost'
      || /hôte de démon/i.test(String(profil.nom ?? ''));
    const corruptionInitiale = estDaemonhost && optionsRegles?.possessionDemoniaque === true ? 70 : (suivi?.corruption ?? 0);
    // IGG p. 81-82 : le Daemonhost entre en rencontre au palier « Réceptacle » (61-99 Corruption) de la
    // piste de Possession — l'état de possession est posé en même temps que ses 70 Corruption (VERIF-I27)
    const possessionInitiale = estDaemonhost && optionsRegles?.possessionDemoniaque === true
      ? { actif: true, palier: palierPossessionDe(corruptionInitiale)?.id ?? null, demonId: clone(profil.possession?.demonId ?? null) }
      : clone(suivi?.possession ?? profil.possession ?? null);
    return {
      id, profilId, nom,
      kind: profil.kind, role: profil.role, camp: profil.camp,
      taille: profil.taille, vitesse: profil.vitesse, image: profil.image ?? null,
      carac: { ...profil.carac }, competences: { ...profil.competences },
      armure: clone(profil.armure) ?? 0,
      armes: [...(profil.armes ?? [])],
      munitionsParArme: Object.fromEntries((profil.armes ?? []).map(a => [a, reserve.armes[a].chargeur ?? 0])), // chargeurs pleins au départ, p. 123
      resolution: profil.resolution,
      blessures: suivi?.blessures ?? 0,
      blessuresMax: d.blessuresMax,
      critiques: clone(suivi?.critiques ?? []),
      critiquesMax: d.critiquesMax,
      initiative: d.initiative,
      etats: clone(suivi?.etats ?? []),
      // p. 220 : 3 points de Destin au départ ; le Destin restant ne dépasse jamais le maximum,
      // diminué des points brûlés (un « Destin max » abaissé dans la fiche le plafonne aussi).
      destin: Math.min(suivi?.destin ?? destinMaxDe(profil), Math.max(0, destinMaxDe(profil) - (suivi?.destinBrule ?? 0))),
      destinBrule: suivi?.destinBrule ?? 0,
      destinMax: destinMaxDe(profil),
      effetsMission: [...(suivi?.effetsMission ?? [])], // activités qui durent jusqu'à la fin de la mission
      zoneId: zone,
      etat: ETATS_SUIVIS.includes(suivi?.etat) ? suivi.etat : 'actif', // l'état de la rencontre précédente suit le personnage
      reactionUtilisee: false, superioriteUtiliseeCeTour: false, avantageProchainTest: false,
      ignoreCritiquesTour: false, chargeMalusDefense: false, viseeActive: false, esquiveActive: false,
      couvertActif: null, saisirInitProchainRound: false, maladresseInitBas: false,
      aSubiPremiereCritique: false, desavantageTour: false, eviterDegatsActif: false, destinPourEmpereur: null,
      destinSurvie: false,
      // I27 : champs étendus (psychique, corruption, montures, boucliers/champs de force, vehicules)
      chargeWarp: 0, pouvoirsSoutenus: [], perilsEnAttente: null,
      corruption: corruptionInitiale, possession: possessionInitiale,
      mutations: clone(suivi?.mutations ?? []), malignites: clone(suivi?.malignites ?? []),
      perilsTech: clone(suivi?.perilsTech ?? []), marquesChaos: clone(suivi?.marquesChaos ?? []),
      montureId: null, sanglage: false,
      champForce: clone(profil.champForce) ?? null, bouclier: clone(profil.bouclier) ?? null,
      rouleauConsacre: profil.rouleauConsacre === true, // IPG p. 95 : lu par les Périls du Warp (début de tour, p. 165-166)
      // statut psyker du profil (Seuil Warp, pouvoirs, Psyk-out, abjuration : Core p. 161-163, IPG p. 91)
      // IPG p. 80 : une lame démoniaque « Familier » portée donne +4 au Seuil Warp
      psyker: profil.psyker && (profil.armes ?? []).some(a => effetDeArme(reserve.armes[a], 'familier-demon'))
        ? { ...clone(profil.psyker), bonusSeuilWarpObjet: 4 } : clone(profil.psyker) ?? null,
      // Tech-thralls (PL p. 112-114), familiers d'Inquisition (IPG p. 101-110), monture liée (IGG p. 173)
      techThrall: profil.techThrall === true,
      modeFamilier: profil.modeFamilier ?? null,
      categorieFamilier: profil.categorieFamilier ?? null,
      montureLiee: profil.montureLiee === true,
      augmetiques: [...(profil.augmetiques ?? [])],
      bouclierZoneBloquee: null, evasionVehiculeDR: 0,
      // IPG p. 77-93 : champs facultatifs du profil, recopiés seulement s'ils sont présents (absents = vides)
      ...(profil.demon === true ? { demon: true } : {}),
      ...(Array.isArray(profil.protections) && profil.protections.length ? { protections: [...profil.protections] } : {}),
      ...(profil.armureDes ? { armureDes: profil.armureDes } : {}), // Core p. 351-354 : trait Démon mineur
      ...(profil.formeEphemere === true ? { formeEphemere: true } : {}), // Core p. 353-354, IGG p. 139
      ...(Array.isArray(profil.capacites) && profil.capacites.length ? { capacites: [...profil.capacites] } : {}), // CAPACITES_PROFIL
      ...(profil.protectionGaz ? { protectionGaz: profil.protectionGaz } : {}) // Core p. 144
    };
  });
  // p. 199 : le camp surpris subit la condition 'surpris' pendant le round de surprise
  if (surprise !== null) {
    const campSurpris = CAMP_SURPRENANT(surprise) === 'pj' ? 'ennemi' : 'pj';
    for (const p of participants) {
      if (p.camp === campSurpris && !p.etats.some(e => e.id === 'surpris')) p.etats = [...p.etats, { id: 'surpris' }];
    }
  }
  const armes = {};
  for (const p of participants) for (const a of p.armes) armes[a] = clone(reserve.armes[a]);
  // p. 128 : l'attaque à mains nues (0 + BF, Inefficace) existe même sans arme de mêlée portée.
  if (!armes['mains-nues'] && reserve.armes['mains-nues']) armes['mains-nues'] = clone(reserve.armes['mains-nues']);
  return {
    version: VERSION_RENCONTRE, round: 0, indexTour: 0, ordre: [], enAttente: null,
    journal: [{ round: 0, texte: 'Rencontre composée.', type: 'info' }],
    participants, armes,
    zones: clone(zones),
    // p. 314 + IGG (Q6) : options de règles du MJ, toutes désactivées par défaut
    options: { ...OPTIONS_INQUISITION_DEFAUT, ...(optionsRegles ?? {}) },
    vehicules: [], // I27 : véhicules de la rencontre (normaliserVehicule, p. 225-226)
    superiorite: Math.max(0, Math.min(3, Number(superioriteInitiale) || 0)), // p. 196 : maximum +3 avant le combat
    surprise,
    surpriseJouee: false,
    roundSurprise: surprise !== null, // p. 199 : round de surprise
    troupesVaincuesCeRound: 0,
    dernierTest: null, dernierOppose: null,
    engages: []
  };
}

/**
 * Modifie les options de règles du MJ (p. 314, IGG p. 50/79-83) : `patch` est fusionné dans
 * `state.options` (ex. `{ tirEnMelee: true }`). Toutes les options restent désactivables à tout moment.
 */
export function definirOptionsRegles(state, patch = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new RangeError('definirOptionsRegles exige un objet de patch (ex. { tirEnMelee: true }).');
  const options = { ...(state.options ?? {}), ...clone(patch) }; // repli v1 : champ `options` absent
  const texteMaj = Object.entries(patch).map(([k, v]) => {
    const o = OPTION_REGLE_JOURNAL[k];
    return o ? `${o.libelle} ${v ? 'activée' : 'désactivée'} (${o.page})` : `« ${k} » ${v ? 'activée' : 'désactivée'}`;
  }).join(', ');
  return noter({ ...state, options }, `Options de règles mises à jour : ${texteMaj}.`, 'option');
}

/**
 * Renfort en cours de rencontre (décision MJ 28/11, comme Warhammer « C27 » dans js/core/store.js) :
 * compose le(s) participant(s) depuis la réserve exactement comme `composerRencontre` (mêmes champs,
 * mêmes options de règles), puis l'insère à son rang d'Initiative dans le round en cours. Un rang déjà
 * dépassé (avant l'acteur courant dans `ordre`) attend le round suivant, puisque `indexTour` n'avance
 * que vers l'avant ; au round suivant, `commencerRound` retriee tout l'ordre (p. 198).
 * `state` : la rencontre en cours ; `reserve` : la réserve (le profil doit s'y trouver) ;
 * `profilId` : id du profil de la réserve ; `{ zoneId, n }` : zone d'arrivée et nombre d'exemplaires
 * (un PJ ne peut être renforcé qu'en un seul exemplaire, comme à la composition).
 * Aucune règle nouvelle : la composition est déléguée à `composerRencontre`, le rang à `trierOrdre` (p. 198).
 */
export function ajouterRenfort(state, reserve, profilId, { zoneId = null, n = 1 } = {}) {
  if (!state || !Array.isArray(state.participants) || !Array.isArray(state.ordre)) throw new RangeError('ajouterRenfort exige une rencontre en cours.');
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const profil = trouverProfil(reserve, profilId);
  if (!profil) throw new RangeError(`Profil introuvable : ${profilId}.`);
  const nombre = Math.max(1, Math.min(20, Math.trunc(Number(n) || 1)));
  // comme à la composition : un PJ ne figure qu'une fois, y compris s'il est déjà en jeu
  if (profil.kind === 'PJ' && (nombre > 1 || state.participants.some(p => p.profilId === profilId))) {
    throw new RangeError(`${profil.nom} ne peut figurer qu’une fois dans la rencontre.`);
  }
  const zone = zoneId ?? state.zones?.[0]?.id ?? null;
  if (zone && !state.zones.some(z => z.id === zone)) throw new RangeError(`Zone inconnue : ${zone}.`);
  // Composition identique à composerRencontre (mêmes champs, mêmes options), sur une rencontre jetable.
  const entrees = Array.from({ length: nombre }, () => ({ id: profilId, zoneId: zone }));
  const composee = composerRencontre(reserve, entrees, { zones: state.zones, optionsRegles: state.options ?? null });
  // Un exemplaire déjà présent garde le nommage « -2 », « -3 »… de la composition.
  const idsPris = new Set(state.participants.map(p => p.id));
  const presents = state.participants.filter(p => p.profilId === profilId).length;
  const nouveaux = composee.participants.map((p, i) => {
    const rang = presents + i + 1;
    return rang === 1 && !idsPris.has(p.id)
      ? p
      : { ...p, id: idExemplaire(profilId, rang, idsPris), nom: `${profil.nom} ${rang}` };
  });
  let next = {
    ...state,
    participants: [...state.participants, ...nouveaux],
    armes: { ...state.armes, ...composee.armes }
  };
  // Insertion à son rang d'Initiative dans la piste figée du round en cours (comme Warhammer C27).
  let enRound = false;
  if (state.ordre.length && state.round > 0) {
    enRound = true;
    // p. 198 : Initiative décroissante puis Réflexes ; comparée à TOUTE la piste du round (vaincus compris,
    // qui y restent), sans les drapeaux du round suivant (saisir l'initiative, maladresse)
    const passeAvant = (a, b) => (b.initiative !== a.initiative ? a.initiative > b.initiative : cleReflexes(a) > cleReflexes(b));
    let ordre = [...state.ordre];
    let indexTour = state.indexTour;
    for (const nv of nouveaux) {
      let pos = ordre.length;
      for (let i = 0; i < ordre.length; i++) {
        const existant = participant(next, ordre[i]);
        if (existant && passeAvant(nv, existant)) { pos = i; break; }
      }
      ordre.splice(pos, 0, nv.id);
      if (pos <= indexTour) indexTour += 1; // rang déjà dépassé : il agit au round suivant
    }
    next = { ...next, ordre, indexTour };
  }
  return noter(next, nouveaux.map(p => p.nom).join(', ') +
    (enRound
      ? ` entre en renfort au round ${state.round} (rang d’Initiative, p. 198).`
      : ' rejoint la rencontre avant le round 1.'), 'info');
}

/**
 * États qui suivent le personnage d'une rencontre à l'autre (`suivi.etat`, absent = « actif ») : la mort (p. 215),
 * Mourant et Inconscient (p. 214-215 : le livre ne dit pas qu'ils cessent avec la rencontre ; le MJ les corrige
 * dans Préparer), et le familier retiré du service (IPG p. 101). Fui ou vaincu : actif à la rencontre suivante.
 */
export const ETATS_SUIVIS = Object.freeze(['inconscient', 'mourant', 'mort', 'retire-du-service']);

/**
 * Reporte sur la réserve ce qui reste aux PJ : blessures, critiques, destin, destinBrule, etats, etat, corruption,
 * mutations, malignites, perilsTech, possession, marquesChaos. Un PNJ attaché à un PJ (familier, Tech-thrall,
 * monture liée : `garderSuivi`) reporte blessures, critiques, etats, etat et corruption (premier exemplaire seulement).
 */
export function reporterSurReserve(reserve, rencontre) {
  let r = reserve;
  for (const fin of rencontre.participants.filter(x => x.kind !== 'PJ' && x.id === x.profilId && garderSuivi(trouverProfil(r, x.profilId)))) {
    const p = participant((fin.effetsTemporaires ?? []).reduce((s, e) => finEffetTemporaire(s, fin.id, e.cle), rencontre), fin.id);
    r = modifierProfil(r, p.profilId, {
      suivi: {
        blessures: p.blessures, critiques: clone(p.critiques), etats: clone(p.etats), corruption: p.corruption ?? 0, // IPG p. 108 : Périls sur le familier
        ...(ETATS_SUIVIS.includes(p.etat) ? { etat: p.etat } : {}) // IPG p. 101 : perdu ou Exténué, il le reste
      }
    });
  }
  for (const fin of rencontre.participants.filter(x => x.kind === 'PJ' && trouverProfil(r, x.profilId))) {
    // Les états d'une hallucination ou d'une mine partent avec la rencontre (IPG p. 89-90)
    const p = participant((fin.effetsTemporaires ?? []).reduce((s, e) => finEffetTemporaire(s, fin.id, e.cle), rencontre), fin.id);
    r = modifierProfil(r, p.profilId, {
      suivi: {
        blessures: p.blessures,
        critiques: clone(p.critiques),
        destin: p.destin, destinBrule: p.destinBrule,
        etats: clone(p.etats),
        corruption: p.corruption ?? 0, // I27 : Corruption et suites (p. 221-224)
        mutations: clone(p.mutations ?? []), malignites: clone(p.malignites ?? []),
        perilsTech: clone(p.perilsTech ?? []),
        ...(ETATS_SUIVIS.includes(p.etat) ? { etat: p.etat } : {}), // p. 214-215 : absent = actif
        // IGG p. 50, 79-83 : la possession et les Marques du Chaos suivent aussi le PJ ; absentes, rien n'est écrit.
        ...(p.possession ? { possession: clone(p.possession) } : {}),
        ...(p.marquesChaos?.length ? { marquesChaos: clone(p.marquesChaos) } : {}),
        ...(p.effetsMission?.length ? { effetsMission: [...p.effetsMission] } : {}) // Core p. 233, IPG p. 131
      }
    });
  }
  return r;
}

// ---------------------------------------------------------------------------
// Ordre de tour (p. 198-199)
// ---------------------------------------------------------------------------

function cleReflexes(p) {
  return p.competences['Réflexes'] ?? p.carac.Ag ?? 0; // p. 198 : à Initiative égale, Réflexes décroissant
}

function trierOrdre(state, ids) {
  return [...ids].sort((a, b) => {
    const pa = participant(state, a), pb = participant(state, b);
    if (pa.saisirInitProchainRound !== pb.saisirInitProchainRound) return pa.saisirInitProchainRound ? -1 : 1; // p. 209 : saisir l'initiative place en haut
    if (pa.maladresseInitBas !== pb.maladresseInitBas) return pa.maladresseInitBas ? 1 : -1; // p. 355 : maladresse 1 en bas
    if (pb.initiative !== pa.initiative) return pb.initiative - pa.initiative; // p. 198 : Initiative décroissante
    return cleReflexes(pb) - cleReflexes(pa); // p. 198 : Réflexes décroissant
  });
}

/** Détecte une égalité exacte d'Initiative et de Réflexes entre deux voisins de l'ordre (p. 198). */
function detecterEgaliteInit(state, ordre) {
  for (let i = 0; i + 1 < ordre.length; i++) {
    const a = participant(state, ordre[i]), b = participant(state, ordre[i + 1]);
    if (a.initiative === b.initiative && cleReflexes(a) === cleReflexes(b)) return { a: a.id, b: b.id };
  }
  return null;
}

function reordonnerEgalite(s, a, b, gagnant) {
  const ordre = [...s.ordre];
  const ia = ordre.indexOf(a), ib = ordre.indexOf(b);
  if (ia === -1 || ib === -1) return s;
  const autre = gagnant === a ? b : a;
  ordre.splice(Math.max(ia, ib), 1);
  ordre.splice(Math.min(ia, ib), 1);
  ordre.splice(Math.min(ia, ib), 0, gagnant, autre);
  return { ...s, ordre };
}

/**
 * Ouvre un round. Si la surprise n'a pas encore été jouée, c'est le round 0 de surprise : seul le camp
 * surprenant agit (p. 199). Sinon le round est incrémenté, les drapeaux de tour des participants en jeu
 * sont remis à zéro, `saisirInitProchainRound` place en haut (p. 209) et `maladresseInitBas` en bas (p. 355).
 * Égalité d'Initiative et de Réflexes exacte (p. 198) : `enAttente = { type: 'egalite-init', a, b }`,
 * ou résolution directe via `options.ordreEgalites` ({ 'a|b': gagnantId }).
 */
export function commencerRound(state, { ordreEgalites = {}, des = null } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  return commencerRoundInterne(state, ordreEgalites, des);
}

function commencerRoundInterne(state, ordreEgalites, des) {
  const surpriseEnCours = state.surprise !== null && !state.surpriseJouee;
  const round = surpriseEnCours ? 0 : state.round + 1; // p. 199 : le round de surprise est le round 0
  const campActif = surpriseEnCours ? CAMP_SURPRENANT(state.surprise) : null;
  let actifs = state.participants.filter(enJeu);
  if (campActif) actifs = actifs.filter(p => p.camp === campActif); // p. 199 : seul le camp surprenant agit
  const ordre = trierOrdre(state, actifs.map(p => p.id));
  let next = {
    ...state, round, ordre, indexTour: 0,
    surpriseJouee: state.surprise !== null ? true : state.surpriseJouee,
    roundSurprise: surpriseEnCours,
    troupesVaincuesCeRound: 0,
    enAttente: null,
    // p. 209 (saisir l'initiative) et p. 355 (maladresse 1) sont consommés par ce tri ;
    // les drapeaux de tour (Réaction p. 199, Charge p. 207, Esquive p. 208, Destin p. 220, maladresse 2
    // p. 355) durent « jusqu'au début de votre prochain tour » de chaque acteur : ils ne sont remis à
    // zéro que dans debutTour, au début du tour de chaque acteur, et jamais pour tous au changement de round.
    participants: state.participants.map(p => (enJeu(p)
      ? { ...p, saisirInitProchainRound: false, maladresseInitBas: false }
      : p))
  };
  next = noter(next, `Round ${round}${surpriseEnCours ? ' (surprise, p. 199)' : ''} — ordre : ${ordre.map(id => `${participant(next, id).nom} (Init ${participant(next, id).initiative})`).join(', ')}.`, 'round');
  const egalite = detecterEgaliteInit(next, ordre);
  if (egalite) {
    const cle = [egalite.a, egalite.b].sort().join('|');
    const g = ordreEgalites[cle];
    if (g === egalite.a || g === egalite.b) {
      next = reordonnerEgalite(next, egalite.a, egalite.b, g);
      next = noter(next, `Égalité d'Initiative et de Réflexes entre ${participant(next, egalite.a).nom} et ${participant(next, egalite.b).nom} : ${participant(next, g).nom} passe devant (choix du MJ, p. 198).`, 'resultat');
    } else {
      next = { ...next, enAttente: { type: 'egalite-init', a: egalite.a, b: egalite.b } };
      next = noter(next, `Égalité d'Initiative et de Réflexes entre ${participant(next, egalite.a).nom} et ${participant(next, egalite.b).nom} : en attente de résoudre l’égalité d’Initiative (p. 198).`, 'alerte');
      return next;
    }
  }
  return sauterInactifs(next, des, true);
}

/** Résout une égalité d'Initiative (p. 198) : le gagnant passe devant l'autre. */
export function resoudreEgaliteInitiative(state, gagnantId, des = null) {
  const e = state.enAttente;
  if (!e || e.type !== 'egalite-init') return noter(state, 'Aucune égalité d’Initiative en attente.', 'erreur');
  if (gagnantId !== e.a && gagnantId !== e.b) return noter(state, `Gagnant inconnu : ${gagnantId} (attendu : ${e.a} ou ${e.b}).`, 'erreur');
  let s = reordonnerEgalite(state, e.a, e.b, gagnantId);
  s = { ...s, enAttente: e.apres ?? null };
  s = noter(s, `Égalité d'Initiative résolue : ${participant(s, gagnantId).nom} agit avant ${participant(s, gagnantId === e.a ? e.b : e.a).nom} (p. 198).`, 'resultat');
  return sauterInactifs(s, des, true);
}

/** Avance jusqu'au prochain participant pouvant agir ; applique les effets de début de tour. */
function sauterInactifs(state, des, neuf = false) {
  let s = state;
  while (s.indexTour < s.ordre.length && !peutAgir(participant(s, s.ordre[s.indexTour]))) s = { ...s, indexTour: s.indexTour + 1 };
  if (s.indexTour < s.ordre.length) return debutTour(s, s.ordre[s.indexTour], des);
  s = finDeRound(s);
  if (neuf && (!s.ordre.length || !s.ordre.some(id => peutAgir(participant(s, id))))) {
    return noter(s, 'Aucun participant ne peut agir : le round est terminé.', 'round');
  }
  return commencerRoundInterne(s, {}, des);
}

/** Fin de round : les Mourants meurent (p. 215) ; fin du round de surprise -> ±1 Supériorité (p. 199). */
function finDeRound(s) {
  let r = s;
  for (const p of r.participants.filter(p => p.etat === 'mourant')) {
    // p. 215 : critiques non traitées > bonus d'E -> mort en fin de round
    r = appliquerChangementEtat(r, p.id, 'mort');
    r = noter(r, `${p.nom} succombe à ses blessures en fin de round (p. 215).`, 'alerte');
  }
  if (r.roundSurprise) {
    // p. 199 : fin du round de surprise, +1 Supériorité si le PJ surprend, -1 (min 0) s'il est surpris
    r = ajusterSuperioriteInterne(r, r.surprise === 'pj' ? +1 : -1, 'fin du round de surprise (p. 199)');
    r = { ...r, roundSurprise: false };
    r = { ...r, participants: r.participants.map(p => (p.etats.some(e => e.id === 'surpris') ? { ...p, etats: p.etats.filter(e => e.id !== 'surpris') } : p)) };
  }
  // I27b (IPG p. 91) : la grenade Psyk-out dure 3 rounds — décompte en fin de round (moteur)
  for (const p of r.participants) {
    if (!(Number(p.malusSeuilWarpRounds ?? 0) > 0)) continue;
    const res = finRoundPsykOut(p);
    r = maj(r, p.id, res.cible);
    if (res.expire) r = noter(r, `L'effet de la grenade Psyk-out sur ${p.nom} expire (3 rounds, p. 91).`, 'info');
  }
  r = decompterEffetsInquisition(r);
  return r;
}

/** Début du tour d'un acteur : drapeaux remis à zéro, Enflammé (p. 356), Désespéré (p. 197, 318), Périls du Warp en attente (p. 165-166), chute de monture (p. 203). */
function debutTour(s, id, des) {
  let r = maj(s, id, {
    reactionUtilisee: false, superioriteUtiliseeCeTour: false, chargeMalusDefense: false,
    esquiveActive: false, ignoreCritiquesTour: false, desavantageTour: false, destinPourEmpereur: null,
    bouclierZoneBloquee: null, bouclierZoneBloqueeRound: null, evasionVehiculeDR: 0 // p. 142, 227 : valables jusqu'au prochain tour du porteur
  });
  const p = participant(r, id);
  // Core p. 225 : le véhicule agit au tour de son conducteur ; ce qu'il a fait depuis devient « son dernier tour »
  const conduit = p.posteVehicule === 'conducteur' ? vehiculeDe(r, p.vehiculeId) : null;
  if (conduit?.deplace) r = remplacerVehicule(r, { ...conduit, deplace: conduit.deplace === 'cours' ? 'dernier' : null });
  const enflamme = p.etats.find(e => e.id === 'enflamme');
  if (enflamme) {
    // p. 356 : Enflammé fait 1d5 (mineur) / 1d10 (majeur) au début du tour, ignorant l'armure
    const expr = enflamme.niveau === 'majeur' ? '1d10' : '1d5';
    const deg = lancerDes(des, expr, { id, etat: 'enflamme', phase: 'debut-tour' });
    r = appliquerDegatsIgnorantArmure(r, id, deg, des);
  }
  r = toxineDebutTour(r, id, des); // IPG p. 80
  r = subirZone(r, id, des); // IPG p. 78, 89-90 : zone d'une arme Null, gaz
  // p. 165-166 : Périls du Warp en attente (test de contrôle raté à la fin du tour précédent)
  let q = participant(r, id);
  if (enJeu(q) && q.perilsEnAttente) {
    const mem = desMemoire(des);
    const res = resoudrePerilsWarp(versActeur(q), { consecratedScroll: q.rouleauConsacre === true }, mem.des); // p. 165-166
    if (res.enAttenteRelanceScroll) {
      // p. 95 : Rouleau consacré — choix du porteur à relayer (relancerScroll) ; le reste du début
      // de tour (Désespéré, etc.) est quand même appliqué
      r = { ...majActeur(r, id, res.acteur), enAttente: { type: 'relance-scroll', action: 'perilsWarp', params: { id, consecratedScroll: true }, jetScroll: res.jetScroll, motif: res.motif, jets: mem.vus } };
      r = noter(r, `Périls du Warp ${de(q.nom)} (1d100=${res.jetScroll}) : relance du Rouleau consacré en attente (p. 95).`, 'alerte');
    } else {
      r = majActeur(r, id, res.acteur); // p. 166 : dégâts/états/Corruption appliqués, chargeWarp = 0, pouvoirsSoutenus vidés
      r = noter(r, `Périls du Warp pour ${q.nom} (1d100=${res.jet} + 10x${res.excedent} = ${res.total}) : ${res.entree?.nom ?? ''} (p. 165-166).`, 'alerte');
      r = suitesPerils(r, id, res.entree, mem.des);
    }
    q = participant(r, id);
  }
  q = participant(r, id);
  // p. 162 : un pouvoir maintenu se voit à chaque tour du psyker
  if (enJeu(q) && q.pouvoirsSoutenus?.length) {
    r = noterFait(r, 'soutenirPouvoir', id, { discipline: q.pouvoirsSoutenus[0].discipline ?? null, cibles: [...new Set(q.pouvoirsSoutenus.flatMap(x => x.cibles ?? []))] });
  }
  if (q.kind === 'PNJ' && enJeu(q)) {
    const res = resolutionEffective(r, q);
    // p. 197 : au début du tour, Supériorité > Résolution -> Désespéré (Condition des PNJ uniquement, p. 197)
    // p. 323 : un profil sans Résolution (Serviteur, « voir traits ») ne devient jamais Désespéré
    if (res !== null && verifierDesespere(r.superiorite, res) && !q.etats.some(e => e.id === 'desespere')) {
      r = maj(r, id, { etats: [...q.etats, { id: 'desespere' }] });
      r = noter(r, `${q.nom} est Désespéré (Supériorité ${r.superiorite} > Résolution ${res}, p. 197, 318).`, 'alerte');
    }
  }
  return r;
}

/**
 * Fin du tour de l'acteur courant : Hémorragique (p. 356) puis, si Charge Warp > Seuil Warp, test de
 * contrôle (p. 166, `verifierDepassementWarp` — `opts.optionId` lui est transmis, VERIF-I10).
 */
function finDeTour(s, id, des, opts = {}) {
  const p = participant(s, id);
  if (!enJeu(p)) return s;
  let r = s;
  const hem = p.etats.find(e => e.id === 'hemorragique');
  if (hem) {
    const deg = degatsEtatTour('hemorragique', hem.niveau, e => lancerDes(des, e, { id, etat: 'hemorragique', phase: 'fin-tour' })); // p. 356 : fin de tour, ignore l'armure
    r = appliquerDegatsIgnorantArmure(r, id, deg, des, { arreterApresCritique: 'hemorragique' });
  }
  // p. 166 : fin de tour, Charge Warp > Seuil Warp -> test de Maîtrise psychique de contrôle
  const q = participant(r, id);
  if (enJeu(q) && (Number(q.chargeWarp ?? 0) || 0) > seuilWarpDe(versActeur(q))) {
    const avantages = opts.avantages ?? [];
    const desavantages = opts.desavantages ?? [];
    const res = verifierDepassementWarp(versActeur(q), des, { avantages, desavantages, optionId: opts.optionId ?? null });
    if (res.enAttenteInversion) {
      // p. 189 : inversion du test de contrôle en attente -> choisirInversion (cas 'verifierWarp', VERIF-I10)
      return enAttenteMoteur(r, 'verifierWarp', { id, avantages, desavantages }, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
    }
    r = majActeur(r, id, res.acteur);
    if (res.depasse) {
      r = noter(r, res.reussi
        ? `${q.nom} contient sa Charge Warp (Maîtrise psychique ${res.test.jet} : succès, DR +${res.test.dr}) ; pouvoirs soutenus Overt (p. 166).`
        : `${q.nom} — Maîtrise psychique ${res.test.jet} : échec (DR ${res.test.dr}) ; Périls du Warp en attente au prochain tour (excédent ${res.perilsEnAttente?.excedent}, p. 166).`, 'test');
    }
  }
  // I27b (IPG p. 108) : Soul-ground du Psyber-Familier — -1 Charge Warp en fin de tour (moteur)
  const q2 = participant(r, id);
  if (enJeu(q2) && q2.soulGround === true) {
    const res = soulGroundFinDeTour(versActeur(q2));
    r = majActeur(r, id, res.acteur);
    if (res.perte > 0) r = noter(r, `${q2.nom} perd ${res.perte} Charge Warp (Soul-ground du Psyber-Familier, p. 108) = ${res.acteur.chargeWarp}.`, 'test');
  }
  return r;
}

/**
 * Passe le tour de l'acteur courant : applique Hémorragique en fin de tour (p. 356) et le test de
 * contrôle Warp si la Charge dépasse le Seuil (p. 166), puis en fin de round les Mourants meurent
 * (p. 215) et le round de surprise se termine (±1 Supériorité, p. 199) ; enfin début de tour de
 * l'acteur suivant (drapeaux, Enflammé p. 356, Périls en attente p. 165-166, Désespéré p. 197).
 * `des` sert aux jets d'état ; `opts.optionId` est transmis à `verifierDepassementWarp` (VERIF-I10).
 */
export function passerTour(state, des = null, opts = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  if (!state.round && !state.ordre.length) return commencerRoundInterne(state, {}, des);
  let s = state;
  const acteur = acteurCourant(s);
  if (acteur) s = finDeTour(s, acteur.id, des, opts);
  // VERIF-I10 : une attente d'inversion ouverte par le test de contrôle (p. 189, cas 'verifierWarp') est
  // conservée, même si le round boucle (commencerRoundInterne remet enAttente à null)
  const attenteWarp = s.enAttente;
  s = { ...s, indexTour: s.indexTour + 1, enAttente: s.enAttente ?? null, dernierTest: null };
  s = sauterInactifs(s, des, false);
  if (attenteWarp && s.enAttente !== attenteWarp) {
    // même si un relais du Rouleau s'ouvre au début du tour suivant, l'attente Warp n'est pas
    // perdue : elle est chaînée derrière l'attente en cours (`apres`) et restaurée à sa clôture.
    // Si l'attente en cours EST l'attente Warp (aucun relais ouvert), on ne la chaîne pas à elle-même.
    s = { ...s, enAttente: s.enAttente ? { ...s.enAttente, apres: attenteWarp } : attenteWarp };
  }
  return s;
}

// ---------------------------------------------------------------------------
// Zones, engagements
// ---------------------------------------------------------------------------

/**
 * Déplace un participant vers une autre zone (p. 199-200) : perd couvert et visée (p. 207, 210), et les
 * engagements inter-zones. I27 : un cavalier emmène sa monture avec lui (mouvement synchronisé, p. 203,
 * sans test de chute) ; une monture déplacée contre son gré fait tester la chute du cavalier (p. 203).
 */
export function deplacerZone(state, id, zoneId, des = null) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!state.zones.some(z => z.id === zoneId)) return noter(state, `Zone inconnue : ${zoneId}.`, 'erreur');
  let s = state;
  // p. 225-226 : un occupant qui part seul vers une autre zone que son véhicule en descend
  const vehicule = p.vehiculeId ? vehiculeDe(state, p.vehiculeId) : null;
  if (p.vehiculeId && vehicule?.zoneId !== zoneId) s = descendreVehicule(s, { id });
  s = maj(s, id, { zoneId, couvertActif: null, viseeActive: false });
  // p. 199-200 : un engagement exige d'être dans la même zone ; on ne garde que les engagements
  // dont les deux participants partagent encore une zone (les engagements inter-zones sont rompus)
  s = { ...s, engages: s.engages.filter(([a, b]) => participant(s, a)?.zoneId === participant(s, b)?.zoneId) };
  s = noter(s, `${p.nom} se déplace vers ${state.zones.find(z => z.id === zoneId).nom} (p. 199-200).`, 'action');
  // p. 203 : la monture accompagne son cavalier (mouvement dirigé : pas de test de chute)
  const monture = p.montureId ? participant(s, p.montureId) : null;
  if (monture && enJeu(monture)) {
    s = maj(s, monture.id, { zoneId });
    s = noter(s, `${monture.nom} accompagne ${p.nom} vers ${state.zones.find(z => z.id === zoneId).nom} (monture, p. 203).`, 'action');
  }
  // p. 203 : la monture déplacée contre son gré -> test de chute du cavalier (succès automatique si sanglé)
  const cavalierId = p.monteePar ?? null;
  const cavalier = cavalierId ? participant(s, cavalierId) : null;
  if (cavalier && enJeu(cavalier) && cavalier.montureId === p.id) {
    // Avec des dés : monture déplacée contre son gré, test de chute (p. 203). Sans dés (sélecteur de
    // zone de l'écran) : mouvement dirigé de la monture, le cavalier suit en selle sans test (p. 203).
    if (des) s = chuteCavalier(s, cavalierId, 'deplacee', des);
    // p. 203 : le cavalier rejoint la Zone de sa monture dans les deux cas — succès : il reste en
    // selle et suit la monture ; échec : il tombe à portée Immédiate de la monture, donc dans sa Zone
    s = maj(s, cavalierId, { zoneId, couvertActif: null, viseeActive: false });
    if (!des) s = noter(s, `${cavalier.nom} suit sa monture ${p.nom} (p. 203).`, 'action');
  }
  // p. 199-200 : après le déplacement de la monture ou du cavalier, seuls restent les engagements
  // dont les deux participants partagent encore une zone
  s = { ...s, engages: s.engages.filter(([a, b]) => participant(s, a)?.zoneId === participant(s, b)?.zoneId) };
  // IPG p. 78, 89-90 : ceux qui viennent d'entrer dans la zone en subissent les effets
  return entrerDansZone(s, s.participants.filter(q => q.zoneId === zoneId && participant(state, q.id).zoneId !== zoneId).map(q => q.id));
}

/**
 * Test de chute du cavalier (p. 203) : `motif 'deplacee'` (monture déplacée contre son gré) ou
 * `motif 'a-terre'` (monture à terre -> le cavalier saute de son dos). Échec : le cavalier tombe
 * À terre à portée Immédiate de la monture et descend de sa monture.
 */
function chuteCavalier(s, cavalierId, motif, des) {
  const cav = participant(s, cavalierId);
  if (!cav || !enJeu(cav) || !cav.montureId) return s;
  const monture = participant(s, cav.montureId);
  if (!monture || !enJeu(monture)) return s;
  const chute = verifierChuteMonture({ cavalier: versActeur(cav), arnachageSanglage: cav.sanglage === true, motif }, des);
  let r = s;
  if (chute.test) {
    r = noter(r, `${cav.nom} — ${motif === 'deplacee' ? 'Athlétisme (Équitation) / Rapport (Animaux)' : 'Réflexes'} ${chute.test.jet} : ${chute.test.reussi ? 'succès' : 'échec'} (${motif === 'deplacee' ? 'monture déplacée' : 'monture à terre'}, p. 203).`, 'test');
  }
  if (chute.aTerre) {
    // p. 203 : le cavalier tombe à terre à portée Immédiate de la monture et en descend
    r = maj(r, cavalierId, { montureId: null, sanglage: false });
    r = maj(r, monture.id, { monteePar: null });
    r = appliquerEtatInterne(r, cavalierId, 'a-terre', 'mineur', des);
    r = noter(r, `${cav.nom} tombe ${de(monture.nom)} et est À terre à portée Immédiate de la monture (p. 203).`, 'alerte');
  } else if (motif === 'a-terre') {
    // p. 203 : le cavalier saute de sa monture et retombe sur ses pieds (à portée Immédiate)
    r = maj(r, cavalierId, { montureId: null, sanglage: false });
    r = maj(r, monture.id, { monteePar: null });
    r = noter(r, `${cav.nom} saute ${de(monture.nom)} et retombe sur ses pieds à portée Immédiate (p. 203).`, 'action');
  }
  return r;
}

/**
 * p. 203 : si la monture d'un cavalier vient d'être mise À terre, le cavalier teste ses Réflexes
 * pour sauter de son dos (sinon il tombe À terre et descend de sa monture).
 */
function chuteCavalierSiMontureATerre(s, montureId, des) {
  if (!des) return s;
  const monture = participant(s, montureId);
  if (!monture || !monture.monteePar) return s;
  if (!enJeu(monture) || !monture.etats.some(e => e.id === 'a-terre')) return s;
  // rencontre ancienne : `monteePar` d'une monture quittée sans être libérée ; le cavalier n'est plus dessus
  if (participant(s, monture.monteePar)?.montureId !== monture.id) return s;
  return chuteCavalier(s, monture.monteePar, 'a-terre', des);
}

/** Définit les traits environnementaux d'une zone (p. 204). */
export function definirTraitsZone(state, zoneId, traits) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  if (!state.zones.some(z => z.id === zoneId)) return noter(state, `Zone inconnue : ${zoneId}.`, 'erreur');
  const s = { ...state, zones: state.zones.map(z => (z.id === zoneId ? { ...z, traits: clone(traits) } : z)) };
  const zone = s.zones.find(z => z.id === zoneId);
  return noter(s, `Traits de la zone ${zone?.nom ?? zoneId} : ${traits.map(t => (t.valeur !== undefined ? `${t.id} ${t.valeur}` : t.id)).join(', ') || 'aucun'} (p. 204).`, 'zone');
}

/** Engage deux participants (p. 212). */
export function engager(state, idA, idB) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  if (!participant(state, idA) || !participant(state, idB)) return noter(state, 'Participant introuvable.', 'erreur');
  return noter(ajouterEngagement(state, idA, idB), `${participant(state, idA).nom} et ${participant(state, idB).nom} sont Engagés (p. 212).`, 'action');
}

/** Met fin à un engagement (p. 207, 212). */
export function desengager(state, idA, idB) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  return noter(retirerEngagement(state, idA, idB), `${participant(state, idA)?.nom ?? idA} et ${participant(state, idB)?.nom ?? idB} ne sont plus Engagés (p. 207).`, 'action');
}

// ---------------------------------------------------------------------------
// Avantage/Désavantage et Supériorité (p. 189, 196)
// ---------------------------------------------------------------------------

/** Avantages d'un acteur (aide p. 189/208, Destin p. 220). */
function collecterAvantages(p, base = []) {
  const avantages = [...base];
  if (p.avantageProchainTest) avantages.push('aide'); // p. 189, 208 : aider -> Avantage
  return avantages;
}

/**
 * Consomme les bonus « au prochain test » d'un participant après son test : l'Avantage d'aide ne vaut
 * que pour le prochain test (p. 208, 220) et « Pour l'Empereur » ne remplace le résultat que d'un seul
 * test (p. 220).
 */
function consommerBonusTest(s, id) {
  const p = participant(s, id);
  if (!p) return s;
  const changement = {};
  if (p.avantageProchainTest) changement.avantageProchainTest = false;
  if (p.destinPourEmpereur !== null && p.destinPourEmpereur !== undefined) changement.destinPourEmpereur = null;
  return Object.keys(changement).length ? maj(s, id, changement) : s;
}

/** Désavantages d'un acteur (maladresse 2, p. 355). */
function collecterDesavantages(p, base = []) {
  const desavantages = [...base];
  if (p.desavantageTour) desavantages.push('maladresse-2'); // p. 355
  return desavantages;
}

// --- Condition Aveuglé (p. 356) -------------------------------------------------

/** p. 356 : Aveuglé — les tests de vue (Tir, Vigilance (Vue)) ne réussissent que sur 01-05. */
const estAveugle = p => (p?.etats ?? []).some(e => e.id === 'aveugle');
const estTestDeVue = c => /^Tir\b/.test(c) || c === 'Vigilance (Vue)'; // p. 356 : « Ranged Tests », Awareness (Sight)
const estTestMeleeOuEsquive = c => /^Mêlée\b/.test(c) || c === 'Réflexes (Esquive)'; // p. 356 : Melee et Reflexes (Dodge) en Désavantage

/**
 * p. 356 : un Aveuglé ne réussit un test de vue que sur 01-05 — au-delà, échec forcé (sans
 * critique ; la maladresse de combat p. 213 peut encore frapper). Aperçu et options corrigés.
 */
function aveugleTestVue(ap) {
  const corriger = a => {
    if (!a || a.jet <= 5) return a; // p. 356 : 01-05 réussit
    const double = a.jet === 100 || a.jet % 11 === 0; // p. 213
    const combat = a.kind === 'melee' || a.kind === 'tir';
    // Échec forcé : au mieux un échec marginal -0, comme 96-00 (p. 188) ; un DR positif ferait encore
    // gagner un test opposé (p. 190) ou toucher en tir en mêlée (p. 314), recalculés sur le DR.
    const dr = Math.min(Number(a.dr) || 0, 0);
    return {
      ...a,
      dr,
      reussi: false,
      palier: palierResultat(dr, false),
      critique: false,
      maladresse: combat && (a.maladresseAuto || double)
    };
  };
  return { ...corriger(ap), options: (ap.options ?? []).map(corriger) };
}

/** Bonus de DR de Supériorité, une fois par tour, égal à la Supériorité totale (p. 196). */
function bonusSuperiorite(s, p, params) {
  if (params.utiliserSuperiorite && !p.superioriteUtiliseeCeTour && s.superiorite > 0) {
    return { bonusDR: s.superiorite, marquer: true };
  }
  return { bonusDR: 0, marquer: false };
}

// ---------------------------------------------------------------------------
// Attaques : helpers communs
// ---------------------------------------------------------------------------

/**
 * Distance entre deux participants (p. 201-202, 212) : engagés -> 'immediate' ; sinon selon l'écart
 * d'index des zones (même zone = courte, adjacente = moyenne, 2 zones = longue, 3+ = extreme).
 */
function distanceEntre(state, a, b) {
  if (state.engages.some(([x, y]) => (x === a.id && y === b.id) || (x === b.id && y === a.id))) return 'immediate'; // p. 212 : engagé
  const za = state.zones.findIndex(z => z.id === a.zoneId), zb = state.zones.findIndex(z => z.id === b.zoneId);
  return PORTEES[Math.min(1 + Math.abs(za - zb), PORTEES.length - 1)]; // p. 201-202, 212
}

/** Première arme de mêlée d'un participant (p. 211). */
function armeMeleeDe(state, p) {
  const a = (p.armes ?? []).map(id => state.armes[id]).find(x => x && x.type === 'melee');
  return a ?? null;
}

/** Portée effective de l'arme (p. 207 : Viser augmente la portée d'un cran au prochain tir). */
function porteeArmeEffective(p, arme) {
  const i = PORTEES.indexOf(arme.portee ?? 'courte');
  return PORTEES[Math.min(i + (p.viseeActive ? 1 : 0), PORTEES.length - 1)];
}

/**
 * Coût en munitions et effets d'un mode de tir (p. 123-125).
 * - normal : 1 mun, sauf arme Burst/Rapid Fire (p. 123 : ne consomme que si l'on utilise ces traits) ;
 * - rafale (Burst) : +1 DR, +1 mun (p. 124) ; Rapid Fire vaut toujours Burst (p. 124-125) ;
 * - rapide-spread / rapide-degats (Rapid Fire X) : X mun, au choix Spread ou Avantage + X dégâts (p. 125) ;
 * - surcharger (Supercharge X) : +X dégâts, munitions doublées (p. 125).
 */
function coutMode(arme, mode) {
  const aBurst = aTrait(arme, 'burst') || aTrait(arme, 'rapid-fire'); // p. 124-125
  const base = aBurst ? 0 : 1; // p. 123
  // IPG p. 85 : chargeur 1, sans recharge -> chaque tir le vide, en rafale ou non (choix : le trait Rafale ne le rend pas gratuit)
  if (effetDeArme(arme, 'digitale') && (mode === 'normal' || (mode === 'rafale' && aBurst))) return { cout: 1, bonusDR: mode === 'rafale' ? 1 : 0, bonusDegats: 0, avantages: [], spread: false };
  switch (mode) {
    case 'normal':
      return { cout: base, bonusDR: 0, bonusDegats: 0, avantages: [], spread: false };
    case 'rafale': {
      if (!aBurst) return null; // Burst requis (p. 124)
      return { cout: base + 1, bonusDR: 1, bonusDegats: 0, avantages: [], spread: false }; // +1 DR, -1 mun, p. 124
    }
    case 'rapide-spread':
    case 'rapide-degats': {
      const rf = traitDe(arme, 'rapid-fire');
      if (!rf) return null; // Rapid Fire requis (p. 125)
      const x = Number(rf.valeur) || 0;
      // p. 125 : -X munitions (chargeur >= X exigé, vérifié par le test munitions) ; au choix :
      // Spread (sans Avantage) OU Avantage à l'attaque ET +X dégâts
      return mode === 'rapide-degats'
        ? { cout: x, bonusDR: 0, bonusDegats: x, avantages: ['rapid-fire'], spread: false } // Avantage + +X dégâts, p. 125
        : { cout: x, bonusDR: 0, bonusDegats: 0, avantages: [], spread: true }; // Spread, p. 125
    }
    case 'surcharger': {
      const sc = traitDe(arme, 'supercharge');
      if (!sc) return null; // Supercharge requis (p. 125)
      // p. 125 : les munitions dépensées sont doublées ; une attaque surchargée est un tir réel (min 1 mun), doublé.
      // (choix : 2 munitions même pour une arme Burst/Rapid Fire dont le tir normal est gratuit, p. 123)
      return { cout: 2 * Math.max(1, base), bonusDR: 0, bonusDegats: Number(sc.valeur) || 0, avantages: [], spread: false };
    }
    default:
      return null;
  }
}

/** Entrées d'un aperçu pour re-jouer prevoirTest (relancer de dés / +1 DR, p. 220). */
function inputsDe(ap) {
  return {
    seuil: ap.seuil, jet: ap.jet, difficulte: ap.difficulte, kind: ap.kind, bonusDR: ap.bonusDR,
    avantages: Array.from({ length: Math.max(0, ap.avantage.net) }, () => 'avantage'),
    desavantages: Array.from({ length: Math.max(0, -ap.avantage.net) }, () => 'desavantage')
  };
}

/** Validations communes aux attaques. */
function validerAttaquant(state, params, typeAttendu) {
  const p = participant(state, params.id);
  if (!p) return { erreur: `Participant introuvable : ${params.id}.` };
  if (acteurCourant(state)?.id !== p.id) return { erreur: `${p.nom} n'est pas l'acteur courant.` };
  if (!peutAgir(p)) return { erreur: `${p.nom} ne peut pas agir.` };
  const cible = participant(state, params.cibleId);
  if (!cible) return { erreur: `Cible introuvable : ${params.cibleId}.` };
  if (!enJeu(cible)) return { erreur: `${cible.nom} est hors de combat.` };
  if (cible.camp === p.camp) return { erreur: `On n'attaque pas un membre de son camp (${cible.nom}).` };
  const arme = armeDe(state, params.armeId);
  // p. 128 : un participant sans arme de mêlée peut attaquer à mains nues (« Unarmed », 0 + BF, Inefficace) ;
  // un participant qui a une arme de mêlée ne peut pas choisir « mains-nues » (hors sa liste).
  const mainsNues = typeAttendu === 'melee' && arme?.id === 'mains-nues' && !armeMeleeDe(state, p);
  if (!arme || (!p.armes.includes(arme.id) && !mainsNues)) return { erreur: `Arme inconnue pour ${p.nom} : ${params.armeId}.` };
  if (arme.type !== typeAttendu) return { erreur: `« ${arme.nom} » n'est pas une arme ${typeAttendu === 'melee' ? 'de mêlée' : 'de tir'}.` };
  return { p, cible, arme };
}

function enAttenteInversion(s, action, params, apercus, inversions) {
  let r = { ...s, enAttente: { type: 'inversion', action, params: clone(params), apercus, inversions } };
  return noter(r, `Choix d'inversion des dés en attente (${inversions.map(i => i.cote).join(', ')}, p. 189) : inverser le jet.`, 'alerte');
}

// ---------------------------------------------------------------------------
// Arsenal de l'Inquisition (IPG p. 77-93) : effets lus dans le champ `effets` des armes et dans
// la munition choisie (`params.munitionId`), règles dans regles.js — aucune formule ici
// ---------------------------------------------------------------------------

/** Modificateurs d'Inquisition d'une attaque de `p` contre `cible` (voir modificateursCombatInquisition). */
function modsInquisition(p, cible, arme, params) {
  return modificateursCombatInquisition({
    arme,
    munitionId: arme?.type === 'tir' ? munitionDuTir(arme, params) : null,
    attaquant: p, cible,
    caracDegats: params?.caracDegats ?? null,
    vraiNomGrave: params?.vraiNomGrave === true
  });
}

/** Note un effet appliqué : quel effet, combien, quelle page. */
function noterEffet(s, effetId, texte, type = 'effet') {
  const def = libelleEffetInquisition(effetId);
  return noter(s, `${texte} (${def.livre ?? 'IPG'} p. ${def.page}).`, type);
}

/**
 * Malus anti-Warp (IPG p. 92-93) au test d'attaque de `p` contre `cible` : porté sur le seuil, comme
 * une difficulté (Core p. 188). Jamais sur le test de défense du démon attaqué.
 */
function malusAntiWarpAttaque(p, cible) {
  return malusProtectionsAntiWarp(p, cible);
}

function texteMalusAntiWarp(m, p, cible) {
  return `${NOMS_PROTECTIONS_INQUISITION[m.protectionId] ?? m.protectionId} ${de(cible.nom)} : ${m.malus} au test ${de(p.nom)} (IPG p. ${m.page}).`;
}

/** Arme de l'attaque avec les traits gagnés contre cette cible (Déchirant, Infliger : IPG p. 79, 88). */
function armeEffective(arme, mods) {
  if (!mods.rend.length && !mods.inflict.length) return arme;
  return {
    ...arme,
    traits: [
      ...(arme.traits ?? []),
      ...mods.rend.map(x => ({ id: 'rend', valeur: x.valeur })),
      ...mods.inflict.map(x => ({ id: 'inflict', valeur: x.etat }))
    ]
  };
}

/** Valeur de Rend la plus forte de l'arme (bouclier, p. 142), ou null. */
function rendDe(arme) {
  const rends = (arme?.traits ?? []).filter(t => t.id === 'rend').map(t => Number(t.valeur) || 0);
  return rends.length ? { id: 'rend', valeur: Math.max(...rends) } : null;
}

/**
 * Impact d'une attaque sur `victime` (IPG p. 77-93) : dégâts bonus (ils comptent dans les dégâts de
 * l'attaque, donc aussi pour le champ de force et sa Surcharge, p. 142), Graviton (+ armure de la
 * victime, p. 83), traits gagnés et armure Xenophase (p. 79, 81). Aucun dé, rien d'écrit : les lignes
 * `[effetId, texte]` sont notées par l'appelant si l'attaque touche. Sans effet, rend exactement
 * l'armure et les dégâts de base d'avant.
 */
function impactInquisition({ arme, victime = null, mods, armureLoc, armureBase, couvert = 0, ignoreCouvert = true, degatsBase }) {
  const lignes = [];
  let bonus = 0;
  for (const b of mods.bonusDegats) {
    bonus += b.valeur;
    lignes.push([b.effet, `${libelleEffetInquisition(b.effet).libelle} : +${b.valeur} dégâts (${b.libelle})`]);
  }
  if (mods.graviton && armureLoc > 0) {
    const g = resoudreArmeGraviton({ armureCible: armureLoc }); // p. 83 : + armure de la cible
    bonus += g.bonusDegats;
    lignes.push(['graviton', `Graviton : +${g.bonusDegats} dégâts, égaux à l'armure de la cible`]);
  }
  let armeEff = armeEffective(arme, mods);
  for (const x of mods.rend) lignes.push([x.effet, `${libelleEffetInquisition(x.effet).libelle} : l'attaque gagne Déchirant (${x.valeur})`]);
  for (const x of mods.inflict) lignes.push([x.effet, `${libelleEffetInquisition(x.effet).libelle} : l'attaque gagne Infliger (${ETAT_DEFS[x.etat]?.libelle ?? x.etat})`]);
  if (victime?.formeEphemere && (armeEff.traits ?? []).some(t => t.id === 'penetrating' || t.id === 'rend')) {
    armeEff = { ...armeEff, traits: armeEff.traits.filter(t => t.id !== 'penetrating' && t.id !== 'rend') };
    lignes.push([null, `Forme éphémère : ${victime.nom}, immunité aux traits Pénétrant et Déchirant (Core p. 353-354, IGG p. 139).`]);
  }
  // Châtiment, fioles chimiques (IGG p. 147) : l'armure portée ne compte pas ; couvert et bouclier restent
  if (aTrait(arme, 'ignore-armure')) armureBase -= armureLoc;
  let { armureEffective } = calculerArmureEffective({ armureBase, couvert, traitsArme: armeEff.traits, ignoreCouvert });
  if (mods.xenophase) {
    const totale = calculerArmureEffective({ armureBase, couvert, traitsArme: armeEff.traits.filter(t => t.id !== 'penetrating'), ignoreCouvert }).armureEffective;
    const apres = armureXenophase({ armureTotale: totale, armureApresPenetrant: armureEffective }); // p. 79, 81
    if (apres !== armureEffective) lignes.push(['xenophase', `Lame Xenophase : ignore au moins la moitié de l'armure (${totale}), armure ${armureEffective} -> ${apres}`]);
    armureEffective = apres;
  }
  return { armeEff, degatsBase: degatsBase + bonus, armureEffective, lignes };
}

/** Note les lignes d'un impact (voir impactInquisition). */
function noterImpact(s, impact) {
  let r = s;
  for (const [effet, texte] of impact.lignes) r = effet ? noterEffet(r, effet, texte) : noter(r, texte, 'effet');
  return r;
}

/**
 * Effets « quand l'arme frappe » (IPG p. 78-79, 83), après les dégâts, sur la victime encore en jeu :
 * Graviton (test d'Endurance si des dégâts ont été subis), pieu de pouvoir (Enflammé), Nemesis ou
 * vrai nom (Discipline ou anéanti, même sans blessure), bâton de Null contre un psyker (Maîtrise
 * psychique ou Périls du Warp, une fois par cible et par rencontre sauf `premiereToucheDuJour === false`).
 */
function effetsSurFrappe(s, { p, arme, victimeId, etatsAvant = null, mods, degatsSubis, loc, params, des }) {
  let r = s;
  const victime = () => participant(r, victimeId);
  if (mods.siphon && etatsAvant) {
    // p. 80 : le porteur récupère 1 blessure non critique quand la lame inflige Hémorragique
    const niveau = etats => etats.find(e => e.id === 'hemorragique')?.niveau ?? null;
    const porteur = participant(r, p.id);
    if (niveau(victime().etats) && niveau(victime().etats) !== niveau(etatsAvant) && porteur.blessures > 0) {
      r = maj(r, p.id, { blessures: porteur.blessures - 1 });
      r = noterEffet(r, 'siphon', `Siphon : ${p.nom} récupère 1 blessure (${porteur.blessures} -> ${porteur.blessures - 1})`);
    }
  }
  if (mods.toxine && enJeu(victime()) && !(victime().toxinesSubies ?? []).includes(arme.id)) {
    const rounds = lancerDes(des, '1d10', { id: victimeId, motif: 'duree-hallucination' });
    r = maj(r, victimeId, { toxinesSubies: [...(victime().toxinesSubies ?? []), arme.id] });
    r = poserEffetTemporaire(r, victimeId, { cle: 'toxine', nom: 'Toxine soporifique', effet: 'Tirage sur la table des hallucinations au début de chacun de ses tours.', rounds, page: 80, etats: [], lente: false });
    r = noterEffet(r, 'toxine-soporifique', `Toxine soporifique : première touche sur ${victime().nom}, hallucinations pendant ${rounds} round(s), tirées au début de chacun de ses tours`, 'etat');
  }
  if (mods.graviton && degatsSubis > 0 && enJeu(victime())) {
    const c = victime();
    const lourde = params.armureLourdeCible === true || porteArmureLourde(c); // p. 83 : armure Heavy -> -2 DR
    const jet = jetActeur(r, c, des, { id: c.id, competence: 'Endurance', motif: 'graviton' });
    const g = resoudreArmeGraviton({ cible: c, armureCible: armureDe(c, loc), armureLourde: lourde, degatsSubis, jet });
    r = noterEffet(r, 'graviton', `Graviton : ${c.nom} — Endurance ${String(g.test.jet).padStart(2, '0')}${g.malusTest ? ` (${g.malusTest} DR, armure${lourde ? ' lourde' : ''})` : ''} : ${g.test.reussi ? 'succès' : 'échec, À terre'}`, 'test');
    if (g.aTerre) {
      r = appliquerEtatInterne(r, c.id, 'a-terre', 'mineur', null); // le test d'Endurance du livre tient lieu de résistance
      r = chuteCavalierSiMontureATerre(r, c.id, des);
    }
  }
  if (mods.enflammeSurTouche && enJeu(victime())) {
    r = appliquerEtatInterne(r, victimeId, 'enflamme', 'mineur', des);
    if (victime().etats.some(e => e.id === 'enflamme')) r = noterEffet(r, 'enflamme-seuil-warp', `Pieu de pouvoir : ${victime().nom}, créature à Seuil Warp, est Enflammé`, 'etat');
  }
  if (mods.daemonbane.testDisciplineRequis && enJeu(victime())) {
    const c = victime();
    const jet = jetActeur(r, c, des, { id: c.id, competence: 'Discipline', motif: 'aneantissement-demon' });
    const d = resoudreArmeDaemonbane({ attaquant: p, cible: c, arme, jetDiscipline: jet, vraiNomGrave: params.vraiNomGrave === true });
    const effet = effetDeArme(arme, 'aneantit-demon') ? 'aneantit-demon' : 'vrai-nom';
    r = noterEffet(r, effet, `${arme.nom} frappe le démon ${c.nom} : Discipline ${String(d.test.jet).padStart(2, '0')} : ${d.detruit ? 'échec, le démon est anéanti' : 'succès'}`, 'test');
    if (d.detruit) r = appliquerChangementEtat(r, c.id, 'mort');
  }
  if (mods.perilsNull && enJeu(victime())) {
    const c = victime();
    const premiere = c.batonNullSubi !== true && params.premiereToucheDuJour !== false; // p. 79 : première touche du jour
    r = maj(r, c.id, { batonNullSubi: true });
    if (premiere) {
      const res = moteurResoudreNullRodSurPsyker({ cible: versActeur(participant(r, c.id)), premiereFoisDuJour: true }, des);
      r = majActeur(r, c.id, res.cible);
      r = noterEffet(r, 'arme-null', `Bâton de Null, première touche du jour sur le psyker ${c.nom} : Maîtrise psychique ${String(res.test.jet).padStart(2, '0')} (Difficile -10) : ${res.reussi ? 'succès' : `échec, Périls du Warp (1d100=${res.perils.jet} + 10x${res.perils.excedent} = ${res.perils.total}) : ${res.perils.entree?.nom ?? ''}`}`, 'test');
      if (res.perils) r = suitesPerils(r, c.id, res.perils.entree, des);
    }
  }
  return r;
}

/**
 * Dé d'armure du trait Démon mineur (Core p. 351-354 : « Whenever [it] is attacked, roll 1d5 + N to
 * determine its Armour ») pour une attaque qui touche `victime` : `armureDes` lancé (motif 'armure-demon')
 * et ajouté à la partie fixe `armure`. Arme tueuse de démons : pas de dé, partie fixe seule (IPG p. 77-78).
 * Psycannon : l'armure venue d'un trait démoniaque est ignorée, armure 0 (IPG p. 82). Sans `armureDes` :
 * null, aucun dé. Rien n'est écrit : la ligne est notée par l'appelant (noterArmureDemoniaque).
 */
function armureDemoniaque(victime, mods, arme, loc, des) {
  if (!victime?.armureDes) return null;
  const fixe = armureDe(victime, loc);
  if (mods.psycannon) {
    return { bonus: 0, ignoree: true, effet: 'psycannon', texte: `Psycannon : l’armure démoniaque ${de(victime.nom)} (trait Démon mineur) est ignorée, armure ${fixe} + ${victime.armureDes} -> 0` };
  }
  if (mods.tueuseDeDemons) {
    return { bonus: 0, ignoree: false, effet: 'tueuse-de-demons', texte: `${arme.nom} : pas de dé d’armure pour le démon ${victime.nom}, armure ${fixe} sans ${victime.armureDes}` };
  }
  const jet = lancerDes(des, victime.armureDes, { id: victime.id, motif: 'armure-demon', expression: victime.armureDes });
  return { bonus: jet, ignoree: false, effet: null, texte: `Démon mineur : ${victime.nom} lance ${victime.armureDes} = ${jet}, armure ${fixe} + ${jet} = ${fixe + jet} contre cette attaque (Core p. 351-354).` };
}

/** Armure de la localisation après le dé du démon mineur (voir armureDemoniaque). */
const armureApresDemon = (armure, armDemon) => (armDemon?.ignoree ? 0 : armure + (armDemon?.bonus ?? 0));

/** Note la ligne du dé d'armure démoniaque (effet de l'Inquisition avec sa page, ou trait du profil). */
function noterArmureDemoniaque(s, armDemon) {
  return armDemon.effet ? noterEffet(s, armDemon.effet, armDemon.texte) : noter(s, armDemon.texte, 'protection');
}

/** L'arme porte-t-elle l'effet `id` (champ `effets`, absent = aucun) ? */
const effetDeArme = (arme, id) => Array.isArray(arme?.effets) && arme.effets.some(e => e?.id === id);

// ---------------------------------------------------------------------------
// Attaque de mêlée (p. 211-213)
// ---------------------------------------------------------------------------

/**
 * Attaque de mêlée (p. 211) : test de Mêlée opposé (ou Réflexes (Esquive), ou aucune opposition),
 * engagement automatique (p. 212), Charge (Avantage + malus de défense, p. 207), surnombre 2:1
 * (Avantage, p. 214), cible incapable (surprise/inconscient/neutralisé : pas d'opposition, critique
 * auto, p. 199, 214, 357), critique/maladresse (p. 213), dégâts = arme + BF + différence de DR - armure.
 * params : { id, cibleId, armeId, modeDefense = 'opposition'|'esquive'|'aucune', cibleLocalisation,
 *           utiliserSuperiorite, charge, retenirCoups, avantages, desavantages }.
 */
export function attaquerMelee(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = validerAttaquant(state, params, 'melee');
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const { p, cible, arme } = v;
  if (cible.zoneId !== p.zoneId) return noter(state, `${cible.nom} n'est pas dans la zone ${de(p.nom)} : mêlée impossible (portée immédiate, p. 207, 211).`, 'erreur');
  if (!['opposition', 'esquive', 'aucune'].includes(params.modeDefense ?? 'opposition')) throw new RangeError(`modeDefense inconnu : ${params.modeDefense} (p. 211).`);
  const modeDefense = estCibleIncapable(cible) ? 'aucune' : (params.modeDefense ?? 'opposition'); // p. 199, 357 : la cible ne peut opposer
  const avantages = collecterAvantages(p, params.avantages ?? []);
  const desavantages = collecterDesavantages(p, params.desavantages ?? []);
  if (estAveugle(p)) desavantages.push('aveugle'); // p. 356 : Aveuglé -> Désavantage aux tests de Mêlée
  if (params.charge) avantages.push('charge'); // p. 207 : Charge -> Avantage à l'attaque
  if (cible.etats.some(e => e.id === 'surpris')) avantages.push('surprise'); // p. 199 : le camp surprenant a Avantage aux tests de Mêlée
  if (estCibleIncapable(cible) || modeDefense === 'aucune') avantages.push('non-oppose'); // p. 211 : pas d'opposition -> Avantage
  if (engagesAvec(state, cible.id, p.camp) >= 2) avantages.push('surnombre'); // p. 214 : 2 contre 1 -> Avantage
  if (params.cibleLocalisation) desavantages.push('cible-localisation'); // p. 210
  const heavy = traitDe(arme, 'heavy');
  if (heavy && bonusCarac(p.carac.F) < (Number(heavy.valeur) || 0)) desavantages.push('heavy'); // p. 124 : arme de mêlée Heavy -> Désavantage si BF < valeur du trait
  const sup = bonusSuperiorite(state, p, params); // p. 196
  const mods = modsInquisition(p, cible, arme, params); // IPG p. 77-93
  const malusAW = malusAntiWarpAttaque(p, cible); // IPG p. 92-93 : sur le seuil (Core p. 188)
  const seuilA = seuilDe(p, arme.specialisation ?? 'Mêlée', 'CC') + malusAW.malus;
  const jetA = jetActeur(state, p, des, { id: p.id, competence: arme.specialisation ?? 'Mêlée', motif: 'attaque-melee', cible: cible.id, arme: arme.id });
  const capacites = capacitesAttaque(p, cible); // Core p. 320
  const apA = prevoirTest({ seuil: seuilA, jet: jetA, difficulte: 'intermediaire', avantages, desavantages, bonusDR: sup.bonusDR + mods.bonusDR + drCapacites(capacites), kind: 'melee' }); // p. 188, 211 ; Shuriken +1 DR, IPG p. 84
  let defensifIgnore = false;
  let apD = null;
  if (modeDefense !== 'aucune') {
    const defAv = collecterAvantages(cible, []);
    const defDes = collecterDesavantages(cible, []);
    if (estAveugle(cible)) defDes.push('aveugle'); // p. 356 : Désavantage aussi en défense (Mêlée ou Réflexes (Esquive))
    const defArme = armeMeleeDe(state, cible);
    if (mods.desavantageDefense) defDes.push('miroir'); // IPG p. 80 : défense ou esquive contre une lame « Miroir »
    if (effetDeArme(defArme, 'presomptueuse')) defDes.push('presomptueuse'); // IPG p. 134 : défaut de la lame du défenseur
    const aBouclier = (cible.armes ?? []).map(a => state.armes[a]).some(a => a && (a.traits ?? []).some(t => t.id === 'shield'));
    // p. 142 : bouclier (équipement) — rating > 0 annule le Désavantage « sans arme de mêlée » et
    // donne Defensive à l'arme de mêlée portée en même temps
    const boucDef = resoudreBouclier({ rating: Math.max(cible.bouclier?.rating ?? 0, aBouclier ? 1 : 0), armeMelee: Boolean(defArme) });
    if (modeDefense === 'opposition') {
      if (!defArme && !boucDef.sansDesavantageMelee) defDes.push('sans-arme-melee'); // p. 211, 142
      // IPG p. 77 : la Lame téléportante ignore la qualité Défensive des AUTRES ARMES (pas celle que donne un bouclier, p. 142)
      const defensiveArme = Boolean(defArme && aTrait(defArme, 'defensive'));
      defensifIgnore = defensiveArme && mods.ignoreDefensif;
      if ((defensiveArme && !mods.ignoreDefensif) || boucDef.armeMeleeDefensive) defAv.push('defensive'); // p. 124, 142
      if (cible.esquiveActive) defAv.push('esquive'); // p. 208
      if (cible.chargeMalusDefense) defDes.push('charge'); // p. 207 : a chargé -> Désavantage en défense
      const seuilD = seuilDe(cible, defArme?.specialisation ?? 'Mêlée', 'CC');
      const jetD = jetActeur(state, cible, des, { id: cible.id, competence: defArme?.specialisation ?? 'Mêlée', motif: 'defense-melee', attaquant: p.id });
      apD = prevoirTest({ seuil: seuilD, jet: jetD, difficulte: 'intermediaire', avantages: defAv, desavantages: defDes, bonusDR: 0, kind: 'melee' }); // p. 211, 213 : critique en défense = riposte
    } else { // 'esquive' : p. 211, la cible peut utiliser Réflexes (Esquive) pour éviter l'attaque
      if (cible.esquiveActive) defAv.push('esquive'); // p. 208
      if (cible.chargeMalusDefense) defDes.push('charge'); // p. 207 : a chargé -> Désavantage aussi aux tests de Réflexes
      const seuilD = seuilDe(cible, 'Réflexes (Esquive)', 'Ag');
      const jetD = jetActeur(state, cible, des, { id: cible.id, competence: 'Réflexes (Esquive)', motif: 'esquive-melee', attaquant: p.id });
      apD = prevoirTest({ seuil: seuilD, jet: jetD, difficulte: 'intermediaire', avantages: defAv, desavantages: defDes, bonusDR: 0, kind: 'test' });
    }
  }
  let s = noter(state, `Attaque de mêlée : ${p.nom} (${arme.nom}) contre ${cible.nom}${params.charge ? ' (Charge, p. 207)' : ''}.`, 'action');
  if (malusAW.malus) s = noter(s, texteMalusAntiWarp(malusAW, p, cible), 'effet');
  if (mods.bonusDR) s = noterEffet(s, 'shuriken', `Arme shuriken : +${mods.bonusDR} DR à l'attaque`);
  s = noterCapacites(s, p, capacites);
  if (defensifIgnore) s = noterEffet(s, 'ignore-defensif', `${arme.nom} ignore la qualité Défensive de l'arme ${de(cible.nom)}`);
  // p. 189, 208, 220 : l'Avantage « au prochain test » et « Pour l'Empereur » ne valent que pour un seul test
  s = consommerBonusTest(s, p.id);
  if (apD) s = consommerBonusTest(s, cible.id);
  const inversions = [];
  if (apA.choixRequis) inversions.push({ cote: 'attaque', apercu: apA });
  if (apD && apD.choixRequis) inversions.push({ cote: 'defense', apercu: apD });
  if (inversions.length) return enAttenteInversion(s, 'attaquerMelee', params, { attaque: apA, defense: apD }, inversions);
  return finaliserAttaqueMelee(s, params, apA, apD, des);
}

function finaliserAttaqueMelee(s, params, apA, apD, des, gagnantForce = null) {
  const p = participant(s, params.id), cible = participant(s, params.cibleId), arme = armeDe(s, params.armeId);
  const modeDefense = estCibleIncapable(cible) ? 'aucune' : (params.modeDefense ?? 'opposition');
  // p. 357 : en mêlée, une cible Incapable (Inconscient/Neutralisé) subit un critique automatique ;
  // p. 199, 214 : idem contre une cible Surprise (ennemi ignorant l'attaque). Mais seule une attaque
  // qui touche fait un critique automatique (p. 214-215) : une attaque ratée ne fait jamais de critique.
  const critiqueAuto = estCibleIncapable(cible); // p. 199 (surpris), 214 (attaque cachée), 357 (inconscient/neutralisé)
  let r = s;
  let touche = false, drNet = 0;
  if ((modeDefense === 'opposition' || modeDefense === 'esquive') && apD) {
    // p. 211 : test opposé de Mêlée, la défense pouvant être faite en Mêlée ou en Réflexes (Esquive)
    const res = gagnantForce ? { gagnant: gagnantForce, drNet: 0, egaliteParfaite: false } : resoudreTestOppose(apA, apD); // p. 190, 211
    if (res.egaliteParfaite && !gagnantForce) {
      // p. 190 : égalité parfaite -> le MJ tranche via trancherEgalite
      const e = { ...r, enAttente: { type: 'egalite', action: 'attaquerMelee', params: clone(params), apercus: { attaque: apA, defense: apD }, inputs: { attaque: inputsDe(apA), defense: inputsDe(apD) } } };
      return noter(e, `Égalité parfaite du test opposé entre ${p.nom} et ${cible.nom} : trancher l’égalité (p. 190).`, 'alerte');
    }
    touche = res.gagnant === 'init'; // p. 211 : le vainqueur du test opposé touche (même avec un DR négatif, p. 190, 213)
    drNet = res.drNet; // p. 211 : dégâts = arme + différence de DR
    r = noter(r, `Test opposé (${modeDefense === 'esquive' ? 'Réflexes (Esquive)' : 'Mêlée'}) : ${p.nom} DR ${apA.dr >= 0 ? '+' : ''}${apA.dr} vs ${cible.nom} DR ${apD.dr >= 0 ? '+' : ''}${apD.dr} -> ${res.gagnant === 'init' ? p.nom : cible.nom} gagne, diff. ${drNet >= 0 ? '+' : ''}${drNet} (p. 190, 211).`, 'test');
  } else {
    touche = apA.reussi; // p. 211 : cible qui n'oppose pas
    drNet = apA.dr;
  }
  const sup = bonusSuperiorite(r, p, params);
  if (sup.marquer) r = maj(r, p.id, { superioriteUtiliseeCeTour: true }); // p. 196 : une fois par tour
  if (params.charge) r = maj(r, p.id, { chargeMalusDefense: true }); // p. 207 : Charge -> Désavantage en défense jusqu'au prochain tour
  r = ajouterEngagement(r, p.id, cible.id); // p. 212 : attaquer au corps à corps -> engagé
  if (modeDefense === 'esquive' && apD && participant(r, cible.id).esquiveActive) r = maj(r, cible.id, { esquiveActive: false }); // p. 208 : consommée
  const loc = params.cibleLocalisation ?? localisationDuJet(apA.jet); // p. 210, 211 : unités du jet
  const mods = modsInquisition(p, cible, arme, params); // IPG p. 77-93
  // IPG p. 79 : Épée aeldari -> bonus de Force OU d'Agilité aux dégâts (le meilleur, ou params.caracDegats)
  const caracBonus = arme.ajouteBF ? (mods.caracDegats ?? 'F') : null;
  const degatsArme = (arme.degatsBase ?? 0) + (caracBonus ? bonusCarac(p.carac[caracBonus]) : 0); // p. 211 : mêlée = dégâts de l'arme + BF
  // Core p. 351-354 : dé d'armure d'un démon mineur, lancé si l'attaque touche
  const armDemon = touche ? armureDemoniaque(cible, mods, arme, loc, des) : null;
  const armureCible = armureApresDemon(armureDe(cible, loc), armDemon);
  // p. 204 : le couvert ne protège que contre les attaques à distance ; p. 210 : localisation ciblée ignore le couvert
  const impact = impactInquisition({ arme, victime: cible, mods, armureLoc: armureCible, armureBase: armureCible, couvert: 0, ignoreCouvert: true, degatsBase: degatsArme });
  const { armureEffective, degatsBase, armeEff } = impact;
  // p. 142 : un bouclier UTILISÉ contre une attaque Rend est détruit ; si Rend <= rating, l'attaque
  // est annulée. En mêlée, le bouclier ne s'utilise que si la cible oppose un test de Mêlée (défense
  // par opposition) — pas si elle esquive ou ne se défend pas.
  let annuleeParBouclier = false;
  const rendTrait = rendDe(armeEff); // Rend de l'arme, ou gagné contre cette cible (IPG p. 79)
  const ratingBouclier = cible.bouclier?.rating ?? 0;
  if (touche && rendTrait && ratingBouclier > 0 && modeDefense === 'opposition') {
    const bRend = resoudreBouclier({ rating: ratingBouclier, rend: Number(rendTrait.valeur) || 0 });
    if (bRend.detruit) {
      r = noterFait(maj(r, cible.id, { bouclier: { ...cible.bouclier, rating: 0 } }), 'bouclierDetruit', cible.id);
      r = noter(r, `Le bouclier ${de(cible.nom)} est détruit par l'attaque Rend (${rendTrait.valeur}) (p. 142).`, 'alerte');
    }
    annuleeParBouclier = bRend.annulee;
    if (annuleeParBouclier) r = noter(r, `L'attaque Rend (${rendTrait.valeur}) est annulée par le bouclier ${de(cible.nom)} (p. 142).`, 'protection');
  }
  const degats = touche && !annuleeParBouclier ? resoudreDegats({ degatsBase, dr: drNet, armureEffective }) : 0; // p. 211
  // p. 213 : double + DR positif = critique, même en perdant le test opposé ; p. 214-215, 357 :
  // le critique automatique (cible incapable/surprise) exige une attaque qui touche
  const coupCritique = (touche && critiqueAuto) || apA.critique; // p. 213, 214-215, 357
  r = noter(r, `${p.nom} — attaque de mêlée (${arme.specialisation ?? 'Mêlée'}) ${apA.jet} : ${apA.reussi ? 'succès' : 'échec'} DR ${apA.dr >= 0 ? '+' : ''}${apA.dr}${touche ? `, touche (${loc})` : ', rate'} (p. 211).`, 'test');
  // IPG p. 77-93 : l'arme « frappe » si elle touche sans être annulée, ou par un coup critique (p. 213)
  const frappe = (touche && !annuleeParBouclier) || coupCritique;
  if (armDemon) r = noterArmureDemoniaque(r, armDemon);
  if (frappe && touche && !annuleeParBouclier) {
    if (mods.caracDegats) r = noterEffet(r, 'force-ou-agilite', `${arme.nom} : bonus ${mods.caracDegats === 'Ag' ? 'd’Agilité' : 'de Force'} ${bonusCarac(p.carac[mods.caracDegats])} aux dégâts`);
    r = noterImpact(r, impact);
  }
  let degatsSubis = 0;
  if (touche || coupCritique) {
    // p. 213 : un critique touche même en perdant le test opposé ; degatsBase/dr/armureEffective
    // sont transmis pour que le champ de force (p. 142) réduise avant l'armure
    const app = appliquerDegatsCible(r, cible.id, {
      degats, degatsBase: touche && !annuleeParBouclier ? degatsBase : null, dr: drNet, armureEffective,
      coupCritique, retenirCoups: params.retenirCoups ?? false, localisation: loc, viaDouble: apA.critique, arme: armeEff, des,
      champMoitie: mods.xenophase, doublerApresReductions: mods.doublerApresReductions
    });
    r = app.state;
    degatsSubis = app.res?.degats ?? 0;
  }
  if (frappe) r = effetsSurFrappe(r, { p, arme, victimeId: cible.id, etatsAvant: cible.etats, mods, degatsSubis, loc, params, des });
  // p. 213 : défense avec la compétence Mêlée et critique -> riposte par un coup critique
  if (modeDefense === 'opposition' && apD && apD.critique) {
    const defArme = armeMeleeDe(r, participant(r, cible.id));
    const locD = localisationDuJet(apD.jet);
    const riposteur = participant(r, cible.id), touchee = participant(r, p.id);
    r = noter(r, `${cible.nom} riposte par un coup critique (p. 213).`, 'critique');
    // La riposte est un coup de l'arme du défenseur : mêmes effets d'arme et même dé d'armure du démon que l'attaque
    const modsD = modsInquisition(riposteur, touchee, defArme, {});
    const armDemonD = armureDemoniaque(touchee, modsD, defArme, locD, des);
    if (armDemonD) r = noterArmureDemoniaque(r, armDemonD);
    const armureP = armureApresDemon(armureDe(touchee, locD), armDemonD);
    const impactD = impactInquisition({
      arme: defArme ?? {}, victime: touchee, mods: modsD, armureLoc: armureP, armureBase: armureP, couvert: 0, ignoreCouvert: true,
      degatsBase: (defArme?.degatsBase ?? 0) + (defArme?.ajouteBF ? bonusCarac(riposteur.carac[modsD.caracDegats ?? 'F']) : 0)
    });
    if (modsD.caracDegats && defArme?.ajouteBF) r = noterEffet(r, 'force-ou-agilite', `${defArme.nom} : bonus ${modsD.caracDegats === 'Ag' ? 'd’Agilité' : 'de Force'} ${bonusCarac(riposteur.carac[modsD.caracDegats])} aux dégâts`);
    r = noterImpact(r, impactD);
    const degD = resoudreDegats({ degatsBase: impactD.degatsBase, dr: 0, armureEffective: impactD.armureEffective });
    const appD = appliquerDegatsCible(r, p.id, {
      degats: degD, coupCritique: true, localisation: locD, viaDouble: true, arme: defArme ? impactD.armeEff : defArme, des,
      champMoitie: modsD.xenophase, doublerApresReductions: modsD.doublerApresReductions
    });
    r = appD.state;
    if (defArme) r = effetsSurFrappe(r, { p: riposteur, arme: defArme, victimeId: p.id, etatsAvant: touchee.etats, mods: modsD, degatsSubis: appD.res?.degats ?? 0, loc: locD, params: {}, des });
  }
  if (!touche && !coupCritique && effetDeArme(arme, 'punitive') && participant(r, p.id).blessures < p.blessuresMax) {
    // IPG p. 134 : attaque ratée -> 1 blessure non critique (jamais au-delà du maximum)
    r = noterEffet(r, 'punitive', `${arme.nom}, défaut Punitive : ${p.nom} subit 1 blessure pour son attaque ratée`, 'degats');
    r = appliquerDegatsIgnorantArmure(r, p.id, 1, des); // p. 214 : au maximum, test d'Endurance (Douleur)
  }
  if (apA.maladresse) r = appliquerMaladresse(r, p.id, arme, des); // p. 213, 355 (même en gagnant le test opposé, p. 213)
  if (apD && apD.maladresse && modeDefense === 'opposition') r = appliquerMaladresse(r, cible.id, armeMeleeDe(r, participant(r, cible.id)), des); // p. 213, 355
  // contrat §9.3 : l'issue de l'attaque finalisée part vers la carte (fx.attack) — p. 213-214 (critique), 211 (touché),
  // p. 142 (bouclier), 190/211 (test opposé perdu), 211-212 (esquive)
  const issue = coupCritique ? 'critical'
    : touche && annuleeParBouclier ? 'parried' // p. 142
    : touche ? 'hit'
    : apD && modeDefense === 'esquive' ? 'dodged' // p. 211-212
    : apD && modeDefense === 'opposition' ? 'parried' // p. 190, 211
    : 'miss';
  return { ...r, derniereAttaque: { attaquantId: p.id, cibleId: cible.id, issue, armeId: arme.id, ...(params.charge ? { charge: true } : {}) } };
}

// ---------------------------------------------------------------------------
// Attaque à distance (p. 212)
// ---------------------------------------------------------------------------

/**
 * Attaque à distance (p. 212) : test de Tir Intermédiaire (+0) ; dégâts = arme + DR du test - armure ;
 * esquive (Réflexes (Esquive)) retranche le DR (consomme la Réaction, ou esquiveActive p. 208) ;
 * portée (Viser +1 cran p. 207, hors portée = Désavantage p. 212, immédiate sans Close = Désavantage p. 212) ;
 * modes de tir et munitions (p. 123-125) ; couvert (p. 204, ignoré si localisation ciblée p. 210 ou Flamer p. 124).
 * params : { id, cibleId, armeId, mode = 'normal'|'rafale'|'rapide-spread'|'rapide-degats'|'surcharger',
 *            modeDefense = 'esquive'|'aucune', cibleLocalisation, utiliserSuperiorite, retenirCoups }.
 */
/**
 * Lanceur (Core p. 130, 134) : `params.projectile` (grenade ou missile du catalogue) est chargé le temps de l'attaque —
 * l'arme du tireur devient `armeChargee` (dégâts, traits, effets de la munition ; portée, chargeur, spécialisation du
 * lanceur), puis le lanceur reprend sa place. Sans munition, ou munition incompatible : refus clair, rien n'est dépensé.
 * Rend null si l'arme n'est pas un lanceur.
 */
function tirerAuLanceur(state, params, des, attaque, zone) {
  const p = participant(state, params?.id), lanceur = state.armes?.[params?.armeId];
  if (!p || !estLanceur(lanceur) || !p.armes.includes(lanceur.id)) return null;
  const quoi = /missile/i.test(lanceur.nomEn ?? lanceur.nom ?? '') ? 'le missile' : 'la grenade';
  if (!params.projectile) return noter(state, `« ${lanceur.nom} » : choisissez ${quoi} chargé${quoi === 'la grenade' ? 'e' : ''} ; sans munition, le lanceur n'a ni dégâts ni effet (p. 130, 134).`, 'erreur');
  const verif = projectileCompatible(lanceur, params.projectile);
  if (!verif.ok) return noter(state, `« ${params.projectile.nom ?? params.projectile.id} » refusé pour « ${lanceur.nom} » : ${verif.raison}.`, 'erreur');
  const chargee = armeChargee(lanceur, params.projectile);
  if (!zone && viseUneZone(chargee)) return noter(state, `« ${chargee.nom} » vise une zone, pas une cible : utilisez l'attaque d'une zone (p. 124).`, 'erreur');
  return avecMunitionChargee(state, params, s => attaque(s, params, des));
}

/**
 * Joue `suite` avec le lanceur chargé de `params.projectile`, puis lui rend sa place. Sert au tir et à sa reprise après une
 * attente (inversion p. 189, balle perdue p. 314). Toute autre arme : `suite` telle quelle.
 */
function avecMunitionChargee(state, params, suite) {
  const lanceur = state.armes?.[params?.armeId];
  if (!params?.projectile || !estLanceur(lanceur)) return suite(state);
  const chargee = armeChargee(lanceur, params.projectile);
  const r = suite({ ...state, armes: { ...state.armes, [lanceur.id]: chargee } });
  const apres = r.armes?.[lanceur.id];
  // maladresse « arme instable » (p. 355) : le lanceur garde le trait gagné
  const instable = apres && apres !== chargee && aTrait(apres, 'unstable') && !aTrait(lanceur, 'unstable');
  return { ...r, armes: { ...r.armes, [lanceur.id]: instable ? { ...lanceur, traits: [...lanceur.traits, { id: 'unstable' }] } : lanceur } };
}

export function attaquerDistance(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const auLanceur = tirerAuLanceur(state, params, des, attaquerDistance, false);
  if (auLanceur) return auLanceur;
  // Recette RV1 : un participant sans aucune arme à distance ne tire pas (p. 212), refus propre au journal.
  const attaquant = participant(state, params.id);
  if (attaquant && !attaquant.armes.some(id => state.armes[id] && state.armes[id].type === 'tir')) {
    return noter(state, `${attaquant.nom} n’a aucune arme à distance : tir impossible (p. 212).`, 'erreur');
  }
  const v = validerAttaquant(state, params, 'tir');
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const { p, cible, arme } = v;
  // IPG p. 88-89 : munition spéciale incompatible avec l'arme -> refus, aucun dé, rien de dépensé
  if (params.munitionId) {
    const verif = verifierMunition(arme, params.munitionId);
    if (!verif.ok) return noter(state, `Munition « ${params.munitionId} » refusée pour « ${arme.nom} » : ${verif.raison}.`, 'erreur');
  }
  const mode = params.mode ?? 'normal';
  // p. 125 : le Tir rapide coûte et rapporte son rang ; sans rang, il est refusé — la Rafale reste (p. 124)
  if ((mode === 'rapide-spread' || mode === 'rapide-degats') && traitDe(arme, 'rapid-fire') && !(Number(traitDe(arme, 'rapid-fire').valeur) > 0)) {
    return noter(state, `« ${arme.nom} » : Tir rapide sans rang — ni coût ni bonus connus, le Tir rapide est refusé ; la Rafale reste permise (p. 124-125).`, 'erreur');
  }
  const cout = coutMode(arme, mode);
  if (!cout) return noter(state, `Mode « ${mode} » inutilisable avec « ${arme.nom} » (traits requis, p. 123-125).`, 'erreur');
  if (sePose(arme)) return noter(state, `« ${arme.nom} » se pose et se déclenche : elle ne se tire pas (p. 134).`, 'erreur');
  if (!viseUneCible(arme)) return noter(state, `« ${arme.nom} » vise une zone, pas une cible : utilisez l'attaque d'une zone (p. 124).`, 'erreur');
  const mun = arme.chargeur == null ? Infinity : p.munitionsParArme[arme.id] ?? 0; // p. 123 : sans chargeur (grenade, pouvoir de créature), rien à compter
  if (mun < cout.cout) return noter(state, `Munitions insuffisantes pour « ${arme.nom} » : ${mun}/${cout.cout} (p. 123, 125).`, 'erreur');
  if (p.viseeActive && mode !== 'normal' && mode !== 'surcharger') return noter(state, 'Un tir visé (Viser) ne se combine pas avec Rafale ou Tir rapide (p. 207).', 'erreur');
  if (params.modeDefense !== undefined && !['esquive', 'aucune'].includes(params.modeDefense)) throw new RangeError(`modeDefense inconnu : ${params.modeDefense} (p. 212 : esquive ou aucune).`);
  const modeDefense = estCibleIncapable(cible) ? 'aucune' : (params.modeDefense ?? 'esquive'); // p. 199, 357
  const distance = distanceEntre(state, p, cible); // p. 201-202, 212
  const porteeEff = porteeArmeEffective(p, arme); // p. 207
  const avantages = collecterAvantages(p, [...(params.avantages ?? []), ...cout.avantages]);
  const desavantages = collecterDesavantages(p, params.desavantages ?? []);
  if (estCibleIncapable(cible)) avantages.push('cible-incapable'); // p. 199, 214
  if (PORTEES.indexOf(distance) > PORTEES.indexOf(porteeEff)) desavantages.push('hors-portee'); // p. 212 : au-delà de la portée -> Désavantage
  if (distance === 'immediate' && !aTrait(arme, 'close')) desavantages.push('immediate-sans-close'); // p. 212
  const heavy = traitDe(arme, 'heavy');
  if (heavy && bonusCarac(p.carac.F) < (Number(heavy.valeur) || 0)) desavantages.push('heavy'); // p. 124 : Heavy -> Désavantage aux tests de Tir si BF < valeur du trait
  if (params.cibleLocalisation && !p.viseeActive) desavantages.push('cible-localisation'); // p. 210 ; p. 207 : un tir visé (Viser) cible une localisation sans pénalité
  const sup = bonusSuperiorite(state, p, params); // p. 196
  const mods = modsInquisition(p, cible, arme, params); // IPG p. 77-93
  const malusAW = malusAntiWarpAttaque(p, cible); // IPG p. 92-93 : sur le seuil (Core p. 188)
  const seuilA = seuilDe(p, arme.specialisation ?? 'Tir', 'CT') + malusAW.malus;
  const jetA = jetActeur(state, p, des, { id: p.id, competence: arme.specialisation ?? 'Tir', motif: 'attaque-tir', cible: cible.id, arme: arme.id, mode });
  const capacites = capacitesAttaque(p, cible, { tir: true }); // Core p. 320, 348
  let apA = prevoirTest({ seuil: seuilA, jet: jetA, difficulte: 'intermediaire', avantages, desavantages, bonusDR: sup.bonusDR + cout.bonusDR + mods.bonusDR + drCapacites(capacites), kind: 'tir' }); // p. 212 : Intermédiaire (+0) ; Shuriken +1 DR, IPG p. 84
  if (estAveugle(p)) apA = aveugleTestVue(apA); // p. 356 : Aveuglé, un test de Tir est un test de vue, réussi seulement sur 01-05
  let apD = null;
  if (modeDefense === 'esquive' && (!cible.reactionUtilisee || cible.esquiveActive)) {
    // p. 212 : la cible peut tenter d'esquiver (Réaction, ou esquiveActive p. 208 sans Réaction)
    const defAv = collecterAvantages(cible, []);
    if (cible.esquiveActive) defAv.push('esquive'); // p. 208 : Avantage au prochain test d'esquive
    const defDes = collecterDesavantages(cible, []);
    if (estAveugle(cible)) defDes.push('aveugle'); // p. 356 : Aveuglé -> Désavantage aux tests de Réflexes (Esquive)
    if (cible.chargeMalusDefense) defDes.push('charge'); // p. 207 : a chargé -> Désavantage aussi aux tests de Réflexes
    const seuilD = seuilDe(cible, 'Réflexes (Esquive)', 'Ag');
    const jetD = jetActeur(state, cible, des, { id: cible.id, competence: 'Réflexes (Esquive)', motif: 'esquive-tir', attaquant: p.id });
    apD = prevoirTest({ seuil: seuilD, jet: jetD, difficulte: 'intermediaire', avantages: defAv, desavantages: defDes, bonusDR: 0, kind: 'test' });
  }
  let s = noter(state, `Attaque à distance : ${p.nom} (${arme.nom}${mode !== 'normal' ? `, ${mode}` : ''}) contre ${cible.nom} (${distance}).`, 'action');
  if (mods.munition) {
    const munId = munitionDuTir(arme, params);
    s = noterEffet(s, mods.munition.effet, `Munition chargée : ${libelleEffetInquisition(mods.munition.effet).libelle}${!params.munitionId ? ' (munitions d’origine du Psycannon, IPG p. 82)' : ''} [${munId}]`);
  }
  if (malusAW.malus) s = noter(s, texteMalusAntiWarp(malusAW, p, cible), 'effet');
  if (mods.bonusDR) s = noterEffet(s, 'shuriken', `Arme shuriken : +${mods.bonusDR} DR à l'attaque`);
  s = noterCapacites(s, p, capacites);
  // p. 189, 208, 220 : l'Avantage « au prochain test » et « Pour l'Empereur » ne valent que pour un seul test
  s = consommerBonusTest(s, p.id);
  if (apD) s = consommerBonusTest(s, cible.id);
  const inversions = [];
  if (apA.choixRequis) inversions.push({ cote: 'attaque', apercu: apA });
  if (apD && apD.choixRequis) inversions.push({ cote: 'defense', apercu: apD });
  if (inversions.length) return enAttenteInversion(s, 'attaquerDistance', params, { attaque: apA, defense: apD }, inversions);
  return finaliserAttaqueDistance(s, params, apA, apD, des);
}

/** Bouclier utilisé contre une attaque Déchirante (p. 142) : détruit ; si Déchirant <= sa valeur, l'attaque est annulée. */
function bouclierContreRend(s, c, armeEff) {
  const rend = rendDe(armeEff), rating = c.bouclier?.rating ?? 0; // Rend de l'arme, ou gagné contre cette cible (IPG p. 79)
  if (!rend || !(rating > 0)) return { state: s, annulee: false };
  const b = resoudreBouclier({ rating, rend: Number(rend.valeur) || 0 });
  let r = s;
  if (b.detruit) {
    r = noterFait(maj(r, c.id, { bouclier: { ...c.bouclier, rating: 0 } }), 'bouclierDetruit', c.id);
    r = noter(r, `Le bouclier ${de(c.nom)} est détruit par l'attaque Rend (${rend.valeur}) (p. 142).`, 'alerte');
  }
  if (b.annulee) r = noter(r, `L'attaque Rend (${rend.valeur}) est annulée par le bouclier ${de(c.nom)} (p. 142).`, 'protection');
  return { state: r, annulee: b.annulee };
}

function finaliserAttaqueDistance(s, params, apA, apD, des) {
  const p = participant(s, params.id), cible = participant(s, params.cibleId), arme = armeDe(s, params.armeId);
  const mode = params.mode ?? 'normal';
  const cout = coutMode(arme, mode);
  const modeDefense = estCibleIncapable(cible) ? 'aucune' : (params.modeDefense ?? 'esquive');
  // p. 214 : une attaque réussie contre un ennemi ignorant l'attaque (Surpris) est toujours un critique ;
  // p. 357 : à distance, PAS de critique automatique contre une cible Inconsciente/Neutralisée (mêlée seulement)
  const critiqueAuto = cible.etats.some(e => e.id === 'surpris'); // p. 199, 214
  let r = s;
  // option p. 314 « Tir en mêlée » : -1 DR par combattant engagé avec la cible visée (tous camps,
  // tireur compris s'il est engagé) ; un échec qui aurait réussi sans la pénalité touche à la place
  // l'un des autres engagés (balle perdue)
  let tirMelee = null;
  if (r.options?.tirEnMelee === true) {
    const nbEngages = engagesAvec(r, cible.id, null);
    if (nbEngages > 0) {
      tirMelee = resoudreTirEnMelee({
        apAttaque: apA, nbEngagesCible: nbEngages,
        autreEngagesIds: engagesIdsAvec(r, cible.id, null)
      });
    }
  }
  const ballePerdue = Boolean(tirMelee?.toucheAllieOuAutre);
  let touche = ballePerdue ? false : (tirMelee ? tirMelee.reussi : apA.reussi);
  let drFinal = tirMelee ? tirMelee.drFinal : apA.dr;
  const toucheAvantEsquive = touche; // contrat §9.3 : l'esquive (p. 212) peut annuler une touche, l'issue se lit avant esquive
  if (modeDefense === 'esquive' && apD && !ballePerdue) {
    const esq = resoudreEsquiveDistance({ drAttaque: drFinal, testDefense: apD }); // p. 212 : esquive retranche le DR, <= +0 -> rate
    touche = touche && esq.touche;
    drFinal = esq.drFinal;
    r = noter(r, `${cible.nom} — Réflexes (Esquive) ${apD.jet} : ${apD.reussi ? `réussie, DR ${apD.dr >= 0 ? '+' : ''}${apD.dr}` : 'échouée'} ; attaque ${touche ? `touche (DR final ${drFinal >= 0 ? '+' : ''}${drFinal})` : 'rate'} (p. 212).`, 'test');
    if (participant(r, cible.id).esquiveActive) r = maj(r, cible.id, { esquiveActive: false }); // p. 208 : consommée, sans Réaction
    else r = maj(r, cible.id, { reactionUtilisee: true }); // p. 199, 212 : la Réaction est consommée
  }
  const sup = bonusSuperiorite(r, p, params);
  if (sup.marquer) r = maj(r, p.id, { superioriteUtiliseeCeTour: true }); // p. 196
  const distance = distanceEntre(r, participant(r, p.id), participant(r, cible.id));
  if (distance === 'immediate') r = ajouterEngagement(r, p.id, cible.id); // p. 212 : tirer à portée immédiate -> engagé
  r = maj(r, p.id, { viseeActive: false }); // p. 207 : la visée est perdue après le tir
  const loc = params.cibleLocalisation ?? localisationDuJet(apA.jet); // p. 210, 211
  const c = participant(r, cible.id);
  const couvert = c.couvertActif ? (COUVERT[c.couvertActif] ?? 0) : 0; // p. 204 : léger +2, moyen +4, lourd +6
  const ignoreCouvert = Boolean(params.cibleLocalisation) || aTrait(arme, 'flamer'); // p. 210, 124 : Flamer ignore le couvert
  // p. 142 : bouclier parant une Zone -> bonus d'armure contre les tirs hors de la Zone (1 fois par round)
  let bonusBouclier = 0;
  if (c.bouclier && (c.bouclier.rating ?? 0) > 0 && participant(r, p.id).zoneId !== c.zoneId && c.bouclierZoneBloquee === participant(r, p.id).zoneId) {
    bonusBouclier = resoudreBouclier({ rating: c.bouclier.rating, attaqueDistanceHorsZone: true }).bonusArmure;
    if (bonusBouclier > 0) r = noter(r, `Bouclier ${de(c.nom)} parant la zone ${r.zones.find(z => z.id === participant(r, p.id).zoneId)?.nom ?? participant(r, p.id).zoneId} : +${bonusBouclier} armure contre ce tir (p. 142).`, 'protection');
  }
  const degatsArme = (arme.degatsBase ?? 0) + cout.bonusDegats; // p. 212 : dégâts de l'arme (+ mode de tir)
  const mods = modsInquisition(p, c, arme, params); // IPG p. 77-93, contre la cible visée
  // Core p. 351-354 : dé d'armure d'un démon mineur, lancé si le tir le touche
  const armDemon = touche ? armureDemoniaque(c, mods, arme, loc, des) : null;
  const armureCible = armureApresDemon(armureDe(c, loc), armDemon);
  // IPG p. 83 : Graviton -> + armure de la cible (localisation touchée, sans bouclier ni couvert)
  const impact = impactInquisition({ arme, victime: c, mods, armureLoc: armureCible, armureBase: armureCible + bonusBouclier, couvert, ignoreCouvert, degatsBase: degatsArme });
  const { armureEffective, degatsBase, armeEff } = impact;
  // p. 142 : un bouclier UTILISÉ contre une attaque Rend est détruit ; si Rend <= rating, l'attaque
  // est annulée. À distance, le bouclier ne s'utilise que s'il pare la Zone de l'attaquant (brace).
  let annuleeParBouclier = false;
  const bouclierUtilise = participant(r, p.id).zoneId !== c.zoneId && c.bouclierZoneBloquee === participant(r, p.id).zoneId;
  if (touche && bouclierUtilise) ({ state: r, annulee: annuleeParBouclier } = bouclierContreRend(r, c, armeEff));
  const sansDegats = sansDegatsPropres(arme) && !cout.bonusDegats; // p. 123
  const degats = sansDegats ? 0 : touche && !annuleeParBouclier ? resoudreDegats({ degatsBase, dr: drFinal, armureEffective }) : 0; // p. 212 : arme + DR du test - armure
  // p. 213 : double + DR positif = critique, même en ratant ; p. 214-215 : le critique automatique
  // (attaque contre un ennemi surpris) exige une attaque qui touche
  const coupCritique = (touche && critiqueAuto) || apA.critique; // p. 213, 214-215
  r = noter(r, `${p.nom} — tir (${arme.nom}, ${mode}) ${apA.jet} : ${apA.reussi ? 'succès' : 'échec'} DR ${apA.dr >= 0 ? '+' : ''}${apA.dr}${touche ? `, touche (${loc})` : ', rate'} (p. 212).`, 'test');
  if (ballePerdue && !params.ballePerdueId && tirMelee.candidats.length > 1) {
    // p. 314 : plusieurs engagés éligibles pour la balle perdue -> le MJ choisit (choisirTirEnMelee)
    return noter({ ...r, enAttente: { type: 'tir-en-melee', action: 'attaquerDistance', params: clone(params), apercus: { attaque: apA, defense: apD }, candidats: [...tirMelee.candidats] } },
      `Tir en mêlée (option p. 314) : la balle perdue peut toucher ${tirMelee.candidats.map(id => participant(r, id)?.nom ?? id).join(', ')} — choisissez la victime de la balle perdue (p. 314).`, 'alerte');
  }
  // p. 314 : balle perdue — un seul engagé éligible, ou choix du MJ fait (params.ballePerdueId)
  const victime = ballePerdue ? participant(r, params.ballePerdueId ?? tirMelee.candidats[0]) : c;
  if (touche || coupCritique || (ballePerdue && victime)) {
    let armEffV = armureEffective, degatsV = degats, degatsBaseV = degatsBase, armeV = armeEff, modsV = mods, impactV = impact, armDemonV = armDemon;
    if (ballePerdue && victime && victime.id !== c.id) {
      r = noter(r, `Balle perdue (option p. 314) : ${victime.nom} est touché à la place ${de(c.nom)}.`, 'alerte');
      // IPG p. 77-93 : les effets se lisent contre la victime réellement touchée (et son dé d'armure, Core p. 351-354)
      modsV = modsInquisition(p, victime, arme, params);
      armDemonV = armureDemoniaque(victime, modsV, arme, loc, des);
      const armureV = armureApresDemon(armureDe(victime, loc), armDemonV);
      impactV = impactInquisition({ arme, victime, mods: modsV, armureLoc: armureV, armureBase: armureV, couvert: 0, ignoreCouvert: true, degatsBase: degatsArme });
      armEffV = impactV.armureEffective; degatsBaseV = impactV.degatsBase; armeV = impactV.armeEff;
      degatsV = sansDegats ? 0 : resoudreDegats({ degatsBase: degatsBaseV, dr: drFinal, armureEffective: armEffV });
    }
    const victimeId = (victime ?? c).id;
    if (armDemonV) r = noterArmureDemoniaque(r, armDemonV);
    // IPG p. 77-93 : l'arme « frappe » si elle touche sans être annulée, ou par un coup critique (p. 213)
    const atteint = (touche && !annuleeParBouclier) || (ballePerdue && victime);
    if (atteint) r = noterImpact(r, impactV);
    const app = appliquerDegatsCible(r, victimeId, {
      degats: degatsV, degatsBase: atteint && !sansDegats ? degatsBaseV : null, dr: drFinal, armureEffective: armEffV, sansDegats: sansDegats && Boolean(atteint),
      coupCritique, retenirCoups: params.retenirCoups ?? false, localisation: loc, viaDouble: apA.critique, arme: armeV, des,
      champMoitie: modsV.xenophase, doublerApresReductions: modsV.doublerApresReductions
    });
    r = app.state;
    if (atteint || coupCritique) r = effetsSurFrappe(r, { p, arme, victimeId, mods: modsV, degatsSubis: app.res?.degats ?? 0, loc, params, des });
    // p. 125 Spread (natif ; Flamer p. 124 ; bolters p. 129) ou gagné par le Tir rapide : les dégâts de l'attaque
    // (arme + DR, avant l'armure de la cible) ; plein si l'arme l'a déjà et le gagne encore (p. 125)
    const spreadNatif = aTrait(arme, 'spread') || aTrait(arme, 'flamer');
    if (atteint && !sansDegats && (spreadNatif || cout.spread)) {
      r = appliquerSpreadVehicule(r, Math.max(0, degatsBaseV + drFinal), participant(r, victimeId), params, p, des, { plein: spreadNatif && cout.spread, arme });
    }
  }
  if (apA.maladresse) r = appliquerMaladresse(r, p.id, arme, des, { surcharge: mode === 'surcharger' }); // p. 213, 355 ; p. 130
  // p. 212 : les munitions sont notées même si le tir rate ; p. 123-125 : coût du mode
  r = depenserMunitions(r, p.id, arme, cout.cout);
  // contrat §9.3 : l'issue de l'attaque finalisée part vers la carte (fx.attack) — p. 213-214 (critique), 212 (touché),
  // p. 142 (bouclier), 212 (esquive), p. 314 (balle perdue : le trait vise la victime)
  const cibleAttaque = ballePerdue && victime ? victime : cible;
  const issue = ballePerdue && victime ? (coupCritique ? 'critical' : 'hit') // p. 314
    : coupCritique ? 'critical'
    : touche && annuleeParBouclier ? 'parried' // p. 142
    : touche ? 'hit'
    : toucheAvantEsquive && apD && modeDefense === 'esquive' ? 'dodged' // p. 212
    : 'miss';
  return { ...r, derniereAttaque: { attaquantId: p.id, cibleId: cibleAttaque.id, issue, armeId: arme.id, mode } };
}

/** Munitions dépensées après un tir ; une arme sans chargeur n'a rien à compter (p. 123). */
function depenserMunitions(s, id, arme, cout) {
  if (arme.chargeur == null) return s;
  const { munitionsParArme } = participant(s, id);
  const mun = Math.max(0, (munitionsParArme[arme.id] ?? 0) - cout);
  return noter(maj(s, id, { munitionsParArme: { ...munitionsParArme, [arme.id]: mun } }), `Munitions de « ${arme.nom} » : ${mun} (p. 123-125).`, 'info');
}

// ---------------------------------------------------------------------------
// Attaque d'une zone : trait Explosion (Core p. 124, 134) et grenades de l'Inquisition (IPG p. 89-91)
// ---------------------------------------------------------------------------

const DIFFICULTE_CONTOURNER_COUVERT = Object.freeze({ leger: 'difficile', moyen: 'ardu', lourd: 'tres-ardu' }); // Core p. 134

/** Test sans choix d'inversion à demander : avec Avantage, le jet inversé, plus bas, est toujours meilleur (p. 189). */
const meilleurTest = ap => (ap.choixRequis ? selectionnerOptionTest(ap, 'reverse') : ap);

const RANG_COUVERT = Object.freeze({ leger: 1, moyen: 2, lourd: 3 });

const signe = n => `${n >= 0 ? '+' : ''}${n}`;

/**
 * Attaque d'une zone avec une arme à Explosion (Core p. 124) : un seul test de Tir ; chaque personnage de la zone, allié ou
 * lanceur compris, peut dépenser sa Réaction pour s'opposer en Réflexes (Esquive). Une grenade de l'Inquisition agit sur toute
 * la zone, sans esquive (IPG p. 89-91). Les grenades sont à usage unique : leur nombre n'est pas suivi.
 * params : `{ id, armeId, zoneId, esquive = 'reaction'|'aucune', contournerCouvert?: 'leger'|'moyen'|'lourd',
 * utiliserSuperiorite?, avantages?, desavantages? }`.
 */
export function attaquerZone(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, params?.id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const auLanceur = tirerAuLanceur(state, params, des, attaquerZone, true);
  if (auLanceur) return auLanceur;
  const p = v.p, arme = armeDe(state, params.armeId);
  if (!arme || !p.armes.includes(arme.id)) return noter(state, `Arme inconnue pour ${p.nom} : ${params.armeId}.`, 'erreur');
  if (sePose(arme)) return noter(state, `« ${arme.nom} » se pose et se déclenche : elle ne se lance pas (p. 134).`, 'erreur');
  if (aTrait(arme, 'flamer') && !viseUneZone(arme)) return enflammerZone(state, p, arme, params);
  if (!viseUneZone(arme)) return noter(state, `« ${arme.nom} » n'a pas le trait Explosion (p. 124).`, 'erreur');
  const iZone = state.zones.findIndex(z => z.id === params.zoneId);
  if (iZone < 0) return noter(state, `Zone inconnue : ${params.zoneId}.`, 'erreur');
  if (arme.chargeur != null && (p.munitionsParArme[arme.id] ?? 0) < coutMode(arme, 'normal').cout) return noter(state, `Munitions insuffisantes pour « ${arme.nom} » (p. 123).`, 'erreur');
  const contourner = params.contournerCouvert || null;
  if (contourner && !DIFFICULTE_CONTOURNER_COUVERT[contourner]) throw new RangeError(`Couvert inconnu : ${contourner} (p. 134).`);
  const avantages = collecterAvantages(p, params.avantages ?? []);
  const desavantages = collecterDesavantages(p, params.desavantages ?? []);
  const rang = Math.min(1 + Math.abs(iZone - state.zones.findIndex(z => z.id === p.zoneId)), PORTEES.length - 1); // p. 201-202, comme distanceEntre
  if (rang > PORTEES.indexOf(porteeArmeEffective(p, arme))) desavantages.push('hors-portee'); // p. 212
  const heavy = traitDe(arme, 'heavy');
  if (heavy && bonusCarac(p.carac.F) < (Number(heavy.valeur) || 0)) desavantages.push('heavy'); // p. 124
  const competence = arme.specialisation || 'Tir';
  const jet = jetActeur(state, p, des, { id: p.id, competence, motif: 'attaque-zone', arme: arme.id });
  const capacites = capacitesAttaque(p, null, { tir: true });
  let ap = prevoirTest({
    seuil: seuilDe(p, competence, 'CT'), jet, difficulte: contourner ? DIFFICULTE_CONTOURNER_COUVERT[contourner] : 'intermediaire',
    avantages, desavantages, bonusDR: bonusSuperiorite(state, p, params).bonusDR + drCapacites(capacites), kind: 'tir' // p. 196, 348
  });
  if (estAveugle(p)) ap = aveugleTestVue(ap); // p. 356
  let s = noter(state, `Attaque de zone : ${p.nom} (${arme.nom}) vise ${state.zones[iZone].nom} (Explosion, p. 124).`, 'action');
  s = noterCapacites(s, p, capacites);
  s = consommerBonusTest(s, p.id);
  if (ap.choixRequis) return enAttenteInversion(s, 'attaquerZone', params, { attaque: ap }, [{ cote: 'attaque', apercu: ap }]);
  return finaliserAttaqueZone(s, params, ap, des);
}

/**
 * Lance-flammes visant une zone (Core p. 124) : « Instead of targeting a creature … target a Zone within range. The Zone becomes
 * a Minor Hazard until the end of your next turn » — sans test ni dégâts immédiats ; le danger (5 dégâts, p. 206) frappe qui
 * y commence son tour ou y entre (`NUAGES_DE_ZONE['lance-flammes']`). Une munition, comme un tir.
 */
function enflammerZone(state, p, arme, params) {
  const iZone = state.zones.findIndex(z => z.id === params.zoneId);
  if (iZone < 0) return noter(state, `Zone inconnue : ${params.zoneId}.`, 'erreur');
  const zone = state.zones[iZone];
  const rang = Math.min(1 + Math.abs(iZone - state.zones.findIndex(z => z.id === p.zoneId)), PORTEES.length - 1); // p. 201-202
  if (rang > PORTEES.indexOf(porteeArmeEffective(p, arme))) return noter(state, `${zone.nom} est hors de portée de « ${arme.nom} » : le lance-flammes vise une zone à portée (p. 124).`, 'erreur');
  const cout = coutMode(arme, 'normal').cout;
  if (arme.chargeur != null && (p.munitionsParArme[arme.id] ?? 0) < Math.max(1, cout)) return noter(state, `Munitions insuffisantes pour « ${arme.nom} » (p. 123).`, 'erreur');
  const g = NUAGES_DE_ZONE['lance-flammes'];
  let r = maj(state, p.id, { viseeActive: false }); // p. 207
  r = noter(r, `${p.nom} (${arme.nom}) enflamme ${zone.nom} : danger mineur, ${g.danger} dégâts à qui y commence son tour ou y entre, jusqu'à la fin de son prochain tour (p. 124, 206).`, 'action');
  r = { ...r, zones: r.zones.map(z => (z.id === zone.id ? { ...z, nuages: [...(z.nuages ?? []).filter(n => n.id !== 'lance-flammes'), { id: 'lance-flammes', rounds: g.rounds }] } : z)) };
  return depenserMunitions(r, p.id, arme, Math.max(1, cout));
}

function finaliserAttaqueZone(s, params, ap, des) {
  const p = participant(s, params.id), arme = armeDe(s, params.armeId);
  const zone = s.zones.find(z => z.id === params.zoneId);
  const gaz = Object.keys(NUAGES_DE_ZONE).find(id => effetDeArme(arme, id)) ?? null;
  const connue = gaz || effetDeArme(arme, 'rad') || effetDeArme(arme, 'psyk-out');
  let r = maj(s, p.id, { viseeActive: false, ...(bonusSuperiorite(s, p, params).marquer ? { superioriteUtiliseeCeTour: true } : {}) }); // p. 196, 207
  r = noter(r, `${p.nom} — tir (${arme.nom}) ${ap.jet} : ${ap.reussi ? 'succès' : 'échec, la zone n’est pas atteinte'} DR ${signe(ap.dr)} (p. 124, 212).`, 'test');
  const dansZone = r.participants.filter(q => q.zoneId === zone.id && enJeu(q)).map(q => q.id);
  const touches = []; // contrat §9.3 : tous ceux que l'explosion atteint
  const blesses = new Set(); // ceux dont les dégâts de la grenade ont fait au moins une blessure
  if (ap.reussi && !sansDegatsPropres(arme)) { // p. 123 : une arme sans dégâts ne blesse pas, seul l'effet de son texte joue
    const loc = localisationDuJet(ap.jet); // p. 211
    for (const cid of dansZone) {
      const c = participant(r, cid);
      if (!enJeu(c)) continue;
      let dr = ap.dr;
      if (params.esquive !== 'aucune' && !estCibleIncapable(c) && (!c.reactionUtilisee || c.esquiveActive)) {
        const desavantages = collecterDesavantages(c, []);
        if (estAveugle(c)) desavantages.push('aveugle'); // p. 356
        if (c.chargeMalusDefense) desavantages.push('charge'); // p. 207
        const jetD = jetActeur(r, c, des, { id: cid, competence: 'Réflexes (Esquive)', motif: 'esquive-zone' });
        const apD = meilleurTest(prevoirTest({ seuil: seuilDe(c, 'Réflexes (Esquive)', 'Ag'), jet: jetD, avantages: collecterAvantages(c, c.esquiveActive ? ['esquive'] : []), desavantages }));
        r = consommerBonusTest(r, cid);
        r = maj(r, cid, c.esquiveActive ? { esquiveActive: false } : { reactionUtilisee: true }); // p. 199, 208
        const res = resoudreTestOppose(ap, apD); // p. 124, 190
        r = noter(r, `${c.nom} — Réflexes (Esquive) ${apD.jet} (DR ${signe(apD.dr)}) : ${res.gagnant === 'init' ? 'touché' : 'évite l’explosion'}${res.egaliteParfaite ? ' ; égalité parfaite, le MJ peut en décider autrement (p. 190)' : ''} (p. 124).`, 'test');
        if (res.gagnant !== 'init') continue;
        dr = Math.min(ap.dr, res.drNet); // p. 212 : une esquive ratée n'augmente jamais les dégâts
      }
      touches.push(cid);
      const mods = modsInquisition(p, c, arme, params);
      const armDemon = armureDemoniaque(c, mods, arme, loc, des);
      const armure = armureApresDemon(armureDe(c, loc), armDemon);
      let bonusBouclier = 0;
      if ((c.bouclier?.rating ?? 0) > 0 && p.zoneId !== c.zoneId && c.bouclierZoneBloquee === p.zoneId) {
        bonusBouclier = resoudreBouclier({ rating: c.bouclier.rating, attaqueDistanceHorsZone: true }).bonusArmure;
        r = noter(r, `Bouclier ${de(c.nom)} : +${bonusBouclier} armure contre cette explosion (p. 142).`, 'protection');
      }
      const impact = impactInquisition({
        arme, victime: c, mods, armureLoc: armure, armureBase: armure + bonusBouclier, couvert: c.couvertActif ? (COUVERT[c.couvertActif] ?? 0) : 0,
        ignoreCouvert: (RANG_COUVERT[params.contournerCouvert] ?? 0) >= (RANG_COUVERT[c.couvertActif] ?? 1) || aTrait(arme, 'flamer'), degatsBase: arme.degatsBase ?? 0 // p. 134, 204
      });
      if (armDemon) r = noterArmureDemoniaque(r, armDemon);
      if (bonusBouclier > 0) {
        const parade = bouclierContreRend(r, c, impact.armeEff);
        r = parade.state;
        if (parade.annulee && !ap.critique) continue;
        if (parade.annulee) impact.armureEffective = Infinity; // le double reste un critique (p. 213), comme pour un tir
      }
      r = noterImpact(r, impact);
      const app = appliquerDegatsCible(r, cid, {
        degats: resoudreDegats({ degatsBase: impact.degatsBase, dr, armureEffective: impact.armureEffective }), degatsBase: impact.degatsBase, dr,
        armureEffective: impact.armureEffective, coupCritique: ap.critique, localisation: loc, viaDouble: ap.critique, arme: impact.armeEff, des
      });
      if ((app.res?.degats ?? 0) > 0) blesses.add(cid);
      r = effetsSurFrappe(app.state, { p, arme, victimeId: cid, etatsAvant: c.etats, mods, degatsSubis: app.res?.degats ?? 0, loc, params, des });
    }
  }
  if (ap.reussi && effetDeArme(arme, 'mindscrambler')) {
    // PL p. 84 : seuls ceux que les dégâts n'ont pas blessés (esquivés ou absorbés par l'armure) testent Discipline très ardu (-30)
    for (const cid of dansZone) {
      const c = participant(r, cid);
      if (!enJeu(c) || blesses.has(cid)) continue;
      const jetM = jetActeur(r, c, des, { id: cid, competence: 'Discipline', motif: 'grenade-mindscrambler' });
      const apM = meilleurTest(prevoirTest({ seuil: seuilDe(c, 'Discipline', 'FM'), jet: jetM, difficulte: 'tres-ardu', avantages: collecterAvantages(c), desavantages: collecterDesavantages(c) }));
      r = consommerBonusTest(r, cid);
      r = noter(r, `Grenade mindscrambler : ${c.nom} — Discipline (Willpower du livre, FM) ${apM.jet} (Très ardu -30) : ${apM.reussi ? 'succès' : 'échec, Entravé'} (Mechanicus Joueur p. 84).`, 'test');
      if (apM.reussi) continue;
      const rounds = lancerDes(des, '1d5', { id: cid, motif: 'duree-mindscrambler' });
      r = poserEffetTemporaire(r, cid, { cle: 'mindscrambler', nom: 'Grenade mindscrambler', effet: 'Entravé.', rounds, page: 84, livre: 'Mechanicus Joueur', etats: ['entrave'], lente: false });
      r = noter(r, `${c.nom} est Entravé pendant ${rounds} round(s) (Mechanicus Joueur p. 84).`, 'etat');
    }
  }
  if (ap.reussi && !connue && sansDegatsPropres(arme)) {
    r = noter(r, `« ${arme.nom} » atteint ${zone.nom} (${dansZone.map(i => participant(r, i).nom).join(', ') || 'personne'}) : aucun dégât (p. 123), son effet est à appliquer par le MJ (${arme.source || 'texte de l’arme'}).`, 'info');
  }
  if (ap.reussi && gaz) {
    const g = NUAGES_DE_ZONE[gaz];
    const autres = (zone.nuages ?? []).filter(n => n.id !== gaz);
    r = { ...r, zones: r.zones.map(z => (z.id === zone.id ? { ...z, nuages: [...autres, { id: gaz, rounds: g.rounds }] } : z)) };
    r = noter(r, g.danger ? `${zone.nom} en flammes pendant ${g.rounds} rounds : danger mineur, ${g.danger} dégâts au début du tour ou en y entrant (p. ${g.page}, 206).`
      : `${g.nom} dans ${zone.nom} pendant ${g.rounds} rounds : test au début du tour ou en y entrant à son tour (IPG p. ${g.page}).`, 'zone');
  }
  if (ap.reussi && effetDeArme(arme, 'psyk-out')) r = psykOutDansZone(r, zone.id, des); // IPG p. 91
  if (ap.reussi && effetDeArme(arme, 'rad')) {
    for (const cid of dansZone) {
      const c = participant(r, cid);
      if (!enJeu(c)) continue;
      const jetR = jetActeur(r, c, des, { id: cid, competence: 'Endurance (Résistance)', motif: 'grenade-rad' });
      const apR = meilleurTest(prevoirTest({ seuil: seuilDe(c, 'Endurance (Résistance)', 'E'), jet: jetR, difficulte: 'difficile', avantages: collecterAvantages(c), desavantages: collecterDesavantages(c) }));
      r = consommerBonusTest(r, cid);
      r = noterEffet(r, 'rad', `Grenade rad : ${c.nom} — Endurance (Résistance) ${apR.jet} (Difficile -10) : ${apR.reussi ? 'succès' : 'échec, 5 dégâts et Exténué'}`, 'test');
      if (apR.reussi) continue;
      r = degatsDanger(r, cid, 5, des);
      if (enJeu(participant(r, cid))) r = appliquerEtatInterne(r, cid, 'extenue', 'mineur', null); // le test du livre tient lieu de résistance
    }
  }
  if (ap.maladresse) r = appliquerMaladresse(r, p.id, arme, des); // p. 134, 213, 355 : Instable
  r = depenserMunitions(r, p.id, arme, coutMode(arme, 'normal').cout);
  // contrat §9.3 : le trait va au premier touché autre que le lanceur, les suivants partent avec lui
  const premier = touches.find(cid => cid !== p.id);
  if (!premier) return r;
  return { ...r, derniereAttaque: { attaquantId: p.id, cibleId: premier, issue: ap.critique ? 'critical' : 'hit', armeId: arme.id, mode: 'normal',
    autres: touches.filter(cid => cid !== premier) } };
}

/** Mine cérébrale empyrienne (IPG p. 89), déclenchée par qui entre dans sa zone ou fixée après une Lutte. params : `{ cibleId }`. */
export function mineCerebrale(state, { cibleId } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const c = participant(state, cibleId);
  if (!c || !enJeu(c)) return noter(state, `Cible introuvable ou hors de combat : ${cibleId}.`, 'erreur');
  const jet = jetActeur(state, c, des, { id: cibleId, competence: 'Réflexes (Esquive)', motif: 'mine-cerebrale' });
  const desavantages = collecterDesavantages(c, estAveugle(c) ? ['aveugle'] : []);
  const ap = meilleurTest(prevoirTest({ seuil: seuilDe(c, 'Réflexes (Esquive)', 'Ag'), jet, difficulte: 'difficile', avantages: collecterAvantages(c), desavantages }));
  let r = noterEffet(consommerBonusTest(state, cibleId), 'mine-cerebrale', `Mine cérébrale empyrienne : ${c.nom} — Réflexes (Esquive) ${ap.jet} (Difficile -10) : ${ap.reussi ? 'succès, la mine est évitée' : 'échec, la mine se fixe'}`, 'test');
  if (ap.reussi) return r;
  const rounds = lancerDes(des, '1d5', { id: cibleId, motif: 'duree-mine' });
  r = poserEffetTemporaire(r, cibleId, { cle: 'mine', nom: 'Mine cérébrale', effet: 'Sonné.', rounds, page: 89, etats: ['sonne'], lente: false });
  return noterEffet(r, 'mine-cerebrale', `${c.nom} est Sonné pendant ${rounds} round(s)`, 'etat');
}

// --- Danger mineur, gaz et hallucinations (Core p. 206, IPG p. 78, 80, 89-90) ------------------------------------

const porteArmeNull = (s, q) => (q.armes ?? []).some(a => effetDeArme(s.armes[a], 'arme-null'));

/** Porteur en jeu d'une arme Null (IPG p. 78), ou Paria (Core p. 320, mêmes effets de zone), dans la zone ; sinon null. */
function porteurArmeNull(s, zoneId) {
  return s.participants.find(q => q.zoneId === zoneId && enJeu(q) && (porteArmeNull(s, q) || aCapacite(q, 'paria'))) ?? null;
}

/** Nom et page de ce qui étouffe le Warp chez ce porteur, pour le journal. */
const sourceNull = (s, q) => (porteArmeNull(s, q) ? { nom: `Arme Null ${de(q.nom)}`, page: 'IPG p. 78' } : { nom: `Paria, ${q.nom}`, page: 'Core p. 320' });

/** Capacités du profil qui ont joué sur une attaque : une ligne de journal chacune. */
const noterCapacites = (s, p, liste) => liste.reduce((r, c) => noter(r, `${CAPACITES_PROFIL[c.id].nom}, ${p.nom} : +${c.dr} DR à l'attaque (p. ${CAPACITES_PROFIL[c.id].page}).`, 'effet'), s);
const drCapacites = liste => liste.reduce((n, c) => n + c.dr, 0);

/**
 * Dégâts d'un danger (Core p. 206) : réduits par l'armure, le livre ne dit pas qu'ils l'ignorent (Core p. 139). Armure par
 * localisation : 1d10. Ce n'est pas une attaque : ni champ de force (p. 142), ni dé d'armure de démon (p. 351).
 */
function degatsDanger(s, id, degats, des) {
  const p = participant(s, id);
  const loc = typeof p.armure === 'number' ? null : localisationDuJet(lancerDes(des, '1d10', { id, motif: 'localisation-danger' }));
  return appliquerDegatsCible(s, id, { degats: Math.max(0, degats - armureDe(p, loc ?? 'corps')), coupCritique: false, localisation: loc, des }).state;
}

/**
 * Effets temporaires d'un participant (hallucinations, toxine, mine cérébrale) : `effetsTemporaires` = liste de
 * `{ cle, nom, effet, rounds, page, etats, lente }`. Le livre ne dit pas qu'une hallucination remplace l'autre : elles se
 * cumulent, chacune avec sa durée. `etatsTemporaires` = états que ces effets ont posés, donc à retirer avec le dernier d'entre
 * eux ; un état venu d'ailleurs reste. `etatsMontesTemporaires` = états déjà présents (mineur) que ces effets ont passés
 * au majeur (Core p. 356), à rendre au mineur avec le dernier d'entre eux. `vitesseAvant` = vitesse à rendre après « Je coule ».
 */
function poserEffetTemporaire(s, id, effet) {
  const p = participant(s, id), liste = p.effetsTemporaires ?? [];
  const meme = liste.find(e => e.cle === effet.cle);
  const poses = effet.etats.filter(e => !p.etats.some(x => x.id === e));
  // Core p. 356 : subir à nouveau une Condition déjà présente (mineur) donne l'effet majeur. L'effet garde la trace
  // (`etatsMontes`) pour rendre le mineur à sa fin ; un état déjà majeur ne change pas.
  const montes = effet.etats.filter(e => ETAT_DEFS[e]?.niveaux && p.etats.some(x => x.id === e && x.niveau !== 'majeur'));
  let r = s;
  for (const e of poses) r = appliquerEtatInterne(r, id, e, 'mineur', null); // le test du livre tient lieu de résistance
  if (montes.length) r = maj(r, id, { etats: participant(r, id).etats.map(x => (montes.includes(x.id) ? { ...x, niveau: 'majeur' } : x)) });
  const avecMontes = e => (montes.length ? { ...e, etatsMontes: [...new Set([...(e.etatsMontes ?? []), ...montes])] } : e);
  return maj(r, id, {
    effetsTemporaires: meme ? liste.map(e => (e === meme ? avecMontes({ ...e, rounds: Math.max(e.rounds, effet.rounds) }) : e)) : [...liste, avecMontes(effet)],
    etatsTemporaires: [...(participant(r, id).etatsTemporaires ?? []), ...poses],
    ...(montes.length ? { etatsMontesTemporaires: [...new Set([...(p.etatsMontesTemporaires ?? []), ...montes])] } : {}),
    ...(effet.lente && p.vitesse !== 'lente' ? { vitesse: 'lente', vitesseAvant: p.vitesse } : {})
  });
}

/** Met fin à un effet temporaire : ses états et sa vitesse partent, sauf si un autre effet ou une autre cause les garde. */
function finEffetTemporaire(s, id, cle) {
  const p = participant(s, id);
  const fini = (p.effetsTemporaires ?? []).find(e => e.cle === cle);
  if (!fini) return s;
  const reste = p.effetsTemporaires.filter(e => e !== fini);
  const inconscient = p.etat === 'inconscient' || p.etats.some(e => e.id === 'inconscient'); // p. 357 : Inconscient, il reste À terre ; l'incapacité vient alors de `etat`
  let r = maj(s, id, { effetsTemporaires: reste, ...(fini.lente && p.vitesseAvant && !reste.some(e => e.lente) ? { vitesse: p.vitesseAvant, vitesseAvant: null } : {}) });
  for (const e of fini.etats) {
    if (!p.etatsTemporaires?.includes(e) || reste.some(x => x.etats.includes(e))) continue;
    r = inconscient && e === 'a-terre' ? maj(r, id, sansEtatTemporaire(participant(r, id), e)) : retirerEtatInterne(r, id, e);
  }
  // Core p. 356 : l'état que l'effet avait fait passer au majeur revient au mineur d'origine, sauf si un autre effet le tient
  for (const e of fini.etatsMontes ?? []) {
    const q = participant(r, id);
    if (!q.etatsMontesTemporaires?.includes(e) || reste.some(x => x.etatsMontes?.includes(e))) continue;
    r = maj(r, id, {
      etats: q.etats.map(x => (x.id === e ? { ...x, niveau: 'mineur' } : x)),
      etatsMontesTemporaires: q.etatsMontesTemporaires.filter(x => x !== e)
    });
  }
  return r;
}

/** Tire un effet hallucinogène (IPG p. 90) pour `rounds` rounds ; `toxine` : tirage d'un seul round de la Toxine soporifique (p. 80). */
function halluciner(s, id, rounds, des, toxine = false) {
  const jet = d100(des, { id, motif: 'effet-hallucinogene' });
  const entree = TABLE_EFFETS_HALLUCINOGENES.find(x => jet >= x.min && jet <= x.max);
  const nom = participant(s, id).nom;
  let r = poserEffetTemporaire(s, id, {
    cle: toxine ? 'toxine' : `hallucination-${entree.min}`, nom: toxine ? `Toxine soporifique, ${entree.nom}` : entree.nom,
    effet: entree.effet, rounds, page: 90, etats: entree.etats.map(e => e.id), lente: entree.vitesseLente === true
  });
  r = noter(r, `${nom} hallucine (1d100=${jet}) : ${entree.nom}. ${entree.effet} ${toxine ? 'Jusqu’à son prochain tour' : `Pendant ${rounds} round(s)`} (IPG p. 90).`, 'alerte');
  return chuteCavalierSiMontureATerre(r, id, des);
}

/** Toxine soporifique (IPG p. 80) : un tirage par round, au début du tour de la victime, jusqu'à la fin de la durée. */
function toxineDebutTour(s, id, des) {
  const p = participant(s, id), toxine = p.effetsTemporaires?.find(e => e.cle === 'toxine');
  if (!toxine || !enJeu(p)) return s;
  const r = finEffetTemporaire(s, id, 'toxine');
  return toxine.rounds > 0 ? halluciner(r, id, toxine.rounds - 1, des, true) : noter(r, `La Toxine soporifique cesse d'agir sur ${p.nom} (IPG p. 80).`, 'info');
}

/** Défaut Enivrante d'une lame portée (IPG p. 134) : -1 DR pour résister aux drogues, gaz et poisons. */
function malusEnivrante(s, p) {
  return (p.armes ?? []).some(a => effetDeArme(s.armes[a], 'enivrante')) ? -1 : 0;
}

/** Effets de la zone sur qui y commence son tour ou y entre : danger mineur d'une arme Null pour un démon, puis gaz à son tour. */
function subirZone(s, id, des) {
  const p = participant(s, id);
  if (!enJeu(p)) return s;
  let r = s;
  const porteur = p.demon === true ? porteurArmeNull(r, p.zoneId) : null;
  if (porteur) {
    const source = sourceNull(r, porteur);
    r = noter(r, `${source.nom} : sa zone est un danger mineur pour le démon ${p.nom}, 5 dégâts (${source.page}, Core p. 206).`, 'effet');
    r = degatsDanger(r, id, 5, des);
  }
  const nuages = r.zones.find(z => z.id === p.zoneId)?.nuages ?? [];
  for (const n of nuages.filter(x => NUAGES_DE_ZONE[x.id].danger)) {
    if (!enJeu(participant(r, id))) return r;
    const { danger, nom, page } = NUAGES_DE_ZONE[n.id];
    r = noter(r, `${nom} : ${p.nom} est dans une zone de danger mineur, ${danger} dégâts (p. ${page}, 206).`, 'effet');
    r = degatsDanger(r, id, danger, des);
  }
  if (acteurCourant(r)?.id !== id) return r; // IPG p. 89-90 : « starting their turn in the Zone, or who enters the Zone during their turn »
  for (const n of nuages.filter(x => !NUAGES_DE_ZONE[x.id].danger)) {
    const c = participant(r, id), g = NUAGES_DE_ZONE[n.id];
    if (!enJeu(c)) break;
    const protection = protectionContreGaz(c);
    if (protection.automatique) {
      r = noter(r, `${g.nom} : le respirateur ${de(c.nom)} le protège (Core p. 144, IPG p. ${g.page}).`, 'protection');
      continue;
    }
    const jet = jetActeur(r, c, des, { id, competence: g.competence, motif: n.id });
    const ap = meilleurTest(prevoirTest({ seuil: seuilDe(c, g.competence, 'E'), jet, difficulte: g.difficulte, avantages: collecterAvantages(c), desavantages: collecterDesavantages(c), bonusDR: protection.bonusDR + malusEnivrante(r, c) }));
    r = noter(consommerBonusTest(r, id), `${g.nom} : ${c.nom} — ${g.competence} ${ap.jet} (${DIFFICULTES[g.difficulte].libelle} ${DIFFICULTES[g.difficulte].modif}) : ${ap.reussi ? 'succès' : 'échec'} (DR ${signe(ap.dr)}, IPG p. ${g.page}).`, 'test');
    if (!ap.reussi) r = halluciner(r, id, lancerDes(des, '1d10', { id, motif: 'duree-hallucination' }), des);
  }
  return r;
}

/** Signale qu'un dé est nécessaire : l'entrée dans la zone attend alors sa résolution par le MJ. */
class DeRequis extends Error {}
const SANS_DE = Object.freeze({ d100() { throw new DeRequis(); }, lancer() { throw new DeRequis(); } });

/** Effets de la zone sur ceux qui viennent d'y entrer : tout de suite s'ils ne demandent aucun dé, sinon en attente. */
function entrerDansZone(s, ids) {
  if (!s.ordre.length) return s; // avant le round 1, le MJ place les combattants
  let r = s;
  for (const [i, id] of ids.entries()) {
    try {
      r = subirZone(r, id, SANS_DE);
    } catch (e) {
      if (!(e instanceof DeRequis)) throw e;
      return noter({ ...r, enAttente: { type: 'entree-zone', action: 'resoudreEntreeZone', params: { id }, ids: ids.slice(i) } },
        `${participant(r, id).nom} entre dans une zone qui l'affecte : à résoudre.`, 'alerte');
    }
  }
  return r;
}

/** Résout l'entrée dans une zone (arme Null, gaz) avec ses dés. */
export function resoudreEntreeZone(state, des) {
  const e = state.enAttente;
  if (!e || e.type !== 'entree-zone') return noter(state, 'Aucune entrée dans une zone en attente.', 'erreur');
  const [id, ...suite] = e.ids;
  return entrerDansZone(subirZone({ ...state, enAttente: null }, id, des), suite);
}

/** Dissipe un gaz avant terme (choix du MJ : vent, ventilation). params : `{ zoneId, nuage }`. */
export function dissiperNuage(state, { zoneId, nuage } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const zone = state.zones.find(z => z.id === zoneId);
  if (!zone?.nuages?.some(n => n.id === nuage)) return noter(state, 'Rien à dissiper dans cette zone.', 'erreur');
  return noter({ ...state, zones: state.zones.map(z => (z.id === zoneId ? { ...z, nuages: z.nuages.filter(n => n.id !== nuage) } : z)) }, `${NUAGES_DE_ZONE[nuage].nom} dissipé dans ${zone.nom}.`, 'zone');
}

/** Met fin à une hallucination, une toxine ou une mine avant terme (choix du MJ). params : `{ id, cle }`. */
export function terminerEffetTemporaire(state, { id, cle } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id), effet = p?.effetsTemporaires?.find(e => e.cle === cle);
  if (!effet) return noter(state, 'Aucun effet temporaire à terminer.', 'erreur');
  return noter(finEffetTemporaire(state, id, cle), `${effet.nom} : fin de l'effet sur ${p.nom}.`, 'etat');
}

/** Fin de round : durée des gaz et des effets temporaires, sauf la toxine, qui suit les tours de sa victime (IPG p. 80, 89-90). */
function decompterEffetsInquisition(s) {
  let r = s;
  for (const { id, nom, effetsTemporaires } of s.participants) {
    for (const e of (effetsTemporaires ?? []).filter(x => x.cle !== 'toxine')) {
      r = e.rounds > 1 ? maj(r, id, { effetsTemporaires: participant(r, id).effetsTemporaires.map(x => (x.cle === e.cle ? { ...x, rounds: x.rounds - 1 } : x)) })
        : noter(finEffetTemporaire(r, id, e.cle), `${e.nom} : fin de l'effet sur ${nom} (${e.livre ?? 'IPG'} p. ${e.page}).`, 'info');
    }
  }
  if (!r.zones.some(z => z.nuages?.length)) return r;
  for (const z of r.zones) for (const n of z.nuages ?? []) if (n.rounds <= 1) r = noter(r, `${NUAGES_DE_ZONE[n.id].nom} : fin de l'effet dans ${z.nom}.`, 'zone');
  return { ...r, zones: r.zones.map(z => (z.nuages ? { ...z, nuages: z.nuages.map(n => ({ ...n, rounds: n.rounds - 1 })).filter(n => n.rounds > 0) } : z)) };
}

// ---------------------------------------------------------------------------
// Choix d'inversion (Avantage, p. 189) et égalités (p. 190)
// ---------------------------------------------------------------------------

/**
 * Choisit l'option d'inversion d'un test en attente (p. 189) : optionId = 'keep' | 'reverse',
 * ou 'cote:option' ('attaque:reverse', 'defense:keep', ...) si plusieurs choix sont en attente.
 * Quand tous les choix sont faits, finalise l'action avec les dés nécessaires via `des`.
 */
/** Libellés français du journal pour une inversion choisie (recette RV1 : plus d'identifiants techniques). */
const LIBELLE_COTE_INVERSION = Object.freeze({ attaque: 'attaque', defense: 'défense', test: 'test', a: 'a', b: 'b' });
const LIBELLE_OPTION_INVERSION = Object.freeze({ keep: 'jet gardé', reverse: 'jet inversé' });

export function choisirInversion(state, optionId, des) {
  const e = state.enAttente;
  if (!e || e.type !== 'inversion') return noter(state, 'Aucune inversion en attente.', 'erreur');
  let cote = null, option = String(optionId);
  if (option.includes(':')) [cote, option] = option.split(':');
  else if (e.inversions.length === 1) cote = e.inversions[0].cote;
  else throw new RangeError(`Plusieurs inversions en attente : précisez « cote:option » (${e.inversions.map(i => i.cote).join(', ')}).`);
  const entry = e.inversions.find(i => i.cote === cote);
  if (!entry) throw new RangeError(`Aucune inversion en attente pour « ${cote} ».`);
  const resolved = selectionnerOptionTest(entry.apercu, option); // RangeError si l'option n'est pas légale
  const apercus = { ...e.apercus, [cote]: resolved };
  const inversions = e.inversions.filter(i => i.cote !== cote);
  const libelleChoix = `Choix d’inversion (p. 189) : ${LIBELLE_COTE_INVERSION[cote] ?? cote} — ${LIBELLE_OPTION_INVERSION[option] ?? option}`;
  if (inversions.length) {
    return noter({ ...state, enAttente: { ...e, apercus, inversions } }, `${libelleChoix} ; ${inversions.length} autre(s) en attente.`, 'resultat');
  }
  let s = noter({ ...state, enAttente: e.apres ?? null }, `${libelleChoix}.`, 'resultat');
  switch (e.action) {
    case 'attaquerMelee': return finaliserAttaqueMelee(s, e.params, apercus.attaque, apercus.defense ?? null, des);
    case 'attaquerDistance': return avecMunitionChargee(s, e.params, x => finaliserAttaqueDistance(x, e.params, apercus.attaque, apercus.defense ?? null, des));
    case 'attaquerZone': return avecMunitionChargee(s, e.params, x => finaliserAttaqueZone(x, e.params, apercus.attaque, des));
    case 'testLibre': return finaliserTestLibre(s, e.params, apercus.test, des);
    case 'testOppose': return finaliserTestOppose(s, e.params, apercus.a, apercus.b, des);
    case 'premiersSoins': return finaliserPremiersSoins(s, e.params, apercus.test, des);
    // I27 : actions des moteurs purs (psychique.js / corruption.js) — re-jeu avec le jet résolu + optionId
    case 'manifesterPouvoir': return manifesterPouvoir(s, { ...e.params, optionId: option }, desRejeu({ manifestation: apercus.test.jet }, des));
    case 'purgerWarp': return purgerWarp(s, { ...e.params, optionId: option }, desRejeu({ purgation: apercus.test.jet }, des));
    case 'verifierWarp': return appliquerVerifierWarp(s, { ...e.params, optionId: option }, desRejeu({ 'controle-warp': apercus.test.jet }, des));
    case 'exposerCorruption': return exposerCorruption(s, { ...e.params, optionId: option }, desRejeu({ 'resistance-corruption': apercus.test.jet }, des));
    case 'testerSeuilCorruption': return testerSeuilCorruption(s, { ...e.params, optionId: option }, desRejeu({ 'test-seuil-corruption': apercus.test.jet }, des));
    case 'executerRiteBinaire': return executerRiteBinaire(s, { ...e.params, optionId: option }, desRejeu({ 'rite-binaire': apercus.test.jet }, des));
    case 'connecterNoosphere': return connecterNoosphere(s, { ...e.params, optionId: option }, desRejeu({ 'connexion-noosphere': apercus.test.jet }, des));
    case 'duelNoospherique': return duelNoospherique(s, { ...e.params, optionIdA: cote === 'a' ? option : e.params.optionIdA, optionIdB: cote === 'b' ? option : e.params.optionIdB }, desRejeu({ 'duel-noospherique': [apercus.a.jet, apercus.b.jet] }, des));
    // Q6 (IGG p. 81-82, IPG p. 80, 130) : re-jeu avec le jet résolu + optionId
    case 'resisterPossession': return resisterPossession(s, { ...e.params, optionId: option }, desRejeu({ 'resister-possession': apercus.test.jet }, des));
    case 'dechainementDemon': return dechainerDemon(s, { ...e.params, optionId: option }, desRejeu({ 'dechainement-demon': apercus.test.jet }, des));
    case 'tirerDaemonblade': return tirerDaemonblade(s, { ...e.params, optionId: option }, desRejeu({ 'tirage-daemonblade': apercus.test.jet }, des));
    case 'fortifySanctity': return fortifySanctity(s, { ...e.params, optionId: option }, desRejeu({ 'fortify-sanctity': apercus.test.jet }, des));
    // I27b (Core p. 163) : abjuration « Deny the Witch! » avec son propre test
    case 'abjurerSorcier': return abjurerSorcier(s, { ...e.params, optionId: option }, desRejeu({ 'abjurer-sorcier': apercus.test.jet }, des));
    default: throw new RangeError(`Action inconnue en attente : ${e.action}.`);
  }
}

/**
 * Résout un tir en mêlée en attente (option p. 314) : désigne quel engagé subit la balle perdue
 * (parmi `enAttente.candidats`), puis finalise l'attaque à distance.
 */
export function choisirTirEnMelee(state, cibleId, des) {
  const e = state.enAttente;
  if (!e || e.type !== 'tir-en-melee') return noter(state, 'Aucun tir en mêlée en attente.', 'erreur');
  if (!e.candidats.includes(cibleId)) return noter(state, `Candidat inconnu : ${cibleId} (attendu : ${e.candidats.join(', ')}, p. 314).`, 'erreur');
  const s = noter({ ...state, enAttente: null }, `Balle perdue (option p. 314) : ${participant(state, cibleId)?.nom ?? cibleId} est touché (p. 314).`, 'resultat');
  return avecMunitionChargee(s, e.params, x => finaliserAttaqueDistance(x, { ...e.params, ballePerdueId: cibleId }, e.apercus.attaque, e.apercus.defense ?? null, des));
}

/**
 * Relaye le choix de relance du Rouleau consacré (IPG p. 95) : `relancer: true` relance le jet
 * désigné (second jet retenu, rouleau consommé), `false` garde le premier jet. Rejoue l'action
 * en attente (`purgerWarp` ou Périls du Warp) avec le même fournisseur de dés et le choix.
 */
export function relancerScroll(state, { id, relancer }, des) {
  const e = state.enAttente;
  if (!e || e.type !== 'relance-scroll') return noter(state, 'Aucune relance de Rouleau consacré en attente.', 'erreur');
  if (typeof relancer !== 'boolean') throw new RangeError('relancerScroll exige relancer: true|false (p. 95).');
  const s = noter({ ...state, enAttente: e.apres ?? null }, `Rouleau consacré (p. 95) : ${relancer ? 'relance du jet' : 'premier jet retenu'} (1d100=${e.jetScroll}).`, 'resultat');
  // p. 95 : on rejoue l'action en attente avec les mêmes dés enregistrés ; seul le jet désigné par
  // le Rouleau est relancé (relancer: true), sinon le premier jet est retenu tel quel
  const desM = desRejouer(e.jets ?? null, des);
  if (e.action === 'perilsWarp') return appliquerPerilsWarp(s, { ...e.params, relancerScroll: relancer }, desM);
  return purgerWarp(s, { ...e.params, relancerScroll: relancer }, desM);
}

/**
 * Tranche une égalité parfaite (p. 190) : 'a' ou 'b' désigne le gagnant, 'relancer' rejoue les deux
 * tests (exige `des`). Puis finalise l'action en attente.
 */
export function trancherEgalite(state, decision, des = null) {
  const e = state.enAttente;
  if (!e || e.type !== 'egalite') return noter(state, 'Aucune égalité en attente.', 'erreur');
  if (!['a', 'b', 'relancer'].includes(decision)) throw new RangeError(`Décision inconnue : ${decision} (attendu : 'a', 'b' ou 'relancer').`);
  let s = { ...state, enAttente: e.apres ?? null };
  if (decision === 'relancer') {
    if (!des) throw new RangeError('« relancer » exige le fournisseur de dés (nouveaux jets, p. 190).');
    const reroll = (cote) => {
      const inp = e.inputs[cote];
      const actorId = cote === 'attaque' || cote === 'a' ? (e.params.id ?? e.params.idA) : (e.params.cibleId ?? e.params.idB);
      const actor = participant(state, actorId);
      const jet = jetActeur(state, actor, des, { id: actorId, motif: 'egalite-relancer', cote });
      // p. 189 : l'inversion facultative éventuelle reste sur l'option par défaut ('keep')
      s = consommerBonusTest(s, actorId); // p. 220 : « Pour l'Empereur » ne vaut que pour un test
      return prevoirTest({ ...inp, jet });
    };
    if (e.action === 'testOppose') {
      const apA = reroll('a'), apB = reroll('b');
      return finaliserTestOppose(noter(s, 'Égalité relancée (p. 190).', 'resultat'), e.params, apA, apB, des);
    }
    const apA = reroll('attaque'), apD = e.apercus.defense ? reroll('defense') : null;
    if (e.action === 'attaquerMelee') return finaliserAttaqueMelee(noter(s, 'Égalité relancée (p. 190).', 'resultat'), e.params, apA, apD, des);
    return finaliserAttaqueDistance(noter(s, 'Égalité relancée (p. 190).', 'resultat'), e.params, apA, apD, des);
  }
  if (e.action === 'testOppose') {
    const gagnant = decision === 'a' ? e.params.idA : e.params.idB;
    const res = { gagnant, drNet: 0, egaliteParfaite: false };
    s = noter(s, `Égalité parfaite tranchée par le MJ : ${participant(s, gagnant).nom} l'emporte (p. 190).`, 'resultat');
    return { ...s, dernierOppose: { idA: e.params.idA, idB: e.params.idB, res, apA: e.apercus.a, apB: e.apercus.b } };
  }
  const gagnantForce = decision === 'a' ? 'init' : 'adv'; // 'a' = l'attaquant gagne le test opposé
  s = noter(s, `Égalité parfaite tranchée par le MJ : ${decision === 'a' ? 'l’attaquant' : 'le défenseur'} l'emporte (p. 190).`, 'resultat');
  if (e.action === 'attaquerMelee') return finaliserAttaqueMelee(s, e.params, e.apercus.attaque, e.apercus.defense ?? null, des, gagnantForce);
  if (e.action === 'attaquerDistance') return finaliserAttaqueDistance(s, e.params, e.apercus.attaque, e.apercus.defense ?? null, des);
  throw new RangeError(`Action inconnue en attente : ${e.action}.`);
}

// ---------------------------------------------------------------------------
// Actions simples (p. 207-209)
// ---------------------------------------------------------------------------

/** Garde des actions de tour : acteur courant et capable d'agir. */
function acteurAgissant(state, id) {
  const p = participant(state, id);
  if (!p) return { erreur: `Participant introuvable : ${id}.` };
  if (acteurCourant(state)?.id !== id) return { erreur: `${p.nom} n'est pas l'acteur courant.` };
  if (!peutAgir(p)) return { erreur: `${p.nom} ne peut pas agir.` };
  return { p };
}

/** Viser (p. 207), `cibleId` facultatif (montré sur la carte) : au prochain tir, portée +1 cran et localisation ciblable sans pénalité ; perdu après le tir ou un déplacement. */
export function viser(state, { id, cibleId = null }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  return noter(noterFait(maj(state, id, { viseeActive: true }), 'viser', id, cibleId ? { cibles: [cibleId] } : {}), `${v.p.nom} vise (portée +1 cran au prochain tir, p. 207).`, 'action');
}

/** Esquiver (p. 208) : Avantage au prochain test de Mêlée ou Réflexes (Esquive) défensif ; esquive les attaques à distance sans Réaction. */
export function esquiver(state, { id }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  return noter(noterFait(maj(state, id, { esquiveActive: true }), 'esquiver', id), `${v.p.nom} se met à esquiver (Avantage défensif, esquive à distance sans Réaction, p. 208).`, 'action');
}

/** Se mettre à couvert (p. 204, 210) : couvert léger +2, moyen +4, lourd +6 contre les attaques à distance. */
export function seMettreACouvert(state, { id, couvert = 'leger' }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  if (!(couvert in COUVERT)) throw new RangeError(`Couvert inconnu : ${couvert} (attendu : ${Object.keys(COUVERT).join(', ')}, p. 204).`);
  return noter(noterFait(maj(state, id, { couvertActif: couvert }), 'seMettreACouvert', id), `${v.p.nom} se met à couvert (${couvert}, +${COUVERT[couvert]} armure contre le tir, p. 204).`, 'action');
}

/** Se désengager (p. 207) : met fin à un engagement (ou à tous ceux du participant si cibleId absent). */
export function seDesengager(state, { id, cibleId = null }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  let s = state;
  if (cibleId) {
    if (!participant(state, cibleId)) return noter(state, `Cible introuvable : ${cibleId}.`, 'erreur');
    s = retirerEngagement(s, id, cibleId);
  } else {
    s = { ...s, engages: s.engages.filter(([a, b]) => a !== id && b !== id) };
  }
  const quittes = state.engages.filter(paire => paire.includes(id) && !s.engages.includes(paire)).map(([a, b]) => (a === id ? b : a));
  if (quittes.length) s = noterFait(s, 'seDesengager', id, { cibles: quittes });
  return noter(s, `${v.p.nom} se désengage${cibleId ? ` ${de(participant(s, cibleId)?.nom ?? cibleId)}` : ''} (p. 207).`, 'action');
}

/** Prendre l'initiative (p. 209) : agit en haut de l'ordre au prochain round. */
export function prendreInitiative(state, { id }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  return noter(noterFait(maj(state, id, { saisirInitProchainRound: true }), 'prendreInitiative', id), `${v.p.nom} saisit l'initiative au prochain round (p. 209).`, 'action');
}

/** Recharger (p. 207) : remplit le chargeur de l'arme. */
export function recharger(state, { id, armeId }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const arme = armeDe(state, armeId);
  if (!arme || !v.p.armes.includes(armeId)) return noter(state, `Arme inconnue pour ${v.p.nom} : ${armeId}.`, 'erreur');
  if (arme.chargeur === null || arme.chargeur === undefined) return noter(state, `« ${arme.nom} » n'a pas de chargeur à recharger (p. 123).`, 'erreur');
  if (effetDeArme(arme, 'digitale')) return noter(state, `« ${arme.nom} » ne se recharge pas : elle se régénère en une heure (IPG p. 85).`, 'erreur');
  const s = maj(state, id, { munitionsParArme: { ...v.p.munitionsParArme, [armeId]: arme.chargeur } });
  return noter(noterFait(s, 'recharger', id), `${v.p.nom} recharge « ${arme.nom} » (chargeur ${arme.chargeur}, p. 207, 123).`, 'action');
}

/** Aider (p. 208, 189) : un allié gagne Avantage à son prochain test. */
export function aider(state, { id, cibleId }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const cible = participant(state, cibleId);
  if (!cible || !enJeu(cible)) return noter(state, `Allié introuvable ou hors de combat : ${cibleId}.`, 'erreur');
  const s = maj(state, cibleId, { avantageProchainTest: true });
  return noter(noterFait(s, 'aider', id, { cibles: [cibleId] }), `${v.p.nom} aide ${cible.nom} (Avantage au prochain test, p. 208, 189).`, 'action');
}

/**
 * Fuir (p. 208) : hors de combat, retiré des engagements. La Supériorité est la ressource du groupe
 * des PJ (p. 196) : -1 seulement si c'est un PJ qui fuit (p. 197 : un membre du groupe mis hors
 * combat, p. 208). Un ennemi qui fuit est vaincu (p. 197) -> gains de Supériorité d'un ennemi vaincu.
 */
export function fuir(state, { id }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  let r = maj(state, id, { etat: 'fui' });
  r = { ...r, engages: r.engages.filter(([a, b]) => a !== id && b !== id) };
  const p = participant(r, id);
  if (p.camp === 'pj') {
    r = ajusterSuperioriteInterne(r, -1, `fuite ${de(p.nom)}, membre du groupe (p. 197, 208)`);
  } else {
    r = gainsDefaiteEnnemi(r, p); // p. 197 : un ennemi qui fuit compte comme vaincu
  }
  return noter(noterFait(r, 'fuir', id), `${p.nom} fuit le combat (p. 208).`, 'alerte');
}

// ---------------------------------------------------------------------------
// Premiers soins et traitement des critiques (p. 219)
// ---------------------------------------------------------------------------

/**
 * Premiers soins en combat (p. 219) : test de Médecine Intermédiaire (+0) ; soigne DR + bonus d'Int
 * blessures (mode 'soin') ou traite une blessure critique non traitée (mode 'critique').
 * `traiterCritique` est un raccourci pour le mode 'critique'.
 */
export function premiersSoins(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, params.id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const { p } = v;
  const cible = participant(state, params.cibleId);
  if (!cible || !enJeu(cible)) return noter(state, `Cible introuvable ou hors de combat : ${params.cibleId}.`, 'erreur');
  const mode = params.mode ?? 'soin';
  if (!['soin', 'critique'].includes(mode)) throw new RangeError(`mode inconnu : ${mode} (attendu : 'soin' ou 'critique', p. 219).`);
  if (mode === 'critique' && !cible.critiques.some(c => c.traitementRequis && !c.traitee)) return noter(state, `${cible.nom} n'a pas de blessure critique à traiter (p. 219).`, 'erreur');
  const competence = params.competence ?? 'Médecine';
  const seuil = seuilDe(p, competence, 'Int');
  const jet = jetActeur(state, p, des, { id: p.id, competence, motif: 'premiers-soins', cible: cible.id });
  const ap = prevoirTest({ seuil, jet, difficulte: 'intermediaire', avantages: collecterAvantages(p, params.avantages ?? []), desavantages: collecterDesavantages(p, params.desavantages ?? []), bonusDR: 0, kind: 'test' }); // p. 219 : Intermédiaire (+0) en combat
  let s = noter(state, `${p.nom} prodigue des premiers soins à ${cible.nom} (${competence}, p. 219).`, 'action');
  s = consommerBonusTest(s, p.id); // p. 189, 208, 220 : un seul test
  if (ap.choixRequis) return enAttenteInversion(s, 'premiersSoins', params, { test: ap }, [{ cote: 'test', apercu: ap }]);
  return finaliserPremiersSoins(s, params, ap, des);
}

/** Traite une blessure critique non traitée de la cible (p. 219). */
export function traiterCritique(state, params, des) {
  return premiersSoins(state, { ...params, mode: 'critique' }, des);
}

function finaliserPremiersSoins(s, params, ap, des) {
  const p = participant(s, params.id), cible = participant(s, params.cibleId);
  let r = noter(s, `${p.nom} — ${params.competence ?? 'Médecine'} ${ap.jet} : ${ap.reussi ? 'succès' : 'échec'} (DR ${ap.dr >= 0 ? '+' : ''}${ap.dr}, p. 219).`, 'test');
  r = { ...r, dernierTest: { id: p.id, competence: params.competence ?? 'Médecine', inputs: inputsDe(ap), ap } };
  if (!ap.reussi) return r; // p. 219 : échec -> aucun soin, aucun effet négatif
  r = noterFait(r, 'premiersSoins', p.id, { cibles: [cible.id] });
  const mode = params.mode ?? 'soin';
  if (mode === 'critique') {
    const c = participant(r, cible.id).critiques.find(x => x.traitementRequis && !x.traitee);
    r = maj(r, cible.id, { critiques: participant(r, cible.id).critiques.map(x => (x === c ? { ...x, traitee: true } : x)) });
    r = noter(r, `Blessure critique « ${c.nom} » ${de(cible.nom)} traitée (p. 219).`, 'soin');
    // p. 215 : un Mourant dont les critiques non traitées repassent sous le bonus d'E est stabilisé
    const cA = participant(r, cible.id);
    if (cA.etat === 'mourant' && critiquesNonTraitees(cA) <= cA.critiquesMax) {
      r = maj(r, cible.id, { etat: 'actif' });
      r = noter(r, `${cible.nom} est stabilisé (critiques non traitées <= ${cA.critiquesMax}, p. 215, 219).`, 'soin');
    }
  } else {
    const soins = Math.max(0, ap.dr) + bonusCarac(p.carac.Int); // p. 219 : DR + bonus d'Int
    const avant = participant(r, cible.id).blessures;
    r = maj(r, cible.id, { blessures: Math.max(0, avant - soins) });
    const cApres = participant(r, cible.id);
    if (cApres.etat === 'mourant') { // p. 215 : un Mourant soigné est stabilisé
      r = maj(r, cible.id, { etat: 'actif' });
      r = noter(r, `${cible.nom} est stabilisé (p. 215, 219).`, 'soin');
    }
    if (avant > 0) r = reveiller(r, cible.id);
    r = noter(r, `${cible.nom} récupère ${Math.min(soins, avant)} blessure(s) (${avant} -> ${Math.max(0, avant - soins)}, p. 219).`, 'soin');
  }
  return r;
}

// ---------------------------------------------------------------------------
// Tests libres et opposés (p. 186-190)
// ---------------------------------------------------------------------------

/**
 * Test libre (p. 186-189). params : { id, competence, caracFallback, difficulte = 'intermediaire',
 * avantages, desavantages, bonusDR, utiliserSuperiorite, kind = 'test' }.
 * Le résultat est mémorisé dans `dernierTest` (relancer / +1 DR du Destin, p. 220).
 */
export function testLibre(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params.id}.`, 'erreur');
  if (!params.competence) throw new RangeError('testLibre exige params.competence.');
  const competence = params.competence;
  const seuil = seuilDe(p, competence, params.caracFallback ?? competence);
  const sup = bonusSuperiorite(state, p, params); // p. 196
  const jet = jetActeur(state, p, des, { id: p.id, competence, motif: 'test', difficulte: params.difficulte ?? 'intermediaire' });
  const desavantages = collecterDesavantages(p, params.desavantages ?? []);
  if (estAveugle(p) && estTestMeleeOuEsquive(competence)) desavantages.push('aveugle'); // p. 356 : Désavantage en Mêlée / Esquive
  const ap0 = prevoirTest({
    seuil, jet, difficulte: params.difficulte ?? 'intermediaire',
    avantages: collecterAvantages(p, params.avantages ?? []), desavantages,
    bonusDR: (params.bonusDR ?? 0) + sup.bonusDR + drFocusPsyTest(p, competence), kind: params.kind ?? 'test'
  });
  const ap = estAveugle(p) && estTestDeVue(competence) ? aveugleTestVue(ap0) : ap0; // p. 356 : test de vue réussi seulement sur 01-05
  let s = noter(state, `${p.nom} — test de ${competence} (${params.difficulte ?? 'intermediaire'}).`, 'action');
  if (drFocusPsyTest(p, competence)) s = noter(s, `Focus psy ${de(p.nom)} : +1 DR au test (p. 150).`, 'effet');
  s = consommerBonusTest(s, p.id); // p. 189, 208, 220 : un seul test
  if (ap.choixRequis) return enAttenteInversion(s, 'testLibre', params, { test: ap }, [{ cote: 'test', apercu: ap }]);
  return finaliserTestLibre(s, params, ap, des);
}

function finaliserTestLibre(s, params, ap, des) {
  const p = participant(s, params.id);
  let r = s;
  const sup = bonusSuperiorite(r, p, params);
  if (sup.marquer) r = maj(r, p.id, { superioriteUtiliseeCeTour: true }); // p. 196 : une fois par tour
  r = noter(r, `${p.nom} — ${params.competence} ${ap.jet} : ${ap.reussi ? 'succès' : 'échec'} (DR ${ap.dr >= 0 ? '+' : ''}${ap.dr}, seuil effectif ${ap.seuilEffectif}, p. 186-188).`, 'test');
  r = { ...r, dernierTest: { id: p.id, competence: params.competence, inputs: inputsDe(ap), ap } };
  return r;
}

/**
 * Test opposé (p. 190). params : { idA, competenceA, caracFallbackA, idB, competenceB, caracFallbackB,
 * difficulte = 'intermediaire', bonusDRA, bonusDRB, contrePouvoir = false }. `contrePouvoir` : B résiste à un
 * pouvoir psychique (Paria, p. 320 : gagne d'office ; Endurci à la sorcellerie, p. 321 : +1 DR). Gagnant et DR net journalisés ; égalité parfaite
 * -> enAttente résolue par trancherEgalite.
 */
export function testOppose(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const a = participant(state, params.idA), b = participant(state, params.idB);
  if (!a || !enJeu(a) || !b || !enJeu(b)) return noter(state, 'Participants du test opposé introuvables ou hors de combat.', 'erreur');
  if (params.contrePouvoir === true && aCapacite(b, 'paria')) {
    return noter(state, `Test opposé : ${b.nom} résiste au pouvoir ${de(a.nom)} et gagne d'office (Paria, p. 320).`, 'test');
  }
  const endurci = params.contrePouvoir === true && aCapacite(b, 'endurci-sorcellerie');
  const mk = (p, competence, fb, bonusDR) => {
    const seuil = seuilDe(p, competence, fb ?? competence);
    const jet = jetActeur(state, p, des, { id: p.id, competence, motif: 'test-oppose' });
    const desavantages = collecterDesavantages(p, []);
    if (estAveugle(p) && estTestMeleeOuEsquive(competence)) desavantages.push('aveugle'); // p. 356 : Désavantage en Mêlée / Esquive
    const ap0 = prevoirTest({ seuil, jet, difficulte: params.difficulte ?? 'intermediaire', avantages: collecterAvantages(p, []), desavantages, bonusDR: (bonusDR ?? 0) + drFocusPsyTest(p, competence), kind: 'test' });
    return estAveugle(p) && estTestDeVue(competence) ? aveugleTestVue(ap0) : ap0; // p. 356 : test de vue réussi seulement sur 01-05
  };
  const apA = mk(a, params.competenceA, params.caracFallbackA, params.bonusDRA ?? 0);
  const apB = mk(b, params.competenceB, params.caracFallbackB, (params.bonusDRB ?? 0) + (endurci ? 1 : 0));
  let s = noter(state, `Test opposé : ${a.nom} (${params.competenceA}) vs ${b.nom} (${params.competenceB}) (p. 190).`, 'action');
  if (endurci) s = noter(s, `Endurci à la sorcellerie, ${b.nom} : +1 DR pour résister au pouvoir (p. 321).`, 'effet');
  s = consommerBonusTest(s, a.id); // p. 189, 208, 220 : un seul test par participant
  s = consommerBonusTest(s, b.id);
  const inversions = [];
  if (apA.choixRequis) inversions.push({ cote: 'a', apercu: apA });
  if (apB.choixRequis) inversions.push({ cote: 'b', apercu: apB });
  if (inversions.length) return enAttenteInversion(s, 'testOppose', params, { a: apA, b: apB }, inversions);
  return finaliserTestOppose(s, params, apA, apB, des);
}

function finaliserTestOppose(s, params, apA, apB, des) {
  const res = resoudreTestOppose(apA, apB); // p. 190
  const a = participant(s, params.idA), b = participant(s, params.idB);
  if (res.egaliteParfaite) {
    const e = { ...s, enAttente: { type: 'egalite', action: 'testOppose', params: clone(params), apercus: { a: apA, b: apB }, inputs: { a: inputsDe(apA), b: inputsDe(apB) } } };
    return noter(e, `Égalité parfaite entre ${a.nom} et ${b.nom} : trancher l’égalité (p. 190).`, 'alerte');
  }
  let r = noter(s, `Test opposé : ${a.nom} DR ${apA.dr >= 0 ? '+' : ''}${apA.dr} vs ${b.nom} DR ${apB.dr >= 0 ? '+' : ''}${apB.dr} -> ${res.gagnant === 'init' ? a.nom : b.nom} gagne (diff. ${res.drNet >= 0 ? '+' : ''}${res.drNet}, p. 190).`, 'test');
  // on stocke le gagnant sous forme d'id de participant (comme trancherEgalite), pas 'init'/'adv'
  const resStocke = { ...res, gagnant: res.gagnant === 'init' ? params.idA : res.gagnant === 'adv' ? params.idB : null };
  r = { ...r, dernierOppose: { idA: params.idA, idB: params.idB, res: resStocke, apA, apB } };
  return r;
}

// ---------------------------------------------------------------------------
// Destin (p. 220)
// ---------------------------------------------------------------------------

/**
 * Dépense un point de Destin (p. 220) : effet parmi 'relancer' (relance le dernier test échoué de `id`,
 * exige `des`), 'avantage' (Avantage au prochain test de la cible), 'plus1DR' (+1 DR au dernier test
 * de `id`), 'agirPremier' (agit en premier dans le round), 'ignorerCritiques' (ignore les effets des
 * critiques jusqu'au prochain tour), 'retirerEtat' (retire une condition ; À terre -> +1 blessure).
 * Le point n'est débité que si l'effet est valide : une erreur ne coûte pas de point de Destin (p. 220).
 */
export function depenserDestin(state, id, effet, params = {}, des = null) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${id}.`, 'erreur');
  if (!['relancer', 'avantage', 'plus1DR', 'agirPremier', 'ignorerCritiques', 'retirerEtat'].includes(effet)) throw new RangeError(`Effet de Destin inconnu : ${effet} (p. 220).`);
  if ((p.destin ?? 0) <= 0) return noter(state, `${p.nom} n'a plus de point de Destin à dépenser (p. 220).`, 'erreur');
  const debiter = s => noterFait(maj(s, id, { destin: (participant(s, id).destin ?? 0) - 1 }), 'depenserDestin', id); // p. 220 : -1 point de Destin
  switch (effet) {
    case 'relancer': {
      const dt = state.dernierTest;
      if (!dt || dt.id !== id || dt.ap.reussi) return noter(state, 'Aucun test échoué de ce personnage à relancer (p. 220).', 'erreur');
      if (!des) throw new RangeError('« relancer » exige le fournisseur de dés (p. 220).');
      let r = debiter(state);
      const jet = jetActeur(r, participant(r, id), des, { id, motif: 'destin-relancer' });
      // p. 189 : l'inversion facultative du nouveau jet reste sur l'option par défaut ('keep')
      const ap2 = prevoirTest({ ...dt.inputs, jet });
      r = consommerBonusTest(r, id); // p. 220 : « Pour l'Empereur » ne vaut que pour un test
      r = noter(r, `${p.nom} relance son test de ${dt.competence} : ${jet} -> ${ap2.reussi ? 'succès' : 'échec'} (DR ${ap2.dr >= 0 ? '+' : ''}${ap2.dr}, p. 220).`, 'destin');
      return { ...r, dernierTest: { ...dt, inputs: { ...dt.inputs, jet: ap2.jet }, ap: ap2 } };
    }
    case 'avantage': {
      const cid = params.cibleId ?? id;
      const c = participant(state, cid);
      if (!c || !enJeu(c)) return noter(state, `Cible introuvable ou hors de combat : ${cid}.`, 'erreur');
      return noter(maj(debiter(state), cid, { avantageProchainTest: true }), `${c.nom} gagne Avantage à son prochain test (Destin, p. 220, 189).`, 'destin');
    }
    case 'plus1DR': {
      const dt = state.dernierTest;
      if (!dt || dt.id !== id) return noter(state, 'Aucun test de ce personnage à bonifier (p. 220).', 'erreur');
      const ap2 = prevoirTest({ ...dt.inputs, bonusDR: dt.inputs.bonusDR + 1 }); // p. 220 : +1 DR après le jet
      let r = noter(debiter(state), `${p.nom} gagne +1 DR sur son test de ${dt.competence} (DR ${ap2.dr >= 0 ? '+' : ''}${ap2.dr}, p. 220).`, 'destin');
      return { ...r, dernierTest: { ...dt, ap: ap2 } };
    }
    case 'agirPremier': {
      let r = debiter(state);
      const ordre = [...r.ordre];
      const i = ordre.indexOf(id);
      if (i > 0) { ordre.splice(i, 1); ordre.unshift(id); r = { ...r, ordre }; } // p. 220 : agit en premier, ignorant l'Initiative
      return noter(r, `${p.nom} agira en premier à ce round (Destin, p. 220).`, 'destin');
    }
    case 'ignorerCritiques': {
      const cid = params.cibleId ?? id;
      const c = participant(state, cid);
      if (!c || !enJeu(c)) return noter(state, `Cible introuvable ou hors de combat : ${cid}.`, 'erreur');
      return noter(maj(debiter(state), cid, { ignoreCritiquesTour: true }), `${c.nom} ignore les effets des blessures critiques jusqu'à son prochain tour (Destin, p. 220).`, 'destin');
    }
    case 'retirerEtat': {
      const etat = params.etat;
      const cid = params.cibleId ?? id;
      const c = participant(state, cid);
      if (!c || !c.etats.some(x => x.id === etat)) return noter(state, `${c?.nom ?? cid} n'a pas la condition « ${ETAT_DEFS[etat]?.libelle ?? etat} ».`, 'erreur');
      let r = debiter(state);
      r = retirerEtatInterne(r, cid, etat);
      if (etat === 'a-terre') r = maj(r, cid, { blessures: Math.max(0, (participant(r, cid).blessures ?? 0) - 1) }); // p. 220 : retirer À terre -> regagne 1 blessure
      return noter(r, `Condition « ${ETAT_DEFS[etat]?.libelle ?? etat} » retirée ${de(c.nom)} (Destin, p. 220).`, 'destin');
    }
    default:
      throw new RangeError(`Effet de Destin inconnu : ${effet} (p. 220).`);
  }
}

/**
 * Brûle un point de Destin (p. 220, réduction permanente) : effet parmi 'survie' (« Vivre un autre
 * jour » : consommé à la place de la mort), 'eviterDegats' (« L'Empereur vous protège » : prochain
 * dégâts annulés), 'pourEmpereur' (« Pour l'Empereur » : params.jet = résultat choisi d'un jet),
 * 'renverserCours' (« Renverser le cours » : +1 Supériorité, +2 si elle est à 0).
 */
/** Libellés français des effets de Destin brûlés au journal (p. 220 ; recette RV1 : plus d'identifiants techniques). */
const LIBELLE_EFFET_BRULE_JOURNAL = Object.freeze({
  survie: 'Vivre un autre jour', eviterDegats: 'L’Empereur vous protège', pourEmpereur: 'Pour l’Empereur', renverserCours: 'Renverser le cours'
});

export function brulerDestin(state, id, effet, params = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${id}.`, 'erreur');
  if (!['survie', 'eviterDegats', 'pourEmpereur', 'renverserCours'].includes(effet)) throw new RangeError(`Effet de Destin brûlé inconnu : ${effet} (p. 220).`);
  const destinBrule = (p.destinBrule ?? 0) + 1;
  if (destinBrule > (p.destinMax ?? destinDeBase(p))) return noter(state, `${p.nom} ne peut plus brûler de point de Destin (p. 220).`, 'erreur');
  let r = maj(state, id, { destinBrule, destin: Math.min(p.destin ?? 0, (p.destinMax ?? destinDeBase(p)) - destinBrule) }); // p. 220 : réduction permanente
  switch (effet) {
    case 'survie':
      r = maj(r, id, { destinSurvie: true }); // p. 220 : consommé à la place de la mort (voir appliquerChangementEtat)
      break;
    case 'eviterDegats':
      r = maj(r, id, { eviterDegatsActif: true }); // p. 220 : consommé aux prochains dégâts (voir appliquerDegatsCible)
      break;
    case 'pourEmpereur':
      if (params.jet === undefined) throw new RangeError('« pourEmpereur » exige params.jet (résultat choisi du jet, p. 220).');
      r = maj(r, id, { destinPourEmpereur: normaliserJet(params.jet) }); // p. 220 : le joueur choisit le résultat du jet
      break;
    case 'renverserCours':
      r = ajusterSuperioriteInterne(r, r.superiorite === 0 ? 2 : 1, `Destin brûlé « Renverser le cours » par ${p.nom} (p. 220)`); // p. 220 : +1 Supériorité, +2 si 0
      break;
  }
  const q = participant(r, id);
  return noter(noterFait(r, 'brulerDestin', id), `${p.nom} brûle un point de Destin (« ${LIBELLE_EFFET_BRULE_JOURNAL[effet] ?? effet} », p. 220) : Destin ${q.destin}/${q.destinMax}, brûlé ${q.destinBrule}.`, 'destin');
}

// ---------------------------------------------------------------------------
// Psychique (p. 161-166) — délégation pure à psychique.js (I27)
// ---------------------------------------------------------------------------

/** p. 163 : les abjurations du round en cours sont consommées par la manifestation visée. */
function consommerAbjurationsDuRound(s, abjurations) {
  if (!Array.isArray(abjurations) || abjurations.length === 0) return s;
  return { ...s, abjurationsEnCours: (s.abjurationsEnCours ?? []).filter(a => (a?.round ?? null) !== s.round) };
}

/**
 * Protections de l'Inquisition (IPG p. 92-93) face à un pouvoir visant le participant `cibleId` ou
 * la zone `zoneCibleId` : malus anti-Warp le plus fort parmi les porteurs visés si le psyker est un
 * démon ou une créature à Seuil Warp (« tous les tests contre le porteur »), et le porteur d'Armure
 * gravée visé, lui ou sa zone (Désavantage). Sans cible, rien.
 */
function protectionsContrePouvoir(state, psyker, cibleId, zoneCibleId) {
  const vises = cibleId ? [participant(state, cibleId)].filter(Boolean)
    : zoneCibleId ? state.participants.filter(q => q.zoneId === zoneCibleId && q.id !== psyker.id && enJeu(q)) : [];
  let malus = null, desavantage = null;
  for (const q of vises) {
    const m = malusProtectionsAntiWarp(psyker, q);
    if (m.malus && (!malus || m.malus < malus.malus)) malus = { ...m, porteur: q };
    if (!desavantage && imposeDesavantageManifestation(q)) desavantage = q;
  }
  return { malus, desavantage };
}

// Pouvoirs dont les dégâts s'appliquent d'office à la cible désignée : une créature, sans test opposé.
// Châtiment (Smite, p. 170) : « 2 + your Willpower Bonus + the SL … which ignores Armour ».
const POUVOIRS_DEGATS_DIRECTS = Object.freeze({ chatiment: Object.freeze({ ignoreArmure: true }) });

/**
 * Dégâts d'un pouvoir manifesté avec succès (`degatsBase`, `ajouteBonusFM`, `ajouteDR`, `degatsMoinsDR`).
 * Châtiment touche la cible désignée ; les autres pouvoirs (zone, test opposé, armure) ne sont qu'annoncés
 * au journal, total calculé, pour que le MJ les applique.
 */
function degatsDuPouvoir(s, p, pouvoir, dr, cibleId, des) {
  const bonusFM = pouvoir.ajouteBonusFM ? bonusCarac(p.carac.FM) : 0;
  const drSigne = pouvoir.degatsMoinsDR ? -dr : pouvoir.ajouteDR ? dr : 0;
  const total = Math.max(0, pouvoir.degatsBase + bonusFM + drSigne);
  const formule = `${pouvoir.degatsBase}${pouvoir.ajouteBonusFM ? ` + bonus de FM ${bonusFM}` : ''}${pouvoir.degatsMoinsDR ? ` − DR ${dr}` : pouvoir.ajouteDR ? ` + DR ${dr}` : ''} = ${total}`;
  const page = String(pouvoir.source ?? '').replace(/^Livre de base /, '');
  const nom = pouvoir.nom ?? pouvoir.id;
  const direct = POUVOIRS_DEGATS_DIRECTS[pouvoir.id];
  if (!direct) return noter(s, `« ${nom} » : ${formule} dégâts, à appliquer par le MJ — ${pouvoir.resume ?? ''} (${page}).`, 'info');
  const cible = cibleId ? participant(s, cibleId) : null;
  if (!cible || !enJeu(cible)) return noter(s, `« ${nom} » : ${formule} dégâts${direct.ignoreArmure ? ', ignore l’armure' : ''} — désignez la cible (${page}).`, 'info');
  const r = noter(s, `« ${nom} » sur ${cible.nom} : ${formule} dégâts${direct.ignoreArmure ? ', ignore l’armure' : ''} (${page}).`, 'degats');
  // p. 170 : ignore l'Armure ; p. 142 : le champ de force « works against all attacks »
  return appliquerDegatsCible(r, cible.id, { degats: total, degatsBase: total, dr: 0, armureEffective: null, coupCritique: false, localisation: null, arme: null, des }).state;
}

/**
 * Manifeste un pouvoir psychique (p. 161-163). params : `{ id, pouvoir, difficulte?, avantages?,
 * desavantages?, bonusDR?, pousser?, abjurations?, optionId?, cibleId?, zoneCibleId? }` ; `des` en second argument.
 * `cibleId` / `zoneCibleId` : participant ou zone visés, pour les protections de l'Inquisition (IPG p. 92-93).
 * Si l'Avantage laisse le choix d'inverser (p. 189) sans `optionId`, ouvre une attente d'inversion
 * résolue par `choisirInversion`. La Charge Warp gagnée est portée sur le participant.
 * Les `abjurations` ne réduisent que ce test de manifestation : elles sont consommées ici (p. 163).
 */
export function manifesterPouvoir(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, params?.id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const { id, pouvoir, cibleId = null, zoneCibleId = null, ...reste } = params ?? {};
  if (!pouvoir) throw new RangeError('manifesterPouvoir exige params.pouvoir (objet pouvoir, p. 161-163).');
  const p = v.p;
  // I27b (IPG p. 78, 93, 95-96, 108) : `params.antiPsy` décrit les sources anti-psychiques en jeu
  // (arme Null, Capuche de Null, Armure gravée, Sceaux hexagrammiques, relais Warp) ; il est transmis
  // tel quel au moteur, qui calcule les Désavantages et le cran de difficulté (relais Warp au-delà
  // de la Longue portée, p. 108) — aucune formule ici.
  // IPG p. 92-93 : protections du participant visé (`cibleId`) ou des participants de la zone visée
  // (`zoneCibleId`) — malus anti-Warp au test (le plus fort), Armure gravée -> Désavantage.
  const protection = protectionsContrePouvoir(state, p, cibleId, zoneCibleId);
  // IPG p. 78 : pouvoir visant la zone d'un porteur d'arme Null, un individu de cette zone, ou manifesté à Courte portée d'un porteur
  const zoneVisee = zoneCibleId ?? (cibleId ? participant(state, cibleId)?.zoneId : null);
  const porteurNull = porteurArmeNull(state, p.zoneId) ?? (zoneVisee ? porteurArmeNull(state, zoneVisee) : null);
  if (porteurNull) reste.antiPsy = { ...(reste.antiPsy ?? {}), nullWeaponDansZoneCible: true };
  if (protection.desavantage) reste.antiPsy = { ...(reste.antiPsy ?? {}), wardedArmourPortee: true };
  if (protection.malus) reste.modifDifficulte = (Number(reste.modifDifficulte) || 0) + protection.malus.malus;
  const res = moteurManifesterPouvoir({ acteur: versActeur(p), pouvoir, ...reste }, des);
  // p. 163 : une abjuration ne vise que le test de manifestation en cours — consommée ici,
  // à la manifestation suivante (les suivantes du round ne sont plus réduites)
  const sConsomme = consommerAbjurationsDuRound(state, params.abjurations);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(sConsomme, 'manifesterPouvoir', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = majActeur(sConsomme, id, res.acteur);
  // p. 163 : pouvoir nié = échec que seules les abjurations expliquent (leur pénalité ôtée, le test passait)
  const penalite = (params.abjurations ?? []).reduce((total, a, i) => total + Math.max(0, (typeof a === 'number' ? a : Number(a?.dr ?? 0)) - i), 0);
  const viseesParPouvoir = cibleId ? [cibleId] : zoneCibleId ? r.participants.filter(q => q.zoneId === zoneCibleId && q.id !== id && enJeu(q)).map(q => q.id) : [];
  r = noterFait(r, 'manifesterPouvoir', id, {
    discipline: pouvoir.discipline ?? null, issue: res.test.reussi ? 'reussi' : penalite > 0 && res.test.dr + penalite > 0 ? 'nie' : 'rate',
    poussee: params.pousser === true, cibles: viseesParPouvoir
  });
  if (protection.malus) r = noter(r, `${NOMS_PROTECTIONS_INQUISITION[protection.malus.protectionId] ?? protection.malus.protectionId} ${de(protection.malus.porteur.nom)} : ${protection.malus.malus} au test de manifestation ${de(p.nom)} (IPG p. ${protection.malus.page}).`, 'effet');
  if (porteurNull) r = noter(r, `${sourceNull(r, porteurNull).nom} : Désavantage à la manifestation (${sourceNull(r, porteurNull).page}).`, 'effet');
  if (drFocusPsy(p)) r = noter(r, `Focus psy ${de(p.nom)} : +1 DR à la manifestation (p. 150).`, 'effet');
  if (protection.desavantage) r = noter(r, `Armure gravée ${de(protection.desavantage.nom)} : Désavantage à la manifestation qui la vise, elle ou sa zone (IPG p. 93).`, 'effet');
  r = noter(r, `${p.nom} manifeste « ${pouvoir.nom ?? pouvoir.id ?? ''} » : ${res.test.jet} -> ${res.test.reussi ? 'succès' : 'échec'} (DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}) ; Charge Warp +${res.gainWarp} = ${res.chargeWarp} (p. 161-163).`, 'test');
  if (res.test.reussi && !res.perils && pouvoir.degatsBase != null) r = degatsDuPouvoir(r, p, pouvoir, res.test.dr, cibleId, des);
  if (res.perils) {
    // p. 162 : Poussée + échec + maladresse -> Périls du Warp immédiats
    r = majActeur(r, id, res.perils.acteur);
    r = noter(r, `Périls du Warp immédiats pour ${p.nom} (1d100=${res.perils.jet} + 10x${res.perils.excedent} = ${res.perils.total}) : ${res.perils.entree?.nom ?? ''} (p. 162, 165-166).`, 'alerte');
    r = suitesPerils(r, id, res.perils.entree, des);
  }
  // p. 162 : un pouvoir de durée « Soutenu » manifesté avec succès dure jusqu'à ce que le psyker y mette
  // fin ; il fixe le plancher de Charge Warp (délégué à soutenirPouvoir du moteur)
  if (res.test.reussi && pouvoir.soutenu === true && !res.perils) {
    const q = participant(r, id);
    if (q && enJeu(q)) {
      r = majActeur(r, id, soutenirPouvoir(versActeur(q), viseesParPouvoir.length ? { ...pouvoir, cibles: viseesParPouvoir } : pouvoir).acteur);
      r = noter(r, `${p.nom} soutient « ${pouvoir.nom ?? pouvoir.id ?? ''} » (p. 162).`, 'info');
    }
  }
  return r;
}

/**
 * Purgation de la Charge Warp (p. 163-164). params : `{ id, horsCombat?, avantages?, desavantages?,
 * purgationAide?, subtlePsyker?, consecratedScroll?, relanceScrollSur?, relancerScroll?, optionId? }`.
 * Ouvre une attente d'inversion (p. 189) ou de relance du Rouleau consacré (p. 95, `relancerScroll`).
 */
export function purgerWarp(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, params?.id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const { id, ...reste } = params ?? {};
  const p = v.p;
  const mem = desMemoire(des); // p. 95 : jets enregistrés pour rejouer à l'identique si le Rouleau est joué
  const res = moteurPurgerWarp(versActeur(p), reste, mem.des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'purgerWarp', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  if (res.enAttenteRelanceScroll) {
    return noter({ ...state, enAttente: { type: 'relance-scroll', action: 'purgerWarp', params: clone(params), jetScroll: res.jetScroll, motif: res.motif, jets: mem.vus } },
      `Purgation ${de(p.nom)} : jet de ${LIBELLE_MOTIF_TABLE[res.motif] ?? res.motif} 1d100=${res.jetScroll}, relance du Rouleau consacré en attente (p. 95).`, 'alerte');
  }
  let r = majActeur(state, id, res.acteur);
  if (res.test) r = noter(r, `${p.nom} — Discipline (Psychique) ${res.test.jet} : ${res.test.reussi ? 'succès' : 'échec'} (DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}) ; Charge Warp -${res.retrait} = ${res.chargeWarp} (p. 163).`, 'test');
  else r = noter(r, `Purgation hors combat ${de(p.nom)} : Charge Warp -${res.retrait} = ${res.chargeWarp} (p. 163).`, 'test');
  if (!res.test || res.test.reussi) r = noterFait(r, 'purgerWarp', id, { phenomenes: (res.phenomenes ?? []).map(ph => ph.id) });
  for (const ph of res.phenomenes ?? []) r = noter(r, `Phénomène psychique : ${ph.nom} (p. 164).`, 'alerte');
  if (res.perils) r = noter(r, `Périls du Warp pour ${p.nom} (1d100=${res.perils.jet} + 10x${res.perils.excedent} = ${res.perils.total}) : ${res.perils.entree?.nom ?? ''} (p. 164-166).`, 'alerte');
  if (res.perils) r = suitesPerils(r, id, res.perils.entree, mem.des);
  if (res.blessuresFamilier) r = noter(r, `Le familier subit ${res.blessuresFamilier} blessure(s) (Purgation aidée, p. 108).`, 'alerte');
  if (res.scrollConsomme) r = noter(r, 'Rouleau consacré consommé (p. 95).', 'info');
  return r;
}

/** Met fin à un pouvoir soutenu (p. 162), ou à tous si `pouvoirId` est omis. */
export function cesserPouvoirSoutenu(state, { id, pouvoirId } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${id}.`, 'erreur');
  const res = cesserSoutien(versActeur(p), pouvoirId);
  const r = majActeur(state, id, res.acteur);
  const nomPouvoir = pouvoirId == null ? 'tous ses pouvoirs'
    : (p.pouvoirsSoutenus ?? []).find(s => s.id === pouvoirId)?.nom ?? 'ce pouvoir';
  return noter(r, `${p.nom} cesse de soutenir ${nomPouvoir} (p. 162).`, 'action');
}

/** Applique verifierDepassementWarp (p. 166) à un participant (rejeu avec optionId, VERIF-I10). */
function appliquerVerifierWarp(state, params, des) {
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  const res = verifierDepassementWarp(versActeur(p), des, { avantages: params?.avantages ?? [], desavantages: params?.desavantages ?? [], optionId: params?.optionId ?? null });
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'verifierWarp', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = majActeur(state, p.id, res.acteur);
  if (res.depasse) {
    r = noter(r, res.reussi
      ? `${p.nom} contient sa Charge Warp (Maîtrise psychique ${res.test.jet} : succès) ; pouvoirs soutenus Overt (p. 166).`
      : `${p.nom} — Maîtrise psychique ${res.test.jet} : échec ; Périls du Warp en attente (excédent ${res.perilsEnAttente?.excedent}, p. 166).`, 'test');
  }
  return r;
}

/** Applique resoudrePerilsWarp (p. 165-166) à un participant (début de tour ou relance p. 95). */
function appliquerPerilsWarp(state, params, des) {
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  const mem = desMemoire(des);
  const res = resoudrePerilsWarp(versActeur(p), params ?? {}, mem.des);
  if (res.enAttenteRelanceScroll) {
    return noter({ ...state, enAttente: { type: 'relance-scroll', action: 'perilsWarp', params: clone(params), jetScroll: res.jetScroll, motif: res.motif, jets: mem.vus } },
      `Périls du Warp ${de(p.nom)} (1d100=${res.jetScroll}) : relance du Rouleau consacré en attente (p. 95).`, 'alerte');
  }
  let r = majActeur(state, p.id, res.acteur); // p. 166 : Corruption/états appliqués, chargeWarp = 0, pouvoirsSoutenus vidés
  r = noter(r, `Périls du Warp pour ${p.nom} (1d100=${res.jet} + 10x${res.excedent} = ${res.total}) : ${res.entree?.nom ?? ''} (p. 165-166).`, 'alerte');
  return suitesPerils(r, p.id, res.entree, des);
}

/**
 * Suites d'une entrée des Périls (p. 165) que le moteur pur ne joue pas, pour celui qui en subit les
 * résultats (`id` : le psyker, ou son familier, IPG p. 108) : Blessures directes (« Dents serrées »),
 * Inconscience (« Onde de choc » : À terre et incapacité, p. 357, comme après l'Endurance ratée),
 * puis l'effet sur les autres personnages, laissé au MJ et dit au journal.
 */
function suitesPerils(s, id, entree, des) {
  if (!entree) return s;
  let r = noterFait(s, 'perilsWarp', id, { peril: entree.id });
  if (surcroitEveilPsychique(participant(r, id))) r = noter(r, `${participant(r, id).nom}, Éveil psychique : 1 Corruption de plus pour ce jet de Périls (p. 223).`, 'corruption');
  if (entree.blessures > 0) r = appliquerDegatsIgnorantArmure(r, id, entree.blessures, des); // p. 165 : « you suffer 3 Wounds »
  const q = participant(r, id);
  if ((entree.etats ?? []).some(e => e.id === 'inconscient') && enJeu(q) && q.etat === 'actif') {
    r = maj(r, id, { etat: 'inconscient' }); // p. 165 : « you are rendered Unconscious »
    r = appliquerEtatInterne(r, id, 'a-terre', 'mineur'); // p. 357 : Inconscient -> À terre + incapacité
    r = noter(r, `${q.nom} perd connaissance (p. 165, 357).`, 'alerte');
  }
  if (entree.autour) r = noter(r, `${entree.nom} : ${entree.autour} — à résoudre par le MJ (p. 165).`, 'alerte');
  return r;
}

// ---------------------------------------------------------------------------
// Corruption & Mechanicus (Core p. 220-224, PL p. 125-131) — délégation à corruption.js (I27)
// ---------------------------------------------------------------------------

/**
 * Exposition à la Corruption (Core p. 221 ; PL p. 126-127). params : `{ id, niveau, origine?,
 * competenceResistance?, caracFallback?, nbAugmetiques?, bonusDR?, avantages?, desavantages?,
 * optionId?, inspiredDefiance? }`. Le gain est porté sur `participant.corruption`.
 */
export function exposerCorruption(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  if (!params?.niveau) throw new RangeError('exposerCorruption exige params.niveau (mineure|moderee|majeure|aucune, p. 221).');
  // I27b (IGG p. 173) : tout personnage LIÉ à une monture liée (« Bound Mount », ex. Disque de
  // Tzeentch) avec au moins 2 Corruption est immunisé à la Source de Corruption de cette monture,
  // qu'il soit monté ou non. La monture est résolue depuis `params.origine` (id du participant
  // source) ou les champs de lien du participant ; c'est `estImmuniseCorruptionMontureLiee`
  // (moteur) qui décide de l'immunité.
  const origineMonture = params?.origine && params.origine !== 'monture-liee' ? participant(state, params.origine) : null;
  const monture = origineMonture
    ?? (p.montureLieeId ? participant(state, p.montureLieeId) : null)
    ?? (Array.isArray(p.monturesLiees) ? p.monturesLiees.map(id => participant(state, id)).find(Boolean) ?? null : null)
    ?? (p.montureId ? participant(state, p.montureId) : null);
  if (monture && (params?.origine === 'monture-liee' || params?.origine === monture.id)
      && estImmuniseCorruptionMontureLiee(p, monture)) {
    return noter(state, `${p.nom} est immunisé à la Source de Corruption ${de(monture.nom)} (monture liée, au moins 2 Corruption, IGG p. 173) : aucun gain.`, 'corruption');
  }
  const res = resoudreExpositionCorruption({ acteur: versActeur(p), ...params }, des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'exposerCorruption', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = maj(state, p.id, { corruption: res.corruptionApres });
  r = noter(r, `${p.nom} subit une exposition ${LIBELLE_NIVEAU_EXPOSITION[res.niveauEffectif] ?? res.niveauEffectif} à la Corruption : +${res.gain} = ${res.corruptionApres}${res.test ? ` (test ${res.test.jet} : ${res.test.reussi ? 'succès' : 'échec'}, DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr})` : ''} (p. ${res.page}).`, 'corruption');
  if (participant(r, p.id).corruption > seuilCorruptionDe(p)) r = noter(r, `${p.nom} dépasse son Seuil de Corruption (${seuilCorruptionDe(p)}) : test de seuil de Corruption à lancer (p. 221).`, 'alerte');
  return r;
}

/** Objet d'une Dissolution pour le journal : « la mutation », « la Marque du Chaos », « les deux Mutations subtiles ». */
function objetDissolution(type) {
  if (type === 'marque-chaos') return 'la Marque du Chaos'; // IGG p. 50
  if (type === 'mutations-subtiles') return 'les deux Mutations subtiles'; // IPG p. 66
  return 'la mutation'; // p. 222
}

/** Page d'une Dissolution avec son livre : IGG p. 50 (Marque du Chaos), IPG p. 66 (Mutations subtiles), sinon Livre de base. */
function pageDissolution(d) {
  if (d?.type === 'marque-chaos') return `IGG p. ${d.page}`;
  if (d?.type === 'mutations-subtiles') return `IPG p. ${d.page}`;
  return `p. ${d?.page}`;
}

/** Phrase de refus « Forger son âme » (p. 220) : « la mutation « X » est refusée », etc. */
function phraseRefusee(d) {
  if (d?.type === 'mutations-subtiles') return `les deux Mutations subtiles « ${nomDissolution(d)} » sont refusées`; // paire indivisible, IPG p. 66
  if (d?.type === 'marque-chaos') return `la Marque du Chaos « ${nomDissolution(d)} » est refusée`; // IGG p. 50
  return `la mutation « ${nomDissolution(d)} » est refusée`; // p. 222
}

/**
 * Test de seuil de Corruption (Core p. 221, 224 ; PL p. 127). params : `{ id, competence?,
 * caracFallback?, forgerAme?, origine?, avantages?, desavantages?, optionId?, taintedVessel?,
 * utiliserMutationsSubtiles?, utiliserMarquesChaos? }`. Les options de la rencontre
 * (`possessionDemoniaque`, `marquesPhysiquesChaos`) sont transmises au moteur (IGG p. 50, 79-83).
 * p. 220 : quand l'échec tire une mutation tirée (Mutation p. 222, Marque du Chaos IGG p. 50 ou
 * paire de Mutations subtiles IPG p. 66) et que `forgerAme` n'est pas demandé d'avance, le
 * choix « Forger son âme » (1 Destin brûlé) est proposé APRÈS le tirage via une attente
 * `forger-ame`, résolue par `choisirForgerAme` — sauf si plus aucun Destin n'est brûlable.
 */
export function testerSeuilCorruption(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  // p. 220 : « Forger son âme » est une option de Destin brûlé : impossible s'il ne reste aucun Destin à brûler
  if (params?.forgerAme === true && (p.destinBrule ?? 0) + 1 > (p.destinMax ?? destinDeBase(p))) {
    return noter(state, `${p.nom} ne peut plus brûler de point de Destin pour Forger son âme (p. 220).`, 'erreur');
  }
  const res = resoudreTestSeuilCorruption({ acteur: versActeur(p), ...params, options: state.options ?? null }, des); // repli v1 : `options` absent
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'testerSeuilCorruption', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  const appliquerResultatSeuil = (s, acteurRes) => {
    let r = majActeur(s, p.id, acteurRes);
    if (res.forgerAme === true) {
      // p. 220 : Destin brûlé (réduction permanente), même tenue que brulerDestin
      const q = participant(r, p.id);
      const destinBrule = (q.destinBrule ?? 0) + 1;
      r = maj(r, p.id, { destinBrule, destin: Math.min(q.destin ?? 0, (q.destinMax ?? destinDeBase(q)) - destinBrule) });
      r = noterFait(r, 'brulerDestin', p.id);
      r = noter(r, `${p.nom} brûle 1 point de Destin : Forger son âme, ${phraseRefusee(res.dissolution)}, aucune perte de Corruption (p. 220).`, 'destin');
    }
    r = noter(r, `${p.nom} — test de seuil de Corruption ${res.test.jet} : ${res.resiste ? 'résiste' : 'échec'} (DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}, p. 221, 224).`, 'test');
    if (res.dissolution) r = noter(r, `Dissolution : ${nomDissolution(res.dissolution)} (${pageDissolution(res.dissolution)}).`, 'corruption');
    if (res.progenitureChaos) r = noter(r, `${p.nom} dépasse la limite de l'âme : Progéniture du Chaos (p. 224, 345).`, 'alerte');
    return r;
  };
  // p. 220 : choix APRÈS le tirage, seulement pour une mutation tirée — proposition si un Destin est brûlable
  if (res.enAttenteForgerAme === true && (p.destinBrule ?? 0) + 1 <= (p.destinMax ?? destinDeBase(p))) {
    const e = {
      ...state,
      enAttente: {
        type: 'forger-ame', action: 'testerSeuilCorruption', params: clone(params),
        test: res.test, dissolution: res.dissolution, acteurApres: res.acteurApres,
        progenitureChaos: res.progenitureChaos === true
      }
    };
    return noter(e, `${p.nom} — test de seuil ${res.test.jet} : échec ; Dissolution : ${nomDissolution(res.dissolution)} (${pageDissolution(res.dissolution)}) — Forger son âme proposé : brûler 1 Destin pour refuser ${objetDissolution(res.dissolution.type)} (p. 220).`, 'alerte');
  }
  return appliquerResultatSeuil(state, res.enAttenteForgerAme === true ? res.acteurApres : res.acteur);
}

/**
 * Résout l'attente « Forger son âme » (p. 220) : `forger: true` brûle 1 point de Destin et refuse
 * la mutation tirée (acteur inchangé, aucune perte de Corruption) ; `forger: false` applique la
 * dissolution (acteur après tirage). Aucun dé : le tirage a déjà eu lieu (p. 220, 224).
 * La mutation tirée peut être une Mutation (p. 222), une Marque du Chaos (IGG p. 50) ou la paire
 * indivisible de Mutations subtiles (IPG p. 66) — le journal nomme ce qui a été tiré.
 */
export function choisirForgerAme(state, { forger } = {}) {
  const e = state.enAttente;
  if (!e || e.type !== 'forger-ame') return noter(state, 'Aucun choix « Forger son âme » en attente.', 'erreur');
  if (typeof forger !== 'boolean') throw new RangeError('choisirForgerAme exige forger: true|false (p. 220).');
  const p = participant(state, e.params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${e.params?.id}.`, 'erreur');
  let s = { ...state, enAttente: null };
  const d = e.dissolution;
  if (forger === true) {
    if ((p.destinBrule ?? 0) + 1 > (p.destinMax ?? destinDeBase(p))) {
      return noter(state, `${p.nom} ne peut plus brûler de point de Destin pour Forger son âme (p. 220).`, 'erreur');
    }
    // p. 220 : Destin brûlé (réduction permanente), même tenue que brulerDestin ; la mutation tirée
    // est refusée, l'acteur reste inchangé et ne perd aucune Corruption
    const destinBrule = (p.destinBrule ?? 0) + 1;
    s = maj(s, p.id, { destinBrule, destin: Math.min(p.destin ?? 0, (p.destinMax ?? destinDeBase(p)) - destinBrule) });
    s = noterFait(s, 'brulerDestin', p.id);
    s = noter(s, `${p.nom} brûle 1 point de Destin : Forger son âme, ${phraseRefusee(d)}, aucune perte de Corruption (p. 220).`, 'destin');
  } else {
    s = majActeur(s, p.id, e.acteurApres);
    const developpe = d?.type === 'mutations-subtiles'
      ? `${p.nom} développe les deux mutations « ${nomDissolution(d)} » (p. 224).`
      : d?.type === 'marque-chaos'
        ? `${p.nom} développe la Marque du Chaos « ${nomDissolution(d)} » (p. 224).`
        : `${p.nom} développe la mutation « ${nomDissolution(d)} » (p. 224).`;
    s = noter(s, developpe, 'corruption');
    if (e.progenitureChaos === true) s = noter(s, `${p.nom} dépasse la limite de l'âme : Progéniture du Chaos (p. 224, 345).`, 'alerte');
  }
  return s;
}

/**
 * Rite binaire (PL p. 125). params : `{ id, competence?, caracFallback?, difficulte?, origineObjet?,
 * avantages?, desavantages?, optionId? }`. Un fumble ou un objet xenos/Chaos signale un risque
 * d'exposition à la Corruption (à traiter via exposerCorruption, PL p. 125-126).
 */
export function executerRiteBinaire(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  // PL p. 122 : « they must spend their turn » -> le rite se joue au tour de l'exécutant
  if (!acteurCourant(state)) return noter(state, 'Rite binaire : il se joue au tour de l’exécutant (PL p. 122) ; commencez d’abord le round.', 'erreur');
  const v = acteurAgissant(state, params?.id);
  if (v.erreur) return noter(state, `${v.erreur} Le rite binaire se joue au tour de l’exécutant (PL p. 122).`, 'erreur');
  const { id, ...reste } = params ?? {};
  const res = resoudreRiteBinaire({ acteur: versActeur(v.p), ...reste }, des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'executerRiteBinaire', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = noter(state, `${v.p.nom} — rite binaire (${params?.competence ?? 'Tech'}) ${res.test.jet} : ${res.test.reussi ? 'succès' : 'échec'} (DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}, PL p. 125).`, 'test');
  if (res.test.reussi) r = noterFait(r, 'executerRiteBinaire', id);
  if (res.maladresse && res.fumble) r = noter(r, `Maladresse : Tech Fumble 1d100=${res.fumble.jetRetenu} -> ${res.fumble.entree?.nom ?? ''} (PL p. 125).`, 'alerte');
  if (res.risqueExpositionCorruption) r = noter(r, `Risque d'exposition à la Corruption (PL p. 125-126) : une exposition à la Corruption est à lancer (p. 221).`, 'alerte');
  return r;
}

/**
 * Connexion à la noosphère (PL p. 131) : exige l'augmétique data-tether (PL p. 97).
 * params : `{ id, avantages?, desavantages?, optionId? }`. Le résultat est porté sur
 * `participant.connecteNoosphere`.
 */
export function connecterNoosphere(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, params?.id);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const { id, ...reste } = params ?? {};
  const res = connexionNoosphere({ acteur: versActeur(v.p), ...reste }, des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'connecterNoosphere', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = maj(state, id, { connecteNoosphere: res.connecte === true });
  if (res.connecte === true) r = noterFait(r, 'connecterNoosphere', id, { cibles: r.participants.filter(q => q.id !== id && q.connecteNoosphere === true && enJeu(q)).map(q => q.id) });
  r = noter(r, res.ok
    ? `${v.p.nom} — Discipline (Sang-froid) ${res.test.jet} : ${res.test.reussi ? 'connexion acceptée' : 'connexion rejetée'} (PL p. 131).`
    : `${v.p.nom} ne peut pas se connecter à la noosphère (augmétique Data-Tether noosphérique requise, PL p. 97, 131).`, 'test');
  return r;
}

/**
 * Duel noosphérique (PL p. 131) : test opposé entre deux participants connectés. params :
 * `{ idA, idB, competenceA?, competenceB?, caracFallbackA?, caracFallbackB?, avantagesA?,
 * desavantagesA?, avantagesB?, desavantagesB?, optionIdA?, optionIdB? }`. Le perdant subit
 * |DR net| blessures ignorant l'armure (appliquées ici).
 */
export function duelNoospherique(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const a = participant(state, params?.idA), b = participant(state, params?.idB);
  if (!a || !enJeu(a) || !b || !enJeu(b)) return noter(state, 'Participants du duel noosphérique introuvables ou hors de combat.', 'erreur');
  if (a.id === b.id) return noter(state, 'Le duel noosphérique oppose deux participants différents (PL p. 131).', 'erreur');
  // PL p. 131 : « Tech-Adepts, each with noospheric access » ; la connexion exige une attache de données (PL p. 97)
  const nonConnectes = [a, b].filter(x => x.connecteNoosphere !== true);
  if (nonConnectes.length) return noter(state, `Duel noosphérique impossible : ${nonConnectes.map(x => x.nom).join(' et ')} ${nonConnectes.length > 1 ? 'ne sont pas connectés' : 'n’est pas connecté'} à la noosphère (PL p. 131).`, 'erreur');
  const res = moteurDuelNoospherique({ attaquant: versActeur(a), defenseur: versActeur(b), ...params }, des);
  if (res.enAttenteInversion) {
    const inv = [];
    if (res.apercuA?.choixRequis) inv.push({ cote: 'a', apercu: res.apercuA });
    if (res.apercuB?.choixRequis) inv.push({ cote: 'b', apercu: res.apercuB });
    return enAttenteMoteur(state, 'duelNoospherique', params, { a: res.apercuA, b: res.apercuB }, inv);
  }
  let r = noter(state, `Duel noosphérique : ${a.nom} DR ${res.attaquant.test.dr >= 0 ? '+' : ''}${res.attaquant.test.dr} vs ${b.nom} DR ${res.defenseur.test.dr >= 0 ? '+' : ''}${res.defenseur.test.dr} -> ${res.gagnant ?? 'égalité parfaite'} (diff. ${res.drNet}, PL p. 131).`, 'test');
  r = noterFait(r, 'duelNoospherique', a.id, { cibles: [b.id] });
  const perdantId = res.perdant === 'attaquant' ? params.idA : res.perdant === 'defenseur' ? params.idB : null;
  if (perdantId) {
    const cote = perdantId === params.idA ? res.attaquant : res.defenseur;
    if (cote.blessures > 0) r = appliquerDegatsIgnorantArmure(r, perdantId, cote.blessures, des); // PL p. 131 : armure ignorée
    if (cote.maladresse) r = noter(r, `Maladresse dans la noosphère : risque de Corruption technologique pour ${participant(r, perdantId).nom} (PL p. 131, 126).`, 'alerte');
  }
  return r;
}

// ---------------------------------------------------------------------------
// Possession démoniaque & Lame de démon (IGG p. 79-83, IPG p. 67, 80, 130) — délégation à corruption.js (Q6)
// ---------------------------------------------------------------------------

/**
 * Initie une possession démoniaque (IGG p. 79-81). params : `{ id, demon?, bruleDestin? }`.
 * Option `possessionDemoniaque` de la rencontre transmise au moteur ; +2d10 Corruption immédiate et
 * `possession = { actif, palier, demonId }` posés ensemble (p. 81).
 */
export function initierPossession(state, { id, demon = null, bruleDestin = false } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${id}.`, 'erreur');
  const res = moteurInitierPossession({ acteur: versActeur(p), demon, options: state.options ?? null, bruleDestin }, des);
  let r = majActeur(state, id, res.acteur);
  if (!res.actif) r = noter(r, `Possession non initiée pour ${p.nom} (option « Possession démoniaque » inactive, IGG p. 79).`, 'info');
  else if (res.refusee) r = noter(r, `Possession refusée pour ${p.nom} : ${LIBELLE_RAISON[res.raison] ?? res.raison} (IGG p. 79, IPG p. 67).`, 'alerte');
  else r = noter(noterFait(r, 'initierPossession', id), `${p.nom} est possédé${res.demonId ? ` par « ${res.demonId} »` : ''} : +${res.gain} Corruption = ${res.corruptionApres}, palier ${res.palier} (IGG p. 81).`, 'corruption');
  return r;
}

/**
 * Résiste / contrôle le démon (IGG p. 81-82). params : `{ id, avantages?, desavantages?, optionId? }`.
 * Le palier se lit sur la Corruption totale (table p. 81). Ouvre une attente d'inversion (p. 189).
 */
export function resisterPossession(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  const res = moteurResisterPossession({ acteur: versActeur(p), options: state.options ?? null, ...params }, des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'resisterPossession', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = majActeur(state, params.id, res.acteur);
  if (!res.actif) r = noter(r, `Aucune résistance à opposer pour ${p.nom} : ${LIBELLE_RAISON[res.raison] ?? res.raison} (IGG p. 81).`, 'info');
  else if (res.impossible) r = noter(r, `${p.nom} (palier « ${res.palier} », IGG p. 82) : le démon a le contrôle total, aucun test.`, 'alerte');
  else if (res.bloque) r = noter(r, `${p.nom} : tentatives de résistance épuisées pour la journée (${res.tentativesRestantes}/${res.tentativesMax}, IGG p. 82).`, 'alerte');
  else r = noter(r, `${p.nom} résiste au démon (palier ${res.palier}) : test ${res.test.jet} -> ${res.reussi ? 'succès' : 'échec'}${res.controleDemon ? `, le démon prend le contrôle ${res.dureeControle?.valeur} ${res.dureeControle?.unite}` : ''}${res.gainCorruption ? `, +${res.gainCorruption} Corruption` : ''} (IGG p. ${res.page}).`, 'test');
  return r;
}

/** `res.acteur.id` vaut toujours `params.id` ; helper pour rester explicite. */

/**
 * Déchaîne le démon (IGG p. 81-82). params : `{ id, choix? = 'bonus-competence'|'talent'|'soin', avantages?,
 * desavantages?, optionId? }`. Ouvre une attente d'inversion (p. 189).
 */
export function dechainerDemon(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  const res = moteurDechainementDemon({ acteur: versActeur(p), options: state.options ?? null, ...params }, des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'dechainementDemon', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = majActeur(state, params.id, res.acteur);
  if (!res.actif) r = noter(r, `Aucun démon à déchaîner pour ${p.nom} : ${LIBELLE_RAISON[res.raison] ?? res.raison} (IGG p. 81).`, 'info');
  else r = noter(r, `${p.nom} déchaîne le démon (choix « ${res.choix} », palier ${res.palier}) : ${res.reussi ? 'succès' : 'échec'}${res.controleDemon ? `, le démon prend le contrôle ${res.dureeControle?.valeur} ${res.dureeControle?.unite}` : ''} ; +${res.gainCorruption} Corruption (IGG p. ${res.page}).`, 'corruption');
  return r;
}

/**
 * Exorcisme (IGG p. 82) : test prolongé dont les DR cumulés doivent atteindre la Corruption totale.
 * params : `{ id, progression? = 0, drAjoute?, competence? }`. Succès : `possession.actif = false`,
 * démon exorcisé et talent « Vase souillé » offert (IPG p. 67).
 */
export function exorciserDemon(state, { id, progression = 0, drAjoute = null, competence = 'Discipline (Sang-froid)' } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${id}.`, 'erreur');
  const res = resoudreExorcisme({ acteur: versActeur(p), progression, drAjoute, competence, options: state.options ?? null }, des);
  let r = majActeur(state, id, res.acteur);
  if (!res.actif) r = noter(r, `Aucun exorcisme à mener pour ${p.nom} : ${LIBELLE_RAISON[res.raison] ?? res.raison} (IGG p. 82).`, 'info');
  else if (res.impossible) r = noter(r, `Exorcisme impossible pour ${p.nom} (palier « ${res.palier} », IGG p. 81-82) : plus aucun espoir.`, 'alerte');
  else r = noter(res.exorcise ? noterFait(r, 'exorciserDemon', id) : r, `Exorcisme ${de(p.nom)} (palier ${res.palier}) : ${res.apport >= 0 ? '+' : ''}${res.apport} DR, progression ${res.progressionTotale}/${res.cibleCorruption} -> ${res.exorcise ? 'démon exorcisé, contrôle total retrouvé, talent Vase souillé offert (IPG p. 67)' : res.echoue ? 'total sous 0 : l’exorcisme échoue, à recommencer depuis 0 (Core p. 190)' : 'le démon résiste encore'} (IGG p. 82).`, res.exorcise ? 'corruption' : 'test');
  return r;
}

/**
 * Liaison d'un démon (IGG p. 83) : étape de test prolongé de groupe. params : `{ roleDemon, progression? = 0,
 * drAjoute? = 0, maladresse? = false }`. Fonction pure (aucun dé) : `lie: true` si le seuil du rôle est
 * atteint, et `corruptionInitiale` = Corruption de départ du Daemonhost lié (p. 83).
 */
export function lierDemon(state, { roleDemon, progression = 0, drAjoute = 0, maladresse = false } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const res = resoudreLienDemon({ roleDemon, progression, drAjoute, maladresse, options: state.options ?? null });
  if (!res.actif) return noter(state, `Liaison de démon inactive (option « Possession démoniaque » éteinte, IGG p. 83).`, 'info');
  return noter(state, `Liaison d'un démon de rôle « ${res.roleDemon} » : ${res.apport >= 0 ? '+' : ''}${res.apport} DR, progression ${res.progressionTotale}/${res.seuil} -> ${res.lie ? `lié (Corruption initiale de l’hôte de démon : ${res.corruptionInitiale})` : res.echoue ? 'total sous 0 : la liaison échoue, à recommencer depuis 0 (Core p. 190)' : 'non encore lié'}${res.risquePhenomenesOuPerils ? ', maladresse : Phénomènes ou Périls possibles (p. 164-165)' : ''} (IGG p. 83).`, 'corruption');
}

/**
 * Tirage d'une Lame de démon à la dégainée (IPG p. 80) : une fois par rencontre, test de Discipline ;
 * échec -> +2 Corruption. params : `{ id, avantages?, desavantages?, optionId? }`. Ouvre une attente
 * d'inversion (p. 189).
 */
export function tirerDaemonblade(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  const res = resoudreTirageDaemonblade({ acteur: versActeur(p), ...params }, des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'tirerDaemonblade', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  let r = majActeur(state, params.id, res.acteur);
  r = noter(r, `${p.nom} dégaine sa Lame de démon : Discipline ${res.test.jet} -> ${res.reussi ? 'succès' : `échec, +${res.gain} Corruption = ${res.corruptionApres}`} (IPG p. 80).`, 'test');
  return r;
}

/** Corruption de l'arme Tainted (IPG p. 80) : +2 Corruption par Point de Destin dépensé/brûlé avec l'arme. Fonction pure. */
export function corruptionDaemonblade(state, { id, depenseOuBruleDestin = true } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${id}.`, 'erreur');
  const res = corruptionArmeTainted(versActeur(p), { depenseOuBruleDestin });
  const r = majActeur(state, id, res.acteur);
  return noter(r, `${p.nom} : ${res.gain > 0 ? `+${res.gain} Corruption = ${res.corruptionApres} (Point de Destin dépensé avec l'arme souillée, IPG p. 80)` : 'aucune Corruption (arme souillée, IPG p. 80)'}`, 'corruption');
}

/**
 * Fortify Sanctity (IPG p. 130) : tente d'annuler une Exposition à la Corruption (niveau mineure /
 * modérée / majeure) ; succès -> l'exposition est annulée. params : `{ id, niveau, competence?,
 * caracFallback?, avantages?, desavantages?, optionId? }`. Ouvre une attente d'inversion (p. 189).
 */
export function fortifySanctity(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  if (!params?.niveau) throw new RangeError('fortifySanctity exige params.niveau (mineure|moderee|majeure, IPG p. 130).');
  const res = resoudreFortifySanctity({ acteur: versActeur(p), ...params }, des);
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'fortifySanctity', params, { test: res.apercu }, [{ cote: 'test', apercu: res.apercu }]);
  }
  return noter(state, `${p.nom} — Fortifier la sainteté (${LIBELLE_NIVEAU_EXPOSITION[res.niveau] ?? res.niveau}, ${res.competence}) ${res.test.jet} : ${res.reussi ? 'succès, l\'exposition est annulée' : 'échec'} (DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}, IPG p. 130).`, 'test');
}

// ---------------------------------------------------------------------------
// Boucliers & champs de force (p. 142) — I27
// ---------------------------------------------------------------------------

/** Active/désactive un champ de force (p. 142). */
export function basculerChampForce(state, { id, actif }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!p.champForce) return noter(state, `${p.nom} n'a pas de champ de force (p. 142).`, 'erreur');
  if (p.champForce.horsService) return noter(state, `Le champ de force ${de(p.nom)} est hors service (Surcharge, p. 142) : réparation requise.`, 'erreur');
  if (typeof actif !== 'boolean') throw new RangeError('basculerChampForce exige actif: true|false (p. 142).');
  const r = maj(state, id, { champForce: { ...p.champForce, actif } });
  return noter(r, `Champ de force ${de(p.nom)} ${actif ? 'activé' : 'désactivé'} (p. 142).`, 'action');
}

/**
 * Pare une Zone avec un bouclier (p. 142, 207) : jusqu'au prochain tour du porteur, les attaques à
 * distance venant de `zoneSourceId` subissent +rating d'armure. Une seule fois par round (p. 142).
 */
export function parerBouclierZone(state, { id, zoneSourceId }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!p.bouclier || !(p.bouclier.rating > 0)) return noter(state, `${p.nom} n'a pas de bouclier à utiliser (p. 142).`, 'erreur');
  if (!state.zones.some(z => z.id === zoneSourceId)) return noter(state, `Zone inconnue : ${zoneSourceId}.`, 'erreur');
  // p. 142 : « Once per round » — on ne peut parer qu'une seule Zone par round
  if (p.bouclierZoneBloqueeRound === state.round && p.bouclierZoneBloquee !== null) {
    return noter(state, `${p.nom} a déjà paré une Zone ce round (p. 142).`, 'erreur');
  }
  const r = maj(state, id, { bouclierZoneBloquee: zoneSourceId, bouclierZoneBloqueeRound: state.round });
  return noter(r, `${p.nom} pare la zone ${state.zones.find(z => z.id === zoneSourceId)?.nom ?? zoneSourceId} avec son bouclier (+${p.bouclier.rating} armure contre les tirs de cette zone, jusqu'au prochain tour, p. 142, 207).`, 'action');
}

// ---------------------------------------------------------------------------
// Montures (p. 203) — délégation à vehicules.js (I27)
// ---------------------------------------------------------------------------

/** Monte sur une créature (p. 203) : la monture doit être au moins une taille au-dessus (sauf monture liée, IGG p. 173). */
export function monterSurCreature(state, { id, montureId, sanglage = false } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  const monture = participant(state, montureId);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!monture) return noter(state, `Monture introuvable : ${montureId}.`, 'erreur');
  if (!enJeu(p) || !enJeu(monture)) return noter(state, 'Cavalier et monture doivent être en jeu (p. 203).', 'erreur');
  const ok = peutMonter(p, monture);
  if (!ok.ok) return noter(state, `Impossible de monter ${monture.nom} : ${ok.erreur} (p. 203).`, 'erreur');
  let r = state;
  // p. 203 : on ne monte qu'une créature à la fois -> l'ancienne monture est libérée
  const ancienne = p.montureId && p.montureId !== montureId ? participant(state, p.montureId) : null;
  if (ancienne?.monteePar === id) r = maj(r, ancienne.id, { monteePar: null });
  r = maj(r, id, { montureId, sanglage: sanglage === true, zoneId: monture.zoneId });
  r = maj(r, montureId, { monteePar: id });
  return noter(r, `${p.nom} monte sur ${monture.nom}${sanglage ? ' (sanglé, arnachage)' : ''} (p. 203).`, 'action');
}

/** Descend de sa monture (p. 203) : le cavalier retrouve sa propre vitesse et peut se déplacer séparément. */
export function descendreDeMonture(state, { id } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!p.montureId) return noter(state, `${p.nom} n'est pas sur une monture (p. 203).`, 'erreur');
  const monture = participant(state, p.montureId);
  let r = maj(state, id, { montureId: null, sanglage: false });
  if (monture?.monteePar === id) r = maj(r, monture.id, { monteePar: null });
  return noter(r, `${p.nom} descend ${de(monture?.nom ?? p.montureId)} (p. 203).`, 'action');
}

// ---------------------------------------------------------------------------
// Véhicules (Core p. 225-227, PL p. 103) — délégation à vehicules.js (I27)
// ---------------------------------------------------------------------------

// repli v1 : une rencontre au format v1 n'a pas de champ `vehicules` (lu comme liste vide)
const vehiculeDe = (state, vehiculeId) => (state.vehicules ?? []).find(v => v.id === vehiculeId) ?? null;
// Un changement de Zone marque le véhicule comme ayant bougé pendant ce tour (`deplace`, Core p. 225).
const remplacerVehicule = (state, vehicule) => ({ ...state, vehicules: (state.vehicules ?? []).map(v => (v.id !== vehicule.id ? v
  : (v.zoneId ?? null) !== (vehicule.zoneId ?? null) ? { ...vehicule, deplace: 'cours' } : vehicule)) });
/** Participants embarqués sur un véhicule (poste conducteur/équipage/passager). */
const occupantsDe = (state, vehiculeId) => state.participants.filter(p => p.vehiculeId === vehiculeId && enJeu(p));
/** En état de tenir un poste : actif, et sans l'état Inconscient posé à la main (Core p. 357). */
const auxCommandes = p => peutAgir(p) && !(p.etats ?? []).some(e => e.id === 'inconscient');
/**
 * Le conducteur d'un véhicule : l'occupant au poste « conducteur » encore capable d'agir (Core p. 226).
 * Aucun repli sur un autre occupant : conducteur hors de combat ou inconscient, un passager doit
 * d'abord « Prendre le volant » (MRG p. 71). Plusieurs postes « conducteur » (rencontre ancienne) :
 * le premier capable d'agir conduit.
 */
const conducteurDe = (state, vehiculeId) =>
  occupantsDe(state, vehiculeId).find(p => p.posteVehicule === 'conducteur' && auxCommandes(p)) ?? null;

/** Effectif aux commandes : occupants aux postes conducteur et équipage en état d'agir (« Crew always includes the Driver », Core p. 226). */
const effectifEquipage = (state, vehiculeId) =>
  occupantsDe(state, vehiculeId).filter(p => ['conducteur', 'equipage'].includes(p.posteVehicule) && auxCommandes(p)).length;

/** Le véhicule a-t-il bougé à son dernier tour ? `cours` : depuis le début du tour du conducteur ; `dernier` : au précédent, encore le dernier tant que le tour en cours n'est pas fini. */
const aBougeAuDernierTour = (state, v) => v.deplace === 'cours'
  || (v.deplace === 'dernier' && acteurCourant(state)?.id === (conducteurDe(state, v.id)?.id ?? null));

const noteEquipage = v => `« ${v.nom} » n'a plus l'équipage minimum (${v.equipageMin}) et a bougé à son dernier tour : hors de contrôle (Core p. 225).`;

/**
 * Core p. 225 : « If insufficient crew remain in a vehicle and it moved during its last turn, it goes Out of
 * Control » — appliqué dès que l'effectif passe sous le minimum (choix de David, 23/12/2026).
 */
function perteEquipage(avant, apres, vehiculeId) {
  const v = vehiculeId ? vehiculeDe(apres, vehiculeId) : null;
  if (!v || v.horsDeControle || v.detruit || !(v.equipageMin > 0) || !aBougeAuDernierTour(avant, v)) return apres;
  if (effectifEquipage(avant, vehiculeId) < v.equipageMin || effectifEquipage(apres, vehiculeId) >= v.equipageMin) return apres;
  return noter(remplacerVehicule(apres, { ...v, horsDeControle: true }), noteEquipage(v), 'alerte');
}

/** Changement de poste en une seule action : la perte d'équipage passagère du milieu de l'action ne compte pas. */
function sansPertePassagere(avant, apres, vehiculeId) {
  const v = vehiculeDe(apres, vehiculeId);
  if (!v?.horsDeControle || vehiculeDe(avant, vehiculeId)?.horsDeControle || effectifEquipage(apres, vehiculeId) < v.equipageMin) return apres;
  const note = noteEquipage(v);
  return { ...remplacerVehicule(apres, { ...v, horsDeControle: false }), journal: apres.journal.filter((l, i) => i < avant.journal.length || l.texte !== note) };
}

/** Reprise en main décidée par le MJ : un véhicule hors de contrôle le reste jusque-là (Core p. 226 ; choix de David, 23/12/2026). */
export function reprendreControleVehicule(state, { vehiculeId } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = vehiculeDe(state, vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${vehiculeId}.`, 'erreur');
  if (!v.horsDeControle) return noter(state, `« ${v.nom} » n'est pas hors de contrôle.`, 'erreur');
  return noter(remplacerVehicule(state, { ...v, horsDeControle: false }), `« ${v.nom} » est repris en main (Core p. 226).`, 'vehicule');
}

/** Libellé français du résultat d'un critique de véhicule (table p. 227), jamais l'identifiant brut. */
const libelleCritiqueVehicule = entree => entree?.libelle ?? entree?.effet ?? '';

/**
 * Retire un participant du véhicule où il se trouve : listes d'équipage et de passagers, poste effacé
 * (descente, éjection p. 226, saut ou poussée MRG p. 70). Sa zone ne change pas.
 */
function quitterVehicule(state, id) {
  const p = participant(state, id);
  const v = p?.vehiculeId ? vehiculeDe(state, p.vehiculeId) : null;
  let r = state;
  if (v) r = remplacerVehicule(r, { ...v, equipageIds: (v.equipageIds ?? []).filter(x => x !== id), passagersIds: (v.passagersIds ?? []).filter(x => x !== id) });
  return p ? maj(r, id, { vehiculeId: null, posteVehicule: null }) : r;
}

/** Message d'un véhicule sans conducteur capable d'agir (Core p. 226, MRG p. 71). */
const sansConducteur = v => `« ${v.nom} » n'a pas de conducteur en état d'agir : un passager doit d'abord « Prendre le volant » (MRG p. 71).`;

/** Note au journal le test de contrôle exigé par la table des critiques (p. 226-227), s'il a eu lieu. */
function noterControleVehicule(r, res, pilote, v) {
  if (!res?.controle?.requis) return r;
  return noter(r, `${pilote?.nom ?? 'Le conducteur'} — Pilotage (contrôle ${res.controle.difficulte}) ${res.controle.test.jet} : ${res.controle.reussi ? 'succès' : `échec — « ${v.nom} » part hors de contrôle`} (p. 226-227).`, res.controle.reussi ? 'test' : 'alerte');
}

/** Ajoute un véhicule à la rencontre (p. 225-226), placé dans une zone. */
export function ajouterVehicule(state, vehicule) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  if (!vehicule || !vehicule.id) throw new RangeError('ajouterVehicule exige un véhicule avec un id (p. 225-226).');
  if (vehiculeDe(state, vehicule.id)) return noter(state, `Véhicule déjà présent : ${vehicule.id}.`, 'erreur');
  const zoneId = vehicule.zoneId ?? state.zones[0]?.id;
  if (!state.zones.some(z => z.id === zoneId)) return noter(state, `Zone inconnue : ${zoneId}.`, 'erreur');
  // PL p. 103, MRG p. 71 : la réparation rend un cran de vitesse « jusqu'à sa vitesse d'origine », notée ici
  const v = { ...normaliserVehicule(vehicule), id: vehicule.id, zoneId, vitesseMax: vehicule.vitesseMax ?? vehicule.vitesse ?? 'normale' };
  return noter({ ...state, vehicules: [...(state.vehicules ?? []), v] }, `Véhicule « ${v.nom} » ajouté (${v.type}, zone ${state.zones.find(z => z.id === zoneId)?.nom ?? zoneId}, p. 225-226).`, 'vehicule');
}

/** Embarque un participant sur un véhicule (p. 225-226) : poste 'conducteur' | 'equipage' | 'passager'. */
export function embarquerVehicule(state, { id, vehiculeId, poste = 'passager' }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!vehiculeDe(state, vehiculeId)) return noter(state, `Véhicule introuvable : ${vehiculeId}.`, 'erreur');
  if (!['conducteur', 'equipage', 'passager'].includes(poste)) throw new RangeError(`poste inconnu : ${poste} (attendu : conducteur, equipage, passager, p. 225).`);
  // Déjà à bord (ce véhicule ou un autre) : sa place précédente est libérée d'abord
  const depart = p.vehiculeId ? quitterVehicule(state, id) : state;
  const v = vehiculeDe(depart, vehiculeId);
  // Core p. 226 : un seul conducteur ; s'il est en état d'agir, le volant se prend par « Prendre le volant » (MRG p. 71)
  const enPlace = poste === 'conducteur' ? conducteurDe(depart, vehiculeId) : null;
  if (enPlace) return noter(state, `« ${v.nom} » a déjà un conducteur (${enPlace.nom}) : embarquer comme équipage ou passager, puis « Prendre le volant » (MRG p. 71).`, 'erreur');
  let vehicule = { ...v };
  if (poste === 'conducteur' || poste === 'equipage') {
    if (!vehicule.equipageIds.includes(id)) vehicule = { ...vehicule, equipageIds: [...vehicule.equipageIds, id] };
  } else if (vehicule.passagersIds.length < (vehicule.passagersMax || Infinity)) {
    vehicule = { ...vehicule, passagersIds: [...vehicule.passagersIds, id] };
  } else return noter(state, `Plus de place passager dans « ${v.nom} » (p. 225).`, 'erreur');
  let r = remplacerVehicule(depart, vehicule);
  r = sansPertePassagere(state, maj(r, id, { vehiculeId, posteVehicule: poste, zoneId: vehicule.zoneId }), vehiculeId);
  return noter(r, `${p.nom} embarque sur « ${v.nom} » (poste ${poste}, p. 225-226).`, 'vehicule');
}

/**
 * Descend d'un véhicule (p. 225-226), geste inverse de l'embarquement : l'occupant libère sa place et
 * reste dans la Zone du véhicule. Ni test ni coût : le livre n'en donne pas. Si c'était le conducteur,
 * un passager peut « Prendre le volant » (MRG p. 71).
 */
export function descendreVehicule(state, { id } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!p.vehiculeId) return noter(state, `${p.nom} n'est à bord d'aucun véhicule (p. 225-226).`, 'erreur');
  const v = vehiculeDe(state, p.vehiculeId);
  let r = noter(quitterVehicule(state, id), `${p.nom} descend de « ${v?.nom ?? p.vehiculeId} » (p. 225-226).`, 'vehicule');
  if (v && p.posteVehicule === 'conducteur' && !conducteurDe(r, v.id)) {
    r = noter(r, `« ${v.nom} » n'a plus de conducteur : un passager peut « Prendre le volant » (MRG p. 71).`, 'alerte');
  }
  return r;
}

/** Déplace un véhicule vers une autre zone (p. 225-226) ; les occupants suivent. */
export function deplacerVehicule(state, { vehiculeId, zoneId }) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = vehiculeDe(state, vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${vehiculeId}.`, 'erreur');
  if (!state.zones.some(z => z.id === zoneId)) return noter(state, `Zone inconnue : ${zoneId}.`, 'erreur');
  let r = remplacerVehicule(state, { ...v, zoneId });
  for (const p of occupantsDe(state, vehiculeId)) r = maj(r, p.id, { zoneId });
  r = noter(r, `« ${v.nom} » se déplace vers ${state.zones.find(z => z.id === zoneId).nom} (p. 225-226).`, 'vehicule');
  return v.zoneId === zoneId ? r : entrerDansZone(r, occupantsDe(state, vehiculeId).map(p => p.id)); // IPG p. 78, 89-90
}

/**
 * Attaque contre un véhicule (p. 226-227). params : `{ vehiculeId, degats, dr?, apAttaque?, face? = 'avant',
 * armeId?, attaquantId?, conducteurTouche?, armeCible?, type? }`.
 * - `degats` = dégâts de l'attaque (arme + DR du test, p. 211) ; `dr` = DR du test de tir (facultatif).
 * - `apAttaque` = aperçu du test de tir `{ jet, seuilEffectif, dr, reussi }`, requis si le conducteur
 *   a une manœuvre évasive active : le malus de DR s'applique au test (p. 226-227), délégué au moteur.
 * - Manœuvre évasive (p. 226-227) : malus de DR appliqué au test des attaques À DISTANCE contre le
 *   véhicule (`type: 'distance'` ou arme de tir) — une touche peut devenir un échec ; rien en mêlée.
 * - Les effets du critique sur les occupants et la colonne Contrôle (p. 226-227) sont appliqués ici.
 */
export function attaquerVehicule(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = vehiculeDe(state, params?.vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${params?.vehiculeId}.`, 'erreur');
  const pilote = conducteurDe(state, v.id);
  const occupants = occupantsDe(state, v.id);
  const arme = params?.armeId ? armeDe(state, params.armeId) : null;
  // p. 226-227 : la manœuvre évasive du conducteur est un malus de DR au TEST des tirs contre le
  // véhicule (pas en mêlée), appliqué par le moteur (p. 188 : 01-05 toujours réussi, 96-00 raté)
  const estTir = params?.type === 'distance' || (arme?.type === 'tir');
  const evasion = estTir ? Math.max(0, Number(pilote?.evasionVehiculeDR ?? 0) || 0) : 0;
  let degatsEntrants = Number(params?.degats) || 0;
  let tirEvisé = false;
  let resEvasif = null;
  let apAttaque = params?.apAttaque ?? null;
  if (evasion > 0 && !apAttaque) {
    // Panneau véhicule : le MJ saisit le seuil du test de tir, le jet se saisit dans une case de dé.
    const seuilTir = Number(params?.seuilTir);
    if (params?.seuilTir === undefined || params?.seuilTir === null || String(params.seuilTir).trim() === '' || !Number.isFinite(seuilTir)) {
      return noter(state, `Manœuvre évasive de « ${v.nom} » : -${evasion} DR aux tirs. Saisir le seuil du test de tir de l'attaquant (p. 226-227).`, 'erreur');
    }
    apAttaque = prevoirTest({ seuil: seuilTir, jet: d100(des, { motif: 'tir-evasif' }), difficulte: 'intermediaire', kind: 'tir' });
  }
  if (evasion > 0) {
    resEvasif = resoudreTirEvasif({ apAttaque, malusDR: evasion });
    if (!resEvasif.reussi) { tirEvisé = true; degatsEntrants = 0; } // p. 226-227 : touche devenue échec
    else degatsEntrants = Math.max(0, degatsEntrants - (Number(apAttaque.dr) || 0) + resEvasif.drFinal);
  }
  // p. 227 : ce résultat vient d'une attaque -> la victime d'« Équipage touché » prend le coup de l'attaque, pas 1d10
  const res = moteurAttaquerVehicule({
    vehicule: v, degatsEntrants, face: params?.face ?? 'avant', arme,
    pilote, conducteurTouche: params?.conducteurTouche === true, armeCible: params?.armeCible ?? null,
    occupants, parAttaque: true
  }, des);
  let r = remplacerVehicule(state, res.vehicule);
  r = noter(r, `Attaque contre « ${v.nom} » (face ${res.face}) : ${res.degatsEntrants} dégâts, armure ${res.armureEffective} -> ${res.touche ? `touche, critique 1d10=${res.jetCritique} + excédent ${res.excedent} = ${res.total} : ${libelleCritiqueVehicule(res.entree)}` : 'aucun dégât'} (p. 226-227).`, res.touche ? 'degats' : 'info');
  if (evasion > 0) {
    r = noter(r, `Manœuvre évasive (p. 226-227) : -${evasion} DR au test de tir (jet ${apAttaque.jet}) contre « ${v.nom} »${tirEvisé ? ' — le tir échoue' : ` — DR final ${resEvasif.drFinal >= 0 ? '+' : ''}${resEvasif.drFinal}, ${degatsEntrants} dégâts entrants`}.`, tirEvisé ? 'alerte' : 'test');
  }
  // colonne Contrôle (p. 226-227) : test de Pilotage du conducteur exigé par la table, lancé par le moteur
  r = noterControleVehicule(r, res, pilote, v);
  // Effets du critique sur les occupants (p. 227) : coup de l'attaque = dégâts entrants (après manœuvre évasive)
  return appliquerEffetsOccupantsVehicule(r, res, { arme, occupants, des, degatsAttaque: res.degatsEntrants });
}

/**
 * Effets d'un critique véhicule sur les occupants (p. 227), appliqués via le moteur de dégâts :
 * - « Équipage touché » (10-11) : la victime subit un coup à une localisation aléatoire — le coup de
 *   l'arme qui a causé le résultat si l'attaque vient d'une arme, 1d10 sinon — en ajoutant l'armure
 *   du véhicule à la sienne, sauf véhicule Open (p. 226) ;
 * - 8-9 aéronef : chaque occupant subit 1d10 à une localisation aléatoire, sans ajouter l'armure du
 *   véhicule, sauf l'équipage d'un véhicule Open (Passengers) (test d'Endurance déjà lancé, MRG p. 72, 84) ;
 * - « détruit » (16+) : 1d10+10 à une localisation aléatoire pour chaque occupant, plus Enflammé.
 */
function appliquerEffetsOccupantsVehicule(s, res, { arme = null, occupants, des, degatsAttaque = null }) {
  const d = res.detail ?? {};
  const v = res.vehicule;
  const armureVehicule = (res.face === 'cote' ? v.armureCote : v.armureAvant) ?? 0;
  const degatsOccupant = (r, occId, degats, armureVehiculeAjoutee, traitsArme = []) => {
    if (!(degats > 0)) return r;
    // p. 211 : localisation au 1d10 (pas de test d'attaque : coup au hasard)
    const loc = localisationDuJet(lancerDes(des, '1d10', { occupant: occId, motif: 'localisation-occupant' }));
    const occ = participant(r, occId);
    const armureBase = (armureDe(occ, loc) ?? 0) + (armureVehiculeAjoutee ? armureVehicule : 0);
    const { armureEffective } = calculerArmureEffective({ armureBase, traitsArme, ignoreCouvert: true });
    const deg = resoudreDegats({ degatsBase: degats, dr: 0, armureEffective });
    return appliquerDegatsCible(r, occId, { degats: deg, degatsBase: null, dr: 0, armureEffective, coupCritique: false, localisation: loc, arme: null, des }).state;
  };
  let r = s;
  if (d.chaqueOccupant && Array.isArray(d.occupants)) {
    // MRG p. 72 (aéronef 8-9) : 1d10 à une localisation aléatoire, sans les traits de l'arme ; l'armure du véhicule
    // seulement pour l'équipage d'un véhicule Open (Passengers) (MRG p. 84, PL p. 111)
    for (const o of d.occupants) {
      if (o.degats > 0) r = degatsOccupant(r, o.id, o.degats, o.armureVehiculeAjoutee === true, []);
    }
  } else if (d.victime) {
    // p. 227 : si le résultat vient d'une attaque, la victime subit le coup de l'attaque (`degatsAttaque`,
    // traits de l'arme compris) ; sinon le moteur a lancé 1d10 (`degatsEquipage`)
    const degatsVictime = d.degatsEquipage ?? (Number(degatsAttaque) || 0);
    if (degatsVictime > 0) r = degatsOccupant(r, d.victime, degatsVictime, !d.ignoreArmureVehicule, arme ? (arme.traits ?? []) : []);
    if (d.etat) r = appliquerEtatInterne(r, d.victime, d.etat, d.niveau ?? 'mineur', des);
  }
  if (d.degatsOccupants > 0) {
    // p. 227 : « détruit » — 1d10+10 à une localisation aléatoire pour chaque occupant, + Enflammé,
    // sans l'armure du véhicule ni les traits de l'arme
    for (const o of occupants) r = degatsOccupant(r, o.id, d.degatsOccupants, false, []);
    for (const o of occupants) r = appliquerEtatInterne(r, o.id, d.etat ?? 'enflamme', 'mineur', des);
  }
  return r;
}

/** Manœuvre évasive (p. 226-227) : le DR obtenu est soustrait aux tirs contre le véhicule jusqu'au prochain tour du conducteur. */
export function manoeuvreEvasiveVehicule(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = vehiculeDe(state, params?.vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${params?.vehiculeId}.`, 'erreur');
  const pilote = conducteurDe(state, v.id);
  if (!pilote) return noter(state, sansConducteur(v), 'erreur');
  const res = manoeuvreEvasive({ vehicule: v, pilote }, des);
  let r = maj(state, pilote.id, { evasionVehiculeDR: res.bonusDR });
  r = noter(r, `${pilote.nom} — manœuvre évasive (Pilotage ${res.test.jet} : ${res.reussi ? 'succès' : 'échec'}, DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}) ; -${res.bonusDR} aux tirs contre « ${v.nom} » jusqu'à son prochain tour (p. 226-227).`, 'test');
  return r;
}

/**
 * Spread d'une attaque (p. 125, 227, 69) : véhicule, ou arme d'un participant (Spread natif, Flamer p. 124,
 * Tir rapide en dispersion). Le MJ désigne les créatures en portée Immédiate de la cible via
 * `params.victimesSpreadIds` ; les tests d'Esquive et la moitié des dégâts sont résolus par le moteur
 * (`resoudreSpread`). `plein` : l'arme a déjà Spread et le gagne par le Tir rapide -> dégâts pleins (p. 125).
 */
function appliquerSpreadVehicule(r, degatsTotal, cible, params, pilote, des, { plein = false, arme = null } = {}) {
  const victimesIds = (Array.isArray(params?.victimesSpreadIds) ? params.victimesSpreadIds : []).filter(id => id !== cible.id && id !== pilote?.id);
  if (victimesIds.length === 0) {
    const part = plein ? `les dégâts pleins (${degatsTotal}) : l'arme a déjà Dispersion et la gagne par le Tir rapide` : `la moitié des dégâts (${Math.ceil((Number(degatsTotal) || 0) / 2)})`;
    return noter(r, `Dispersion : les créatures en portée Immédiate ${de(cible.nom)}, autres que l'attaquant, font un test Intermédiaire (+0) de Réflexes (Esquive) ou subissent ${part} — désignez les victimes (p. 125).`, 'info');
  }
  const victimes = victimesIds.map(id => participant(r, id)).filter(q => q && enJeu(q));
  const sp = resoudreSpread({ degats: degatsTotal, victimes, attaquantId: pilote?.id ?? null, plein }, des);
  for (const v of sp.victimes) {
    const q = participant(r, v.id);
    if (!q) continue;
    if (v.reussi) {
      r = noter(r, `${q.nom} — Réflexes (Esquive) ${v.test.jet} : succès, esquive le souffle (p. 125).`, 'test');
    } else {
      const locQ = localisationDuJet(lancerDes(des, '1d10', { id: q.id, motif: 'localisation-spread' }));
      // Défenses propres à chaque victime : dé d'armure du démon mineur et forme éphémère (Core p. 351-354), Pénétrant (p. 125),
      // puis champ de force (p. 142). Les dégâts, eux, sont ceux de l'attaque : seule l'armure de l'impact sert ici.
      const armeQ = arme ?? { traits: [] }, modsQ = modsInquisition(pilote, q, armeQ, params);
      const demonQ = armureDemoniaque(q, modsQ, armeQ, locQ, des), armureQ = armureApresDemon(armureDe(q, locQ), demonQ);
      if (demonQ) r = noterArmureDemoniaque(r, demonQ);
      const aeQ = impactInquisition({ arme: armeQ, victime: q, mods: modsQ, armureLoc: armureQ, armureBase: armureQ, degatsBase: v.degats }).armureEffective;
      const degQ = resoudreDegats({ degatsBase: v.degats, dr: 0, armureEffective: aeQ });
      r = appliquerDegatsCible(r, q.id, { degats: degQ, degatsBase: v.degats, dr: 0, armureEffective: aeQ, coupCritique: false, localisation: locQ, arme: null, des }).state;
      r = noter(r, `${q.nom} — Réflexes (Esquive) ${v.test.jet} : échec, subit ${plein ? 'les dégâts pleins' : 'la moitié des dégâts'} (${v.degats}, p. 125).`, 'degats');
    }
  }
  return r;
}

/**
 * Éperonnage (p. 227) : le véhicule bélier attaque une cible à pied (`cibleId`) ou un autre
 * véhicule (`cibleVehiculeId`). params : `{ vehiculeId, cibleId?, cibleVehiculeId?, faceCible?,
 * defenseMode?, victimesSpreadIds? }`. Les dégâts sont appliqués à la cible (et au bélier si véhicule
 * contre véhicule). Spread (p. 125) : `victimesSpreadIds` = créatures en portée Immédiate de la cible
 * désignées par le MJ.
 */
export function eperonnerVehicule(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = vehiculeDe(state, params?.vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${params?.vehiculeId}.`, 'erreur');
  const pilote = conducteurDe(state, v.id);
  if (!pilote) return noter(state, sansConducteur(v), 'erreur');
  const cible = params?.cibleId ? participant(state, params.cibleId) : null;
  const cibleVeh = params?.cibleVehiculeId ? vehiculeDe(state, params.cibleVehiculeId) : null;
  if (!cible && !cibleVeh) return noter(state, 'Cible introuvable pour l\'éperonnage (p. 227).', 'erreur');
  if (cible && !enJeu(cible)) return noter(state, `${cible.nom} est hors de combat.`, 'erreur');
  const piloteCible = cibleVeh ? conducteurDe(state, cibleVeh.id) : null;
  const res = eperonner({
    vehicule: v, pilote, cible: cible ?? cibleVeh,
    defenseMode: params?.defenseMode ?? 'esquive',
    faceCible: params?.faceCible ?? 'avant',
    piloteCible
  }, des);
  let r = remplacerVehicule(state, res.vehicule);
  const att = res.testAttaque, def = res.testDefense;
  r = noter(r, `Éperonnage de « ${v.nom} » (Pilotage ${att.jet} DR ${att.dr >= 0 ? '+' : ''}${att.dr} vs ${def.jet} DR ${def.dr >= 0 ? '+' : ''}${def.dr}) : ${res.reussi ? 'touche' : 'manqué'} (p. 227).`, 'test');
  if (!res.reussi) return r;
  if (res.cibleEstVehicule && cibleVeh) {
    // p. 227 : les dégâts bruts du bélier frappent la face visée -> application via le moteur d'attaque
    // Le choc est une attaque de mêlée (p. 227) : « Équipage touché » inflige ce coup, pas 1d10 ; les
    // effets sur les occupants et le test de contrôle s'appliquent aux deux véhicules, comme pour un tir.
    const occCible = occupantsDe(state, cibleVeh.id);
    const resC = moteurAttaquerVehicule({
      vehicule: cibleVeh, degatsEntrants: res.degats.total, face: res.faceCible,
      pilote: piloteCible, occupants: occCible, parAttaque: true
    }, des);
    r = remplacerVehicule(r, resC.vehicule);
    r = noter(r, `« ${cibleVeh.nom} » subit ${res.degats.total} dégâts bruts (face ${res.faceCible}, armure ${resC.armureEffective}) : ${resC.touche ? `critique 1d10=${resC.jetCritique} + excédent ${resC.excedent} = ${resC.total} : ${libelleCritiqueVehicule(resC.entree)}` : 'aucun dégât'} (p. 227).`, resC.touche ? 'degats' : 'info');
    r = noterControleVehicule(r, resC, piloteCible, cibleVeh);
    r = appliquerEffetsOccupantsVehicule(r, resC, { occupants: occCible, des, degatsAttaque: res.degats.total });
    if (res.degatsAttaquant !== null && res.degatsAttaquant >= 0) {
      const occBelier = occupantsDe(state, v.id);
      // Le bélier part de son état après le test (champs d'état gardés), contre son armure frontale (p. 227)
      const resA = moteurAttaquerVehicule({ vehicule: vehiculeDe(r, v.id), degatsEntrants: res.degats.total, face: 'avant', pilote, occupants: occBelier, parAttaque: true }, des);
      r = remplacerVehicule(r, resA.vehicule);
      r = noter(r, `Le bélier « ${v.nom} » subit ${res.degats.total} dégâts bruts (armure frontale ${resA.armureEffective}) : ${resA.touche ? `critique 1d10=${resA.jetCritique} + excédent ${resA.excedent} = ${resA.total} : ${libelleCritiqueVehicule(resA.entree)}` : 'aucun dégât'} (p. 227).`, 'degats');
      r = noterControleVehicule(r, resA, pilote, v);
      r = appliquerEffetsOccupantsVehicule(r, resA, { occupants: occBelier, des, degatsAttaque: res.degats.total });
    }
  } else if (cible) {
    // p. 227 + 211 : attaque de mêlée, dégâts de base + DR du test opposé, localisation = unités du jet
    const loc = localisationDuJet(att.jet); // p. 211 : unités du jet de l'attaque
    const armureEffective = calculerArmureEffective({ armureBase: armureDe(cible, loc), couvert: 0, traitsArme: [], ignoreCouvert: true }).armureEffective;
    // p. 227 : le total du moteur inclut déjà le DR du test opposé (base + DR) -> on ne le réajoute pas
    const degats = resoudreDegats({ degatsBase: res.degats.total, dr: 0, armureEffective });
    r = appliquerDegatsCible(r, cible.id, {
      degats, degatsBase: res.degats.total, dr: 0, armureEffective,
      coupCritique: false, localisation: loc, arme: null, des
    }).state;
    r = noter(r, `« ${v.nom} » éperonne ${cible.nom} : ${res.degats.total} dégâts (base + DR ${res.degats.dr}, ${loc}, p. 227).`, 'degats');
    // p. 227 + 125 : Spread si le bélier est de taille grande ou plus — le MJ désigne les créatures
    // en portée Immédiate de la cible (params.victimesSpreadIds, comme le tir rapide, p. 125)
    if (res.degats.spread) r = appliquerSpreadVehicule(r, res.degats.total, cible, params, pilote, des);
  }
  return r;
}

/**
 * Réparation risquée en combat d'un véhicule (PL p. 103) : test de Tech (Ingénierie) Très ardu
 * par un personnage à bord (hors conducteur). params : `{ vehiculeId, technicienId, choix? }`
 * (`choix` : jusqu'à 2 bénéfices parmi 'bossele', 'arme', 'armure-avant', 'armure-cote', 'vitesse').
 * Sur un échec, le réparateur subit 1 blessure ignorant l'armure.
 */
export function reparerVehicule(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = vehiculeDe(state, params?.vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${params?.vehiculeId}.`, 'erreur');
  const tech = participant(state, params?.technicienId);
  if (!params?.technicienId) return noter(state, `Aucun technicien à bord de « ${v.nom} » : choisir le technicien (PL p. 103).`, 'erreur');
  if (!tech || !enJeu(tech)) return noter(state, `Technicien introuvable ou hors de combat : ${params?.technicienId}.`, 'erreur');
  if (tech.vehiculeId !== v.id) return noter(state, `${tech.nom} doit être à bord de « ${v.nom} » pour le réparer (PL p. 103).`, 'erreur');
  if (tech.posteVehicule === 'conducteur') return noter(state, 'Le conducteur ne peut pas réparer en conduisant (PL p. 103).', 'erreur');
  // PL p. 103 : le moteur plafonne la vitesse à `v.vitesseMax`, vitesse d'origine notée par ajouterVehicule
  const res = reparerVehiculeEnCombat({ vehicule: v, technicien: tech, choix: params?.choix ?? [] }, des);
  let r = remplacerVehicule(state, res.vehicule);
  r = noter(r, `${tech.nom} — Tech (Ingénierie) ${res.test.jet} : ${res.reussi ? 'succès' : 'échec'} (DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}) ; réparations : ${res.reparationsAppliquees.join(', ') || 'aucune'} (PL p. 103).`, 'test');
  if (res.blessureReparateur > 0) r = appliquerDegatsIgnorantArmure(r, tech.id, res.blessureReparateur, des); // PL p. 103 : échec, 1 blessure ignorant l'armure
  return r;
}

// ---------------------------------------------------------------------------
// Actions de véhicule MRG (p. 69-71) et traits/quirks (MRG p. 120) — délégation à vehicules.js (R4)
// ---------------------------------------------------------------------------

/** Actions de véhicule reconnues (MRG p. 69-71) : liste en lecture seule déléguée au moteur. */
export function actionsVehiculeConnues() {
  return ACTIONS_VEHICULE_MRG;
}

/** Traits de véhicule connus (MRG) et quirks/deficiencies (MRG p. 120) : données déléguées au moteur. */
export function donneesVehiculeR4() {
  return { traits: tousLesTraitsVehicule(), quirks: QUIRKS_DEFICIENCIES_VEHICULE };
}

/** Jet sur la table Quirk/Deficiency d'un véhicule (MRG p. 120, d10) — délégué au moteur. */
export function quirkDeficienceVehicule(categorie, type, jet) {
  return consulterQuirkDeficiency(categorie, type, jet);
}

/** Effets des traits d'un véhicule de la rencontre (MRG) calculés par le moteur (aucune formule ici). */
export function effetsTraitsVehicule(state, vehiculeId, { cibleId = null, vitesseActuelle = null, cargaison = null, armeId = null } = {}) {
  const v = vehiculeDe(state, vehiculeId);
  if (!v) return null;
  const cible = cibleId ? (vehiculeDe(state, cibleId) ?? participant(state, cibleId)) : null;
  const arme = armeId ? armeDe(state, armeId) : null;
  return {
    highGround: avantagesHighGround(v, cible),
    terrainsDifficilesIgnores: terrainsDifficilesIgnores(v),
    sluggish: progressionSluggish(v, vitesseActuelle ?? v.vitesse),
    peutTransporterCargaison: peutTransporterCargaison(v, cargaison),
    encArmeMonteeMax: encArmeMonteeMax(v),
    peutMonterArmeMontee: peutMonterArmeMontee(v, arme),
    equipementAuspexSuite: equipementAuspexSuite(v)
  };
}

/** Roule un coup critique de véhicule (MRG p. 72-73 / Core p. 227) et applique le résultat au véhicule. */
export function critiqueVehicule(state, { vehiculeId, bonus = 0, face = 'avant', armeId = null, conducteurTouche = false, armeCible = null }, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = vehiculeDe(state, vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${vehiculeId}.`, 'erreur');
  const pilote = conducteurDe(state, v.id);
  const res = roulerCritiqueVehicule({
    vehicule: v, bonus, face, arme: armeId ? armeDe(state, armeId) : null,
    pilote, conducteurTouche, armeCible, occupants: occupantsDe(state, v.id)
  }, des);
  let r = remplacerVehicule(state, res.vehicule);
  r = noter(r, `Critique de « ${v.nom} » (1d10=${res.jetCritique} + ${bonus} = ${res.total}) : ${libelleCritiqueVehicule(res.entree)} (p. ${res.page}).`, 'degats');
  r = noterControleVehicule(r, res, pilote, v);
  return appliquerEffetsOccupantsVehicule(r, res, { arme: armeId ? armeDe(state, armeId) : null, occupants: occupantsDe(state, v.id), des });
}

/**
 * Action de véhicule MRG (p. 69-71) : `action` = id de `ACTIONS_VEHICULE_MRG`, `vehiculeId` = véhicule
 * acteur. params propres à l'action (voir vehicules.js) : `cibleVehiculeId`, `cibleId`, `personnageId`,
 * `attaquantId`, `tireurId`, `armeId`, `auSol`, `portee`, `difficulte`, `conducteur`, `occupantCible`,
 * `nouveauConducteurId`, `opposeParId`, `role`, `faceCible`.
 */
export function actionVehicule(state, { vehiculeId, action, ...params }, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  if (!ACTIONS_VEHICULE_MRG.some(a => a.id === action)) throw new RangeError(`Action de véhicule inconnue : ${action} (MRG p. 69-71).`);
  const v = vehiculeDe(state, vehiculeId);
  if (!v) return noter(state, `Véhicule introuvable : ${vehiculeId}.`, 'erreur');
  const pilote = conducteurDe(state, v.id);
  const occupants = occupantsDe(state, v.id);
  const cibleVeh = params.cibleVehiculeId ? vehiculeDe(state, params.cibleVehiculeId) : null;
  const ciblePied = params.cibleId ? participant(state, params.cibleId) : null;
  // Actions faites par le conducteur (MRG p. 69-71) : sans conducteur en état d'agir, un passager doit
  // d'abord « Prendre le volant » (p. 71).
  if (!pilote && ['ecraser-vehicule', 'atterrissage-urgence', 'se-rapprocher', 'faufiler-vehicule'].includes(action)) {
    return noter(state, sansConducteur(v), 'erreur');
  }
  let r = state;
  switch (action) {
    case 'abattre-aeronef': {
      const attaquant = params.attaquantId ? participant(state, params.attaquantId) : null;
      if (!params.attaquantId) return noter(state, 'Choisir l\'attaquant (p. 69).', 'erreur');
      if (!attaquant) return noter(state, `Attaquant introuvable : ${params.attaquantId} (p. 69).`, 'erreur');
      if (!params.cibleVehiculeId) return noter(state, 'Choisir le véhicule cible (p. 69).', 'erreur');
      if (!cibleVeh) return noter(state, `Véhicule cible introuvable : ${params.cibleVehiculeId} (p. 69).`, 'erreur');
      const res = abattreAeronef({
        vehiculeCible: cibleVeh, attaquant, piloteCible: conducteurDe(state, cibleVeh.id),
        occupants: occupantsDe(state, cibleVeh.id), auSol: params.auSol === true,
        portee: params.portee ?? null, difficulte: params.difficulte ?? 'intermediaire'
      }, des);
      r = remplacerVehicule(state, res.vehiculeCible);
      r = noter(r, `« Abattre un aéronef » : Tir ${res.test.jet} -> ${res.reussi ? 'succès, la cible descend d\'une Zone' : 'échec'} (p. 69).`, 'test');
      if (res.critique) {
        r = noterControleVehicule(r, res.critique, conducteurDe(state, cibleVeh.id), cibleVeh);
        r = appliquerEffetsOccupantsVehicule(r, res.critique, { occupants: occupantsDe(state, cibleVeh.id), des });
      }
      return r;
    }
    case 'ecraser-vehicule': {
      const cible = cibleVeh ?? ciblePied;
      if (!cible) return noter(state, `Cible introuvable pour « Écraser » (p. 69-70).`, 'erreur');
      const res = ecraserVehicule({
        vehicule: v, pilote, cible,
        piloteCible: cibleVeh ? conducteurDe(state, cibleVeh.id) : null,
        faceCible: params.faceCible ?? 'avant', occupantsCible: cibleVeh ? occupantsDe(state, cibleVeh.id) : []
      }, des);
      r = remplacerVehicule(state, res.vehicule);
      r = noter(r, `« Écraser » de « ${v.nom} » : Pilotage ${res.testAttaque.jet} vs ${res.testDefense.jet} -> ${res.reussi ? 'touche' : 'manqué'} (p. 69-70).`, 'test');
      if (!res.reussi) return r;
      if (res.cibleEstVehicule && cibleVeh) {
        if (res.critique) {
          r = remplacerVehicule(r, res.critique.vehicule);
          r = noterControleVehicule(r, res.critique, conducteurDe(state, cibleVeh.id), cibleVeh);
          // p. 69 : « Écraser » est une attaque de mêlée -> « Équipage touché » inflige ce coup, pas 1d10 (p. 227)
          r = appliquerEffetsOccupantsVehicule(r, res.critique, { occupants: occupantsDe(state, cibleVeh.id), des, degatsAttaque: res.degats.total });
        }
        r = noter(r, `« ${cibleVeh.nom} » subit ${res.degatsCible} dégâts au-delà de son armure (+2 au crit par point, p. 69).`, 'degats');
      } else if (ciblePied) {
        // p. 69 : cible à pied touchée = blessure critique directe (1d10 seul + localisation)
        r = enregistrerCritique(r, ciblePied.id, res.blessureCritique.localisation, res.blessureCritique.jet, des);
        r = noter(r, `« ${v.nom} » écrase ${ciblePied.nom} : blessure critique directe (1d10=${res.blessureCritique.jet}, p. 69).`, 'critique');
        // p. 69 + 125 : Spread si le véhicule est de taille grande ou plus — victimes désignées par le MJ
        if (res.degats.spread) r = appliquerSpreadVehicule(r, res.degats.total, ciblePied, params, pilote, des);
      }
      return r;
    }
    case 'atterrissage-urgence': {
      const res = atterrissageUrgence({ vehicule: v, pilote, occupants, auSol: params.auSol === true, difficulte: params.difficulte ?? 'intermediaire' }, des);
      r = remplacerVehicule(state, res.descendUneZone ? { ...res.vehicule, descendUneZone: true } : res.vehicule);
      r = noter(r, `« Atterrissage d'urgence » de « ${v.nom} » : Pilotage ${res.test.jet} -> ${res.reussi ? 'succès, posé sans dégâts' : 'échec, descente d\'une Zone'} (p. 69).`, 'test');
      if (res.critique) {
        r = noterControleVehicule(r, res.critique, pilote, v);
        r = appliquerEffetsOccupantsVehicule(r, res.critique, { occupants, des });
      }
      if (res.degatsPassagers) {
        for (const occId of res.degatsPassagers.passagers ?? []) {
          if (enJeu(participant(r, occId))) r = appliquerDegatsCible(r, occId, { degats: res.degatsPassagers.valeur, degatsBase: null, dr: 0, armureEffective: null, coupCritique: false, localisation: null, arme: null, des }).state; // p. 69 : 1d5 par passager
        }
        r = noter(r, `Contact du sol : chaque passager subit ${res.degatsPassagers.valeur} dégâts (1d5, p. 69).`, 'degats');
      }
      return r;
    }
    case 'se-rapprocher': {
      if (!cibleVeh) return noter(state, `« Se rapprocher » vise un véhicule de la même Zone : ${params.cibleVehiculeId} (p. 70).`, 'erreur');
      const res = seRapprocher({ vehicule: v, pilote, cible: cibleVeh }, des);
      r = remplacerVehicule(state, res.vehicule);
      return noter(r, `« Se rapprocher » de « ${v.nom} » : Pilotage ${res.test.jet} -> ${res.reussi ? 'succès, portée immédiate' : 'échec'} (p. 70).`, 'test');
    }
    case 'sauter-sur-vehicule': {
      const perso = params.personnageId ? participant(state, params.personnageId) : null;
      if (!perso) return noter(state, `Personnage introuvable : ${params.personnageId} (p. 70).`, 'erreur');
      // p. 70 : le conducteur (posteVehicule du véhicule) saute à -20, un passager à -10
      const estConducteur = perso.vehiculeId === v.id && perso.posteVehicule === 'conducteur';
      const res = sauterSurVehicule({
        personnage: perso, vehicule: v, vehiculeCible: cibleVeh,
        conducteur: params.conducteur === true || estConducteur, occupantCible: params.occupantCible ? participant(state, params.occupantCible) : null
      }, des);
      r = remplacerVehicule(state, res.vehicule ?? v);
      if (res.vehicule?.horsDeControle) r = noter(r, `« ${v.nom} » part hors de contrôle (le conducteur a sauté, p. 70).`, 'alerte');
      r = noter(r, `« Sauter sur un véhicule » ${de(perso.nom)} : Athlétisme ${res.test.jet} -> ${res.reussi ? 'succès' : `chute, ${res.degatsChute} dégâts`} (p. 70).`, 'test');
      if (res.chute && res.degatsChute > 0) {
        // p. 70 : la chute inflige des Dégâts égaux aux DR manqués à une localisation aléatoire,
        // réduits par l'armure de cette localisation (rien ne dit de l'ignorer)
        const locChute = localisationDuJet(lancerDes(des, '1d10', { id: perso.id, motif: 'localisation-chute-saut' }));
        const degatsChuteNets = resoudreDegats({ degatsBase: res.degatsChute, dr: 0, armureEffective: armureDe(perso, locChute) });
        r = appliquerDegatsCible(r, perso.id, { degats: degatsChuteNets, coupCritique: false, localisation: locChute, arme: null, des }).state;
      }
      if (res.reussi && cibleVeh) {
        // p. 70 : le sauteur quitte son véhicule d'origine (sa place se libère)
        r = quitterVehicule(r, perso.id);
        const zoneCible = cibleVeh.zoneId ?? perso.zoneId;
        // p. 70 : cible pleine, poussée réussie -> l'occupant visé est poussé hors du véhicule ;
        // « If they push out the Driver, the character becomes the new Driver »
        const pousse = res.pousseDehors && params.occupantCible ? participant(r, params.occupantCible) : null;
        const pousseConduisait = pousse?.posteVehicule === 'conducteur';
        if (pousse && pousse.vehiculeId === cibleVeh.id) {
          r = quitterVehicule(r, pousse.id);
          r = noter(r, `${pousse.nom} est poussé hors de « ${cibleVeh.nom} » (p. 70).`, 'alerte');
        }
        let vc = vehiculeDe(r, cibleVeh.id);
        const poste = pousseConduisait ? 'conducteur' : 'passager';
        const place = poste === 'conducteur' || vc.passagersIds.length < (vc.passagersMax || Infinity);
        if (place) {
          vc = poste === 'conducteur' ? { ...vc, equipageIds: [...vc.equipageIds, perso.id] } : { ...vc, passagersIds: [...vc.passagersIds, perso.id] };
          r = remplacerVehicule(r, vc);
          r = sansPertePassagere(state, maj(r, perso.id, { vehiculeId: vc.id, posteVehicule: poste, zoneId: zoneCible }), vc.id);
          if (poste === 'conducteur') r = noter(r, `${perso.nom} devient le conducteur de « ${vc.nom} » (p. 70).`, 'vehicule');
        } else {
          // p. 70 : poussée ratée (ou aucun occupant désigné) -> accroché au flanc, sans place à bord
          r = maj(r, perso.id, { zoneId: zoneCible });
          r = noter(r, `${perso.nom} s'accroche au flanc de « ${vc.nom} » : un round de plus pour pousser le conducteur dehors, sinon il tombe (p. 70).`, 'alerte');
        }
      }
      return r;
    }
    case 'prendre-le-volant': {
      const nouveau = params.nouveauConducteurId ? participant(state, params.nouveauConducteurId) : null;
      if (!nouveau) return noter(state, `Nouveau conducteur introuvable : ${params.nouveauConducteurId} (p. 71).`, 'erreur');
      const opposePar = params.opposeParId ? participant(state, params.opposeParId) : null;
      const res = prendreLeVolant({ vehicule: v, nouveauConducteur: nouveau, opposePar }, des);
      r = remplacerVehicule(state, res.vehicule);
      if (res.reussi) {
        // MRG p. 71 : le gagnant prend le contrôle ; tout autre occupant au poste « conducteur » (y compris
        // hors de combat, ou rencontre ancienne à deux conducteurs) devient passager. Les listes suivent.
        const anciens = state.participants.filter(p => p.vehiculeId === v.id && p.posteVehicule === 'conducteur' && p.id !== nouveau.id);
        if (nouveau.vehiculeId && nouveau.vehiculeId !== v.id) r = quitterVehicule(r, nouveau.id); // venu d'un autre véhicule
        let vn = vehiculeDe(r, v.id);
        const sansAnciens = vn.equipageIds.filter(x => x !== nouveau.id && !anciens.some(a => a.id === x));
        vn = {
          ...vn,
          equipageIds: [...sansAnciens, nouveau.id],
          passagersIds: [...vn.passagersIds.filter(x => x !== nouveau.id && !anciens.some(a => a.id === x)), ...anciens.map(a => a.id)]
        };
        r = remplacerVehicule(r, vn);
        r = maj(r, nouveau.id, { vehiculeId: v.id, posteVehicule: 'conducteur', zoneId: vn.zoneId ?? nouveau.zoneId });
        for (const a of anciens) r = maj(r, a.id, { posteVehicule: 'passager' });
      }
      return noter(r, `« Prendre le volant » de « ${v.nom} » par ${nouveau.nom} : Pilotage ${res.testAttaque.jet} -> ${res.reussi ? 'succès' : 'échec'}${!res.reussi && !opposePar ? ', hors de contrôle' : ''} (p. 71).`, 'test');
    }
    case 'faufiler-vehicule': {
      const res = faufilerVehicule({ vehicule: v, pilote, difficulte: params.difficulte ?? 'difficile' }, des);
      r = remplacerVehicule(state, res.vehicule);
      return noter(r, `« Se faufiler » de « ${v.nom} » : Pilotage ${res.test.jet} -> ${res.reussi ? 'succès' : 'échec'} (p. 71).`, 'test');
    }
    case 'utiliser-arme-vehicule': {
      const tireur = params.tireurId ? participant(state, params.tireurId) : null;
      if (!tireur) return noter(state, `Tireur introuvable : ${params.tireurId} (p. 71).`, 'erreur');
      const res = utiliserArmeVehicule({
        vehicule: v, tireur, arme: params.armeId ?? params.arme, role: params.role ?? null,
        cible: cibleVeh ?? ciblePied, difficulte: params.difficulte ?? 'intermediaire', portee: params.portee ?? null
      }, des);
      return noter(state, `« Utiliser une arme de véhicule » de « ${v.nom} » par ${tireur.nom} : ${res.test.jet} -> ${res.reussi ? 'succès' : 'échec'} (p. 71).`, 'test');
    }
    default:
      throw new RangeError(`Action de véhicule non relayée : ${action}.`);
  }
}

// ---------------------------------------------------------------------------
// Relais I27b : abjuration, Daemonhost, invocation (Core p. 163, IGG p. 82, 172)
// ---------------------------------------------------------------------------

/**
 * Abjuration « Deny the Witch! » (Core p. 163) : un psyker tente d'entraver la manifestation d'un
 * pouvoir (à Courte portée ; portée du talent Faveur du condamnateur, p. 64). Le livre autorise
 * tout psyker à abjurer quand un AUTRE psyker à Courte portée tente un test de manifestation :
 * l'abjurateur n'a donc pas besoin d'être l'acteur courant (p. 163), seulement en jeu et capable
 * d'agir. params : `{ id, abhorTheWitch?, condemnorsBoon?, avantages?, desavantages?, optionId? }`.
 * Le DR brut sert à `manifesterPouvoir` (`abjurations`) ou `opposerAttaqueDaemonhost`.
 * Ouvre une attente d'inversion (p. 189) : choisirInversion.
 */
export function abjurerSorcier(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p) return noter(state, `Participant introuvable : ${params?.id}.`, 'erreur');
  if (!enJeu(p) || !peutAgir(p)) return noter(state, `${p.nom} ne peut pas abjurer (hors de combat ou incapable d'agir, p. 163).`, 'erreur');
  const { id, ...reste } = params ?? {};
  const trait = aCapacite(p, 'nier-sorcier'); // Core p. 332, 335, 353-354 : trait du profil, il prend la Réaction
  if (trait && p.reactionUtilisee) return noter(state, `${p.nom} a déjà utilisé sa Réaction : son trait la demande (p. 332).`, 'erreur');
  const res = moteurAbjurerSorcier(versActeur(p), des, { ...reste, trait });
  if (res.enAttenteInversion) {
    return enAttenteMoteur(state, 'abjurerSorcier', params, { test: res.test }, [{ cote: 'test', apercu: res.test }]);
  }
  // I30a (Core p. 163) : le DR obtenu est rangé dans `abjurationsEnCours` pour que le formulaire
  // de manifestation le relise et le passe à `manifesterPouvoir(..., { abjurations })` ; champ
  // facultatif absent = liste vide au point de lecture (aucune migration).
  const abjurationsEnCours = [...(state.abjurationsEnCours ?? []), { id, dr: res.dr, reussi: res.reussi === true, round: state.round }];
  const suite = trait ? maj({ ...state, abjurationsEnCours }, id, { reactionUtilisee: true }) : { ...state, abjurationsEnCours };
  return noter(suite,
    `${p.nom} abjure le sorcier : ${trait ? `test de FM ${DIFFICULTES[res.difficulte].libelle}, Réaction utilisée,` : 'Maîtrise psychique'} ${res.test.jet} -> ${res.test.reussi ? 'succès' : 'échec'} (DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr}, portée ${res.portee}, p. ${res.page}).`, 'test');
}

/**
 * Oppose une attaque de Daemonhost (Regard impie / Poigne du Warp, IGG p. 172) à des abjurations
 * « Deny the Witch! » (Core p. 163). params : `{ attaque, abjurations = [] }` — fonction pure du
 * moteur, aucun dé. `attaque` : `{ id: 'regard-impie'|'poigne-warp', seuil?, jet | dr, ... }`.
 */
export function opposerAttaqueDaemonhost(state, { attaque, abjurations = [] } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const res = moteurOpposerAttaqueDaemonhost({ attaque, abjurations });
  const issue = res.touche
    ? `touche (${res.degats} dégâts${res.etatSubi ? `, ${res.etatSubi.libelle}` : ''})`
    : (res.abjure ? 'abjurée' : 'ratée');
  return noter(state, `Attaque de Daemonhost « ${res.attaque.nom} » : DR ${res.attaque.dr} - ${res.reduction} = ${res.drNet} -> ${issue} (p. 172).`, res.touche ? 'test' : 'resultat');
}

/**
 * Invocation de démon (IGG p. 82) : les DR positifs du test s'ajoutent à la Corruption de l'hôte
 * jusqu'à 100+ (le démon se manifeste). params : `{ id, drAjoute?, competence? }`. Requiert
 * l'option de règles `possessionDemoniaque` (sinon aucun effet, aucun dé).
 */
export function resoudreInvocationDemon(state, params, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, params?.id);
  if (!p || !enJeu(p)) return noter(state, `Participant introuvable ou hors de combat : ${params?.id}.`, 'erreur');
  const { id, ...reste } = params ?? {};
  const res = moteurResoudreInvocationDemon({ acteur: versActeur(p), ...reste, options: state.options ?? null }, des);
  if (!res.actif) return noter(state, `Invocation ${de(p.nom)} : option « Possession démoniaque » désactivée, aucun effet (p. 82).`, 'info');
  let r = maj(state, id, { corruption: res.corruptionApres });
  r = noter(r, `${p.nom} invoque un démon : +${res.gain} Corruption = ${res.corruptionApres}${res.test ? ` (test ${res.test.jet} : ${res.test.reussi ? 'succès' : 'échec'}, DR ${res.test.dr >= 0 ? '+' : ''}${res.test.dr})` : ''}${res.manifeste ? ' — 100+ Corruption, le démon se manifeste' : ''} (p. 82).`, 'corruption');
  return r;
}

// ---------------------------------------------------------------------------
// Relais I27b : anti-psychique (IPG p. 78-79, 91, 96, 108) et Psyber-Familier
// ---------------------------------------------------------------------------

/**
 * Grenade Psyk-out (IPG p. 91) dans une zone : chaque créature AVEC un Seuil Warp de la zone
 * (p. 163 : tout psyker en a un, pas un garde ordinaire ; un démon n'en a pas, Core p. 353-354)
 * fait un test de Maîtrise psychique Difficile (-10) (échec -> Sonné mineur) et voit son Seuil
 * Warp réduit de 2 pendant 3 rounds (décompte en fin de round via `finRoundPsykOut`).
 * params : `{ zoneId }`.
 */
export function psykOutGrenade(state, { zoneId } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  if (!zoneId || !state.zones.some(z => z.id === zoneId)) return noter(state, `Zone inconnue : ${zoneId}.`, 'erreur');
  return psykOutDansZone(state, zoneId, des);
}

function psykOutDansZone(s, zoneId, des) {
  let r = s;
  for (const p of r.participants.filter(p => enJeu(p) && p.zoneId === zoneId && aSeuilWarp(versActeur(p)))) { // IPG p. 91 : « All creatures with a Warp Threshold »
    const res = moteurResoudrePsykOutGrenade({ cible: versActeur(p) }, des);
    r = majActeur(r, p.id, res.cible);
    r = noter(r, `Grenade Psyk-out sur ${p.nom} : Maîtrise psychique ${res.test.jet} -> ${res.reussi ? 'succès' : 'échec, Sonné (mineur)'} ; Seuil Warp -2 pendant 3 rounds (p. 91).`, 'test');
  }
  return r;
}

/**
 * Bâton de Null contre un psyker (IPG p. 79) : la touche gagne Rend (X) avec X = Charge Warp
 * actuelle de la cible ; la première fois où le bâton touche un psyker dans la journée, celui-ci
 * fait un test de Maîtrise psychique Difficile (-10) ou subit les Périls du Warp (p. 165-166).
 * params : `{ cibleId, premiereFoisDuJour? }`.
 */
export function nullRodSurPsyker(state, { cibleId, premiereFoisDuJour = false } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const c = participant(state, cibleId);
  if (!c || !enJeu(c)) return noter(state, `Cible introuvable ou hors de combat : ${cibleId}.`, 'erreur');
  const res = moteurResoudreNullRodSurPsyker({ cible: versActeur(c), premiereFoisDuJour: premiereFoisDuJour === true }, des);
  let r = majActeur(state, c.id, res.cible);
  const suite = res.test ? ` ; Maîtrise psychique ${res.test.jet} -> ${res.reussi ? 'succès' : `échec, Périls du Warp (total ${res.perils.total})`}` : '';
  r = noter(r, `Bâton de Null sur ${c.nom} : Rend (${res.rend})${suite} (p. 79).`, 'test');
  return res.perils ? suitesPerils(r, c.id, res.perils.entree, des) : r;
}

/**
 * Warp Buffer du Psyber-Familier (IPG p. 108) : si le maître doit lancer sur la table des Périls
 * du Warp (p. 165), les résultats sont désignés sur le familier ; la procédure des Périls
 * (Charge Warp à 0, soutiens terminés, attente levée) reste celle du maître (p. 166).
 * params : `{ maitreId, familierId, excedent? }`.
 */
export function warpBuffer(state, { maitreId, familierId, excedent = null } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const m = participant(state, maitreId);
  const f = participant(state, familierId);
  if (!m || !f) return noter(state, `Maître ou familier introuvable : ${maitreId} / ${familierId}.`, 'erreur');
  const res = moteurAppliquerWarpBuffer({ maitre: versActeur(m), familier: versActeur(f), excedent }, des);
  let r = majActeur(state, m.id, res.maitre);
  r = majActeur(r, f.id, res.familier);
  r = noter(r, `Warp Buffer : les Périls du Warp ${de(m.nom)} (1d100=${res.jet} + 10x${res.excedent} = ${res.total}) frappent ${f.nom} : ${res.entree?.nom ?? ''} (p. 108, 165-166).`, 'alerte');
  if (surcroitEveilPsychique(m)) r = noter(r, `${m.nom}, Éveil psychique : 1 Corruption pour ce jet de Périls (p. 223).`, 'corruption');
  return suitesPerils(r, f.id, res.entree, des); // p. 108 : les résultats frappent le familier
}

// ---------------------------------------------------------------------------
// Relais I27b : véhicules hors de contrôle (Core p. 226, MRG p. 69-72) et familiers (PL p. 112-114, IPG p. 101-103)
// ---------------------------------------------------------------------------

/**
 * Test d'éjection d'un occupant quand le véhicule est hors de contrôle (Core p. 226, MRG p. 68-72,
 * variante Open Passengers p. 84) : test de Réflexes ; sur un échec, l'occupant est projeté hors du
 * véhicule et subit `degatsEjection` (ex. 1d10 p. 226) sur une localisation aléatoire (p. 226).
 * params : `{ occupantId, degatsEjection?, difficulte? }`.
 */
export function testEjectionHorsDeControle(state, { occupantId, degatsEjection = null, difficulte = 'intermediaire' } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const p = participant(state, occupantId);
  if (!p || !enJeu(p)) return noter(state, `Occupant introuvable ou hors de combat : ${occupantId}.`, 'erreur');
  const res = moteurTestEjectionHorsDeControle({ occupant: versActeur(p), degatsEjection, difficulte }, des);
  let r = noter(state, `${p.nom} : Réflexes ${res.test.jet} -> ${res.reussi ? 'succès, reste à bord' : 'échec, projeté hors du véhicule'} (p. 226, MRG p. 84).`, 'test');
  if (res.ejecte) {
    r = quitterVehicule(r, p.id);
    if (res.degats) {
      // p. 226 : le coup de 1d10 frappe une localisation aléatoire, réduit par l'armure de cette
      // localisation (dégâts p. 211), comme la chute d'un saut raté
      const loc = localisationDuJet(lancerDes(des, '1d10', { id: p.id, motif: 'localisation-ejection' }));
      const degatsNets = resoudreDegats({ degatsBase: res.degats.valeur, dr: 0, armureEffective: armureDe(p, loc) });
      r = appliquerDegatsCible(r, p.id, { degats: degatsNets, coupCritique: false, localisation: loc, arme: null, des }).state;
      r = noter(r, `${p.nom} subit ${degatsNets} dégâts d'éjection (${res.degats.expression} = ${res.degats.valeur}, moins l'armure, localisation ${loc}, p. 226).`, 'degats');
    }
  }
  return r;
}

/**
 * Change un instinct d'un Tech-thrall (PL p. 112-114) : test de Tech (Automates) Ardu (-20) par le
 * Tech-Adept ; succès = le nouvel instinct est choisi librement, échec critique = le MJ choisit à
 * la place. params : `{ technicienId, techThrallId, type: 'combat'|'preservation', nouvelInstinct }`.
 */
export function changerInstinctTechThrall(state, { technicienId, techThrallId, type, nouvelInstinct } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const v = acteurAgissant(state, technicienId);
  if (v.erreur) return noter(state, v.erreur, 'erreur');
  const thrall = participant(state, techThrallId);
  if (!thrall) return noter(state, `Tech-thrall introuvable : ${techThrallId}.`, 'erreur');
  const res = moteurChangerInstinctTechThrall({ technicien: versActeur(v.p), techThrall: versActeur(thrall), type, nouvelInstinct }, des);
  let r = majActeur(state, techThrallId, res.techThrall);
  const issue = res.reussi ? `succès, instinct « ${nouvelInstinct} »` : `échec, instinct inchangé${res.echecCritique ? ' (échec critique : le MJ choisit à la place)' : ''}`;
  return noter(r, `${v.p.nom} change l'instinct ${type} ${de(thrall.nom)} : Tech (Automates) ${res.test.jet} -> ${issue} (PL p. 113).`, 'test');
}

/**
 * Évalue l'obéissance d'un familier (IPG p. 101-103, 130) : Désavantage si le familier agit sans
 * ordre de son maître et hors de son instinct de combat ; -10 à tous ses tests si >= 2 missions
 * sans entreprise d'entraînement ; limite de familiers = bonus de Soc du maître. Fonction pure
 * (aucun dé). params : `{ familierId, ordonneParMaitre?, conformeInstinct?, missionsSansEntrainement? }`.
 */
export function evaluerObeissanceFamilier(state, { familierId, ordonneParMaitre = true, conformeInstinct = false, missionsSansEntrainement = 0 } = {}) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const f = participant(state, familierId);
  if (!f) return noter(state, `Familier introuvable : ${familierId}.`, 'erreur');
  const res = moteurEvaluerObeissanceFamilier({ familier: versActeur(f), ordonneParMaitre, conformeInstinct, missionsSansEntrainement });
  const details = [
    res.desavantage ? 'Désavantage (sans ordre du maître, hors instinct)' : "aucun Désavantage d'obéissance",
    res.malusSansEntrainement ? `malus -10 (${res.missionsSansEntrainement} missions sans entraînement)` : null,
    res.limiteFamiliers !== null ? `limite de familiers = bonus de Soc du maître (${res.limiteFamiliers})` : null
  ].filter(Boolean).join(' ; ');
  return noter(state, `Obéissance de ${f.nom} : ${details} (p. 101-103).`, 'info');
}

/**
 * Test hebdomadaire d'entretien impayé d'un familier (IPG p. 101) : Endurance (+0) ; 1er échec
 * consécutif -> Exténué (mineur), 2e -> majeur, 3e -> le familier meurt ou est retiré du service
 * (p. 101) : état « retiré du service » posé par le chemin normal de changement d'état.
 * params : `{ familierId, echecsConsecutifs? }`.
 */
export function verifierEntretienImpayeFamilier(state, { familierId, echecsConsecutifs = 0 } = {}, des) {
  const refus = refuserSiEnAttente(state);
  if (refus) return refus;
  const f = participant(state, familierId);
  if (!f) return noter(state, `Familier introuvable : ${familierId}.`, 'erreur');
  const res = moteurVerifierEntretienImpayeFamilier({ familier: versActeur(f), echecsConsecutifs }, des);
  let r = majActeur(state, f.id, res.familier);
  if (res.perdu) r = appliquerChangementEtat(r, f.id, 'retire-du-service'); // p. 101 : « meurt ou est retiré du service »
  const issue = res.reussi ? 'succès, compteur remis à 0'
    : `échec ${res.echecsConsecutifsApres}/3${res.perdu ? ', le familier est retiré du service' : `, Exténué (${res.niveau})`}`;
  return noter(r, `Entretien impayé ${de(f.nom)} : Endurance ${res.test.jet} -> ${issue} (p. 101).`, res.perdu ? 'alerte' : 'test');
}
