/**
 * Écran Préparer de Cthulhu : rencontre à composer et critères des filtres. Fonctions pures, sans DOM
 * (docs/specs/refonte-cthulhu/spec.md, lot 4) ; la grille et la barre de filtres viennent de js/ui/socle-ecran.js.
 */
import { participantCamp } from '../js/core/participant-camp.js';
import { esc } from '../js/ui/socle-jeu.js';

export const filtresVides = () => ({ profils: { texte: '', genre: '' }, armes: { texte: '', genre: '' } });

export const GENRES_PROFILS = [['', 'Tous'], ['PJ', 'Investigateurs'], ['PNJ', 'PNJ'], ['CREATURE', 'Créatures']];
export const GENRES_ARMES = [['', 'Toutes'], ['melee', 'Mêlée'], ['feu', 'À feu']];

/** Profils retenus pour la rencontre, dans l'ordre de la réserve ; une entrée dont le profil a disparu est ignorée. */
export const profilsChoisis = (profils, compo) => profils.filter(p => compo[p.id]?.n > 0).map(p => ({ ...compo[p.id], id: p.id, nom: p.nom, kind: p.kind, camp: p.camp }));

/** Case « La rencontre » : ce qui est choisi, un clic sur × le retire. */
export function choisisHtml(profils, compo) {
  const choisis = profilsChoisis(profils, compo);
  if (!choisis.length) return '<p class="rien"><small>Personne pour l’instant : cochez ou comptez dans la réserve.</small></p>';
  return choisis.map(c => `<span class="choisi camp-${esc(participantCamp({ camp: c.camp, kind: c.kind }))}">${c.kind === 'PJ' ? '' : `<b>${c.n} ×</b> `}${esc(c.nom)}${c.cachee ? ' <small>cachée</small>' : ''}
    <button type="button" data-retirer-compo="${esc(c.id)}" title="Retirer ${esc(c.nom)} de la rencontre" aria-label="Retirer ${esc(c.nom)} de la rencontre">×</button></span>`).join('');
}
