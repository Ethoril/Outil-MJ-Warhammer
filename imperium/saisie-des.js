/**
 * Saisie des dés par le MJ pour Imperium Maledictum (lot I4) : module pur, sans DOM, qui prédit
 * les dés demandés par une action en sondant directement les fonctions du moteur (`regles.js`,
 * `rencontre.js`) sur une copie de l'état — jamais en ré-implémentant une règle ni un seuil —
 * puis valide les saisies et fournit un `fournisseurStrict` qui lève `RangeError` si un dé manque.
 *
 * - `validerEntier(brut, { min, max, libelle })` : validation d'une saisie entière dans [min, max].
 * - `tirerCase(expression, random)` : tirage d'une case au bouton « Lancer » (`d100` -> [1, 100],
 *   autre expression -> `lancerExpression`).
 * - `fournisseurStrict({ d100, lancers })` : fournisseur de dés strict sans repli vers le hasard.
 * - `sondeAction(rencontre, requete, saisies)` / `planAction(...)` : sonde le moteur sur copie
 *   pour lister les champs de dés attendus, exposer `apercuInversion` si une inversion est en
 *   attente et qu'aucun dé ne manque, et indiquer `pretends` (prêt à exécuter).
 * - `sondeCampagne(campagne, requete, saisies)` (lot I31b) : idem sur le moteur de campagne
 *   (`campagne.js`), motifs `evenement-entre-missions` et `activite-*`, sans aucune règle relue.
 */
import { analyserExpression, lancerExpression } from './regles.js';
import { bornesExpression } from '../js/core/saisie-commune.js';
import {
  participant,
  commencerRound, resoudreEgaliteInitiative, passerTour,
  attaquerMelee, attaquerDistance, attaquerZone, mineCerebrale, resoudreEntreeZone, choisirInversion, trancherEgalite,
  premiersSoins, traiterCritique, testLibre, testOppose, depenserDestin,
  appliquerEtat, deplacerZone, choisirTirEnMelee, relancerScroll,
  manifesterPouvoir, purgerWarp,
  exposerCorruption, testerSeuilCorruption, executerRiteBinaire, connecterNoosphere, duelNoospherique,
  initierPossession, resisterPossession, dechainerDemon, exorciserDemon, tirerDaemonblade, fortifySanctity,
  attaquerVehicule, manoeuvreEvasiveVehicule, eperonnerVehicule, reparerVehicule, critiqueVehicule, actionVehicule,
  abjurerSorcier, resoudreInvocationDemon, psykOutGrenade, nullRodSurPsyker, warpBuffer,
  testEjectionHorsDeControle, changerInstinctTechThrall, verifierEntretienImpayeFamilier
} from './rencontre.js';
// I31b — sondage de la campagne (campagne.js) : mêmes contrat et fournisseur enregistreur
// que sondeAction, sur une copie, sans aucune règle relue ici.
import {
  ACTIVITES_ENTRE_MISSIONS, tirerEvenementEntreMissions, resoudreActiviteEntreMissions, creerCampagne,
  jaugerSubtilite, resoudreRequisitionInquisition, resoudreDebriefing, tirerTableMRG, tirerTableInquisitionMJ, tirerTableOrdo
} from './campagne.js';

// ---------------------------------------------------------------------------
// Validation d'une saisie
// ---------------------------------------------------------------------------

/** Validation commune aux trois jeux (js/core/saisie-commune.js), réexportée pour les imports existants. */
export { validerEntier } from '../js/core/saisie-commune.js';

// ---------------------------------------------------------------------------
// Tirage d'une case de dé (bouton « Lancer »)
// ---------------------------------------------------------------------------

/**
 * Valeur tirée au clic sur « Lancer » à côté d'une case de dé : `'d100'` tire un entier de 1 à 100 ;
 * toute autre expression (`'1d10'`, `'1d5'`…) est déléguée à `lancerExpression` de `regles.js`.
 */
export function tirerCase(expression, random = Math.random) {
  const e = String(expression ?? '').trim();
  if (e.toLowerCase() === 'd100') return 1 + Math.floor(random() * 100);
  return lancerExpression(e, random);
}

// ---------------------------------------------------------------------------
// Fournisseur strict : aucun repli vers le hasard
// ---------------------------------------------------------------------------

/**
 * Fournisseur de dés alimenté par les saisies du MJ.
 * - `d100()` consomme la valeur suivante de `d100` (file épuisée -> `RangeError`).
 * - `lancer(expression)` rend une constante sans consommer, sinon consomme la valeur suivante de `lancers`
 *   (file épuisée -> `RangeError`). Aucun repli vers le hasard.
 */
