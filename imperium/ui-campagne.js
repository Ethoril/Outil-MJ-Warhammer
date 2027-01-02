/**
 * Imperium Maledictum : sous-vue « Campagne » (lot I31b, socle) — rendu PUR en chaîne HTML,
 * sans DOM, à brancher en I32 dans imperium/app.js (qui fournira les aides de dés :
 * ajouterBoutonsLancer, champHtml, sondeZone, requeteDeZone, jouerSaisi — fermetures internes
 * d'app.js, non importables).
 *
 * Contrat POINT-8 :
 * - fonctions `rendre…(etat, ui)` -> chaîne HTML, comme app.js ; ici `etat` = l'état de séance
 *   `{ reserve, rencontre, campagne }` (la campagne est lue dans `etat.campagne`, les profils
 *   de la réserve dans `etat.reserve.profils`) ;
 * - zones vides `<span class="saisie-des" id="des-…" data-zone-des="<type>" data-…>` que app.js
 *   remplira par `sondeCampagne` (cases `input[data-champ-des]` vides + bouton « Lancer ») ;
 * - table exportée `REQUETES_ZONES = { <type>: (dataset, etat) => ({ action, params }) }` :
 *   app.js fusionne cette table dans sa `requeteDeZone` ; `dataset` reprend les attributs
 *   `data-…` de la zone (I32 les resynchronise depuis les champs du formulaire à chaque
 *   changement) et `etat` est l'état de séance (pour résoudre le profil du participant).
 *
 * Comportement repris de l'espace « Campagne » de Warhammer, sans l'importer : fiche Patron
 * (Faction, Devoir, Motivation, Comportement, Solde, Avantages/Handicaps), jauges d'Influence par
 * faction (Influence du Patron, secrète MJ, et Influence personnelle), gestion des Contacts
 * avec Consolidation (« 3 contacts à +1 », Core p. 194, 232), Événements entre missions
 * (tables d100 Core p. 230-231 et PL p. 133) et Activités entre missions (efforts Core
 * p. 229-234 et PL p. 134-145) avec cases de dés vides + bouton « Lancer ».
 * Aucune règle n'est recodée ici : tout calcul passe par le moteur (campagne.js), sondé par
 * `sondeCampagne` (saisie-des.js).
 *
 * Actions sans dé (boutons `data-action`, câblés par I32, hors REQUETES_ZONES) :
 * - `patron-predefini` -> `definirPatronPredefini(campagne, data-patron-id)` (MRG p. 123-124) ;
 * - `definir-patron` crée ou modifie la fiche. Seul `remplacer-patron` relance la création sur une fiche existante.
 * - `ajuster-influence-patron` -> `ajusterInfluencePatron(campagne, data-faction, Number(data-delta), motif)` (Core p. 192) ;
 * - `ajuster-influence-personnelle` -> `ajusterInfluencePersonnelle(campagne, data-perso, data-faction, Number(data-delta), motif)` (Core p. 192-193) ;
 * - `ajouter-contact` -> `ajouterContact(campagne, { nom, factionId, persoId, influence, role })` (Core p. 193) ;
 * - `contact-predefini` -> `ajouterContact` depuis `CONTACTS_INQUISITION_MJ[data-contact-id]` (IGG p. 125-134) ;
 * - `consolider-influence` -> `consoliderInfluence(campagne, { persoId, factionId })` (Core p. 194, 232, sans dé) ;
 * - `patron-inquisition-mj` -> fiche `PATRONS_INQUISITION_MJ[data-patron-id]` appliquée via `definirPatron` (IGG p. 62-73) ;
 * - `activer-subtilite` -> `activerSubtilite(campagne, { actif, note })` (IPG p. 116-118, sans dé) ;
 * - `appliquer-checklist-subtilite` -> `appliquerChecklistSubtilite(campagne, { temoins, preuves, positif })` (IPG p. 117, 123-124, sans dé) ;
 * - `ajouter-hireling` -> `ajouterHireling(campagne, { nom, type, factionId, persoId, loyaute, role })` (MRG p. 97-98) ;
 * - `ajuster-loyaute-hireling` -> `ajusterLoyauteHireling(campagne, data-hireling-id, Number(data-delta), motif)` (MRG p. 98, sans dé).
 *
 * Suppléments I32c : activités MRG (5, p. 15 et 113-114) et IPG (22, p. 130-138) proposées avec leur
 * `source` lu dans les données, table d'événements `inquisition` (IPG p. 126-127), noms français de
 * l'Ordo et de la Philosophie sur la fiche Patron (résolus dans ORDOS_INQUISITION /
 * PHILOSOPHIES_INQUISITION_COMPLETES), livre des Philosophies lu dans le champ `source` des données,
 * et boutons sans dé `crise-de-foi` (IPG p. 35), `verifier-erosion` (Core p. 194),
 * `modifier-influence-contact` (IGG p. 124) plus `delai-recherche-archive` (MRG p. 108, 1d10 saisi).
 *
 * Suppléments I31c : Subtilité (`campagne.subtilite`, `activerSubtilite`, IPG p. 116-124, option
 * éteinte par défaut — jamais une option de rencontre), Ordos Majoris et 14 Philosophies du Patron
 * (IPG p. 26-31, IGG p. 15-29), 6 Patrons Inquisiteurs pré-tirés (IGG p. 62-73) à côté de Decantus,
 * 10 Contacts nommés (IGG p. 125-134), Mercenaires et Loyauté (MRG p. 97-98), Réquisitions
 * (IPG p. 98-99), Débriefing (IGG p. 60), tables à dés MRG (p. 89-92, 121, 124) et IGG (p. 56-61).
 *
 * Imports : imperium/* seulement. Interface en français. Pages : Core p. 17-44 (Patron),
 * 192-195 (Influence, Contacts, Consolidation), 228-234 (entre-missions) ; PL p. 132-145 ;
 * MRG p. 97-98 (Mercenaires), 123-124 (Patron pré-tiré) ; IPG p. 25-31, 98-99, 116-124 ;
 * IGG p. 15-29, 56-73, 125-134. Yards = mètres. Champ facultatif absent = vide au point de lecture.
 */
import {
  FACTIONS_IMPERIUM, consulterFaction, BOONS_PATRON, LIABILITIES_PATRON,
  PATRONS_PREDEFINIS, TABLE_EVENEMENTS_ENTRE_MISSIONS, ACTIVITES_ENTRE_MISSIONS,
  ORDOS_INQUISITION, PHILOSOPHIES_INQUISITION_COMPLETES,
  LIBELLE_TABLE_EVENEMENTS,
  PATRONS_INQUISITION_MJ, CONTACTS_INQUISITION_MJ,
  TARIFS_HIRELINGS, consulterTypeHireling, consulterLoyauteHireling,
  consulterNiveauSubtilite, CHECKLIST_SUBTILITE,
  TABLES_MRG, TABLES_INQUISITION_MJ, TABLES_ORDO,
  TABLES_MEDICAE_MRG, TABLE_TARIFS_VOIDSHIP, TABLE_SERVICES_COMMS,
  creerCampagne, nomChampPatron
} from './campagne.js';
import { DIFFICULTES } from './regles.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Champ facultatif absent = vide : chaîne vide -> undefined (non transmis au moteur). */
const vide = v => (v === undefined || v === null || String(v).trim() === '' ? undefined : String(v).trim());

/** `n` libellés « manuel » (même convention que app.js `avantagesDe`). */
const repeter = (n, libelle = 'manuel') => Array.from({ length: Math.max(0, Number(n) || 0) }, () => libelle);

/** Entier saisi, vide -> defaut. */
const entier = (v, defaut = 0) => (v === undefined || v === null || String(v).trim() === '' ? defaut : Number(v) || 0);

/** Booléen saisi (« 1 »/« true » -> true, sinon false). */
const bool = v => v === '1' || v === 'true' || v === true;

/** Seuil saisi, vide -> null (le moteur lit alors le seuil du participant). */
const seuilDe = v => (vide(v) === undefined ? null : Number(v));

/** Activités entre missions proposées : Core, PL, MRG (5, p. 15 et 113-114) et IPG (22, p. 130-138) — I32c. */
export const ACTIVITES_CAMPAGNE = Object.freeze(
  ACTIVITES_ENTRE_MISSIONS.filter(a => /^(Core|PL|MRG|IPG)\b/.test(a.source ?? ''))
);

/** Tables d'événements Core / PL / Inquisition (IPG p. 126-127) — I32c. */
export const TABLES_EVENEMENTS_CAMPAGNE = Object.freeze(['core', 'mechanicus', 'inquisition']);

/** La campagne lue dans l'état de séance (absente = campagne neuve, champ facultatif vide). */
const campagneDe = etat => etat?.campagne ?? creerCampagne();

/** Profil de la réserve par id (participant d'une activité entre missions, Core p. 231-234). */
const profilDeReserve = (etat, id) => (etat?.reserve?.profils ?? []).find(p => p.id === id) ?? null;

/** Nom d'un personnage de la réserve (contacts, mercenaires) ; profil disparu : son identifiant. */
const nomProfil = (etat, id) => profilDeReserve(etat, id)?.nom ?? id;

/** Nom d'une faction (hors faction = null, IGG p. 123), lu dans le moteur. */
const nomFaction = factionId => (factionId ? consulterFaction(factionId)?.nom ?? factionId : 'hors faction');

// ---------------------------------------------------------------------------
// REQUETES_ZONES : requête sondée par sondeCampagne pour chaque zone `data-zone-des` (contrat POINT-8)
// ---------------------------------------------------------------------------

