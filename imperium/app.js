/**
 * Page d’Imperium Maledictum (lots I7a/I7b du chantier multi-jeux) : socle d’interface, écran Préparer
 * (réserve de profils, armes, composition de la rencontre), écran Jouer (rencontre, dés saisis par le MJ,
 * Supériorité, zones, engagements, états, Destin, journal), menu Fichiers et liaison avec RPG Map Display.
 *
 * Aucune règle n’est récodée ici : tout passe par les modules du moteur `imperium/` (`seance.js`,
 * `profils.js`, `regles.js`, `rencontre.js`, `saisie-des.js`, `projection-carte.js`). La séance, la
 * persistance et l’historique viennent de `seance.js` (lot I6) ; la coquille HTML/CSS est
 * `index.html` / `imperium.css`. Les dés attendus par une action sont prédits uniquement par
 * `sondeAction` (`saisie-des.js`) ; la saisie reste manuelle (case vide + bouton « Lancer », comme Cthulhu).
 *
 * Imports : uniquement `imperium/` et les modules communs du chapeau (liste gardée par
 * tests/unit/chapeau/modules-communs.test.mjs). Rien de Warhammer. Le nom de la base et le préfixe des
 * clés viennent du registre `js/core/jeux.js` : aucune base ni clé `wfrp*` ni `cthulhu.*` n’est lue,
 * écrite ni supprimée. Interface et messages en français ; yards = mètres, même valeur.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { brancherSortieJeu } from '../js/ui/sortie-sure.js';
import { initThemeManager } from '../js/ui/theme.js';
import { MAP_LINK_CHANNEL, MAP_LINK_PING_MS } from '../js/core/map-link-protocol.js';
import { renderMapLinkIndicator, renderMapLinkPending } from '../js/ui/map-link-indicator.js';
import { creerSeance, terminerRencontre, supprimerProfilDeSeance, remplacerProfil, corrigerDestin, destinDisponible, lireCompetences, ecrireCompetences } from './seance.js';
import {
  KINDS, CAMPS, TYPES_ARME, ajouterArme, modifierArme, supprimerArme,
  ajouterProfil, normaliserProfil, valeursDerivees, idDepuisNom, trouverProfil
} from './profils.js';
import { CARACS, PORTEES, VITESSES, TAILLES, ROLES_PNJ, ETATS, DIFFICULTES, COUVERT, LOCALISATIONS } from './regles.js';
import * as R from './rencontre.js';
import { validerEntier, tirerCase, fournisseurStrict, sondeAction, sondeCampagne } from './saisie-des.js';
import { creerLiaisonCarte, verifierRemonte } from './projection-carte.js';
import { creerAurasCarte } from '../js/ui/auras-carte.js';
import { rencontreAvecAuras } from '../js/core/auras-carte.js';
import { AUGMETIQUES_CORE } from './donnees/protections-core.js';
import { AUGMETIQUES_MECHANICUS } from './donnees/protections-mechanicus.js';
import { AUGMETIQUES_MACHARIAN } from './donnees/protections-macharian.js';
import { AUGMETIQUES_INQUISITION } from './donnees/protections-inquisition.js';
import * as C from './campagne.js';
import { copierProfilPourReserve, POUVOIRS_CATALOGUE, PROTECTIONS_CATALOGUE, BESTIAIRE_CATALOGUE } from './donnees/catalogue.js';
import { seuilWarpDe } from './psychique.js';
import { seuilCorruptionDe } from './corruption.js';
import { rendrePanneauPsychique, rendreRelanceScroll, REQUETES_ZONES as RZ_PSY } from './ui-psychique.js';
import { navigationDomaines, actualiserDomaines, ouvrirDomaine, ciblesDomaines } from './ui-domaines.js';
import { rendrePanneauCorruption, rendreForgerAme, REQUETES_ZONES as RZ_COR } from './ui-corruption.js';
import { rendrePanneauMonture, rendrePanneauVehicules, instancierVehicule, prochainIdVehicule, REQUETES_ZONES as RZ_VEH } from './ui-vehicules-montures.js';
import { rendrePanneauCampagne, REQUETES_ZONES as RZ_CAMP, LIBELLE_JOURNAL_CAMPAGNE, texteEntreeJournalCampagne } from './ui-campagne.js';
import { rendreBibliotheque, REQUETES_ZONES as RZ_BIBLIO } from './ui-bibliotheque.js';
import { exigerConnexion } from '../js/core/connexion-requise.js';

/** Table fusionnée des 5 `REQUETES_ZONES` des sous-vues (POINT-9) : type de zone -> (dataset, etat) => requête. */
const REQUETES_ZONES = Object.freeze({ ...RZ_PSY, ...RZ_COR, ...RZ_VEH, ...RZ_BIBLIO, ...RZ_CAMP });
/** Types de zones propres à l'onglet Campagne : sondées par `sondeCampagne` sur `seance.etat.campagne`. */
const TYPES_CAMPAGNE = new Set(Object.keys(RZ_CAMP));

/** Libellés français des 4 options de règles (p. 314, IGG p. 50/79-83), éteintes par défaut. */
const LIBELLE_OPTION = Object.freeze({
  tirEnMelee: 'Tir en mêlée (p. 314)',
  resistanceEtats: 'Résistance aux états (p. 314)',
  possessionDemoniaque: 'Possession démoniaque (IGG p. 79-81)',
  marquesPhysiquesChaos: 'Marques physiques du Chaos (IGG p. 50)'
});
const OPTIONS_DEFAUT = Object.freeze({ tirEnMelee: false, resistanceEtats: false, possessionDemoniaque: false, marquesPhysiquesChaos: false });

// --- Recopie des champs dans les data-* des zones (POINT-9) : id du champ -> [id de la zone, attribut data-*] ---

/** Panneau Jouer : champs des sous-vues Psychique / Corruption / Montures vers leurs zones `data-zone-des`. */
const CHAMPS_ZONES_JOUER = Object.freeze({
  'psy-pouvoir': ['des-manifester', 'pouvoir'], 'psy-pousser': ['des-manifester', 'pousser'],
  'psy-bonusdr': ['des-manifester', 'bonusdr'], 'psy-avantages': ['des-manifester', 'avantages'], 'psy-desavantages': ['des-manifester', 'desavantages'],
  'psy-horscombat': ['des-purgation', 'horscombat'], 'psy-scroll': ['des-purgation', 'scroll'], 'psy-aide': ['des-purgation', 'aide'],
  'psy-subtle': ['des-purgation', 'subtle'], 'psy-relancesur': ['des-purgation', 'relancesur'],
  'abj-psyker': ['des-abjuration', 'id'], 'abj-abhor': ['des-abjuration', 'abhor'], 'abj-boon': ['des-abjuration', 'boon'],
  'abj-avantages': ['des-abjuration', 'avantages'], 'abj-desavantages': ['des-abjuration', 'desavantages'],
  'psykout-zone': ['des-psyk-out', 'zoneid'],
  'nullrod-cible': ['des-null-rod', 'cibleid'], 'nullrod-premiere': ['des-null-rod', 'premiere'],
  'buffer-maitre': ['des-warp-buffer', 'maitreid'], 'buffer-familier': ['des-warp-buffer', 'familierid'],
  'invocation-id': ['des-invocation', 'id'], 'invocation-dr': ['des-invocation', 'drajoute'],
  'corr-cible-expo': ['des-exposition', 'id'], 'corr-niveau': ['des-exposition', 'niveau'], 'corr-origine': ['des-exposition', 'origine'],
  'corr-nbaugmetiques': ['des-exposition', 'nbaugmetiques'], 'corr-bonusdr': ['des-exposition', 'bonusdr'],
  'corr-avantages': ['des-exposition', 'avantages'], 'corr-desavantages': ['des-exposition', 'desavantages'], 'corr-inspireddefiance': ['des-exposition', 'inspireddefiance'],
  'seuil-cible': ['des-test-seuil', 'id'], 'seuil-origine': ['des-test-seuil', 'origine'], 'seuil-competence': ['des-test-seuil', 'competence'],
  'seuil-taintedvessel': ['des-test-seuil', 'taintedvessel'],
  'seuil-mutationssubtiles': ['des-test-seuil', 'mutationssubtiles'], 'seuil-marqueschaos': ['des-test-seuil', 'marqueschaos'],
  'seuil-avantages': ['des-test-seuil', 'avantages'], 'seuil-desavantages': ['des-test-seuil', 'desavantages'],
  'rite-id': ['des-rite-binaire', 'id'], 'rite-competence': ['des-rite-binaire', 'competence'], 'rite-difficulte': ['des-rite-binaire', 'difficulte'],
  'rite-origineobjet': ['des-rite-binaire', 'origineobjet'], 'rite-avantages': ['des-rite-binaire', 'avantages'], 'rite-desavantages': ['des-rite-binaire', 'desavantages'],
  'noos-id': ['des-connexion-noosphere', 'id'], 'noos-avantages': ['des-connexion-noosphere', 'avantages'], 'noos-desavantages': ['des-connexion-noosphere', 'desavantages'],
  'duel-a': ['des-duel-noosphere', 'ida'], 'duel-b': ['des-duel-noosphere', 'idb'],
  'duel-avantagesa': ['des-duel-noosphere', 'avantagesa'], 'duel-desavantagesa': ['des-duel-noosphere', 'desavantagesa'],
  'duel-avantagesb': ['des-duel-noosphere', 'avantagesb'], 'duel-desavantagesb': ['des-duel-noosphere', 'desavantagesb'],
  'poss-id': ['des-initier-possession', 'id'], 'poss-demon': ['des-initier-possession', 'demon'], 'poss-bruledestin': ['des-initier-possession', 'bruledestin'],
  'poss-resister-id': ['des-resister-possession', 'id'], 'poss-avantages': ['des-resister-possession', 'avantages'], 'poss-desavantages': ['des-resister-possession', 'desavantages'],
  'poss-dechainer-id': ['des-dechainement-demon', 'id'], 'poss-choix': ['des-dechainement-demon', 'choix'],
  'poss-exorciser-id': ['des-exorcisme', 'id'], 'poss-progression': ['des-exorcisme', 'progression'], 'poss-drajoute': ['des-exorcisme', 'drajoute'],
  'lame-id': ['des-tirer-daemonblade', 'id'], 'lame-avantages': ['des-tirer-daemonblade', 'avantages'], 'lame-desavantages': ['des-tirer-daemonblade', 'desavantages'],
  'sanctity-id': ['des-fortify-sanctity', 'id'], 'sanctity-niveau': ['des-fortify-sanctity', 'niveau'], 'sanctity-competence': ['des-fortify-sanctity', 'competence'],
  'sanctity-avantages': ['des-fortify-sanctity', 'avantages'], 'sanctity-desavantages': ['des-fortify-sanctity', 'desavantages'],
  'thrall-cible': ['des-instinct-thrall', 'techthrallid'], 'thrall-type': ['des-instinct-thrall', 'type'], 'thrall-instinct': ['des-instinct-thrall', 'nouvelinstinct'],
  'familier-cible': ['des-entretien-familier', 'familierid'], 'familier-echecs': ['des-entretien-familier', 'echecsconsecutifs']
});

/** Panneau Campagne : champs vers leurs zones (types sondés par sondeCampagne). */
const CHAMPS_ZONES_CAMPAGNE = Object.freeze({
  'camp-evt-table': ['des-evenement-entre-missions', 'table'],
  'camp-act-activite': ['des-activite', 'activiteid'], 'camp-act-participant': ['des-activite', 'participant'],
  'camp-act-competence': ['des-activite', 'competence'], 'camp-act-seuil': ['des-activite', 'seuil'], 'camp-act-difficulte': ['des-activite', 'difficulte'],
  'camp-act-bonusdr': ['des-activite', 'bonusdr'], 'camp-act-avantages': ['des-activite', 'avantages'], 'camp-act-desavantages': ['des-activite', 'desavantages'],
  'camp-act-faction': ['des-activite', 'factionid'], 'camp-act-contactids': ['des-activite', 'contactids'],
  'camp-sub-participant': ['des-jauger-subtilite', 'participant'], 'camp-sub-competence': ['des-jauger-subtilite', 'competence'],
  'camp-sub-seuil': ['des-jauger-subtilite', 'seuil'], 'camp-sub-difficulte': ['des-jauger-subtilite', 'difficulte'],
  'camp-sub-bonusdr': ['des-jauger-subtilite', 'bonusdr'], 'camp-sub-avantages': ['des-jauger-subtilite', 'avantages'], 'camp-sub-desavantages': ['des-jauger-subtilite', 'desavantages'],
  'camp-req-participant': ['des-requisition', 'participant'], 'camp-req-faction': ['des-requisition', 'factionid'], 'camp-req-ressource': ['des-requisition', 'ressource'],
  'camp-req-patron': ['des-requisition', 'utiliserpatron'], 'camp-req-autorite': ['des-requisition', 'autoriteillimitee'], 'camp-req-contact': ['des-requisition', 'contactid'],
  'camp-req-competence': ['des-requisition', 'competence'], 'camp-req-seuil': ['des-requisition', 'seuil'], 'camp-req-difficulte': ['des-requisition', 'difficulte'],
  'camp-req-bonusdr': ['des-requisition', 'bonusdr'], 'camp-req-avantages': ['des-requisition', 'avantages'], 'camp-req-desavantages': ['des-requisition', 'desavantages'],
  'camp-deb-participant': ['des-debriefing', 'participant'], 'camp-deb-preuves': ['des-debriefing', 'nbpreuves'],
  'camp-deb-competence': ['des-debriefing', 'competence'], 'camp-deb-seuil': ['des-debriefing', 'seuil'], 'camp-deb-difficulte': ['des-debriefing', 'difficulte'],
  'camp-deb-bonusdr': ['des-debriefing', 'bonusdr'], 'camp-deb-avantages': ['des-debriefing', 'avantages'], 'camp-deb-desavantages': ['des-debriefing', 'desavantages'],
  'camp-table-mrg': ['des-table-mrg', 'table'], 'camp-table-iggj': ['des-table-inquisition-mj', 'table']
});

/** Champs d'un `fieldset.vehicule` : classe -> [préfixe de zone, attribut data-*]. */
const CHAMPS_VEHICULE = Object.freeze({
  'veh-degats': ['attaque', 'degats'], 'veh-face': ['attaque', 'face'], 'veh-type-attaque': ['attaque', 'type'],
  'veh-cible-id': ['eperonner', 'cibleid'], 'veh-cible-vehicule': ['eperonner', 'ciblevehiculeid'], 'veh-face-cible': ['eperonner', 'facecible'],
  'veh-technicien': ['reparer', 'technicienid'],
  'veh-bonus-critique': ['critique', 'bonus'], 'veh-face-critique': ['critique', 'face'],
  'veh-action': ['action', 'action'], 'veh-mrg-cible-id': ['action', 'cibleid'], 'veh-mrg-cible-vehicule': ['action', 'ciblevehiculeid'],
  'veh-mrg-arme': ['action', 'armeid'], 'veh-mrg-ausol': ['action', 'ausol'], 'veh-mrg-conducteur': ['action', 'conducteur'],
  'veh-ejection-occupant': ['ejection', 'occupantid'], 'veh-ejection-degats': ['ejection', 'degatsejection']
});
/** Préfixe de zone -> type `data-zone-des` des blocs d'un véhicule (p. 226-227, MRG p. 69-84). */
const PREFIXE_ZONE_VEHICULE = Object.freeze({
  attaque: 'attaque-vehicule', evasive: 'manoeuvre-evasive', eperonner: 'eperonner', reparer: 'reparer-vehicule',
  critique: 'critique-vehicule', action: 'action-vehicule', ejection: 'ejection'
});
/** « Personne » de l'action MRG : action -> clé data-* lue par `actionVehicule` (rencontre.js, p. 69-71). */
const CLE_PERSONNE_ACTION_MRG = Object.freeze({
  'abattre-aeronef': 'attaquantid', 'sauter-sur-vehicule': 'personnageid',
  'prendre-le-volant': 'nouveauconducteurid', 'utiliser-arme-vehicule': 'tireurid'
});

/** Boutons d'action des sous-vues -> id de leur zone de dés (requête lue dans REQUETES_ZONES). */
const BOUTON_ZONE = Object.freeze({
  manifester: 'des-manifester', purgation: 'des-purgation', abjurer: 'des-abjuration', 'psyk-out': 'des-psyk-out',
  'null-rod': 'des-null-rod', 'warp-buffer': 'des-warp-buffer', invocation: 'des-invocation',
  'exposer-corruption': 'des-exposition', 'tester-seuil': 'des-test-seuil', 'executer-rite': 'des-rite-binaire',
  'connecter-noosphere': 'des-connexion-noosphere', 'duel-noosphere': 'des-duel-noosphere',
  'initier-possession': 'des-initier-possession', 'resister-possession': 'des-resister-possession',
  'dechainer-demon': 'des-dechainement-demon', 'exorciser-demon': 'des-exorcisme',
  'tirer-daemonblade': 'des-tirer-daemonblade', 'fortify-sanctity': 'des-fortify-sanctity',
  'changer-instinct': 'des-instinct-thrall', 'entretien-familier': 'des-entretien-familier',
  'tirer-evenement': 'des-evenement-entre-missions', 'lancer-activite': 'des-activite', 'jauger-subtilite': 'des-jauger-subtilite',
  'lancer-requisition': 'des-requisition', 'lancer-debriefing': 'des-debriefing',
  'tirer-table-mrg': 'des-table-mrg', 'tirer-table-iggj': 'des-table-inquisition-mj'
});
/** Classe du bouton véhicule -> préfixe de sa zone de dés (dans le même fieldset.vehicule). */
const CLASSE_ZONE_VEHICULE = Object.freeze({
  'veh-attaquer': 'attaque', 'veh-evasive': 'evasive', 'veh-eperonner': 'eperonner', 'veh-reparer': 'reparer',
  'veh-critique': 'critique', 'veh-action-mrg': 'action', 'veh-ejection': 'ejection'
});

/** Libellés français des localisations d'armure (p. 211, 316). */
const LIBELLE_LOCALISATION = Object.freeze({ tete: 'Tête', bras: 'Bras', brasG: 'Bras G', brasD: 'Bras D', corps: 'Corps', jambe: 'Jambes', jambeG: 'Jambe G', jambeD: 'Jambe D' });
/** Libellés français des localisations de touche (p. 211). */
const LIBELLE_TOUCHE = Object.freeze({ tete: 'Tête', 'bras-g': 'Bras gauche', 'bras-d': 'Bras droit', 'jambe-g': 'Jambe gauche', 'jambe-d': 'Jambe droite', corps: 'Corps' });