export function fournisseurStrict({ d100 = [], lancers = [] } = {}) {
  const jets = [...d100];
  const valeurs = [...lancers];
  return {
    d100() {
      if (!jets.length) throw new RangeError('Jet de d100 manquant (saisie requise).');
      return jets.shift();
    },
    lancer(expression) {
      if (!analyserExpression(expression).some(t => t.faces)) return lancerExpression(expression);
      if (!valeurs.length) throw new RangeError(`Jet manquant pour ${expression} (saisie requise).`);
      return valeurs.shift();
    }
  };
}

// ---------------------------------------------------------------------------
// Sondage du moteur sur copie
// ---------------------------------------------------------------------------

const LIBELLES_MOTIF = {
  'attaque-melee': m => `Attaque de mêlée (${m.competence ?? 'Mêlée'})`,
  'defense-melee': m => `Défense de mêlée (${m.competence ?? 'Mêlée'})`,
  'esquive-melee': m => `Esquive en mêlée (${m.competence ?? 'Réflexes (Esquive)'})`,
  'attaque-tir': m => `Attaque à distance (${m.competence ?? 'Tir'})`,
  'esquive-tir': m => `Esquive au tir (${m.competence ?? 'Réflexes (Esquive)'})`,
  'egalite-relancer': m => `Relance d’égalité (${m.cote ?? 'test'})`,
  'premiers-soins': m => `Premiers soins (${m.competence ?? 'Médecine'})`,
  'test': m => `Test (${m.competence ?? 'Compétence'})`,
  'test-oppose': m => `Test opposé (${m.competence ?? 'Compétence'})`,
  'destin-relancer': () => 'Relance (Destin)',
  'blessures-max': () => 'Endurance (Douleur)',
  'localisation-critique': () => 'Localisation critique',
  'severite-critique': () => 'Sévérité critique',
  'maladresse': () => 'Maladresse',
  'reliable': () => 'Fiable (Reliable)',
  'bras-aleatoire': () => 'Bras aléatoire',
  'armure-localisation': () => 'Localisation d’armure',
  'touche-allie': () => 'Localisation (touche allié)',
  // I27/I27b — psychique (Core p. 161-166) et anti-psychique (IPG p. 78-79, 91, 108)
  'manifestation': m => `Manifestation psychique (${m.competence ?? 'Maîtrise psychique'})`,
  'poussee-warp': () => 'Poussée Warp (+1d10 Charge, p. 162)',
  'purgation': m => `Purgation (${m.competence ?? 'Discipline (Psychique)'})`,
  'controle-warp': m => `Contrôle Warp (${m.competence ?? 'Maîtrise psychique'})`,
  'perils-warp': () => 'Périls du Warp (table 1d100, p. 165-166)',
  'perils': () => 'Périls du Warp (table 1d100, p. 165-166)',
  'phenomenes-psychiques': () => 'Phénomènes psychiques (table 1d100, p. 164)',
  'phenomenes': () => 'Phénomènes psychiques (table 1d100, p. 164)',
  'abjurer-sorcier': m => `Abjuration du sorcier (${m.competence ?? 'Maîtrise psychique'}, p. 163)`,
  'psyk-out': m => `Grenade Psyk-out (${m.competence ?? 'Maîtrise psychique'}, p. 91)`,
  'null-rod': m => `Bâton de Null (${m.competence ?? 'Maîtrise psychique'}, p. 79)`,
  // Lot 7B — armes de l'Inquisition (IPG p. 78, 83)
  'graviton': m => `Arme Graviton : résister à la chute (${m.competence ?? 'Endurance'}, IPG p. 83)`,
  'aneantissement-demon': m => `Démon frappé : résister à l’anéantissement (${m.competence ?? 'Discipline'}, IPG p. 78)`,
  'attaque-zone': m => `Attaque de zone (${m.competence ?? 'Tir'}, p. 124)`,
  'esquive-zone': () => 'Esquive de l’explosion (Réflexes (Esquive), p. 124)',
  'grenade-rad': m => `Grenade rad (${m.competence}, IPG p. 91)`,
  'grenade-mindscrambler': m => `Grenade mindscrambler (${m.competence}, Mechanicus Joueur p. 84)`,
  'duree-mindscrambler': () => 'Durée de Entravé, en rounds (Mechanicus Joueur p. 84)',
  'gaz-hallucinogene': m => `Gaz hallucinogène (${m.competence}, IPG p. 89)`,
  'gaz-psychotroke': m => `Gaz psychotroke (${m.competence}, IPG p. 90)`,
  'effet-hallucinogene': () => 'Effet hallucinogène (table 1d100, IPG p. 90)',
  'duree-hallucination': () => 'Durée des hallucinations, en rounds (IPG p. 80, 89-90)',
  'mine-cerebrale': m => `Mine cérébrale (${m.competence}, IPG p. 89)`,
  'duree-mine': () => 'Durée de Sonné, en rounds (IPG p. 89)',
  'localisation-danger': () => 'Localisation touchée par le danger (p. 206, 211)',
  'armure-demon': m => `Armure de démon mineur (${m.expression ?? '1d5'}, Core p. 351-354)`,
  // I27 — options p. 314 et Corruption/Mechanicus (Core p. 220-224, PL p. 125-131)
  'champ-force': () => 'Champ de force (réduction, p. 142)',
  'resistance-etat': m => `Résistance à la condition ${m.etat ?? ''} (option p. 314)`,
  'resistance-corruption': m => `Résistance à la Corruption (${m.competence ?? 'Discipline'}, p. 221)`,
  'test-seuil-corruption': m => `Test de seuil de Corruption (${m.competence ?? 'Discipline'}, p. 221)`,
  'dissolution-type': () => 'Dissolution (1d10 pair/impair, p. 224)',
  'table-mutation': () => 'Table des Mutations (1d100, p. 222)',
  'table-malignite': () => 'Table des Malignités (1d100, p. 223)',
  'table-marques-chaos': () => 'Table des Marques du Chaos (1d100, IGG p. 50)',
  'table-mutation-subtile-*': m => `Mutation subtile (${m.motif?.split('-').pop() ?? 'colonne'}, IPG p. 66)`,
  'table-peril-technologie': () => 'Périls de la Technologie (1d100, PL p. 128)',
  'rite-binaire': m => `Rite binaire (${m.competence ?? 'Tech'}, PL p. 125)`,
  'tech-fumble': () => 'Maladresse technologique (table 1d100, PL p. 125)',
  'connexion-noosphere': m => `Connexion noosphérique (${m.competence ?? 'Discipline (Sang-froid)'}, PL p. 131)`,
  'duel-noospherique': m => `Duel noosphérique (${m.role === 'defenseur' ? 'défenseur' : 'attaquant'}, PL p. 131)`,
  // I27 — possession démoniaque & Lame de démon (IGG p. 79-83, IPG p. 67, 80, 130)
  'possession-initiale': () => 'Possession initiale (+2d10 Corruption, IGG p. 81)',
  'resister-possession': m => `Résistance au démon (${m.competence ?? 'Discipline (Sang-froid)'}, IGG p. 81-82)`,
  'controle-demon': () => 'Contrôle du démon (durée 1d5, IGG p. 82)',
  'dechainement-demon': () => 'Déchaînement du démon (IGG p. 81-82)',
  'exorcisme': () => 'Exorcisme (test prolongé, IGG p. 82)',
  'tirage-daemonblade': () => 'Tirage de la Lame de démon (IPG p. 80)',
  'fortify-sanctity': m => `Fortifier la sainteté (${m.niveau ?? ''}, IPG p. 130)`,
  'invocation-demon': () => 'Invocation de démon (IGG p. 82)',
  // I27 — montures (p. 203)
  'deplacee': m => `Chute du cavalier (monture déplacée, ${m.competence ?? 'Équitation'}, p. 203)`,
  'a-terre': m => `Chute du cavalier (monture à terre, ${m.competence ?? 'Réflexes'}, p. 203)`,
  // I27/I27b — véhicules (Core p. 225-227, MRG p. 69-73, 120, 84) et familiers (PL p. 112-114, IPG p. 101-103)
  'critique-vehicule': () => 'Critique de véhicule (1d10, p. 226-227, MRG p. 72-73)',
  'controle-vehicule': m => `Contrôle du véhicule (${m.competence ?? 'Pilotage'}, p. 226-227)`,
  'tir-evasif': () => 'Jet du test de tir (manœuvre évasive, p. 226-227)',
  'manoeuvre-evasive': m => `Manœuvre évasive (${m.competence ?? 'Pilotage'}, p. 226-227)`,
  'spread-esquive': m => `Esquive de la dispersion (${m.competence ?? 'Réflexes (Esquive)'}, p. 125)`,
  'eperonner': m => `Éperonnage (${m.competence ?? 'Pilotage'}, p. 227)`,
  'eperonner-defense': m => `Défense contre l’éperonnage (${m.competence ?? 'Esquive'}, p. 227)`,
  'reparation-combat': m => `Réparation en combat (${m.competence ?? 'Tech (Ingénierie)'}, PL p. 103)`,
  'localisation-occupant': () => 'Localisation (occupant du véhicule, p. 227)',
  'localisation-spread': () => 'Localisation (dispersion, p. 125)',
  'localisation-chute-saut': () => 'Localisation (chute du saut, p. 70)',
  'localisation-ejection': () => 'Localisation (éjection, p. 226)',
  'occupant-touche': () => 'Occupant touché (1d10 dégâts, p. 227)',
  'occupant-endurance': () => 'Endurance de l’occupant (MRG p. 72)',
  'equipage-touche': () => 'Équipage touché (1d10 dégâts, p. 227)',
  'equipage-sonne': () => 'Équipage sonné (test, p. 73)',
  'choix-occupant': () => 'Choix de l’occupant (1dN, p. 72-73)',
  'choix-arme': () => 'Choix de l’arme (1dN, p. 72-73)',
  'armure-brisee': () => 'Armure brisée (-1d5, p. 72-73)',
  'chute-marcheur': () => 'Chute du marcheur (Pilotage, p. 73)',
  'vehicule-detruit': () => 'Véhicule détruit (1d10+10 par occupant, p. 227)',
  'abattre-aeronef': m => `Abattre un aéronef (${m.competence ?? 'Tir'}, p. 69)`,
  'ecraser-vehicule': m => `Écraser (${m.competence ?? 'Pilotage'}, p. 69-70)`,
  'ecraser-vehicule-defense': m => `Écraser (défense, ${m.competence ?? 'Esquive'}, p. 69-70)`,
  'ecraser-blessure-critique': () => 'Écraser (blessure critique 1d10, p. 69)',
  'atterrissage-urgence': m => `Atterrissage d’urgence (${m.competence ?? 'Pilotage'}, p. 69)`,
  'atterrissage-urgence-sol': () => 'Atterrissage d’urgence (contact du sol 1d5, p. 69)',
  'se-rapprocher': m => `Se rapprocher (${m.competence ?? 'Pilotage'}, p. 70)`,
  'sauter-sur-vehicule': m => `Sauter sur un véhicule (${m.competence ?? 'Athlétisme'}, p. 70)`,
  'sauter-sur-vehicule-defense': () => 'Sauter sur un véhicule (défense, p. 70)',
  'sauter-sur-vehicule-opposition': () => 'Sauter sur un véhicule (opposition, p. 70)',
  'prendre-le-volant': m => `Prendre le volant (${m.competence ?? 'Pilotage'}, p. 71)`,
  'prendre-le-volant-defense': () => 'Prendre le volant (défense, p. 71)',
  'faufiler-vehicule': m => `Se faufiler (${m.competence ?? 'Pilotage'}, p. 71)`,
  'utiliser-arme-vehicule': () => 'Arme de véhicule montée (p. 71)',
  'ejection-hors-de-controle': m => `Éjection hors de contrôle (${m.competence ?? 'Réflexes'}, p. 226, MRG p. 84)`,
  'ejection-hors-de-controle-degats': () => 'Éjection hors de contrôle (dégâts, p. 226)',
  'entretien-familier': () => 'Entretien impayé du familier (IPG p. 101)',
  'changer-instinct': () => 'Changement d’instinct du Tech-thrall (PL p. 113)',
  'selfish-preservation': () => 'Instinct de préservation (particularité, MRG p. 120)'
};

