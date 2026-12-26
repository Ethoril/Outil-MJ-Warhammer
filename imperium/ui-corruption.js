/**
 * Imperium Maledictum : sous-vue « Corruption et possession » (lot I31a) — rendu PUR en chaîne
 * HTML, sans DOM, à brancher en I32 dans imperium/app.js (qui fournira les aides de dés :
 * ajouterBoutonsLancer, champHtml, sondeZone, requeteDeZone, jouerSaisi — fermetures internes
 * d'app.js, non importables).
 *
 * Contrat POINT-8 :
 * - fonctions `rendre…(etat, ui)` -> chaîne HTML, comme app.js ;
 * - zones vides `<span class="saisie-des" id="des-…" data-zone-des="<type>" data-…>` que app.js
 *   remplira par `sondeAction` (cases `input[data-champ-des]` vides + bouton « Lancer ») ;
 * - table exportée `REQUETES_ZONES = { <type>: (dataset, rencontre) => ({ action, params }) }` :
 *   app.js fusionne cette table dans sa `requeteDeZone` ; `dataset` reprend les attributs `data-…`
 *   de la zone (I32 les resynchronise depuis les champs du formulaire à chaque changement).
 *
 * Comportement repris de l'interface Warhammer (js/ui/v5-corruption-panel.js) sans l'importer :
 * panneau MJ explicite « Points / Seuil » (Seuil = BFM + BE, Core p. 221), déclaration
 * d'exposition (Mineure 1, Modérée 2, Majeure 4, origine ordinaire/technologique, Core p. 221 ;
 * réduction Tech-Adept PL p. 126-127), test de seuil (p. 221, 224 ; le choix « Forger son âme »,
 * brûler 1 Destin, se fait APRÈS le tirage via le bloc .forger-ame, p. 220), listes des Mutations
 * (p. 222) / Malignités (p. 223) / Périls de la
 * Technologie (PL p. 128) / Marques du Chaos (option, IGG p. 50), rites binaires (PL p. 125),
 * noosphère et duel (PL p. 131) et possession démoniaque (IGG p. 79-83, option éteinte par
 * défaut). Aucune règle n'est recodée ici : tout calcul passe par le moteur (rencontre.js /
 * corruption.js), sondé par `sondeAction`.
 *
 * Actions sans dé (boutons `data-action`, câblés par I32, hors REQUETES_ZONES) :
 * - `basculer-option` -> `definirOptionsRegles(state, { [data-option]: data-valeur === '1' })` ;
 * - `lier-demon` -> `lierDemon(state, { roleDemon, progression, drAjoute, maladresse })` (IGG p. 83, sans dé) ;
 * - `corruption-daemonblade` -> `corruptionDaemonblade(state, { id, depenseOuBruleDestin })` (IPG p. 80, sans dé).
 *
 * Imports : imperium/* seulement. Interface en français. Pages : Core p. 220-225, PL p. 125-131,
 * IPG p. 65-67, 80, 130, IGG p. 50, 78-83. Yards = mètres.
 * Champ facultatif absent = vide au point de lecture.
 */
import {
  EXPOSITIONS_CORRUPTION, seuilCorruptionDe, palierPossessionDe,
  PALIERS_POSSESSION, SEUILS_LIEN_DEMON, OPTIONS_INQUISITION_DEFAUT,
  TABLE_MUTATIONS, TABLE_MALIGNITES, TABLE_PERILS_TECHNOLOGIE, TABLE_MARQUES_CHAOS,
  nomDissolution, nomEntreeTable, aDataTetherNoospherique
} from './corruption.js';
import { acteurCourant, enJeu } from './rencontre.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Champ facultatif absent = vide : chaîne vide -> undefined (non transmis au moteur). */
const vide = v => (v === undefined || v === null || String(v).trim() === '' ? undefined : String(v).trim());

/** `data-x="1"` / `"true"` -> true (cases à cocher du formulaire). */
const bool = v => v === '1' || v === 'true' || v === true;

/** `n` libellés « manuel » (même convention que app.js `avantagesDe`). */
const repeter = (n, libelle = 'manuel') => Array.from({ length: Math.max(0, Number(n) || 0) }, () => libelle);

/** Entier saisi, vide -> undefined ; sinon 0 par défaut (jamais de règle recodée). */
const entier = (v, defaut = 0) => (v === undefined || v === null || String(v).trim() === '' ? defaut : Number(v) || 0);

// ---------------------------------------------------------------------------
// REQUETES_ZONES : requête sondée par sondeAction pour chaque zone `data-zone-des` (contrat POINT-8)
// ---------------------------------------------------------------------------

