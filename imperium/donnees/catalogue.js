/**
 * Catalogue agrégé d'Imperium Maledictum (lot I29) : rassemble toutes les données des livres
 * (I14-I26, R1-R3, Q1-Q3, Q8) en un seul module, sans inventer aucune valeur : chaque entrée
 * provient telle quelle d'un fichier de `imperium/donnees/` et cite sa page imprimée dans
 * son champ `source` (page du PDF = page imprimée, décalage 0). Yards = mètres, même valeur.
 *
 * Agrégats : `POUVOIRS_CATALOGUE` (91 pouvoirs), `ARMES_CATALOGUE` (armurerie complète),
 * `PROTECTIONS_CATALOGUE` (armures, boucliers, champs de force, augmétiques, équipements,
 * artefacts, stimulants), `VEHICULES_CATALOGUE` (Core/PL + Macharian), `BESTIAIRE_CATALOGUE`
 * (119 profils, variantes conservées sans écrasement) et `DOSSIERS_BESTIAIRE` (arborescence
 * construite avec le module commun `js/core/bestiary-folder-tree.js`, comme Warhammer).
 *
 * Le livre d'un profil se déduit du préfixe de son `dossier` (« Livre / Sous-dossier ») :
 * aucun champ `livre` n'est ajouté aux profils. Les munitions, modifications d'armes et les
 * tables IPG restent des exports séparés de leurs fichiers d'origine.
 *
 * Module pur, sans DOM : il importe le chapeau, les profils et tous les fichiers de données du dossier. Aucune base ni clé de
 * sauvegarde n'est lue ni écrite ici.
 */
import { createFolderIndex, isWithinFolder } from '../../js/core/bestiary-folder-tree.js';
import { ajouterArme, ajouterProfil } from '../profils.js';
import { ARMES_CORE } from './armes-core.js';
import { ARMES_MECHANICUS } from './armes-mechanicus.js';
import { ARMES_MACHARIAN } from './armes-macharian.js';
import { ARMES_INQUISITION, ARMES_DIGITALES } from './armes-inquisition.js';
import { ARMES_BESTIAIRE_CORE_1, BESTIAIRE_CORE_1 } from './bestiaire-core-1.js';
import { ARMES_BESTIAIRE_CORE_2, BESTIAIRE_CORE_2 } from './bestiaire-core-2.js';
import { ARMES_BESTIAIRE_CORE_3, BESTIAIRE_CORE_3 } from './bestiaire-core-3.js';
import { BESTIAIRE_CORE_VARIANTES } from './bestiaire-core-variantes.js';
import { ARMES_BESTIAIRE_CORE_4, BESTIAIRE_CORE_4 } from './bestiaire-core-4.js';
import { ARMES_BESTIAIRE_MECHANICUS_JOUEUR, BESTIAIRE_MECHANICUS_JOUEUR } from './bestiaire-mechanicus-joueur.js';
import { ARMES_BESTIAIRE_MECHANICUS_MJ, BESTIAIRE_MECHANICUS_MJ } from './bestiaire-mechanicus-mj.js';
import { ARMES_BESTIAIRE_MACHARIAN, BESTIAIRE_MACHARIAN } from './bestiaire-macharian.js';
import { ARMES_BESTIAIRE_INQUISITION_JOUEUR, BESTIAIRE_INQUISITION_JOUEUR } from './bestiaire-inquisition-joueur.js';
import { ARMES_BESTIAIRE_INQUISITION_MJ, BESTIAIRE_INQUISITION_MJ } from './bestiaire-inquisition-mj.js';
import { POUVOIRS_CORE_1 } from './pouvoirs-core-1.js';
import { POUVOIRS_CORE_2 } from './pouvoirs-core-2.js';
import { POUVOIRS_INQUISITION } from './pouvoirs-inquisition.js';
import { ARMURES_CORE, CHAMPS_FORCE_CORE, AUGMETIQUES_CORE, EQUIPEMENTS_CORE } from './protections-core.js';
import {
  ARMURES_MECHANICUS, AUGMETIQUES_MECHANICUS, EQUIPEMENTS_ET_MODS_MECHANICUS, ARTEFACTS_MECHANICUS_MJ
} from './protections-mechanicus.js';
import {
  ARMURES_MACHARIAN, MODIFICATIONS_ARMURES_MACHARIAN, AUGMETIQUES_MACHARIAN, EQUIPEMENTS_MACHARIAN
} from './protections-macharian.js';
import {
  ARMURES_INQUISITION, CHAMPS_FORCE_INQUISITION, EQUIPEMENTS_INQUISITION, AUGMETIQUES_INQUISITION, STIMULANTS_COMBAT_GLAND
} from './protections-inquisition.js';
import { VEHICULES_CATALOGUE as VEHICULES_CORE_PL } from './vehicules.js';
import { VEHICULES_MACHARIAN } from './vehicules-macharian.js';
import { ARMES_DEPART } from '../donnees-depart.js';

