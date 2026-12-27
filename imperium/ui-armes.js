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
import { EFFETS_ARMES_INQUISITION, NUAGES_DE_ZONE, PROTECTIONS_INQUISITION_EFFETS, verifierMunition, viseUneZone, estLanceur, projectilesDuLanceur, armeChargee, CAPACITES_PROFIL, aCapacite } from './regles.js';
import { MUNITIONS_INQUISITION, TABLE_DAEMONBLADE_FEATURES, TABLE_DEFAUTS_DAEMONBLADE } from './donnees/armes-inquisition.js';
import { PROTECTIONS_CATALOGUE, ARMES_CATALOGUE } from './donnees/catalogue.js';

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
    // Core p. 130, 134 : un lanceur tire la grenade ou le missile chargé ; ici, ceux qui visent une créature (les autres : attaque d'une zone)
    if (estLanceur(arme)) {
      const munitions = projectilesDuLanceur(arme, ARMES_CATALOGUE).filter(m => !viseUneZone(armeChargee(arme, m)));
      return '<label>Munition chargée <select ' + attributs('projectile') + '><option value="">— à choisir (p. 130) —</option>' +
        munitions.map(m => '<option value="' + esc(m.id) + '">' + esc(m.nom) + '</option>').join('') + '</select></label>';
    }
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
  const projectile = projectileChoisi(valeurDe('projectile'));
  if (projectile) params.projectile = projectile;
  return params;
}

/** Grenade ou missile du catalogue choisi pour un lanceur (Core p. 130, 134) ; null si rien n'est choisi. */
export const projectileChoisi = id => (id ? ARMES_CATALOGUE[id] ?? null : null);

/** Munitions d'un lanceur qui visent une zone (Explosion, Core p. 124, 136). */
const projectilesDeZone = lanceur => projectilesDuLanceur(lanceur, ARMES_CATALOGUE).filter(m => viseUneZone(armeChargee(lanceur, m)));

/** Attaque d'une zone (Core p. 124, 134) de l'acteur courant ; vide s'il n'a aucune arme à Explosion ni lanceur à munition de zone. */
export function rendreAttaqueZone(r, acteur, superiorite) {
  const lanceurs = acteur.armes.map(id => r.armes[id]).filter(a => estLanceur(a) && projectilesDeZone(a).length);
  // Core p. 124 : un lance-flammes peut viser une zone (danger mineur) au lieu d'une créature
  const armes = [...acteur.armes.map(id => r.armes[id]).filter(a => viseUneZone(a) || (a?.type === 'tir' && (a.traits ?? []).some(t => t.id === 'flamer'))), ...lanceurs];
  if (!armes.length) return '';
  // Core p. 130 : le lanceur prend la grenade ou le missile chargé ; une liste par lanceur, le moteur refuse un mauvais choix
  const choixProjectile = lanceurs.length ? '<label>Munition du lanceur <select id="zone-projectile"><option value="">— à choisir (p. 130) —</option>' +
    lanceurs.map(l => '<optgroup label="' + esc(l.nom) + '">' + projectilesDeZone(l).map(m => '<option value="' + esc(m.id) + '">' + esc(m.nom) + '</option>').join('') + '</optgroup>').join('') +
    '</select></label>' : '';
  return '<fieldset class="action-zone"><legend>Attaque d’une zone (Explosion, Core p. 124)</legend>' +
    '<label>Arme <select id="zone-arme">' + armes.map(a => '<option value="' + esc(a.id) + '">' + esc(a.nom) + '</option>').join('') + '</select></label>' +
    choixProjectile +
    '<label>Zone visée <select id="zone-visee">' + r.zones.map(z => '<option value="' + esc(z.id) + '">' + esc(z.nom) + '</option>').join('') + '</select></label>' +
    '<label>Esquive <select id="zone-esquive"><option value="reaction">Chacun dépense sa Réaction</option><option value="aucune">Aucune</option></select></label>' +
    '<label>Contourner un couvert (Core p. 134) <select id="zone-couvert"><option value="">non</option><option value="leger">léger, Difficile</option><option value="moyen">moyen, Ardu</option><option value="lourd">lourd, Très ardu</option></select></label>' +
    (superiorite ? '<label><input type="checkbox" id="zone-superiorite"> Utiliser la supériorité</label>' : '') +
    '<label>Avantages <input type="number" min="0" max="5" id="zone-avantages" value="0"></label>' +
    '<label>Désavantages <input type="number" min="0" max="5" id="zone-desavantages" value="0"></label>' +
    '<span class="saisie-des" id="des-zone" data-zone-des="attaque-zone"></span>' +
    '<button type="button" id="attaquer-zone" class="principal">Attaquer la zone</button></fieldset>';
}

