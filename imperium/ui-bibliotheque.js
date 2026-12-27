/**
 * Imperium Maledictum : sous-vue « Bibliothèque » (lot I31d) — rendu PUR en chaîne HTML,
 * sans DOM, à brancher en I32 dans imperium/app.js.
 *
 * Contrat POINT-8 :
 * - fonctions `rendre…(etat, ui)` -> chaîne HTML, comme app.js ; ici `etat` = l'état de
 *   séance `{ reserve, rencontre, campagne }` (seule la réserve est lue, en affichage) ;
 * - aucune zone de dés dans cette sous-vue (lecture seule + intentions) : `REQUETES_ZONES`
 *   est exporté vide, app.js (I32) n'a rien à fusionner ici ;
 * - boutons d'intention `data-action`, câblés par I32, hors REQUETES_ZONES :
 *   - `biblio-onglet` -> fixe `ui.biblio.onglet = data-onglet` ;
 *   - `biblio-dossier` -> fixe `ui.biblio.dossier = data-dossier` (fil d'Ariane, vide = racine) ;
 *   - `biblio-fiche` -> fixe `ui.biblio.fiche = data-profil` (fiche lecture seule) ;
 *   - `copier-reserve` -> `seance.agir('reserve', etat => ({ ...etat, reserve: copierProfilPourReserve(data-profil, etat.reserve).reserve }))` ;
 *   - `copier-arme` -> ajoute l'arme du catalogue à la réserve (`ajouterArme`), une seule fois ;
 *   - `ajouter-rencontre` -> copie en réserve via `copierProfilPourReserve(data-profil, …)`
 *     puis fixe `ui.compo[data-profil].n = Number(data-n)` (composition, branchée en I32) ;
 *     aucune fonction moteur n'est inventée ici.
 * - les filtres (livre / rôle / texte) sont des champs `data-biblio-*` que app.js (I32)
 *   recopie dans `ui.biblio` à chaque changement.
 *
 * Périmètre : arborescence du bestiaire (`DOSSIERS_BESTIAIRE`, 119 profils des 6 livres)
 * avec fil d'Ariane et filtres (`filtrerBestiaire`), fiche lecture seule (source / page,
 * coquilles du livre visibles depuis `note` / `noteCoquille` / `source`), boutons
 * « Copier dans la réserve » et « Ajouter à la rencontre (N) » ; onglets secondaires
 * Armurerie / Protections / Pouvoirs psychiques / Véhicules / Munitions / Mods / Talents
 * sans XP. Économie (solars, disponibilité, encombrement) en affichage seul, sans calcul
 * (décision MJ 26/11). Données lues uniquement via `imperium/donnees/catalogue.js` et les
 * exports hors agrégat de leurs fichiers d'origine (munitions, mods, talents).
 *
 * Imports : imperium/* et modules communs du chapeau seulement. Interface en français
 * (anglais uniquement en infobulle `title` sur `nomEn`). Yards = mètres.
 * Champ facultatif absent = vide au point de lecture.
 */
import { folderView, folderLabelPath } from '../js/core/bestiary-folder-tree.js';
import {
  BESTIAIRE_CATALOGUE, DOSSIERS_BESTIAIRE, LIVRES_BESTIAIRE,
  ARMES_CATALOGUE, PROTECTIONS_CATALOGUE, POUVOIRS_CATALOGUE, VEHICULES_CATALOGUE,
  filtrerBestiaire, trouverArmeCatalogue, livreDeProfil, idDossierDe
} from './donnees/catalogue.js';
import { MUNITIONS_CORE, MODIFICATIONS_ARMES_CORE } from './donnees/armes-core.js';
import { seuilWarpDe } from './psychique.js';
import { seuilCompetence } from './profils.js';
import { MUNITIONS_MECHANICUS } from './donnees/armes-mechanicus.js';
import { MUNITIONS_MACHARIAN, MODIFICATIONS_ARMES_MACHARIAN } from './donnees/armes-macharian.js';
import { MUNITIONS_INQUISITION } from './donnees/armes-inquisition.js';
import { TALENTS_MRG, TALENTS_INQUISITION_JOUEUR, SPECIALISATIONS_INQUISITION, DIFFICULTES, ETATS, libelleEffetInquisition } from './regles.js';
import { TALENTS_FAMILIERS_INQUISITION, AUGMETIQUES_CYBER_FAMILIER } from './donnees/bestiaire-inquisition-joueur.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------------------------------------------------------------------------
// Libellés français (vocabulaire de regles.js / app.js)
// ---------------------------------------------------------------------------

