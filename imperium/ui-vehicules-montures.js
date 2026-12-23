/**
 * Imperium Maledictum : sous-vue « Véhicules, montures, familiers » (lot I30b) — rendu PUR en
 * chaîne HTML, sans DOM, à brancher en I32 dans imperium/app.js (qui fournira les aides de dés :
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
 * Comportement repris de l'interface Warhammer (js/core/mounts.js, js/ui/workspace-view.js,
 * dice-buttons.js) sans les importer : sélecteur de monture candidate + case « Sanglé » + boutons
 * « Monter » / « Descendre », fiche véhicule (Armure Avant/Côté, Vitesse, Équipage, Bosselé, armes
 * endommagées), actions « Manœuvre évasive », « Éperonner », « Attaquer véhicule (Avant/Côté) »,
 * « Réparer ». Aucune règle n'est recodée ici : tout calcul passe par le moteur (rencontre.js /
 * vehicules.js), sondé par `sondeAction`.
 *
 * Actions sans dé (boutons `data-action`, câblés par I32, hors REQUETES_ZONES) :
 * - `ajouter-vehicule` -> `ajouterVehicule(state, instancierVehicule(state, data-vehicule, data-zoneid))`
 *   (instance à id unique `<id>-<n>`, p. 225-226) ;
 * - `embarquer-vehicule` -> `embarquerVehicule(state, { id, vehiculeId, poste })` (p. 225-226) ;
 * - `reprendre-controle-vehicule` -> `reprendreControleVehicule(state, { vehiculeId })` (p. 226) ;
 * - `descendre-vehicule` -> `descendreVehicule(state, { id })` (p. 225-226, ni test ni coût) ;
 * - `deplacer-vehicule` -> `deplacerVehicule(state, { vehiculeId, zoneId })` (p. 225-226) ;
 * - `monter` -> `monterSurCreature(state, { id, montureId, sanglage })` (p. 203) ;
 * - `descendre` -> `descendreDeMonture(state, { id })` (p. 203) ;
 * - `obeissance-familier` -> `evaluerObeissanceFamilier(state, { familierId, ordonneParMaitre,
 *   conformeInstinct, missionsSansEntrainement })` (IPG p. 101-103, sans dé).
 *
 * Imports : imperium/* et modules communs seulement. Interface en français. Pages : Core p. 203
 * (montures), 225-227 (véhicules), MRG p. 69-73 (8 actions, 4 tables critiques), 84 (éjection),
 * 120 (quirks) ; PL p. 103 (réparation en combat), 112-114 (Tech-thralls) ; IPG p. 101-103
 * (familiers Inquisition) ; IGG p. 173 (monture liée « Bound Mount »). Yards = mètres.
 * Champ facultatif absent = vide au point de lecture.
 */
import { acteurCourant, enJeu, actionsVehiculeConnues, donneesVehiculeR4 } from './rencontre.js';
import {
  peutMonter, estVehicule, TABLES_CRITIQUES_VEHICULE, INSTINCTS_COMBAT, INSTINCTS_PRESERVATION
} from './vehicules.js';
import { VEHICULES_CATALOGUE } from './donnees/catalogue.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Champ facultatif absent = vide : chaîne vide -> undefined (non transmis au moteur). */
const vide = v => (v === undefined || v === null || String(v).trim() === '' ? undefined : String(v).trim());

/** Véhicule du catalogue par id (le formulaire d'ajout passe l'objet entier au moteur, p. 225). */
export const trouverVehiculeCatalogue = id => VEHICULES_CATALOGUE.find(v => v.id === id) ?? null;

/**
 * Prochain id d'instance pour un véhicule du catalogue : `<id>-<n>`, plus petit n >= 1 libre
 * dans la rencontre (ajouterVehicule refuse un id en double, p. 225-226). Sans règle : juste un
 * id unique.
 */
export function prochainIdVehicule(etat, idCatalogue) {
  const pris = new Set((etat?.vehicules ?? []).map(v => v.id));
  let n = 1;
  while (pris.has(`${idCatalogue}-${n}`)) n += 1;
  return `${idCatalogue}-${n}`;
}

/** Instance prête à être ajoutée : `{ ...catalogue, id: '<id>-<n>', zoneId }` (p. 225-226). */
export function instancierVehicule(etat, idCatalogue, zoneId) {
  const catalogue = trouverVehiculeCatalogue(idCatalogue);
  if (!catalogue) return null;
  return { ...catalogue, id: prochainIdVehicule(etat, idCatalogue), zoneId: zoneId ?? etat?.zones?.[0]?.id };
}

// ---------------------------------------------------------------------------
// REQUETES_ZONES : requête sondée par sondeAction pour chaque zone `data-zone-des` (contrat POINT-8)
// ---------------------------------------------------------------------------