// ---------------------------------------------------------------------------
// Pouvoirs psychiques : 41 + 30 (Core) + 20 (Inquisition) = 91, ids sans collision
// ---------------------------------------------------------------------------

export const POUVOIRS_CATALOGUE = Object.freeze([...POUVOIRS_CORE_1, ...POUVOIRS_CORE_2, ...POUVOIRS_INQUISITION]);

// ---------------------------------------------------------------------------
// Armes : priorité au Core, `ARMES_DEPART` en complément (ses clés communes sont
// celles du Core) ; les armes de bestiaire complètent ensuite, sans écraser le Core.
// ---------------------------------------------------------------------------

const GROUPES_ARMES = [
  ARMES_CORE, ARMES_MECHANICUS, ARMES_MACHARIAN, ARMES_INQUISITION, ARMES_DIGITALES,
  ARMES_BESTIAIRE_CORE_1, ARMES_BESTIAIRE_CORE_2, ARMES_BESTIAIRE_CORE_3, ARMES_BESTIAIRE_CORE_4,
  ARMES_BESTIAIRE_MECHANICUS_JOUEUR, ARMES_BESTIAIRE_MECHANICUS_MJ, ARMES_BESTIAIRE_MACHARIAN,
  ARMES_BESTIAIRE_INQUISITION_JOUEUR, ARMES_BESTIAIRE_INQUISITION_MJ,
  ARMES_DEPART
];

/** Armurerie agrégée, indexée par id : la première occurrence gagne (Core avant `ARMES_DEPART`). */
export const ARMES_CATALOGUE = Object.freeze(Object.fromEntries((() => {
  const fusion = new Map();
  for (const groupe of GROUPES_ARMES) for (const [id, arme] of Object.entries(groupe)) if (!fusion.has(id)) fusion.set(id, arme);
  return fusion;
})()));

/** Arme du catalogue par id, ou null. Cherche dans tous les fichiers (7 profils renvoient à un autre). */
export const trouverArmeCatalogue = id => ARMES_CATALOGUE[id] ?? null;

// ---------------------------------------------------------------------------
// Protections : armures, champs de force, augmétiques, équipements, artefacts,
// modifications d'armures Macharian et stimulants. Dédoublonnées par id (les 4
// protections MJ partagées entre armures Mechanicus et artefacts MJ n'en font
// qu'une) ; les deux « Grav Chute » (Core et MRG) ont des ids distincts et restent
// toutes les deux présentes.
// ---------------------------------------------------------------------------

const GROUPES_PROTECTIONS = [
  ARMURES_CORE, CHAMPS_FORCE_CORE, AUGMETIQUES_CORE, EQUIPEMENTS_CORE,
  ARMURES_MECHANICUS, AUGMETIQUES_MECHANICUS, EQUIPEMENTS_ET_MODS_MECHANICUS, ARTEFACTS_MECHANICUS_MJ,
  ARMURES_MACHARIAN, MODIFICATIONS_ARMURES_MACHARIAN, AUGMETIQUES_MACHARIAN, EQUIPEMENTS_MACHARIAN,
  ARMURES_INQUISITION, CHAMPS_FORCE_INQUISITION, EQUIPEMENTS_INQUISITION, AUGMETIQUES_INQUISITION, STIMULANTS_COMBAT_GLAND
];