/** Libellé d'un motif : correspondance exacte, sinon préfixe générique « xxx-* » (ex. table-mutation-subtile-*). */
function libelleDeMotif(motif, meta) {
  if (!motif) return null;
  if (LIBELLES_MOTIF[motif]) return LIBELLES_MOTIF[motif](meta);
  for (const cle of Object.keys(LIBELLES_MOTIF)) {
    if (cle.endsWith('*') && motif.startsWith(cle.slice(0, -1))) return LIBELLES_MOTIF[cle](meta);
  }
  return null;
}

function libelleDeMeta(rencontre, expr, meta = {}) {
  const acteur = meta.id ? participant(rencontre, meta.id)?.nom : null;
  let detail;
  const motif = libelleDeMotif(meta.motif, meta);
  if (motif) {
    detail = motif;
  } else if (meta.etat) {
    detail = `État ${meta.etat}`;
  } else {
    detail = expr;
  }
  return acteur ? `${acteur} — ${detail} (${expr})` : `${detail} (${expr})`;
}

function executerActionSurCopie(copie, requete, des) {
  const { action, params = {} } = requete ?? {};
  switch (action) {
    case 'attaquerMelee': return attaquerMelee(copie, params, des);
    case 'attaquerDistance': return attaquerDistance(copie, params, des);
    case 'attaquerZone': return attaquerZone(copie, params, des);
    case 'mineCerebrale': return mineCerebrale(copie, params, des);
    case 'resoudreEntreeZone': return resoudreEntreeZone(copie, des);
    case 'choisirInversion': return choisirInversion(copie, requete.optionId ?? params.optionId, des);
    case 'trancherEgalite': return trancherEgalite(copie, requete.decision ?? params.decision, des);
    case 'passerTour': return passerTour(copie, des);
    case 'commencerRound': return commencerRound(copie, { ...params, des });
    case 'resoudreEgaliteInitiative': return resoudreEgaliteInitiative(copie, requete.gagnantId ?? params.gagnantId, des);
    case 'premiersSoins': return premiersSoins(copie, params, des);
    case 'traiterCritique': return traiterCritique(copie, params, des);
    case 'testLibre': return testLibre(copie, params, des);
    case 'testOppose': return testOppose(copie, params, des);
    case 'depenserDestin': return depenserDestin(copie, requete.id ?? params.id, requete.effet ?? params.effet, params, des);
    // I27/I27b — actions du tour et relais avec dés (signatures du moteur, jamais recodées ici)
    case 'appliquerEtat': return appliquerEtat(copie, params, des);
    case 'deplacerZone': return deplacerZone(copie, requete.id ?? params.id, requete.zoneId ?? params.zoneId, des);
    case 'choisirTirEnMelee': return choisirTirEnMelee(copie, requete.cibleId ?? params.cibleId, des);
    case 'relancerScroll': return relancerScroll(copie, { id: requete.id ?? params.id, relancer: requete.relancer ?? params.relancer }, des);
    case 'manifesterPouvoir': return manifesterPouvoir(copie, params, des);
    case 'purgerWarp': return purgerWarp(copie, params, des);
    case 'exposerCorruption': return exposerCorruption(copie, params, des);
    case 'testerSeuilCorruption': return testerSeuilCorruption(copie, params, des);
    case 'executerRiteBinaire': return executerRiteBinaire(copie, params, des);
    case 'connecterNoosphere': return connecterNoosphere(copie, params, des);
    case 'duelNoospherique': return duelNoospherique(copie, params, des);
    case 'initierPossession': return initierPossession(copie, params, des);
    case 'resisterPossession': return resisterPossession(copie, params, des);
    case 'dechainerDemon': return dechainerDemon(copie, params, des);
    case 'exorciserDemon': return exorciserDemon(copie, params, des);
    case 'tirerDaemonblade': return tirerDaemonblade(copie, params, des);
    case 'fortifySanctity': return fortifySanctity(copie, params, des);
    case 'attaquerVehicule': return attaquerVehicule(copie, params, des);
    case 'manoeuvreEvasiveVehicule': return manoeuvreEvasiveVehicule(copie, params, des);
    case 'eperonnerVehicule': return eperonnerVehicule(copie, params, des);
    case 'reparerVehicule': return reparerVehicule(copie, params, des);
    case 'critiqueVehicule': return critiqueVehicule(copie, params, des);
    case 'actionVehicule': return actionVehicule(copie, params, des);
    case 'abjurerSorcier': return abjurerSorcier(copie, params, des);
    case 'resoudreInvocationDemon': return resoudreInvocationDemon(copie, params, des);
    case 'psykOutGrenade': return psykOutGrenade(copie, params, des);
    case 'nullRodSurPsyker': return nullRodSurPsyker(copie, params, des);
    case 'warpBuffer': return warpBuffer(copie, params, des);
    case 'testEjectionHorsDeControle': return testEjectionHorsDeControle(copie, params, des);
    case 'changerInstinctTechThrall': return changerInstinctTechThrall(copie, params, des);
    case 'verifierEntretienImpayeFamilier': return verifierEntretienImpayeFamilier(copie, params, des);
    default: throw new RangeError(`Action inconnue pour le sondage : ${action}.`);
  }
}