export const REQUETES_ZONES = Object.freeze({
  // Attaque contre un véhicule (p. 226-227) : data-vehiculeid, data-degats, data-face
  // (avant|cote), data-type (melee|distance), data-armeid (traits Pénétrante/Inefficace, p. 124-125),
  // data-seuiltir (seuil du test de tir, lu seulement si une manœuvre évasive est active, p. 226-227)
  'attaque-vehicule': dataset => ({
    action: 'attaquerVehicule',
    params: {
      vehiculeId: dataset?.vehiculeid,
      degats: Number(dataset?.degats ?? 0) || 0,
      face: dataset?.face === 'cote' ? 'cote' : 'avant',
      type: dataset?.type === 'distance' ? 'distance' : undefined,
      armeId: vide(dataset?.armeid),
      ...(vide(dataset?.seuiltir) !== undefined ? { seuilTir: vide(dataset.seuiltir) } : {})
    }
  }),
  // Manœuvre évasive (p. 226-227) : data-vehiculeid
  'manoeuvre-evasive': dataset => ({ action: 'manoeuvreEvasiveVehicule', params: { vehiculeId: dataset?.vehiculeid } }),
  // Éperonnage (p. 227) : data-vehiculeid, data-cibleid (à pied), data-ciblevehiculeid, data-facecible, data-defensemode
  'eperonner': dataset => ({
    action: 'eperonnerVehicule',
    params: {
      vehiculeId: dataset?.vehiculeid,
      cibleId: vide(dataset?.cibleid),
      cibleVehiculeId: vide(dataset?.ciblevehiculeid),
      faceCible: dataset?.facecible === 'cote' ? 'cote' : 'avant',
      defenseMode: vide(dataset?.defensemode) ?? 'esquive'
    }
  }),
  // Réparation en combat (PL p. 103) : data-vehiculeid, data-technicienid, data-choix (« bossele,arme »)
  'reparer-vehicule': dataset => ({
    action: 'reparerVehicule',
    params: {
      vehiculeId: dataset?.vehiculeid,
      technicienId: dataset?.technicienid,
      choix: String(dataset?.choix ?? '').split(',').map(s => s.trim()).filter(Boolean)
    }
  }),
  // Critique de véhicule (Core p. 227, MRG p. 72-73) : data-vehiculeid, data-bonus, data-face
  'critique-vehicule': dataset => ({
    action: 'critiqueVehicule',
    params: { vehiculeId: dataset?.vehiculeid, bonus: Number(dataset?.bonus ?? 0) || 0, face: dataset?.face === 'cote' ? 'cote' : 'avant' }
  }),
  // Action de véhicule MRG (p. 69-71, liste de actionsVehiculeConnues()) : data-vehiculeid,
  // data-action + params propres (cibleid, ciblevehiculeid, attaquantid, personnageid, tireurid,
  // armeid, nouveauconducteurid, opposeparid, occupantcible, role, ausol, portee, difficulte,
  // conducteur, facecible)
  'action-vehicule': dataset => {
    const params = {
      vehiculeId: dataset?.vehiculeid,
      action: dataset?.action,
      cibleId: vide(dataset?.cibleid),
      cibleVehiculeId: vide(dataset?.ciblevehiculeid),
      attaquantId: vide(dataset?.attaquantid),
      personnageId: vide(dataset?.personnageid),
      tireurId: vide(dataset?.tireurid),
      armeId: vide(dataset?.armeid),
      nouveauConducteurId: vide(dataset?.nouveauconducteurid),
      opposeParId: vide(dataset?.opposeparid),
      occupantCible: vide(dataset?.occupantcible),
      role: vide(dataset?.role),
      auSol: dataset?.ausol === '1' || dataset?.ausol === 'true',
      portee: vide(dataset?.portee),
      difficulte: vide(dataset?.difficulte),
      conducteur: dataset?.conducteur === '1' || dataset?.conducteur === 'true',
      faceCible: dataset?.facecible === 'cote' ? 'cote' : 'avant'
    };
    return { action: 'actionVehicule', params };
  },
  // Éjection hors de contrôle (Core p. 226, MRG p. 84) : data-occupantid, data-degatsejection, data-difficulte
  'ejection': dataset => ({
    action: 'testEjectionHorsDeControle',
    params: {
      occupantId: dataset?.occupantid,
      degatsEjection: vide(dataset?.degatsejection) ?? null,
      difficulte: vide(dataset?.difficulte) ?? 'intermediaire'
    }
  }),
  // Changement d'instinct d'un Tech-thrall (PL p. 113) : data-technicienid, data-techthrallid, data-type, data-nouvelinstinct
  'instinct-tech-thrall': dataset => ({
    action: 'changerInstinctTechThrall',
    params: {
      technicienId: dataset?.technicienid,
      techThrallId: dataset?.techthrallid,
      type: dataset?.type === 'preservation' ? 'preservation' : 'combat',
      nouvelInstinct: dataset?.nouvelinstinct
    }
  }),
  // Entretien impayé d'un familier Inquisition (IPG p. 101) : data-familierid, data-echecsconsecutifs
  'entretien-familier': dataset => ({
    action: 'verifierEntretienImpayeFamilier',
    params: { familierId: dataset?.familierid, echecsConsecutifs: Number(dataset?.echecsconsecutifs ?? 0) || 0 }
  })
});