const LIBELLE_ROLE = Object.freeze({ troupe: 'Troupe', elite: 'Élite', chef: 'Chef' });
const LIBELLE_CAMP = Object.freeze({ pj: 'PJ', ennemi: 'Ennemi', neutre: 'Neutre' });
const LIBELLE_PORTEE = Object.freeze({ immediate: 'Immédiate', courte: 'Courte', moyenne: 'Moyenne', longue: 'Longue', extreme: 'Extrême', soi: 'Soi', special: 'Spéciale' });
const LIBELLE_TAILLE = Object.freeze({ minuscule: 'Minuscule', petite: 'Petite', moyenne: 'Moyenne', grande: 'Grande', enorme: 'Énorme', monstrueuse: 'Monstrueuse' });
const LIBELLE_VITESSE = Object.freeze({ lente: 'Lente', normale: 'Normale', rapide: 'Rapide' });
const LIBELLE_TYPE_ARME = Object.freeze({ melee: 'Mêlée', tir: 'Tir' });
const LIBELLE_TYPE_VEHICULE = Object.freeze({ roues: 'Roues', chenilles: 'Chenilles', marcheur: 'Marcheur', aeronef: 'Aéronef', antigrav: 'Antigrav' });
const LIBELLE_VITESSE_VEHICULE = Object.freeze({ immobilise: 'Immobilisé', lente: 'Lente', normale: 'Normale', rapide: 'Rapide', veloce: 'Véloce' });
const LIBELLE_LOCALISATION = Object.freeze({ tete: 'Tête', bras: 'Bras', jambe: 'Jambes', corps: 'Corps', toutes: 'Toutes' });
const LIBELLE_DISCIPLINE = Object.freeze({ mineur: 'Mineur', biomancie: 'Biomancie', divination: 'Divination', telepathie: 'Télépathie', telekinesie: 'Télékinésie', pyromancie: 'Pyromancie', technomancie: 'Technomancie', thaumaturgie: 'Thaumaturgie' });
/** Libellé de la spécialisation de Maîtrise psychique d'un pouvoir mineur (Core p. 166-171, IPG p. 68-69). */
const LIBELLE_SPECIALISATION = Object.freeze({ biomancie: 'Biomancie', divination: 'Divination', pyromancie: 'Pyromancie', telekinesis: 'Télékinésie', telepathie: 'Télépathie' });
const LIBELLE_ETAT = Object.freeze(Object.fromEntries(ETATS.map(e => [e.id, e.libelle])));
const LIBELLE_KIND = Object.freeze({ PJ: 'PJ', PNJ: 'PNJ' });

/** Écriture des traits d'arme, comme app.js (`ecrireTraits`) : « id » ou « id valeur ». */
const ecrireTraits = traits => (traits ?? []).map(t => (t.valeur !== undefined ? `${t.id} ${t.valeur}${t.niveau === 'majeur' ? ' majeur' : ''}` : t.id)).join(', ');

/** Au plus 100 lignes affichées par liste, comme le modèle Warhammer. */
// Onglets complets (119 profils, 312 armes, toutes les protections) : aucune troncature.
const MAX_LIGNES = Number.POSITIVE_INFINITY;

// ---------------------------------------------------------------------------
// Onglets et contrat POINT-8
// ---------------------------------------------------------------------------

/** Les 8 onglets de la Bibliothèque (bestiaire + onglets secondaires de référence). */
export const ONGLETS_BIBLIOTHEQUE = Object.freeze([
  Object.freeze({ id: 'bestiaire', libelle: 'Bestiaire' }),
  Object.freeze({ id: 'armes', libelle: 'Armurerie' }),
  Object.freeze({ id: 'protections', libelle: 'Protections' }),
  Object.freeze({ id: 'pouvoirs', libelle: 'Pouvoirs psychiques' }),
  Object.freeze({ id: 'vehicules', libelle: 'Véhicules' }),
  Object.freeze({ id: 'munitions', libelle: 'Munitions' }),
  Object.freeze({ id: 'mods', libelle: 'Mods d’armes' }),
  Object.freeze({ id: 'talents', libelle: 'Talents (sans XP)' })
]);

/**
 * REQUETES_ZONES (contrat POINT-8) : la Bibliothèque est en lecture seule et ses boutons
 * sont des intentions sans dé — aucune zone `data-zone-des`, donc table vide.
 */
export const REQUETES_ZONES = Object.freeze({});