/**
 * Plafond générique de champs listés par le sondage : borne anti-boucle (ex. relance de doublon
 * p. 224, jusqu'à 100 jets 1d100 avec le jet factice). Au-delà, les dés restants sont comptés
 * comme manquants sans être listés — aucune logique de règle ici.
 */
const PLAFOND_CHAMPS = 50;
/** Une attaque de zone demande un dé ou plus par personnage de la zone (Core p. 124) : elle n'a pas de boucle à craindre. */
const PLAFOND_CHAMPS_ZONE = 500;

/**
 * K5 : saisie hors des bornes du dé (d100 hors 1-100, 90 pour « 1d10 », non entier). Le sondage garde la case et sa
 * valeur à l'écran, compte le dé comme manquant et poursuit avec la valeur technique : les cases suivantes restent
 * affichées, et le clic refuse la saisie (lireChamps, même message qu'un d100 hors bornes).
 */
function horsBornes(type, expression, v) {
  if (!Number.isInteger(v)) return true;
  if (type === 'd100') return v < 1 || v > 100;
  const bornes = bornesExpression(expression);
  return Boolean(bornes) && (v < bornes.min || v > bornes.max);
}

/**
 * Sonde le moteur sur une copie de `rencontre` pour déterminer exactement les dés demandés par `requete`,
 * en injectant les valeurs déjà saisies. Jouer les adresse par clé de champ dans une zone :
 * une case vide ne décale jamais les suivantes. Les appels sans formulaire gardent leurs files.
 * `apercuInversion` n'est exposé que lorsque aucun dé ne manque et que le moteur attend une inversion.
 * Retourne `{ champs: [{ cle, type, des, libelle, valeurSaisie? }], apercuInversion, pretends, erreur? }`.
 */