// ---------------------------------------------------------------------------
// Rendu (chaînes HTML, comme app.js) — helpers internes
// ---------------------------------------------------------------------------

const LIBELLE_TYPE = Object.freeze({
  roues: 'Roues', chenilles: 'Chenilles', marcheur: 'Marcheur', aeronef: 'Aéronef', antigrav: 'Antigrav'
});
const LIBELLE_VITESSE = Object.freeze({
  immobilise: 'Immobilisé', lente: 'Lente', normale: 'Normale', rapide: 'Rapide', veloce: 'Véloce'
});
const LIBELLE_FACE = Object.freeze({ avant: 'Avant', cote: 'Côté' });
const LIBELLE_POSTE = Object.freeze({ conducteur: 'Conducteur', equipage: 'Équipage', passager: 'Passager' });

function optionsParticipants(etat, filtre) {
  return (etat?.participants ?? []).filter(p => enJeu(p)).filter(filtre ?? (() => true))
    .map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('');
}

function optionsZones(etat, selectionId) {
  return (etat?.zones ?? []).map(z => '<option value="' + esc(z.id) + '"' + (z.id === selectionId ? ' selected' : '') + '>' + esc(z.nom) + '</option>').join('');
}

/** Les 35 véhicules du catalogue (Core p. 226, PL p. 104-111, MRG R3 p. 74-85). */
function optionsCatalogueVehicules(selectionId) {
  return VEHICULES_CATALOGUE.map(v =>
    '<option value="' + esc(v.id) + '"' + (v.id === selectionId ? ' selected' : '') + '>' +
    esc(v.nom) + ' (' + esc(LIBELLE_TYPE[v.type] ?? v.type) + ', armure ' + (v.armureAvant ?? 0) + '/' + (v.armureCote ?? 0) +
    ', ' + esc(LIBELLE_VITESSE[v.vitesse] ?? v.vitesse) + ', ' + esc(v.livre ?? '') + ' p. ' + (v.page ?? '?') + ')</option>').join('');
}

/** Les 8 actions de véhicule MRG (p. 69-71), lues par le moteur (aucune liste recopiée ici). */
function optionsActionsVehicule(selectionId) {
  return actionsVehiculeConnues().map(a =>
    '<option value="' + esc(a.id) + '"' + (a.id === selectionId ? ' selected' : '') + '>' +
    esc(a.nom) + ' (p. ' + esc(a.page) + ')</option>').join('');
}

function optionsVehiculesEnJeu(etat, saufId) {
  return (etat?.vehicules ?? []).filter(v => v.id !== saufId)
    .map(v => '<option value="' + esc(v.id) + '">' + esc(v.nom) + '</option>').join('');
}

/** Montures candidates : créatures en jeu acceptées par `peutMonter` (monture liée comprise, IGG p. 173). */
export const monturesCandidates = (etat, cavalier) =>
  (etat?.participants ?? []).filter(p => p.id !== cavalier?.id && enJeu(p) && !estVehicule(p) && peutMonter(cavalier, p).ok);

const estTechThrall = p => p?.techThrall === true;
const estFamilierInquisition = p => p?.modeFamilier === 'familier-inquisition';

// ---------------------------------------------------------------------------
// Panneau monture & familiers
// ---------------------------------------------------------------------------

/**
 * Panneau « Montures & familiers » : sélecteur des montures éligibles (`peutMonter`, monture
 * liée comprise, IGG p. 173), case « Sanglé », boutons « Monter » / « Descendre » (p. 203, sans
 * dé), puis deux panneaux DISTINCTS : Tech-thralls (PL p. 112-114, instinct sondé) et Familiers
 * Inquisition (IPG p. 101-103, obéissance sans dé + entretien impayé sondé).
 * `etat` = la rencontre ; `ui` = sélections mémorisées. Retourne une chaîne HTML (app.js, I32).
 */
