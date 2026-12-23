// Présentation pure (sans DOM) du module « L'Ombre du Seigneur Démon » : testable hors navigateur.

export const LIBELLE_LIVRE = { LDB: 'Livre de base', PHI: 'Philosophie occulte', VIC: 'Victimes du Seigneur Démon', SEC: 'Secrets du Seigneur Démon', CMP: 'Compagnon du Seigneur Démon', AT2: 'Atlas du Seigneur Démon vol. 2', ARC: 'Arcanes du Seigneur Démon', ATL: 'Atlas du Seigneur Démon', NEC: 'L’Appel du Nécromancien', TEM: 'Avis de tempête', EPR: 'L’Épreuve de la foi' };

// Échappement HTML commun aux trois jeux (js/ui/socle-jeu.js), réexporté pour les imports existants.
import { esc } from '../js/ui/socle-jeu.js';
export { esc };

/** « <Livre> p. <page> » d'une source (sort, créature…) ; vide sans page. Livre inconnu : son code, échappé. */
export const libelleSource = source =>
  source?.page ? `${LIBELLE_LIVRE[source.livre] ?? esc(source.livre)} p. ${source.page}` : '';

/**
 * Options du select d'ascendance. Un id absent du catalogue chargé reste sélectionné (option dédiée) :
 * sinon le formulaire le lirait comme vide et l'enregistrement l'effacerait.
 */
export function optionsAscendance(catalogue, choisie = '') {
  const inconnue = choisie && !catalogue.some(a => a.id === choisie)
    ? `<option value="${esc(choisie)}" selected>${esc(choisie)} (inconnue)</option>` : '';
  return `<option value="">aucune</option>${inconnue}${catalogue.map(a => `<option value="${esc(a.id)}"${a.id === choisie ? ' selected' : ''}>${esc(a.nom)} (p. ${a.page})</option>`).join('')}`;
}
