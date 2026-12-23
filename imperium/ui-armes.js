/**
 * Imperium Maledictum : choix d'écran des armes de l'Inquisition (IPG p. 77-93), rendu PUR en chaîne HTML, sans DOM.
 *
 * - Jouer : `rendreOptionsArme(arme, acteurId, cibleId, prefixe)` propose, pour l'arme choisie seulement, ce que le moteur ne peut pas
 *   deviner (munition chargée, vrai nom gravé, bonus de Force ou d'Agilité, première touche du jour, armure lourde) ;
 *   une arme sans effet n'affiche rien. `lireOptionsArme(valeurDe)` en fait les paramètres de l'attaque.
 * - Préparer : cases « Effets » et rubrique d'une arme, cases « Protections anti-Warp » d'un profil.
 *
 * Les ids des champs portent l'acteur et l'arme, et la cible quand le choix en dépend (vrai nom, première touche, armure
 * lourde) : un choix ne passe jamais à un autre combattant ni à une autre cible, et se retrouve au tour suivant.
 * Aucune règle ici : tout calcul est dans regles.js et rencontre.js. Un champ facultatif absent se lit comme vide.
 */
import { EFFETS_ARMES_INQUISITION, PROTECTIONS_INQUISITION_EFFETS, verifierMunition } from './regles.js';
import { MUNITIONS_INQUISITION } from './donnees/armes-inquisition.js';
import { PROTECTIONS_CATALOGUE } from './donnees/catalogue.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const aEffet = (arme, id) => (arme?.effets ?? []).some(e => e?.id === id);

/** Rubriques des tableaux d'armes à distance (Core p. 132-134, suppléments) ; elles disent quelles munitions vont dans l'arme. */
export const LIBELLE_FAMILLE = Object.freeze({
  arbalete: 'Arbalète', arc: 'Arc', bolter: 'Bolter', eclats: 'Éclats', flammes: 'Flammes', flechettes: 'Fléchettes', 'fusil-a-pompe': 'Fusil à pompe',
  fusee: 'Fusée', galvanique: 'Galvanique', graviton: 'Graviton', grenades: 'Grenades', impulsion: 'Impulsion', kroot: 'Kroot', lanceur: 'Lanceur',
  las: 'Laser', malefique: 'Maléfique', melta: 'Melta', omnissien: 'Omnissien', phosphore: 'Phosphore', plasma: 'Plasma',
  'projectiles-solides': 'Projectiles solides', radium: 'Radium', shuriken: 'Shuriken', specialisee: 'Spécialisée'
});

/** Effets qu'une arme peut porter (ceux des munitions et des protections ne se cochent pas sur une arme). */
export const EFFETS_D_ARME = Object.freeze(EFFETS_ARMES_INQUISITION.filter(e => !/^(munition|pieu|anti)-/.test(e.id)));

/** Armures anti-Warp à cocher (IPG p. 93) : les boucliers et champs de force se choisissent dans leurs listes. */
export const ARMURES_ANTI_WARP = Object.freeze(PROTECTIONS_CATALOGUE.filter(p =>
  PROTECTIONS_INQUISITION_EFFETS[p.id] && (p.bouclierRating ?? null) === null && (p.protection ?? null) === null));

// ---------------------------------------------------------------------------
// Jouer : options de l'arme choisie
// ---------------------------------------------------------------------------

export function rendreOptionsArme(arme, acteurId, cibleId, prefixe) {
  if (!arme) return '';
  const parCible = ['lourde', 'vrai-nom', 'premiere'];
  const attributs = option => 'id="' + esc([`${prefixe}-${option}`, acteurId, arme.id, ...(parCible.includes(option) ? [cibleId ?? ''] : [])].join('--')) + '" data-option-arme="' + option + '"';
  let html = '';
  if (arme.type === 'tir') {
    const psycannon = aEffet(arme, 'psycannon');
    const munitions = MUNITIONS_INQUISITION.filter(m => verifierMunition(arme, m.id).ok && !(psycannon && m.id === 'munitions-psybolt'));
    if (munitions.length || psycannon) {
      html += '<label>Munition <select ' + attributs('munition') + '>' +
        (psycannon ? '<option value="">Psybolt, d’origine (IPG p. 82)</option><option value="ordinaire">Ordinaires</option>' : '<option value="">Ordinaires</option>') +
        munitions.map(m => '<option value="' + esc(m.id) + '" title="' + esc(m.nomEn) + '">' + esc(m.nom) + ' (IPG p. ' + verifierMunition(arme, m.id).munition.page + ')</option>').join('') + '</select></label>';
    }
    if (aEffet(arme, 'graviton')) html += '<label><input type="checkbox" ' + attributs('lourde') + '> Cible en armure lourde (IPG p. 83)</label>';
    return html;
  }
  if (aEffet(arme, 'force-ou-agilite')) {
    html += '<label>Bonus aux dégâts <select ' + attributs('carac') + '><option value="">Le meilleur (IPG p. 79)</option><option value="F">Force</option><option value="Ag">Agilité</option></select></label>';
  }
  if (aEffet(arme, 'vrai-nom')) html += '<label><input type="checkbox" ' + attributs('vrai-nom') + '> Le vrai nom de ce démon est gravé (IPG p. 78)</label>';
  if (aEffet(arme, 'arme-null')) html += '<label><input type="checkbox" ' + attributs('premiere') + ' checked> Première touche du jour sur ce psyker (IPG p. 79)</label>';
  return html;
}