export function rendrePanneauMonture(etat, ui = {}) {
  const acteur = acteurCourant(etat);
  let html = '<fieldset class="action-monture"><legend>Montures et familiers (Core p. 203, IPG p. 101-103, PL p. 112-114)</legend>';

  // --- Montures (p. 203) ---
  if (acteur) {
    const candidates = monturesCandidates(etat, acteur);
    const premiere = ui.monture ?? candidates[0]?.id ?? '';
    const monte = acteur.montureId ? (etat.participants.find(p => p.id === acteur.montureId)?.nom ?? acteur.montureId) : null;
    html += '<fieldset class="action-monter"><legend>Monter / Descendre (p. 203)</legend>' +
      '<p>Acteur : <strong>' + esc(acteur.nom) + '</strong>' + (monte ? ' — monté sur <strong>' + esc(monte) + '</strong>' : '') + '</p>' +
      '<label>Monture <select id="monture-candidate">' +
      '<option value="">Choisir une monture (p. 203)</option>' +
      candidates.map(m => '<option value="' + esc(m.id) + '"' + (m.id === premiere ? ' selected' : '') + '>' + esc(m.nom) + '</option>').join('') +
      '</select></label>' +
      '<label><input type="checkbox" id="monture-sanglage"> Sanglé (arnachement : descente avec test, p. 203)</label>' +
      '<button type="button" data-action="monter" data-id="' + esc(acteur.id) + '" data-monture-id="' + esc(premiere) + '">Monter</button>' +
      '<button type="button" data-action="descendre" data-id="' + esc(acteur.id) + '"' + (monte ? '' : ' disabled') + '>Descendre</button>' +
      (candidates.length ? '' : '<p class="avis">Aucune monture éligible en jeu (p. 203 : au moins une taille au-dessus, ou monture liée IGG p. 173).</p>') +
      '</fieldset>';
  } else {
    html += '<p class="avis">Aucun acteur courant (p. 203).</p>';
  }

  // --- Tech-thralls (PL p. 112-114), distinct des familiers Inquisition ---
  const thralls = (etat?.participants ?? []).filter(p => enJeu(p) && estTechThrall(p));
  if (thralls.length) {
    const premier = ui.thrall ?? thralls[0].id;
    const instincts = [...INSTINCTS_COMBAT, ...INSTINCTS_PRESERVATION];
    html += '<fieldset class="action-tech-thralls"><legend>Tech-thralls (PL p. 112-114) — distinct des familiers Inquisition</legend>' +
      '<label>Tech-thrall <select id="thrall-cible">' + thralls.map(t => '<option value="' + esc(t.id) + '"' + (t.id === premier ? ' selected' : '') + '>' + esc(t.nom) + '</option>').join('') + '</select></label>' +
      '<label>Type d’instinct <select id="thrall-type"><option value="combat">Combat (p. 113)</option><option value="preservation">Préservation (p. 113)</option></select></label>' +
      '<label>Nouvel instinct <select id="thrall-instinct">' + instincts.map(i => '<option value="' + esc(i.id) + '">' + esc(i.libelle) + '</option>').join('') + '</select></label>' +
      '<span class="saisie-des" id="des-instinct-thrall" data-zone-des="instinct-tech-thrall" data-technicienid="' + esc(acteur?.id ?? '') +
      '" data-techthrallid="' + esc(premier) + '" data-type="combat" data-nouvelinstinct="' + esc(instincts[0]?.id ?? '') + '"></span>' +
      '<button type="button" id="changer-instinct" class="principal">Changer l’instinct (PL p. 113)</button></fieldset>';
  }

  // --- Familiers Inquisition (IPG p. 101-103), panneau distinct ---
  const familiers = (etat?.participants ?? []).filter(p => enJeu(p) && estFamilierInquisition(p));
  if (familiers.length) {
    const premier = ui.familier ?? familiers[0].id;
    html += '<fieldset class="action-familiers-inquisition"><legend>Familiers Inquisition (IPG p. 101-103) — mode distinct des Tech-thralls</legend>' +
      '<label>Familier <select id="familier-cible">' + familiers.map(f => '<option value="' + esc(f.id) + '"' + (f.id === premier ? ' selected' : '') + '>' + esc(f.nom) + '</option>').join('') + '</select></label>' +
      '<label><input type="checkbox" id="familier-ordre" checked> Ordonné par le maître (p. 101)</label>' +
      '<label><input type="checkbox" id="familier-conforme"> Conforme à l’instinct de combat (p. 101-102)</label>' +
      '<label>Missions sans entraînement <input type="number" min="0" max="9" id="familier-missions" value="0"> (p. 103, 130)</label>' +
      '<button type="button" data-action="obeissance-familier" data-familier-id="' + esc(premier) + '">Évaluer l’obéissance (sans dé, p. 101-103)</button>' +
      '<label>Échecs consécutifs <input type="number" min="0" max="2" id="familier-echecs" value="0"> (p. 101)</label>' +
      '<span class="saisie-des" id="des-entretien-familier" data-zone-des="entretien-familier" data-familierid="' + esc(premier) + '" data-echecsconsecutifs="0"></span>' +
      '<button type="button" id="entretien-familier" class="principal">Vérifier l’entretien impayé (p. 101)</button></fieldset>';
  }

  return html + '</fieldset>';
}

