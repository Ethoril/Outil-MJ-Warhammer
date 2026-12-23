// Plus de mode invité (10/12/2026) : l'outil n'apparaît que sur un compte ouvert. Les tests navigateur qui ne portent pas
// sur la connexion remplacent l'adaptateur Firebase par un compte factice (sans session v3 : l'outil s'ouvre aussitôt et
// garde le contexte local du démarrage, comme les autres bouchons de `js/core/sync.js`).
export const SYNC_COMPTE_FACTICE = `export const firebaseReady = () => true;
export function initFirebaseSync(onConnected, onStatus = () => {}) {
  onStatus('connected');
  onConnected({ dbRef: 'compte-factice', onValue() {}, update() { return Promise.resolve(); } });
}`;

/** `target` : contexte ou page Playwright. */
export function routeCompteConnecte(target) {
  return target.route('**/js/core/sync.js*', route => route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: SYNC_COMPTE_FACTICE }));
}

// Cthulhu, Imperium et L'Ombre : porte de connexion tenue pour ouverte (compte factice), écran masqué.
export const CONNEXION_REQUISE_FACTICE = `export const TEXTES_CONNEXION = Object.freeze({});
export function exigerConnexion(ecran = document.getElementById('ecran-connexion')) {
  if (ecran) ecran.hidden = true;
  return Promise.resolve({ uid: 'compte-factice' });
}`;

/** Sans dépôt en ligne : les jeux s'ouvrent sans synchronisation (tests/synchro-jeux.browser.mjs pose le sien). */
export const DEPOT_JEUX_FACTICE = 'export const ouvrirDepot = async () => null;';

/** Les bouchons : synchro de Warhammer, porte et dépôt en ligne des autres jeux. */
export async function routeComptesConnectes(target) {
  await routeCompteConnecte(target);
  await target.route('**/js/core/connexion-requise.js*', route => route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: CONNEXION_REQUISE_FACTICE }));
  await target.route('**/js/core/depot-jeux.js*', route => route.fulfill({ contentType: 'text/javascript; charset=utf-8', body: DEPOT_JEUX_FACTICE }));
}
