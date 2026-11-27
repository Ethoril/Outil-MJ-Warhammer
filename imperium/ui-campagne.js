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
 * - `definir-patron` -> `definirPatron(campagne, { nom, faction, devoir, motivation, comportement, solde, notes })` (Core p. 27-28) ;
 * - `ajuster-influence-patron` -> `ajusterInfluencePatron(campagne, data-faction, Number(data-delta), motif)` (Core p. 192) ;
 * - `ajuster-influence-personnelle` -> `ajusterInfluencePersonnelle(campagne, data-perso, data-faction, Number(data-delta), motif)` (Core p. 192-193) ;
 * - `ajouter-contact` -> `ajouterContact(campagne, { nom, factionId, persoId, influence, role })` (Core p. 193) ;
 * - `consolider-influence` -> `consoliderInfluence(campagne, { persoId, factionId })` (Core p. 194, 232, sans dé).
 *
 * Imports : imperium/* seulement. Interface en français. Pages : Core p. 17-44 (Patron),
 * 192-195 (Influence, Contacts, Consolidation), 228-234 (entre-missions) ; PL p. 132-145 ;
 * MRG p. 123-124 (Patron pré-tiré). Yards = mètres. Champ facultatif absent = vide au point de lecture.
 */
import {
  FACTIONS_IMPERIUM, consulterFaction, BOONS_PATRON, LIABILITIES_PATRON,
  PATRONS_PREDEFINIS, TABLE_EVENEMENTS_ENTRE_MISSIONS, ACTIVITES_ENTRE_MISSIONS,
  creerCampagne
} from './campagne.js';
import { DIFFICULTES } from './regles.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Champ facultatif absent = vide : chaîne vide -> undefined (non transmis au moteur). */
const vide = v => (v === undefined || v === null || String(v).trim() === '' ? undefined : String(v).trim());

/** `n` libellés « manuel » (même convention que app.js `avantagesDe`). */
const repeter = (n, libelle = 'manuel') => Array.from({ length: Math.max(0, Number(n) || 0) }, () => libelle);

/** Entier saisi, vide -> defaut. */
const entier = (v, defaut = 0) => (v === undefined || v === null || String(v).trim() === '' ? defaut : Number(v) || 0);

/** Activités Core / PL seulement (hors MRG et IPG, autres sous-lots). */
export const ACTIVITES_CAMPAGNE = Object.freeze(
  ACTIVITES_ENTRE_MISSIONS.filter(a => /^(Core|PL)\b/.test(a.source ?? ''))
);

/** Tables d'événements Core / PL (mechanicus) seulement. */
export const TABLES_EVENEMENTS_CAMPAGNE = Object.freeze(['core', 'mechanicus']);

/** La campagne lue dans l'état de séance (absente = campagne neuve, champ facultatif vide). */
const campagneDe = etat => etat?.campagne ?? creerCampagne();

/** Profil de la réserve par id (participant d'une activité entre missions, Core p. 231-234). */
const profilDeReserve = (etat, id) => (etat?.reserve?.profils ?? []).find(p => p.id === id) ?? null;

/** Nom d'une faction (hors faction = null, IGG p. 123), lu dans le moteur. */
const nomFaction = factionId => (factionId ? consulterFaction(factionId)?.nom ?? factionId : 'hors faction');

// ---------------------------------------------------------------------------
// REQUETES_ZONES : requête sondée par sondeCampagne pour chaque zone `data-zone-des` (contrat POINT-8)
// ---------------------------------------------------------------------------

export const REQUETES_ZONES = Object.freeze({
  // Événement entre missions (table d100, Core p. 230-231 ; PL p. 133) : data-table
  // (core|mechanicus)
  'evenement-entre-missions': dataset => ({
    action: 'tirerEvenementEntreMissions',
    params: { table: dataset?.table === 'mechanicus' ? 'mechanicus' : 'core' }
  }),
  // Activité (effort) entre missions (Core p. 229-234 ; PL p. 134-145) : data-activiteid,
  // data-participant (id d'un profil de la réserve), data-competence (vide = compétence de
  // l'activité), data-seuil (vide = seuil du participant), data-difficulte (vide = difficulté
  // de l'activité), data-bonusdr, data-avantages, data-desavantages, data-factionid et
  // data-contactids (séparés par des virgules, ex. « contact-1,contact-2,contact-3 » pour
  // consolider-influence, Core p. 232)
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
        contactIds: contactIds.length ? contactIds : null
      }
    };
  }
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

/** Options des activités Core / PL, groupées par type (Core p. 229-234 ; PL p. 134-145). */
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