// ---------------------------------------------------------------------------
// Panneau véhicules
// ---------------------------------------------------------------------------

/** Fiche d'un véhicule en jeu (p. 225-226) : armures, vitesse, équipage, bosselé, armes endommagées. */
function ficheVehicule(etat, v) {
  const occupants = (etat?.participants ?? []).filter(p => p.vehiculeId === v.id && enJeu(p));
  const equipage = occupants.filter(p => p.posteVehicule === 'conducteur' || p.posteVehicule === 'equipage' || v.equipageIds?.includes(p.id));
  const passagers = occupants.filter(p => !equipage.includes(p));
  const noms = liste => liste.map(p => p.nom).join(', ') || '—';
  return '<p class="fiche-vehicule">' +
    'Armure Avant/Côté : <strong>' + (v.armureAvant ?? 0) + '/' + (v.armureCote ?? 0) + '</strong>' +
    (v.bossele ? ' (Bosselé +' + v.bossele + ', p. 227)' : '') +
    ' · Vitesse : <strong>' + esc(LIBELLE_VITESSE[v.vitesse] ?? v.vitesse) + '</strong>' +
    ' · Type : ' + esc(LIBELLE_TYPE[v.type] ?? v.type) +
    ' · Taille : ' + esc(v.taille ?? 'moyenne') +
    ' · Équipage min : ' + (v.equipageMin ?? 0) + ' · Passagers max : ' + (v.passagersMax ?? 0) +
    (v.horsDeControle ? ' · <span class="alerte" role="alert">Hors de contrôle (p. 226)</span>' : '') +
    (v.detruit ? ' · <span class="alerte" role="alert">Détruit (p. 227)</span>' : '') +
    (v.armesEndommagees?.length ? ' · Armes endommagées : ' + v.armesEndommagees.map(esc).join(', ') : '') +
    (v.armesDetruites?.length ? ' · Armes détruites : ' + v.armesDetruites.map(esc).join(', ') : '') +
    '</p><p class="occupants-vehicule">Conducteur/équipage : ' + noms(equipage) + ' · Passagers : ' + noms(passagers) + '</p>';
}

/** Bloc « embarquement / descente / déplacement » d'un véhicule (p. 225-226, sans dé). */
function blocEmbarquement(etat, v) {
  const aBord = optionsParticipants(etat, p => p.vehiculeId === v.id);
  return '<label>Personnage <select class="veh-embarquer-id">' + optionsParticipants(etat, p => !p.vehiculeId) + '</select></label>' +
    '<label>Poste <select class="veh-embarquer-poste"><option value="conducteur">Conducteur</option><option value="equipage">Équipage</option><option value="passager">Passager</option></select></label>' +
    '<button type="button" data-action="embarquer-vehicule" data-vehiculeid="' + esc(v.id) + '">Embarquer (p. 225-226)</button>' +
    '<label>Occupant <select class="veh-descendre-id">' + aBord + '</select></label>' +
    '<button type="button" data-action="descendre-vehicule" data-vehiculeid="' + esc(v.id) + '"' + (aBord ? '' : ' disabled') + '>Descendre (p. 225-226)</button>' +
    '<label>Zone <select class="veh-deplacer-zone">' + optionsZones(etat) + '</select></label>' +
    '<button type="button" data-action="deplacer-vehicule" data-vehiculeid="' + esc(v.id) + '">Déplacer vers la zone (p. 225-226)</button>';
}

/** Armes de la rencontre, avec leurs traits Pénétrante / Inefficace (armure du véhicule, p. 124-125). */
function optionsArmesRencontre(etat) {
  return Object.values(etat?.armes ?? {}).filter(Boolean).map(a => {
    const pen = (a.traits ?? []).find(t => t.id === 'penetrating');
    const traits = [pen ? 'Pénétrante (' + (pen.valeur ?? '') + ')' : '', (a.traits ?? []).some(t => t.id === 'ineffective') ? 'Inefficace' : ''].filter(Boolean).join(', ');
    return '<option value="' + esc(a.id) + '">' + esc(a.nom ?? a.id) + (traits ? ' — ' + esc(traits) : '') + '</option>';
  }).join('');
}

/**
 * Bloc « attaque du véhicule » : dégâts saisis par le MJ, face Avant/Côté (p. 226-227), arme facultative
 * (ses traits Pénétrante/Inefficace jouent sur l'armure, p. 124-125) et seuil du test de tir, demandé
 * seulement si le conducteur a une manœuvre évasive active (le jet se saisit alors dans une case, p. 226-227).
 */
