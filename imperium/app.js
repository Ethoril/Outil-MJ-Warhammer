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
 * Le rendu de Préparer (réserve, formulaires, composition) est dans `ui-preparer.js` (`creerPreparer`), celui des blocs de
 * Jouer (participants, zones, décisions en attente, action du tour, outils) dans `ui-jouer.js` (`creerJouer`) : le contexte de
 * la page leur est passé en paramètre. Restent ici `lancerInterface`, le panneau Jouer (`rendreJouer`), Campagne, Bibliothèque
 * et les événements.
 *
 * Imports : uniquement `imperium/` et les modules communs du chapeau (liste gardée par
 * tests/unit/chapeau/modules-communs.test.mjs). Rien de Warhammer. Le nom de la base et le préfixe des
 * clés viennent du registre `js/core/jeux.js` : aucune base ni clé `wfrp*` ni `cthulhu.*` n’est lue,
 * écrite ni supprimée. Interface et messages en français ; yards = mètres, même valeur.
 */
import { esc, creerSocleJeu } from '../js/ui/socle-jeu.js';
import {
  creerSeance, terminerRencontre, effacesALaCloture, supprimerProfilDeSeance, corrigerDestin, corrigerSuivi,
  nouvelleSeance, reposer, finDeMission, jouerActivite
} from './seance.js';
import { ajouterArme, supprimerArme } from './profils.js';
import { CARACS, ETATS } from './regles.js';
import * as R from './rencontre.js';
import { validerEntier, tirerCase, fournisseurStrict, sondeAction, sondeCampagne } from './saisie-des.js';
import { creerLiaisonCarte, verifierRemonte } from './projection-carte.js';
import * as C from './campagne.js';
import { copierProfilPourReserve, trouverArmeCatalogue, completerReserve, BESTIAIRE_CATALOGUE } from './donnees/catalogue.js';
import { rendreOptionsArme, lireOptionsArme, tirageLame, projectileChoisi } from './ui-armes.js';
import { rendrePanneauPsychique, REQUETES_ZONES as RZ_PSY } from './ui-psychique.js';
import { actualiserDomaines, ouvrirDomaine, ciblesDomaines, navigationDomaines } from './ui-domaines.js';
import { rendrePanneauCorruption, REQUETES_ZONES as RZ_COR } from './ui-corruption.js';
import { rendrePanneauMonture, rendrePanneauVehicules, instancierVehicule, prochainIdVehicule, REQUETES_ZONES as RZ_VEH } from './ui-vehicules-montures.js';
import { rendrePanneauCampagne, REQUETES_ZONES as RZ_CAMP, LIBELLE_JOURNAL_CAMPAGNE, texteEntreeJournalCampagne } from './ui-campagne.js';
import { rendreBibliotheque, REQUETES_ZONES as RZ_BIBLIO } from './ui-bibliotheque.js';
import { creerPreparer, LIBELLE_OPTION, lireTraits } from './ui-preparer.js';
import { filtresVides } from './ecran-preparer.js';
import { creerJouer } from './ui-jouer.js';
import { portraitsDe, participantsVises, cartesActions, blocParDefaut, cibleApresRendu, cartouchesParZoneHtml, ficheCibleHtml, ficheCibleVideHtml, titreADecider } from './ecran-jouer.js';
import { grilleHtml, friseHtml, barreActionsHtml, montrerFiche, montrerBloc } from '../js/ui/socle-ecran.js';
import { exigerConnexion } from '../js/core/connexion-requise.js';

/** Table fusionnée des 5 `REQUETES_ZONES` des sous-vues (POINT-9) : type de zone -> (dataset, etat) => requête. */
const REQUETES_ZONES = Object.freeze({ ...RZ_PSY, ...RZ_COR, ...RZ_VEH, ...RZ_BIBLIO, ...RZ_CAMP });
/** Types de zones propres à l'onglet Campagne : sondées par `sondeCampagne` sur `seance.etat.campagne`. */
const TYPES_CAMPAGNE = new Set(Object.keys(RZ_CAMP));
/** Tables à dés de la Campagne qui ne prennent pas la campagne : résultat affiché en message, rien d'écrit. */
const ACTIONS_TABLES = new Set(['tirerTableMRG', 'tirerTableInquisitionMJ', 'tirerTableOrdo']);

const OPTIONS_DEFAUT = Object.freeze({ tirEnMelee: false, resistanceEtats: false, possessionDemoniaque: false, marquesPhysiquesChaos: false });

// --- Recopie des champs dans les data-* des zones (POINT-9) : id du champ -> [id de la zone, attribut data-*] ---

/** Panneau Jouer : champs des sous-vues Psychique / Corruption / Montures vers leurs zones `data-zone-des`. */
const CHAMPS_ZONES_JOUER = Object.freeze({
  'psy-pouvoir': ['des-manifester', 'pouvoir'], 'psy-cible': ['des-manifester', 'cible'], 'psy-pousser': ['des-manifester', 'pousser'],
  'psy-bonusdr': ['des-manifester', 'bonusdr'], 'psy-avantages': ['des-manifester', 'avantages'], 'psy-desavantages': ['des-manifester', 'desavantages'],
  'psy-horscombat': ['des-purgation', 'horscombat'], 'psy-scroll': ['des-purgation', 'scroll'], 'psy-aide': ['des-purgation', 'aide'],
  'psy-subtle': ['des-purgation', 'subtle'], 'psy-relancesur': ['des-purgation', 'relancesur'],
  'abj-psyker': ['des-abjuration', 'id'], 'abj-abhor': ['des-abjuration', 'abhor'], 'abj-boon': ['des-abjuration', 'boon'], 'abj-difficulte': ['des-abjuration', 'difficulte'],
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
  'camp-act-faction': ['des-activite', 'factionid'], 'camp-act-contactids': ['des-activite', 'contactids'], 'camp-act-concerne': ['des-activite', 'concerne'],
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
  'camp-table-mrg': ['des-table-mrg', 'table'], 'camp-table-mrg-modif': ['des-table-mrg', 'modificateur'], 'camp-table-iggj': ['des-table-inquisition-mj', 'table'],
  'camp-table-ordo': ['des-table-ordo', 'table']
});

/** Champs d'un `fieldset.vehicule` : classe -> [préfixe de zone, attribut data-*]. */
const CHAMPS_VEHICULE = Object.freeze({
  'veh-degats': ['attaque', 'degats'], 'veh-face': ['attaque', 'face'], 'veh-type-attaque': ['attaque', 'type'],
  'veh-arme-attaque': ['attaque', 'armeid'], 'veh-seuil-tir': ['attaque', 'seuiltir'],
  'veh-mrg-oppose': ['action', 'opposeparid'], 'veh-mrg-occupant': ['action', 'occupantcible'],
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
  'tirer-table-mrg': 'des-table-mrg', 'tirer-table-iggj': 'des-table-inquisition-mj', 'tirer-table-ordo': 'des-table-ordo'
});
/** Classe du bouton véhicule -> préfixe de sa zone de dés (dans le même fieldset.vehicule). */
const CLASSE_ZONE_VEHICULE = Object.freeze({
  'veh-attaquer': 'attaque', 'veh-evasive': 'evasive', 'veh-eperonner': 'eperonner', 'veh-reparer': 'reparer',
  'veh-critique': 'critique', 'veh-action-mrg': 'action', 'veh-ejection': 'ejection'
});