/** Mine cérébrale (IPG p. 89), proposée si l'arme est dans la rencontre. */
export function rendreMine(r, options) {
  if (!Object.values(r.armes ?? {}).some(a => aEffet(a, 'mine-cerebrale'))) return '';
  return '<fieldset class="outil-mine"><legend>Mine cérébrale (IPG p. 89)</legend>' +
    '<label>Qui la déclenche, ou est immobilisé en Lutte <select id="mine-cible">' + options + '</select></label>' +
    '<span class="saisie-des" id="des-mine" data-zone-des="mine-cerebrale"></span>' +
    '<button type="button" id="mine-declencher" class="principal">Déclencher la mine</button></fieldset>';
}

/** Décision en attente : quelqu'un vient d'entrer dans une zone qui l'affecte (IPG p. 78, 89-90). */
export function rendreEntreeZone(r, e) {
  const nom = r.participants.find(p => p.id === e.ids?.[0])?.nom ?? '';
  return '<p>' + esc(nom) + ' entre dans une zone qui l’affecte (arme Null, IPG p. 78 ; gaz, IPG p. 89-90).</p>' +
    '<span class="saisie-des" id="des-entree-zone" data-zone-des="entree-zone"></span>' +
    '<button type="button" id="entree-zone" class="principal">Résoudre l’entrée</button>';
}

/** Gaz présents dans une zone, avec leur durée et de quoi les dissiper. */
export function rendreNuages(zone) {
  return (zone.nuages ?? []).map(n => '<button type="button" class="badge etat" data-action="dissiper-nuage" data-id="' + esc(zone.id) + '" data-nuage="' + esc(n.id) +
    '" title="Mettre fin à cet effet (p. ' + NUAGES_DE_ZONE[n.id].page + ')">' + esc(NUAGES_DE_ZONE[n.id].nom) + ', ' + n.rounds + ' round(s) ✕</button>').join('');
}

/** Hallucinations, toxine et mine cérébrale d'un participant, avec de quoi y mettre fin. */
export function rendreEffetsTemporaires(p) {
  return (p.effetsTemporaires ?? []).map(e => '<button type="button" class="badge etat" data-action="terminer-effet" data-id="' + esc(p.id) + '" data-cle="' + esc(e.cle) +
    '" title="' + esc(e.effet) + ' Cliquer pour y mettre fin.">' + esc(e.nom) + ', ' + e.rounds + ' round(s) (' + esc(e.livre ?? 'IPG') + ' p. ' + e.page + ') ✕</button>').join('');
}

// ---------------------------------------------------------------------------
// Préparer : formulaires
// ---------------------------------------------------------------------------

/** Rubrique et effets d'une arme, dans son formulaire (`famille`, `effets`). */
export function champsEffetsArme(arme) {
  return '<label>Rubrique (arme à distance) <select name="famille"><option value="">aucune</option>' +
    Object.entries(LIBELLE_FAMILLE).map(([id, lib]) => '<option value="' + id + '"' + (arme?.famille === id ? ' selected' : '') + '>' + lib + '</option>').join('') + '</select></label>' +
    '<fieldset><legend>Effets spéciaux (Core p. 128, IPG p. 77-91, 134, Mechanicus Joueur p. 84)</legend>' +
    EFFETS_D_ARME.map(e => '<label><input type="checkbox" name="effets" value="' + e.id + '"' + (aEffet(arme, e.id) ? ' checked' : '') + '> ' + esc(e.libelle) + ' (' + esc(e.livre ?? 'IPG') + ' p. ' + e.page + ')</label>').join('') +
    '</fieldset>' +
    '<fieldset class="tirage-lame"><legend>Lame démoniaque : tirer ou cocher (IPG p. 80, 134)</legend>' +
    [['pouvoir', 'Pouvoir (1d100, p. 80)'], ['bizarrerie', 'Bizarrerie (1d100, p. 80)'], ['defaut', 'Défaut de fabrication (1d100, p. 134)']].map(([id, lib]) =>
      '<label>' + lib + ' <input type="number" class="d100-inline" id="demon-' + id + '" data-tirage-lame="' + id + '" data-champ-des="d100" data-des="d100" min="1" max="100" aria-label="' + lib + '"></label>').join('') +
    '<label class="large">Bizarrerie de la lame <input type="text" name="bizarrerie" value="' + esc(arme?.bizarrerie ?? '') + '"></label></fieldset>';
}

/**
 * Tirage d'une lame démoniaque (IPG p. 80, 134) : `colonne` = 'pouvoir', 'bizarrerie' ou 'defaut'. Rend
 * `{ coche, decoche }` (un pouvoir ou un défaut remplace le précédent) ou `{ bizarrerie }` ; null hors de 1-100.
 */