/** Protections agrégées, dédoublonnées par id (première occurrence gagnante), dans l'ordre des livres. */
export const PROTECTIONS_CATALOGUE = Object.freeze((() => {
  const vus = new Set();
  const out = [];
  for (const groupe of GROUPES_PROTECTIONS) {
    for (const protection of groupe) {
      const id = protection?.id ?? null;
      if (id === null || vus.has(id)) continue;
      vus.add(id);
      out.push(protection);
    }
  }
  return out;
})());

// ---------------------------------------------------------------------------
// Véhicules : Core/PL + Macharian (R3)
// ---------------------------------------------------------------------------

export const VEHICULES_CATALOGUE = Object.freeze([...VEHICULES_CORE_PL, ...VEHICULES_MACHARIAN]);

// ---------------------------------------------------------------------------
// Bestiaire : les 119 profils des 6 livres, variantes conservées telles quelles
// ---------------------------------------------------------------------------

export const BESTIAIRE_CATALOGUE = Object.freeze([
  ...BESTIAIRE_CORE_1, ...BESTIAIRE_CORE_2, ...BESTIAIRE_CORE_3, ...BESTIAIRE_CORE_4,
  ...BESTIAIRE_CORE_VARIANTES,
  ...BESTIAIRE_MECHANICUS_JOUEUR, ...BESTIAIRE_MECHANICUS_MJ, ...BESTIAIRE_MACHARIAN,
  ...BESTIAIRE_INQUISITION_JOUEUR, ...BESTIAIRE_INQUISITION_MJ
]);


// ---------------------------------------------------------------------------
// Dossiers du bestiaire : arborescence construite depuis les chemins `dossier`
// (« Livre / Sous-dossier »), passée à `createFolderIndex` (module commun du
// chapeau, déjà utilisé par Warhammer). Les ids de dossiers utilisent « / » comme
// séparateur, comme l'attend `isWithinFolder`.
// ---------------------------------------------------------------------------

const SEPARATEUR_DOSSIER = ' / ';

/** Livre d'un profil : préfixe de son `dossier` (« Livre de base / X » -> « Livre de base »). */
export const livreDeProfil = profil => String(profil?.dossier ?? '').split(SEPARATEUR_DOSSIER)[0]?.trim() || 'Livre de base';

/** id de dossier d'un profil : « Livre / Sous-dossier » -> « Livre/Sous-dossier » (séparateur « / »). */
export const idDossierDe = profil => String(profil?.dossier ?? '').split(SEPARATEUR_DOSSIER).map(s => s.trim()).filter(Boolean).join('/');

/** Les 6 livres du bestiaire, déduits du préfixe de `dossier`. */
export const LIVRES_BESTIAIRE = Object.freeze([...new Set(BESTIAIRE_CATALOGUE.map(p => livreDeProfil(p)))]);

/** Liste brute attendue par `createFolderIndex` : [{ id, parent, label, profiles: [ids] }]. */
function construireDossiersBruts(profils) {
  const dossiers = new Map();
  const assurer = chemin => {
    if (dossiers.has(chemin)) return;
    const segments = chemin.split('/');
    const parent = segments.length > 1 ? segments.slice(0, -1).join('/') : null;
    dossiers.set(chemin, { id: chemin, parent, label: segments.at(-1), profiles: [] });
    if (parent !== null) assurer(parent);
  };
  for (const profil of profils) {
    const id = idDossierDe(profil);
    if (!id) continue;
    assurer(id);
    dossiers.get(id).profiles.push(profil.id);
  }
  return [...dossiers.values()];
}

/** Index des dossiers du bestiaire (`createFolderIndex`), pour `filterByFolder` et `folderView`. */
export const DOSSIERS_BESTIAIRE = Object.freeze(createFolderIndex(construireDossiersBruts(BESTIAIRE_CATALOGUE)));

// ---------------------------------------------------------------------------
// Filtrage du bestiaire
// ---------------------------------------------------------------------------

