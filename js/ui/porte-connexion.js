// Porte de connexion de Warhammer (10/12/2026) : plus de mode invité. L'outil ne s'ouvre que sur un compte Google connecté,
// une fois ce compte lu ; sans compte, seul l'écran de connexion est visible. Sans DOM réel : testable seul.

export const MESSAGES_PORTE = Object.freeze({
  connexion: 'Connectez-vous avec votre compte Google pour ouvrir l’outil.',
  sdk: 'La connexion au compte n’a pas pu démarrer. Vérifiez le réseau, puis réessayez.',
  hydratation: 'Le compte est connecté, mais sa sauvegarde locale n’a pas pu être lue : l’outil ne s’ouvre pas en lecture seule.'
});

/**
 * Décision à la réception de `context:ready` (émis par Store.switchContext) : 'ouvrir' quand le
 * compte demandé a été lu, 'hydratation-echouee' quand sa lecture a échoué (l’outil ne doit pas
 * s’ouvrir en lecture seule, audit 2.1), 'ignorer' hors compte.
 */
export function decisionPorteContextReady({ contextId, ok } = {}) {
  if (typeof contextId !== 'string' || !contextId.startsWith('account:')) return 'ignorer';
  return ok === false ? 'hydratation-echouee' : 'ouvrir';
}

/**
 * @param {{ loginScreen?: any, appContent?: any, statusEl?: any, loginButton?: any, retryButton?: any,
 *   onOpen?: () => void, onClose?: () => void }} elements
 * `onOpen` s'exécute une seule fois, à la première ouverture du compte ; `onClose` quand un compte ouvert se déconnecte.
 */
export function createPorteConnexion({ loginScreen = null, appContent = null, statusEl = null, loginButton = null, retryButton = null, onOpen = () => {}, onClose = () => {} } = {}) {
  let ouvert = false;
  const montrerEcran = (message, { connexion = false, reessayer = false } = {}) => {
    if (loginScreen) loginScreen.style.display = 'flex';
    if (appContent) appContent.style.display = 'none';
    if (statusEl && message) statusEl.textContent = message;
    if (loginButton) loginButton.hidden = !connexion;
    if (retryButton) retryButton.hidden = !reessayer;
  };
  return {
    /** Aucun compte : l'écran de connexion et son bouton, rien de l'outil. Un compte déjà ouvert qui se ferme appelle `onClose`. */
    deconnecte() {
      montrerEcran(MESSAGES_PORTE.connexion, { connexion: true });
      if (ouvert) { ouvert = false; onClose(); }
    },
    /** Le SDK du compte n'a pas démarré : rien de l'outil, un bouton pour recharger. */
    indisponible() {
      if (ouvert) return;
      montrerEcran(MESSAGES_PORTE.sdk, { reessayer: true });
    },
    /** Le compte est authentifié mais sa sauvegarde locale est illisible : l'écran de connexion reste, l'outil ne s'ouvre pas en lecture seule. */
    hydratationEchouee() {
      if (ouvert) return;
      montrerEcran(MESSAGES_PORTE.hydratation, { connexion: false, reessayer: false });
    },
    /** Le compte est lu : l'outil s'affiche. */
    ouvrir() {
      if (loginScreen) loginScreen.style.display = 'none';
      if (appContent) appContent.style.display = 'block';
      if (ouvert) return;
      ouvert = true;
      onOpen();
    },
    estOuvert: () => ouvert
  };
}