export const REQUETES_ZONES = Object.freeze({
  // Événement entre missions (table d100, Core p. 230-231 ; PL p. 133 ; IPG p. 126-127) :
  // data-table (core|mechanicus|inquisition)
  'evenement-entre-missions': dataset => ({
    action: 'tirerEvenementEntreMissions',
    params: { table: ['core', 'mechanicus', 'inquisition'].includes(dataset?.table) ? dataset.table : 'core' }
  }),
  // Activité (effort) entre missions (Core p. 229-234 ; PL p. 134-145) : data-activiteid,
  // data-participant (id d'un profil de la réserve), data-competence (vide = compétence de
  // l'activité), data-seuil (vide = seuil du participant), data-difficulte (vide = difficulté
  // de l'activité), data-bonusdr, data-avantages, data-desavantages, data-factionid et
  // data-contactids (ids des contacts choisis dans la liste multiple, séparés par des virgules
  // en interne — jamais affichés ni saisis, ex. pour consolider-influence, Core p. 232)
  'activite': (dataset, etat) => {
    const contactIds = String(dataset?.contactids ?? '').split(',').map(s => s.trim()).filter(Boolean);
    return {
      action: 'resoudreActiviteEntreMissions',
      params: {
        activiteId: dataset?.activiteid,
        participant: profilDeReserve(etat, dataset?.participant),
        competence: vide(dataset?.competence),
        seuil: vide(dataset?.seuil) === undefined ? null : Number(dataset.seuil),
        difficulte: vide(dataset?.difficulte),
        bonusDR: entier(dataset?.bonusdr),
        avantages: repeter(dataset?.avantages),
        desavantages: repeter(dataset?.desavantages),
        factionId: vide(dataset?.factionid) ?? null,
        contactIds: contactIds.length ? contactIds : null,
        concerne: bool(dataset?.concerne)
      }
    };
  },
  // Jauge de Subtilité (test secret, IPG p. 118) : data-participant, data-competence, data-seuil,
  // data-difficulte, data-bonusdr, data-avantages, data-desavantages
  'jauger-subtilite': (dataset, etat) => ({
    action: 'jaugerSubtilite',
    params: {
      participant: profilDeReserve(etat, dataset?.participant),
      competence: vide(dataset?.competence),
      seuil: seuilDe(dataset?.seuil),
      difficulte: vide(dataset?.difficulte),
      bonusDR: entier(dataset?.bonusdr),
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  }),
  // Réquisition inquisitionienne (IPG p. 98-99) : data-participant, data-factionid (cible),
  // data-utiliserpatron, data-autoriteillimitee, data-contactid, data-ressource, data-competence,
  // data-seuil, data-difficulte, data-bonusdr, data-avantages, data-desavantages
  'requisition-inquisition': (dataset, etat) => ({
    action: 'resoudreRequisitionInquisition',
    params: {
      participant: profilDeReserve(etat, dataset?.participant),
      factionId: vide(dataset?.factionid) ?? null,
      utiliserPatron: bool(dataset?.utiliserpatron),
      autoriteIllimitee: bool(dataset?.autoriteillimitee),
      contactId: vide(dataset?.contactid),
      competence: vide(dataset?.competence),
      seuil: seuilDe(dataset?.seuil),
      difficulte: vide(dataset?.difficulte),
      bonusDR: entier(dataset?.bonusdr),
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages),
      ressource: vide(dataset?.ressource)
    }
  }),
  // Débriefing avec le Patron (IGG p. 60) : data-participant, data-nbpreuves, data-competence,
  // data-seuil, data-difficulte, data-bonusdr, data-avantages, data-desavantages
  'debriefing': (dataset, etat) => ({
    action: 'resoudreDebriefing',
    params: {
      participant: profilDeReserve(etat, dataset?.participant),
      nbPreuves: entier(dataset?.nbpreuves),
      competence: vide(dataset?.competence),
      seuil: seuilDe(dataset?.seuil),
      difficulte: vide(dataset?.difficulte),
      bonusDR: entier(dataset?.bonusdr),
      avantages: repeter(dataset?.avantages),
      desavantages: repeter(dataset?.desavantages)
    }
  }),
  // Table à dés MRG (p. 89-92, 121, 124) : data-table (clé de TABLES_MRG) ; dispatch I32 :
  // `tirerTableMRG(params.nomTable, params, des)` (la table ne prend pas la campagne en 1er arg)
  'table-mrg': dataset => ({ action: 'tirerTableMRG', params: { nomTable: dataset?.table, modificateur: entier(dataset?.modificateur) } }),
  // Table d10 MJ de l'Inquisition (IGG p. 56-61) : data-table (clé de TABLES_INQUISITION_MJ) ;
  // dispatch I32 : `tirerTableInquisitionMJ(params.nomTable, params, des)`
  'table-inquisition-mj': dataset => ({ action: 'tirerTableInquisitionMJ', params: { nomTable: dataset?.table } }),
  // Table d10 d'Ordo (IPG p. 26-28) : data-table (clé de TABLES_ORDO) ; `tirerTableOrdo(params.nomTable, params, des)`
  'table-ordo': dataset => ({ action: 'tirerTableOrdo', params: { nomTable: dataset?.table } })
});

// ---------------------------------------------------------------------------
// Rendu (chaînes HTML, comme app.js) — helpers internes
// ---------------------------------------------------------------------------

const LIBELLE_TYPE_ACTIVITE = Object.freeze({
  'groupe': 'Efforts de groupe',
  'individuelle': 'Efforts individuels',
  'long-terme': 'Efforts long terme'
});

/** Options des factions jouables (Core p. 17), plus « hors faction » pour les contacts (IGG p. 123). */
function optionsFactions(selection, avecHorsFaction = false) {
  let html = avecHorsFaction ? '<option value="">hors faction (IGG p. 123)</option>' : '';
  for (const f of FACTIONS_IMPERIUM) {
    html += '<option value="' + esc(f.id) + '"' + (f.id === selection ? ' selected' : '') + '>' +
      esc(f.nom) + ' (p. ' + f.page + ')</option>';
  }
  return html;
}

/** Options des profils de la réserve (participants des activités entre missions). */
function optionsProfils(etat, selection) {
  return (etat?.reserve?.profils ?? [])
    .map(p => '<option value="' + esc(p.id) + '"' + (p.id === selection ? ' selected' : '') + '>' + esc(p.nom ?? p.id) + '</option>')
    .join('');
}

/** Options des activités Core / PL / MRG / IPG (I32c), groupées par type, source lue dans les données. */
function optionsActivites(selection) {
  return Object.keys(LIBELLE_TYPE_ACTIVITE)
    .map(type => [type, ACTIVITES_CAMPAGNE.filter(a => a.type === type)])
    .filter(([, liste]) => liste.length)
    .map(([type, liste]) => '<optgroup label="' + esc(LIBELLE_TYPE_ACTIVITE[type]) + '">' +
      liste.map(a => '<option value="' + esc(a.id) + '"' + (a.id === selection ? ' selected' : '') + '>' +
        esc(a.nom) + ' — ' + esc(a.source) + '</option>').join('') + '</optgroup>')
    .join('');
}

/** Options des difficultés (p. 188), libellés français du moteur (regles.js). */
function optionsDifficultes(selection) {
  return Object.values(DIFFICULTES)
    .map(d => '<option value="' + esc(d.id) + '"' + (d.id === selection ? ' selected' : '') + '>' +
      esc(d.libelle) + ' (' + (d.modif >= 0 ? '+' : '') + d.modif + ', p. ' + d.page + ')</option>')
    .join('');
}

/** Options des tables d'événements Core / PL / Inquisition (IPG p. 126-127 ; pages lues dans les données). */
function optionsTablesEvenements(selection) {
  const evtInq = TABLE_EVENEMENTS_ENTRE_MISSIONS.inquisition ?? [];
  const libelles = Object.freeze({
    core: 'Core p. 230-231',
    mechanicus: 'Adeptus Mechanicus, PL p. 133',
    inquisition: 'Inquisition, IPG p. ' + (evtInq[0]?.page ?? 126) + '-' + (evtInq.at(-1)?.page ?? 127)
  });
  return TABLES_EVENEMENTS_CAMPAGNE
    .map(t => '<option value="' + esc(t) + '"' + (t === selection ? ' selected' : '') + '>' +
      esc(libelles[t] ?? t) + '</option>')
    .join('');
}

/** Options des 3 Ordos Majoris (IPG p. 26-28). */
function optionsOrdos(selection) {
  return ORDOS_INQUISITION
    .map(o => '<option value="' + esc(o.id) + '"' + (o.id === selection ? ' selected' : '') + '>' +
      esc(o.nom) + ' (IPG p. ' + o.page + ')</option>')
    .join('');
}

/** Options des 14 Philosophies de l'Inquisition (IPG p. 29-31 ; IGG p. 15-29) : livre lu dans le champ `source` des données (absent = vide, repli page). */
function optionsPhilosophies(selection) {
  return PHILOSOPHIES_INQUISITION_COMPLETES
    .map(p => {
      const livre = p.source ?? (p.page >= 30 ? 'IPG' : 'IGG');
      return '<option value="' + esc(p.id) + '"' + (p.id === selection ? ' selected' : '') + '>' +
        esc(p.nom) + ' (' + esc(p.axe) + ', ' + esc(livre) + ' p. ' + p.page + ')</option>';
    })
    .join('');
}