function blocAttaque(etat, v) {
  const conducteur = (etat?.participants ?? []).find(p => p.vehiculeId === v.id && p.posteVehicule === 'conducteur' && Number(p.evasionVehiculeDR) > 0);
  return '<label>Dégâts de l’attaque <input type="number" min="0" max="99" class="veh-degats" value="0"> (arme + DR du test, p. 211)</label>' +
    '<label>Face <select class="veh-face"><option value="avant">Avant</option><option value="cote">Côté</option></select></label>' +
    '<label>Type <select class="veh-type-attaque"><option value="melee">Mêlée</option><option value="distance">Distance (tir, p. 226)</option></select></label>' +
    '<label>Arme <select class="veh-arme-attaque"><option value="">aucune (dégâts saisis seuls)</option>' + optionsArmesRencontre(etat) + '</select></label>' +
    '<label>Seuil du test de tir <input type="number" min="0" max="200" class="veh-seuil-tir" value=""> (si manœuvre évasive' +
    (conducteur ? ' : <strong>-' + esc(conducteur.evasionVehiculeDR) + ' DR actif</strong>' : '') + ', p. 226-227)</label>' +
    '<span class="saisie-des" id="des-attaque-' + esc(v.id) + '" data-zone-des="attaque-vehicule" data-vehiculeid="' + esc(v.id) +
    '" data-degats="0" data-face="avant" data-type="melee" data-armeid="" data-seuiltir=""></span>' +
    '<button type="button" class="principal veh-attaquer">Attaquer le véhicule (p. 226-227)</button>';
}

/** Bloc « manœuvre évasive » (p. 226-227) : le DR est soustrait aux tirs contre le véhicule. */
function blocManoeuvreEvasive(v) {
  return '<span class="saisie-des" id="des-evasive-' + esc(v.id) + '" data-zone-des="manoeuvre-evasive" data-vehiculeid="' + esc(v.id) + '"></span>' +
    '<button type="button" class="principal veh-evasive">Manœuvre évasive (p. 226-227)</button>';
}

/** Bloc « éperonner » (p. 227) : cible à pied ou autre véhicule, face visée. */
function blocEperonner(etat, v) {
  return '<label>Cible à pied <select class="veh-cible-id"><option value="">aucune</option>' + optionsParticipants(etat, p => !p.vehiculeId) + '</select></label>' +
    '<label>Cible véhicule <select class="veh-cible-vehicule"><option value="">aucune</option>' + optionsVehiculesEnJeu(etat, v.id) + '</select></label>' +
    '<label>Face visée <select class="veh-face-cible"><option value="avant">Avant</option><option value="cote">Côté</option></select></label>' +
    '<span class="saisie-des" id="des-eperonner-' + esc(v.id) + '" data-zone-des="eperonner" data-vehiculeid="' + esc(v.id) +
    '" data-cibleid="" data-ciblevehiculeid="" data-facecible="avant" data-defensemode="esquive"></span>' +
    '<button type="button" class="principal veh-eperonner">Éperonner (p. 227)</button>';
}

/** Bloc « réparer en combat » (PL p. 103) : technicien à bord (hors conducteur), jusqu'à 2 choix. */
/** Libellés français des choix de réparation (PL p. 103). */
const LIBELLE_REPARATION = Object.freeze({ bossele: 'Bosselé', arme: 'Arme', 'armure-avant': 'Armure avant', 'armure-cote': 'Armure côté', vitesse: 'Vitesse' });

function blocReparer(etat, v) {
  const aBord = (etat?.participants ?? []).filter(p => p.vehiculeId === v.id && enJeu(p) && p.posteVehicule !== 'conducteur');
  const choix = ['bossele', 'arme', 'armure-avant', 'armure-cote', 'vitesse'];
  return '<label>Technicien <select class="veh-technicien">' + aBord.map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('') + '</select></label>' +
    '<fieldset class="choix-reparation"><legend>Jusqu’à 2 réparations (PL p. 103)</legend>' +
    choix.map(c => '<label><input type="checkbox" class="veh-choix-reparation" value="' + esc(c) + '"> ' + esc(LIBELLE_REPARATION[c] ?? c) + '</label>').join('') + '</fieldset>' +
    '<span class="saisie-des" id="des-reparer-' + esc(v.id) + '" data-zone-des="reparer-vehicule" data-vehiculeid="' + esc(v.id) +
    '" data-technicienid="' + esc(aBord[0]?.id ?? '') + '" data-choix=""></span>' +
    '<button type="button" class="principal veh-reparer">Réparer en combat (PL p. 103)</button>';
}