function lancerInterface(compte) {
  const $ = sel => document.querySelector(sel);
  const ui = { onglet: 'preparer', edition: null, compo: {}, zones: null, surprise: '', superiorite: 0, filtreRound: 'tous', versions: false, filtres: filtresVides(), hauts: {},
    options: { ...OPTIONS_DEFAUT }, biblio: {} };
  let seance = null;

  // Socle commun (js/ui/socle-jeu.js) : messages, dés saisis, actions, carte et auras, rendu commun, fichiers, démarrage.
  // Même convention de dés que Cthulhu : chaque case `input[data-champ-des]` est vide par défaut, avec son bouton
  // « Lancer » à côté (`tirerCase`), sans bascule saisie/hasard ni tirage automatique sur case vide.
  const socle = creerSocleJeu({
    jeu: 'imperium', ui, creerSeance, creerLiaisonCarte, tirerCase, fournisseurStrict,
    apresCreerSeance: s => { seance = s; },
    texteRound: r => !r ? 'Aucune rencontre'
      : (r.round === 0 && !r.ordre.length) ? 'Avant le combat'
      : r.roundSurprise ? 'Round 0 (surprise)'
      : `Round ${r.round}`,
    apresEntete: r => { $('#superiorite-entete').textContent = `Supériorité : ${r ? r.superiorite : 0}`; },
    rendrePanneaux: () => {
      // Avant les panneaux : sans la hauteur fixe, une zone ne peut pas reprendre sa position de défilement. Campagne et Bibliothèque
      // défilent comme la page.
      document.body.classList.toggle('ecran-fixe', ui.onglet === 'preparer' || (ui.onglet === 'jouer' && Boolean(rencontre())));
      rendrePreparer(); rendreJouer(); rendreCampagne(); rendreBibliothequePanneau();
    },
    remettreAZero: () => {
      oublierSaisiesJouer();
      ui.edition = null; ui.compo = {}; ui.zones = null;
      ui.superiorite = 0; ui.surprise = ''; ui.filtreRound = 'tous';
      ui.filtres = filtresVides(); ui.hauts = {};
    },
    resumeImport: bilan => `${bilan.profils} profil(s), ${bilan.armes} arme(s)`,
    // Onglets et bouton « Aller à Préparer » ; les boutons de la Bibliothèque portent aussi data-onglet (« armes », …),
    // avec leur propre data-action, et ne doivent pas changer d'écran (bogue I32a).
    estOnglet: b => Boolean(b.dataset.onglet) && !b.dataset.action,
    surRefus: motifDuRefus,
    champs: { garder: garderChampsParticuliers, rendre: rendreChampParticulier, apres: recopierChampZone }
  });
  const {
    message, ajouterBoutonsLancer, champsAVider, lireChamps, bloquerSaisie, agir, jouer, jouerSaisi, confirmer,
    garderChamps, rendreChamps, rendre, importerFichier, cliquer, rencontre
  } = socle;

  /** Influence d'un Contact saisie : 0 est une valeur légale ; seule une case vide vaut 1 (défaut). */
  function lireInfluenceContact() {
    const brut = String($('#camp-contact-influence')?.value ?? '').trim();
    if (brut === '') return 1;
    const n = Number(brut);
    return Number.isFinite(n) ? n : 1;
  }

  /** Refus d'une saisie dans une zone de dés du panneau Jouer : le motif s'affiche dans la zone, son bloc montré et son domaine ouvert. */
  function motifDuRefus(el, texte) {
    $('#refus-de')?.remove();
    const zone = el?.closest('#panneau-jouer [data-zone-des]');
    if (zone) {
      const bloc = zone.closest('[data-bloc]');
      if (bloc) afficherBloc(bloc.dataset.bloc);
      const domaine = zone.closest('details.domaine');
      if (domaine) domaine.open = true;
      const motif = document.createElement('span');
      motif.id = 'refus-de';
      motif.textContent = texte;
      zone.append(motif);
    }
  }

  /** Champs gardés sans id propre : ceux d'un véhicule (par rang) et les compteurs « × N » de la Bibliothèque. */
  function garderChampsParticuliers(zone, valeurs) {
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
  }

  /** Remet un champ gardé par `garderChampsParticuliers` ; vrai si l'entrée lui revenait. */
  function rendreChampParticulier(zone, id, valeur) {
    if (id.startsWith('biblio-n:')) {
      const el = zone.querySelector(`[data-biblio-n-profil="${CSS.escape(id.slice(9))}"]`);
      if (el) el.value = valeur;
      return true;
    }
    if (id.startsWith('veh:')) {
      const [, vid, i, cls] = id.split(':');
      const fs = zone.querySelector(`fieldset.vehicule[data-vehicule-id="${CSS.escape(vid)}"]`);
      const el = fs?.querySelectorAll('input:not([data-champ-des]), select')[Number(i)];
      if (!el || ![...el.classList].includes(cls)) return true;
      if (el.matches('select') && ![...el.options].some(o => o.value === valeur)) return true;
      if (el.matches('input[type=checkbox]')) el.checked = valeur; else el.value = valeur;
      recopierChampZone(el); // RV4 : la valeur restaurée est aussi recopiée dans le data-* de sa zone
      return true;
    }
    // Les autres champs sont remis par le socle, puis recopiés dans le data-* de leur zone (`champs.apres`, RV4 :
    // l'écran et la zone de dés disent toujours la même chose, ex. data-pousser, data-scroll).
    return false;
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

  // --- Actions (agir, jouer, jouerSaisi, confirmer : socle commun) ----------------------------------------------------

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
    if (requete && ACTIONS_TABLES.has(requete.action)) {
      let res = null;
      try { res = fn(seance.etat.campagne ?? C.creerCampagne(), des); }
      catch (erreur) { message(`Impossible : ${erreur.message}`, 'erreur'); return { change: false, erreur }; }
      const entree = res?.entree ?? res ?? null;
      const nomTable = requete.params?.nomTable ?? '';
      // Avantage / Handicap tiré (Decantus, MRG p. 124 ; Ordos, IPG p. 26-28) : lu dans le catalogue, et
      // gardé pour le bouton « Donner au Patron ».
      const ordo = requete.action === 'tirerTableOrdo' ? C.TABLES_ORDO[nomTable] : null;
      ui.tiragePatron = ordo ? { [ordo.sorte === 'boons' ? 'boon' : 'liability']: entree?.id }
        : (entree?.boon || entree?.liability) ? { boon: entree.boon?.id, liability: entree.liability?.id } : null;
      const entreeCatalogue = (liste, id) => { const x = liste.find(e => e.id === id); return x ? `${x.nom} (${x.source})` : id; };
      const resultat = ui.tiragePatron
        ? [ui.tiragePatron.boon ? `Avantage : ${entreeCatalogue(C.BOONS_PATRON, ui.tiragePatron.boon)}` : '',
          ui.tiragePatron.liability ? `Handicap : ${entreeCatalogue(C.LIABILITIES_PATRON, ui.tiragePatron.liability)}` : ''].filter(Boolean).join(' ; ')
        : (entree?.nom ?? '');
      const titre = ordo ? 'Table d’Ordo' : requete.action === 'tirerTableMRG' ? `Table MRG « ${nomTable} »` : `Table Inquisition MJ « ${nomTable} »`;
      // MRG p. 88-89 : le modificateur de transit du vaisseau s'ajoute aux trois tables de rencontres
      const signe = n => `${n >= 0 ? '+' : ''}${n}`;
      const transit = entree?.modifTransit;
      if (transit !== undefined) { ui.modifTransit = transit; champsAVider.add('camp-table-mrg-modif'); }
      const jetLu = res?.jet === undefined ? '' : ` (jet ${res.jet}${res.modificateur ? ` ${signe(res.modificateur)} de transit = ${res.total}` : ''})`;
      message(`${titre} : ${resultat}${jetLu}${transit !== undefined ? `, modificateur de transit ${signe(transit)} aux tables de rencontres` : ''}${(entree?.page ?? ordo?.page) ? `, p. ${entree?.page ?? ordo.page}` : ''}.`, 'info');
      for (const c of champs) if (c.id) champsAVider.add(c.id);
      rendre();
      return { change: false, erreur: null };
    }
    return agir(type, (etat, d) => {
      const camp = etat.campagne ?? C.creerCampagne();
      if (requete?.action === 'resoudreActiviteEntreMissions') return jouerActivite(etat, requete.params, d);
      const res = fn(camp, d);
      const suivante = (res && res.campagne !== undefined) ? res.campagne : res;
      return suivante === camp ? etat : { ...etat, campagne: suivante };
    }, { des, avantRendre: r => { if (r.change) for (const c of champs) if (c.id) champsAVider.add(c.id); } });
  }

  // --- Rendu : préparer -----------------------------------------------------------------------------------------------

  const { zonesActuelles, rendrePreparer, composer, enregistrerProfil, enregistrerArme, majDerives, fermerEditionSupprimee, clic: clicPreparer, saisie: saisiePreparer, majChoisis, majResume } = creerPreparer({ ui, lireEtat: () => seance.etat, message, agir, rendre, ajouterBoutonsLancer, $ });

  // ---- Onglet Jouer ----

  function nb(sel, def) {
    const el = $(sel);
    const n = el ? parseInt(el.value, 10) : NaN;
    return Number.isFinite(n) ? n : def;
  }
  function avantagesDe(n) { return Array.from({ length: Math.max(0, n) }, () => 'manuel'); }

  /** Options de l'arme choisie (munition, vrai nom…), affichées par `majOptionsArme`. */
  function optionsArmeSaisies(zone) {
    return lireOptionsArme(option => {
      const el = $(zone + ' [data-option-arme="' + option + '"]');
      return el ? (el.type === 'checkbox' ? el.checked : el.value) : null;
    });
  }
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
      ...optionsArmeSaisies('#melee-options'),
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
      ...optionsArmeSaisies('#tir-options'),
      ...victimesDispersion(),
    };
  }
  /** Victimes de la dispersion cochées (p. 125), sauf la cible ; rien si le champ est caché. */
  function victimesDispersion() {
    const champ = $('#tir-dispersion-champ'), sel = $('#tir-dispersion');
    if (!champ || champ.hidden || !sel) return {};
    const ids = [...sel.selectedOptions].map(o => o.value).filter(id => id !== $('#tir-cible').value);
    return ids.length ? { victimesSpreadIds: ids } : {};
  }
  function paramsZone() {
    return {
      id: R.acteurCourant(rencontre()).id,
      armeId: $('#zone-arme').value,
      zoneId: $('#zone-visee').value,
      esquive: $('#zone-esquive').value,
      contournerCouvert: $('#zone-couvert').value || null,
      ...(projectileChoisi($('#zone-projectile')?.value) ? { projectile: projectileChoisi($('#zone-projectile').value) } : {}), // Core p. 130
      utiliserSuperiorite: !!$('#zone-superiorite')?.checked,
      avantages: avantagesDe(nb('#zone-avantages', 0)),
      desavantages: avantagesDe(nb('#zone-desavantages', 0)),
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
      ...($('#oppose-pouvoir').checked ? { contrePouvoir: true } : {}),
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
      case 'attaque-zone': return { action: 'attaquerZone', params: paramsZone() };
      case 'mine-cerebrale': return { action: 'mineCerebrale', params: { cibleId: $('#mine-cible').value } };
      case 'entree-zone': return { action: 'resoudreEntreeZone', params: {} };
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
    return plan.champs.map(c => ({ sel: '#' + CSS.escape(idChampDe(zone, c.cle)), id: idChampDe(zone, c.cle), type: c.type, des: c.des, libelle: c.libelle }));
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
    majADecider();
  }

  function modesTirOptions(arme) {
    const opts = [{ id: 'normal', libelle: 'Normal' }];
    if (!arme) return opts;
    const ids = new Set((arme.traits || []).map(t => t.id));
    if (ids.has('burst') || ids.has('rapid-fire')) opts.push({ id: 'rafale', libelle: 'Rafale' });
    // p. 125 : sans rang, pas de Tir rapide ; la Rafale reste
    if (ids.has('rapid-fire') && Number((arme.traits || []).find(t => t.id === 'rapid-fire').valeur) > 0) {
      opts.push({ id: 'rapide-spread', libelle: 'Tir rapide (dispersion)' });
      opts.push({ id: 'rapide-degats', libelle: 'Tir rapide (dégâts)' });
    }
    if (ids.has('supercharge')) opts.push({ id: 'surcharger', libelle: 'Surcharge' });
    return opts;
  }
  /** Options propres à l'arme choisie (IPG p. 77-93) ; les choix déjà faits reviennent par `choixOptionsArme`. */
  function majOptionsArme() {
    const r = rencontre();
    const acteur = r && r.ordre.length ? R.acteurCourant(r) : null;
    for (const prefixe of ['melee', 'tir']) {
      const zone = $('#' + prefixe + '-options');
      if (!zone || !acteur) continue;
      zone.innerHTML = rendreOptionsArme(r.armes[$('#' + prefixe + '-arme')?.value], acteur.id, $('#' + prefixe + '-cible')?.value, prefixe);
      rendreChamps(zone, choixOptionsArme);
    }
    majDispersion(); // la munition d'un lanceur est dans ses options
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
    majDispersion(arme);
  }
  /** Le champ des victimes de la dispersion ne paraît que si le tir disperse (Spread, Flamer, Tir rapide en dispersion, p. 124-125). */
  function majDispersion(arme = rencontre()?.armes[$('#tir-arme')?.value] ?? null) {
    const champ = $('#tir-dispersion-champ');
    if (!champ) return;
    // Un lanceur prend les traits de la munition choisie (p. 130)
    const munition = projectileChoisi($('#tir-options [data-option-arme="projectile"]')?.value);
    const ids = new Set([...((arme && arme.traits) || []), ...((munition && munition.traits) || [])].map(t => t.id));
    champ.hidden = !(ids.has('spread') || ids.has('flamer') || $('#tir-mode')?.value === 'rapide-spread');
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

  const { rendreZones, rendreParticipants, rendreAction, rendreDecision, rendreFinDeTour, rendreOutils } = creerJouer({ ui, lireEtat: () => seance.etat, optionsCompetences });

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
  // Options d'arme choisies dans cette rencontre (munition, vrai nom…), par id de champ : combattant, arme, cible.
  const choixOptionsArme = new Map();
  let acteurRendu = null, attaqueRendue;
  /**
   * Affichage retenu d'un rendu à l'autre (jamais dans la séance) : cible commune à toutes les actions, acteur du dernier rendu, bloc du centre
   * montré et le bloc choisi par contexte (tour d'un acteur, décision en attente, avant le premier round). `propage` : une liste vient d'être
   * posée par la cible commune, son `change` ne la repropage pas.
   */
  const vue = { cible: null, acteur: undefined, contexte: null, bloc: null, memoire: new Map(), propage: false };
  /** Listes de cible de l'action : elles suivent la cible d'un tour à l'autre. Les listes des domaines ne la suivent qu'à un clic ou un choix à la main. */
  const LISTES_ATTAQUE = ['melee-cible', 'tir-cible', 'soins-cible'];
  // « Viser » vise la cible du tir ; la Corruption a sa liste d'exposition (`corr-cible-expo`, les autres listes du bloc désignent un possédé, un
  // résistant, un tireur de seuil… : elles ne sont pas forcées). Psychique : la liste `psy-cible` ne propose pas d'identifiant de participant.
  const CIBLE_DU_BLOC = { melee: 'melee-cible', tir: 'tir-cible', soins: 'soins-cible', tactique: 'tir-cible', corruption: 'corr-cible-expo' };
  const LISTES_CIBLE = [...new Set([...LISTES_ATTAQUE, ...ciblesDomaines])];
  function oublierSaisiesJouer() {
    const panneau = $('#panneau-jouer');
    panneau.replaceChildren();
    delete panneau.dataset.sourceCible;
    desSuspendus = null;
    ui.consulte = null;
    Object.assign(vue, { cible: null, acteur: undefined, contexte: null, bloc: null, propage: false });
    vue.memoire.clear();
    choixOptionsArme.clear();
  }

  /**
   * Montre un bloc du centre (aucun si `nom` est nul). Le bloc d'un domaine s'y montre ouvert et porte l'accès rapide aux domaines (un seul
   * exemplaire dans la page : il suit le bloc montré) ; le journal se montre à sa dernière ligne.
   */
  function montrerLeBloc(panneau, nom) {
    montrerBloc(panneau, nom);
    if (!nom) return;
    const domaine = panneau.querySelector(`details.domaine[data-domaine="${nom}"]`);
    if (domaine) {
      domaine.open = true;
      const acces = panneau.querySelector('.acces-domaines');
      if (acces && acces.parentElement !== domaine.closest('[data-bloc]')) domaine.closest('[data-bloc]').prepend(acces);
    }
    if (nom === 'journal') { const ol = panneau.querySelector('#journal'); if (ol) ol.scrollTop = ol.scrollHeight; }
  }

  /** Montre un bloc du centre et le retient pour le reste du tour. */
  function afficherBloc(nom) {
    vue.bloc = nom;
    vue.memoire.set(vue.contexte, nom);
    montrerLeBloc($('#panneau-jouer'), nom);
    afficherCible();
  }

  /**
   * « À décider » : le compte du titre (la décision en attente, les dés du passage de tour quand le moteur en demande), « Rien à décider » sinon, et
   * la marque sur la frise du participant dont les dés de fin de tour sont attendus. Relu après chaque sondage des dés, qui seul sait si la zone
   * `tour` a des dés à saisir (et pour qui).
   */
  function majADecider() {
    const cadre = $('#a-decider');
    const r = rencontre();
    if (!cadre || !r) return;
    const decision = cadre.querySelector('#decision') ? 1 : 0;
    const tour = cadre.querySelector('#des-tour input[data-champ-des]') ? 1 : 0;
    cadre.querySelector('h2').textContent = titreADecider(decision + tour);
    cadre.querySelector('.rien').hidden = decision + tour > 0;
    for (const m of document.querySelectorAll('[data-zone="frise"] [data-marque-tour]')) m.remove();
    // Les dés du passage de tour sont ceux de l'état d'un participant qui commence son tour (clé `enflamme:<id>`) : c'est lui qu'on marque.
    const segments = new Set([...cadre.querySelectorAll('#des-tour input[data-cle]')].flatMap(c => c.dataset.cle.split(':')));
    for (const p of tour ? r.participants.filter(x => segments.has(x.id)) : []) {
      const portrait = document.querySelector(`[data-zone="frise"] .portrait[data-voir-fiche="${CSS.escape(p.id)}"]`);
      if (!portrait || portrait.querySelector('.marque-decision')) continue;
      const marque = document.createElement('span');
      marque.className = 'marque-decision';
      marque.dataset.marqueTour = '1';
      marque.title = 'Décision en attente';
      marque.setAttribute('aria-label', 'Décision en attente');
      marque.textContent = '!';
      portrait.prepend(marque);
    }
  }

  /**
   * Marque la cible dans les cartouches et montre sa fiche à droite (ou la ligne « Aucune cible »). Un bloc qui a sa propre liste montre ce
   * que cette liste vise : un allié choisi pour des soins n'est jamais affiché comme la cible d'une attaque qui en frapperait un autre.
   */
  function afficherCible() {
    const panneau = $('#panneau-jouer');
    const liste = CIBLE_DU_BLOC[vue.bloc] && panneau.querySelector('#' + CIBLE_DU_BLOC[vue.bloc]);
    const montree = liste ? liste.value : vue.cible;
    for (const b of panneau.querySelectorAll('[data-choisir-cible]')) b.setAttribute('aria-pressed', String(b.dataset.choisirCible === montree));
    for (const f of panneau.querySelectorAll('[data-fiche-cible]')) f.hidden = f.dataset.ficheCible !== montree;
    const vide = panneau.querySelector('[data-fiche-cible-vide]');
    if (vide) vide.hidden = Boolean(panneau.querySelector('[data-fiche-cible]:not([hidden])'));
  }

  /**
   * Pose la cible dans chaque liste (`liste`) qui propose ce participant ; une liste qui ne le propose pas garde sa valeur. Hors rendu, la liste
   * reçoit un vrai `change` : tout ce que fait un choix à la main (dés, options d'arme, suggestions) se fait, une seule fois par liste.
   */
  function choisirCible(id, { sauf = null, liste = LISTES_CIBLE, silencieux = false } = {}) {
    vue.cible = id;
    vue.propage = true;
    try {
      for (const nom of liste) {
        const el = $('#panneau-jouer').querySelector('#' + nom);
        if (!id || !el || el === sauf || el.value === id || ![...el.options].some(o => o.value === id)) continue;
        el.value = id;
        if (silencieux) recopierChampZone(el);
        else el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } finally { vue.propage = false; }
    afficherCible();
  }

  /**
   * Les suggestions de domaines suivent la cible posée par un cartouche ou par la liste des soins, comme après un choix à la main dans l'une de
   * leurs listes. « corr-cible-expo » propose toujours la Corruption (exposition) : elle ne sert de source que choisie à la main.
   */
  function suivreCibleDomaines() {
    const panneau = $('#panneau-jouer');
    const source = ciblesDomaines.find(nom => nom !== 'corr-cible-expo' && panneau.querySelector('#' + nom)?.value === vue.cible);
    if (source) panneau.dataset.sourceCible = source;
    else delete panneau.dataset.sourceCible; // l'acteur lui-même (soins) : les suggestions sont les siennes
    actualiserDomaines(panneau, rencontre());
  }

  /**
   * Après un rendu : au changement de tour, la cible gardée si une liste d'attaque la propose encore, sinon celle que ces listes montrent
   * vraiment (le cartouche marqué ne dit jamais autre chose que la liste). Dans le même tour, la cible reste tant qu'elle est en jeu.
   */
  function placerCible(r, acteur, nouveauTour) {
    const panneau = $('#panneau-jouer');
    if (!acteur || r.enAttente) return afficherCible();
    const possibles = new Set(r.participants.filter(p => R.enJeu(p)).map(p => p.id));
    if (!nouveauTour && possibles.has(vue.cible)) return afficherCible();
    const listes = ['melee-cible', 'tir-cible'].map(nom => panneau.querySelector('#' + nom)).filter(Boolean)
      .map(el => ({ valeur: el.value, options: [...el.options].map(o => o.value) }));
    const cible = cibleApresRendu(nouveauTour ? vue.cible : null, listes);
    choisirCible(cible, { liste: LISTES_ATTAQUE, silencieux: true });
  }

  /** Après un rendu : la fiche consultée (ou celle de l'acteur) et le bloc du centre (gardé pendant le tour, remis au défaut à un autre contexte). */
  function placerVue(r, acteur, nouveauTour) {
    const panneau = $('#panneau-jouer');
    if (nouveauTour || !r.participants.some(p => p.id === ui.consulte)) ui.consulte = null;
    montrerFiche(panneau, ui.consulte ?? acteur?.id ?? (r.participants.find(p => p.kind === 'PJ') ?? r.participants[0])?.id);
    const presents = new Set([...panneau.querySelectorAll('[data-zone="bas"] [data-choisir-bloc]')].map(b => b.dataset.choisirBloc));
    const contexte = r.enAttente ? `attente:${r.enAttente.type}` : acteur ? `tour:${acteur.id}` : 'avant';
    if (contexte !== vue.contexte) {
      // Une décision en attente ne fait pas oublier le bloc du tour qu'elle interrompt ; un autre acteur, oui.
      if (vue.contexte?.startsWith('attente')) vue.memoire.delete(vue.contexte); // résolue : la prochaine arrive sans bloc ouvert
      else if (!contexte.startsWith('attente')) vue.memoire.clear();
      vue.bloc = vue.memoire.get(contexte) ?? null;
      vue.contexte = contexte;
    }
    if (!presents.has(vue.bloc)) vue.bloc = blocParDefaut(r, acteur, presents);
    montrerLeBloc(panneau, vue.bloc);
    afficherCible();
  }

  /**
   * Barre du haut : à qui le tour, Supériorité et ses boutons, « Passer le tour », « Terminer la rencontre » et, dans « ⋯ »,
   * « Abandonner la rencontre ». Cachés sans rencontre. Pendant une décision en attente, le moteur n'accepte rien d'autre : ces commandes
   * sortent du panneau Jouer, elles sont donc désactivées ici, comme l'étaient celles du panneau.
   */
  function rendreBarreTour(r, acteur) {
    $('#tour-de').textContent = r && acteur ? `au tour de ${acteur.nom}` : '';
    $('#superiorite-outils').hidden = !r;
    $('#fin-tour').hidden = !acteur;
    for (const b of [$('#terminer-rencontre'), $('#abandonner-rencontre')]) {
      b.hidden = !r;
      // Une confirmation armée ne survit pas à un rendu, comme quand ces boutons étaient rendus avec le panneau.
      if (b.dataset.confirmer === '1') b.textContent = b.dataset.libelle;
      b.dataset.confirmer = '';
    }
    for (const b of document.querySelectorAll('#superiorite-outils button, #fin-tour, #terminer-rencontre, #abandonner-rencontre')) b.disabled = Boolean(r?.enAttente);
  }

  /** Clic sur un portrait de la frise (ou « Voir sa fiche ») : montre la fiche du participant et marque son portrait. Ni le tour ni la cible ne changent. */
  function consulterParticipant(id) {
    ui.consulte = id;
    montrerFiche($('#panneau-jouer'), id);
  }

  function rendreJouer() {
    const panneau = $('#panneau-jouer');
    const r = rencontre();
    panneau.classList.toggle('ecran-jeu', Boolean(r));
    panneau.classList.toggle('jeu', !r);
    if (!r) {
      rendreBarreTour(null, null);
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
    const traitsOuverts = [...panneau.querySelectorAll('details.traits-profil[open]')].map(d => d.dataset.traitsDe);
    const menuOuvert = panneau.querySelector('.acces-domaines details')?.open;
    const actif = document.activeElement;
    const focusId = panneau.contains(actif) && actif.id;
    const gardees = garderChamps(panneau);
    for (const id of champsAVider) gardees.delete(id);
    // La cible d'un pouvoir est le choix d'un psyker : elle ne passe pas à celui qui joue ensuite.
    const acteurId = r.ordre.length ? R.acteurCourant(r)?.id ?? null : null;
    if (acteurId !== acteurRendu) gardees.delete('psy-cible');
    // Les victimes d'une dispersion valent pour un seul tir : oubliées une fois l'attaque faite ou le tour passé.
    if (acteurId !== acteurRendu || r.derniereAttaque !== attaqueRendue) gardees.delete('tir-dispersion');
    attaqueRendue = r.derniereAttaque;
    acteurRendu = acteurId;
    const nouveauTour = acteurId !== vue.acteur;
    vue.acteur = acteurId;
    // RV4 : les cases « opt-jouer-* » du domaine Corruption reflètent l'état de la rencontre (champ
    // désactivé, lecture seule) — jamais restaurées depuis l'ancien rendu, qui écraserait l'état courant.
    // Idem pour les sélecteurs de Zone « zone-p-* » et les traits « traits-zone-* » : rendus depuis l'état
    // (déplacement, Annuler), jamais depuis l'ancien rendu.
    for (const id of [...gardees.keys()]) if (id.startsWith('opt-jouer-') || id.startsWith('zone-p-') || id.startsWith('traits-zone-')) gardees.delete(id);

    const optionsFiltre = ['<option value="tous"' + (ui.filtreRound === 'tous' ? ' selected' : '') + '>Tous les rounds</option>',
      '<option value="0"' + (ui.filtreRound === 0 ? ' selected' : '') + '>Avant le combat</option>'];
    for (let n = 1; n <= r.round; n++) optionsFiltre.push('<option value="' + n + '"' + (ui.filtreRound === n ? ' selected' : '') + '>Round ' + n + '</option>');

    // Position de défilement de chaque zone, remise après le rendu.
    const defilements = [...panneau.querySelectorAll('[data-zone]')].map(z => [z.dataset.zone, z.scrollTop, z.scrollLeft]);
    const acteur = r.ordre.length ? R.acteurCourant(r) : null;
    rendreBarreTour(r, acteur);
    // Cartouches et fiche de la cible : pendant une décision en attente, ni l'un ni l'autre (les commandes de cible sont désactivées).
    const cibles = !r.enAttente && acteur ? r.participants.filter(p => R.enJeu(p) && p.id !== acteur.id) : [];
    // « À décider » en tête de la droite : `#decision` (tel quel) et les dés du passage de tour (`#des-tour`), toujours visibles ; la fiche de la
    // cible suit. Le centre montre un seul bloc : une action, un test, un domaine, les zones, l'état de la rencontre ou le journal.
    const domaine = (id, titre, contenu, acces = '') => `<div data-bloc="${id}">${acces}<section class="domaines" aria-label="${titre}">
          <details class="domaine" data-domaine="${id}" open><summary>${titre}</summary>${contenu}</details></section></div>`;
    const options = Object.keys(LIBELLE_OPTION).filter(cle => r.options?.[cle] === true).map(cle => LIBELLE_OPTION[cle]).join(', ') || 'aucune';
    panneau.innerHTML = grilleHtml({
      frise: friseHtml(portraitsDe(r, participantsVises(r))),
      acteur: `<section class="carte" aria-label="Participants">${rendreParticipants(r)}</section>`,
      centre: `${cibles.length ? `<div class="cadre cibles"><h2>Un clic choisit la cible</h2>${cartouchesParZoneHtml(r, acteur)}</div>` : ''}
        <section class="cadre action" id="carte-action" aria-labelledby="t-action">
        <h2 id="t-action">Action</h2>
        <div id="action" tabindex="-1">${rendreAction(r)}</div>
        <div class="outils">${rendreOutils(r)}</div>
        ${domaine('psychique', 'Psychique (Core p. 161-166)', rendrePanneauPsychique(r, ui), r.enAttente ? '' : navigationDomaines())}
        ${domaine('corruption', 'Corruption et possession (Core p. 220-225, IGG p. 50/79-83)', rendrePanneauCorruption(r, ui))}
        ${domaine('montures', 'Montures et familiers (Core p. 203, IPG p. 101-103, PL p. 112-114)', rendrePanneauMonture(r, ui))}
        ${domaine('vehicules', 'Véhicules (Core p. 225-227, MRG p. 69-73)', rendrePanneauVehicules(r, ui))}
        <div data-bloc="zones"><section class="carte" id="carte-zones" aria-label="Zones et engagements">${rendreZones(r)}</section></div>
        <div data-bloc="rencontre"><section class="carte" id="carte-etat" aria-labelledby="t-etat">
          <h2 id="t-etat">État de la rencontre</h2>
          <p class="options-actives">Options actives : ${options}</p>
        </section></div>
        <div data-bloc="journal"><section class="carte" id="carte-journal" aria-labelledby="t-journal">
          <h2 id="t-journal">Journal</h2>
          <label>Afficher <select id="filtre-round">${optionsFiltre.join('')}</select></label>
          <ol id="journal"></ol>
        </section></div>
      </section>`,
      droite: `<div class="cadre a-decider" id="a-decider"><h2>${titreADecider(0)}</h2>${rendreDecision(r)}${rendreFinDeTour(r)}<p class="rien"><small>Rien à décider.</small></p></div>
      ${(cibles.length ? r.participants.filter(p => R.enJeu(p)) : []).map(p => ficheCibleHtml(r, p)).join('')}${ficheCibleVideHtml()}`,
      bas: barreActionsHtml(cartesActions(r, acteur))
    });
    majADecider();

    for (const id of ['libre-qui', 'oppose-a', 'oppose-b']) {
      const v = gardees.get(id);
      const el = panneau.querySelector('#' + CSS.escape(id));
      if (v !== undefined && el && [...el.options].some(o => o.value === v)) el.value = v;
    }
    majCompetences('#libre-qui', '#libre-competence');
    majCompetences('#oppose-a', '#oppose-a-comp');
    majCompetences('#oppose-b', '#oppose-b-comp');
    for (const d of panneau.querySelectorAll('details.traits-profil')) d.open = traitsOuverts.includes(d.dataset.traitsDe);
    rendreChamps(panneau, gardees);
    resyncConditionnels(panneau);
    placerCible(r, acteur, nouveauTour);
    majModesTir();
    majOptionsArme();
    for (const d of panneau.querySelectorAll('details.domaine')) {
      d.open = true; // le domaine est ouvert dès que son bloc est montré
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
    placerVue(r, acteur, nouveauTour);
    for (const [nom, haut, gauche] of defilements) {
      const zone = panneau.querySelector(`[data-zone="${nom}"]`);
      if (zone) { zone.scrollTop = haut; zone.scrollLeft = gauche; }
    }
    if (r.enAttente) {
      // La frise (`data-nav`) reste utilisable : elle ne joue rien, elle n'agit que sur l'affichage.
      panneau.querySelectorAll('button:not([data-nav]), input, select:not(#filtre-round)').forEach(b => {
        if (!b.closest('#decision')) b.disabled = true;
      });
      if (!panneau.hidden) $('#decision').focus();
    } else if (!panneau.hidden) {
      if (decisionAvant) $('#action').focus();
      else if (focusId) {
        const el = panneau.querySelector('#' + CSS.escape(focusId));
        // Un élément d'un bloc ou d'une fiche cachés ne prend pas le focus : il revient à l'action.
        (el?.closest('[hidden]') ? $('#action') : el)?.focus({ preventScroll: true });
      }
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
      return { ...etat, reserve: copie.reserve, rencontre: R.ajouterRenfort(etat.rencontre, completerReserve(copie.reserve), profilId, { zoneId, n }) };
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
    // Ce qui ouvre un domaine montre d'abord son bloc : un bloc caché ne doit jamais piéger.
    if (b.dataset.ouvrir) { afficherBloc(b.dataset.ouvrir); return ouvrirDomaine(b); }
    if (b.dataset.voirFiche !== undefined) return consulterParticipant(b.dataset.voirFiche);
    // Pendant une décision, aucun bloc n'est montré d'office : recliquer la carte du bloc montré le referme, la décision reste seule à l'écran.
    if (b.dataset.choisirBloc) return afficherBloc(rencontre()?.enAttente && vue.bloc === b.dataset.choisirBloc ? null : b.dataset.choisirBloc);
    if (b.dataset.choisirCible) {
      choisirCible(b.dataset.choisirCible);
      return suivreCibleDomaines();
    }
    // Clics communs (socle) : onglets (voir estOnglet),
    // Annuler/Rétablir, Fichiers, versions, effacer, fermer le formulaire.
    if (cliquer(b) || clicPreparer(b)) return;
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
        const estTable = ACTIONS_TABLES.has(requete.action);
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
      case 'corriger-destin': {
        const destin = b.closest('.corriger-suivi').querySelector('[data-suivi="destin"]').value;
        return agir('destin-corrige', etat => ({ ...etat, reserve: corrigerDestin(etat.reserve, id, destin) }));
      }
      case 'corriger-suivi': {
        const bloc = b.closest('.corriger-suivi');
        const valeur = cle => bloc.querySelector(`[data-suivi="${cle}"]`).value;
        const retirer = [...bloc.querySelectorAll('[data-suivi-retirer]')].filter(c => c.checked).map(c => c.dataset.suiviRetirer);
        return agir('suivi-corrige', etat => corrigerSuivi(etat, id, { blessures: valeur('blessures'), corruption: valeur('corruption'), etat: valeur('etat'), retirer }));
      }
      case 'nouvelle-seance': return agir('nouvelle-seance', nouvelleSeance);
      case 'repos-nuit': return agir('repos', etat => reposer(etat));
      case 'repos-journee': return agir('repos', etat => reposer(etat, { journee: true }));
      case 'fin-de-mission': return agir('fin-de-mission', finDeMission);
      // La fiche supprimée pendant son édition ferme son formulaire (sinon il viserait un id disparu).
      case 'supprimer-profil': return confirmer(b, 'Confirmer la suppression', () => agir('profil-supprime', etat => supprimerProfilDeSeance(etat, id), { avantRendre: fermerEditionSupprimee('profil', id) }));
      case 'supprimer-arme': return agir('arme-supprimee', etat => ({ ...etat, reserve: supprimerArme(etat.reserve, id) }), { avantRendre: fermerEditionSupprimee('arme', id) });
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
      case 'terminer-rencontre': {
        // p. 162, 163, 166 : Charge Warp, soutiens et Périls en attente ne passent pas à la rencontre suivante
        const effaces = effacesALaCloture(seance.etat.rencontre);
        if (!effaces.length) return agir('fin-rencontre', terminerRencontre);
        if (b.dataset.confirmer !== '1') message(`Terminer efface ${effaces.join(' ; ')} (p. 162, 163, 166). Cliquez encore pour confirmer.`); // la barre de 52 px n'a pas la place du détail
        return confirmer(b, 'Confirmer la fin', () => agir('fin-rencontre', terminerRencontre));
      }
      case 'abandonner-rencontre': return confirmer(b, 'Confirmer : rien n’est reporté', () => { ui.onglet = 'preparer'; agir('abandon-rencontre', etat => ({ ...etat, rencontre: null })); });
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
        choisirCible(id, { liste: ['soins-cible'], silencieux: true });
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
      case 'attaquer-zone': return jouerSaisi('attaque-zone', (s, d) => R.attaquerZone(s, paramsZone(), d), champsDeZone($('#des-zone')));
      case 'mine-declencher': return jouerSaisi('mine-cerebrale', (s, d) => R.mineCerebrale(s, { cibleId: $('#mine-cible').value }, d), champsDeZone($('#des-mine')));
      case 'entree-zone': return jouerSaisi('entree-zone', (s, d) => R.resoudreEntreeZone(s, d), champsDeZone($('#des-entree-zone')));
      case 'dissiper-nuage': return jouer('dissiper-nuage', s => R.dissiperNuage(s, { zoneId: id, nuage: b.dataset.nuage }));
      case 'terminer-effet': return jouer('effet-temporaire', s => R.terminerEffetTemporaire(s, { id, cle: b.dataset.cle }));
      case 'soigner': return jouerSaisi('soins', (s, d) => R.premiersSoins(s, paramsSoins(), d), champsDeZone($('#des-soins')));
      case 'libre-lancer': return jouerSaisi('test-libre', (s, d) => R.testLibre(s, paramsLibre(), d), champsDeZone($('#des-libre')));
      case 'oppose-lancer': return jouerSaisi('test-oppose', (s, d) => R.testOppose(s, paramsOppose(), d), champsDeZone($('#des-oppose')));
      // Mise en scène (contrat §9.6) : rien ne change dans la rencontre, seule la carte joue l'effet.
      case 'scene-carte': return socle.carte?.status?.() === 'connected' && socle.carte.power({ type: 'fx.trait', authorId: id, trait: b.dataset.trait })
        ? message('Effet joué sur la carte.') : message('La carte n’est pas connectée : l’effet n’a pas été joué.', 'erreur');
      case 'viser': return tactique('viser', (s, acteurId) => R.viser(s, { id: acteurId, cibleId: $('#tir-cible')?.value || null }));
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
        return verifierRemonte(socle.carte, rencontre(), params).then(v => {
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
      case 'descendre-vehicule': {
        const fs = b.closest('fieldset.vehicule[data-vehicule-id]');
        return jouer('descendre-vehicule', s => R.descendreVehicule(s, { id: fs?.querySelector('.veh-descendre-id')?.value ?? '' }));
      }
      case 'reprendre-controle-vehicule':
        return jouer('reprendre-controle-vehicule', s => R.reprendreControleVehicule(s, { vehiculeId: b.dataset.vehiculeid ?? '' }));
      case 'deplacer-vehicule': {
        const fs = b.closest('fieldset.vehicule[data-vehicule-id]');
        return jouer('deplacer-vehicule', s => R.deplacerVehicule(s, { vehiculeId: b.dataset.vehiculeid ?? fs?.dataset.vehiculeId ?? '', zoneId: fs?.querySelector('.veh-deplacer-zone')?.value ?? '' }));
      }
      // --- Onglet Bibliothèque ---
      case 'biblio-onglet': ui.biblio = { ...ui.biblio, onglet: b.dataset.onglet, dossier: null, fiche: null }; return rendre();
      case 'biblio-dossier': ui.biblio = { ...ui.biblio, dossier: b.dataset.dossier || null }; return rendre();
      case 'biblio-fiche': {
        // La fiche s'ouvre sous la liste, loin du bouton : elle est amenée à l'écran.
        ui.biblio = { ...ui.biblio, fiche: b.dataset.profil ?? null };
        rendre();
        return $('#panneau-bibliotheque fieldset.biblio-fiche')?.scrollIntoView?.({ block: 'start' });
      }
      case 'copier-reserve': {
        const r = agir('biblio-copie', etat => ({ ...etat, reserve: copierProfilPourReserve(b.dataset.profil ?? id, etat.reserve).reserve }));
        if (r.change) message(`« ${b.dataset.profil ?? id} » copié dans la réserve.`);
        return r;
      }
      case 'copier-arme': {
        const arme = trouverArmeCatalogue(id);
        const r = agir('biblio-arme', etat => ({ ...etat, reserve: ajouterArme(etat.reserve, arme) }));
        if (r.change) message(`« ${arme.nom} » copiée dans la réserve : à cocher dans la fiche du personnage (onglet Préparer).`);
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
        // Une fois appliquées, les réponses de la rencontre sont décochées : la suivante repart de zéro.
      }, { avantRendre: r => { if (r.change) for (const q of ['temoins', 'preuves', 'positif']) champsAVider.add('camp-sub-' + q); } });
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
      // Résultat d'une table d10 (Decantus, MRG p. 124 ; Ordos, IPG p. 26-28) donné au Patron, Influence ajustée.
      case 'donner-au-patron': return agir('patron-gain', etat => ({ ...etat, campagne: C.donnerAuPatron(etat.campagne ?? C.creerCampagne(), {
        boon: b.dataset.boon || null, liability: b.dataset.liability || null
      }) }), { avantRendre: r => { if (r.change) ui.tiragePatron = null; } });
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
        if (r.valeur === 10 && rel === '') {
          bloquerSaisie($('#camp-arch-relance'), 'Un 10 naturel : remplissez aussi la case « 1d10 de relance (si 10 naturel) », le retard bureaucratique (MRG p. 108).');
          return { change: false, erreur: null };
        }
        if (r.valeur === 10 && rel !== '') {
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
          // 10 naturel : le retour est prolongé du 1d10 de relance, en jours, même après « quelques heures » (MRG p. 108).
          const delai = res.relance
            ? `${res.jours} jour(s) (${res.delaiMinimal ? 'quelques heures' : `${res.total} jour(s)`}, prolongé de ${res.relance} jour(s) par un retard bureaucratique)`
            : (res.delaiMinimal ? 'quelques heures' : `${res.jours} jour(s)`);
          message(`Recherche d’archives (MRG p. 108) : 1d10=${res.jet} - Influence du Patron ${ip} - Influence personnelle ${ipe} = ${res.total} -> ${delai}.`, 'info');
        } catch (erreur) { message(`Impossible : ${erreur.message}`, 'erreur'); return { change: false, erreur }; }
        return { change: false, erreur: null };
      }
      default:
    }
  });

  document.addEventListener('change', ev => {
    const el = ev.target;
    if (ciblesDomaines.includes(el.id) && !vue.propage) {
      const panneau = $('#panneau-jouer');
      panneau.dataset.sourceCible = el.id;
      actualiserDomaines(panneau, rencontre());
    }
    // Un choix à la main dans une liste de cible vaut pour toutes les autres qui proposent ce participant, comme un clic sur son cartouche.
    if (LISTES_CIBLE.includes(el.id) && !vue.propage && el.closest('#panneau-jouer') && el.value) {
      choisirCible(el.value, { sauf: el });
      if (!ciblesDomaines.includes(el.id)) suivreCibleDomaines();
    }
    if (el.dataset?.compo) {
      const courant = ui.compo[el.dataset.compo] ?? { n: 0, zoneId: null };
      ui.compo[el.dataset.compo] = { ...courant, n: el.type === 'checkbox' ? Number(el.checked) : Math.max(0, Math.min(9, Number(el.value) || 0)) };
      majChoisis();
    } else if (el.dataset?.compoZone) {
      const courant = ui.compo[el.dataset.compoZone] ?? { n: 0, zoneId: null };
      ui.compo[el.dataset.compoZone] = { ...courant, zoneId: el.value || null };
      majChoisis();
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
    } else if (el.dataset?.tirageLame) {
      // Lame démoniaque (IPG p. 80, 134) : le tirage coche l'effet ou écrit la bizarrerie, que le MJ peut encore changer
      const form = el.closest('form');
      const res = tirageLame(el.dataset.tirageLame, Number(el.value));
      if (!res) return;
      if (res.bizarrerie) form.elements.bizarrerie.value = res.bizarrerie;
      for (const c of form.querySelectorAll('[name=effets]')) if (res.coche === c.value) c.checked = true; else if (res.decoche?.includes(c.value)) c.checked = false;
      return;
    } else if (el.id === 'tir-arme') {
      majModesTir(); majOptionsArme(); majDesZones(); return;
    } else if (el.id === 'tir-mode') {
      majModesTir(); majDesZones(); return;
    } else if (['melee-arme', 'melee-cible', 'tir-cible'].includes(el.id)) {
      majOptionsArme(); majDesZones(); return;
    } else if (el.dataset?.optionArme) {
      choixOptionsArme.set(el.id, el.type === 'checkbox' ? el.checked : el.value);
      majDispersion(); majDesZones(); return;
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
      majResume();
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
    if (saisiePreparer(ev.target)) return;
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

  socle.demarrer(compte);
  return socle;
}

// Porte de connexion (10/12/2026) : l'interface ne se lance qu'une fois le compte Google connecté.
let socle;
if (typeof document !== 'undefined' && document.getElementById('imperium-app')) {
  exigerConnexion(undefined, () => socle?.sortie?.fermer()).then(compte => { socle = lancerInterface(compte); });
}