/** Nom français d'un Ordo (IPG p. 26-28), résolu dans les données du moteur. */
const nomOrdo = id => ORDOS_INQUISITION.find(o => o.id === id)?.nom ?? id;
/** Nom français d'une Philosophie, résolu dans les données du moteur (IPG p. 29-31 ; IGG p. 15-29). */
const nomPhilosophie = id => PHILOSOPHIES_INQUISITION_COMPLETES.find(p => p.id === id)?.nom ?? id;

/**
 * Options « Nouvelle Philosophie » de la crise de foi (IPG p. 35, qui ne limite pas le choix) : parmi
 * les 14 Philosophies (IPG p. 29-31 ; IGG p. 15-29), seules celles de l'axe opposé au Patron (noms
 * français, nom anglais `nomEn` en infobulle). Sans axe déterminé, les 14 plus « aucune ».
 */
function optionsPhilosophiesCrise(patron) {
  const philo = PHILOSOPHIES_INQUISITION_COMPLETES.find(x => x.id === patron?.philosophie);
  const axe = patron?.axe ?? philo?.axe ?? null;
  const liste = (axe === 'puritain' || axe === 'radical')
    ? PHILOSOPHIES_INQUISITION_COMPLETES.filter(x => x.axe !== axe)
    : PHILOSOPHIES_INQUISITION_COMPLETES;
  return (axe ? '' : '<option value="">aucune</option>') +
    liste.map(p => '<option value="' + esc(p.id) + '" title="' + esc(p.nomEn ?? p.nom) + '">' + esc(p.nom) + '</option>').join('');
}

/** Options des 6 Patrons Inquisiteurs pré-tirés (IGG p. 62-73). */
function optionsPatronsInquisition(selection) {
  return PATRONS_INQUISITION_MJ
    .map(p => '<option value="' + esc(p.id) + '"' + (p.id === selection ? ' selected' : '') + '>' +
      esc(p.nom) + ' (' + esc(p.source) + ')</option>')
    .join('');
}

/** Options des 10 Contacts nommés de l'IGG (p. 125-134). */
function optionsContactsNommenclatures(selection) {
  return CONTACTS_INQUISITION_MJ
    .map(c => '<option value="' + esc(c.id) + '"' + (c.id === selection ? ' selected' : '') + '>' +
      esc(c.nom) + ' — ' + esc(c.role) + ', ' + esc(nomFaction(c.factionId)) + ' (' + esc(c.source) + ')</option>')
    .join('');
}

/** Options des tables à dés MRG (p. 89-92, 121, 124) : clé, libellé français, dé et page. */
const LIBELLES_TABLES_MRG = Object.freeze({
  'types-voidship': 'Types de vaisseau',
  'rencontres-passagers': 'Rencontres (passagers)',
  'rencontres-vaisseaux': 'Rencontres (vaisseaux)',
  'rencontres-warp': 'Rencontres (Warp)',
  'complications-vehicule': 'Complications de véhicule',
  'boons-liabilities-decantus': 'Boons et Handicaps de Decantus'
});

function optionsTablesMRG(selection) {
  return Object.keys(TABLES_MRG)
    .map(t => '<option value="' + esc(t) + '"' + (t === selection ? ' selected' : '') + '>' +
      esc(LIBELLES_TABLES_MRG[t] ?? t) + ' (MRG p. ' + TABLES_MRG[t].page + ', ' + TABLES_MRG[t].de + ')</option>')
    .join('');
}

/** Options des 8 tables d10 MJ de l'Inquisition (IGG p. 56-61). */
const LIBELLES_TABLES_IGG = Object.freeze({
  rosetteConstruction: 'Rosette : construction',
  rosetteHereticus: 'Rosette : Ordo Hereticus',
  rosetteMalleus: 'Rosette : Ordo Malleus',
  rosetteXenos: 'Rosette : Ordo Xenos',
  rosetteUniverselle: 'Rosette : universelle',
  convolutedCommunicae: 'Communicae alambiqués',
  safehouses: 'Planques',
  strangeMeetingPlaces: 'Lieux de réunion étranges'
});

function optionsTablesInquisitionMJ(selection) {
  return Object.keys(TABLES_INQUISITION_MJ)
    .map(t => '<option value="' + esc(t) + '"' + (t === selection ? ' selected' : '') + '>' +
      esc(LIBELLES_TABLES_IGG[t] ?? t) + ' (IGG p. ' + TABLES_INQUISITION_MJ[t].page + ', ' + TABLES_INQUISITION_MJ[t].de + ')</option>')
    .join('');
}

/** Options des 9 types de Mercenaire (MRG p. 97, profil p. 99-103 ; tarif non affiché). */
function optionsTypesHireling(selection) {
  return TARIFS_HIRELINGS
    .map(t => '<option value="' + esc(t.id) + '"' + (t.id === selection ? ' selected' : '') + '>' +
      esc(t.nom) + ' (profil p. ' + t.profilPage + ')</option>')
    .join('');
}

/** Options des contacts enregistrés (réquisition via un contact, IPG p. 98-99). */
function optionsContacts(campagne, selection) {
  return (campagne?.contacts ?? [])
    .map(c => '<option value="' + esc(c.id ?? '') + '"' + (c.id === selection ? ' selected' : '') + '>' +
      esc(c.nom ?? c.id) + '</option>')
    .join('');
}

/** Nom d'un Boon/Liability du Patron résolu dans les tables du moteur (Core p. 29-41). */
const nomBoon = id => BOONS_PATRON.find(b => b.id === id)?.nom ?? id;
const nomLiability = id => LIABILITIES_PATRON.find(l => l.id === id)?.nom ?? id;

/**
 * Champ libre du Patron (devoir/motivation/comportement) : nom français affiché, valeur
 * anglaise du livre en infobulle seulement ; saisie libre rendue telle quelle (Core p. 18-28).
 */
function champPatronHtml(champ, valeur) {
  const brut = String(valeur ?? '');
  if (!brut) return '—';
  const trad = nomChampPatron(champ, brut);
  if (!trad || trad.nom === brut) return esc(brut);
  return '<span title="' + esc(brut + ' (' + trad.source + ')') + '">' + esc(trad.nom) + '</span>';
}

/** Options d'un sélecteur multiple d'Avantages/Handicaps du Patron (listes du moteur, Core p. 29-41). */
function optionsBoonsLiabilities(liste, selection) {
  const coches = new Set(selection ?? []);
  return liste
    .map(b => '<option value="' + esc(b.id) + '"' + (coches.has(b.id) ? ' selected' : '') + '>' +
      esc(b.nom) + ' (' + esc(b.source ?? '') + ')</option>')
    .join('');
}

/** Libellés français des types d’entrées du journal de campagne. */
export const LIBELLE_JOURNAL_CAMPAGNE = Object.freeze({
  patron: 'Patron défini', 'patron-modifie': 'Patron modifié', 'influence-patron': 'Influence du Patron', 'influence-personnelle': 'Influence personnelle',
  contact: 'Contact ajouté', 'contact-influence': 'Influence d’un contact', 'contact-inactif': 'Contact inactif',
  erosion: 'Érosion des contacts', evenement: 'Événement entre missions', activite: 'Activité entre missions',
  'consolider-influence': 'Consolidation d’Influence', hireling: 'Mercenaire ajouté', 'loyaute-hireling': 'Loyauté d’un mercenaire',
  'jauger-subtilite': 'Jauge de Subtilité', requisition: 'Réquisition inquisitionienne',
  'requisition-risque-subtilite': 'Risque de Subtilité (réquisition)', debriefing: 'Débriefing', 'crise-de-foi': 'Crise de foi', subtilite: 'Subtilité',
  'patron-gain': 'Résultat de table donné au Patron', 'suivi-corrige': 'Suivi corrigé',
  'nouvelle-seance': 'Nouvelle séance (Core p. 220)', 'repos-nuit': 'Bonne nuit de repos (Core p. 219)', 'repos-journee': 'Journée entière de repos (Core p. 219)',
  'fin-de-mission': 'Fin de mission', 'effet-activite': 'Effet d’une activité'
});

const LIBELLE_CLE_JOURNAL = Object.freeze({
  nom: 'nom', faction: 'faction', factionId: 'faction', factionRedirigee: 'faction redirigée', factionGain: 'faction gagnée',
  persoId: 'personnage', participant: 'participant', delta: 'variation',
  avant: 'avant', apres: 'après', motif: 'motif', jet: 'jet', table: 'table', activiteId: 'activité', competence: 'compétence',
  seuil: 'seuil', ressource: 'ressource', nbPreuves: 'preuves', bonusDR: 'DR', contactId: 'contact', hirelingId: 'mercenaire', hireling: 'mercenaire',
  actif: 'actif', note: 'note', contacts: 'contacts', negatifs: 'contacts négatifs', demon: 'démon', progression: 'progression',
  erosion: 'érosion', verrou: 'verrouillée', bloque: 'bloquée', tranches: 'tranches',
  factionAvant: 'Influence avant', factionApres: 'Influence après',
  axeAvant: 'axe avant', axeApres: 'axe après', nouveauBoon: 'Avantage ajouté', nouvelleLiability: 'Handicap ajouté',
  blessures: 'Blessures', corruption: 'Corruption', etat: 'état', etatsRetires: 'conditions retirées', apportEtendu: 'apport au test étendu (Core p. 190)',
  destin: 'Destin', effets: 'effets terminés', blessuresMax: 'Blessures max', alerte: 'alerte', prerequisManquant: 'prérequis non rempli (au MJ de trancher)', palierAudit: 'palier de l’audit'
});