// ---------------------------------------------------------------------------
// Listes agrégées des onglets secondaires (exports hors agrégat, Vague 4)
// ---------------------------------------------------------------------------

/** Munitions spéciales des 4 livres (Core p. 133, Mechanicus, MRG, IPG). */
export const MUNITIONS_CATALOGUE = Object.freeze([
  ...MUNITIONS_CORE, ...MUNITIONS_MECHANICUS, ...MUNITIONS_MACHARIAN, ...MUNITIONS_INQUISITION
]);

/** Modifications d'armes (Core p. 137, MRG). */
export const MODS_CATALOGUE = Object.freeze([...MODIFICATIONS_ARMES_CORE, ...MODIFICATIONS_ARMES_MACHARIAN]);

/** Talents sans XP des suppléments + spécialisations Inquisition + talents de familiers IPG. */
export const TALENTS_CATALOGUE = Object.freeze([
  ...TALENTS_MRG, ...TALENTS_INQUISITION_JOUEUR, ...SPECIALISATIONS_INQUISITION, ...TALENTS_FAMILIERS_INQUISITION
]);

// ---------------------------------------------------------------------------
// État de la sous-vue (`ui.biblio`, champs facultatifs lus comme vides)
// ---------------------------------------------------------------------------

/** État normalisé de la Bibliothèque : onglet, dossier ouvert, filtres et fiche ouverte. */
export function etatBiblio(ui = {}) {
  const b = ui?.biblio ?? {};
  const onglet = ONGLETS_BIBLIOTHEQUE.some(o => o.id === b.onglet) ? b.onglet : 'bestiaire';
  return {
    onglet,
    dossier: b.dossier ? String(b.dossier) : null,
    livre: b.livre ? String(b.livre) : '',
    role: b.role ? String(b.role) : '',
    texte: b.texte ? String(b.texte) : '',
    fiche: b.fiche ? String(b.fiche) : null
  };
}

// ---------------------------------------------------------------------------
// Aides de rendu communes (lecture seule)
// ---------------------------------------------------------------------------

/** Économie en affichage seul (décision MJ 26/11) : coût en solars et disponibilité, sans calcul. */
function economie(entree) {
  const morceaux = [];
  if (entree.cout !== null && entree.cout !== undefined) morceaux.push(`Coût : ${entree.cout} solars`);
  if (entree.coutChargeur !== null && entree.coutChargeur !== undefined) morceaux.push(`chargeur complet : ${entree.coutChargeur} solars`);
  if (entree.multiplicateurCout) morceaux.push(`coût du chargeur × ${entree.multiplicateurCout}`);
  if (entree.disponibilite) morceaux.push(`Disponibilité : ${entree.disponibilite}`);
  if (entree.encombrement !== null && entree.encombrement !== undefined) morceaux.push(`Encombrement : ${entree.encombrement}`);
  return morceaux.length ? ' · ' + morceaux.join(' · ') : '';
}

/** Coquille du livre visible (« texte prioritaire, note visible ») : `note` / `noteCoquille` + source. */
function noteCoquille(entree) {
  const note = entree.note ?? entree.noteCoquille ?? null;
  if (!note) return '';
  return `<p class="note-coquille">Note (coquille du livre, texte prioritaire) : ${esc(note)}${entree.source ? ` — ${esc(entree.source)}` : ''}</p>`;
}

/** Ligne de catalogue : nom (infobulle anglais), source, détails, économie, résumé, coquille, puis `actions` (HTML). */
function ligneCatalogue(entree, details, actions = '') {
  return '<li class="biblio-ligne" data-id="' + esc(entree.id) + '">' +
    '<p class="biblio-titre"><strong title="' + esc(entree.nomEn ?? '') + '">' + esc(entree.nom) + '</strong>' +
    (entree.source ? ' <small>· ' + esc(entree.source) + '</small>' : '') + '</p>' +
    (details ? '<p class="biblio-details"><small>' + details + '</small></p>' : '') +
    '<p class="biblio-economie"><small>' + esc(economie(entree)).replace(/^ · /, '') + '</small></p>' +
    (entree.resume ? '<p class="biblio-resume"><small>' + esc(entree.resume) + '</small></p>' : '') +
    noteCoquille(entree) + actions +
    '</li>';
}

// ---------------------------------------------------------------------------
// Onglet Bestiaire : arbre, fil d'Ariane, filtres, lignes, fiche
// ---------------------------------------------------------------------------