/** Options des tables d'événements Core / PL. */
function optionsTablesEvenements(selection) {
  const libelles = Object.freeze({ core: 'Core p. 230-231', mechanicus: 'Adeptus Mechanicus, PL p. 133' });
  return TABLES_EVENEMENTS_CAMPAGNE
    .map(t => '<option value="' + esc(t) + '"' + (t === selection ? ' selected' : '') + '>' +
      esc(libelles[t] ?? t) + '</option>')
    .join('');
}

/** Nom d'un Boon/Liability du Patron résolu dans les tables du moteur (Core p. 29-41). */
const nomBoon = id => BOONS_PATRON.find(b => b.id === id)?.nom ?? id;
const nomLiability = id => LIABILITIES_PATRON.find(l => l.id === id)?.nom ?? id;

/** Fiche du Patron (Core p. 17-44) : champs affichés tels quels, Avantages/Handicaps (Boons/Liabilities) résolus. */
function rendrePatron(campagne) {
  const p = campagne?.patron;
  let html = '<fieldset class="fiche-patron"><legend>Patron (Core p. 17-44)</legend>';
  if (!p) {
    html += '<p class="avis">Aucun Patron défini pour l’instant (Core p. 17).</p>';
  } else {
    html += '<p class="patron-nom"><strong>' + esc(p.nom) + '</strong>' +
      (p.source ? ' <small>(' + esc(p.source) + ')</small>' : '') + '</p><ul>' +
      '<li>Faction : ' + esc(nomFaction(p.faction)) + '</li>' +
      '<li>Devoir : ' + esc(p.devoir || '—') + '</li>' +
      '<li>Motivation : ' + esc(p.motivation || '—') + ' (Core p. 27)</li>' +
      '<li>Comportement : ' + esc(p.comportement || '—') + ' (Core p. 28)</li>' +
      '<li>Solde : ' + esc(p.solde || 'standard') + ' (Core p. 28)</li>' +
      (p.ordo ? '<li>Ordo : ' + esc(p.ordo) + ' (IPG p. 26-28)</li>' : '') +
      (p.philosophie ? '<li>Philosophie : ' + esc(p.philosophie) + ' (IPG p. 29-31)</li>' : '') +
      (p.axe ? '<li>Axe : ' + esc(p.axe) + ' (IPG p. 29)</li>' : '') +
      '<li><span title="Boons">Avantages du Patron</span> : ' + ((p.boons ?? []).map(nomBoon).map(esc).join(', ') || '—') + ' (Core p. 29-36)</li>' +
      '<li>Handicaps : ' + ((p.liabilities ?? []).map(nomLiability).map(esc).join(', ') || '—') + ' (Core p. 37-41)</li>' +
      (p.notes ? '<li>Notes : ' + esc(p.notes) + '</li>' : '') +
      '</ul>';
  }
  // Patron pré-tiré (MRG p. 123-124) et formulaire de définition (câblés par I32, sans dé)
  html += '<label>Patron pré-tiré <select id="camp-patron-predef">' +
    PATRONS_PREDEFINIS.map(x => '<option value="' + esc(x.id) + '">' + esc(x.nom) + ' (' + esc(x.source) + ')</option>').join('') +
    '</select></label>' +
    '<button type="button" data-action="patron-predefini" data-patron-id="' + esc(PATRONS_PREDEFINIS[0]?.id ?? '') + '">Appliquer le Patron pré-tiré</button>' +
    '<fieldset class="patron-form"><legend>Définir le Patron (Core p. 27-28)</legend>' +
    '<label>Nom <input type="text" id="camp-patron-nom" value="' + esc(p?.nom ?? '') + '"></label>' +
    '<label>Faction <select id="camp-patron-faction">' + optionsFactions(p?.faction) + '</select></label>' +
    '<label>Devoir <input type="text" id="camp-patron-devoir" value="' + esc(p?.devoir ?? '') + '"> (Core p. 18-26)</label>' +
    '<label>Motivation <input type="text" id="camp-patron-motivation" value="' + esc(p?.motivation ?? '') + '"> (Core p. 27)</label>' +
    '<label>Comportement <input type="text" id="camp-patron-comportement" value="' + esc(p?.comportement ?? '') + '"> (Core p. 28)</label>' +
    '<label>Solde <input type="text" id="camp-patron-solde" value="' + esc(p?.solde ?? 'standard') + '"> (Core p. 28)</label>' +
    '<label>Notes <input type="text" id="camp-patron-notes" value="' + esc(p?.notes ?? '') + '"></label>' +
    '<button type="button" data-action="definir-patron">Définir le Patron</button></fieldset>' +
    '</fieldset>';
  return html;
}