/** Motifs internes du moteur (kebab-case) -> libellé français ; le texte libre saisi au formulaire est rendu tel quel. */
const LIBELLE_MOTIF_JOURNAL = Object.freeze({
  'crise-de-foi': 'crise de foi (IPG p. 35)',
  'gain-patron': 'Avantage ou Handicap tiré, donné au Patron (Core p. 29-41)',
  'contact-inactif': 'contact inactif (IGG p. 123)',
  'maladresse-consolider-influence': 'maladresse lors de la consolidation d’Influence (Core p. 232)',
  'checklist-subtilite': 'checklist de Subtilité (IPG p. 117)',
  'fin-de-mission': 'fin de mission (Core p. 234, MRG p. 114)',
  'plafond-phare-de-jugement': 'plafond du Phare de jugement (IPG p. 33)'
});

/**
 * Ligne de journal de campagne en français : identifiants résolus en noms français depuis les
 * données du moteur (faction, activité, Patron pré-tiré, Boon/Liability) et l'état passé en option
 * (profils de la réserve, contacts, mercenaires), booléens en « oui/non », et résultat d'une
 * Activité détaillé (réussite/échec, jet, DR, palier) au lieu de « voir détail ».
 * `opts.campagne` : état de campagne (contacts, mercenaires) ; `opts.profils` : profils de la réserve.
 */
export function texteEntreeJournalCampagne(l, { campagne = null, profils = [] } = {}) {
  const nomFactionJ = id => FACTIONS_IMPERIUM.find(f => f.id === id)?.nom ?? id;
  const nomActiviteJ = id => ACTIVITES_ENTRE_MISSIONS.find(a => a.id === id)?.nom ?? id;
  const nomProfilJ = id => profils.find(p => p.id === id)?.nom ?? id;
  const nomPatronPredefiniJ = id => [...PATRONS_PREDEFINIS, ...PATRONS_INQUISITION_MJ].find(p => p.id === id)?.nom ?? id;
  const nomContactJ = id => (campagne?.contacts ?? []).find(c => c.id === id)?.nom ?? id;
  const nomHirelingJ = id => (campagne?.hirelings ?? []).find(h => h.id === id)?.nom ?? id;
  const nomPhilosophieJ = id => PHILOSOPHIES_INQUISITION_COMPLETES.find(p => p.id === id)?.nom ?? id;
  const motifJ = v => {
    const m = String(v).match(/^patron-(?:predefini|iggj):(.+)$/);
    return m ? 'Patron pré-tiré : ' + nomPatronPredefiniJ(m[1]) : (LIBELLE_MOTIF_JOURNAL[String(v)] ?? nomActiviteJ(String(v)));
  };
  const morceaux = [];
  // RV8 : une entrée d'Influence se lit en une phrase française (« Influence auprès de <faction> : +1 (motif) »).
  if ((l?.type === 'influence-patron' || l?.type === 'influence-personnelle') && l.factionId) {
    const qui = l.type === 'influence-patron' ? '' : ` de ${nomProfilJ(l.persoId ?? l.participant)}`;
    const d = Number.isFinite(Number(l.applique)) ? Number(l.applique) : (Number(l.delta) || 0);
    const signe = `${d >= 0 ? '+' : ''}${Math.trunc(d)}`;
    return `Influence${qui} auprès de ${nomFactionJ(l.factionId)} : ${signe}` +
      (l.motif ? ` (${motifJ(l.motif)})` : '') +
      (l.factionRedirigee ? `, redirigée vers ${nomFactionJ(l.factionRedirigee)}` : '');
  }
  if ((l?.type === 'contact-influence' || l?.type === 'contact-inactif') && l.contactId) {
    const d = Number.isFinite(Number(l.applique)) ? Number(l.applique) : (Number(l.delta) || 0);
    const signe = `${d >= 0 ? '+' : ''}${Math.trunc(d)}`;
    return `${nomContactJ(l.contactId)} : ${signe}` + (l.motif ? ` (${motifJ(l.motif)})` : '') + (l.bloque ? ' (bloquée)' : '');
  }
  // RV8 : crise de foi, la Philosophie changée est notée « Philosophie : <avant> → <après> ».
  if (l?.type === 'crise-de-foi' && (l.philosophieAvant || l.philosophieApres)) {
    const avant = l.philosophieAvant ? nomPhilosophieJ(l.philosophieAvant) : 'aucune';
    const apres = l.philosophieApres ? nomPhilosophieJ(l.philosophieApres) : 'aucune';
    morceaux.push(`Philosophie : ${avant} → ${apres}`);
  }
  for (const [k, v] of Object.entries(l ?? {})) {
    if (k === 'type' || v === undefined || v === '') continue;
    if (k === 'philosophieAvant' || k === 'philosophieApres') continue; // porté par « Philosophie : <avant> → <après> »
    if (k === 'resultat' && v === null) { morceaux.push('résultat : sans test'); continue; }
    if (v === null) continue;
    const lib = LIBELLE_CLE_JOURNAL[k] ?? k;
    if (k === 'resultat' && typeof v === 'object') {
      const r = v.reussi === true ? 'réussite' : v.reussi === false ? 'échec' : 'voir détail';
      const jet = Number.isFinite(v.jet) ? `jet ${v.jet}` : null;
      const dr = Number.isFinite(v.dr) ? `DR ${v.dr >= 0 ? '+' : ''}${Math.trunc(v.dr)}` : null;
      const palier = v.palier?.libelle ?? null;
      morceaux.push(`résultat : ${[r, jet, dr, palier].filter(Boolean).join(', ')}`);
    }
    else if (k === 'faction' || k === 'factionId' || k === 'factionRedirigee' || k === 'factionGain') morceaux.push(`${lib} : ${nomFactionJ(v)}`);
    else if (k === 'activiteId') morceaux.push(`${lib} : ${nomActiviteJ(v)}`);
    else if (k === 'participant' || k === 'persoId') morceaux.push(`${lib} : ${nomProfilJ(v)}`);
    else if (k === 'contactId') morceaux.push(`${lib} : ${nomContactJ(v)}`);
    else if (k === 'hirelingId') morceaux.push(`${lib} : ${nomHirelingJ(v)}`);
    else if (k === 'contacts' && Array.isArray(v)) morceaux.push(`${lib} : ${v.map(nomContactJ).join(', ')}`);
    else if (k === 'nouveauBoon') morceaux.push(`${lib} : ${nomBoon(v)}`);
    else if (k === 'nouvelleLiability') morceaux.push(`${lib} : ${nomLiability(v)}`);
    else if (k === 'motif' && typeof v === 'string') morceaux.push(`${lib} : ${motifJ(v)}`);
    else if (k === 'id' && l.nom) continue; // événement entre missions : le nom français suffit
    else if (k === 'table') morceaux.push(`${lib} : ${LIBELLE_TABLE_EVENEMENTS[v] ?? v}`);
    else if (typeof v === 'boolean') morceaux.push(`${lib} : ${v ? 'oui' : 'non'}`);
    else if ((k === 'contact' || k === 'hireling') && typeof v === 'object') morceaux.push(`${lib} : ${v.nom ?? v.id ?? ''}`);
    else if (k === 'influencePatron') continue;
    else if (k === 'apportEtendu') morceaux.push(`${lib} : ${v >= 0 ? '+' : ''}${v}`);
    else if (typeof v === 'object') morceaux.push(`${lib} : ${JSON.stringify(v)}`);
    else morceaux.push(`${lib} ${v}`);
  }
  return morceaux.join(' · ');
}

