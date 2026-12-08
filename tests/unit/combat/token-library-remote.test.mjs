// Vignettes de la bibliothèque de pions sur R2 (I-7 de la carte, choix du MJ du 08/12/2026) : adresse opaque + jeton quand le
// pack et le jeton sont connus, sinon l'adresse locale de la carte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { prepareRemoteLibrary, setRemoteLibraryToken, remoteLibrarySrc, resetRemoteLibrary, tokenPackOf } from '../../../js/core/token-library-remote.js';
import { libraryImageSrc } from '../../../js/core/token-image.js';

const BASE = 'https://cartes.ethoril.party/abc123/';
const registry = { version: 1, pions: { id: 'pions', baseUrl: BASE }, packs: [] };
const fetchOf = body => async () => new Response(JSON.stringify(body), { status: 200 });
// Règle de la carte (js/core/accesPacks.js, scripts/prepare-pack.mjs), recalculée ici à la main.
const opaque = path => createHash('sha256').update(`pions\n${path}`).digest('hex').slice(0, 24);
const LOUP = 'maps/tokens/bestiaire/loup.webp';

test('pack et jeton connus : vignette opaque sur R2, jeton en paramètre', async () => {
  resetRemoteLibrary();
  assert.equal(await prepareRemoteLibrary({ registryUrl: 'r.json', paths: [LOUP], fetchImpl: fetchOf(registry) }), true);
  setRemoteLibraryToken('jeton/1');
  assert.equal(remoteLibrarySrc(LOUP), `${BASE}${opaque('bestiaire/loup.webp')}.thumb.webp?t=jeton%2F1`);
  assert.equal(libraryImageSrc(LOUP), `${BASE}${opaque('bestiaire/loup.webp')}.thumb.webp?t=jeton%2F1`);
});

test('sans jeton, sans pack ou chemin inconnu : adresse locale de la carte', async () => {
  resetRemoteLibrary();
  await prepareRemoteLibrary({ registryUrl: 'r.json', paths: [LOUP], fetchImpl: fetchOf(registry) });
  assert.equal(libraryImageSrc(LOUP), '../rpg-map-display/maps/tokens/bestiaire/loup.webp', 'pas encore de jeton');
  setRemoteLibraryToken('j');
  assert.equal(libraryImageSrc('maps/tokens/autre.webp'), '../rpg-map-display/maps/tokens/autre.webp', 'chemin hors table');
  setRemoteLibraryToken(null);
  assert.equal(libraryImageSrc(LOUP), '../rpg-map-display/maps/tokens/bestiaire/loup.webp', 'déconnexion');
  resetRemoteLibrary();
  assert.equal(await prepareRemoteLibrary({ registryUrl: 'r.json', paths: [LOUP], fetchImpl: fetchOf({ version: 1, packs: [] }) }), false);
  setRemoteLibraryToken('j');
  assert.equal(libraryImageSrc(LOUP), '../rpg-map-display/maps/tokens/bestiaire/loup.webp', 'registre sans pack');
  assert.equal(await prepareRemoteLibrary({ registryUrl: 'r.json', paths: [LOUP], fetchImpl: async () => { throw new Error('réseau'); } }), false);
});

test('pack du registre : https, dossier terminé par « / », identifiant en minuscules', () => {
  assert.deepEqual(tokenPackOf(registry), registry.pions);
  for (const pions of [{ id: 'pions', baseUrl: 'http://x/p/' }, { id: 'pions', baseUrl: 'https://x/p' }, { id: 'P!', baseUrl: BASE }, null])
    assert.equal(tokenPackOf({ pions }), null, JSON.stringify(pions));
});