/** Bloc « critique de véhicule » (Core p. 227, MRG p. 72-73) : 1d10 + bonus, face visée. */
function blocCritique(v) {
  return '<label>Bonus au critique <input type="number" min="0" max="20" class="veh-bonus-critique" value="0"></label>' +
    '<label>Face <select class="veh-face-critique"><option value="avant">Avant</option><option value="cote">Côté</option></select></label>' +
    '<span class="saisie-des" id="des-critique-' + esc(v.id) + '" data-zone-des="critique-vehicule" data-vehiculeid="' + esc(v.id) +
    '" data-bonus="0" data-face="avant"></span>' +
    '<button type="button" class="principal veh-critique">Critique de véhicule (p. 227, MRG p. 72-73)</button>';
}

/** Bloc « actions MRG » (p. 69-71) : les 8 actions de `actionsVehiculeConnues()` + leurs cibles. */
function blocActionMRG(etat, v) {
  const actions = actionsVehiculeConnues();
  return '<label>Action <select class="veh-action">' + optionsActionsVehicule(actions[0]?.id) + '</select></label>' +
    '<label>Cible à pied <select class="veh-mrg-cible-id"><option value="">aucune</option>' + optionsParticipants(etat, p => !p.vehiculeId) + '</select></label>' +
    '<label>Cible véhicule <select class="veh-mrg-cible-vehicule"><option value="">aucune</option>' + optionsVehiculesEnJeu(etat, v.id) + '</select></label>' +
    '<label>Personne <select class="veh-mrg-personne"><option value="">aucune</option>' + optionsParticipants(etat) + '</select></label>' +
    // « Prendre le volant » contre un conducteur qui résiste (test opposé, p. 71)
    '<label>Opposé par <select class="veh-mrg-oppose"><option value="">personne</option>' + optionsParticipants(etat, p => p.vehiculeId === v.id && p.posteVehicule === 'conducteur') + '</select></label>' +
    // « Sauter sur un véhicule » vers une cible pleine : l'occupant à pousser dehors (p. 70)
    '<label>Occupant visé <select class="veh-mrg-occupant"><option value="">aucun</option>' + optionsParticipants(etat, p => Boolean(p.vehiculeId) && p.vehiculeId !== v.id) + '</select></label>' +
    '<label>Arme montée <select class="veh-mrg-arme"><option value="">aucune</option>' +
    (v.armes ?? []).map(a => '<option value="' + esc(typeof a === 'string' ? a : a.id) + '">' + esc(typeof a === 'string' ? a : a.nom) + '</option>').join('') + '</select></label>' +
    '<label>Au sol <input type="checkbox" class="veh-mrg-ausol"> · Conducteur <input type="checkbox" class="veh-mrg-conducteur"></label>' +
    '<span class="saisie-des" id="des-action-' + esc(v.id) + '" data-zone-des="action-vehicule" data-vehiculeid="' + esc(v.id) +
    '" data-action="' + esc(actions[0]?.id ?? '') + '" data-cibleid="" data-ciblevehiculeid="" data-attaquantid="" data-personnageid=""' +
    ' data-tireurid="" data-armeid="" data-nouveauconducteurid="" data-opposeparid="" data-occupantcible="" data-role="" data-ausol="0"' +
    ' data-portee="" data-difficulte="" data-conducteur="0" data-facecible="avant"></span>' +
    '<button type="button" class="principal veh-action-mrg">Exécuter l’action (MRG p. 69-71)</button>';
}

/** Bloc « éjection hors de contrôle » (Core p. 226, MRG p. 84), rendu si le véhicule est hors de contrôle. */
function blocEjection(etat, v) {
  const occupants = (etat?.participants ?? []).filter(p => p.vehiculeId === v.id && enJeu(p));
  return '<label>Occupant <select class="veh-ejection-occupant">' + occupants.map(p => '<option value="' + esc(p.id) + '">' + esc(p.nom) + '</option>').join('') + '</select></label>' +
    // Le livre n'imprime aucun dégât d'éjection (le 1d10 de la p. 226 est celui d'un crash) : le MJ en saisit s'il le décide
    '<label>Dégâts d’éjection, si le MJ en décide <input type="text" class="veh-ejection-degats" value=""></label>' +
    '<span class="saisie-des" id="des-ejection-' + esc(v.id) + '" data-zone-des="ejection" data-occupantid="' + esc(occupants[0]?.id ?? '') +
    '" data-degatsejection="" data-difficulte="intermediaire"></span>' +
    '<button type="button" class="principal veh-ejection">Test d’éjection (p. 226, MRG p. 84)</button>';
}