const enMinusculesSansAccents = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Filtre les 119 profils : `livre` (préfixe de dossier), `role` ('troupe' | 'elite' | 'chef'),
 * `texte` (recherche plein texte, insensible aux accents et à la casse, dans nom, nom anglais,
 * id, traits, notes et source) et `dossier` (dossier ou sous-dossier, séparateur « / » ou «  /  »).
 * Un critère absent ou vide ne filtre rien.
 */
export function filtrerBestiaire({ livre = null, role = null, texte = '', dossier = null } = {}) {
  let profils = BESTIAIRE_CATALOGUE;
  if (livre) profils = profils.filter(p => livreDeProfil(p) === livre);
  if (role) profils = profils.filter(p => (p.role ?? null) === role);
  const mot = enMinusculesSansAccents(texte).trim();
  if (mot) {
    profils = profils.filter(p => enMinusculesSansAccents([p.nom, p.nomEn, p.id, p.dossier, p.traitsTexte, p.notes, p.source].join(' ')).includes(mot));
  }
  if (dossier) {
    const scope = String(dossier).split(SEPARATEUR_DOSSIER).map(s => s.trim()).filter(Boolean).join('/');
    profils = profils.filter(p => isWithinFolder(idDossierDe(p), scope));
  }
  return profils;
}

// ---------------------------------------------------------------------------
// Copie vers la réserve (le MJ garde la main : rien n'est écrasé ni dupliqué)
// ---------------------------------------------------------------------------

/**
 * Copie un profil du bestiaire dans la réserve : les armes manquantes du profil y sont
 * ajoutées proprement (cherchées dans tous les fichiers du catalogue, pas seulement celui
 * du profil), puis le profil y est ajouté s'il n'y figure pas déjà (un profil existant —
 * ex. `ganger`, présent dans les PNJ de départ et dans le Core — n'est ni écrasé ni
 * dupliqué). Rend `{ reserve, profil }` : la nouvelle réserve et le profil du catalogue.
 */
export function copierProfilPourReserve(id, reserve) {
  const profil = BESTIAIRE_CATALOGUE.find(p => p.id === id) ?? null;
  if (!profil) throw new RangeError(`Profil de bestiaire introuvable : « ${id} ».`);
  let nouvelle = reserve;
  for (const idArme of profil.armes ?? []) {
    if (nouvelle.armes[idArme]) continue;
    const arme = trouverArmeCatalogue(idArme);
    if (!arme) throw new RangeError(`L'arme « ${idArme} » du profil « ${profil.nom} » est introuvable dans le catalogue.`);
    nouvelle = ajouterArme(nouvelle, arme);
  }
  if (!nouvelle.profils.some(p => p.id === profil.id)) nouvelle = ajouterProfil(nouvelle, profil);
  return { reserve: nouvelle, profil };
}

/**
 * Importe le catalogue complet dans la réserve, sans écraser les créations du MJ :
 * une arme ou un profil dont l'id existe déjà en réserve est laissé tel quel (jamais
 * dupliqué, jamais remplacé). Rend la nouvelle réserve.
 */
export function importerCatalogueCompletDansReserve(reserve) {
  let nouvelle = reserve;
  for (const arme of Object.values(ARMES_CATALOGUE)) {
    if (!nouvelle.armes[arme.id]) nouvelle = ajouterArme(nouvelle, arme);
  }
  for (const profil of BESTIAIRE_CATALOGUE) {
    if (!nouvelle.profils.some(p => p.id === profil.id)) nouvelle = ajouterProfil(nouvelle, profil);
  }
  return nouvelle;
}

/** Ajoute à `objet` les champs facultatifs `cles` qu'il n'a pas, lus dans l'entrée du catalogue de même id et même nom. */
function completerChamps(objet, modele, cles) {
  if (!modele || modele.nom !== objet.nom) return objet;
  const ajouts = Object.fromEntries(cles.filter(c => objet[c] === undefined && modele[c] !== undefined).map(c => [c, modele[c]]));
  return Object.keys(ajouts).length ? { ...objet, ...ajouts } : objet;
}

