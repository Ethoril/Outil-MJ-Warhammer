/**
 * Écran Préparer d’Imperium Maledictum : critères des filtres, profils choisis pour la rencontre, résumé des options de règles.
 * Fonctions pures, sans DOM (docs/specs/refonte-imperium/spec.md, lot 6), comme `cthulhu/ecran-preparer.js` ; la barre de filtres
 * et `appliquerFiltre` viennent de `js/ui/socle-ecran.js`. Aucune donnée de jeu inventée : les genres d’armes sont les types connus.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { esc } from '../js/ui/socle-jeu.js';

export const filtresVides = () => ({ profils: { texte: '', genre: '' }, armes: { texte: '', genre: '' } });

/** Libellés français des types d’arme (clés de `TYPES_ARME`, profils.js). */
export const LIBELLE_TYPE_ARME = Object.freeze({ melee: 'Mêlée', tir: 'Tir' });

/**
 * Genres de la réserve : Tous, PJ, PNJ. Les rôles de PNJ (Troupe, Élite, Chef) ne sont pas des genres : `appliquerFiltre` compare
 * un seul `data-genre` par ligne, et un PNJ ne peut pas être à la fois « PNJ » et « Élite » sans modifier le socle ; le rôle se cherche
 * au texte (« élite »).
 */
export const GENRES_PROFILS = [['', 'Tous'], ['PJ', 'PJ'], ['PNJ', 'PNJ']];
export const GENRES_ARMES = [['', 'Toutes'], ...Object.entries(LIBELLE_TYPE_ARME)];

export const genreDeProfil = p => p.kind;

/** Texte où cherche la barre de recherche : nom, source, rôle et type d’un profil ; nom, type, spécialisation, traits et source d’une arme. */
export const rechercheDeProfil = p => [p.nom, p.source, p.kind, p.role].filter(Boolean).join(' ');
export const rechercheDArme = a => [a.nom, LIBELLE_TYPE_ARME[a.type] ?? a.type, a.specialisation, ...(a.traits ?? []).map(t => t.id), a.source].filter(Boolean).join(' ');

/** Profils retenus pour la rencontre, dans l’ordre de la réserve ; une entrée dont le profil a disparu est ignorée. */
export const profilsChoisis = (profils, compo) => profils.filter(p => compo[p.id]?.n > 0).map(p => ({ ...compo[p.id], id: p.id, nom: p.nom, kind: p.kind, camp: p.camp }));

/** Case « La rencontre » : ce qui est choisi, avec le nombre et la zone de départ ; un clic sur × le retire. */
export function choisisHtml(profils, compo, zones) {
  const choisis = profilsChoisis(profils, compo);
  if (!choisis.length) return '<p class="rien"><small>Personne pour l’instant : cochez ou comptez dans la réserve.</small></p>';
  // Une zone supprimée retombe sur la première, comme `composer`.
  const zoneDe = c => zones.find(z => z.id === c.zoneId) ?? zones[0];
  return choisis.map(c => `<span class="choisi camp-${esc(participantCamp({ camp: c.camp, kind: c.kind }))}">${c.kind === 'PJ' ? '' : `<b>${c.n} ×</b> `}${esc(c.nom)}${zoneDe(c) ? ` <small>${esc(zoneDe(c).nom)}</small>` : ''}
    <button type="button" data-retirer-compo="${esc(c.id)}" title="Retirer ${esc(c.nom)} de la rencontre" aria-label="Retirer ${esc(c.nom)} de la rencontre">×</button></span>`).join('');
}

/** Combien d’options de règles (parmi `cles`) sont actives. */
export const nombreOptionsActives = (options, cles) => cles.filter(cle => options?.[cle]).length;

/** Résumé du repli « Options de règles » : de quoi savoir sans l’ouvrir si l’une d’elles change la règle. */
export const resumeOptions = (actives, total) => (actives ? `${actives} ${actives > 1 ? 'actives' : 'active'} sur ${total}` : 'aucune active');
