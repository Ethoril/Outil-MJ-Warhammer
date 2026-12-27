/**
 * Armes à recharger et armes qui s'enrayent de L'Ombre du Seigneur Démon (module pur).
 *
 * - Rechargement (LDB p. 102) : l'arme n'attaque que chargée ; la recharger est une action et prend une munition (p. 49).
 * - Enrayé (LDB p. 102) : total du jet d'attaque de 0 ou moins, puis 1d6, pair enrayée, impair elle explose (2d6 au tireur).
 * - Six-coups (LDB p. 94) : un pistolet qui ne s'enraye pas et tire six fois avant d'être rechargé.
 *
 * L'état vit dans `participant.armes`, par index d'attaque : `{ tirs, panne }`, `tirs` = coups partis depuis le dernier rechargement,
 * `panne` = 'enrayee' ou 'explosee'. Absent = arme chargée et en état : le livre ne dit pas si elle l'est au début du combat.
 * Compter ses munitions est une option du livre (p. 102) : l'outil ne les compte pas.
 */
import { ARMES_LDB } from './donnees/armes-ldb.js';

export const nomDArme = nom => String(nom ?? '').trim().toLowerCase().replaceAll('\'', '’');
const porte = (arme, propriete) => arme.proprietes.some(p => p.toLowerCase() === propriete);

const ARMES = [
  ...ARMES_LDB.filter(arme => porte(arme, 'rechargement')).map(arme => ({ nom: nomDArme(arme.nom), capacite: 1, enraye: porte(arme, 'enrayé') })),
  { nom: 'six-coups', capacite: 6, enraye: false }, // p. 94
];

/** `{ capacite, enraye }` d'une ligne d'attaque à distance dont le nom commence par celui d'une arme à recharger, `null` sinon. */
export function armeARecharger({ nom, type } = {}) {
  if (type !== 'distance') return null;
  const n = nomDArme(nom);
  return ARMES.find(arme => n === arme.nom || (n.startsWith(arme.nom) && /[\s,(]/.test(n[arme.nom.length]))) ?? null;
}

/** Armes à recharger d'un participant : `[{ attaque, nom, capacite, enraye, coups, panne }]`, `coups` = tirs possibles avant de recharger. */
export function armesARecharger(participant) {
  return (participant?.attaques ?? []).flatMap((ligne, attaque) => {
    const arme = armeARecharger(ligne);
    if (!arme) return [];
    const { tirs = 0, panne = null } = participant.armes?.[attaque] ?? {};
    return [{ attaque, nom: ligne.nom, capacite: arme.capacite, enraye: arme.enraye, coups: Math.max(0, arme.capacite - tirs), panne }];
  });
}