/** Paramètres de l'attaque : `valeurDe(option)` rend la valeur du champ, un booléen pour une case, ou null s'il n'est pas affiché. */
export function lireOptionsArme(valeurDe) {
  const params = {};
  const munition = valeurDe('munition');
  if (munition === 'ordinaire') params.munitionOrdinaire = true;
  else if (munition) params.munitionId = munition;
  if (valeurDe('lourde') === true) params.armureLourdeCible = true;
  if (valeurDe('carac')) params.caracDegats = valeurDe('carac');
  if (valeurDe('vrai-nom') === true) params.vraiNomGrave = true;
  if (valeurDe('premiere') === false) params.premiereToucheDuJour = false;
  return params;
}

// ---------------------------------------------------------------------------
// Préparer : formulaires
// ---------------------------------------------------------------------------

/** Rubrique et effets d'une arme, dans son formulaire (`famille`, `effets`). */
export function champsEffetsArme(arme) {
  return '<label>Rubrique (arme à distance) <select name="famille"><option value="">aucune</option>' +
    Object.entries(LIBELLE_FAMILLE).map(([id, lib]) => '<option value="' + id + '"' + (arme?.famille === id ? ' selected' : '') + '>' + lib + '</option>').join('') + '</select></label>' +
    '<fieldset><legend>Effets spéciaux (Core p. 128, IPG p. 77-84)</legend>' +
    EFFETS_D_ARME.map(e => '<label><input type="checkbox" name="effets" value="' + e.id + '"' + (aEffet(arme, e.id) ? ' checked' : '') + '> ' + esc(e.libelle) + ' (IPG p. ' + e.page + ')</label>').join('') +
    '</fieldset>';
}

/** Champs `famille` et `effets` saisis ; absents s'ils sont vides et que l'arme ne les avait pas. `arme` = l'arme lue avant la saisie. */
export function lireEffetsArme(arme, famille, coches) {
  const connus = arme?.effets ?? [];
  // Un effet que le formulaire ne propose pas est gardé tel quel
  const effets = [
    ...connus.filter(e => coches.includes(e.id) || !EFFETS_D_ARME.some(x => x.id === e.id)),
    ...EFFETS_D_ARME.filter(e => coches.includes(e.id) && !aEffet(arme, e.id)).map(e => ({ id: e.id, page: e.page }))
  ];
  return {
    ...(famille || arme?.famille !== undefined ? { famille } : {}),
    ...(effets.length || arme?.effets !== undefined ? { effets } : {})
  };
}

/** « Démon », dé d'armure et armures anti-Warp d'un profil, dans son formulaire (`demon`, `armureDes`, `protections`). */
export function champsWarpProfil(profil) {
  return '<fieldset><legend>Démon et protections anti-Warp</legend>' +
    '<label><input type="checkbox" name="demon"' + (profil?.demon === true ? ' checked' : '') + '> Démon (Core p. 351-354)</label>' +
    '<label>Dé d’armure de démon mineur <input type="text" name="armureDes" size="4" placeholder="1d5" value="' + esc(profil?.armureDes ?? '') + '"></label>' +
    ARMURES_ANTI_WARP.map(p => '<label title="' + esc(p.nomEn) + '"><input type="checkbox" name="protections" value="' + esc(p.id) + '"' +
      ((profil?.protections ?? []).includes(p.id) ? ' checked' : '') + '> ' + esc(p.nom) + ' (IPG p. 93)</label>').join('') +
    '</fieldset>';
}

/** Champs `demon`, `armureDes` et `protections` saisis ; absents s'ils sont vides et que le profil ne les avait pas. */
export function lireWarpProfil(profil, { demon, armureDes, protections }) {
  return {
    ...(demon || profil?.demon !== undefined ? { demon } : {}),
    ...(armureDes || profil?.armureDes !== undefined ? { armureDes } : {}),
    ...(protections.length || profil?.protections !== undefined ? { protections } : {})
  };
}