const plural = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/** Fil d'Ariane : racine « Tout le bestiaire » + chemin du dossier ouvert (boutons de navigation). */
function rendreFilAriane(view) {
  const items = [{ id: null, label: 'Tout le bestiaire' }, ...view.path];
  return '<nav class="biblio-ariane" aria-label="Fil d’Ariane du bestiaire"><ol>' + items.map((item, i) => {
    if (i === items.length - 1) return '<li><span class="biblio-courant" aria-current="location">' + esc(item.label) + '</span></li>';
    return '<li><button type="button" class="biblio-dossier-lien" data-action="biblio-dossier" data-dossier="' + esc(item.id ?? '') + '">' + esc(item.label) + '</button></li>';
  }).join('') + '</ol></nav>';
}

/** Tuile de sous-dossier : libellé + compteur (comme le modèle Warhammer). */
function tuileDossier(folder) {
  const meta = plural(folder.count, 'profil') + (folder.folders ? ' · ' + plural(folder.folders, 'dossier') : '');
  return '<li><button type="button" class="biblio-dossier" data-action="biblio-dossier" data-dossier="' + esc(folder.id) + '" aria-label="' + esc(folder.label + ', ' + meta) + '">' +
    esc(folder.label) + ' <small>(' + esc(meta) + ')</small></button></li>';
}

/** Ligne d'un profil : nom, source, rôle, boutons Fiche / Copier dans la réserve / Ajouter à la rencontre (N). */
function ligneProfil(etat, profil, plat) {
  const enReserve = (etat?.reserve?.profils ?? []).some(p => p.id === profil.id);
  const dossier = idDossierDe(profil);
  // Rencontre en cours : liste « Zone d'arrivée » (décision MJ 30/11), première Zone par défaut.
  const zones = etat?.rencontre?.zones ?? [];
  const listeZones = zones.length
    ? '<label>Zone d’arrivée <select id="biblio-zone-' + esc(profil.id) + '" data-biblio-zone-arrivee="' + esc(profil.id) + '" aria-label="Zone d’arrivée du renfort ' + esc(profil.nom) + '">' +
      zones.map((z, i) => '<option value="' + esc(z.id) + '"' + (i === 0 ? ' selected' : '') + '>' + esc(z.nom) + '</option>').join('') +
      '</select></label>'
    : '';
  return '<li class="biblio-profil" data-profil="' + esc(profil.id) + '">' +
    '<p class="biblio-titre"><strong title="' + esc(profil.nomEn ?? '') + '">' + esc(profil.nom) + '</strong>' +
    ' <small>· ' + esc(profil.source ?? '') + ' · ' + esc(LIBELLE_ROLE[profil.role] ?? profil.role ?? '') + (enReserve ? ' · déjà en réserve' : '') + '</small></p>' +
    (plat ? '<p class="biblio-dossier-ligne"><button type="button" class="biblio-dossier-lien" data-action="biblio-dossier" data-dossier="' + esc(dossier) + '">' + esc(folderLabelPath(DOSSIERS_BESTIAIRE, dossier)) + '</button></p>' : '') +
    '<p class="biblio-actions">' +
    '<button type="button" data-action="biblio-fiche" data-profil="' + esc(profil.id) + '">Fiche</button>' +
    '<button type="button" data-action="copier-reserve" data-profil="' + esc(profil.id) + '">Copier dans la réserve</button>' +
    '<label>× <input type="number" min="1" max="20" value="1" class="biblio-n" data-biblio-n-profil="' + esc(profil.id) + '" aria-label="Nombre d’exemplaires de ' + esc(profil.nom) + '"></label>' +
    listeZones +
    '<button type="button" data-action="ajouter-rencontre" data-profil="' + esc(profil.id) + '" data-n="1">Ajouter à la rencontre (N)</button>' +
    '</p></li>';
}

/** Nom affiché d'une attaque de profil : nom français du catalogue, sinon nom saisi, sinon le nom lu en tête de la note ; jamais l'identifiant. */
function nomAttaqueProfil(a) {
  const cat = trouverArmeCatalogue(a.id);
  if (cat?.nom) return { nom: cat.nom, nomEn: cat.nomEn ?? null };
  if (a.nom) return { nom: a.nom, nomEn: null };
  const depuisNote = String(a.note ?? '').split(':')[0].trim();
  return { nom: depuisNote || 'Attaque du profil', nomEn: null };
}