/** Les 4 tables des coups critiques (Core p. 227 roues, MRG p. 72-73), en lecture seule. */
function rendreTablesCritiques() {
  let html = '<fieldset class="tables-critiques-vehicule"><legend>Les 4 tables de coups critiques (Core p. 227, MRG p. 72-73)</legend>';
  for (const type of ['roues', 'chenilles', 'marcheur', 'aeronef']) {
    const table = TABLES_CRITIQUES_VEHICULE[type] ?? [];
    html += '<details class="table-critique" data-type="' + esc(type) + '"><summary>' + esc(LIBELLE_TYPE[type] ?? type) + '</summary><ul>';
    for (const e of table) {
      html += '<li>' + (e.max === Infinity ? e.min + '+' : e.min + '-' + e.max) + ' : <span title="' + esc(e.libelleEn ?? '') + '">' + esc(e.libelle ?? e.effet) + '</span> (p. ' + esc(e.page) + ')</li>';
    }
    html += '</ul></details>';
  }
  return html + '</fieldset>';
}

/**
 * Panneau « Véhicules » de la rencontre : ajout depuis les 35 véhicules du catalogue (instance à
 * id unique `<id>-<n>`, p. 225-226), puis par véhicule en jeu la fiche (Armure Avant/Côté, Vitesse,
 * Équipage, Bosselé, armes endommagées), l'embarquement (pilote/équipage/passagers), le
 * déplacement de zone, l'attaque (face Avant/Côté), la manœuvre évasive, l'éperonnage, la
 * réparation en combat, le critique et les 8 actions MRG (p. 69-71) — tous les dés sondés via
 * `sondeAction` (zones `data-zone-des`), l'éjection hors de contrôle (p. 226, MRG p. 84), et les
 * 4 tables critiques en lecture. `etat` = la rencontre ; `ui` = sélections mémorisées.
 * Retourne une chaîne HTML intégrable dans #action (app.js, I32).
 */
export function rendrePanneauVehicules(etat, ui = {}) {
  const vehicules = etat?.vehicules ?? [];
  const premierCatalogue = ui.vehiculeCatalogue ?? VEHICULES_CATALOGUE[0]?.id ?? '';
  let html = '<fieldset class="action-vehicules"><legend>Véhicules (Core p. 225-227, MRG p. 69-73)</legend>';

  // --- Ajout d'un véhicule du catalogue (p. 225-226) : instance à id unique, sans dé ---
  html += '<fieldset class="ajout-vehicule"><legend>Ajouter un véhicule du catalogue (p. 225-226)</legend>' +
    '<label>Catalogue (' + VEHICULES_CATALOGUE.length + ' véhicules) <select id="vehicule-catalogue">' + optionsCatalogueVehicules(premierCatalogue) + '</select></label>' +
    '<label>Zone <select id="vehicule-zone">' + optionsZones(etat, etat?.zones?.[0]?.id) + '</select></label>' +
    '<button type="button" data-action="ajouter-vehicule" data-vehicule="' + esc(premierCatalogue) + '" data-zoneid="' + esc(etat?.zones?.[0]?.id ?? '') +
    '" data-instance-id="' + esc(prochainIdVehicule(etat, premierCatalogue)) + '">Ajouter le véhicule</button></fieldset>';

  // --- Véhicules en jeu ---
  if (vehicules.length) {
    for (const v of vehicules) {
      const zone = etat?.zones?.find(z => z.id === v.zoneId)?.nom ?? v.zoneId ?? 'zone non précisée';
      html += '<fieldset class="vehicule" data-vehicule-id="' + esc(v.id) + '"><legend>' + esc(v.nom) + ' — ' + esc(zone) + '</legend>' +
        ficheVehicule(etat, v) +
        '<div class="actions-vehicule-base">' + blocEmbarquement(etat, v) + blocAttaque(etat, v) + blocManoeuvreEvasive(v) + blocEperonner(etat, v) + '</div>' +
        '<div class="actions-vehicule-combat">' + blocReparer(etat, v) + blocCritique(v) + blocActionMRG(etat, v) + '</div>' +
        (v.horsDeControle ? '<div class="actions-vehicule-ejection"><button type="button" data-action="reprendre-controle-vehicule" data-vehiculeid="' + esc(v.id) + '">Repris en main (p. 226)</button>' + blocEjection(etat, v) + '</div>' : '') +
        '</fieldset>';
    }
  } else {
    html += '<p class="avis">Aucun véhicule en jeu (p. 225-226).</p>';
  }

  // --- 4 tables critiques en lecture (Core p. 227, MRG p. 72-73) ---
  html += rendreTablesCritiques();

  // Traits et quirks MRG lus par le moteur (R4, p. 120) : affichage des données du moteur.
  const donnees = donneesVehiculeR4();
  html += '<p class="traits-vehicule-mrg">' + Object.keys(donnees?.traits ?? {}).length + ' traits et ' +
    ((donnees?.quirks?.quirks?.length ?? 0) + (donnees?.quirks?.deficiencies?.length ?? 0)) +
    ' quirks/déficiences de véhicules (MRG p. 120, lus par le moteur).</p>';

  return html + '</fieldset>';
}