export const REQUETES_ZONES = Object.freeze({
  // Exposition à la Corruption (Core p. 221 ; PL p. 126-127) : data-id, data-niveau
  // (mineure|moderee|majeure), data-origine (ordinaire|technologique), data-nbaugmetiques,
  // data-bonusdr, data-avantages, data-desavantages, data-inspireddefiance
  'exposition': dataset => ({
    action: 'exposerCorruption',
    params: {
      id: dataset?.id,
      niveau: dataset?.niveau,
      origine: dataset?.origine === 'technologique' ? 'technologique' : 'ordinaire',
      nbAugmetiques: entier(dataset?.nbaugmetiques),
      bonusDR: entier(dataset?.bonusdr),
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages),
      inspiredDefiance: bool(dataset?.inspireddefiance)
    }
  }),
  // Test de seuil de Corruption (Core p. 221, 224 ; PL p. 127) : data-id, data-origine, data-competence,
  // data-taintedvessel (IPG p. 67), data-mutationssubtiles (IPG p. 66), data-marqueschaos (option
  // IGG p. 50), data-avantages, data-desavantages. « Forger son âme » (p. 220) n'est plus demandé
  // ici : le choix se fait APRÈS le tirage, via le bloc .forger-ame (rendreForgerAme).
  'test-seuil': dataset => ({
    action: 'testerSeuilCorruption',
    params: {
      id: dataset?.id,
      origine: vide(dataset?.origine) ?? null,
      competence: vide(dataset?.competence),
      taintedVessel: bool(dataset?.taintedvessel),
      utiliserMutationsSubtiles: bool(dataset?.mutationssubtiles),
      utiliserMarquesChaos: bool(dataset?.marqueschaos),
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  }),
  // Rite binaire (PL p. 122-125) : data-id, data-competence, data-difficulte, data-origineobjet
  // (imperium|xenos|chaos, PL p. 125), data-avantages, data-desavantages
  'rite-binaire': dataset => ({
    action: 'executerRiteBinaire',
    params: {
      id: dataset?.id,
      competence: vide(dataset?.competence),
      difficulte: vide(dataset?.difficulte),
      origineObjet: ['xenos', 'chaos'].includes(dataset?.origineobjet) ? dataset.origineobjet : 'imperium',
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  }),
  // Connexion à la noosphère (PL p. 131 ; data-tether exigé PL p. 97) : data-id, data-avantages,
  // data-desavantages
  'connexion-noosphere': dataset => ({
    action: 'connecterNoosphere',
    params: {
      id: dataset?.id,
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  }),
  // Duel noosphérique (PL p. 131) : data-ida, data-idb, data-avantagesa, data-desavantagesa,
  // data-avantagesb, data-desavantagesb (côtés a / b ; inversion gérée par l'attente du moteur)
  'duel-noosphere': dataset => ({
    action: 'duelNoospherique',
    params: {
      idA: dataset?.ida,
      idB: dataset?.idb,
      avantagesA: repeter(dataset?.avantagesa),
      desavantagesA: repeter(dataset?.desavantagesa),
      avantagesB: repeter(dataset?.avantagesb),
      desavantagesB: repeter(dataset?.desavantagesb)
    }
  }),
  // Possession démoniaque : initier (IGG p. 79-81) : data-id, data-demon (vide = aucun nom),
  // data-bruledestin (Brûler 1 Destin, veto p. 79 + Core p. 220)
  'initier-possession': dataset => ({
    action: 'initierPossession',
    params: { id: dataset?.id, demon: vide(dataset?.demon) ?? null, bruleDestin: bool(dataset?.bruledestin) }
  }),
  // Résister au démon (IGG p. 81-82) : data-id, data-avantages, data-desavantages
  'resister-possession': dataset => ({
    action: 'resisterPossession',
    params: { id: dataset?.id, avantages: repeter(dataset?.avantages), desavantages: repeter(dataset?.desavantages) }
  }),
  // Déchaîner le démon (IGG p. 81-82, attente nommée « dechainement-demon ») : data-id,
  // data-choix (bonus-competence|talent|soin), data-avantages, data-desavantages
  'dechainement-demon': dataset => ({
    action: 'dechainerDemon',
    params: {
      id: dataset?.id,
      choix: ['bonus-competence', 'talent', 'soin'].includes(dataset?.choix) ? dataset.choix : 'bonus-competence',
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  }),
  // Exorcisme (IGG p. 82) : data-id, data-progression, data-drajoute (vide = test lancé),
  // data-competence
  'exorcisme': dataset => ({
    action: 'exorciserDemon',
    params: {
      id: dataset?.id,
      progression: entier(dataset?.progression),
      drAjoute: vide(dataset?.drajoute) === undefined ? null : Number(dataset.drajoute),
      competence: vide(dataset?.competence) ?? 'Discipline (Sang-froid)'
    }
  }),
  // Tirage de la Lame de démon (IPG p. 80) : data-id, data-avantages, data-desavantages
  'tirer-daemonblade': dataset => ({
    action: 'tirerDaemonblade',
    params: { id: dataset?.id, avantages: repeter(dataset?.avantages), desavantages: repeter(dataset?.desavantages) }
  }),
  // Fortify Sanctity (IPG p. 130) : data-id, data-niveau (mineure|moderee|majeure), data-competence,
  // data-avantages, data-desavantages
  'fortify-sanctity': dataset => ({
    action: 'fortifySanctity',
    params: {
      id: dataset?.id,
      niveau: dataset?.niveau,
      competence: vide(dataset?.competence),
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  })
});
// ---------------------------------------------------------------------------
// Rendu (chaînes HTML, comme app.js) — helpers internes
// ---------------------------------------------------------------------------

const LIBELLE_NIVEAU = Object.freeze({ mineure: 'Mineure', moderee: 'Modérée', majeure: 'Majeure' });
const LIBELLE_OPTION = Object.freeze({
  tirEnMelee: 'Tir en mêlée (p. 314)',
  resistanceEtats: 'Résistance aux états (p. 314)',
  possessionDemoniaque: 'Possession démoniaque (IGG p. 79-83)',
  marquesPhysiquesChaos: 'Marques physiques du Chaos (IGG p. 50)'
});
const LIBELLE_CHOIX_DEMON = Object.freeze({
  'bonus-competence': '+2 DR à un test de compétence du type du démon (p. 81)',
  'talent': 'Talent du démon pendant BFM + dizaine(Corruption) heures (p. 81)',
  'soin': 'Régénère BFM + dizaine(Corruption) blessures (p. 81)'
});
const LIBELLE_COMPETENCE_SEUL = Object.freeze({
  '': 'défaut selon l’origine (Discipline, ou Tech si technologique)',
  'Discipline': 'Discipline (p. 221)',
  'Endurance': 'Endurance (p. 221)',
  'Tech': 'Tech (Corruption technologique, PL p. 127)'
});

function optionsParticipants(etat, filtre, selection) {
  return (etat?.participants ?? []).filter(p => enJeu(p)).filter(filtre ?? (() => true))
    .map(p => '<option value="' + esc(p.id) + '"' + (p.id === selection ? ' selected' : '') + '>' + esc(p.nom) + '</option>').join('');
}

function optionsNiveaux(selection) {
  return Object.keys(EXPOSITIONS_CORRUPTION)
    .map(n => '<option value="' + n + '"' + (n === selection ? ' selected' : '') + '>' +
      LIBELLE_NIVEAU[n] + ' (' + EXPOSITIONS_CORRUPTION[n] + ', p. 221)</option>').join('');
}

/** Nom lisible d'une entrée de table du moteur (mutations/malignités/périls/marques : ids posés par le moteur). */
const entreeDe = (table, v) => {
  const id = typeof v === 'string' ? v : v?.id;
  const e = (table ?? []).find(t => t.id === id);
  const nom = e ? e.nom : (typeof v === 'string' ? v : (v?.nom ?? id));
  return e ? nom + ' (p. ' + e.page + ')' : String(nom ?? '');
};

/** Liste à puces des entrées possédées, résolues contre les tables du moteur. */
function listePossessions(titre, table, valeurs, page) {
  const liste = valeurs ?? [];
  if (!liste.length) return '';
  return '<li>' + titre + ' (p. ' + page + ') : ' + liste.map(v => esc(entreeDe(table, v))).join(', ') + '</li>';
}

/** Jauges « Points / Seuil » de chaque participant en jeu (Seuil = BFM + BE, p. 221). */
function rendreJaugesCorruption(etat) {
  let html = '<div class="jauges-corruption">';
  for (const p of (etat?.participants ?? []).filter(enJeu)) {
    const corruption = Number(p?.corruption ?? 0) || 0;
    const seuil = seuilCorruptionDe(p); // lu par le moteur (corruption.js), jamais recalculé ici
    const palier = palierPossessionDe(corruption);
    html += '<p class="jauge-corruption" data-participant="' + esc(p.id) + '">' +
      '<strong>' + esc(p.nom) + '</strong> — Corruption : <strong>' + corruption + ' / Seuil ' + seuil + '</strong>';
    if (p?.possession?.actif) html += ' <span class="alerte" role="alert">possédé' + (palier ? ' (palier « ' + esc(palier.nom) + ' », IGG p. 81)' : '') + '</span>';
    if (p?.connecteNoosphere) html += ' <small>(connecté à la noosphère, PL p. 131)</small>';
    html += '</p>';
  }
  return html + '</div>';
}

/** Options de règles du MJ (éteintes par défaut, modifiables par definirOptionsRegles — bouton I32). */
function rendreOptionsRegles(etat) {
  const options = etat?.options ?? OPTIONS_INQUISITION_DEFAUT;
  let html = '<fieldset class="options-regles"><legend>Options de règles (p. 314, IGG p. 50/79-83 — éteintes par défaut)</legend>';
  for (const cle of Object.keys(OPTIONS_INQUISITION_DEFAUT)) {
    if (!(cle in LIBELLE_OPTION)) continue;
    const actif = options?.[cle] === true;
    // RV4 : id distinct de celui de Préparer (`opt-<cle>`) — la case de Jouer reflète l'état de la
    // rencontre, elle n'est jamais restaurée depuis l'ancien rendu (app.js exclut « opt-jouer- »).
    html += '<div class="option-regle"><label><input type="checkbox" id="opt-jouer-' + esc(cle) + '"' + (actif ? ' checked' : '') + ' disabled> ' +
      esc(LIBELLE_OPTION[cle]) + '</label> ' +
      '<button type="button" data-action="basculer-option" data-option="' + esc(cle) + '" data-valeur="' + (actif ? '0' : '1') + '">' +
      (actif ? 'Désactiver' : 'Activer') + '</button></div>';
  }
  return html + '</fieldset>';
}
/** Formulaire « Exposition à la Corruption » (Core p. 221 ; PL p. 126-127). */
function blocExposition(etat, ui, acteur) {
  const cible = ui.cibleCorruption ?? acteur?.id ?? etat?.participants?.find(enJeu)?.id ?? '';
  return '<fieldset class="action-exposition"><legend>Exposer à la Corruption (p. 221 ; PL p. 126-127)</legend>' +
    '<label>Cible <select id="corr-cible-expo">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Gravité <select id="corr-niveau"><option value="mineure">Mineure (1, p. 221)</option><option value="moderee">Modérée (2, p. 221)</option><option value="majeure">Majeure (4, p. 221)</option></select></label>' +
    '<label>Origine <select id="corr-origine"><option value="ordinaire">ordinaire (p. 221)</option><option value="technologique">technologique (PL p. 126)</option></select></label>' +
    '<label>Augmétiques du Tech-Adept <input type="number" min="0" max="9" id="corr-nbaugmetiques" value="0"> (>= 2 : un cran de moins, PL p. 126-127)</label>' +
    '<label>Bonus de DR <input type="number" min="-5" max="5" id="corr-bonusdr" value="0"></label>' +
    '<label>Avantages <input type="number" min="0" max="5" id="corr-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="corr-desavantages" value="0"></label>' +
    '<label><input type="checkbox" id="corr-inspireddefiance"> <span title="Inspired Defiance">Défiance inspirée</span> (Avantage, IPG p. 65)</label>' +
    '<span class="saisie-des" id="des-exposition" data-zone-des="exposition" data-id="' + esc(cible) +
    '" data-niveau="mineure" data-origine="ordinaire" data-nbaugmetiques="0" data-bonusdr="0" data-avantages="0" data-desavantages="0" data-inspireddefiance="0"></span>' +
    '<button type="button" id="exposer-corruption" class="principal">Exposer à la Corruption</button></fieldset>';
}

/**
 * Formulaire « Test de seuil » (p. 221, 224 ; PL p. 127). « Forger son âme » (p. 220) n'est plus
 * coché ici : le choix se fait APRÈS le tirage, via le bloc .forger-ame (rendreForgerAme).
 */
function blocTestSeuil(etat, ui, acteur) {
  const cible = ui.cibleSeuil ?? acteur?.id ?? etat?.participants?.find(enJeu)?.id ?? '';
  return '<fieldset class="action-test-seuil"><legend>Test de seuil de Corruption (p. 221, 224 ; PL p. 127)</legend>' +
    '<label>Cible <select id="seuil-cible">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Origine <select id="seuil-origine"><option value="">ordinaire (p. 221)</option><option value="technologique">technologique (PL p. 127)</option></select></label>' +
    '<label>Compétence <select id="seuil-competence"><option value="">défaut selon l’origine</option><option value="Discipline">Discipline (p. 221)</option><option value="Endurance">Endurance (p. 221)</option><option value="Tech">Tech (PL p. 127)</option></select></label>' +
    '<label><input type="checkbox" id="seuil-taintedvessel"> Vase souillé (immunisé aux mutations, IPG p. 67)</label>' +
    '<label><input type="checkbox" id="seuil-mutationssubtiles"> Mutations subtiles (deux 1d100, IPG p. 66)</label>' +
    '<label><input type="checkbox" id="seuil-marqueschaos"> Marques du Chaos à la place des Mutations (option, IGG p. 50)</label>' +
    '<label>Avantages <input type="number" min="0" max="5" id="seuil-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="seuil-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-test-seuil" data-zone-des="test-seuil" data-id="' + esc(cible) +
    '" data-origine="" data-competence="" data-taintedvessel="0" data-mutationssubtiles="0" data-marqueschaos="0" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="tester-seuil" class="principal">Lancer le test de seuil</button></fieldset>';
}

/**
 * Formulaire « Rite binaire » (PL p. 122-125), avec l'origine de l'objet (xenos/Chaos, p. 125).
 * PL p. 122 : l'adepte dépense SON tour à choisir le rite — la liste « Exécutant » est donc
 * restreinte à l'acteur courant (le moteur refuse de toute façon tout autre exécutant).
 */
function blocRiteBinaire(etat, ui, acteur) {
  const cible = ui.cibleRite ?? acteur?.id ?? etat?.participants?.find(enJeu)?.id ?? '';
  return '<fieldset class="action-rite-binaire"><legend>Rite binaire (PL p. 122-125)</legend>' +
    '<label>Exécutant <select id="rite-id">' + optionsParticipants(etat, p => p.id === acteur?.id) + '</select></label>' +
    '<label>Compétence <input type="text" id="rite-competence" value="Tech"> (défaut Tech, PL p. 125)</label>' +
    '<label>Difficulté <select id="rite-difficulte"><option value="intermediaire">Intermédiaire (+0)</option><option value="difficile">Difficile (-10)</option><option value="ardu">Ardu (-20)</option><option value="tres-ardu">Très ardu (-30)</option></select></label>' +
    '<label>Origine de l’objet <select id="rite-origineobjet"><option value="imperium">Impérium (p. 125)</option><option value="xenos">Xenos (deux 1d100 au fumble, p. 125)</option><option value="chaos">Chaos (deux 1d100 au fumble, p. 125)</option></select></label>' +
    '<label>Avantages <input type="number" min="0" max="5" id="rite-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="rite-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-rite-binaire" data-zone-des="rite-binaire" data-id="' + esc(cible) +
    '" data-competence="Tech" data-difficulte="intermediaire" data-origineobjet="imperium" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="executer-rite" class="principal">Exécuter le rite binaire</button></fieldset>';
}

/** Bloc « Noosphère » : connexion (PL p. 131, data-tether p. 97) et duel noosphérique (PL p. 131). */
function blocNoosphere(etat, ui, acteur) {
  const cible = ui.cibleNoosphere ?? acteur?.id ?? etat?.participants?.find(enJeu)?.id ?? '';
  const p = (etat?.participants ?? []).find(x => x.id === cible);
  const tether = p ? aDataTetherNoospherique(p) : null; // lu par le moteur (corruption.js)
  const connectes = (etat?.participants ?? []).filter(x => enJeu(x) && x.connecteNoosphere === true);
  let html = '<fieldset class="action-noosphere"><legend>Noosphère (PL p. 131 ; attache de données PL p. 97)</legend>' +
    '<label>Personnage <select id="noos-id">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    (tether
      ? '<p class="avis">Data-tether noosphérique présent (PL p. 97) : connexion possible (PL p. 131).</p>'
      : '<p class="avis">Aucune <span title="data-tether">attache de données</span> noosphérique (PL p. 97) : la connexion est impossible (PL p. 131).</p>') +
    '<label>Avantages <input type="number" min="0" max="5" id="noos-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="noos-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-connexion-noosphere" data-zone-des="connexion-noosphere" data-id="' + esc(cible) +
    '" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="connecter-noosphere" class="principal">Se connecter à la noosphère</button>';
  // Duel noosphérique entre deux connectés (test opposé, PL p. 131)
  const ids = connectes.length ? connectes : (etat?.participants ?? []).filter(enJeu);
  const a = ui.duelA ?? ids[0]?.id ?? cible;
  const b = ui.duelB ?? ids[1]?.id ?? ids[0]?.id ?? '';
  html += '<fieldset class="duel-noosphere"><legend>Duel noosphérique (test opposé, PL p. 131)</legend>' +
    '<label>Côté A <select id="duel-a">' + optionsParticipants(etat, null, a) + '</select></label>' +
    '<label>Côté B <select id="duel-b">' + optionsParticipants(etat, null, b) + '</select></label>' +
    '<label>Avantages A <input type="number" min="0" max="5" id="duel-avantagesa" value="0"></label>' +
    '<label>Désavantages A <input type="number" min="0" max="5" id="duel-desavantagesa" value="0"></label>' +
    '<label>Avantages B <input type="number" min="0" max="5" id="duel-avantagesb" value="0"></label>' +
    '<label>Désavantages B <input type="number" min="0" max="5" id="duel-desavantagesb" value="0"></label>' +
    '<span class="saisie-des" id="des-duel-noosphere" data-zone-des="duel-noosphere" data-ida="' + esc(a) + '" data-idb="' + esc(b) +
    '" data-avantagesa="0" data-desavantagesa="0" data-avantagesb="0" data-desavantagesb="0"></span>' +
    '<button type="button" id="duel-noosphere" class="principal">Lancer le duel noosphérique</button>' +
    (connectes.length ? '' : '<p class="avis">Aucun participant connecté à la noosphère pour l’instant (PL p. 131).</p>') +
    '</fieldset></fieldset>';
  return html;
}
/** Bloc « Possession démoniaque » (option, IGG p. 79-83) : initier, résister, déchaîner, exorciser, lier. */
function blocPossession(etat, ui, acteur) {
  const cible = ui.ciblePossession ?? acteur?.id ?? etat?.participants?.find(enJeu)?.id ?? '';
  const options = etat?.options ?? OPTIONS_INQUISITION_DEFAUT;
  const actif = options?.possessionDemoniaque === true;
  let html = '<fieldset class="action-possession"><legend>Possession démoniaque (IGG p. 79-83) — option ' +
    (actif ? '<strong>activée</strong>' : '<strong>éteinte</strong> (voir options ci-dessus)') + '</legend>';

  // Initier (IGG p. 79-81) : +2d10 Corruption immédiate, démon nommé, veto « Brûler 1 Destin » (p. 79)
  html += '<fieldset class="possession-initier"><legend>Initier la possession (IGG p. 79-81)</legend>' +
    '<label>Cible <select id="poss-id">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Démon <input type="text" id="poss-demon" value=""> <small>(nom ou id, vide = aucun)</small></label>' +
    '<label><input type="checkbox" id="poss-bruledestin"> Brûler 1 Destin : veto contre la possession (p. 79, Core p. 220)</label>' +
    '<span class="saisie-des" id="des-initier-possession" data-zone-des="initier-possession" data-id="' + esc(cible) +
    '" data-demon="" data-bruledestin="0"></span>' +
    '<button type="button" id="initier-possession" class="principal">Initier la possession</button></fieldset>';

  // Résister (IGG p. 81-82)
  html += '<fieldset class="possession-resister"><legend>Résister au démon (IGG p. 81-82)</legend>' +
    '<label>Possédé <select id="poss-resister-id">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Avantages <input type="number" min="0" max="5" id="poss-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="poss-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-resister-possession" data-zone-des="resister-possession" data-id="' + esc(cible) +
    '" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="resister-possession" class="principal">Résister au démon</button></fieldset>';

  // Déchaîner (IGG p. 81-82)
  html += '<fieldset class="possession-dechainer"><legend>Déchaîner le démon (IGG p. 81-82)</legend>' +
    '<label>Possédé <select id="poss-dechainer-id">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Bénéfice <select id="poss-choix"><option value="bonus-competence">Bonus de compétence (+2 DR, p. 81)</option><option value="talent">Talent du démon (p. 81)</option><option value="soin">Soin (p. 81)</option></select></label>' +
    '<span class="saisie-des" id="des-dechainement-demon" data-zone-des="dechainement-demon" data-id="' + esc(cible) +
    '" data-choix="bonus-competence" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="dechainer-demon" class="principal">Déchaîner le démon</button></fieldset>';

  // Exorcisme (IGG p. 82) : test prolongé, DR cumulés >= Corruption totale
  html += '<fieldset class="possession-exorciser"><legend>Exorciser le démon (IGG p. 82)</legend>' +
    '<label>Possédé <select id="poss-exorciser-id">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Progression déjà atteinte <input type="number" min="0" max="99" id="poss-progression" value="0"></label>' +
    '<label>DR ajouté <input type="number" min="-9" max="9" id="poss-drajoute" value=""> <small>(vide = test lancé, p. 82 ; succès au moins +1, échec au moins -1, 0 = réussite marginale, Core p. 190)</small></label>' +
    '<span class="saisie-des" id="des-exorcisme" data-zone-des="exorcisme" data-id="' + esc(cible) +
    '" data-progression="0" data-drajoute=""></span>' +
    '<button type="button" id="exorciser-demon" class="principal">Exorciser le démon</button></fieldset>';

  // Liaison d'un démon (IGG p. 83) : test prolongé de groupe, SANS dé (bouton data-action)
  const roles = Object.keys(SEUILS_LIEN_DEMON);
  html += '<fieldset class="possession-lier"><legend>Lier un démon (IGG p. 83) — sans dé</legend>' +
    '<label>Rôle du démon <select id="lier-role">' +
    roles.map(r => '<option value="' + esc(r) + '">' + esc(r) + ' (seuil ' + SEUILS_LIEN_DEMON[r].seuil + ', ' + esc(LIBELLE_NIVEAU[SEUILS_LIEN_DEMON[r].exposition] ?? SEUILS_LIEN_DEMON[r].exposition) + ', p. 83)</option>').join('') +
    '</select></label>' +
    '<label>Progression <input type="number" min="0" max="99" id="lier-progression" value="0"></label>' +
    '<label>DR ajouté <input type="number" min="-9" max="9" id="lier-drajoute" value="0"> <small>(succès au moins +1, échec au moins -1, 0 = réussite marginale, Core p. 190)</small></label>' +
    '<label><input type="checkbox" id="lier-maladresse"> Maladresse (Phénomènes/Périls possibles, p. 83)</label>' +
    '<button type="button" data-action="lier-demon" data-role="' + esc(roles[0] ?? 'troupe') +
    '" data-progression="0" data-drajoute="0" data-maladresse="0">Lier le démon (sans dé, p. 83)</button></fieldset>';

  return html + '</fieldset>';
}

/** Bloc « Lame de démon » (IPG p. 80) et « Fortify Sanctity » (IPG p. 130). */
function blocLameEtSanctity(etat, ui, acteur) {
  const cible = ui.cibleLame ?? acteur?.id ?? etat?.participants?.find(enJeu)?.id ?? '';
  let html = '<fieldset class="action-daemonblade"><legend><span title="Daemonblade">Lame de démon</span> (IPG p. 80)</legend>' +
    '<label>Porteur <select id="lame-id">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Avantages <input type="number" min="0" max="5" id="lame-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="lame-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-tirer-daemonblade" data-zone-des="tirer-daemonblade" data-id="' + esc(cible) +
    '" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="tirer-daemonblade" class="principal">Tirer la Lame de démon (une fois par rencontre, p. 80)</button>' +
    '<label><input type="checkbox" id="lame-destin" checked> Point de Destin dépensé/brûlé avec l’arme souillée</label>' +
    '<button type="button" data-action="corruption-daemonblade" data-id="' + esc(cible) + '" data-depense="1">Corruption de l’arme souillée (+2, p. 80, sans dé)</button></fieldset>';
  html += '<fieldset class="action-fortify-sanctity"><legend><span title="Fortify Sanctity">Fortifier la sainteté</span> (IPG p. 130)</legend>' +
    '<label>Personnage <select id="sanctity-id">' + optionsParticipants(etat, null, cible) + '</select></label>' +
    '<label>Exposition annulée <select id="sanctity-niveau">' + optionsNiveaux('mineure') + '</select></label>' +
    '<label>Compétence <select id="sanctity-competence"><option value="Discipline (Sang-froid)">Discipline (Sang-froid), p. 130</option><option value="Endurance (Douleur)">Endurance (Douleur), p. 130</option></select></label>' +
    '<label>Avantages <input type="number" min="0" max="5" id="sanctity-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="sanctity-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-fortify-sanctity" data-zone-des="fortify-sanctity" data-id="' + esc(cible) +
    '" data-niveau="mineure" data-competence="Discipline (Sang-froid)" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="fortify-sanctity" class="principal">Fortifier la sainteté (p. 130)</button></fieldset>';
  return html;
}
/**
 * Panneau « Corruption et possession » de la rencontre : options de règles, jauges
 * « Corruption / Seuil » (seuil lu par `seuilCorruptionDe`, p. 221) de chaque participant en jeu,
 * listes des Mutations (p. 222) / Malignités (p. 223) / Périls de la Technologie (PL p. 128) /
 * Marques du Chaos (option, IGG p. 50) du participant sélectionné, puis les formulaires
 * « Exposition », « Test de seuil » (case « Brûler 1 Destin : Forger son âme », p. 220),
 * « Rite binaire » (PL p. 125), « Noosphère » (connexion + duel, PL p. 131), « Possession
 * démoniaque » (IGG p. 79-83), « Lame de démon » (IPG p. 80) et « Fortify Sanctity » (IPG p. 130).
 * Toutes les zones de dés sont VIDES (`data-zone-des`, remplies par app.js en I32) ; les actions
 * sans dé passent par des boutons `data-action`. `etat` = la rencontre ; `ui` = sélections
 * mémorisées. Retourne une chaîne HTML intégrable dans #action (app.js, I32).
 */
export function rendrePanneauCorruption(etat, ui = {}) {
  const acteur = acteurCourant(etat);
  // Un choix qui n'est plus en jeu (retiré, autre rencontre) laisse la place au participant actif.
  const choisi = etat?.participants?.find(x => x.id === ui.cibleListe && enJeu(x))?.id;
  const cible = choisi ?? acteur?.id ?? etat?.participants?.find(enJeu)?.id ?? '';
  const p = (etat?.participants ?? []).find(x => x.id === cible) ?? null;
  let html = '<fieldset class="action-corruption"><legend>Corruption et possession (Core p. 220-225, PL p. 125-131, IGG p. 50/79-83)</legend>';

  html += rendreOptionsRegles(etat);
  html += rendreJaugesCorruption(etat);

  // Listes des Mutations / Malignités / Périls Tech / Marques du Chaos du participant sélectionné
  html += '<fieldset class="listes-corruption"><legend>Mutations, Malignités, Périls et Marques</legend>' +
    '<label>Participant <select id="corr-liste-cible">' + optionsParticipants(etat, null, cible) + '</select></label><ul>' +
    (listePossessions('Mutations', TABLE_MUTATIONS, p?.mutations, 222)) +
    (listePossessions('Malignités', TABLE_MALIGNITES, p?.malignites, 223)) +
    (listePossessions('Périls de la Technologie', TABLE_PERILS_TECHNOLOGIE, p?.perilsTech, 128)) +
    (listePossessions('Marques du Chaos (option, IGG p. 50)', TABLE_MARQUES_CHAOS, p?.marquesChaos, 50)) +
    ((p?.mutations ?? []).length + (p?.malignites ?? []).length + (p?.perilsTech ?? []).length + (p?.marquesChaos ?? []).length === 0
      ? '<li class="avis">Aucune mutation, malignité, péril technologique ni marque pour l’instant (p. 222-224, PL p. 128).</li>'
      : '') +
    '</ul></fieldset>';

  html += blocExposition(etat, ui, acteur);
  html += blocTestSeuil(etat, ui, acteur);
  html += blocRiteBinaire(etat, ui, acteur);
  html += blocNoosphere(etat, ui, acteur);
  html += blocPossession(etat, ui, acteur);
  html += blocLameEtSanctity(etat, ui, acteur);

  return html + '</fieldset>';
}

// ---------------------------------------------------------------------------
// Attente « forger-ame » : bloc .forger-ame après le tirage (Core p. 220, 224)
// ---------------------------------------------------------------------------

/**
 * Bloc `.forger-ame` rendu quand `etat.enAttente.type === 'forger-ame'` (p. 220) : la Dissolution
 * (p. 224) a tiré une mutation tirée — Mutation (p. 222), Marque du Chaos (option IGG p. 50) ou
 * paire de Mutations subtiles (IPG p. 66, indivisible) — le MJ choisit de la refuser en brûlant
 * 1 point de Destin (« Forger son âme », p. 220 : aucune perte de Corruption) ou de la développer.
 * Le texte nomme ce qui a été tiré avec sa page. Aucun dé : le tirage a déjà eu lieu.
 * Boutons `data-forger-ame="true|false"`, câblés par app.js.
 */
export function rendreForgerAme(etat, ui = {}) {
  const e = etat?.enAttente;
  if (!e || e.type !== 'forger-ame') return '';
  const d = e.dissolution;
  const page = d?.page ?? 224;
  // la page imprimée est citée avec son livre : Core p. 222, IGG p. 50, IPG p. 66
  const labelPage = d?.type === 'marque-chaos' ? `IGG p. ${page}` : d?.type === 'mutations-subtiles' ? `IPG p. ${page}` : `p. ${page}`;
  let tire, bouton;
  if (d?.type === 'mutations-subtiles') {
    // IPG p. 66 : on tire les deux — Mutations subtiles « X » et « Y » tirées (le verbe suit)
    tire = `Mutations subtiles « ${esc(nomEntreeTable(d.positif))} » et « ${esc(nomEntreeTable(d.negatif))} » tirées`;
    bouton = 'Développer les deux mutations (p. 224)';
  } else if (d?.type === 'marque-chaos') {
    tire = `Marque du Chaos « ${esc(nomDissolution(d))} » tirée`; // IGG p. 50
    bouton = 'Développer la Marque du Chaos (p. 224)';
  } else {
    tire = `mutation « ${esc(nomDissolution(d))} » tirée`; // p. 222
    bouton = 'Développer la mutation (p. 224)';
  }
  const verbe = d?.type === 'mutations-subtiles' ? 'les refuser toutes deux' : 'la refuser';
  return '<div class="forger-ame" role="alert">' +
    '<p>Dissolution (' + labelPage + ') : ' + tire + ' — ' + verbe + ' en brûlant 1 point de Destin (« Forger son âme », p. 220 : aucune perte de Corruption) ?</p>' +
    '<button type="button" data-forger-ame="true">Forger son âme (brûler 1 Destin, p. 220)</button>' +
    '<button type="button" data-forger-ame="false">' + bouton + '</button>' +
    '</div>';
}