/** Seuil que le moteur lance (la compétence du profil) ; la valeur du bloc d'attaques est rappelée quand le livre en imprime une autre. */
function seuilAttaque(profil, a) {
  const carac = /^Mêlée/.test(a.competence) ? 'CC' : /^Tir/.test(a.competence) ? 'CT' : 'FM';
  const seuil = seuilCompetence(profil, a.competence, carac);
  if (a.valeur === null || a.valeur === undefined || seuil === Number(a.valeur) || !seuil) return a.valeur ?? '—';
  return `${seuil}, imprimé ${a.valeur} dans le bloc d’attaques`;
}

/** Fiche lecture seule d'un profil du bestiaire (valeurs imprimées telles quelles). */
function ficheProfil(profil) {
  const carac = Object.entries(profil.carac ?? {}).map(([c, v]) => `${c} ${v}`).join(' · ');
  const competences = Object.entries(profil.competences ?? {}).map(([n, v]) => `${n} ${v}`).join(', ');
  const armes = (profil.armes ?? []).map(id => trouverArmeCatalogue(id)?.nom ?? id).join(', ');
  const attaques = (profil.armesProfil ?? []).map(a => {
    const { nom, nomEn } = nomAttaqueProfil(a);
    return '<strong' + (nomEn ? ' title="' + esc(nomEn) + '"' : '') + '>' + esc(nom) + '</strong>' +
      ` (${a.competence} ${seuilAttaque(profil, a)}) : dégâts ${a.degatsBase}${a.ajouteBF ? ' +BF' : ''}${a.portee ? ', portée ' + (LIBELLE_PORTEE[a.portee] ?? a.portee) : ''}${a.warpRating ? ', <span title="Warp Rating">Indice Warp</span> ' + a.warpRating : ''}${a.note ? ' — ' + esc(a.note) : ''}`;
  }).join(' ; ');
  const psyker = profil.psyker
    ? `Psyker${profil.psyker.assermente ? ' assermenté' : ''} : Seuil Warp ${seuilWarpDe(profil)}, pouvoirs : ${(profil.psyker.pouvoirs ?? []).join(', ')}`
    : null;
  const lignes = [
    ['Livre / dossier', `${livreDeProfil(profil)} / ${profil.dossier ?? ''}`],
    ['Rôle / camp / type', [LIBELLE_ROLE[profil.role] ?? profil.role, LIBELLE_CAMP[profil.camp] ?? profil.camp, LIBELLE_KIND[profil.kind] ?? profil.kind].filter(Boolean).join(' · ')],
    ['Taille / vitesse', `${LIBELLE_TAILLE[profil.taille] ?? profil.taille} · ${LIBELLE_VITESSE[profil.vitesse] ?? profil.vitesse}`],
    ['Caractéristiques', carac],
    ['Compétences', competences || '—'],
    ['Armure', typeof profil.armure === 'number' ? String(profil.armure) : Object.entries(profil.armure ?? {}).map(([k, v]) => `${LIBELLE_LOCALISATION[k] ?? k} ${v}`).join(', ')],
    ['Résolution', profil.resolution ?? '—'],
    ['Blessures / critiques / initiative imprimées', [profil.blessuresMaxFixe, profil.critiquesMaxFixe, profil.initiativeFixe].filter(v => v !== null && v !== undefined).join(' / ') || 'formule (p. 88)'],
    ['Armes', armes || '—'],
    ['Attaques du profil', attaques || '—', true], // ligne en HTML déjà échappé (noms + infobulle title)
    ['Psyker', psyker || '—'],
    ['Traits', profil.traitsTexte || '—'],
    ['Notes', profil.notes || '—']
  ];
  return '<fieldset class="biblio-fiche" data-profil="' + esc(profil.id) + '"><legend>Fiche de ' + esc(profil.nom) + '</legend>' +
    '<p class="biblio-source"><small>' + esc(profil.source ?? '') + '</small></p>' +
    lignes.map(([l, v, brut]) => '<p><strong>' + esc(l) + ' :</strong> <small>' + (brut ? v : esc(v)) + '</small></p>').join('') +
    noteCoquille(profil) +
    '</fieldset>';
}

/**
 * Onglet Bestiaire : filtres livre / rôle / texte (`data-biblio-*`, recopiés par app.js dans
 * `ui.biblio`), arborescence (`folderView` sur `DOSSIERS_BESTIAIRE`), fil d'Ariane, lignes des
 * 119 profils avec « Copier dans la réserve » et « Ajouter à la rencontre (N) », fiche lecture seule.
 */