const LIBELLE_KIND = { PJ: 'Personnages-joueurs', PNJ: 'PNJ / Bestiaire' };
const LIBELLE_CAMP = { pj: 'PJ', ennemi: 'ennemi', neutre: 'neutre' };
const LIBELLE_ROLE = { troupe: 'Troupe', elite: 'Élite', chef: 'Chef' };
const LIBELLE_PORTEE = { immediate: 'Immédiate', courte: 'Courte', moyenne: 'Moyenne', longue: 'Longue', extreme: 'Extrême' };
const LIBELLE_TAILLE = { minuscule: 'Minuscule', petite: 'Petite', moyenne: 'Moyenne', grande: 'Grande', enorme: 'Énorme', monstrueuse: 'Monstrueuse' };
const LIBELLE_VITESSE = { lente: 'Lente', normale: 'Normale', rapide: 'Rapide' };
const LIBELLE_TYPE_ARME = { melee: 'Mêlée', tir: 'Tir' };
const LIBELLE_ETAT = Object.fromEntries(ETATS.map(e => [e.id, e.libelle]));
// RV8 : la page (p. 220) est portée par le libellé « Effet » / « Brûler », pour que la liste se lise en entier.
const LIBELLE_EFFET_DESTIN = {
  relancer: 'Relancer le dernier test', avantage: 'Avantage au prochain test',
  plus1DR: '+1 DR au dernier test', agirPremier: 'Agir en premier ce round',
  ignorerCritiques: 'Ignorer les critiques', retirerEtat: 'Retirer une condition'
};
const LIBELLE_EFFET_BRULE = {
  survie: 'Vivre un autre jour', eviterDegats: 'L’Empereur vous protège',
  pourEmpereur: 'Pour l’Empereur : résultat choisi', renverserCours: 'Renverser le cours : +1 Supériorité'
};
const LIBELLE_COUVERT = { leger: 'Léger (+2, p. 204)', moyen: 'Moyen (+4, p. 204)', lourd: 'Lourd (+6, p. 204)' };
const LIBELLE_DEFENSE_MELEE = { opposition: 'Opposition (Mêlée, p. 211)', esquive: 'Esquive (Réflexes, p. 211)', aucune: 'Aucune (p. 211)' };
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Traits d’arme saisis en texte (« burst, penetrating 2, inflict sonne ») -> `[{ id, valeur? }]`. */
function lireTraits(texte) {
  return String(texte ?? '').split(',').map(t => t.trim()).filter(Boolean).map(t => {
    const m = t.match(/^(\S+)(?:\s+(.+))?$/);
    const id = m[1].toLowerCase();
    const brut = m[2]?.trim();
    if (brut === undefined) return { id };
    return { id, valeur: /^-?\d+$/.test(brut) ? Number(brut) : brut };
  });
}
const ecrireTraits = traits => (traits ?? []).map(t => (t.valeur !== undefined ? `${t.id} ${t.valeur}` : t.id)).join(', ');