export function sondeAction(rencontre, requete, { d100 = [], lancers = [], parCle } = {}) {
  const copie = JSON.parse(JSON.stringify(rencontre));
  const plafond = requete?.action === 'attaquerZone' || rencontre?.enAttente?.action === 'attaquerZone' ? PLAFOND_CHAMPS_ZONE : PLAFOND_CHAMPS;
  const jets = [...d100];
  const valeurs = [...lancers];
  const champs = [];
  const clesVues = new Map();
  let manquants = 0;

  const baseDe = (type, meta = {}) => [meta.motif ?? meta.etat ?? type, meta.id ?? ''].filter(Boolean).join(':');
  const nouvelleCle = (type, meta = {}) => {
    const base = baseDe(type, meta);
    const n = (clesVues.get(base) ?? 0) + 1;
    clesVues.set(base, n);
    return n === 1 ? base : `${base}#${n}`;
  };
  // Jet factice d'un d100 manquant : 50 la première fois pour un motif, puis 51, 52… pour le même
  // motif (relance d'un doublon, p. 224) : le sondage ne retombe jamais en boucle sur la même entrée.
  // Valeur purement technique, sans logique de règle.
  const jetFactice = (type, meta) => ((48 + (clesVues.get(baseDe(type, meta)) ?? 1)) % 100) + 1;

  const des = {
    d100(meta = {}) {
      if (champs.length >= plafond) { manquants += 1; return 50; }
      const cle = nouvelleCle('d100', meta);
      const libelle = libelleDeMeta(copie, 'd100', meta);
      const valeurSaisie = parCle ? parCle.get(cle) : jets.shift();
      if (valeurSaisie != null && !horsBornes('d100', 'd100', valeurSaisie)) {
        champs.push({ cle, type: 'd100', des: 'd100', libelle, valeurSaisie });
        return valeurSaisie;
      }
      manquants += 1;
      champs.push(valeurSaisie != null ? { cle, type: 'd100', des: 'd100', libelle, valeurSaisie } : { cle, type: 'd100', des: 'd100', libelle });
      return jetFactice('d100', meta);
    },
    lancer(expression, meta = {}) {
      const expr = String(expression);
      if (!analyserExpression(expr).some(t => t.faces)) return lancerExpression(expr, () => 0);
      if (champs.length >= plafond) { manquants += 1; return lancerExpression(expr, () => 0); }
      const cle = nouvelleCle('lancer', meta);
      const libelle = libelleDeMeta(copie, expr, meta);
      const valeurSaisie = parCle ? parCle.get(cle) : valeurs.shift();
      if (valeurSaisie != null && !horsBornes('lancer', expr, valeurSaisie)) {
        champs.push({ cle, type: 'lancer', des: expr, libelle, valeurSaisie });
        return valeurSaisie;
      }
      manquants += 1;
      champs.push(valeurSaisie != null ? { cle, type: 'lancer', des: expr, libelle, valeurSaisie } : { cle, type: 'lancer', des: expr, libelle });
      return lancerExpression(expr, () => 0);
    }
  };

  let apres;
  try {
    apres = executerActionSurCopie(copie, requete, des);
  } catch (err) {
    return { champs, apercuInversion: null, pretends: false, erreur: err.message };
  }

  const journalAjoute = apres.journal.slice(copie.journal.length);
  const errJournal = journalAjoute.find(j => j.type === 'erreur');
  if (errJournal) {
    return { champs, apercuInversion: null, pretends: false, erreur: errJournal.texte };
  }

  // L'aperçu d'inversion n'est exposé que si aucun dé ne manque : avec un d100 manquant, le jet
  // factice (50, inversible en 05) ne doit pas présenter de choix d'inversion encore incomplet.
  const apercuInversion = manquants === 0 && apres.enAttente?.type === 'inversion' ? apres.enAttente : null;
  return {
    champs,
    apercuInversion,
    pretends: manquants === 0 && !apercuInversion
  };
}