/** Fiche du Patron (Core p. 17-44) : noms français résolus dans les données du moteur, anglais en infobulle. */
export function rendrePatron(campagne) {
  const p = campagne?.patron;
  let html = '<fieldset class="fiche-patron"><legend>Patron (Core p. 17-44)</legend>';
  if (!p) {
    html += '<p class="avis">Aucun Patron défini pour l’instant (Core p. 17).</p>';
  } else {
    html += '<p class="patron-nom"><strong>' + esc(p.nom) + '</strong>' +
      (p.source ? ' <small>(' + esc(p.source) + ')</small>' : '') + '</p><ul>' +
      '<li>Faction : ' + esc(nomFaction(p.faction)) + '</li>' +
      '<li>Devoir : ' + champPatronHtml('devoir', p.devoir) + '</li>' +
      '<li>Motivation : ' + champPatronHtml('motivation', p.motivation) + ' (Core p. 27)</li>' +
      '<li>Comportement : ' + champPatronHtml('comportement', p.comportement) + ' (Core p. 28)</li>' +
      '<li>Solde : ' + esc(p.solde || 'standard') + ' (Core p. 28)</li>' +
      (p.ordo ? '<li class="ordo-nom">Ordo : <strong>' + esc(nomOrdo(p.ordo)) + '</strong> (IPG p. 26-28)</li>' : '') +
      (p.philosophie ? '<li class="philosophie-nom">Philosophie : <strong>' + esc(nomPhilosophie(p.philosophie)) + '</strong> (IPG p. 29-31)</li>' : '') +
      (p.axe ? '<li>Axe : ' + esc(p.axe) + ' (IPG p. 29)</li>' : '') +
      '<li><span title="Boons">Avantages du Patron</span> : ' + ((p.boons ?? []).map(nomBoon).map(esc).join(', ') || '—') + ' (Core p. 29-36)</li>' +
      '<li>Handicaps : ' + ((p.liabilities ?? []).map(nomLiability).map(esc).join(', ') || '—') + ' (Core p. 37-41)</li>' +
      (p.notes ? '<li>Notes : ' + esc(p.notes) + '</li>' : '') +
      '</ul>';
  }
  // Patron pré-tiré (MRG p. 123-124 : Decantus) et Patrons Inquisiteurs pré-tirés (IGG p. 62-73),
  // plus formulaire de définition (câblés par I32, sans dé)
  html += '<label>Patron pré-tiré <select id="camp-patron-predef">' +
    PATRONS_PREDEFINIS.map(x => '<option value="' + esc(x.id) + '">' + esc(x.nom) + ' (' + esc(x.source) + ')</option>').join('') +
    '</select></label>' +
    '<button type="button" data-action="patron-predefini" data-patron-id="' + esc(PATRONS_PREDEFINIS[0]?.id ?? '') + '">Appliquer le Patron pré-tiré</button>' +
    '<label>Patron Inquisiteur pré-tiré (IGG p. 62-73) <select id="camp-patron-iggj">' +
    optionsPatronsInquisition(PATRONS_INQUISITION_MJ[0]?.id) +
    '</select></label>' +
    '<button type="button" data-action="patron-inquisition-mj" data-patron-id="' + esc(PATRONS_INQUISITION_MJ[0]?.id ?? '') + '">Appliquer le Patron Inquisiteur</button>' +
    '<fieldset class="patron-form"><legend>Définir le Patron (Core p. 27-28 ; IPG p. 25-31)</legend>' +
    '<label>Nom <input type="text" id="camp-patron-nom" value="' + esc(p?.nom ?? '') + '"></label>' +
    '<label>Faction <select id="camp-patron-faction">' + optionsFactions(p?.faction) + '</select></label>' +
    '<label>Ordo <select id="camp-patron-ordo"><option value="">hors Ordo</option>' + optionsOrdos(p?.ordo) + '</select> (IPG p. 26-28)</label>' +
    '<label>Philosophie <select id="camp-patron-philosophie"><option value="">aucune</option>' + optionsPhilosophies(p?.philosophie) + '</select> (IPG p. 29-31 ; IGG p. 15-29)</label>' +
    '<label>Devoir <input type="text" id="camp-patron-devoir" value="' + esc(p?.devoir ?? '') + '"> (Core p. 18-26)</label>' +
    '<label>Motivation <input type="text" id="camp-patron-motivation" value="' + esc(p?.motivation ?? '') + '"> (Core p. 27)</label>' +
    '<label>Comportement <input type="text" id="camp-patron-comportement" value="' + esc(p?.comportement ?? '') + '"> (Core p. 28)</label>' +
    '<label>Solde <input type="text" id="camp-patron-solde" value="' + esc(p?.solde ?? 'standard') + '"> (Core p. 28)</label>' +
    '<label>Avantages (Boons) <select id="camp-patron-boons" multiple size="6">' + optionsBoonsLiabilities(BOONS_PATRON, p?.boons) + '</select> (Core p. 29-36)</label>' +
    '<label>Handicaps (Liabilities) <select id="camp-patron-liabilities" multiple size="6">' + optionsBoonsLiabilities(LIABILITIES_PATRON, p?.liabilities) + '</select> (Core p. 37-41)</label>' +
    '<label>Notes <input type="text" id="camp-patron-notes" value="' + esc(p?.notes ?? '') + '"></label>' +
    (p
      ? '<button type="button" data-action="definir-patron">Enregistrer les modifications</button>' +
        '<small> L’Influence actuelle et la source sont conservées. Ajustez l’Influence séparément si nécessaire.</small>' +
        '<button type="button" data-action="remplacer-patron">Remplacer le Patron et recalculer l’Influence</button>'
      : '<button type="button" data-action="definir-patron">Définir le Patron</button>') +
    '</fieldset>' +
    // Crise de foi (IPG p. 35, non reprenable) : bascule puritain/radical, -1 Inquisition, +1 faction au choix,
    // le MJ choisit la nouvelle Philosophie (axe opposé), l'Avantage et le Handicap de remplacement (« of your choice », IPG p. 35).
    '<fieldset class="crise-de-foi"><legend>Crise de foi (IPG p. 35, sans dé)</legend>' +
    '<label>Nouvelle Philosophie <select id="camp-crise-philosophie">' + optionsPhilosophiesCrise(p) + '</select> (IPG p. 35 : une Philosophie de l’axe opposé, parmi les 14 de l’IPG p. 29-31 et de l’IGG p. 15-29)</label>' +
    '<label>Faction gagnant +1 Influence du Patron <select id="camp-crise-faction">' + optionsFactions('') + '</select></label>' +
    '<label>Avantage de remplacement (au choix du MJ) <select id="camp-crise-boon">' + optionsBoonsLiabilities(BOONS_PATRON, []) + '</select> (Core p. 29-36)</label>' +
    '<label>Handicap de remplacement (au choix du MJ) <select id="camp-crise-liability">' + optionsBoonsLiabilities(LIABILITIES_PATRON.filter(l => l.id !== 'crisis-of-faith'), []) + '</select> (Core p. 37-41 ; « Crise de foi » non reprenable)</label>' +
    '<button type="button" data-action="crise-de-foi">Déclencher la crise de foi</button></fieldset>' +
    '</fieldset>';
  return html;
}

/** Influence (Core p. 192-195) : table par faction, Influence du Patron (secrète MJ) et personnelle. */
export function rendreInfluence(etat, campagne) {
  const persoIds = [...new Set([
    ...Object.keys(campagne?.influencePersonnelle ?? {}),
    ...(etat?.reserve?.profils ?? []).map(p => p.id)
  ])];
  const patron = campagne?.influencePatron ?? {};
  let html = '<fieldset class="influence"><legend>Influence (Core p. 192-195, bornée -5..+5 p. 192)</legend>' +
    '<label>Motif <input type="text" id="camp-inf-motif" value=""></label>' +
    '<table class="table-influence"><thead><tr><th>Faction</th><th>Patron (secrète MJ)</th>' +
    persoIds.map(id => '<th>' + esc((etat?.reserve?.profils ?? []).find(p => p.id === id)?.nom ?? id) + '</th>').join('') +
    '</tr></thead><tbody>';
  for (const f of FACTIONS_IMPERIUM) {
    html += '<tr><td>' + esc(f.nom) + '</td>' +
      '<td class="inf-patron" data-faction="' + esc(f.id) + '">' + (patron[f.id] ?? 0) +
      ' <button type="button" data-action="ajuster-influence-patron" data-faction="' + esc(f.id) + '" data-delta="1">+1</button>' +
      ' <button type="button" data-action="ajuster-influence-patron" data-faction="' + esc(f.id) + '" data-delta="-1">-1</button></td>';
    for (const persoId of persoIds) {
      const v = campagne?.influencePersonnelle?.[persoId]?.[f.id] ?? 0;
      html += '<td class="inf-perso" data-perso="' + esc(persoId) + '" data-faction="' + esc(f.id) + '">' + v +
        ' <button type="button" data-action="ajuster-influence-personnelle" data-perso="' + esc(persoId) + '" data-faction="' + esc(f.id) + '" data-delta="1">+1</button>' +
        ' <button type="button" data-action="ajuster-influence-personnelle" data-perso="' + esc(persoId) + '" data-faction="' + esc(f.id) + '" data-delta="-1">-1</button></td>';
    }
    html += '</tr>';
  }
  return html + '</tbody></table></fieldset>';
}