function rendreBestiaire(etat, biblio) {
  const filtres = { livre: biblio.livre || null, role: biblio.role || null, texte: biblio.texte, dossier: biblio.dossier };
  const trouves = filtrerBestiaire(filtres);
  const plat = Boolean(biblio.livre || biblio.role || biblio.texte.trim());
  const view = folderView(DOSSIERS_BESTIAIRE, trouves, biblio.dossier, { flat: plat });

  let html = '<section class="biblio-bestiaire" data-onglet="bestiaire">';
  // --- Filtres (champs `data-biblio-*`, resynchronisés par app.js I32) ---
  html += '<div class="biblio-filtres">' +
    '<label>Livre <select data-biblio-livre aria-label="Livre">' +
    '<option value="">Tous les livres (' + LIVRES_BESTIAIRE.length + ')</option>' +
    LIVRES_BESTIAIRE.map(l => '<option value="' + esc(l) + '"' + (biblio.livre === l ? ' selected' : '') + '>' + esc(l) + '</option>').join('') +
    '</select></label>' +
    '<label>Rôle <select data-biblio-role aria-label="Rôle">' +
    '<option value="">Tous les rôles</option>' +
    '<option value="troupe"' + (biblio.role === 'troupe' ? ' selected' : '') + '>Troupe</option>' +
    '<option value="elite"' + (biblio.role === 'elite' ? ' selected' : '') + '>Élite</option>' +
    '<option value="chef"' + (biblio.role === 'chef' ? ' selected' : '') + '>Chef</option>' +
    '</select></label>' +
    '<label>Recherche <input type="search" data-biblio-texte value="' + esc(biblio.texte) + '" placeholder="Nom (français ou anglais)…" aria-label="Recherche texte"></label>' +
    '</div>';
  // --- Fil d'Ariane + arbre ---
  html += rendreFilAriane(view);
  if (view.subfolders.length) html += '<ul class="biblio-dossiers" aria-label="Dossiers">' + view.subfolders.map(tuileDossier).join('') + '</ul>';
  // --- Statut ---
  const ou = view.scope === null ? 'tout le bestiaire' : view.path.map(i => i.label).join(' › ');
  html += '<p class="biblio-statut" role="status">' +
    (view.total === 0 ? 'Aucun profil' + (view.scope === null ? '' : ' dans ' + esc(ou)) + '.'
      : plural(view.total, 'profil') + ' dans ' + esc(ou) + (view.profiles.length > MAX_LIGNES ? ' — ' + MAX_LIGNES + ' premiers affichés, affinez le filtre' : '') + '.') +
    '</p>';
  // --- Lignes ---
  html += '<ul class="biblio-liste">' + view.profiles.slice(0, MAX_LIGNES).map(p => ligneProfil(etat, p, plat)).join('') + '</ul>';
  // --- Fiche ouverte ---
  const fiche = biblio.fiche ? BESTIAIRE_CATALOGUE.find(p => p.id === biblio.fiche) ?? null : null;
  if (fiche) html += ficheProfil(fiche);
  return html + '</section>';
}

// ---------------------------------------------------------------------------
// Onglets secondaires (référence courte, sans XP ; économie en affichage seul)
// ---------------------------------------------------------------------------

/** Armurerie complète (`ARMES_CATALOGUE`, 312 armes des 6 livres + départ). */
function rendreArmes(etat) {
  const armes = Object.values(ARMES_CATALOGUE);
  return '<section class="biblio-armes" data-onglet="armes"><p class="biblio-statut" role="status">' + plural(armes.length, 'arme') + '.</p><ul class="biblio-liste">' +
    armes.map(a => ligneCatalogue(a,
      [LIBELLE_TYPE_ARME[a.type] ?? a.type, a.specialisation, `dégâts ${a.degatsBase}${a.ajouteBF ? ' +BF' : ''}`,
       'portée ' + (LIBELLE_PORTEE[a.portee] ?? a.portee), a.chargeur !== null && a.chargeur !== undefined ? `chargeur ${a.chargeur}` : '',
       a.traits?.length ? 'Traits : ' + ecrireTraits(a.traits) : '',
       a.effets?.length ? 'Effets appliqués : ' + a.effets.map(e => esc(libelleEffetInquisition(e.id).libelle)).join(', ') : ''].filter(Boolean).join(' · '),
      etat?.reserve?.armes?.[a.id]
        ? '<p class="biblio-actions"><small>Déjà en réserve</small></p>'
        : '<p class="biblio-actions"><button type="button" data-action="copier-arme" data-id="' + esc(a.id) + '">Copier dans la réserve</button></p>'
    )).join('') + '</ul>' + '</section>';
}