export const planAction = sondeAction;

// ---------------------------------------------------------------------------
// Sondage de la campagne (lot I31b)
// ---------------------------------------------------------------------------

/**
 * Libellés des motifs posés par le moteur de campagne (campagne.js) : `evenement-entre-missions`
 * (table d100, Core p. 230-231 / PL p. 133) et `activite-<id>` (test d'effort, Core p. 229-234 /
 * PL p. 134-145). Le nom de l'activité est résolu dans ACTIVITES_ENTRE_MISSIONS, jamais réinventé.
 */
const LIBELLES_MOTIF_CAMPAGNE = {
  'evenement-entre-missions': m => `Événement entre missions (table « ${m.table ?? 'core'} », Core p. 230-231, PL p. 133)`,
  'activite-*': m => {
    const id = String(m.motif ?? '').slice('activite-'.length);
    const a = ACTIVITES_ENTRE_MISSIONS.find(x => x.id === id);
    return `Activité entre missions « ${a?.nom ?? id} » (${m.competence ?? 'sans test'}, ${a?.source ?? 'Core p. 229-234'})`;
  },
  'jauger-subtilite': m => `Jauger la Subtilité (${m.competence ?? 'Rapport (Questionnement)'}, IPG p. 117-118)`,
  'requisition-inquisition': m => `Réquisition de l'Inquisition (${m.competence ?? 'Rapport'}, IPG p. 98-99)`,
  'debriefing': m => `Débriefing (${m.competence ?? 'Rapport'}, IGG p. 60)`,
  'table-mrg:*': m => `Table du Macharian « ${String(m.motif ?? '').slice('table-mrg:'.length)} » (MRG)`,
  'table-inquisition-mj:*': m => `Table de l'Inquisition MJ « ${String(m.motif ?? '').slice('table-inquisition-mj:'.length)} » (IGG p. 56-61)`,
  'table-ordo:*': m => `Table d'Ordo « ${String(m.motif ?? '').slice('table-ordo:'.length)} » (IPG p. 26-28)`
};