function lancerInterface() {
  const $ = sel => document.querySelector(sel);
  const ui = { onglet: 'preparer', edition: null, compo: {}, zones: null, surprise: '', superiorite: 0, filtreRound: 'tous', versions: false,
    options: { ...OPTIONS_DEFAUT }, biblio: {} };
  let seance = null;
  let carte = null;
  let auras = null;
  let delaiMessage = null;

  // --- Messages -------------------------------------------------------------------------------------------------------

  function message(texte, type = 'info') {
    const el = $('#message');
    el.textContent = texte;
    el.dataset.type = type;
    el.hidden = false;
    clearTimeout(delaiMessage);
    delaiMessage = setTimeout(() => { el.hidden = true; }, type === 'erreur' ? 9000 : 5000);
  }

  // --- Dés : saisis par le MJ dans chaque action, avec un bouton « Lancer » à côté de chaque case ---------------------
  // Même convention que Cthulhu (cthulhu/app.js ajouterBoutonsLancer, repris de js/ui/dice-buttons.js) : chaque
  // case de dé `input[data-champ-des]` (attribut `data-des="<expr>"`) est vide par défaut ; le bouton « Lancer »
  // juste à côté écrit la valeur tirée par `tirerCase` puis déclenche `input` + `change`, sans jamais valider
  // l'action. Aucune bascule saisie/hasard, aucun tirage automatique sur case vide.

  function ajouterBoutonsLancer(root) {
    for (const input of root?.querySelectorAll?.('input[data-champ-des]') || []) {
      if (input.dataset.boutonLancer) continue;
      const des = input.dataset.des || (input.dataset.champDes === 'd100' ? 'd100' : '');
      if (!des) continue;
      input.dataset.boutonLancer = '1';
      const libelle = (input.getAttribute('aria-label') || input.closest('label')?.textContent || input.placeholder || '').trim();
      const bouton = document.createElement('button');
      bouton.type = 'button';
      bouton.className = 'bouton-lancer';
      bouton.textContent = 'Lancer';
      bouton.disabled = input.disabled;
      bouton.setAttribute('aria-label', `Lancer (${des})`);
      bouton.title = libelle;
      bouton.addEventListener('click', () => {
        input.value = String(tirerCase(des));
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      input.insertAdjacentElement('afterend', bouton);
    }
  }

  /** Ids des champs de dés consommés par la dernière action réussie : vidés au rendu suivant. */
  const champsAVider = new Set();

  /**
   * Lit et valide une liste de champs de saisie. `champs` : `[{ sel, id, type: 'd100' | 'lancer', libelle }]` ;
   * `type` dit dans quelle file va la valeur (les d100 d'abord, dans l'ordre des champs, comme le moteur les
   * demande). Toute case vide ou invalide bloque l'action : `{ ok: false, el, message }`, message en français.
   */
  function lireChamps(champs) {
    const d100 = [], lancers = [];
    for (const c of champs) {
      const el = document.querySelector(c.sel);
      if (!el) return { ok: false, el: null, message: `${c.libelle} : champ de saisie introuvable.` };
      const r = validerEntier(el.value, c.type === 'd100'
        ? { min: 1, max: 100, libelle: c.libelle }
        : { min: 0, max: Infinity, libelle: c.libelle });
      if (!r.ok) return { ok: false, el, message: r.message };
      (c.type === 'd100' ? d100 : lancers).push(r.valeur);
    }
    return { ok: true, d100, lancers };
  }

  /** Influence d'un Contact saisie : 0 est une valeur légale ; seule une case vide vaut 1 (défaut). */
  function lireInfluenceContact() {
    const brut = String($('#camp-contact-influence')?.value ?? '').trim();
    if (brut === '') return 1;
    const n = Number(brut);
    return Number.isFinite(n) ? n : 1;
  }

  /** Refus de validation : message en français, `aria-invalid` et focus sur le premier champ en défaut, aucun tirage. */
  function bloquerSaisie(el, texte) {
    for (const e of document.querySelectorAll('[aria-invalid="true"]')) e.removeAttribute('aria-invalid');
    $('#refus-de')?.remove();
    const zone = el?.closest('#panneau-jouer [data-zone-des]');
    if (zone) {
      const domaine = zone.closest('details.domaine');
      if (domaine) domaine.open = true;
      const motif = document.createElement('span');
      motif.id = 'refus-de';
      motif.textContent = texte;
      zone.append(motif);
    }
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    message(texte, 'erreur');
  }

  /** Les champs identifiés d'une zone gardent leur valeur d'un rendu à l'autre (cible, mode, dés saisis…). */
  function garderChamps(zone) {
    const valeurs = new Map();
    for (const el of zone.querySelectorAll('[id]')) {
      if (el.matches('input[type=checkbox]')) valeurs.set(el.id, el.checked);
      else if (el.matches('select[multiple]')) valeurs.set(el.id, [...el.selectedOptions].map(o => o.value).join(','));
      else if (el.matches('input, select, textarea')) valeurs.set(el.id, el.value);
    }
    // L'ajout d'un dé ne doit pas décaler les champs suivants du véhicule.
    for (const fs of zone.querySelectorAll('fieldset.vehicule[data-vehicule-id]')) {
      const vid = fs.dataset.vehiculeId;
      fs.querySelectorAll('input:not([data-champ-des]), select').forEach((el, i) => {
        const cls = [...el.classList].find(c => c.startsWith('veh-'));
        if (cls) valeurs.set(`veh:${vid}:${i}:${cls}`, el.matches('input[type=checkbox]') ? el.checked : el.value);
      });
    }
    // Bibliothèque : les compteurs « × N » n'ont pas d'id, gardés par data-biblio-n-profil (I31d).
    for (const el of zone.querySelectorAll('[data-biblio-n-profil]')) valeurs.set('biblio-n:' + el.dataset.biblioNProfil, el.value);
    return valeurs;
  }
  function rendreChamps(zone, valeurs) {
    for (const [id, valeur] of valeurs) {
      if (id.startsWith('biblio-n:')) {
        const el = zone.querySelector(`[data-biblio-n-profil="${CSS.escape(id.slice(9))}"]`);
        if (el) el.value = valeur;
        continue;
      }
      if (id.startsWith('veh:')) {
        const [, vid, i, cls] = id.split(':');
        const fs = zone.querySelector(`fieldset.vehicule[data-vehicule-id="${CSS.escape(vid)}"]`);
        const el = fs?.querySelectorAll('input:not([data-champ-des]), select')[Number(i)];
        if (!el || ![...el.classList].includes(cls)) continue;
        if (el.matches('select') && ![...el.options].some(o => o.value === valeur)) continue;
        if (el.matches('input[type=checkbox]')) el.checked = valeur; else el.value = valeur;
        recopierChampZone(el); // RV4 : la valeur restaurée est aussi recopiée dans le data-* de sa zone
        continue;
      }
      const el = zone.querySelector(`#${CSS.escape(id)}`);
      if (!el) continue;
      if (el.matches('input[type=checkbox]')) el.checked = valeur;
      else if (el.matches('select[multiple]')) { for (const o of el.options) o.selected = String(valeur ?? '').split(',').includes(o.value); }
      else if (el.matches('select')) { if ([...el.options].some(o => o.value === valeur || o.text === valeur)) el.value = valeur; }
      else el.value = valeur;
      recopierChampZone(el); // RV4 : l'écran et la zone de dés disent toujours la même chose (ex. data-pousser, data-scroll)
    }
  }

  /** Recopie un champ saisi dans le `data-*` de sa zone (tables POINT-9) avant de re-sonder les dés. */
  function recopierChampZone(el) {
    const panneau = el.closest('#panneau-jouer, #panneau-campagne');
    if (!panneau) return;
    const fs = el.closest('fieldset.vehicule[data-vehicule-id]');
    if (fs && panneau.id === 'panneau-jouer') {
      const setZone = (prefixe, attr, valeur) => {
        const zone = fs.querySelector(`[data-zone-des="${PREFIXE_ZONE_VEHICULE[prefixe]}"]`);
        if (zone) zone.dataset[attr] = valeur;
      };
      const cls = [...el.classList].find(c => CHAMPS_VEHICULE[c]);
      if (cls) {
        const [prefixe, attr] = CHAMPS_VEHICULE[cls];
        setZone(prefixe, attr, el.matches('input[type=checkbox]') ? (el.checked ? '1' : '0') : (el.value ?? ''));
      }
      if (el.classList.contains('veh-choix-reparation')) {
        setZone('reparer', 'choix', [...fs.querySelectorAll('.veh-choix-reparation:checked')].map(c => c.value).join(','));
      }
      if (el.classList.contains('veh-action') || el.classList.contains('veh-mrg-personne')) {
        // « Personne » de l'action MRG : la clé data-* dépend de l'action choisie (p. 69-71).
        const cle = CLE_PERSONNE_ACTION_MRG[fs.querySelector('.veh-action')?.value ?? ''] ?? null;
        for (const k of Object.values(CLE_PERSONNE_ACTION_MRG)) setZone('action', k, '');
        if (cle) setZone('action', cle, fs.querySelector('.veh-mrg-personne')?.value ?? '');
      }
      return;
    }
    // Anti-psychique : cases cochées + relais, agrégés en liste séparée par des virgules (IPG p. 78-108).
    if (panneau.id === 'panneau-jouer' && el.id.startsWith('psy-antipsy-')) {
      const zone = panneau.querySelector('#des-manifester');
      if (zone) {
        const coches = [...panneau.querySelectorAll('.antipsy input[type=checkbox]:checked')].map(c => c.value);
        const relais = panneau.querySelector('#psy-antipsy-relais')?.value ?? '';
        if (relais) coches.push(relais);
        zone.dataset.antipsy = coches.join(',');
      }
      return;
    }
    const table = panneau.id === 'panneau-jouer' ? CHAMPS_ZONES_JOUER : CHAMPS_ZONES_CAMPAGNE;
    const entry = table[el.id];
    if (!entry) return;
    const zone = panneau.querySelector('#' + CSS.escape(entry[0]));
    if (!zone) return;
    // Liste multiple (ex. contacts choisis) : valeurs cochées jointes par des virgules en interne.
    zone.dataset[entry[1]] = el.matches('input[type=checkbox]') ? (el.checked ? '1' : '0')
      : el.matches('select[multiple]') ? [...el.selectedOptions].map(o => o.value).join(',')
      : (el.value ?? '');
  }

  // --- Actions --------------------------------------------------------------------------------------------------------

  const rencontre = () => seance.etat.rencontre;

  /** Toute modification d'état passe par `seance.agir` (historique + sauvegarde) ; l'erreur éventuelle s'affiche. */
  function agir(type, fn, opts = {}) {
    const r = seance.agir(type, fn, opts.des ?? null);
    if (r.erreur) message(`Impossible : ${r.erreur.message}`, 'erreur');
    if (opts.avantRendre) opts.avantRendre(r);
    rendre();
    return r;
  }

  /** Action sur la rencontre en cours ; une ligne d'erreur ajoutée au journal par le moteur s'affiche aussi en message. */
  function jouer(type, fn, des = null, opts = {}) {
    const avant = rencontre().journal.length;
    const rencontreAvant = rencontre(); // contrat §9.3 : l'attaque finalisée se lit en comparant avant/après l'action
    const r = agir(type, (etat, d) => {
      const suivante = fn(etat.rencontre, d);
      return suivante === etat.rencontre ? etat : { ...etat, rencontre: suivante };
    }, { ...opts, des,
      avantRendre: res => {
        opts.avantRendre?.(res);
        // contrat §9.3 : fx.attack part ici, avant le rendre() (agir appelle avantRendre avant rendre) et son token.state
        if (res.change) carte?.apresAction?.(rencontreAvant, rencontre());
      }
    });
    const derniere = rencontre().journal.at(-1);
    if (r.change && derniere?.type === 'erreur' && rencontre().journal.length > avant) message(derniere.texte, 'erreur');
    return r;
  }

  /**
   * Action du moteur avec les dés saisis. `champs` est lu et validé avant tout appel à `seance.agir` (case vide ou
   * invalide → refus, aucune action, aucun tirage) puis joué avec un `fournisseurStrict` : si le moteur demande un dé
   * qui n'a pas été saisi, il lève et le message d'erreur français s'affiche, sans tirer au hasard. Les champs
   * consommés sont vidés au rendu suivant si l'action réussit.
   */
  function jouerSaisi(type, fn, champs, opts = {}) {
    const lu = lireChamps(champs);
    if (!lu.ok) { bloquerSaisie(lu.el, lu.message); return { change: false, erreur: null }; }
    const des = fournisseurStrict({ d100: lu.d100, lancers: lu.lancers });
    return jouer(type, fn, des, {
      ...opts,
      avantRendre: r => { if (r.change) for (const c of champs) if (c.id) champsAVider.add(c.id); }
    });
  }

  /**
   * Action de campagne avec dés saisis, sur le modèle de `jouerSaisi` — mais SANS passer par
   * `jouer()` (qui lit `rencontre().journal` et planterait sans rencontre). Le retour du moteur est
   * normalisé `res.campagne ?? res`. Les tables MRG / Inquisition MJ ne prennent pas la campagne :
   * leur résultat est affiché en message, rien n'est écrit dans l'état.
   */
  function jouerCampagneSaisi(type, fn, champs, requete = null) {
    const lu = lireChamps(champs);
    if (!lu.ok) { bloquerSaisie(lu.el, lu.message); return { change: false, erreur: null }; }
    const des = fournisseurStrict({ d100: lu.d100, lancers: lu.lancers });
    if (requete && (requete.action === 'tirerTableMRG' || requete.action === 'tirerTableInquisitionMJ')) {
      let res = null;
      try { res = fn(seance.etat.campagne ?? C.creerCampagne(), des); }
      catch (erreur) { message(`Impossible : ${erreur.message}`, 'erreur'); return { change: false, erreur }; }
      const entree = res?.entree ?? res ?? null;
      const nomTable = requete.params?.nomTable ?? '';
      message(`${requete.action === 'tirerTableMRG' ? 'Table MRG' : 'Table Inquisition MJ'} « ${nomTable} » : ${entree?.nom ?? JSON.stringify(entree)}${entree?.jet !== undefined ? ` (jet ${entree.jet})` : ''}${entree?.page ? `, p. ${entree.page}` : ''}.`, 'info');
      for (const c of champs) if (c.id) champsAVider.add(c.id);
      rendre();
      return { change: false, erreur: null };
    }
    return agir(type, (etat, d) => {
      const camp = etat.campagne ?? C.creerCampagne();
      const res = fn(camp, d);
      const suivante = (res && res.campagne !== undefined) ? res.campagne : res;
      return suivante === camp ? etat : { ...etat, campagne: suivante };
    }, { des, avantRendre: r => { if (r.change) for (const c of champs) if (c.id) champsAVider.add(c.id); } });
  }

  /** Double-clic de confirmation (comme cthulhu/app.js) : le premier clic arme le bouton, le second exécute. */
  const confirmer = (bouton, texte, action) => {
    if (bouton.dataset.confirmer !== '1') {
      bouton.dataset.confirmer = '1';
      bouton.dataset.libelle = bouton.textContent;
      bouton.textContent = texte;
      return;
    }
    bouton.dataset.confirmer = '';
    bouton.textContent = bouton.dataset.libelle;
    action();
  };

  // --- Rendu : préparer -----------------------------------------------------------------------------------------------

  /** Zones configurées pour la rencontre (défaut : une seule zone). */
  const zonesActuelles = () => ui.zones ?? [{ id: 'zone-1', nom: 'Zone 1', traits: [] }];

  /** Suivi d'un PJ dans la liste : Blessures, Critiques, Destin et états (p. 88, 214-215, 220, 356-357). */
  function etatDuSuivi(p, d) {
    const s = p.suivi;
    if (!s) return '<small>neuf</small>';
    const etats = (s.etats ?? []).map(e => `${LIBELLE_ETAT[e.id] ?? e.id}${e.niveau === 'majeur' ? ' (majeur)' : ''}`).join(', ');
    return `<small>Blessures ${s.blessures ?? 0}/${d.blessuresMax} · Critiques ${(s.critiques ?? []).length}/${d.critiquesMax} · Destin ${s.destin ?? 0}/${s.destinBrule ?? 0}${etats ? ` · ${esc(etats)}` : ''}</small>`;
  }

  /** Le MJ corrige le Destin qui reste à un PJ entre deux rencontres ; pendant la sienne, c'est elle qui fait foi. */
  function correctionDuDestin(p) {
    if (!p.suivi || seance.etat.rencontre?.participants.some(x => x.profilId === p.id)) return '';
    return `<details class="corriger-suivi"><summary>Corriger le Destin de ${esc(p.nom)}</summary>
      <label>Destin restant <input type="number" min="0" max="${destinDisponible(p)}" data-suivi="destin" value="${p.suivi.destin ?? 0}"></label>
      <button type="button" data-action="corriger-destin" data-id="${esc(p.id)}">Enregistrer le Destin</button></details>`;
  }

  function ligneProfil(p) {
    const d = valeursDerivees(p);
    const c = ui.compo[p.id] ?? { n: 0, zoneId: null };
    const zones = zonesActuelles();
    const zoneSel = `<label>Zone <select data-compo-zone="${esc(p.id)}" aria-label="Zone initiale de ${esc(p.nom)}">${zones.map(z => `<option value="${esc(z.id)}"${(c.zoneId ?? zones[0].id) === z.id ? ' selected' : ''}>${esc(z.nom)}</option>`).join('')}</select></label>`;
    const compo = p.kind === 'PJ'
      ? `<label><input type="checkbox" data-compo="${esc(p.id)}"${c.n ? ' checked' : ''}> dans la rencontre</label>${zoneSel}`
      : `<label>× <input type="number" min="0" max="9" value="${c.n}" data-compo="${esc(p.id)}" aria-label="Nombre de ${esc(p.nom)} dans la rencontre"></label>${zoneSel}`;
    const role = p.role ? LIBELLE_ROLE[p.role] : '';
    const profil = `<strong>${esc(p.nom)}</strong>${p.source ? `<br><small>${esc(p.source)}</small>` : ''}<br><small>${[role, LIBELLE_TAILLE[p.taille] ?? p.taille, LIBELLE_VITESSE[p.vitesse] ?? p.vitesse].filter(Boolean).join(' · ')}</small>${p.kind === 'PJ' ? `<br>${etatDuSuivi(p, d)}${correctionDuDestin(p)}` : ''}`;
    const armure = typeof d.armure === 'number' ? String(d.armure) : Object.entries(d.armure ?? {}).map(([k, v]) => `${LIBELLE_LOCALISATION[k] ?? k} ${v}`).join(', ');
    const armes = (p.armes ?? []).map(id => seance.etat.reserve.armes[id]?.nom ?? id).join(', ');
    const valeurs = `<small>Blessures ${d.blessuresMax} · Critiques ${d.critiquesMax} · Init ${d.initiative} · Armure ${esc(armure)}${p.resolution !== null && p.resolution !== undefined ? ` · Résolution ${p.resolution}` : ''}${armes ? ` · ${esc(armes)}` : ''}</small>`;
    return `<tr class="camp-${participantCamp({ camp: p.camp, kind: p.kind })}" data-profil="${esc(p.id)}">
      <td class="compo">${compo}</td>
      <td>${profil}</td>
      <td>${valeurs}</td>
      <td class="actions"><button type="button" data-action="modifier-profil" data-id="${esc(p.id)}">Modifier</button>
        <button type="button" data-action="supprimer-profil" data-id="${esc(p.id)}">Supprimer</button></td>
    </tr>`;
  }

  /** Augmétiques du catalogue, groupées par livre (décision MJ RV7) : nom français, anglais en infobulle, page. */
  const AUGMETIQUES_PAR_LIVRE = (() => {
    const livres = new Map();
    for (const a of [AUGMETIQUES_CORE, AUGMETIQUES_MECHANICUS, AUGMETIQUES_MACHARIAN, AUGMETIQUES_INQUISITION].flat()) {
      const [, livre, page] = /^(.*?)(?:\s+p\.\s*(\d+).*)?$/.exec(String(a.source ?? 'Autre')) ?? [];
      if (!livres.has(livre)) livres.set(livre, []);
      livres.get(livre).push({ id: a.id, nom: a.nom, nomEn: a.nomEn ?? '', page: page ?? '' });
    }
    return [...livres].map(([livre, augmetiques]) => ({ livre, augmetiques }));
  })();

  const champsForce = PROTECTIONS_CATALOGUE.filter(x => x.protection != null && x.overload != null);
  const boucliers = PROTECTIONS_CATALOGUE.filter(x => (x.bouclierRating ?? 0) > 0 && !(x.localisations ?? []).length);
  const augmetiques = AUGMETIQUES_PAR_LIVRE.flatMap(g => g.augmetiques);

  function formulaireProfil(reserve) {
    const p = ui.edition.id ? trouverProfil(reserve, ui.edition.id) : null;
    const nombre = (nom, valeur) => `<label>${nom} <input type="number" min="0" max="999" name="carac-${nom}" value="${valeur ?? ''}"></label>`;
    const options = (liste, choisi, libelles) => liste.map(v => `<option value="${esc(v)}"${choisi === v ? ' selected' : ''}>${libelles[v] ?? v}</option>`).join('');
    const armureGlobale = typeof p?.armure === 'number' ? p.armure : '';
    const loc = typeof p?.armure === 'object' && p.armure !== null ? p.armure : {};
    const locChamp = cle => `<label>${LIBELLE_LOCALISATION[cle] ?? cle} <input type="number" min="0" name="armure-${cle}" value="${loc[cle] ?? ''}"></label>`;
    const armesCases = Object.values(reserve.armes).map(a => `<label><input type="checkbox" name="armes" value="${esc(a.id)}"${p?.armes?.includes(a.id) ? ' checked' : ''}> ${esc(a.nom)}</label>`).join('');
    return `<form id="form-profil" class="formulaire" aria-label="${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}">
      <h3>${p ? `Modifier ${esc(p.nom)}` : 'Nouveau profil'}</h3>
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(p?.nom)}"></label>
        <label>Type ${p?.kind === 'PJ'
          ? '<input name="kind" value="PJ" readonly>'
          : `<select name="kind">${KINDS.map(k => `<option value="${k}"${(p?.kind ?? 'PJ') === k ? ' selected' : ''}>${k}</option>`).join('')}</select>`}</label>
        <label>Rôle <select name="role"><option value="">aucun</option>${ROLES_PNJ.map(r => `<option value="${r}"${p?.role === r ? ' selected' : ''}>${LIBELLE_ROLE[r]}</option>`).join('')}</select></label>
        <label>Camp <select name="camp">${CAMPS.map(k => `<option value="${k}"${(p?.camp ?? 'pj') === k ? ' selected' : ''}>${LIBELLE_CAMP[k]}</option>`).join('')}</select></label>
        <label>Taille <select name="taille">${options(TAILLES, p?.taille ?? 'moyenne', LIBELLE_TAILLE)}</select></label>
        <label>Vitesse <select name="vitesse">${options(VITESSES, p?.vitesse ?? 'normale', LIBELLE_VITESSE)}</select></label>
      </div>
      <fieldset><legend>Caractéristiques (p. 50)</legend>${CARACS.map(c => nombre(c, p ? p.carac[c] : '')).join('')}</fieldset>
      <p id="derives" class="derives" aria-live="polite"></p>
      <label class="large">Compétences, une par ligne (« Mêlée 40 »)<textarea name="competences" rows="5">${esc(ecrireCompetences(p?.competences))}</textarea></label>
      <div class="champs">
        <label>Armure globale <input type="number" min="0" name="armure" value="${armureGlobale}"></label>
      </div>
      <fieldset><legend>Armure par localisation (optionnel, p. 211, 316)</legend>
        ${['tete', 'brasG', 'brasD', 'corps', 'jambeG', 'jambeD'].map(locChamp).join('')}
      </fieldset>
      <fieldset><legend>Armes équipées</legend>${armesCases || '<small>Aucune arme dans la réserve.</small>'}</fieldset>
      <fieldset id="profil-augmetiques"><legend>Augmétiques (nom anglais en infobulle)</legend>
        ${AUGMETIQUES_PAR_LIVRE.map(g => '<div class="groupe-augmetiques"><strong>' + esc(g.livre) + '</strong> ' + g.augmetiques.map(a =>
          '<label title="' + esc(a.nomEn) + '"><input type="checkbox" name="augmetiques" value="' + esc(a.id) + '"' + (p?.augmetiques?.includes(a.id) ? ' checked' : '') + '> ' + esc(a.nom) + (a.page ? ' (p. ' + esc(a.page) + ')' : '') + '</label>').join('') + '</div>').join('')}
      </fieldset>
      <fieldset><legend>Psyker (p. 161-166)</legend>
        <label><input type="checkbox" name="psyker"${p?.psyker ? ' checked' : ''}> Psyker</label>
        <label><input type="checkbox" name="psyker-assermente"${p?.psyker?.assermente ? ' checked' : ''}> Assermenté (p. 161)</label>
        <label>Bonus de Seuil Warp <input type="number" min="0" max="9" name="psyker-seuil" value="${p?.psyker?.seuilWarpBonus ?? ''}"></label>
        <label class="large">Pouvoirs du catalogue <select name="psyker-pouvoirs" multiple size="6" aria-label="Pouvoirs psychiques">${POUVOIRS_CATALOGUE.map(pv => `<option value="${esc(pv.id)}"${p?.psyker?.pouvoirs?.includes(pv.id) ? ' selected' : ''}>${esc(pv.nom)} (Indice Warp ${pv.warpRating ?? 0})</option>`).join('')}</select></label>
      </fieldset>
      <fieldset><legend>Champ de force et bouclier (p. 141-142)</legend>
        ${(() => {
          // Une protection propre à la fiche (Rosarius, réfraction hors catalogue…) reste sélectionnée
          // et le MJ peut toujours choisir « aucun » ou une autre protection.
          const propre = libelle => '<option value="du-profil" selected>' + esc(libelle) + ' (du profil)</option>';
          const champPropre = p?.champForce && !champsForce.some(c => c.id === p.champForce.id);
          const memeBouclier = b => b.nom === p?.bouclier?.nom && b.bouclierRating === p.bouclier.rating;
          const bouclierPropre = p?.bouclier && !boucliers.some(memeBouclier);
          return '<label>Champ de force <select name="champForce"><option value="">aucun</option>' +
            (champPropre ? propre(p.champForce.nom || p.champForce.id || 'Champ de force') : '') +
            champsForce.map(c => `<option value="${esc(c.id)}"${p?.champForce?.id === c.id ? ' selected' : ''}>${esc(c.nom)} (${esc(c.protection)}, surcharge ${c.overload}, ${esc(c.source ?? '')})</option>`).join('') + '</select></label>' +
            '<label>Bouclier <select name="bouclier"><option value="">aucun</option>' +
            (bouclierPropre ? propre(p.bouclier.nom || 'Bouclier') : '') +
            boucliers.map(b => `<option value="${esc(b.id)}"${memeBouclier(b) ? ' selected' : ''}>${esc(b.nom)} (Bouclier ${b.bouclierRating}, p. 141-142)</option>`).join('') + '</select></label>' +
            '<label><input type="checkbox" name="rouleauConsacre"' + (p?.rouleauConsacre ? ' checked' : '') + '> Rouleau consacré (relance Phénomènes/Périls du Warp, IPG p. 95)</label>';
        })()}
      </fieldset>
      <div class="champs">
        <label>Résolution <input type="number" min="0" name="resolution" value="${p?.resolution ?? ''}"></label>
        <label>Destin max <input type="number" min="0" name="destinMax" value="${p?.destinMax ?? ''}"></label>
        <label>Blessures max fixe <input type="number" min="0" name="blessuresMaxFixe" value="${p?.blessuresMaxFixe ?? ''}"></label>
        <label>Critiques max fixes <input type="number" min="0" name="critiquesMaxFixe" value="${p?.critiquesMaxFixe ?? ''}"></label>
        <label>Initiative fixe <input type="number" min="0" name="initiativeFixe" value="${p?.initiativeFixe ?? ''}"></label>
        <label>Image (maps/tokens/…) <input type="text" name="image" value="${esc(p?.image)}"></label>
      </div>
      <label class="large">Traits <textarea name="traitsTexte" rows="2">${esc(p?.traitsTexte)}</textarea></label>
      <label class="large">Notes <textarea name="notes" rows="2">${esc(p?.notes)}</textarea></label>
      <label>Source <input type="text" name="source" value="${esc(p?.source)}" placeholder="Livre de base p. …"></label>
      <p><button type="submit" class="principal">${p ? 'Enregistrer' : 'Créer le profil'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  /** L'armure saisie : objet localisé si au moins une localisation est renseignée, sinon le nombre global. */
  function lireArmure(f, ancienne) {
    const loc = {};
    for (const cle of ['tete', 'brasG', 'brasD', 'corps', 'jambeG', 'jambeD']) {
      const v = String(f.get(`armure-${cle}`) ?? '').trim();
      if (v !== '') loc[cle] = v;
    }
    const globale = String(f.get('armure') ?? '').trim();
    // Les anciens profils peuvent aussi donner une valeur commune aux deux bras ou aux deux jambes.
    if (!globale || Object.keys(loc).length) {
      for (const cle of ['bras', 'jambe']) if (ancienne?.[cle] != null) loc[cle] = ancienne[cle];
    }
    if (Object.keys(loc).length) return loc;
    return globale === '' ? 0 : Number(globale); // nombre, sinon profils.js efface l'armure globale
  }

  function lireFormulaireProfil(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const ancien = ui.edition.id ? trouverProfil(seance.etat.reserve, ui.edition.id) : null;
    // Les cases sont présentées dans l’ordre du catalogue. Garder l’ordre de la fiche et les
    // valeurs non proposées, retirer les valeurs décochées et ajouter les nouvelles à la fin.
    const selection = (nom, precedents = [], choix) => {
      const coches = f.getAll(nom).map(String);
      const gardes = precedents.filter(id => coches.includes(id) || !choix.some(c => c.id === id));
      return gardes.concat(coches.filter(id => !precedents.includes(id)));
    };
    const champ = champsForce.find(c => c.id === texte('champForce'));
    const bouclier = boucliers.find(b => b.id === texte('bouclier'));
    return {
      ...ancien, // Tech-thrall, familier, monture liée… ne sont pas des champs du formulaire.
      nom: texte('nom'), kind: texte('kind'), role: texte('role') || null, camp: texte('camp'),
      taille: texte('taille'), vitesse: texte('vitesse'),
      carac: Object.fromEntries(CARACS.map(c => [c, f.get(`carac-${c}`)])),
      competences: lireCompetences(f.get('competences')),
      armure: lireArmure(f, ancien?.armure),
      armes: selection('armes', ancien?.armes, Object.values(seance.etat.reserve.armes)),
      augmetiques: selection('augmetiques', ancien?.augmetiques, augmetiques),
      resolution: f.get('resolution'), destinMax: f.get('destinMax'),
      blessuresMaxFixe: f.get('blessuresMaxFixe'), critiquesMaxFixe: f.get('critiquesMaxFixe'), initiativeFixe: f.get('initiativeFixe'),
      image: texte('image') || null, traitsTexte: texte('traitsTexte'), notes: texte('notes'), source: texte('source'),
      psyker: f.get('psyker') === 'on'
        ? { assermente: f.get('psyker-assermente') === 'on', seuilWarpBonus: f.get('psyker-seuil'), pouvoirs: selection('psyker-pouvoirs', ancien?.psyker?.pouvoirs, POUVOIRS_CATALOGUE) }
        : null,
      // Un champ inchangé conserve aussi ses valeurs imprimées et son état (actif, hors service).
      champForce: texte('champForce') === 'du-profil' || (champ && champ.id === ancien?.champForce?.id)
        ? ancien.champForce
        : champ ? { id: champ.id, nom: champ.nom, protection: champ.protection, overload: champ.overload, actif: true, horsService: false } : null,
      bouclier: texte('bouclier') === 'du-profil' ? ancien.bouclier
        : bouclier ? { nom: bouclier.nom, rating: bouclier.bouclierRating } : null,
      rouleauConsacre: f.get('rouleauConsacre') === 'on' // IPG p. 95 ; case absente -> false
    };
  }

  function majDerives() {
    const form = $('#form-profil');
    const cible = $('#derives');
    if (!form || !cible) return;
    try {
      const p = normaliserProfil(lireFormulaireProfil(form));
      if (!CARACS.every(c => Number.isFinite(p.carac[c]))) { cible.textContent = 'Renseignez les neuf caractéristiques pour voir les valeurs dérivées.'; return; }
      const d = valeursDerivees(p);
      cible.textContent = `Dérivées : Blessures max ${d.blessuresMax} · Critiques max ${d.critiquesMax} · Initiative ${d.initiative} (p. 88).`;
    } catch { cible.textContent = ''; }
  }

  function enregistrerProfil(form) {
    let donnees;
    try { donnees = lireFormulaireProfil(form); } catch (erreur) { return message(erreur.message, 'erreur'); }
    const id = ui.edition.id;
    const r = agir(id ? 'profil-modifie' : 'profil-cree', etat => ({ ...etat,
      reserve: id ? remplacerProfil(etat.reserve, id, donnees) : ajouterProfil(etat.reserve, donnees) }));
    if (r.change) { ui.edition = null; rendre(); message(id ? 'Profil enregistré.' : 'Profil créé.'); }
  }

  function formulaireArme() {
    const a = ui.edition.id ? seance.etat.reserve.armes[ui.edition.id] : null;
    // Une arme de mêlée neuve a une portée Immédiate (contact, p. 201-202) ; une arme de tir neuve, Moyenne.
    const porteeDefaut = a?.portee ?? (a?.type === 'tir' ? 'moyenne' : 'immediate');
    return `<form id="form-arme" class="formulaire" aria-label="${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}">
      <h3>${a ? `Modifier ${esc(a.nom)}` : 'Nouvelle arme'}</h3>
      <div class="champs">
        <label>Nom <input type="text" name="nom" required value="${esc(a?.nom)}"></label>
        <label>Type <select name="type">${TYPES_ARME.map(t => `<option value="${t}"${(a?.type ?? 'melee') === t ? ' selected' : ''}>${LIBELLE_TYPE_ARME[t]}</option>`).join('')}</select></label>
        <label>Spécialisation <input type="text" name="specialisation" value="${esc(a?.specialisation)}" placeholder="Mêlée (Une main), Tir (Pistolet)…"></label>
        <label>Dégâts de base <input type="number" min="0" name="degatsBase" value="${a?.degatsBase ?? 0}"></label>
        <label><input type="checkbox" name="ajouteBF"${a?.ajouteBF ? ' checked' : ''}> ajoute le bonus de F (p. 128)</label>
        <label>Portée <select name="portee">${PORTEES.map(p => `<option value="${p}"${porteeDefaut === p ? ' selected' : ''}>${LIBELLE_PORTEE[p]}</option>`).join('')}</select></label>
        <label>Chargeur <input type="number" min="1" name="chargeur" value="${a?.chargeur ?? ''}" placeholder="aucun"></label>
      </div>
      <label class="large">Traits, séparés par des virgules (« burst, penetrating 2, inflict sonne »)<textarea name="traits" rows="2">${esc(ecrireTraits(a?.traits))}</textarea></label>
      <label>Source <input type="text" name="source" value="${esc(a?.source)}" placeholder="Livre de base p. …"></label>
      <p><button type="submit" class="principal">${a ? 'Enregistrer' : 'Créer l’arme'}</button> <button type="button" data-action="fermer-formulaire">Annuler</button></p>
    </form>`;
  }

  function ligneArme(a) {
    return `<tr><td><strong>${esc(a.nom)}</strong></td>
      <td><small>${LIBELLE_TYPE_ARME[a.type] ?? a.type}${a.specialisation ? ` · ${esc(a.specialisation)}` : ''} · dégâts ${a.degatsBase}${a.ajouteBF ? ' +BF' : ''} (p. 128) · portée ${LIBELLE_PORTEE[a.portee] ?? a.portee}${a.chargeur !== null ? ` · chargeur ${a.chargeur}` : ''}${a.traits?.length ? ` · ${esc(ecrireTraits(a.traits))}` : ''}${a.source ? ` · ${esc(a.source)}` : ''}</small></td>
      <td class="actions"><button type="button" data-action="modifier-arme" data-id="${esc(a.id)}">Modifier</button>
        <button type="button" data-action="supprimer-arme" data-id="${esc(a.id)}">Supprimer</button></td></tr>`;
  }

  function enregistrerArme(form) {
    const f = new FormData(form);
    const texte = k => String(f.get(k) ?? '').trim();
    const donnees = {
      nom: texte('nom'), type: texte('type'), specialisation: texte('specialisation'),
      degatsBase: f.get('degatsBase'), ajouteBF: f.get('ajouteBF') === 'on',
      portee: texte('portee'), chargeur: f.get('chargeur'), traits: lireTraits(f.get('traits')), source: texte('source')
    };
    const id = ui.edition.id;
    const r = agir(id ? 'arme-modifiee' : 'arme-creee', etat => ({ ...etat,
      reserve: id ? modifierArme(etat.reserve, id, donnees) : ajouterArme(etat.reserve, { ...donnees, id: idDepuisNom(donnees.nom, Object.keys(etat.reserve.armes)) }) }));
    if (r.change) { ui.edition = null; rendre(); message(id ? 'Arme enregistrée.' : 'Arme créée.'); }
  }

  /** Zones initiales éditables (minimum 1), Supériorité initiale (p. 196) et Surprise (p. 199). */
  function optionsRencontre(enCours) {
    const zones = zonesActuelles();
    return `<fieldset><legend>Options de la rencontre</legend>
      <div id="liste-zones">${zones.map(z => `<p><label>Nom de la zone <input type="text" data-zone-nom="${esc(z.id)}" value="${esc(z.nom)}"></label>
        <button type="button" data-action="supprimer-zone" data-id="${esc(z.id)}"${zones.length <= 1 ? ' disabled' : ''} title="${zones.length <= 1 ? 'Au moins une zone est conservée' : 'Retirer cette zone'}">Retirer</button></p>`).join('')}</div>
      <p><button type="button" data-action="ajouter-zone">Ajouter une zone</button></p>
      <div class="champs">
        <label>Supériorité initiale (0-3, p. 196) <input type="number" min="0" max="3" id="superiorite-initiale" value="${ui.superiorite ?? 0}"></label>
        <label>Surprise (p. 199) <select id="surprise">
          <option value=""${ui.surprise === '' ? ' selected' : ''}>aucune</option>
          <option value="pj"${ui.surprise === 'pj' ? ' selected' : ''}>Les PJ surprennent</option>
          <option value="ennemi"${ui.surprise === 'ennemi' ? ' selected' : ''}>L’ennemi surprend</option>
        </select></label>
      </div>
      <fieldset><legend>Options de règles (p. 314, IGG p. 50/79-83 — éteintes par défaut)</legend>
        ${Object.entries(LIBELLE_OPTION).map(([cle, lib]) => `<label><input type="checkbox" id="opt-${cle}" data-option-regle="${cle}"${ui.options[cle] ? ' checked' : ''}> ${lib}</label>`).join('')}
      </fieldset>
      <p class="barre">
        <button type="button" id="composer" class="principal" data-action="composer"${enCours ? ' disabled' : ''}>Composer la rencontre</button>
        <button type="button" data-action="nouveau-profil">Nouveau profil</button>
      </p>
    </fieldset>`;
  }

  function rendrePreparer() {
    const { reserve, rencontre: r } = seance.etat;
    const groupe = kind => {
      const lignes = reserve.profils.filter(p => p.kind === kind).map(ligneProfil).join('');
      return lignes ? `<tbody><tr class="groupe"><th colspan="4">${LIBELLE_KIND[kind]}</th></tr>${lignes}</tbody>` : '';
    };
    const armes = Object.values(reserve.armes).map(ligneArme).join('');
    const enCours = r !== null;
    // Un refus ou un changement d’onglet redessine Préparer. Garder les saisies de la même
    // édition tant que ni la fiche de départ ni les choix proposés n’ont changé.
    const cible = ui.edition?.cible ?? null;
    const modeleProfil = cible === 'profil' ? formulaireProfil(reserve) : '';
    const modeleArme = cible === 'arme' ? formulaireArme() : '';
    const modele = modeleProfil || modeleArme;
    const brouillon = modele && ui.edition.modele === modele ? $(`#form-${cible}`) : null;
    if (modele) ui.edition.modele = modele;
    $('#panneau-preparer').innerHTML = `
      <section class="carte" aria-labelledby="t-reserve">
        <h2 id="t-reserve">Réserve de profils</h2>
        ${enCours ? '<p class="avis">Une rencontre est en cours : terminez-la ou abandonnez-la dans l’onglet Jouer avant d’en composer une autre.</p>' : ''}
        <table><thead><tr><th>Rencontre</th><th>Profil</th><th>Valeurs</th><th><span class="sr-only">Actions</span></th></tr></thead>
          ${groupe('PJ')}${groupe('PNJ')}</table>
        ${reserve.profils.length ? '' : '<p>La réserve est vide : créez un profil.</p>'}
        ${optionsRencontre(enCours)}
        ${modeleProfil}
      </section>
      <section class="carte" aria-labelledby="t-armes">
        <h2 id="t-armes">Armes</h2>
        <table><tbody>${armes}</tbody></table>
        <p class="barre"><button type="button" data-action="nouvelle-arme">Nouvelle arme</button></p>
        ${modeleArme}
      </section>`;
    if (brouillon) {
      if (cible === 'profil') {
        // Conserver les saisies, mais reprendre le type verrouillé de la fiche.
        const type = brouillon.querySelector('[name="kind"]');
        if (type?.readOnly) type.value = type.defaultValue;
      }
      const neuf = $(`#form-${cible}`);
      neuf.after(brouillon);
      neuf.remove();
    }
    majDerives();
  }

  function composer() {
    const zones = zonesActuelles();
    const superioriteInitiale = Number($('#superiorite-initiale').value) || 0; // plafonnée par le moteur (p. 196)
    const surpriseBrute = $('#surprise').value;
    const surprise = surpriseBrute === 'pj' || surpriseBrute === 'ennemi' ? surpriseBrute : null; // p. 199
    const entrees = [];
    for (const p of seance.etat.reserve.profils) {
      const c = ui.compo[p.id] ?? { n: 0, zoneId: null };
      const zoneId = c.zoneId || zones[0].id;
      if (p.kind === 'PJ') { if (c.n) entrees.push({ id: p.id, zoneId }); continue; }
      for (let i = 0; i < c.n; i++) entrees.push({ id: p.id, zoneId });
    }
    const r = agir('composition', etat => ({ ...etat, rencontre: R.composerRencontre(etat.reserve, entrees, { zones, superioriteInitiale, surprise, optionsRegles: { ...ui.options } }) }));
    if (r.change) { ui.onglet = 'jouer'; rendre(); message('Rencontre composée.'); }
  }

  // ---- Onglet Jouer ----

  function nb(sel, def) {
    const el = $(sel);
    const n = el ? parseInt(el.value, 10) : NaN;
    return Number.isFinite(n) ? n : def;
  }
  function avantagesDe(n) { return Array.from({ length: Math.max(0, n) }, () => 'manuel'); }
  function enJeuListe(r) { return r.participants.filter(p => R.enJeu(p)); }

  function paramsMelee() {
    const acteur = R.acteurCourant(rencontre());
    return {
      id: acteur.id,
      cibleId: $('#melee-cible').value,
      armeId: $('#melee-arme').value,
      modeDefense: $('#melee-defense').value || 'opposition',
      cibleLocalisation: $('#melee-localisation').value || null,
      utiliserSuperiorite: !!$('#melee-superiorite') && $('#melee-superiorite').checked,
      charge: $('#melee-charge').checked,
      retenirCoups: $('#melee-retenir').checked,
      avantages: avantagesDe(nb('#melee-avantages', 0)),
      desavantages: avantagesDe(nb('#melee-desavantages', 0)),
    };
  }
  function paramsTir() {
    const acteur = R.acteurCourant(rencontre());
    return {
      id: acteur.id,
      cibleId: $('#tir-cible').value,
      armeId: $('#tir-arme').value,
      mode: $('#tir-mode').value || 'normal',
      modeDefense: $('#tir-defense').value || 'esquive',
      cibleLocalisation: $('#tir-localisation').value || null,
      utiliserSuperiorite: !!$('#tir-superiorite') && $('#tir-superiorite').checked,
      retenirCoups: $('#tir-retenir').checked,
      avantages: avantagesDe(nb('#tir-avantages', 0)),
      desavantages: avantagesDe(nb('#tir-desavantages', 0)),
    };
  }
  function paramsSoins() {
    const acteur = R.acteurCourant(rencontre());
    return { id: acteur.id, cibleId: $('#soins-cible').value, mode: $('#soins-mode').value || 'soin', competence: $('#soins-competence').value };
  }
  function paramsLibre() {
    return {
      id: $('#libre-qui').value,
      competence: $('#libre-competence').value,
      difficulte: $('#libre-difficulte').value || 'intermediaire',
      avantages: avantagesDe(nb('#libre-avantages', 0)),
      desavantages: avantagesDe(nb('#libre-desavantages', 0)),
      bonusDR: 0,
      utiliserSuperiorite: !!$('#libre-superiorite') && $('#libre-superiorite').checked,
      kind: 'test',
    };
  }
  function paramsOppose() {
    return {
      idA: $('#oppose-a').value,
      competenceA: $('#oppose-a-comp').value,
      idB: $('#oppose-b').value,
      competenceB: $('#oppose-b-comp').value,
      difficulte: $('#oppose-difficulte').value || 'intermediaire',
      bonusDRA: nb('#oppose-a-dr', 0),
      bonusDRB: nb('#oppose-b-dr', 0),
    };
  }
  function paramsDestin(pid) {
    const effet = $('#destin-effet-' + pid).value;
    if (effet === 'retirerEtat') return { etat: $('#destin-etat-' + pid).value, cibleId: pid };
    return {};
  }

  function requeteDeZone(kind, zone) {
    switch (kind) {
      case 'commencer': return { action: 'commencerRound', params: {} };
      case 'egalite-init': return { action: 'resoudreEgaliteInitiative', gagnantId: zone.dataset.gagnant };
      case 'inversion': return { action: 'choisirInversion', optionId: zone.dataset.optionId, params: rencontre().enAttente?.params ?? {} };
      case 'egalite': return { action: 'trancherEgalite', decision: zone.dataset.decision || 'relancer' };
      case 'melee': return { action: 'attaquerMelee', params: paramsMelee() };
      case 'tir': return { action: 'attaquerDistance', params: paramsTir() };
      case 'tour': return { action: 'passerTour', params: {} };
      case 'soins': return { action: 'premiersSoins', params: paramsSoins() };
      case 'libre': return { action: 'testLibre', params: paramsLibre() };
      case 'oppose': return { action: 'testOppose', params: paramsOppose() };
      case 'destin': return { action: 'depenserDestin', id: zone.dataset.destinPid, effet: $('#destin-effet-' + zone.dataset.destinPid).value, params: paramsDestin(zone.dataset.destinPid) };
      // Balle perdue (option p. 314) : un bouton par candidat, la zone porte data-cible-id (rendu par app.js).
      case 'tir-en-melee': return { action: 'choisirTirEnMelee', cibleId: zone.dataset.cibleId };
      default: {
        // Table fusionnée des 5 REQUETES_ZONES des sous-vues (POINT-9) : types Campagne -> etat de séance.
        const fn = REQUETES_ZONES[kind];
        if (!fn) return null;
        return fn(zone.dataset, TYPES_CAMPAGNE.has(kind) ? seance.etat : rencontre());
      }
    }
  }

  function cleZone(zone) {
    return zone.id || [zone.dataset.zoneDes, zone.dataset.optionId || zone.dataset.gagnant || zone.dataset.decision || zone.dataset.destinPid || ''].join('|');
  }
  function idChampDe(zone, cle) {
    return (zone.id || 'zone') + '--' + String(cle).replace(/[^a-z0-9_-]/gi, '-');
  }
  function champHtml(zone, champ, valeur) {
    const id = idChampDe(zone, champ.cle);
    const max = champ.type === 'd100' ? 100 : null;
    return '<label>' + esc(champ.libelle) +
      ' <input type="number" class="' + (champ.type === 'd100' ? 'd100-inline' : 'case-des') + '"' +
      ' id="' + esc(id) + '" data-champ-des="' + esc(champ.type) + '" data-des="' + esc(champ.des) + '" data-cle="' + esc(champ.cle) + '"' +
      (max ? ' min="1" max="' + max + '"' : '') +
      ' value="' + esc(valeur ?? '') + '" aria-label="' + esc(champ.libelle) + '"></label>';
  }

  function sondeZone(zone, presetsZone) {
    const requete = requeteDeZone(zone.dataset.zoneDes, zone);
    if (!requete) return null;
    if (!TYPES_CAMPAGNE.has(zone.dataset.zoneDes)) {
      // Une valeur par clé de cette seule zone, même avec une saisie dans le désordre.
      const parCle = new Map();
      const saisir = (cle, brut) => {
        if (brut.trim() && Number.isInteger(Number(brut))) parCle.set(cle, Number(brut));
        else parCle.delete(cle);
      };
      presetsZone?.forEach((preset, cle) => saisir(cle, preset.brut));
      zone.querySelectorAll('input[data-champ-des]').forEach(el => saisir(el.dataset.cle, el.value));
      return sondeAction(rencontre(), requete, { parCle });
    }
    const d100 = [];
    const lancers = [];
    zone.querySelectorAll('input[data-champ-des]').forEach(el => {
      const brut = el.value.trim();
      if (brut === '') return;
      const v = parseInt(brut, 10);
      if (!Number.isFinite(v)) return;
      if (el.dataset.champDes === 'd100') d100.push(v); else lancers.push(v);
    });
    (presetsZone ? Array.from(presetsZone.entries()) : []).forEach(([cle, preset]) => {
      if (!preset || preset.brut === '' || zone.querySelector('input[data-cle="' + cle + '"]')) return;
      const v = parseInt(preset.brut, 10);
      if (!Number.isFinite(v)) return;
      if (preset.type === 'd100') d100.push(v); else lancers.push(v);
    });
    // Les types de la Campagne sont sondés sur le moteur de campagne (sondeCampagne), pas sur la rencontre.
    const plan = sondeCampagne(seance.etat.campagne, requete, { d100, lancers });
    if (plan && plan.champs && presetsZone) {
      plan.champs.forEach(champ => {
        if (champ.valeurSaisie != null) return;
        const preset = presetsZone.get(champ.cle);
        if (preset && preset.brut !== undefined && preset.brut !== '') {
          const v = parseInt(preset.brut, 10);
          if (Number.isFinite(v)) champ.valeurSaisie = v;
        }
      });
    }
    return plan;
  }

  function champsDeZone(zone) {
    const plan = zone._plan;
    if (!plan || !plan.champs) return [];
    return plan.champs.map(c => ({ sel: '#' + CSS.escape(idChampDe(zone, c.cle)), id: idChampDe(zone, c.cle), type: c.type, libelle: c.libelle }));
  }

  /** Dés saisis d'un panneau, mémorisés avant re-rendu (hors champs consommés par la dernière action). */
  function presetsDe(panneau) {
    const presets = new Map();
    panneau.querySelectorAll('[data-zone-des]').forEach(zone => {
      const m = new Map();
      zone.querySelectorAll('input[data-champ-des]').forEach(el => {
        if (el.value.trim() !== '' && !champsAVider.has(el.id)) m.set(el.dataset.cle, { type: el.dataset.champDes, brut: el.value.trim() });
      });
      presets.set(cleZone(zone), m);
    });
    return presets;
  }

  /** Met à jour les zones de dés de tous les panneaux (Jouer et Campagne, POINT-9). */
  function majDesZones(presets) {
    for (const panneau of [$('#panneau-jouer'), $('#panneau-campagne')]) {
      if (!panneau) continue;
      panneau.querySelectorAll('[data-zone-des]').forEach(zone => {
      const cleZ = cleZone(zone);
      const plan = sondeZone(zone, presets ? presets.get(cleZ) : null);
      if (!plan) return;
      zone._plan = plan;
      const signature = JSON.stringify({ champs: plan.champs, erreur: plan.erreur || null });
      if (zone._signature === signature) return;
      zone._signature = signature;
      const valeurs = {};
      let focusCle = null;
      const actif = document.activeElement;
      zone.querySelectorAll('input[data-champ-des]').forEach(el => {
        valeurs[el.dataset.cle] = el.value;
        if (el === actif) focusCle = el.dataset.cle;
      });
      let html = '';
      if (plan.erreur) html += '<p class="avis" role="alert">' + esc(plan.erreur) + '</p>';
      plan.champs.forEach(champ => {
        const preset = presets ? presets.get(cleZ) : null;
        const brut = preset && preset.get(champ.cle) !== undefined ? preset.get(champ.cle).brut : valeurs[champ.cle];
        const valeur = champ.valeurSaisie != null ? String(champ.valeurSaisie) : (brut ?? '');
        html += champHtml(zone, champ, valeur);
      });
      zone.innerHTML = html;
      if (focusCle) {
        const el = zone.querySelector('input[data-cle="' + focusCle + '"]');
        if (el) el.focus();
      }
      ajouterBoutonsLancer(zone);
      });
    }
  }

  function modesTirOptions(arme) {
    const opts = [{ id: 'normal', libelle: 'Normal' }];
    if (!arme) return opts;
    const ids = new Set((arme.traits || []).map(t => t.id));
    if (ids.has('burst') || ids.has('rapid-fire')) opts.push({ id: 'rafale', libelle: 'Rafale' });
    if (ids.has('rapid-fire')) {
      opts.push({ id: 'rapide-spread', libelle: 'Tir rapide (dispersion)' });
      opts.push({ id: 'rapide-degats', libelle: 'Tir rapide (dégâts)' });
    }
    if (ids.has('supercharge')) opts.push({ id: 'surcharger', libelle: 'Surcharge' });
    return opts;
  }
  function majModesTir() {
    const sel = $('#tir-mode');
    if (!sel) return;
    const courant = sel.value;
    const r = rencontre();
    const acteur = r && r.ordre.length ? R.acteurCourant(r) : null;
    const armes = acteur ? acteur.armes.map(id => r.armes[id] || Object.values(r.armes).find(a => a.id === id)).filter(Boolean).filter(a => a.type === 'tir') : [];
    const arme = armes.find(a => a.id === $('#tir-arme').value) || armes[0] || null;
    const opts = modesTirOptions(arme);
    sel.innerHTML = opts.map(o => '<option value="' + esc(o.id) + '">' + esc(o.libelle) + '</option>').join('');
    if (opts.some(o => o.id === courant)) sel.value = courant;
  }

  function optionsCompetences(p) {
    const comps = Object.keys((p && p.competences) || {}).sort((a, b) => a.localeCompare(b, 'fr'));
    return comps.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('') +
      '<optgroup label="Caractéristiques">' + CARACS.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('') + '</optgroup>';
  }
  function majCompetences(selQui, selComp) {
    const qui = $(selQui);
    const comp = $(selComp);
    if (!qui || !comp) return;
    const courant = comp.value;
    const r = rencontre();
    const p = r ? (r.participants.find(x => x.id === qui.value) || null) : null;
    comp.innerHTML = optionsCompetences(p);
    if (p && Object.prototype.hasOwnProperty.call(p.competences || {}, courant)) comp.value = courant;
  }

  function rendreSuperiorite(r) {
    return '<div class="superiorite-outils">' +
      '<span class="badge superiorite">Supériorité : ' + r.superiorite + '</span>' +
      '<button type="button" data-action="superiorite-moins" aria-label="Retirer un point de supériorité">-</button>' +
      '<button type="button" data-action="superiorite-plus" aria-label="Ajouter un point de supériorité">+</button>' +
      '</div>';
  }

  function rendreZones(r) {
    let html = '<div class="zones">';
    r.zones.forEach(z => {
      const courante = r.participants.some(p => p.etat === 'actif' && p.zoneId === z.id && r.ordre[r.indexTour] === p.id);
      html += '<span class="zone' + (courante ? ' courante' : '') + '" data-zone-id="' + esc(z.id) + '">' + esc(z.nom) +
        ' <input type="text" class="traits" id="traits-zone-' + esc(z.id) + '" data-traits-zone="' + esc(z.id) + '" value="' + esc(ecrireTraits(z.traits || [])) + '" aria-label="Traits de ' + esc(z.nom) + '"></span>';
    });
    html += '</div>';
    html += '<div class="engagements">';
    (r.engages || []).forEach(paire => {
      const a = Array.isArray(paire) ? paire[0] : paire.a;
      const b = Array.isArray(paire) ? paire[1] : paire.b;
      const pa = r.participants.find(p => p.id === a);
      const pb = r.participants.find(p => p.id === b);
      if (!pa || !pb) return;
      html += '<span class="badge etat">' + esc(pa.nom) + ' engagé avec ' + esc(pb.nom) +
        ' <button type="button" data-action="desengager" data-a="' + esc(a) + '" data-b="' + esc(b) + '" aria-label="Se désengager de ' + esc(pb.nom) + '">✕</button></span>';
    });
    const enJeu = enJeuListe(r);
    html += '<label>Engager <select id="engager-a">' + enJeu.map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('') + '</select>' +
      ' <select id="engager-b">' + enJeu.map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('') + '</select>' +
      ' <button type="button" data-action="engager">Engager</button></label>';
    html += '</div>';
    return html;
  }

  function rendreParticipants(r) {
    const rang = {};
    r.ordre.forEach((id, i) => { rang[id] = i + 1; });
    const lignes = r.participants.slice().sort((a, b) => (rang[a.id] || 999) - (rang[b.id] || 999) || a.nom.localeCompare(b.nom, 'fr'));
    let html = '<table id="participants"><thead><tr>' +
      '<th>Rang</th><th>Nom</th><th>Zone</th><th>Blessures</th><th>Critiques</th><th>États</th><th>Destin</th><th>Munitions</th>' +
      '</tr></thead><tbody>';
    lignes.forEach(p => {
      const courant = r.ordre[r.indexTour] === p.id;
      const mort = p.etat === 'mort' || p.etat === 'vaincu';
      let cls = 'camp-' + (p.camp === 'pj' ? 'pj' : p.camp === 'ennemi' ? 'ennemi' : 'neutre');
      if (courant) cls += ' courant';
      if (mort) cls += ' etat-mort';
      html += '<tr class="' + cls + '" data-participant="' + esc(p.id) + '">';
      html += '<td>' + (rang[p.id] || '—') + '</td>';
      html += '<td><strong>' + esc(p.nom) + '</strong><br><small>' + esc(LIBELLE_KIND[p.kind] || p.kind || '') + (p.role ? ' · ' + esc(LIBELLE_ROLE[p.role] || p.role) : '') + ' · ' + esc(LIBELLE_CAMP[p.camp] || p.camp) + '</small>' +
        (p.resolution != null ? '<br><small>Résolution ' + p.resolution + '</small>' : '') +
        (p.initiative != null ? '<br><small>Init ' + p.initiative + '</small>' : '') +
        (p.psyker ? '<br><small>Psyker' + (p.psyker.assermente ? ' assermenté' : '') + ' · Charge Warp ' + (p.chargeWarp ?? 0) + '/Seuil ' + seuilWarpDe(p) + ' (p. 163)</small>' : '') +
        '<br><small>Corruption ' + (p.corruption ?? 0) + '/Seuil ' + seuilCorruptionDe(p) + ' (p. 221)</small>' +
        (p.champForce ? '<br><small>Champ de force ' + esc(p.champForce.nom) + (p.champForce.horsService ? ' (hors service, p. 142)' : p.champForce.actif ? ' (actif)' : ' (inactif)') + '</small>' : '') +
        (p.champForce ? '<br><button type="button" data-action="basculer-champ-force" data-id="' + esc(p.id) + '" data-actif="' + (p.champForce.actif ? '0' : '1') + '">' +
          (p.champForce.actif ? 'Désactiver' : 'Activer') + ' le champ de force (action gratuite, p. 142)</button>' : '') +
        (p.bouclier ? '<br><small>Bouclier ' + esc(p.bouclier.nom) + ' ' + p.bouclier.rating + ' (p. 141-142)</small>' : '') +
        (p.bouclier && (p.bouclier.rating ?? 0) > 0
          ? '<br><label>Zone à parer <select id="parer-zone-' + esc(p.id) + '" data-parer-zone="' + esc(p.id) + '" aria-label="Zone parée au bouclier par ' + esc(p.nom) + '">' +
            r.zones.map(z => '<option value="' + esc(z.id) + '"' + (z.id === (r.zones.find(x => x.id !== p.zoneId)?.id ?? p.zoneId) ? ' selected' : '') + '>' + esc(z.nom) + '</option>').join('') + '</select></label>' +
            '<button type="button" data-action="parer-bouclier-zone" data-id="' + esc(p.id) + '">Parer la zone au bouclier (p. 142, 207)</button>' : '') +
        (p.rouleauConsacre ? '<br><small>Rouleau consacré (IPG p. 95)</small>' : '') +
        (p.montureId ? '<br><small>Monté sur ' + esc(r.participants.find(x => x.id === p.montureId)?.nom ?? p.montureId) + ' (p. 203)</small>' : '') + '</td>';
      html += '<td><select id="zone-p-' + esc(p.id) + '" data-zone-p="' + esc(p.id) + '">' +
        r.zones.map(z => '<option value="' + esc(z.id) + '"' + (p.zoneId === z.id ? ' selected' : '') + '>' + esc(z.nom) + '</option>').join('') +
        '</select></td>';
      html += '<td>' + p.blessures + '/' + p.blessuresMax + '</td>';
      const nonTraitees = (p.critiques || []).filter(c => c.traitementRequis && !c.traitee).length;
      html += '<td>' + (p.critiques || []).map(c => '<span class="badge critique" title="' + esc(c.nom + (c.page ? ' (p. ' + c.page + ')' : '')) + '">' + esc(LIBELLE_TOUCHE[c.localisation] || c.localisation) + '</span>').join('') +
        ' <small>' + (p.critiques || []).length + '/' + p.critiquesMax + (nonTraitees > 0 ? ' — ' + nonTraitees + ' à traiter' : '') + '</small>' +
        (nonTraitees > 0 ? (r.ordre.length && R.acteurCourant(r) ? ' <button type="button" data-action="traiter-critique" data-id="' + esc(p.id) + '">Traiter</button>' : ' <small>(à traiter au round 1 : le soin est l’action d’un participant)</small>') : '') + '</td>';
      let etats = (p.etats || []).map(e => {
        const def = ETATS.find(x => x.id === e.id);
        const lib = def ? def.libelle : e.id;
        const niv = e.niveau ? ' (' + e.niveau + ')' : '';
        const desespere = e.id === 'desespere' ? ' desespere' : '';
        return '<button type="button" class="badge etat' + desespere + '" data-action="retirer-etat" data-id="' + esc(p.id) + '" data-etat="' + esc(e.id) + '" title="Retirer ' + esc(lib) + '">' + esc(lib + niv) + ' ✕</button>';
      }).join('');
      const optsEtats = ETATS.map(e => '<option value="' + esc(e.id) + '">' + esc(e.libelle) + '</option>').join('');
      // Au rendu, l'état sélectionné est le premier de la liste : `hidden` du sélecteur de niveau en découle.
      const defAjout = ETATS[0];
      etats += '<select id="etat-add-' + esc(p.id) + '" data-etat-add="' + esc(p.id) + '" aria-label="Ajouter un état à ' + esc(p.nom) + '">' + optsEtats + '</select>' +
        '<select id="etat-niveau-' + esc(p.id) + '" class="cachee"' + (defAjout.niveaux ? '' : ' hidden') + '><option value="mineur">mineur</option><option value="majeur">majeur</option></select>' +
        '<button type="button" data-action="ajouter-etat" data-id="' + esc(p.id) + '">Ajouter</button>';
      html += '<td>' + etats + '</td>';
      if (p.kind === 'PJ') {
        // Au rendu, l'effet / la brûlure sélectionnés sont les premiers de leur liste.
        const effetDestinDefaut = Object.keys(LIBELLE_EFFET_DESTIN)[0];
        const effetBruleDefaut = Object.keys(LIBELLE_EFFET_BRULE)[0];
        html += '<td><span class="badge destin">Destin ' + p.destin + '/' + p.destinMax + '</span>' +
          (p.destinBrule > 0 ? ' <span class="badge destin">brûlé ' + p.destinBrule + '</span>' : '') +
          '<br><label>Effet (p. 220) <select id="destin-effet-' + esc(p.id) + '" data-destin-effet="' + esc(p.id) + '">' +
          Object.entries(LIBELLE_EFFET_DESTIN).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') +
          '</select></label>' +
          '<select id="destin-etat-' + esc(p.id) + '" class="cachee"' + (effetDestinDefaut === 'retirerEtat' ? '' : ' hidden') + '>' + optsEtats + '</select>' +
          '<span class="saisie-des" id="des-destin-' + esc(p.id) + '" data-zone-des="destin" data-destin-pid="' + esc(p.id) + '"></span>' +
          ' <button type="button" data-action="depenser-destin" data-id="' + esc(p.id) + '">Dépenser</button>' +
          '<br><label>Brûler (p. 220) <select id="destin-brule-' + esc(p.id) + '" data-destin-brule="' + esc(p.id) + '">' +
          Object.entries(LIBELLE_EFFET_BRULE).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') +
          '</select></label>' +
          '<input type="number" min="1" max="100" id="destin-jet-' + esc(p.id) + '" class="cachee"' + (effetBruleDefaut === 'pourEmpereur' ? '' : ' hidden') + ' aria-label="Jet de dé pour l’Empereur">' +
          ' <button type="button" data-action="bruler-destin" data-id="' + esc(p.id) + '">Brûler</button></td>';
      } else {
        html += '<td>—</td>';
      }
      const armesMun = p.armes.map(id => r.armes[id]).filter(a => a && a.chargeur).map(a => {
        const m = p.munitionsParArme && p.munitionsParArme[a.id] != null ? p.munitionsParArme[a.id] : a.chargeur;
        return esc(a.nom) + ' ' + m + '/' + a.chargeur;
      }).join('<br>');
      html += '<td>' + (armesMun || '—') + '</td>';
      html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  function rendreEgaliteInit(r, e) {
    const nomDe = id => { const p = r.participants.find(x => x.id === id); return p ? p.nom : id; };
    let html = '<div class="egalite" id="egalite-init" role="alert">';
    html += '<p>Égalité d’initiative entre ' + esc(nomDe(e.a)) + ' et ' + esc(nomDe(e.b)) + ' : qui agit en premier ? (p. 198)</p>';
    [e.a, e.b].forEach(id => {
      html += '<div><button type="button" data-egalite-init="' + esc(id) + '">' + esc(nomDe(id)) + ' agit en premier</button>' +
        '<span class="saisie-des" id="des-egalite-init-' + esc(id) + '" data-zone-des="egalite-init" data-gagnant="' + esc(id) + '"></span></div>';
    });
    html += '</div>';
    return html;
  }

  function rendreInversion(r, e) {
    const libCote = { attaque: 'Côté attaquant', defense: 'Côté défenseur', a: 'Côté premier', b: 'Côté second', test: 'Côté test' };
    let html = '<div class="inversion" id="inversion" role="alert">';
    html += '<p>Avantage (p. 189) : le jet peut être inversé — choisissez le résultat.</p>';
    e.inversions.forEach(inv => {
      html += '<fieldset><legend>' + esc(libCote[inv.cote] || inv.cote) + '</legend>';
      inv.apercu.options.forEach(opt => {
        const oid = e.inversions.length > 1 ? inv.cote + ':' + opt.id : opt.id;
        const drSigne = (opt.dr >= 0 ? '+' : '') + opt.dr;
        html += '<div><button type="button" data-inversion="' + esc(oid) + '">' +
          esc(opt.id === 'keep' ? 'Garder' : 'Inverser en ' + opt.jet) + ' (jet ' + opt.jet + ', DR ' + drSigne + (opt.palier ? ', ' + esc(opt.palier.libelle) : '') + ')</button>' +
          '<span class="saisie-des" id="des-inversion-' + esc(oid.replace(/:/g, '-')) + '" data-zone-des="inversion" data-option-id="' + esc(oid) + '"></span></div>';
      });
      html += '</fieldset>';
    });
    html += '</div>';
    return html;
  }

  function rendreEgalite(r, e) {
    const nom = (id, defaut) => esc(r.participants.find(p => p.id === id)?.nom ?? defaut);
    const premier = nom(e.params.idA ?? e.params.id, 'Le premier');
    const second = nom(e.params.idB ?? e.params.cibleId, 'Le second');
    let html = '<div class="egalite" id="egalite" role="alert">';
    html += '<p>Égalité parfaite. Qui l’emporte (p. 190) ?</p>';
    html += '<button type="button" data-egalite="a">' + premier + ' l’emporte</button>' +
      '<button type="button" data-egalite="b">' + second + ' l’emporte</button>' +
      '<button type="button" data-egalite="relancer">Relancer les dés</button>' +
      '<span class="saisie-des" id="des-egalite" data-zone-des="egalite" data-decision="relancer"></span>';
    html += '</div>';
    return html;
  }

  /** Balle perdue du tir en mêlée (option p. 314) : un bouton par candidat, zone `data-zone-des="tir-en-melee"`. */
  function rendreTirEnMelee(r, e) {
    let html = '<div class="tir-en-melee" role="alert">';
    html += '<p>Tir en mêlée (option p. 314) : la balle perdue peut toucher l’un des engagés — qui est visé ?</p>';
    for (const cid of e.candidats ?? []) {
      const p = r.participants.find(x => x.id === cid);
      html += '<div><button type="button" data-tir-en-melee="' + esc(cid) + '">' + esc(p?.nom ?? cid) + '</button>' +
        '<span class="saisie-des" id="des-tir-en-melee-' + esc(cid) + '" data-zone-des="tir-en-melee" data-cible-id="' + esc(cid) + '"></span></div>';
    }
    html += '</div>';
    return html;
  }

  function optionsParticipants(r, filtre) {
    return enJeuListe(r).filter(filtre || (() => true)).map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('');
  }
  function optionsArmes(r, acteur, type) {
    if (!acteur) return '';
    const liste = acteur.armes.map(id => r.armes[id]).filter(a => a && a.type === type);
    // p. 128 : sans arme de mêlée, l'attaque à mains nues (0 + BF, Inefficace) est proposée.
    if (type === 'melee' && !liste.length) return '<option value="mains-nues">Mains nues (p. 128)</option>';
    return liste.map(a => '<option value="' + esc(a.id) + '">' + esc(a.nom) + '</option>').join('');
  }

  function rendreAction(r) {
    const e = r.enAttente;
    if (!e && !r.round && !r.ordre.length) {
      return '<h3>Rencontre composée</h3>' + navigationDomaines() +
        '<p class="avis">Aucun round commencé. Lancez le round 1 (une surprise éventuelle se jouera en round 0).</p>' +
        '<span class="saisie-des" id="des-commencer" data-zone-des="commencer"></span>' +
        '<button type="button" id="commencer" class="principal">Commencer le round 1</button>';
    }
    let html = '';
    if (e) {
      if (e.type === 'egalite-init') html += rendreEgaliteInit(r, e);
      else if (e.type === 'inversion') html += rendreInversion(r, e);
      else if (e.type === 'egalite') html += rendreEgalite(r, e);
      else if (e.type === 'relance-scroll') html += rendreRelanceScroll(r, ui); // Rouleau consacré (IPG p. 95)
      else if (e.type === 'tir-en-melee') html += rendreTirEnMelee(r, e); // Balle perdue (option p. 314)
      else if (e.type === 'forger-ame') html += rendreForgerAme(r, ui); // Forger son âme après le tirage (Core p. 220)
      const concerne = r.participants.find(p => p.id === e.params?.id);
      const precision = concerne && e.type !== 'egalite' ? ' · ' + esc(concerne.nom) : '';
      html = '<section id="decision" tabindex="-1" aria-labelledby="titre-decision">' +
        '<strong id="titre-decision">Décision en attente' + precision + '</strong>' + html +
        '<small>Résolvez cette décision avant de poursuivre la rencontre.</small></section>';
    }
    const acteur = R.acteurCourant(r);
    if (!acteur) return html || navigationDomaines();
    html += '<h3>Au tour de ' + esc(acteur.nom) + '</h3>';
    if (!e) html += navigationDomaines();
    const optsLoc = '<option value="">Aléatoire</option>' + LOCALISATIONS.map(l => '<option value="' + esc(l) + '">' + esc(LIBELLE_TOUCHE[l] || l) + '</option>').join('');
    const optsSup = (r.superiorite > 0 && !acteur.superioriteUtiliseeCeTour) ? '<label><input type="checkbox" id="%s"> Utiliser la supériorité</label>' : '';

    html += '<fieldset class="action-melee"><legend>Attaque de mêlée</legend>' +
      '<label>Arme <select id="melee-arme">' + optionsArmes(r, acteur, 'melee') + '</select></label>' +
      '<label>Cible <select id="melee-cible">' + optionsParticipants(r, p => p.camp !== acteur.camp) + '</select></label>' +
      '<label>Défense <select id="melee-defense">' + Object.entries(LIBELLE_DEFENSE_MELEE).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') + '</select></label>' +
      '<label>Localisation <select id="melee-localisation">' + optsLoc + '</select></label>' +
      '<label><input type="checkbox" id="melee-charge"> Charge</label>' +
      '<label><input type="checkbox" id="melee-retenir"> Retenir les coups</label>' +
      (optsSup ? optsSup.replace('%s', 'melee-superiorite') : '') +
      '<label>Avantages <input type="number" min="0" max="5" id="melee-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="melee-desavantages" value="0"></label>' +
      '<span class="saisie-des" id="des-melee" data-zone-des="melee"></span>' +
      '<button type="button" id="attaquer" class="principal">Attaquer</button></fieldset>';

    // Tir (p. 212) : sans arme à distance, le tir n'est pas proposé (recette RV1), comme Warhammer.
    const optsArmesTir = optionsArmes(r, acteur, 'tir');
    html += '<fieldset class="action-tir"><legend>Attaque à distance</legend>';
    if (optsArmesTir) {
      html +=
      '<label>Arme <select id="tir-arme">' + optsArmesTir + '</select></label>' +
      '<label>Mode <select id="tir-mode"></select></label>' +
      '<label>Cible <select id="tir-cible">' + optionsParticipants(r, p => p.camp !== acteur.camp) + '</select></label>' +
      '<label>Défense <select id="tir-defense"><option value="esquive">Esquive</option><option value="aucune">Aucune</option></select></label>' +
      '<label>Localisation <select id="tir-localisation">' + optsLoc + '</select></label>' +
      '<label><input type="checkbox" id="tir-retenir"> Retenir les coups</label>' +
      (optsSup ? optsSup.replace('%s', 'tir-superiorite') : '') +
      '<label>Avantages <input type="number" min="0" max="5" id="tir-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="tir-desavantages" value="0"></label>' +
      '<span class="saisie-des" id="des-tir" data-zone-des="tir"></span>' +
      '<button type="button" id="tirer" class="principal">Tirer</button>';
    } else {
      html += '<p class="avis">Aucune arme à distance pour ' + esc(acteur.nom) + '.</p>';
    }
    html += '</fieldset>';

    html += '<fieldset class="action-tactiques"><legend>Actions tactiques</legend>' +
      '<button type="button" data-action="viser">Viser</button>' +
      '<button type="button" data-action="esquiver">Esquiver</button>' +
      '<label>Couvert <select id="tactique-couvert">' + Object.entries(LIBELLE_COUVERT).map(([id, lib]) => '<option value="' + esc(id) + '">' + esc(lib) + '</option>').join('') + '</select></label>' +
      '<button type="button" data-action="se-couvrir">Se mettre à couvert</button>' +
      '<button type="button" data-action="se-desengager">Se désengager</button>' +
      '<button type="button" data-action="prendre-initiative">Prendre l’initiative</button>' +
      '<label>Recharger <select id="tactique-recharger">' + acteur.armes.map(id => r.armes[id]).filter(a => a && a.type === 'tir' && a.chargeur).map(a => '<option value="' + esc(a.id) + '">' + esc(a.nom) + '</option>').join('') + '</select></label>' +
      '<button type="button" data-action="recharger">Recharger</button>' +
      '<label>Aider <select id="tactique-aider">' + optionsParticipants(r, p => p.camp === acteur.camp && p.id !== acteur.id) + '</select></label>' +
      '<button type="button" data-action="aider">Aider</button>' +
      '<button type="button" data-action="fuir">Fuir</button></fieldset>';

    html += '<fieldset class="action-soins"><legend>Premiers soins</legend>' +
      '<label>Cible <select id="soins-cible">' + optionsParticipants(r) + '</select></label>' +
      '<label>Mode <select id="soins-mode"><option value="soin">Soin</option><option value="critique">Traiter une critique</option></select></label>' +
      '<label>Compétence <select id="soins-competence">' + optionsCompetences(acteur) + '</select></label>' +
      '<span class="saisie-des" id="des-soins" data-zone-des="soins"></span>' +
      '<button type="button" id="soigner" class="principal">Soigner</button></fieldset>';

    html += '<fieldset class="action-fin"><legend>Fin de tour</legend>' +
      '<span class="saisie-des" id="des-tour" data-zone-des="tour"></span>' +
      '<button type="button" id="fin-tour" class="principal">Passer le tour</button></fieldset>';
    return html;
  }

  function rendreOutils(r) {
    const quiOpts = enJeuListe(r).map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('');
    const diffOpts = Object.values(DIFFICULTES).map(d => '<option value="' + esc(d.id) + '"' + (d.id === 'intermediaire' ? ' selected' : '') + '>' + esc(d.libelle) + '</option>').join('');
    let html = '<fieldset class="outil-libre"><legend>Test libre</legend>' +
      '<label>Qui <select id="libre-qui">' + quiOpts + '</select></label>' +
      '<label>Compétence <select id="libre-competence"></select></label>' +
      '<label>Difficulté <select id="libre-difficulte">' + diffOpts + '</select></label>' +
      '<label>Avantages <input type="number" min="0" max="5" id="libre-avantages" value="0"></label>' +
      '<label>Désavantages <input type="number" min="0" max="5" id="libre-desavantages" value="0"></label>' +
      (r.superiorite > 0 ? '<label><input type="checkbox" id="libre-superiorite"> Utiliser la supériorité</label>' : '') +
      '<span class="saisie-des" id="des-libre" data-zone-des="libre"></span>' +
      '<button type="button" id="libre-lancer" class="principal">Lancer le test</button></fieldset>';
    html += '<fieldset class="outil-oppose"><legend>Test opposé</legend>' +
      '<label>A <select id="oppose-a">' + quiOpts + '</select></label>' +
      '<label>Compétence A <select id="oppose-a-comp"></select></label>' +
      '<label>DR A <input type="number" min="-5" max="5" id="oppose-a-dr" value="0"></label>' +
      '<label>B <select id="oppose-b">' + quiOpts + '</select></label>' +
      '<label>Compétence B <select id="oppose-b-comp"></select></label>' +
      '<label>DR B <input type="number" min="-5" max="5" id="oppose-b-dr" value="0"></label>' +
      '<label>Difficulté <select id="oppose-difficulte">' + diffOpts + '</select></label>' +
      '<span class="saisie-des" id="des-oppose" data-zone-des="oppose"></span>' +
      '<button type="button" id="oppose-lancer" class="principal">Lancer le test opposé</button></fieldset>';
    return html;
  }

  function rendreJournal() {
    const r = rencontre();
    const ol = $('#journal');
    if (!ol || !r) return;
    const filtre = ui.filtreRound;
    ol.innerHTML = r.journal.map((l, i) => {
      if (filtre !== 'tous' && l.round !== Number(filtre)) return '';
      return '<li class="j-' + esc(l.type || 'action') + '" data-i="' + i + '"><span class="r">R' + l.round + '</span> ' + esc(l.texte) + '</li>';
    }).join('');
    ol.scrollTop = ol.scrollHeight;
  }

  /** Recalcule `hidden` des sélecteurs conditionnels d'après l'option réellement sélectionnée. */
  function resyncConditionnels(panneau) {
    panneau.querySelectorAll('[data-etat-add]').forEach(sel => {
      const def = ETATS.find(e => e.id === sel.value);
      const niv = panneau.querySelector('#etat-niveau-' + CSS.escape(sel.dataset.etatAdd));
      if (niv) niv.hidden = !(def && def.niveaux);
    });
    panneau.querySelectorAll('[data-destin-effet]').forEach(sel => {
      const selEtat = panneau.querySelector('#destin-etat-' + CSS.escape(sel.dataset.destinEffet));
      if (selEtat) selEtat.hidden = sel.value !== 'retirerEtat';
    });
    panneau.querySelectorAll('[data-destin-brule]').forEach(sel => {
      const jet = panneau.querySelector('#destin-jet-' + CSS.escape(sel.dataset.destinBrule));
      if (jet) jet.hidden = sel.value !== 'pourEmpereur';
    });
  }

  // --- Rendu : jouer ----------------------------------------------------------------------------------------------------

  // Pendant une décision, le moteur ne sonde plus les actions ordinaires.
  // Garder leurs dés non consommés uniquement dans l’interface de cette rencontre.
  let desSuspendus = null;
  function oublierSaisiesJouer() {
    const panneau = $('#panneau-jouer');
    panneau.replaceChildren();
    delete panneau.dataset.sourceCible;
    desSuspendus = null;
  }

  function rendreJouer() {
    const panneau = $('#panneau-jouer');
    const r = rencontre();
    if (!r) {
      oublierSaisiesJouer();
      panneau.innerHTML = `<section class="carte"><h2>Aucune rencontre en cours</h2>
        <p>Composez une rencontre depuis la réserve, dans l’onglet Préparer.</p>
        <p><button type="button" class="principal" data-onglet="preparer">Aller à Préparer</button></p></section>`;
      return;
    }
    // On mémorise les dés saisis (hors champs consommés par la dernière action) avant de tout re-rendre.
    const presets = presetsDe(panneau);
    const decisionAvant = panneau.querySelector('#decision');
    if (r.enAttente && !decisionAvant) desSuspendus = presets;
    if (!r.enAttente && desSuspendus) {
      for (const [cle, valeurs] of desSuspendus) presets.set(cle, valeurs);
      desSuspendus = null;
    }
    const ouverts = [...panneau.querySelectorAll('details.domaine[open]')].map(d => d.dataset.domaine);
    const menuOuvert = panneau.querySelector('.acces-domaines details')?.open;
    const actif = document.activeElement;
    const focusId = panneau.contains(actif) && actif.id;
    const gardees = garderChamps(panneau);
    for (const id of champsAVider) gardees.delete(id);
    // RV4 : les cases « opt-jouer-* » du domaine Corruption reflètent l'état de la rencontre (champ
    // désactivé, lecture seule) — jamais restaurées depuis l'ancien rendu, qui écraserait l'état courant.
    // Idem pour les sélecteurs de Zone « zone-p-* » et les traits « traits-zone-* » : rendus depuis l'état
    // (déplacement, Annuler), jamais depuis l'ancien rendu.
    for (const id of [...gardees.keys()]) if (id.startsWith('opt-jouer-') || id.startsWith('zone-p-') || id.startsWith('traits-zone-')) gardees.delete(id);

    const optionsFiltre = ['<option value="tous"' + (ui.filtreRound === 'tous' ? ' selected' : '') + '>Tous les rounds</option>',
      '<option value="0"' + (ui.filtreRound === 0 ? ' selected' : '') + '>Avant le combat</option>'];
    for (let n = 1; n <= r.round; n++) optionsFiltre.push('<option value="' + n + '"' + (ui.filtreRound === n ? ' selected' : '') + '>Round ' + n + '</option>');

    panneau.innerHTML = `
      <section class="carte" id="carte-etat" aria-labelledby="t-etat">
        <h2 id="t-etat">État de la rencontre</h2>
        ${rendreSuperiorite(r)}
        <p class="options-actives">Options actives : ${Object.keys(LIBELLE_OPTION).filter(cle => r.options?.[cle] === true).map(cle => LIBELLE_OPTION[cle]).join(', ') || 'aucune'}</p>
        ${rendreZones(r)}
        ${rendreParticipants(r)}
      </section>
      <section class="carte" id="carte-action" aria-labelledby="t-action">
        <h2 id="t-action">Action</h2>
        <div id="action" tabindex="-1">${rendreAction(r)}</div>
        <p class="barre fin"><button type="button" data-action="terminer-rencontre" title="Reporte blessures, critiques, Destin et états des PJ sur la réserve (p. 214-215, 220)">Terminer la rencontre</button>
        <button type="button" data-action="abandonner-rencontre" title="Sans rien reporter sur la réserve">Abandonner la rencontre</button></p>
        <hr>
        <div class="outils">${rendreOutils(r)}</div>
        <section class="domaines" aria-label="Domaines de la rencontre">
          <details class="domaine" data-domaine="psychique"><summary>Psychique (Core p. 161-166)</summary>${rendrePanneauPsychique(r, ui)}</details>
          <details class="domaine" data-domaine="corruption"><summary>Corruption et possession (Core p. 220-225, IGG p. 50/79-83)</summary>${rendrePanneauCorruption(r, ui)}</details>
          <details class="domaine" data-domaine="montures"><summary>Montures et familiers (Core p. 203, IPG p. 101-103, PL p. 112-114)</summary>${rendrePanneauMonture(r, ui)}</details>
          <details class="domaine" data-domaine="vehicules"><summary>Véhicules (Core p. 225-227, MRG p. 69-73)</summary>${rendrePanneauVehicules(r, ui)}</details>
        </section>
      </section>
      <section class="carte" id="carte-journal" aria-labelledby="t-journal">
        <h2 id="t-journal">Journal</h2>
        <label>Afficher <select id="filtre-round">${optionsFiltre.join('')}</select></label>
        <ol id="journal"></ol>
      </section>`;

    for (const id of ['libre-qui', 'oppose-a', 'oppose-b']) {
      const v = gardees.get(id);
      const el = panneau.querySelector('#' + CSS.escape(id));
      if (v !== undefined && el && [...el.options].some(o => o.value === v)) el.value = v;
    }
    majCompetences('#libre-qui', '#libre-competence');
    majCompetences('#oppose-a', '#oppose-a-comp');
    majCompetences('#oppose-b', '#oppose-b-comp');
    rendreChamps(panneau, gardees);
    resyncConditionnels(panneau);
    majModesTir();
    for (const d of panneau.querySelectorAll('details.domaine')) {
      d.open = ouverts.includes(d.dataset.domaine);
      const retour = document.createElement('a');
      retour.href = r.enAttente ? '#decision' : '#action';
      retour.textContent = r.enAttente ? 'Revenir à la décision' : 'Revenir à l’action';
      d.querySelector('summary').after(retour);
    }
    const menu = panneau.querySelector('.acces-domaines details');
    if (menu) menu.open = !!menuOuvert;
    actualiserDomaines(panneau, r);
    majDesZones(presets);
    ajouterBoutonsLancer(panneau);
    rendreJournal();
    if (r.enAttente) {
      panneau.querySelectorAll('button, input, select:not(#filtre-round)').forEach(b => {
        if (!b.closest('#decision')) b.disabled = true;
      });
      if (!panneau.hidden) $('#decision').focus();
    } else if (!panneau.hidden) {
      if (decisionAvant) $('#action').focus();
      else if (focusId) panneau.querySelector('#' + CSS.escape(focusId))?.focus({ preventScroll: true });
    }
  }

  // --- Rendu : onglet Campagne ------------------------------------------------------------------------------------------

  // Le libellé du type d'entrée et le texte français de chaque ligne viennent de ui-campagne.js
  // (texteEntreeJournalCampagne : ids résolus en noms français, booléens en oui/non, résultat détaillé).

  // Conserver les brouillons, sans réinjecter l’ancienne fiche après un choix, une crise ou une annulation.
  let fichePatron = new Map();
  let subtiliteRendue;

  function enregistrerPatron(remplacement = false) {
    return agir('patron', etat => {
      const campagne = etat.campagne ?? C.creerCampagne();
      const edition = campagne.patron && !remplacement;
      const donnees = {};
      for (const [id, valeur] of garderChamps($('#panneau-campagne .patron-form'))) {
        if (edition && valeur === fichePatron.get(id)) continue;
        const cle = id.slice('camp-patron-'.length);
        donnees[cle] = ['boons', 'liabilities'].includes(cle) ? valeur.split(',').filter(Boolean) : valeur;
      }
      const suivante = edition ? C.modifierPatron(campagne, donnees) : C.definirPatron(campagne, donnees);
      return suivante === campagne ? etat : { ...etat, campagne: suivante };
    });
  }

  function rendreCampagne() {
    const panneau = $('#panneau-campagne');
    const presets = presetsDe(panneau);
    const gardees = garderChamps(panneau);
    for (const id of champsAVider) gardees.delete(id);
    const campagne = seance.etat.campagne ?? C.creerCampagne();
    const entrees = campagne.journal ?? [];
    panneau.innerHTML = `<section class="carte" id="carte-campagne">${rendrePanneauCampagne(seance.etat, ui)}</section>
      <section class="carte" aria-labelledby="t-journal-campagne">
        <h2 id="t-journal-campagne">Journal de campagne</h2>
        ${entrees.length
          ? '<ol id="journal-campagne">' + entrees.map(l => '<li class="j-' + esc(l.type || 'note') + '"><strong>' + esc(LIBELLE_JOURNAL_CAMPAGNE[l.type] ?? l.type ?? 'note') + '</strong> — ' + esc(texteEntreeJournalCampagne(l, { campagne, profils: seance.etat?.reserve?.profils ?? [] })) + '</li>').join('') + '</ol>'
          : '<p class="avis">Aucune entrée pour l’instant.</p>'}
      </section>`;
    const nouvelleFiche = garderChamps(panneau.querySelector('.patron-form'));
    const changement = ['camp-patron-nom', 'camp-patron-faction'].some(id => fichePatron.get(id) !== nouvelleFiche.get(id));
    for (const [id, valeur] of nouvelleFiche) {
      if (changement || fichePatron.get(id) !== valeur) gardees.delete(id);
    }
    fichePatron = nouvelleFiche;
    const subtilite = campagne.subtilite;
    if (subtilite?.actif !== subtiliteRendue?.actif || subtilite?.note !== subtiliteRendue?.note) gardees.delete('camp-sub-note');
    subtiliteRendue = subtilite;
    rendreChamps(panneau, gardees);
    majDesZones(presets);
    ajouterBoutonsLancer(panneau);
  }

  // --- Rendu : onglet Bibliothèque ---------------------------------------------------------------------------------------

  function rendreBibliothequePanneau() {
    const panneau = $('#panneau-bibliotheque');
    const gardees = garderChamps(panneau);
    panneau.innerHTML = `<section class="carte" id="carte-bibliotheque">${rendreBibliotheque(seance.etat, ui)}</section>`;
    rendreChamps(panneau, gardees);
  }

  // --- Rendu : en-tête, onglets, fichiers -------------------------------------------------------------------------------

  const rendreFichiers = () => { $('#versions').hidden = !ui.versions; };

  async function rendreVersions() {
    const liste = await seance.versions();
    const libelles = { 'avant-import': 'avant un import', 'avant-effacement': 'avant un effacement', 'avant-restauration': 'avant une restauration', illisible: 'sauvegarde illisible' };
    $('#versions').innerHTML = liste.length
      ? `<ul>${liste.map(v => `<li>${new Date(v.createdAt).toLocaleString('fr-FR')} — ${esc(libelles[v.reason] ?? v.reason)}
          <button type="button" data-action="restaurer" data-id="${esc(v.id)}">Restaurer</button></li>`).join('')}</ul>`
      : '<p>Aucune version précédente.</p>';
  }

  // --- Liaison avec RPG Map Display -------------------------------------------------------------------------------------
  // Même canal et même protocole que Warhammer/Cthulhu (js/core/map-link-protocol.js) ; la projection des pions est
  // celle d'Imperium (projection-carte.js, lot I5). L'indicateur et le compte « À poser » sont créés ici, à côté de
  // l'état de la sauvegarde.

  function indicateurCarte() {
    const indicateur = document.createElement('span');
    indicateur.id = 'map-link-indicator';
    indicateur.className = 'map-link-indicator';
    indicateur.setAttribute('role', 'status');
    indicateur.setAttribute('aria-live', 'polite');
    indicateur.title = 'Liaison avec RPG Map Display';
    indicateur.innerHTML = '<span class="status-dot" aria-hidden="true"></span><span class="map-link-label"></span>';
    const aPoser = document.createElement('span');
    aPoser.id = 'map-link-pending';
    aPoser.className = 'map-link-pending';
    aPoser.hidden = true;
    $('#statut-sauvegarde').after(indicateur, aPoser);
    renderMapLinkIndicator(indicateur, 'disconnected');
    return { indicateur, aPoser };
  }

  /** Branche la séance sur la carte ; rien si le navigateur n'a pas de BroadcastChannel. */
  function brancherCarte() {
    if (typeof BroadcastChannel !== 'function') return null;
    const { indicateur, aPoser } = indicateurCarte();
    const lien = creerLiaisonCarte({
      channel: new BroadcastChannel(MAP_LINK_CHANNEL),
      getEtat: () => seance.etat,
      onStatus: statut => { if (renderMapLinkIndicator(indicateur, statut) && statut === 'disconnected') message('Carte déconnectée.'); }
    });
    lien.on('placement', vue => renderMapLinkPending(aPoser, vue));
    // Fenêtre « Auras » (contrat §10.2) : l'aura se range sur le participant (`aurasCarte`) par l'action ordinaire de la séance,
    // donc annulable, sauvegardée et exportée comme le reste de la rencontre.
    auras = creerAurasCarte({
      jeu: 'imperium',
      apres: aPoser,
      getParticipants: () => rencontre()?.participants ?? [],
      getRound: () => rencontre()?.round,
      enregistrer: (id, liste) => {
        const r = jouer('aura-carte', rencontreCourante => rencontreAvecAuras(rencontreCourante, id, liste), null);
        return r.erreur ? { ok: false, erreur: r.erreur.message } : { ok: true };
      }
    });
    setInterval(lien.tick, MAP_LINK_PING_MS);
    return lien;
  }

  function rendre() {
    carte?.refresh?.();
    auras?.actualiser();
    const r = rencontre();
    $('#round').textContent = !r ? 'Aucune rencontre'
      : (r.round === 0 && !r.ordre.length) ? 'Avant le combat'
      : r.roundSurprise ? 'Round 0 (surprise)'
      : `Round ${r.round}`;
    $('#superiorite-entete').textContent = `Supériorité : ${r ? r.superiorite : 0}`;
    $('#annuler').disabled = !seance.peutAnnuler();
    $('#retablir').disabled = !seance.peutRetablir();
    for (const onglet of document.querySelectorAll('[role=tab]')) {
      const actif = onglet.dataset.onglet === ui.onglet;
      onglet.setAttribute('aria-selected', String(actif));
      $(`#panneau-${onglet.dataset.onglet}`).hidden = !actif;
    }
    rendrePreparer();
    rendreJouer();
    rendreCampagne();
    rendreBibliothequePanneau();
    rendreFichiers();
    // Les champs de dés consommés par la dernière action réussie sont vidés une seule fois, après tous
    // les panneaux : un rendu intermédiaire (Jouer avant Campagne) ne doit pas les rendre à nouveau.
    champsAVider.clear();
  }

  // --- Événements -------------------------------------------------------------------------------------------------------

  /** Action tactique sans dé : on joue tout de suite pour l'acteur courant. */
  const tactique = (type, fn) => jouer(type, s => fn(s, R.acteurCourant(s)?.id));

  /**
   * « Ajouter à la rencontre (N) » de la Bibliothèque : hors rencontre, copie en réserve et ajout
   * à la composition (Préparer) ; rencontre en cours, RENFORT via `R.ajouterRenfort` (décision MJ
   * 28/11, comme Warhammer C27). Le nombre N est lu dans le champ `data-biblio-n-profil` (I31d).
   */
  /** Nom français d'un profil (réserve, sinon catalogue des livres), jamais son id technique. */
  function nomProfilBiblio(profilId) {
    return seance.etat.reserve.profils.find(p => p.id === profilId)?.nom
      ?? BESTIAIRE_CATALOGUE.find(p => p.id === profilId)?.nom ?? profilId;
  }

  function ajouterDepuisBibliotheque(profilId) {
    const champN = document.querySelector(`[data-biblio-n-profil="${CSS.escape(profilId)}"]`);
    const n = Math.max(1, Math.min(20, Number(champN?.value) || 1));
    const r0 = rencontre();
    if (!r0) {
      const c = ui.compo[profilId] ?? { n: 0, zoneId: null };
      ui.compo[profilId] = { ...c, n: c.n + n, zoneId: c.zoneId ?? zonesActuelles()[0].id };
      ui.onglet = 'preparer'; // avant le rendu déclenché par agir, pour basculer tout de suite
      const r = agir('biblio-composition', etat => ({ ...etat, reserve: copierProfilPourReserve(profilId, etat.reserve).reserve }));
      if (r.change) message(`« ${nomProfilBiblio(profilId)} » × ${n} ajouté à la composition (onglet Préparer).`);
      return r;
    }
    const r = agir('renfort', etat => {
      const copie = copierProfilPourReserve(profilId, etat.reserve);
      // Zone d'arrivée choisie dans la Bibliothèque (décision MJ 30/11), première Zone par défaut.
      const champZone = document.querySelector(`[data-biblio-zone-arrivee="${CSS.escape(profilId)}"]`);
      const zoneId = champZone?.value || etat.rencontre.zones[0]?.id || null;
      return { ...etat, reserve: copie.reserve, rencontre: R.ajouterRenfort(etat.rencontre, copie.reserve, profilId, { zoneId, n }) };
    });
    if (r.change) message(`Renfort : « ${nomProfilBiblio(profilId)} » × ${n} rejoint la rencontre (round ${r0.round}).`);
    return r;
  }

  document.addEventListener('focusin', ev => {
    const d = ev.target.closest('details.domaine');
    if (d && ev.target.matches('input, select, textarea')) d.dernierChamp = ev.target;
  });

  document.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.ouvrir) return ouvrirDomaine(b);
    // Onglets : branche réservée aux vrais onglets [role=tab] — les boutons de la Bibliothèque
    // portent aussi data-onglet (« armes », …) et ne doivent pas changer d'écran (bogue I32a).
    if (b.matches('[role=tab]') && b.dataset.onglet) { ui.onglet = b.dataset.onglet; return rendre(); }
    const id = b.dataset.id;
    if (b.dataset.relanceScroll !== undefined) {
      // Rouleau consacré (IPG p. 95) : « Relancer » / « Garder », chacun avec sa zone de dés.
      const relancer = b.dataset.relanceScroll === 'true' || b.dataset.relanceScroll === '1';
      const zone = b.parentElement?.querySelector('.saisie-des');
      return jouerSaisi('relance-scroll', (s, d) => R.relancerScroll(s, { id: zone?.dataset.id ?? '', relancer }, d), zone ? champsDeZone(zone) : []);
    }
    if (b.dataset.forgerAme !== undefined) {
      // p. 220 : « Forger son âme » se choisit APRÈS le tirage (mutation déjà tirée, p. 224) — sans dé.
      const forger = b.dataset.forgerAme === 'true' || b.dataset.forgerAme === '1';
      return jouer('forger-ame', s => R.choisirForgerAme(s, { forger }));
    }
    if (b.dataset.tirEnMelee) {
      // Balle perdue du tir en mêlée (option p. 314) : un bouton par candidat.
      const cid = b.dataset.tirEnMelee;
      return jouerSaisi('tir-en-melee', (s, d) => R.choisirTirEnMelee(s, cid, d), champsDeZone($('#des-tir-en-melee-' + cid)));
    }
    if (b.dataset.egaliteInit) {
      const gagnant = b.dataset.egaliteInit;
      return jouerSaisi('egalite-init', (s, d) => R.resoudreEgaliteInitiative(s, gagnant, d), champsDeZone($('#des-egalite-init-' + gagnant)));
    }
    if (b.dataset.inversion) {
      const oid = b.dataset.inversion;
      const zone = b.parentElement?.querySelector('.saisie-des');
      return jouerSaisi('inversion', (s, d) => R.choisirInversion(s, oid, d), zone ? champsDeZone(zone) : []);
    }
    if (b.dataset.egalite) {
      const decision = b.dataset.egalite;
      const champs = decision === 'relancer' ? champsDeZone($('#des-egalite')) : [];
      return jouerSaisi('egalite', (s, d) => R.trancherEgalite(s, decision, d), champs);
    }
    // Boutons des sous-vues avec zone de dés : requête de la table fusionnée, dés de la zone du bouton.
    const zoneIdBouton = BOUTON_ZONE[b.id];
    if (zoneIdBouton) {
      const zone = $('#' + CSS.escape(zoneIdBouton));
      if (!zone) return;
      const kind = zone.dataset.zoneDes;
      const requete = requeteDeZone(kind, zone);
      if (!requete) return;
      if (TYPES_CAMPAGNE.has(kind)) {
        const estTable = requete.action === 'tirerTableMRG' || requete.action === 'tirerTableInquisitionMJ';
        const fn = estTable ? (_camp, d) => C[requete.action](requete.params.nomTable, requete.params, d)
          : (camp, d) => C[requete.action](camp, requete.params, d);
        return jouerCampagneSaisi(kind, fn, champsDeZone(zone), requete);
      }
      if (typeof R[requete.action] !== 'function') return;
      return jouerSaisi(kind, (s, d) => R[requete.action](s, requete.params, d), champsDeZone(zone));
    }
    // Boutons d'un véhicule en jeu : zone dans le même fieldset.vehicule.
    const clsVeh = Object.keys(CLASSE_ZONE_VEHICULE).find(c => b.classList.contains(c));
    if (clsVeh) {
      const fs = b.closest('fieldset.vehicule[data-vehicule-id]');
      const zone = fs?.querySelector(`[data-zone-des="${PREFIXE_ZONE_VEHICULE[CLASSE_ZONE_VEHICULE[clsVeh]]}"]`);
      if (!zone) return;
      const requete = requeteDeZone(zone.dataset.zoneDes, zone);
      if (!requete || typeof R[requete.action] !== 'function') return;
      return jouerSaisi(zone.dataset.zoneDes, (s, d) => R[requete.action](s, requete.params, d), champsDeZone(zone));
    }
    switch (b.dataset.action ?? b.id) {
      case 'composer': return composer();
      case 'nouveau-profil': ui.edition = { cible: 'profil', id: null }; return rendre();
      case 'modifier-profil': ui.edition = { cible: 'profil', id }; return rendre();
      case 'corriger-destin': {
        const destin = b.closest('.corriger-suivi').querySelector('[data-suivi="destin"]').value;
        return agir('destin-corrige', etat => ({ ...etat, reserve: corrigerDestin(etat.reserve, id, destin) }));
      }
      case 'nouvelle-arme': ui.edition = { cible: 'arme', id: null }; return rendre();
      case 'modifier-arme': ui.edition = { cible: 'arme', id }; return rendre();
      case 'fermer-formulaire': ui.edition = null; return rendre();
      case 'supprimer-profil': return confirmer(b, 'Confirmer la suppression', () => agir('profil-supprime', etat => supprimerProfilDeSeance(etat, id)));
      case 'supprimer-arme': return agir('arme-supprimee', etat => ({ ...etat, reserve: supprimerArme(etat.reserve, id) }));
      case 'ajouter-zone': {
        const zones = zonesActuelles();
        let n = zones.length + 1;
        while (zones.some(z => z.id === `zone-${n}`)) n++;
        ui.zones = [...zones, { id: `zone-${n}`, nom: `Zone ${n}`, traits: [] }];
        return rendre();
      }
      case 'supprimer-zone': {
        const zones = zonesActuelles();
        if (zones.length <= 1) return;
        ui.zones = zones.filter(z => z.id !== id);
        for (const [pid, c] of Object.entries(ui.compo)) if (c.zoneId === id) ui.compo[pid] = { ...c, zoneId: null };
        return rendre();
      }
      case 'terminer-rencontre': return agir('fin-rencontre', terminerRencontre);
      case 'abandonner-rencontre': return confirmer(b, 'Confirmer : rien n’est reporté', () => { ui.onglet = 'preparer'; agir('abandon-rencontre', etat => ({ ...etat, rencontre: null })); });
      case 'annuler': if (seance.annuler()) rendre(); return;
      case 'retablir': if (seance.retablir()) rendre(); return;
      case 'exporter': return exporter();
      case 'versions': ui.versions = !ui.versions; rendre(); if (ui.versions) rendreVersions(); return;
      case 'restaurer': return seance.restaurer(id).then(() => { ui.versions = false; oublierSaisiesJouer(); rendre(); message('Version précédente restaurée.'); }, e => message(e.message, 'erreur'));
      case 'effacer': return confirmer(b, 'Confirmer : repartir de la réserve de départ', async () => {
        try { await seance.effacer(); } catch (erreur) { return message(erreur.message, 'erreur'); }
        ui.edition = null; ui.compo = {}; ui.zones = null; ui.onglet = 'preparer';
        ui.superiorite = 0; ui.surprise = ''; ui.filtreRound = 'tous';
        rendre();
        message('Séance effacée. L’ancienne reste dans « Versions précédentes ».'); });
      case 'importer': return $('#fichier-import').click();
      // --- Onglet Jouer ---
      case 'superiorite-moins': return jouer('superiorite', s => R.ajusterSuperiorite(s, -1, 'ajustement MJ'));
      case 'superiorite-plus': return jouer('superiorite', s => R.ajusterSuperiorite(s, 1, 'ajustement MJ'));
      case 'engager': return jouer('engagement', s => R.engager(s, $('#engager-a').value, $('#engager-b').value));
      case 'desengager': return jouer('desengagement', s => R.desengager(s, b.dataset.a, b.dataset.b));
      case 'ajouter-etat': {
        const selNiv = $('#etat-niveau-' + id);
        const niveau = selNiv && !selNiv.hidden ? selNiv.value : 'mineur';
        return jouer('etat', s => R.appliquerEtat(s, { id, etat: $('#etat-add-' + id).value, niveau }));
      }
      case 'retirer-etat': return jouer('etat', s => R.retirerEtat(s, { id, etat: b.dataset.etat }));
      // RV4 : champ de force activé/désactivé en action gratuite (p. 142) et parade d'une zone au bouclier (p. 142, 207).
      case 'basculer-champ-force': return jouer('champ-force', s => R.basculerChampForce(s, { id, actif: b.dataset.actif === '1' }));
      case 'parer-bouclier-zone': {
        const zoneSourceId = $('#parer-zone-' + id)?.value ?? rencontre()?.zones?.[0]?.id ?? '';
        return jouer('bouclier-zone', s => R.parerBouclierZone(s, { id, zoneSourceId }));
      }
      case 'traiter-critique': {
        const cible = $('#soins-cible');
        if (cible) cible.value = id;
        const mode = $('#soins-mode');
        if (mode) mode.value = 'critique';
        const competence = $('#soins-competence');
        majDesZones();
        const zone = $('#des-soins'); // absent avant le round 1 : aucun champ de dé à lire
        return jouerSaisi('soins', (s, d) => R.traiterCritique(s, { id: R.acteurCourant(s)?.id, cibleId: id, competence: competence ? competence.value : undefined }, d), zone ? champsDeZone(zone) : []);
      }
      case 'depenser-destin':
        return jouerSaisi('destin', (s, d) => R.depenserDestin(s, id, $('#destin-effet-' + id).value, paramsDestin(id), d), champsDeZone($('#des-destin-' + id)));
      case 'bruler-destin': {
        const effet = $('#destin-brule-' + id).value;
        let params = {};
        if (effet === 'pourEmpereur') {
          const r = validerEntier($('#destin-jet-' + id).value, { min: 1, max: 100, libelle: 'Jet de dé pour l’Empereur' });
          if (!r.ok) return bloquerSaisie($('#destin-jet-' + id), r.message);
          params = { jet: r.valeur };
        }
        return jouer('destin-brule', s => R.brulerDestin(s, id, effet, params));
      }
      case 'commencer': return jouerSaisi('commencer', (s, d) => R.commencerRound(s, { des: d }), champsDeZone($('#des-commencer')));
      case 'attaquer': return jouerSaisi('attaque-melee', (s, d) => R.attaquerMelee(s, paramsMelee(), d), champsDeZone($('#des-melee')));
      case 'tirer': return jouerSaisi('attaque-distance', (s, d) => R.attaquerDistance(s, paramsTir(), d), champsDeZone($('#des-tir')));
      case 'fin-tour': return jouerSaisi('tour', (s, d) => R.passerTour(s, d), champsDeZone($('#des-tour')));
      case 'soigner': return jouerSaisi('soins', (s, d) => R.premiersSoins(s, paramsSoins(), d), champsDeZone($('#des-soins')));
      case 'libre-lancer': return jouerSaisi('test-libre', (s, d) => R.testLibre(s, paramsLibre(), d), champsDeZone($('#des-libre')));
      case 'oppose-lancer': return jouerSaisi('test-oppose', (s, d) => R.testOppose(s, paramsOppose(), d), champsDeZone($('#des-oppose')));
      case 'viser': return tactique('viser', (s, acteurId) => R.viser(s, { id: acteurId }));
      case 'esquiver': return tactique('esquiver', (s, acteurId) => R.esquiver(s, { id: acteurId }));
      case 'se-couvrir': return tactique('couvert', (s, acteurId) => R.seMettreACouvert(s, { id: acteurId, couvert: $('#tactique-couvert').value }));
      case 'se-desengager': return tactique('desengagement', (s, acteurId) => R.seDesengager(s, { id: acteurId, cibleId: null }));
      case 'prendre-initiative': return tactique('initiative', (s, acteurId) => R.prendreInitiative(s, { id: acteurId }));
      case 'recharger': return tactique('recharger', (s, acteurId) => R.recharger(s, { id: acteurId, armeId: $('#tactique-recharger').value }));
      case 'aider': return tactique('aider', (s, acteurId) => R.aider(s, { id: acteurId, cibleId: $('#tactique-aider').value }));
      case 'fuir': return confirmer(b, 'Confirmer la fuite', () => tactique('fuir', (s, acteurId) => R.fuir(s, { id: acteurId })));
      // --- Sous-vues de la rencontre : actions sans dé ---
      case 'basculer-option': return jouer('option-regle', s => R.definirOptionsRegles(s, { [b.dataset.option]: b.dataset.valeur === '1' }));
      case 'cesser-pouvoir-soutenu': return jouer('pouvoir-soutenu', s => R.cesserPouvoirSoutenu(s, { id: R.acteurCourant(s)?.id ?? id, pouvoirId: b.dataset.pouvoirId || null }));
      case 'opposer-attaque-daemonhost': {
        const drBrut = String($('#dh-dr')?.value ?? '').trim();
        const jetBrut = String($('#dh-jet')?.value ?? '').trim();
        const attaque = { id: $('#dh-attaque')?.value ?? '', dr: drBrut === '' ? null : Number(drBrut), jet: jetBrut === '' ? null : Number(jetBrut) };
        const r0 = rencontre();
        const abjurations = (r0?.abjurationsEnCours ?? []).filter(a => (a?.round ?? null) === r0.round).map(a => ({ id: a.id, dr: Number(a.dr ?? 0) }));
        return jouer('daemonhost', s => R.opposerAttaqueDaemonhost(s, { attaque, abjurations }));
      }
      case 'lier-demon': return jouer('lier-demon', s => R.lierDemon(s, {
        roleDemon: $('#lier-role')?.value ?? b.dataset.role ?? 'troupe',
        progression: Number($('#lier-progression')?.value ?? 0) || 0,
        drAjoute: Number($('#lier-drajoute')?.value ?? 0) || 0,
        maladresse: !!$('#lier-maladresse')?.checked
      }));
      case 'corruption-daemonblade': {
        // Le Porteur et la case « Point de Destin dépensé » lus dans le formulaire priment sur le bouton.
        const porteur = $('#lame-id')?.value || b.dataset.id || id;
        const depense = $('#lame-destin') ? $('#lame-destin').checked : b.dataset.depense !== '0';
        return jouer('daemonblade', s => R.corruptionDaemonblade(s, { id: porteur, depenseOuBruleDestin: depense }));
      }
      case 'monter': {
        // Remonte vérifiée par la carte (contrat §8.2) : rien n'est changé tant que la carte n'a pas répondu ok.
        const params = { id: b.dataset.id ?? id, montureId: $('#monture-candidate')?.value ?? b.dataset.montureId ?? '', sanglage: !!$('#monture-sanglage')?.checked };
        return verifierRemonte(carte, rencontre(), params).then(v => {
          if (!v.ok) return message(v.message, 'erreur');
          return jouer('monter', s => R.monterSurCreature(s, params));
        });
      }
      case 'descendre': return jouer('descendre', s => R.descendreDeMonture(s, { id: b.dataset.id ?? id }));
      case 'obeissance-familier': return jouer('obeissance-familier', s => R.evaluerObeissanceFamilier(s, {
        familierId: b.dataset.familierId ?? $('#familier-cible')?.value ?? '',
        ordonneParMaitre: !!$('#familier-ordre')?.checked,
        conformeInstinct: !!$('#familier-conforme')?.checked,
        missionsSansEntrainement: Number($('#familier-missions')?.value ?? 0) || 0
      }));
      case 'ajouter-vehicule': {
        const catalogueId = $('#vehicule-catalogue')?.value ?? b.dataset.vehicule ?? '';
        const zoneId = $('#vehicule-zone')?.value ?? b.dataset.zoneid ?? (rencontre()?.zones?.[0]?.id ?? zonesActuelles()[0].id);
        return jouer('ajout-vehicule', s => R.ajouterVehicule(s, instancierVehicule(s, catalogueId, zoneId)));
      }
      case 'embarquer-vehicule': {
        const fs = b.closest('fieldset.vehicule[data-vehicule-id]');
        return jouer('embarquer', s => R.embarquerVehicule(s, {
          id: fs?.querySelector('.veh-embarquer-id')?.value ?? '',
          vehiculeId: b.dataset.vehiculeid ?? fs?.dataset.vehiculeId ?? '',
          poste: fs?.querySelector('.veh-embarquer-poste')?.value ?? 'passager'
        }));
      }
      case 'deplacer-vehicule': {
        const fs = b.closest('fieldset.vehicule[data-vehicule-id]');
        return jouer('deplacer-vehicule', s => R.deplacerVehicule(s, { vehiculeId: b.dataset.vehiculeid ?? fs?.dataset.vehiculeId ?? '', zoneId: fs?.querySelector('.veh-deplacer-zone')?.value ?? '' }));
      }
      // --- Onglet Bibliothèque ---
      case 'biblio-onglet': ui.biblio = { ...ui.biblio, onglet: b.dataset.onglet, dossier: null, fiche: null }; return rendre();
      case 'biblio-dossier': ui.biblio = { ...ui.biblio, dossier: b.dataset.dossier || null }; return rendre();
      case 'biblio-fiche': ui.biblio = { ...ui.biblio, fiche: b.dataset.profil ?? null }; return rendre();
      case 'copier-reserve': {
        const r = agir('biblio-copie', etat => ({ ...etat, reserve: copierProfilPourReserve(b.dataset.profil ?? id, etat.reserve).reserve }));
        if (r.change) message(`« ${b.dataset.profil ?? id} » copié dans la réserve.`);
        return r;
      }
      case 'ajouter-rencontre': return ajouterDepuisBibliotheque(b.dataset.profil ?? id);
      // --- Onglet Campagne : actions sans dé ---
      case 'patron-predefini': return agir('patron-predefini', etat => ({ ...etat, campagne: C.definirPatronPredefini(etat.campagne ?? C.creerCampagne(), $('#camp-patron-predef')?.value ?? b.dataset.patronId) }));
      case 'patron-inquisition-mj': {
        const fiche = C.PATRONS_INQUISITION_MJ.find(x => x.id === ($('#camp-patron-iggj')?.value ?? b.dataset.patronId)) ?? null;
        if (!fiche) return message('Patron Inquisiteur introuvable.', 'erreur');
        return agir('patron-iggj', etat => {
          let camp = etat.campagne ?? C.creerCampagne();
          camp = C.definirPatron(camp, { nom: fiche.nom, faction: fiche.faction, ordo: fiche.ordo, philosophie: fiche.philosophie, comportement: fiche.comportement, solde: fiche.solde, boons: [...(fiche.boons ?? [])], liabilities: [...(fiche.liabilities ?? [])], source: fiche.source });
          for (const [fid, v] of Object.entries(fiche.influencePatron ?? {})) {
            const delta = (Number(v) || 0) - (camp.influencePatron?.[fid] ?? 0);
            if (delta !== 0) camp = C.ajusterInfluencePatron(camp, fid, delta, `patron-iggj:${fiche.id}`);
          }
          return { ...etat, campagne: camp };
        });
      }
      case 'definir-patron': return enregistrerPatron();
      case 'remplacer-patron': return confirmer(b, 'Confirmer le remplacement et le recalcul', () => enregistrerPatron(true));
      case 'ajuster-influence-patron': return agir('influence-patron', etat => ({ ...etat, campagne: C.ajusterInfluencePatron(etat.campagne ?? C.creerCampagne(), b.dataset.faction, Number(b.dataset.delta) || 0, $('#camp-inf-motif')?.value ?? '') }));
      case 'ajuster-influence-personnelle': return agir('influence-personnelle', etat => ({ ...etat, campagne: C.ajusterInfluencePersonnelle(etat.campagne ?? C.creerCampagne(), b.dataset.perso, b.dataset.faction, Number(b.dataset.delta) || 0, $('#camp-inf-motif')?.value ?? '') }));
      case 'ajouter-contact': return agir('contact', etat => ({ ...etat, campagne: C.ajouterContact(etat.campagne ?? C.creerCampagne(), {
        nom: $('#camp-contact-nom')?.value ?? '', factionId: $('#camp-contact-faction')?.value || null,
        persoId: $('#camp-contact-perso')?.value || null, influence: lireInfluenceContact(),
        role: $('#camp-contact-role')?.value ?? ''
      }) }));
      case 'contact-predefini': {
        const fiche = C.CONTACTS_INQUISITION_MJ.find(x => x.id === ($('#camp-contact-predef')?.value ?? b.dataset.contactId)) ?? null;
        if (!fiche) return message('Contact nommé introuvable.', 'erreur');
        return agir('contact-predefini', etat => ({ ...etat, campagne: C.ajouterContact(etat.campagne ?? C.creerCampagne(), {
          nom: fiche.nom, factionId: fiche.factionId, persoId: $('#camp-contact-perso')?.value || null,
          influence: lireInfluenceContact(), role: fiche.role ?? '', source: fiche.source ?? ''
        }) }));
      }
      case 'consolider-influence': return agir('consolider-influence', etat => ({ ...etat, campagne: C.consoliderInfluence(etat.campagne ?? C.creerCampagne(), { persoId: $('#camp-consol-perso')?.value ?? '', factionId: $('#camp-consol-faction')?.value ?? '', contactIds: null }) }));
      case 'activer-subtilite': {
        const actif = b.dataset.actif === '1';
        const saisie = actif ? String($('#camp-sub-note')?.value ?? '').trim() : '';
        return agir('subtilite', etat => ({ ...etat, campagne: C.activerSubtilite(etat.campagne ?? C.creerCampagne(), {
          actif, note: saisie === '' ? undefined : Number(saisie)
        }) }));
      }
      case 'appliquer-checklist-subtilite': return agir('checklist-subtilite', etat => {
        if (!etat.campagne?.subtilite?.actif) return etat;
        return { ...etat, campagne: C.appliquerChecklistSubtilite(etat.campagne, {
          temoins: !!$('#camp-sub-temoins')?.checked, preuves: !!$('#camp-sub-preuves')?.checked, positif: !!$('#camp-sub-positif')?.checked
        }) };
      });
      case 'ajouter-hireling': return agir('hireling', etat => ({ ...etat, campagne: C.ajouterHireling(etat.campagne ?? C.creerCampagne(), {
        nom: $('#camp-hire-nom')?.value ?? '', type: $('#camp-hire-type')?.value ?? '',
        factionId: $('#camp-hire-faction')?.value || null, persoId: $('#camp-hire-perso')?.value || null,
        loyaute: String($('#camp-hire-loyaute')?.value ?? '').trim() === '' ? null : Number($('#camp-hire-loyaute')?.value),
        role: $('#camp-hire-role')?.value ?? ''
      }) }));
      case 'ajuster-loyaute-hireling': return agir('loyaute-hireling', etat => ({ ...etat, campagne: C.ajusterLoyauteHireling(etat.campagne ?? C.creerCampagne(), b.dataset.hirelingId, Number(b.dataset.delta) || 0, $('#camp-loy-motif')?.value ?? '') }));
      // --- I32c : crise de foi, érosion des contacts, Influence d'un contact, recherche d'archives ---
      // Crise de foi (IPG p. 35) : le MJ choisit aussi la nouvelle Philosophie (axe opposé),
      // l'Avantage et le Handicap de remplacement.
      case 'crise-de-foi': return agir('crise-de-foi', etat => ({ ...etat, campagne: C.declencherCriseDeFoi(etat.campagne ?? C.creerCampagne(), {
        nouvellePhilosophie: $('#camp-crise-philosophie')?.value || null,
        nouveauBoon: $('#camp-crise-boon')?.value || null,
        nouvelleLiability: $('#camp-crise-liability')?.value || null,
        factionGain: $('#camp-crise-faction')?.value || null
      }) }));
      case 'verifier-erosion': return agir('erosion', etat => ({ ...etat, campagne: C.verifierErosionContacts(etat.campagne ?? C.creerCampagne(), { persoId: $('#camp-erosion-perso')?.value ?? '', factionId: $('#camp-erosion-faction')?.value ?? '' }) }));
      case 'modifier-influence-contact': return agir('influence-contact', etat => ({ ...etat, campagne: C.modifierInfluenceContact(etat.campagne ?? C.creerCampagne(), b.dataset.contactId, Number(b.dataset.delta) || 0, $('#camp-inf-motif')?.value ?? '') }));
      case 'delai-recherche-archive': {
        // MRG p. 108 : 1d10 - Influence du Patron - Influence personnelle ; 10 naturel -> +1d10 (relance).
        // `delaiRechercheArchive` ne prend pas la campagne : résultat affiché en message, rien d'écrit.
        const el = $('#camp-arch-jet');
        const r = validerEntier(el?.value, { min: 1, max: 10, libelle: 'Recherche d’archives (1d10, MRG p. 108)' });
        if (!r.ok) { bloquerSaisie(el, r.message); return { change: false, erreur: null }; }
        const lancers = [r.valeur];
        const rel = String($('#camp-arch-relance')?.value ?? '').trim();
        if (rel !== '') {
          const rv = validerEntier(rel, { min: 1, max: 10, libelle: 'Relance bureaucratique (1d10, MRG p. 108)' });
          if (!rv.ok) { bloquerSaisie($('#camp-arch-relance'), rv.message); return { change: false, erreur: null }; }
          lancers.push(rv.valeur);
        }
        const camp = seance.etat.campagne ?? C.creerCampagne();
        const faction = $('#camp-arch-faction')?.value ?? '';
        const perso = $('#camp-arch-perso')?.value ?? '';
        const ip = Number(camp.influencePatron?.[faction] ?? 0) || 0;
        const ipe = Number(camp.influencePersonnelle?.[perso]?.[faction] ?? 0) || 0;
        try {
          const res = C.delaiRechercheArchive({ influencePatron: ip, influencePersonnelle: ipe }, fournisseurStrict({ d100: [], lancers }));
          message(`Recherche d’archives (MRG p. 108) : 1d10=${res.jet} - Influence du Patron ${ip} - Influence personnelle ${ipe} = ${res.total} -> ${res.delaiMinimal ? 'quelques heures' : `${res.jours} jour(s)`}${res.relance ? ` (relance +${res.relance})` : ''}.`, 'info');
        } catch (erreur) { message(`Impossible : ${erreur.message}`, 'erreur'); return { change: false, erreur }; }
        return { change: false, erreur: null };
      }
      default:
    }
  });

  document.addEventListener('change', ev => {
    const el = ev.target;
    if (ciblesDomaines.includes(el.id)) {
      const panneau = $('#panneau-jouer');
      panneau.dataset.sourceCible = el.id;
      actualiserDomaines(panneau, rencontre());
    }
    if (el.dataset?.compo) {
      const courant = ui.compo[el.dataset.compo] ?? { n: 0, zoneId: null };
      ui.compo[el.dataset.compo] = { ...courant, n: el.type === 'checkbox' ? Number(el.checked) : Math.max(0, Math.min(9, Number(el.value) || 0)) };
    } else if (el.dataset?.compoZone) {
      const courant = ui.compo[el.dataset.compoZone] ?? { n: 0, zoneId: null };
      ui.compo[el.dataset.compoZone] = { ...courant, zoneId: el.value || null };
    } else if (el.dataset?.zoneNom) {
      ui.zones = zonesActuelles().map(z => (z.id === el.dataset.zoneNom ? { ...z, nom: el.value } : z));
      return rendre(); // les sélecteurs de zone doivent reflèter le nouveau nom
    } else if (el.id === 'superiorite-initiale') {
      ui.superiorite = el.value; // le plafonnement 0-3 est celui du moteur (p. 196)
    } else if (el.id === 'surprise') {
      ui.surprise = el.value;
    } else if (el.id === 'fichier-import') { importerFichier(el); return;
    } else if (el.id === 'filtre-round') {
      ui.filtreRound = el.value === 'tous' ? 'tous' : Number(el.value);
      return rendreJournal();
    } else if (el.dataset?.zoneP) {
      return jouer('deplacer-zone', s => R.deplacerZone(s, el.dataset.zoneP, el.value));
    } else if (el.dataset?.traitsZone) {
      return jouer('traits-zone', s => R.definirTraitsZone(s, el.dataset.traitsZone, lireTraits(el.value)));
    } else if (el.id === 'tir-arme') {
      majModesTir(); majDesZones(); return;
    } else if (el.dataset?.destinBrule) {
      const jet = $('#destin-jet-' + el.dataset.destinBrule);
      if (jet) jet.hidden = el.value !== 'pourEmpereur';
      return;
    } else if (el.dataset?.destinEffet) {
      const sel = $('#destin-etat-' + el.dataset.destinEffet);
      if (sel) sel.hidden = el.value !== 'retirerEtat';
      majDesZones(); return;
    } else if (el.dataset?.etatAdd) {
      const def = ETATS.find(e => e.id === el.value);
      const niv = $('#etat-niveau-' + el.dataset.etatAdd);
      if (niv) niv.hidden = !(def && def.niveaux);
      return;
    } else if (['libre-qui', 'oppose-a', 'oppose-b'].includes(el.id)) {
      majCompetences('#' + el.id, el.id === 'libre-qui' ? '#libre-competence' : '#' + el.id + '-comp');
      majDesZones(); return;
    } else if (el.dataset?.biblioLivre !== undefined || el.dataset?.biblioRole !== undefined) {
      // Filtres livre / rôle de la Bibliothèque (resynchronisés dans ui.biblio).
      ui.biblio = { ...ui.biblio, livre: el.dataset.biblioLivre !== undefined ? el.value : (ui.biblio.livre ?? ''), role: el.dataset.biblioRole !== undefined ? el.value : (ui.biblio.role ?? '') };
      return rendre();
    } else if (el.dataset?.biblioTexte !== undefined) {
      ui.biblio = { ...ui.biblio, texte: el.value };
      return rendre();
    } else if (el.dataset?.optionRegle) {
      ui.options[el.dataset.optionRegle] = el.checked; // options de règles de la composition (Préparer)
    } else if (el.id === 'vehicule-catalogue' || el.id === 'vehicule-zone') {
      // Le bouton « Ajouter le véhicule » resynchronise ses data-* : catalogue, zone et id d'instance
      // recalculé par prochainIdVehicule (note I30b, p. 225-226).
      const bAjout = el.closest('#panneau-jouer')?.querySelector('[data-action="ajouter-vehicule"]');
      if (bAjout) {
        const catalogueId = $('#vehicule-catalogue')?.value ?? bAjout.dataset.vehicule ?? '';
        const zoneId = $('#vehicule-zone')?.value ?? bAjout.dataset.zoneid ?? '';
        bAjout.dataset.vehicule = catalogueId;
        bAjout.dataset.zoneid = zoneId;
        bAjout.dataset.instanceId = rencontre() ? prochainIdVehicule(rencontre(), catalogueId) : bAjout.dataset.instanceId;
      }
      majDesZones(); return;
    } else if (el.id === 'monture-candidate') {
      // Le bouton « Monter » resynchronise sa monture (data-monture-id, p. 203).
      const bMonter = el.closest('#panneau-jouer')?.querySelector('[data-action="monter"]');
      if (bMonter) bMonter.dataset.montureId = el.value;
      return;
    } else if (el.id === 'camp-act-participant') {
      // RV8 : la liste des Contacts proposés à l'activité suit le personnage choisi (Core p. 232).
      ui.participantActivite = el.value;
      return rendre();
    } else if (el.id === 'corr-liste-cible') {
      // La liste « Mutations, Malignités, Périls et Marques » suit le Participant choisi.
      ui.cibleListe = el.value || null;
      return rendre();
    } else if (el.closest?.('#panneau-jouer') || el.closest?.('#panneau-campagne')) {
      recopierChampZone(el); // recopie du champ dans le data-* de sa zone (POINT-9), puis re-sondage
      majDesZones(); return;
    }
  });
  document.addEventListener('input', ev => {
    if (ev.target.closest?.('#form-profil')) return majDerives();
    const el = ev.target;
    if (el.matches('[aria-invalid="true"]')) {
      el.removeAttribute('aria-invalid');
      el.closest('[data-zone-des]')?.querySelector('#refus-de')?.remove();
    }
    if (el.dataset?.biblioTexte !== undefined) { ui.biblio = { ...ui.biblio, texte: el.value }; return; } // re-rendu au « change » seulement
    if (el.closest?.('#panneau-jouer') || el.closest?.('#panneau-campagne')) { recopierChampZone(el); majDesZones(); }
  });
  document.addEventListener('submit', ev => {
    ev.preventDefault();
    if (ev.target.id === 'form-profil') enregistrerProfil(ev.target);
    else if (ev.target.id === 'form-arme') enregistrerArme(ev.target);
  });
  // Raccourcis 1-4 pour les 4 onglets, hors saisie (input, select, textarea).
  document.addEventListener('keydown', ev => {
    if (ev.target.closest?.('input, select, textarea')) return;
    const onglets = ['preparer', 'jouer', 'campagne', 'bibliotheque'];
    const n = Number(ev.key);
    if (n >= 1 && n <= 4 && String(n) === ev.key) { ui.onglet = onglets[n - 1]; rendre(); }
  });

  // --- Menu Fichiers ----------------------------------------------------------------------------------------------------

  function exporter() {
    const blob = new Blob([JSON.stringify(seance.exporter(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imperium-sauvegarde-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    message('Téléchargement demandé. Vérifiez le fichier de sauvegarde.');
  }

  function importerFichier(input) {
    const fichier = input.files[0];
    if (!fichier) return;
    const lecteur = new FileReader();
    lecteur.onload = async () => {
      try {
        const bilan = await seance.importer(String(lecteur.result));
        oublierSaisiesJouer();
        ui.edition = null; ui.compo = {}; ui.zones = null;
        ui.superiorite = 0; ui.surprise = ''; ui.filtreRound = 'tous';
        rendre();
        message(`Sauvegarde chargée : ${bilan.profils} profil(s), ${bilan.armes} arme(s)${bilan.rencontre ? ', rencontre en cours' : ''}. ${seance.etatSauvegarde().disponible ? 'La séance précédente reste dans « Versions précédentes ».' : 'En mémoire uniquement. Exportez avant de quitter.'}`);
      } catch (erreur) { message(`Sauvegarde non chargée : ${erreur.message}`, 'erreur'); }
    };
    lecteur.readAsText(fichier);
    input.value = '';
  }

  // --- Démarrage --------------------------------------------------------------------------------------------------------

  async function demarrer() {
    seance = creerSeance({
      surSauvegarde: erreur => { $('#statut-sauvegarde').textContent = erreur ? `Sauvegarde impossible : ${erreur.message}` : `Sauvegardé à ${new Date().toLocaleTimeString('fr-FR')}`; }
    });
    sortie = brancherSortieJeu(seance, exporter);
    initThemeManager();
    let issue;
    try { issue = await seance.demarrer(); } catch (erreur) {
      issue = 'sans';
      $('#statut-sauvegarde').textContent = `Sans sauvegarde : ${erreur.message}`;
    }
    if (issue === 'illisible') message('La sauvegarde était illisible : repartie de la réserve de départ (l’ancienne reste dans « Versions précédentes »).', 'erreur');
    $('#statut-sauvegarde').textContent ||= issue === 'reprise' ? 'Séance reprise depuis la sauvegarde' : 'Nouvelle séance';
    ui.onglet = rencontre() ? 'jouer' : 'preparer';
    carte = brancherCarte();
    rendre();
    document.body.dataset.pret = '1';
  }
  demarrer();
}

// Porte de connexion (10/12/2026) : l'interface ne se lance qu'une fois le compte Google connecté.
let sortie;
if (typeof document !== 'undefined' && document.getElementById('imperium-app')) {
  exigerConnexion(undefined, () => sortie?.fermer()).then(lancerInterface);
}
