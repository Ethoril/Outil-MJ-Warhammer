/**
 * Données de départ de L'Ombre du Seigneur Démon : la réserve de départ contient toutes les
 * créatures du bestiaire du livre de base (LDB p. 218-274, `donnees/bestiaire-ldb.js`).
 * Le MJ saisit ses PJ par les formulaires ; aucun PJ n'est prérempli.
 *
 * Les fiches du bestiaire sont des profils valides (`validerProfil` les accepte toutes) ; l'id de
 * chaque créature est tiré de son nom (`idDepuisNom` : « Gobelin » → 'gobelin', « Orc » → 'orc').
 */
import { creerReserve, ajouterProfil } from './profils.js';
import { BESTIAIRE_LDB } from './donnees/bestiaire-ldb.js';

/** Réserve prête à l'emploi : les 130 fiches du bestiaire du livre de base. */
export function reserveDeDepart() {
  let reserve = creerReserve();
  for (const creature of BESTIAIRE_LDB) reserve = ajouterProfil(reserve, creature);
  return reserve;
}
