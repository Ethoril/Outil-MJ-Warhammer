/**
 * Données de départ de L'Ombre du Seigneur Démon : la réserve de départ contient toutes les
 * créatures du livre de base (LDB p. 218-274) puis celles des suppléments (`donnees/bestiaire.js`).
 * Le MJ saisit ses PJ par les formulaires ; aucun PJ n'est prérempli.
 *
 * Les fiches du bestiaire sont des profils valides (`validerProfil` les accepte toutes) ; l'id de
 * chaque créature est tiré de son nom (`idDepuisNom` : « Gobelin » → 'gobelin', « Orc » → 'orc').
 */
import { creerReserve, ajouterProfil, normaliserProfil, validerProfil } from './profils.js';
import { BESTIAIRE } from './donnees/bestiaire.js';

/** Réserve prête à l'emploi : les 375 fiches des bestiaires (130 du livre de base, 245 des suppléments), sauf les
 * sept que le livre laisse incomplètes pour le moteur. */
export function reserveDeDepart() {
  let reserve = creerReserve();
  for (const creature of BESTIAIRE) {
    // fiche que le livre laisse incomplète pour le moteur (Santé non chiffrée, Gabarit hors table p. 37) :
    // elle reste en Bibliothèque, rien n'est inventé pour la faire entrer dans la réserve
    if (validerProfil(normaliserProfil(creature)).length) continue;
    reserve = ajouterProfil(reserve, creature);
  }
  return reserve;
}