/** Contacts (Core p. 193 ; IGG p. 123-124) et Consolidation (Core p. 194, 232 : « 3 contacts à +1 »). */
export function rendreContacts(etat, campagne) {
  const contacts = campagne?.contacts ?? [];
  let html = '<fieldset class="contacts"><legend>Contacts (Core p. 193-194)</legend>';
  if (contacts.length) {
    html += '<ul class="liste-contacts">';
    for (const c of contacts) {
      html += '<li><strong>' + esc(c.nom) + '</strong> — ' + esc(nomFaction(c.factionId)) +
        ', personnage ' + esc(nomProfil(etat, c.persoId)) + ', Influence ' + (c.influence ?? 0) +
        (c.role ? ', rôle : ' + esc(c.role) : '') +
        (c.secret ? ', secret (IGG p. 124)' : '') +
        (c.verrouilleChantage ? ', verrouillé par le chantage (IGG p. 124)' : '') +
        (c.source ? ' <small>(' + esc(c.source) + ')</small>' : '') +
        ' <button type="button" data-action="modifier-influence-contact" data-contact-id="' + esc(c.id ?? '') + '" data-delta="1">+1</button>' +
        ' <button type="button" data-action="modifier-influence-contact" data-contact-id="' + esc(c.id ?? '') + '" data-delta="-1">-1</button></li>';
    }
    html += '</ul>';
  } else {
    html += '<p class="avis">Aucun contact pour l’instant (Core p. 193).</p>';
  }
  html += '<fieldset class="contact-form"><legend>Ajouter un contact (Core p. 193)</legend>' +
    '<label>Nom <input type="text" id="camp-contact-nom" value=""></label>' +
    '<label>Faction <select id="camp-contact-faction">' + optionsFactions('', true) + '</select></label>' +
    '<label>Personnage <select id="camp-contact-perso">' + optionsProfils(etat) + '</select></label>' +
    '<label>Influence <input type="number" id="camp-contact-influence" value="1"> (défaut +1, Core p. 193)</label>' +
    '<label>Rôle <input type="text" id="camp-contact-role" value=""></label>' +
    '<button type="button" data-action="ajouter-contact">Ajouter le contact</button></fieldset>' +
    // 10 Contacts nommés de l'IGG (p. 125-134), appliqués avec le personnage et l'Influence
    // saisis ci-dessus (bouton câblé par I32, sans dé)
    '<fieldset class="contact-predef"><legend>Contact nommé (IGG p. 125-134)</legend>' +
    '<label>Contact <select id="camp-contact-predef">' + optionsContactsNommenclatures(CONTACTS_INQUISITION_MJ[0]?.id) + '</select></label>' +
    '<button type="button" data-action="contact-predefini" data-contact-id="' + esc(CONTACTS_INQUISITION_MJ[0]?.id ?? '') + '">Ajouter le contact nommé</button></fieldset>';
  // Consolidation : 3 contacts à +1 ou plus dans la même faction (Core p. 194, 232), sans dé
  html += '<fieldset class="consolidation"><legend>Consolider l’Influence (Core p. 194, 232)</legend>' +
    '<p class="avis">Exige exactement 3 contacts à +1 ou plus du personnage dans la faction : réussite -> +1 Influence avec la faction (max +3) et -1 sur chacun des 3 contacts (Core p. 194, 232).</p>' +
    '<label>Personnage <select id="camp-consol-perso">' + optionsProfils(etat) + '</select></label>' +
    '<label>Faction <select id="camp-consol-faction">' + optionsFactions('') + '</select></label>' +
    '<button type="button" data-action="consolider-influence">Appliquer une consolidation réussie</button></fieldset>' +
    // Érosion des Contacts (Core p. 194) : par tranche de 3 contacts négatifs, -1 Influence et +1 sur les contacts
    '<fieldset class="erosion"><legend>Vérifier l’érosion des Contacts (Core p. 194, sans dé)</legend>' +
    '<label>Personnage <select id="camp-erosion-perso">' + optionsProfils(etat) + '</select></label>' +
    '<label>Faction <select id="camp-erosion-faction">' + optionsFactions('') + '</select></label>' +
    '<button type="button" data-action="verifier-erosion">Vérifier l’érosion (sans dé)</button></fieldset>' +
    '</fieldset>';
  return html;
}

/** Événements entre missions (d100, Core p. 230-231 ; PL p. 133) avec zone de dés sondée. */
export function rendreEvenements(campagne, ui) {
  const table = ui.tableEvenement ?? 'core';
  const evenements = campagne?.evenements ?? [];
  let html = '<fieldset class="evenements"><legend>Événements entre missions (d100, Core p. 230-231 ; PL p. 133)</legend>' +
    '<label>Table <select id="camp-evt-table">' + optionsTablesEvenements(table) + '</select></label>' +
    '<span class="saisie-des" id="des-evenement-entre-missions" data-zone-des="evenement-entre-missions" data-table="' + esc(table) + '"></span>' +
    '<button type="button" id="tirer-evenement" class="principal">Tirer l’événement (d100)</button>';
  if (evenements.length) {
    html += '<ul class="liste-evenements">';
    for (const e of evenements) {
      const entree = (TABLE_EVENEMENTS_ENTRE_MISSIONS[e.table] ?? []).find(x => x.id === e.id);
      html += '<li>' + esc(e.nom) + ' (table ' + esc(LIBELLE_TABLE_EVENEMENTS[e.table] ?? e.table) + ', jet ' + e.jet + ')' +
        (entree ? ' <small>(p. ' + entree.page + ')</small>' : '') + '</li>';
    }
    html += '</ul>';
  } else {
    html += '<p class="avis">Aucun événement tiré pour l’instant.</p>';
  }
  return html + '</fieldset>';
}

/** Options des Contacts du personnage choisi pour une activité (liste multiple, nom seul — aucun identifiant affiché ni saisi, Core p. 193, 232). */
function optionsContactsPerso(campagne, persoId) {
  return (campagne?.contacts ?? []).filter(c => c.persoId === persoId)
    .map(c => '<option value="' + esc(c.id ?? '') + '">' + esc(c.nom ?? c.id) + '</option>')
    .join('');
}

/**
 * Activités (efforts) entre missions Core / PL (Core p. 229-234 ; PL p. 134-145) avec zone de
 * dés sondée par `sondeCampagne` via la zone `data-zone-des="activite"`.
 */
export function rendreActivites(etat, campagne, ui) {
  const premiere = ACTIVITES_CAMPAGNE[0]?.id ?? '';
  const activiteId = ui.activite ?? premiere;
  const profilId = ui.participantActivite ?? etat?.reserve?.profils?.[0]?.id ?? '';
  return '<fieldset class="activites"><legend>Activités entre missions (Core p. 229-234 ; PL p. 134-145)</legend>' +
    '<label>Activité <select id="camp-act-activite">' + optionsActivites(activiteId) + '</select></label>' +
    '<label>Participant <select id="camp-act-participant">' + optionsProfils(etat, profilId) + '</select></label>' +
    '<label>Compétence <input type="text" id="camp-act-competence" value=""> <small>(vide = compétence de l’activité)</small></label>' +
    '<label>Seuil <input type="number" id="camp-act-seuil" value=""> <small>(vide = seuil du participant)</small></label>' +
    '<label>Difficulté <select id="camp-act-difficulte"><option value="">difficulté de l’activité</option>' + optionsDifficultes('') + '</select></label>' +
    '<label>Bonus de DR <input type="number" id="camp-act-bonusdr" value="0"></label>' +
    '<label>Avantages <input type="number" id="camp-act-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" id="camp-act-desavantages" value="0"></label>' +
    '<label>Faction <select id="camp-act-faction"><option value="">aucune (ex. consolider l’Influence, Core p. 232)</option>' + optionsFactions('') + '</select></label>' +
    '<label>Contacts choisis <select id="camp-act-contactids" multiple size="3">' + optionsContactsPerso(campagne, profilId) + '</select> <small>(les contacts du personnage, Core p. 193, 232)</small></label>' +
    '<label><input type="checkbox" id="camp-act-concerne" value="1"> infiltré dans le culte (IPG p. 135) ou lame démoniaque achevée (IPG p. 134) <small>(ces deux activités seulement)</small></label>' +
    '<span class="saisie-des" id="des-activite" data-zone-des="activite" data-activiteid="' + esc(activiteId) +
    '" data-participant="' + esc(profilId) + '" data-competence="" data-seuil="" data-difficulte="" data-bonusdr="0"' +
    ' data-avantages="0" data-desavantages="0" data-factionid="" data-contactids="" data-concerne=""></span>' +
    '<button type="button" id="lancer-activite" class="principal">Lancer l’activité</button></fieldset>';
}

/**
 * Subtilité (IPG p. 116-124) : option de campagne `campagne.subtilite` (éteinte par défaut,
 * JAMAIS une option de rencontre). Activation/désactivation et checklist sans dé (boutons
 * `data-action` câblés par I32) ; jauge par test secret sondée via la zone
 * `data-zone-des="jauger-subtilite"`.
 */
export function rendreSubtilite(etat, campagne, ui) {
  const s = campagne?.subtilite;
  const actif = s?.actif === true;
  const niveau = actif ? consulterNiveauSubtilite(s.note ?? 10) : null;
  let html = '<fieldset class="subtilite"><legend>Subtilité (IPG p. 116-124, option de campagne)</legend>';
  if (actif) {
    html += '<p class="subtilite-etat">Active — note ' + esc(s.note) + ' : <strong>' + esc(niveau.nom) + '</strong> (IPG p. ' + niveau.page + ')</p>';
  } else {
    html += '<p class="avis">Subtilité inactive (option désactivée par défaut, IPG p. 116) ; aucun effet tant que <code>campagne.subtilite.actif</code> n’est pas vrai.</p>';
  }
  html += '<label>Note à l’activation <input type="number" id="camp-sub-note" value="' + esc(s?.note ?? '') + '"> <small>(vide = dernière note connue, ou 10 au départ)</small></label>' +
    '<button type="button" data-action="activer-subtilite" data-actif="1" data-note="">Activer la Subtilité</button>' +
    '<button type="button" data-action="activer-subtilite" data-actif="0">Désactiver la Subtilité</button>' +
    '<fieldset class="checklist-subtilite"><legend>Checklist de fin de rencontre (IPG p. 117, 123-124)</legend>' +
    CHECKLIST_SUBTILITE.questions.map(q =>
      '<label><input type="checkbox" id="camp-sub-' + esc(q.id) + '" value="1"> ' + esc(q.resume ?? q.id) + ' (IPG p. ' + q.page + ')</label>').join('') +
    '<button type="button" data-action="appliquer-checklist-subtilite" data-temoins="0" data-preuves="0" data-positif="0">Appliquer la checklist (sans dé)</button></fieldset>' +
    '<fieldset class="jauger-subtilite"><legend>Juger la Subtilité (test secret, IPG p. 118)</legend>' +
    '<label>Participant <select id="camp-sub-participant">' + optionsProfils(etat, ui.participantSubtilite ?? etat?.reserve?.profils?.[0]?.id ?? '') + '</select></label>' +
    '<label>Compétence <input type="text" id="camp-sub-competence" value=""> <small>(vide = compétence de la jauge)</small></label>' +
    '<label>Seuil <input type="number" id="camp-sub-seuil" value=""> <small>(vide = seuil du participant)</small></label>' +
    '<label>Difficulté <select id="camp-sub-difficulte"><option value="">difficulté de la jauge</option>' + optionsDifficultes('') + '</select></label>' +
    '<label>Bonus de DR <input type="number" id="camp-sub-bonusdr" value="0"></label>' +
    '<label>Avantages <input type="number" id="camp-sub-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" id="camp-sub-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-jauger-subtilite" data-zone-des="jauger-subtilite" data-participant="' + esc(etat?.reserve?.profils?.[0]?.id ?? '') + '"' +
    ' data-competence="" data-seuil="" data-difficulte="" data-bonusdr="0" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="jauger-subtilite" class="principal">Juger la Subtilité</button></fieldset>' +
    '</fieldset>';
  return html;
}