/** Protections (`PROTECTIONS_CATALOGUE`) : armures, boucliers, champs de force, augmétiques, équipements. */
function rendreProtections() {
  const protections = PROTECTIONS_CATALOGUE;
  return '<section class="biblio-protections" data-onglet="protections"><p class="biblio-statut" role="status">' + plural(protections.length, 'protection') + '.</p><ul class="biblio-liste">' +
    protections.map(p => ligneCatalogue(p,
      [p.localisations?.length ? 'Localisations : ' + p.localisations.map(l => LIBELLE_LOCALISATION[l] ?? l).join(', ') : '',
       p.armure !== null && p.armure !== undefined ? 'Armure ' + p.armure : '',
       p.bouclierRating ? 'Bouclier ' + p.bouclierRating : '',
       p.protection ? 'Protection ' + p.protection + (p.overload ? ' (surcharge ' + p.overload + ')' : '') : '',
       p.type ? 'Type : ' + p.type : '', p.categorie ? 'Catégorie : ' + p.categorie : '',
       p.traits?.length ? 'Traits : ' + ecrireTraits(p.traits) : ''].filter(Boolean).join(' · ')
    )).join('') + '</ul>' + '</section>';
}

/** Pouvoirs psychiques (`POUVOIRS_CATALOGUE`, 91 pouvoirs des 3 livres). */
function rendrePouvoirs() {
  const pouvoirs = POUVOIRS_CATALOGUE;
  return '<section class="biblio-pouvoirs" data-onglet="pouvoirs"><p class="biblio-statut" role="status">' + plural(pouvoirs.length, 'pouvoir') + '.</p><ul class="biblio-liste">' +
    pouvoirs.map(p => ligneCatalogue(p,
      ['Discipline ' + (LIBELLE_DISCIPLINE[p.discipline] ?? p.discipline),
       // pouvoir mineur : la spécialisation de Maîtrise psychique s'applique au test de Manifestation (p. 166-171, IPG p. 68-69)
       p.specialisation ? 'Spécialisation ' + (LIBELLE_SPECIALISATION[p.specialisation] ?? p.specialisation) + ' (test de Manifestation)' : '',
       p.overt ? 'Ouvert (*)' : '',
       '<span title="Warp Rating">Indice Warp</span> ' + (p.warpRating ?? '—'), 'Difficulté ' + (DIFFICULTES[p.difficulte]?.libelle ?? p.difficulte),
       'Portée ' + (LIBELLE_PORTEE[p.portee] ?? p.portee), 'Cible : ' + (p.cible ?? '—'), 'Durée : ' + (p.duree ?? '—') + (p.soutenu ? ' (soutenu)' : ''),
       p.degatsBase !== null && p.degatsBase !== undefined ? `dégâts ${p.degatsBase}${p.ajouteBonusFM ? ' + bonus de FM' : ''}${p.degatsMoinsDR ? ' − DR' : p.ajouteDR ? ' +DR' : ''}`
         : p.degatsTexte ? 'dégâts ' + esc(p.degatsTexte) : '',
       p.etats?.length ? 'États : ' + p.etats.map(e => LIBELLE_ETAT[e] ?? e).join(', ') : ''].filter(Boolean).join(' · ')
    )).join('') + '</ul></section>';
}

/** Véhicules (`VEHICULES_CATALOGUE`, Core/PL + MRG). */
function rendreVehicules() {
  const vehicules = VEHICULES_CATALOGUE;
  return '<section class="biblio-vehicules" data-onglet="vehicules"><p class="biblio-statut" role="status">' + plural(vehicules.length, 'véhicule') + '.</p><ul class="biblio-liste">' +
    vehicules.map(v => ligneCatalogue(v,
      [LIBELLE_TYPE_VEHICULE[v.type] ?? v.type, `armure ${v.armureAvant ?? 0}/${v.armureCote ?? 0} (avant/côté)`,
       'Vitesse ' + (LIBELLE_VITESSE_VEHICULE[v.vitesse] ?? v.vitesse), 'Taille ' + (LIBELLE_TAILLE[v.taille] ?? v.taille),
       'Équipage min ' + (v.equipageMin ?? 0) + ' · passagers max ' + (v.passagersMax ?? 0),
       v.livre ? v.livre + (v.page ? ' p. ' + v.page : '') : '',
       v.traits?.length ? 'Traits : ' + ecrireTraits(v.traits) : '',
       v.armes?.length ? 'Armes embarquées : ' + v.armes.map(a => a.nom ?? a.id).join(', ') : ''].filter(Boolean).join(' · ')
    )).join('') + '</ul></section>';
}

