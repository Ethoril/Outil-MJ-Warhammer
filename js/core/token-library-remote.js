/**
 * Vignettes de la bibliothèque de pions servies depuis R2 (Map Display, QUESTIONS-EN-ATTENTE I-7, choix du MJ du 08/12/2026).
 * Les images ont quitté le dépôt de la carte : elles vivent dans un bucket derrière un Worker qui exige le jeton Firebase d'un
 * compte autorisé, porté par le paramètre d'URL `t` (`<img>` n'envoie pas d'en-tête). Le chemin clair `maps/tokens/…` reste
 * partout (profils, contrat de liaison §6) ; seule l'adresse affichée change :
 *   `<baseUrl><opaque>.thumb.webp?t=<jeton>`, où `<opaque>` = 24 premiers hexadécimaux de SHA-256(`<id du pack>\n<chemin>`),
 * la règle de `js/core/accesPacks.js` de la carte. Le pack (identifiant, dossier) vient du registre publié par la carte,
 * `maps/catalog-sources.json`, champ `pions`.
 * Tant que le pack ou le jeton manque (hors connexion, compte non connecté, registre illisible), `remoteLibrarySrc` rend `null`
 * et l'outil garde l'adresse locale de la carte (dépôts voisins sur le poste du MJ). Module sans DOM ni Firebase.
 */
const PREFIX = 'maps/tokens/';
const OPAQUE_LENGTH = 24;
const THUMB_SUFFIX = '.thumb.webp';

let state = { pack: null, opaques: new Map(), token: null };

/** Chemin opaque d'une image de la bibliothèque (même règle que la carte). */
export async function opaqueIdOf(packId, path, subtle = globalThis.crypto.subtle) {
  const digest = new Uint8Array(await subtle.digest('SHA-256', new TextEncoder().encode(`${packId}\n${path}`)));
  return Array.from(digest, b => b.toString(16).padStart(2, '0')).join('').slice(0, OPAQUE_LENGTH);
}

/** Pack de pions du registre de la carte, ou `null` (absent ou invalide : rien ne part vers R2). */
export function tokenPackOf(registry) {
  const pack = registry?.pions;
  if (!pack || typeof pack.id !== 'string' || !/^[a-z0-9-]+$/.test(pack.id)) return null;
  if (typeof pack.baseUrl !== 'string' || !/^https:\/\/[^/?#]+\/[^?#]*\/$/i.test(pack.baseUrl)) return null;
  return { id: pack.id, baseUrl: pack.baseUrl };
}

/**
 * Lit le registre de la carte et calcule les chemins opaques des images connues (`paths`, chemins `maps/tokens/…` déjà
 * valides). Un échec laisse l'outil sur ses adresses locales.
 */
export async function prepareRemoteLibrary({ registryUrl, paths, fetchImpl = globalThis.fetch }) {
  try {
    const response = await fetchImpl(registryUrl, { cache: 'no-cache' });
    const pack = response.ok ? tokenPackOf(await response.json()) : null;
    if (!pack) return false;
    const opaques = new Map();
    for (const path of paths) if (path.startsWith(PREFIX)) opaques.set(path, await opaqueIdOf(pack.id, path.slice(PREFIX.length)));
    state = { ...state, pack, opaques };
    return true;
  } catch {
    return false;
  }
}

/** Jeton Firebase courant du compte connecté (`null` à la déconnexion). */
export function setRemoteLibraryToken(token) {
  state = { ...state, token: typeof token === 'string' && token ? token : null };
}

/** Adresse de la vignette sur R2 d'un chemin de bibliothèque, ou `null` (pack, jeton ou chemin inconnu). */
export function remoteLibrarySrc(path) {
  const opaque = state.pack && state.token ? state.opaques.get(path) : undefined;
  return opaque ? `${state.pack.baseUrl}${opaque}${THUMB_SUFFIX}?t=${encodeURIComponent(state.token)}` : null;
}

/** Remise à zéro, pour les tests. */
export function resetRemoteLibrary() {
  state = { pack: null, opaques: new Map(), token: null };
}