/** Libellé d'un motif de campagne : correspondance exacte, sinon préfixe « activite-* ». */
function libelleDeMotifCampagne(motif, meta) {
  if (!motif) return null;
  if (LIBELLES_MOTIF_CAMPAGNE[motif]) return LIBELLES_MOTIF_CAMPAGNE[motif](meta);
  for (const cle of Object.keys(LIBELLES_MOTIF_CAMPAGNE)) {
    if (cle.endsWith('*') && motif.startsWith(cle.slice(0, -1))) return LIBELLES_MOTIF_CAMPAGNE[cle](meta);
  }
  return null;
}

function libelleDeMetaCampagne(expr, meta = {}) {
  const motif = libelleDeMotifCampagne(meta.motif, meta);
  const detail = motif ?? (meta.participant ? `Participant ${meta.participant}` : expr);
  return `${detail} (${expr})`;
}

/** Exécute la requête de campagne sur la copie, signatures du moteur (jamais recodées ici). */
function executerActionCampagneSurCopie(copie, requete, des) {
  const { action, params = {} } = requete ?? {};
  switch (action) {
    case 'tirerEvenementEntreMissions': return tirerEvenementEntreMissions(copie, params, des);
    case 'resoudreActiviteEntreMissions': return resoudreActiviteEntreMissions(copie, params, des);
    // I31c : suppléments (IPG p. 98-99, 116-124 ; IGG p. 56-61 ; MRG p. 89-124)
    case 'jaugerSubtilite': return jaugerSubtilite(copie, params, des);
    case 'resoudreRequisitionInquisition': return resoudreRequisitionInquisition(copie, params, des);
    case 'resoudreDebriefing': return resoudreDebriefing(copie, params, des);
    case 'tirerTableMRG': return tirerTableMRG(params.nomTable, params, des); // la table ne prend pas la campagne
    case 'tirerTableInquisitionMJ': return tirerTableInquisitionMJ(params.nomTable, params, des);
    case 'tirerTableOrdo': return tirerTableOrdo(params.nomTable, params, des); // tables d10 d'Ordo, IPG p. 26-28
    default: throw new RangeError(`Action inconnue pour le sondage de campagne : ${action}.`);
  }
}