/** Munitions spéciales des 4 livres (`MUNITIONS_CATALOGUE`). */
function rendreMunitions() {
  return '<section class="biblio-munitions" data-onglet="munitions"><p class="biblio-statut" role="status">' + plural(MUNITIONS_CATALOGUE.length, 'munition') + '.</p><ul class="biblio-liste">' +
    MUNITIONS_CATALOGUE.map(m => ligneCatalogue(m,
      [m.degatsMod ? 'dégâts ' + (m.degatsMod > 0 ? '+' : '') + m.degatsMod : '', m.utiliseAvec ? 'Utilisable avec : ' + m.utiliseAvec : '',
       m.traits?.length ? 'Traits : ' + ecrireTraits(m.traits) : ''].filter(Boolean).join(' · ')
    )).join('') + '</ul></section>';
}

/** Modifications d'armes (Core p. 137, MRG) : `MODS_CATALOGUE`. */
function rendreMods() {
  return '<section class="biblio-mods" data-onglet="mods"><p class="biblio-statut" role="status">' + plural(MODS_CATALOGUE.length, 'modification') + '.</p><ul class="biblio-liste">' +
    MODS_CATALOGUE.map(m => ligneCatalogue(m,
      ['Catégorie : ' + (m.categorie ?? '—'), m.utiliseAvec ? 'Utilisable avec : ' + m.utiliseAvec : ''].filter(Boolean).join(' · ')
    )).join('') + '</ul></section>';
}

/** Talents sans XP (MRG, IPG, spécialisations Inquisition, familiers IPG) + augmétiques cyber-familier. */
function rendreTalents() {
  let html = '<section class="biblio-talents" data-onglet="talents">' +
    '<p class="biblio-statut" role="status">' + plural(TALENTS_CATALOGUE.length, 'talent') + ' sans XP (référence courte, décision MJ 26/11).</p><ul class="biblio-liste">' +
    TALENTS_CATALOGUE.map(t => ligneCatalogue(t,
      [t.categorie ? 'Catégorie : ' + t.categorie : '', t.competence ? 'Compétence : ' + t.competence : '',
       t.prerequis ? 'Prérequis : ' + t.prerequis : ''].filter(Boolean).join(' · ')
    )).join('') + '</ul>' +
    '<p class="biblio-statut" role="status">' + plural(AUGMETIQUES_CYBER_FAMILIER.length, 'augmétique') + ' de cyber-familier (IPG).</p><ul class="biblio-liste">' +
    AUGMETIQUES_CYBER_FAMILIER.map(a => ligneCatalogue(a, '')).join('') + '</ul></section>';
  return html;
}

// ---------------------------------------------------------------------------
// Entrée principale
// ---------------------------------------------------------------------------

/**
 * Sous-vue « Bibliothèque » : 8 onglets (Bestiaire 119 profils avec arbre, fil d'Ariane,
 * filtres livre / rôle / texte, fiche, copie en réserve et intention « Ajouter à la rencontre (N) » ;
 * Armurerie / Protections / Pouvoirs / Véhicules / Munitions / Mods / Talents sans XP en
 * référence courte, économie en affichage seul, coquilles du livre visibles).
 * `etat` = l'état de séance `{ reserve, rencontre, campagne }` ; `ui` = sélections mémorisées
 * (`ui.biblio`). Retourne une chaîne HTML (app.js, I32). Aucun DOM, aucune règle recodée.
 */
export function rendreBibliotheque(etat, ui = {}) {
  const biblio = etatBiblio(ui);
  let html = '<fieldset class="bibliotheque"><legend>Bibliothèque</legend>';
  html += '<nav class="biblio-onglets" aria-label="Onglets de la bibliothèque">' +
    ONGLETS_BIBLIOTHEQUE.map(o =>
      '<button type="button" data-action="biblio-onglet" data-onglet="' + esc(o.id) + '"' + (biblio.onglet === o.id ? ' class="actif" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(o.libelle) + '</button>'
    ).join('') + '</nav>';
  if (biblio.onglet === 'armes') html += rendreArmes(etat);
  else if (biblio.onglet === 'protections') html += rendreProtections();
  else if (biblio.onglet === 'pouvoirs') html += rendrePouvoirs();
  else if (biblio.onglet === 'vehicules') html += rendreVehicules();
  else if (biblio.onglet === 'munitions') html += rendreMunitions();
  else if (biblio.onglet === 'mods') html += rendreMods();
  else if (biblio.onglet === 'talents') html += rendreTalents();
  else html += rendreBestiaire(etat, biblio);
  return html + '</fieldset>';
}