/** Influence (Core p. 192-195) : table par faction, Influence du Patron (secrète MJ) et personnelle. */
function rendreInfluence(etat, campagne) {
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
function rendreContacts(etat, campagne) {
  const contacts = campagne?.contacts ?? [];
  let html = '<fieldset class="contacts"><legend>Contacts (Core p. 193-194)</legend>';
  if (contacts.length) {
    html += '<ul class="liste-contacts">';
    for (const c of contacts) {
      html += '<li><strong>' + esc(c.nom) + '</strong> — ' + esc(nomFaction(c.factionId)) +
        ', personnage ' + esc(c.persoId) + ', Influence ' + (c.influence ?? 0) +
        (c.role ? ', rôle : ' + esc(c.role) : '') +
        (c.secret ? ', secret (IGG p. 124)' : '') +
        (c.verrouilleChantage ? ', verrouillé par le chantage (IGG p. 124)' : '') +
        (c.source ? ' <small>(' + esc(c.source) + ')</small>' : '') + '</li>';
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
    '<button type="button" data-action="ajouter-contact">Ajouter le contact</button></fieldset>';
  // Consolidation : 3 contacts à +1 ou plus dans la même faction (Core p. 194, 232), sans dé
  html += '<fieldset class="consolidation"><legend>Consolider l’Influence (Core p. 194, 232)</legend>' +
    '<p class="avis">Exige exactement 3 contacts à +1 ou plus du personnage dans la faction : réussite -> +1 Influence avec la faction (max +3) et -1 sur chacun des 3 contacts (Core p. 194, 232).</p>' +
    '<label>Personnage <select id="camp-consol-perso">' + optionsProfils(etat) + '</select></label>' +
    '<label>Faction <select id="camp-consol-faction">' + optionsFactions('') + '</select></label>' +
    '<button type="button" data-action="consolider-influence">Consolider l’Influence (sans dé)</button></fieldset>' +
    '</fieldset>';
  return html;
}

/** Événements entre missions (d100, Core p. 230-231 ; PL p. 133) avec zone de dés sondée. */
function rendreEvenements(campagne, ui) {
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
      html += '<li>' + esc(e.nom) + ' (table ' + esc(e.table) + ', jet ' + e.jet + ')' +
        (entree ? ' <small>(p. ' + entree.page + ')</small>' : '') + '</li>';
    }
    html += '</ul>';
  } else {
    html += '<p class="avis">Aucun événement tiré pour l’instant.</p>';
  }
  return html + '</fieldset>';
}

/**
 * Activités (efforts) entre missions Core / PL (Core p. 229-234 ; PL p. 134-145) avec zone de
 * dés sondée par `sondeCampagne` via la zone `data-zone-des="activite"`.
 */
function rendreActivites(etat, campagne, ui) {
  const premiere = ACTIVITES_CAMPAGNE[0]?.id ?? '';
  const activiteId = ui.activite ?? premiere;
  const profilId = ui.participantActivite ?? etat?.reserve?.profils?.[0]?.id ?? '';
  return '<fieldset class="activites"><legend>Activités entre missions (Core p. 229-234 ; PL p. 134-145)</legend>' +
    '<label>Activité <select id="camp-act-activite">' + optionsActivites(activiteId) + '</select></label>' +
    '<label>Participant <select id="camp-act-participant">' + optionsProfils(etat, profilId) + '</select></label>' +
    '<label>Compétence <input type="text" id="camp-act-competence" value=""> <small>(vide = compétence de l’activité)</small></label>' +
    '<label>Seuil <input type="number" min="0" max="100" id="camp-act-seuil" value=""> <small>(vide = seuil du participant)</small></label>' +
    '<label>Difficulté <select id="camp-act-difficulte"><option value="">difficulté de l’activité</option>' + optionsDifficultes('') + '</select></label>' +
    '<label>Bonus de DR <input type="number" min="-5" max="5" id="camp-act-bonusdr" value="0"></label>' +
    '<label>Avantages <input type="number" min="0" max="5" id="camp-act-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="camp-act-desavantages" value="0"></label>' +
    '<label>Faction <select id="camp-act-faction"><option value="">aucune (ex. consolider l’Influence, Core p. 232)</option>' + optionsFactions('') + '</select></label>' +
    '<label>Contacts choisis <input type="text" id="camp-act-contactids" value=""> <small>(ids séparés par des virgules, ex. contact-1,contact-2,contact-3)</small></label>' +
    '<span class="saisie-des" id="des-activite" data-zone-des="activite" data-activiteid="' + esc(activiteId) +
    '" data-participant="' + esc(profilId) + '" data-competence="" data-seuil="" data-difficulte="" data-bonusdr="0"' +
    ' data-avantages="0" data-desavantages="0" data-factionid="" data-contactids=""></span>' +
    '<button type="button" id="lancer-activite" class="principal">Lancer l’activité</button></fieldset>';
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
  html += rendreEvenements(campagne, ui);
  html += rendreActivites(etat, campagne, ui);
  return html + '</fieldset>';
}