/**
 * Sonde le moteur de campagne sur une copie de `campagne` pour déterminer exactement les dés
 * demandés par `requete` (`{ action, params }` : `tirerEvenementEntreMissions` ou
 * `resoudreActiviteEntreMissions`), en injectant d'abord les valeurs déjà saisies
 * (`d100`, `lancers`). Même fournisseur enregistreur que `sondeAction` : chaque appel de dé est
 * listé dans `champs` avec un libellé français (motifs `evenement-entre-missions` et
 * `activite-*`), aucune règle n'est relue ni recodée ici. Ne mute jamais `campagne`.
 * Retourne `{ champs: [{ cle, type, des, libelle, valeurSaisie? }], pretends, erreur? }`.
 */
export function sondeCampagne(campagne, requete, { d100 = [], lancers = [] } = {}) {
  // campagne absente (sauvegarde v1) : lue comme une campagne neuve, sans réécrire la donnée
  const copie = JSON.parse(JSON.stringify(campagne ?? creerCampagne()));
  const jets = [...d100];
  const valeurs = [...lancers];
  const champs = [];
  const clesVues = new Map();
  let manquants = 0;

  const baseDe = (type, meta = {}) => [meta.motif ?? type, meta.participant ?? ''].filter(Boolean).join(':');
  const nouvelleCle = (type, meta = {}) => {
    const base = baseDe(type, meta);
    const n = (clesVues.get(base) ?? 0) + 1;
    clesVues.set(base, n);
    return n === 1 ? base : `${base}#${n}`;
  };
  // Même jet factice que sondeAction : valeur purement technique, sans logique de règle.
  const jetFactice = (type, meta) => ((48 + (clesVues.get(baseDe(type, meta)) ?? 1)) % 100) + 1;

  const des = {
    d100(meta = {}) {
      if (champs.length >= PLAFOND_CHAMPS) { manquants += 1; return 50; }
      const cle = nouvelleCle('d100', meta);
      const libelle = libelleDeMetaCampagne('d100', meta);
      if (jets.length) {
        const valeurSaisie = jets.shift();
        champs.push({ cle, type: 'd100', des: 'd100', libelle, valeurSaisie });
        if (!horsBornes('d100', 'd100', valeurSaisie)) return valeurSaisie;
        manquants += 1; // K5 : case gardée, refus au clic
        return jetFactice('d100', meta);
      }
      manquants += 1;
      champs.push({ cle, type: 'd100', des: 'd100', libelle });
      return jetFactice('d100', meta);
    },
    lancer(expression, meta = {}) {
      const expr = String(expression);
      if (!analyserExpression(expr).some(t => t.faces)) return lancerExpression(expr, () => 0);
      if (champs.length >= PLAFOND_CHAMPS) { manquants += 1; return lancerExpression(expr, () => 0); }
      const cle = nouvelleCle('lancer', meta);
      const libelle = libelleDeMetaCampagne(expr, meta);
      if (valeurs.length) {
        const valeurSaisie = valeurs.shift();
        champs.push({ cle, type: 'lancer', des: expr, libelle, valeurSaisie });
        if (!horsBornes('lancer', expr, valeurSaisie)) return valeurSaisie;
        manquants += 1; // K5 : case gardée, refus au clic
        return lancerExpression(expr, () => 0);
      }
      manquants += 1;
      champs.push({ cle, type: 'lancer', des: expr, libelle });
      return lancerExpression(expr, () => 0);
    }
  };

  try {
    executerActionCampagneSurCopie(copie, requete, des);
  } catch (err) {
    return { champs, pretends: false, erreur: err.message };
  }
  return { champs, pretends: manquants === 0 };
}