export function tirageLame(colonne, jet) {
  const table = colonne === 'defaut' ? TABLE_DEFAUTS_DAEMONBLADE : TABLE_DAEMONBLADE_FEATURES;
  const entree = table.find(x => Number.isInteger(jet) && jet >= x.min && jet <= x.max);
  if (!entree) return null;
  if (colonne === 'bizarrerie') return { bizarrerie: entree.quirk };
  return { coche: entree.effetId, decoche: table.map(x => x.effetId).filter(id => id !== entree.effetId) };
}

/** Champs `famille` et `effets` saisis ; absents s'ils sont vides et que l'arme ne les avait pas. `arme` = l'arme lue avant la saisie. */
export function lireEffetsArme(arme, famille, coches, bizarrerie = '') {
  const connus = arme?.effets ?? [];
  // Un effet que le formulaire ne propose pas est gardé tel quel
  const effets = [
    ...connus.filter(e => coches.includes(e.id) || !EFFETS_D_ARME.some(x => x.id === e.id)),
    ...EFFETS_D_ARME.filter(e => coches.includes(e.id) && !aEffet(arme, e.id)).map(e => ({ id: e.id, page: e.page }))
  ];
  return {
    ...(famille || arme?.famille !== undefined ? { famille } : {}),
    ...(effets.length || arme?.effets !== undefined ? { effets } : {}),
    ...(bizarrerie || arme?.bizarrerie !== undefined ? { bizarrerie } : {})
  };
}

/** Protection contre les gaz (Core p. 144 ; l'augmétique respiratoire, p. 153, se coche avec les augmétiques). */
const LIBELLE_PROTECTION_GAZ = Object.freeze({
  '': 'aucune', bouchons: 'Bouchons filtrants, +2 DR (Core p. 144)', respirateur: 'Masque à gaz ou armure scellée, protection complète (Core p. 144)'
});

/** « Démon », dé d'armure et armures anti-Warp d'un profil, dans son formulaire (`demon`, `armureDes`, `protections`). */
export function champsWarpProfil(profil) {
  return '<fieldset><legend>Démon et protections anti-Warp</legend>' +
    '<label><input type="checkbox" name="demon"' + (profil?.demon === true ? ' checked' : '') + '> Démon (Core p. 351-354)</label>' +
    '<label>Dé d’armure de démon mineur <input type="text" name="armureDes" size="4" placeholder="1d5" value="' + esc(profil?.armureDes ?? '') + '"></label>' +
    '<label><input type="checkbox" name="formeEphemere"' + (profil?.formeEphemere === true ? ' checked' : '') + '> Forme éphémère, immunité à Pénétrant et Déchirant (Core p. 353-354)</label>' +
    '<label>Protection contre les gaz <select name="protectionGaz">' + Object.entries(LIBELLE_PROTECTION_GAZ).map(([id, lib]) =>
      '<option value="' + id + '"' + ((profil?.protectionGaz ?? '') === id ? ' selected' : '') + '>' + lib + '</option>').join('') + '</select></label>' +
    ARMURES_ANTI_WARP.map(p => '<label title="' + esc(p.nomEn) + '"><input type="checkbox" name="protections" value="' + esc(p.id) + '"' +
      ((profil?.protections ?? []).includes(p.id) ? ' checked' : '') + '> ' + esc(p.nom) + ' (IPG p. 93)</label>').join('') +
    '</fieldset><fieldset><legend>Capacités appliquées par l’outil</legend>' +
    Object.entries(CAPACITES_PROFIL).map(([id, c]) => '<label title="' + esc(c.resume) + '"><input type="checkbox" name="capacites" value="' + id + '"' +
      (aCapacite(profil, id) ? ' checked' : '') + '> ' + esc(c.nom) + ' (p. ' + c.page + ')</label>').join('') +
    '</fieldset>';
}

/** Champs `demon`, `armureDes`, `capacites` et `protections` saisis ; absents s'ils sont vides et que le profil ne les avait pas. */
export function lireWarpProfil(profil, { demon, armureDes, protections, formeEphemere = false, protectionGaz = '', capacites = [] }) {
  return {
    ...(demon || profil?.demon !== undefined ? { demon } : {}),
    ...(armureDes || profil?.armureDes !== undefined ? { armureDes } : {}),
    ...(formeEphemere || profil?.formeEphemere !== undefined ? { formeEphemere } : {}),
    ...(protectionGaz || profil?.protectionGaz !== undefined ? { protectionGaz } : {}),
    ...(capacites.length || profil?.capacites !== undefined ? { capacites } : {}),
    ...(protections.length || profil?.protections !== undefined ? { protections } : {})
  };
}