/**
 * Mercenaires (Hirelings) et Loyauté (MRG p. 97-98) : liste avec comportement de la Loyauté
 * résolu dans le moteur, ajustements +/-1 sans dé (boutons `data-action`), formulaire d'ajout.
 */
export function rendreHirelings(etat, campagne) {
  const hirelings = campagne?.hirelings ?? [];
  let html = '<fieldset class="hirelings"><legend>Mercenaires (MRG p. 97-98)</legend>';
  if (hirelings.length) {
    html += '<ul class="liste-hirelings">';
    for (const h of hirelings) {
      const type = consulterTypeHireling(h.type);
      const loy = consulterLoyauteHireling(h.loyaute ?? 0);
      html += '<li><strong>' + esc(h.nom) + '</strong> — ' + esc(type?.nom ?? h.type) +
        (h.factionId ? ', ' + esc(nomFaction(h.factionId)) : '') +
        (h.persoId ? ', personnage ' + esc(nomProfil(etat, h.persoId)) : '') +
        ', Loyauté ' + (h.loyaute ?? 0) + ' (' + esc(loy?.comportement ?? '') + ', MRG p. 98)' +
        (h.role ? ', rôle : ' + esc(h.role) : '') +
        (h.source ? ' <small>(' + esc(h.source) + ')</small>' : '') +
        ' <button type="button" data-action="ajuster-loyaute-hireling" data-hireling-id="' + esc(h.id) + '" data-delta="1">+1</button>' +
        ' <button type="button" data-action="ajuster-loyaute-hireling" data-hireling-id="' + esc(h.id) + '" data-delta="-1">-1</button></li>';
    }
    html += '</ul>';
  } else {
    html += '<p class="avis">Aucun mercenaire pour l’instant (MRG p. 97).</p>';
  }
  html += '<fieldset class="hireling-form"><legend>Ajouter un mercenaire (MRG p. 97-98)</legend>' +
    '<label>Nom <input type="text" id="camp-hire-nom" value=""></label>' +
    '<label>Type <select id="camp-hire-type">' + optionsTypesHireling(TARIFS_HIRELINGS[0]?.id) + '</select></label>' +
    '<label>Faction liée <select id="camp-hire-faction"><option value="">aucune</option>' + optionsFactions('') + '</select></label>' +
    '<label>Personnage <select id="camp-hire-perso">' + optionsProfils(etat) + '</select></label>' +
    '<label>Loyauté <input type="number" id="camp-hire-loyaute" value=""> <small>(vide = déduite de l’Influence, MRG p. 98)</small></label>' +
    '<label>Rôle <input type="text" id="camp-hire-role" value=""></label>' +
    '<label>Motif <input type="text" id="camp-loy-motif" value=""></label>' +
    '<button type="button" data-action="ajouter-hireling">Ajouter le mercenaire</button></fieldset>' +
    '</fieldset>';
  return html;
}

/**
 * Réquisition inquisitionienne (IPG p. 98-99) avec zone de dés sondée
 * (`data-zone-des="requisition-inquisition"`).
 */
export function rendreRequisitions(etat, campagne, ui) {
  const profilId = ui.participantRequisition ?? etat?.reserve?.profils?.[0]?.id ?? '';
  return '<fieldset class="requisitions"><legend>Réquisition inquisitionienne (IPG p. 98-99)</legend>' +
    '<label>Participant <select id="camp-req-participant">' + optionsProfils(etat, profilId) + '</select></label>' +
    '<label>Faction cible <select id="camp-req-faction">' + optionsFactions(ui.factionRequisition ?? '') + '</select></label>' +
    '<label>Ressource demandée <input type="text" id="camp-req-ressource" value=""></label>' +
    '<label><input type="checkbox" id="camp-req-patron" value="1"> Influence du Patron</label>' +
    '<label><input type="checkbox" id="camp-req-autorite" value="1"> Autorité illimitée (IPG p. 25)</label>' +
    '<label>Contact <select id="camp-req-contact"><option value="">aucun</option>' + optionsContacts(campagne, '') + '</select></label>' +
    '<label>Compétence <input type="text" id="camp-req-competence" value=""> <small>(vide = compétence de la réquisition)</small></label>' +
    '<label>Seuil <input type="number" id="camp-req-seuil" value=""> <small>(vide = seuil du participant)</small></label>' +
    '<label>Difficulté <select id="camp-req-difficulte"><option value="">difficulté de la réquisition</option>' + optionsDifficultes('') + '</select></label>' +
    '<label>Bonus de DR <input type="number" id="camp-req-bonusdr" value="0"></label>' +
    '<label>Avantages <input type="number" id="camp-req-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" id="camp-req-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-requisition" data-zone-des="requisition-inquisition" data-participant="' + esc(profilId) + '"' +
    ' data-factionid="" data-utiliserpatron="0" data-autoriteillimitee="0" data-contactid="" data-ressource="" data-competence=""' +
    ' data-seuil="" data-difficulte="" data-bonusdr="0" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="lancer-requisition" class="principal">Lancer la réquisition</button></fieldset>';
}

/**
 * Débriefing avec un Patron Inquisiteur (IGG p. 60) avec zone de dés sondée
 * (`data-zone-des="debriefing"`).
 */
export function rendreDebriefing(etat, ui) {
  const profilId = ui.participantDebriefing ?? etat?.reserve?.profils?.[0]?.id ?? '';
  return '<fieldset class="debriefing"><legend>Débriefing (IGG p. 60)</legend>' +
    '<label>Participant <select id="camp-deb-participant">' + optionsProfils(etat, profilId) + '</select></label>' +
    '<label>Preuves présentées <input type="number" id="camp-deb-preuves" value="0"></label>' +
    '<label>Compétence <input type="text" id="camp-deb-competence" value=""> <small>(vide = compétence du débriefing)</small></label>' +
    '<label>Seuil <input type="number" id="camp-deb-seuil" value=""> <small>(vide = seuil du participant)</small></label>' +
    '<label>Difficulté <select id="camp-deb-difficulte"><option value="">difficulté du débriefing</option>' + optionsDifficultes('') + '</select></label>' +
    '<label>Bonus de DR <input type="number" id="camp-deb-bonusdr" value="0"></label>' +
    '<label>Avantages <input type="number" id="camp-deb-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" id="camp-deb-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-debriefing" data-zone-des="debriefing" data-participant="' + esc(profilId) + '"' +
    ' data-nbpreuves="0" data-competence="" data-seuil="" data-difficulte="" data-bonusdr="0" data-avantages="0" data-desavantages="0"></span>' +
    '<button type="button" id="lancer-debriefing" class="principal">Lancer le débriefing</button></fieldset>';
}

/**
 * Tables à dés du MJ : tables MRG (p. 89-92, 121, 124) et tables d10 de l'IGG (p. 56-61),
 * chacune avec sa zone de dés sondée (`table-mrg`, `table-inquisition-mj`).
 */
export function rendreTablesMJ(ui) {
  const tableMRG = ui.tableMRG ?? Object.keys(TABLES_MRG)[0];
  const tableIGG = ui.tableIGG ?? Object.keys(TABLES_INQUISITION_MJ)[0];
  const tableOrdo = ui.tableOrdo ?? Object.keys(TABLES_ORDO)[0];
  return '<fieldset class="tables-mj"><legend>Tables du MJ (MRG p. 89-92, 121, 124 ; IGG p. 56-61 ; IPG p. 26-28)</legend>' +
    '<fieldset class="table-mrg"><legend>Table MRG</legend>' +
    '<label>Table <select id="camp-table-mrg">' + optionsTablesMRG(tableMRG) + '</select></label>' +
    '<label>Modificateur de transit <input type="number" id="camp-table-mrg-modif" value="' + (ui.modifTransit ?? 0) + '"> <small>(rencontres d’un voyage seulement ; repris du dernier vaisseau tiré, MRG p. 88)</small></label>' +
    '<span class="saisie-des" id="des-table-mrg" data-zone-des="table-mrg" data-table="' + esc(tableMRG) + '" data-modificateur="' + (ui.modifTransit ?? 0) + '"></span>' +
    '<button type="button" id="tirer-table-mrg" class="principal">Lancer la table MRG</button></fieldset>' +
    '<fieldset class="table-iggj"><legend>Table Inquisition MJ (IGG)</legend>' +
    '<label>Table <select id="camp-table-iggj">' + optionsTablesInquisitionMJ(tableIGG) + '</select></label>' +
    '<span class="saisie-des" id="des-table-inquisition-mj" data-zone-des="table-inquisition-mj" data-table="' + esc(tableIGG) + '"></span>' +
    '<button type="button" id="tirer-table-iggj" class="principal">Lancer la table IGG</button></fieldset>' +
    '<fieldset class="table-ordo"><legend>Table d’Ordo (IPG p. 26-28)</legend>' +
    '<label>Table <select id="camp-table-ordo">' + optionsTablesOrdo(tableOrdo) + '</select></label>' +
    '<span class="saisie-des" id="des-table-ordo" data-zone-des="table-ordo" data-table="' + esc(tableOrdo) + '"></span>' +
    '<button type="button" id="tirer-table-ordo" class="principal">Lancer la table d’Ordo</button></fieldset>' +
    rendreTiragePatron(ui.tiragePatron) +
    '</fieldset>';
}

