import { unsafeNumberPaths } from './sync-protocol.js';

/**
 * Racine distante bloquée par un entier trop grand pour Firebase (« maxretry » à chaque transaction, 11/12/2026) :
 * une transaction ne peut plus jamais l'emporter, car l'empreinte du navigateur ne correspond pas à celle du serveur.
 * On retire ces seules feuilles par une écriture ciblée (sans transaction), que les règles acceptent (révision
 * inchangée) ; elles n'ont aucun sens de jeu (bornes techniques). Renvoie les chemins retirés.
 */
export async function reparerNombresFirebase({ get, update, dbRef }) {
  const courant = (await get(dbRef)).val();
  const chemins = unsafeNumberPaths(courant);
  if (!chemins.length) return [];
  await update(dbRef, Object.fromEntries(chemins.map(chemin => [chemin, null])));
  return chemins;
}