/** Tir rapide copié sans rang (carabine laser avant le 27/12/2026) : le rang du catalogue. Un rang présent est gardé. */
function completerRangTirRapide(arme) {
  const sansRang = t => t?.id === 'rapid-fire' && !(Number(t.valeur) > 0);
  const modele = ARMES_CATALOGUE[arme.id], rang = modele?.nom === arme.nom ? modele.traits?.find(t => t.id === 'rapid-fire')?.valeur : null;
  return rang && Array.isArray(arme.traits) && arme.traits.some(sansRang) ? { ...arme, traits: arme.traits.map(t => (sansRang(t) ? { ...t, valeur: rang } : t)) } : arme;
}

/** Arme telle que l'outil la lit : `famille`, `effets` et rang du Tir rapide absents d'une copie ancienne viennent du catalogue. */
export const completerArme = arme => completerRangTirRapide(completerChamps(arme, ARMES_CATALOGUE[arme.id], ['famille', 'effets']));

/** Même chose sans `famille` : arme d'une rencontre en cours, relue (seance.js). */
export const completerEffetsArme = arme => completerRangTirRapide(completerChamps(arme, ARMES_CATALOGUE[arme.id], ['effets']));

/** Bouclier choisi avant que la fiche garde son id : retrouvé par son nom et sa valeur (IPG p. 92-93). */
function completerBouclier(profil) {
  const b = profil.bouclier;
  const modele = b && b.id === undefined ? PROTECTIONS_CATALOGUE.find(x => x.nom === b.nom && x.bouclierRating === b.rating) : null;
  return modele ? { ...profil, bouclier: { ...b, id: modele.id } } : profil;
}

/** Rosarius d'un profil du catalogue copié avant le 27/12/2026 : le champ sans flash du profil (choix du MJ, Core p. 332). */
function completerRosarius(profil) {
  const modele = profil.champForce?.id === 'rosarius' ? BESTIAIRE_CATALOGUE.find(p => p.id === profil.id && p.nom === profil.nom)?.champForce : null;
  return modele && modele.nom === profil.champForce.nom && modele.id !== 'rosarius' ? { ...profil, champForce: { ...profil.champForce, id: modele.id } } : profil;
}

/** Profil tel que l'outil le lit : `demon`, `armureDes`, `formeEphemere` et `capacites` absents d'une copie ancienne viennent du bestiaire. */
export const completerProfil = profil => completerRosarius(completerBouclier(
  completerChamps(profil, BESTIAIRE_CATALOGUE.find(p => p.id === profil.id), ['demon', 'armureDes', 'formeEphemere', 'capacites'])));

/**
 * Réserve lue au moment de composer une rencontre : les copies du catalogue faites avant l'arrivée de ces champs
 * facultatifs les retrouvent, sans que la réserve sauvegardée soit réécrite. Une clé présente, même vide, est gardée
 * (choix du MJ) ; une création du MJ, ou une copie renommée, reste telle quelle.
 */
export const completerReserve = reserve => ({
  ...reserve,
  armes: Object.fromEntries(Object.entries(reserve.armes).map(([id, arme]) => [id, completerArme(arme)])),
  profils: reserve.profils.map(completerProfil)
});

// ---------------------------------------------------------------------------
// Alias d'armes connus (suivi VERIF-I23) : plusieurs ids désignent la même arme
// selon le livre (ex. `servoclaw` Core p. 323, `servo-claw` IPG, `griffe-serviteur`
// données de départ, `griffe-servo-mrg` MRG). Aucun id présent dans des
// sauvegardes v1 n'est renommé ici : la fusion est laissée au MJ.
// ---------------------------------------------------------------------------

export const ALIAS_ARMES = Object.freeze([
  Object.freeze(['griffes-warp', 'griffes-du-warp']),
  Object.freeze(['mains-nues-citoyen', 'poings-citoyen']),
  Object.freeze(['servoclaw', 'servo-claw', 'griffe-serviteur', 'griffe-servo-mrg']),
  Object.freeze(['coup-de-crane', 'skull-bash'])
]);