/** Nombre en solars, séparateur de milliers français (affichage seul). */
const solars = n => Number(n).toLocaleString('fr-FR');

/** Coût imprimé en texte (« 100 », « 25-125 », « 300 + coût de l'augmétique ») -> « … solars » (affichage seul). */
function coutEnSolars(cout) {
  const m = String(cout).match(/^([\d\s -]+?)(\s*\+.*)?$/);
  return m ? m[1].trim() + ' solars' + (m[2] ?? '') : String(cout);
}

const LIBELLE_QUALITE_SOINS = Object.freeze({ pauvre: 'Pauvre', standard: 'Standard', bon: 'Bon', excellent: 'Excellent' });
const LIBELLE_PORTEE_COMMS = Object.freeze({ planetes: 'Entre planètes', systeme: 'Dans un système', 'inter-systemes': 'Entre systèmes' });

/** Test d'un acte médical : compétence française, caractéristique, difficulté du moteur (regles.js). */
function libelleTestSoins(test) {
  if (!test?.competence) return esc(test?.note ?? '');
  const comp = test.competence === 'Medicae' ? 'Médecine' : test.competence;
  const d = DIFFICULTES[test.difficulte];
  return esc(comp) + ' (' + esc(test.carac) + '), ' + (d ? esc(d.libelle) + ' (' + (d.modif >= 0 ? '+' : '') + d.modif + ')' : esc(test.difficulte ?? ''));
}

/**
 * Tarifs des services du MRG, en consultation seule (aucun calcul, aucun achat) : passages en voidship
 * (p. 89), soins Medicae (p. 104-105), communications (p. 107). Section repliée, en listes qui
 * passent à la ligne (lisible à 390 px sans défilement horizontal).
 */
export function rendreTarifsServices() {
  let html = '<details class="tarifs-services"><summary>Tarifs des services (MRG p. 89, 104-105, 107)</summary>' +
    '<p><small>Consultation seule : aucun achat n’est déclenché. Montants en solars.</small></p>';
  html += '<h4>Passage en voidship (MRG p. 89)</h4><ul>' + TABLE_TARIFS_VOIDSHIP.map(q =>
    '<li><strong>' + esc(q.nom) + '</strong> — ' + solars(q.cout) + ' solars entre systèmes, ' +
    solars(q.cout / q.coutIntraSystemeDivisePar) + ' solars dans un même système (÷ ' + q.coutIntraSystemeDivisePar + '). ' + esc(q.exemples) + '</li>').join('') + '</ul>';
  html += '<h4>Soins Medicae (MRG p. 104-105)</h4>';
  for (const [qualite, actes] of Object.entries(TABLES_MEDICAE_MRG)) {
    html += '<p><strong>Qualité ' + esc((LIBELLE_QUALITE_SOINS[qualite] ?? qualite).toLowerCase()) + '</strong> (MRG p. ' + esc(actes[0].page) + ')</p><ul>' +
      actes.map(a => '<li><strong>' + esc(a.nom) + '</strong> — ' + esc(coutEnSolars(a.cout)) + ' · ' + libelleTestSoins(a.test) + ' · ' + esc(a.issueTypique) +
        (a.delaiRetrait ? ' (retrait : ' + esc(a.delaiRetrait) + ')' : '') +
        (a.note ? ' <small>' + esc(a.note) + '</small>' : '') + '</li>').join('') + '</ul>';
  }
  html += '<h4>Communications (MRG p. 107)</h4>' +
    '<p><small>Les coûts peuvent mesurer l’effort, les faveurs ou les pots-de-vin à fournir à la faction plutôt qu’un prix direct en solars (MRG p. 107).</small></p>';
  for (const portee of Object.keys(LIBELLE_PORTEE_COMMS)) {
    html += '<p><strong>' + esc(LIBELLE_PORTEE_COMMS[portee]) + '</strong></p><ul>' +
      TABLE_SERVICES_COMMS.filter(m => m.portee === portee).map(m =>
        '<li><strong>' + esc(m.nom) + '</strong> — ' + solars(m.cout) + ' solars · ' +
        esc(m.factions.map(f => FACTIONS_IMPERIUM.find(x => x.id === f)?.nom ?? f).join(', ')) + '</li>').join('') + '</ul>';
  }
  return html + '</details>';
}

/** Options des 12 tables d10 d'Ordo (IPG p. 26-28) : Ordo, Avantages ou Handicaps, axe. */
function optionsTablesOrdo(selection) {
  const sortes = { boons: 'Avantages', liabilities: 'Handicaps' };
  return Object.entries(TABLES_ORDO)
    .map(([cle, t]) => '<option value="' + esc(cle) + '"' + (cle === selection ? ' selected' : '') + '>' +
      esc(nomOrdo(t.ordo)) + ' — ' + sortes[t.sorte] + ' ' + (t.axe === 'puritain' ? 'puritains' : 'radicaux') + ' (IPG p. ' + t.page + ', d10)</option>')
    .join('');
}

/**
 * Dernier Avantage / Handicap tiré (table de Decantus, MRG p. 124 ; tables d'Ordo, IPG p. 26-28) et bouton
 * pour le donner au Patron (`donner-au-patron`, ajustement d'Influence appliqué, annulable). `tirage` =
 * `{ boon?, liability? }` (ids du catalogue), gardé par app.js le temps de la séance d'écran.
 */
function rendreTiragePatron(tirage) {
  if (!tirage?.boon && !tirage?.liability) return '';
  const noms = [tirage.boon ? 'Avantage : ' + nomBoon(tirage.boon) : '', tirage.liability ? 'Handicap : ' + nomLiability(tirage.liability) : ''].filter(Boolean).join(' ; ');
  return '<p class="tirage-patron">Dernier tirage — ' + esc(noms) + ' ' +
    '<button type="button" data-action="donner-au-patron" data-boon="' + esc(tirage.boon ?? '') + '" data-liability="' + esc(tirage.liability ?? '') + '">Donner au Patron</button></p>';
}

/**
 * Recherche d'archives (MRG p. 108) : délai = 1d10 - Influence du Patron - Influence personnelle
 * (jours ; <= 1 -> « quelques heures » ; 10 naturel -> relance bureaucratique de +1d10 jours).
 * Les cases de dés sont rendues ici mais PAS sondées (hors REQUETES_ZONES, comme les tables MRG :
 * `delaiRechercheArchive` ne prend pas la campagne) : app.js lit les cases directement.
 */
export function rendreRechercheArchives(etat, ui) {
  return '<fieldset class="recherche-archives"><legend>Recherche d’archives (MRG p. 108)</legend>' +
    '<label>Faction <select id="camp-arch-faction">' + optionsFactions(ui.factionArchives ?? '') + '</select></label>' +
    '<label>Personnage <select id="camp-arch-perso">' + optionsProfils(etat, ui.participantArchives ?? etat?.reserve?.profils?.[0]?.id ?? '') + '</select></label>' +
    '<span class="saisie-des" id="des-delai-archive">' +
    '<label>1d10 <input type="number" class="case-des" id="camp-arch-jet" data-champ-des="lancer" data-des="1d10" data-cle="recherche-archive" value="" aria-label="Recherche d’archives (1d10, MRG p. 108)"></label>' +
    '<label>1d10 de relance (si 10 naturel) <input type="number" class="case-des" id="camp-arch-relance" data-champ-des="lancer" data-des="1d10" data-cle="recherche-archive-relance" value="" aria-label="Relance bureaucratique (1d10, MRG p. 108)"></label>' +
    '</span>' +
    '<button type="button" id="delai-recherche-archive" class="principal">Lancer la recherche d’archives</button></fieldset>';
}

/**
 * Panneau « Campagne » : fiche Patron (Core p. 17-44), Influence du Patron et personnelle par
 * faction (Core p. 192-195), Contacts + Consolidation (Core p. 193-194, 232), puis Événements
 * (d100, Core p. 230-231 / PL p. 133) et Activités (Core p. 229-234 / PL p. 134-145) entre
 * missions avec zones de dés VIDES (`data-zone-des`, remplies par app.js en I32 via
 * `sondeCampagne`). `etat` = état de séance `{ reserve, campagne }` ; `ui` = sélections
 * mémorisées. Retourne une chaîne HTML. Aucune règle recodée : tout passe par campagne.js.
 */
export function rendrePanneauCampagne(etat, ui = {}) {
  const campagne = campagneDe(etat);
  let html = '<fieldset class="panneau-campagne"><legend>Campagne (Core p. 17-44, 192-195, 228-234 ; PL p. 132-145)</legend>';
  html += rendrePatron(campagne);
  html += rendreInfluence(etat, campagne);
  html += rendreContacts(etat, campagne);
  html += rendreSubtilite(etat, campagne, ui);
  html += rendreHirelings(etat, campagne);
  html += rendreRequisitions(etat, campagne, ui);
  html += rendreDebriefing(etat, ui);
  html += rendreTablesMJ(ui);
  html += rendreTarifsServices();
  html += rendreEvenements(campagne, ui);
  html += rendreActivites(etat, campagne, ui);
  html += rendreRechercheArchives(etat, ui);
  return html + '</fieldset>';
}
