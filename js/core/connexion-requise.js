// Porte de connexion de Cthulhu, Imperium et L'Ombre (10/12/2026, choix du MJ : tous les jeux derrière la connexion).
// Le même compte Google que Warhammer ouvre la page ; sans compte, seul l'écran de connexion de la page est visible.
// Les séances de ces jeux restent enregistrées sur le poste : la connexion n'ajoute pas de synchronisation.
import { FIREBASE_CONFIG } from './firebase-config.js';
import { googleAuthErrorMessage } from './auth-errors.js';

export const TEXTES_CONNEXION = Object.freeze({
  verification: 'Vérification du compte…',
  connexion: 'Connectez-vous avec votre compte Google pour ouvrir l’outil.',
  indisponible: 'La connexion au compte n’a pas pu démarrer. Vérifiez le réseau, puis réessayez.'
});

/**
 * Porte sans SDK, testable seule. `observerCompte(rappel)` appelle `rappel(utilisateur | null)` à chaque changement ;
 * `connecter()` ouvre la fenêtre Google ; `recharger()` relance la page. Rend une promesse tenue au premier compte connecté.
 * @param {{ ecran: any, observerCompte: (rappel: (u: any) => void) => void, connecter: () => Promise<any>,
 *   recharger?: () => void, enLigne?: () => boolean }} options
 */
export function creerPorteJeu({ ecran, observerCompte, connecter, recharger = () => location.reload(), enLigne = () => navigator.onLine !== false }) {
  const statut = ecran?.querySelector('[data-connexion-statut]');
  const bouton = ecran?.querySelector('[data-connexion-google]');
  const reessayer = ecran?.querySelector('[data-connexion-reessayer]');
  const afficher = (texte, { connexion = false, nouvelEssai = false } = {}) => {
    if (ecran) ecran.hidden = false;
    if (statut) statut.textContent = texte;
    if (bouton) bouton.hidden = !connexion;
    if (reessayer) reessayer.hidden = !nouvelEssai;
  };
  reessayer?.addEventListener('click', () => recharger());
  bouton?.addEventListener('click', () => {
    Promise.resolve().then(connecter).catch(erreur => afficher(googleAuthErrorMessage(erreur, { online: enLigne() }), { connexion: true }));
  });
  return new Promise(resoudre => {
    let ouvert = false;
    afficher(TEXTES_CONNEXION.verification);
    try {
      observerCompte(utilisateur => {
        if (utilisateur) {
          if (ecran) ecran.hidden = true;
          if (!ouvert) { ouvert = true; resoudre(utilisateur); }
          return;
        }
        // Un compte ouvert qui se ferme : la page repart de zéro, sur l'écran de connexion.
        if (ouvert) { recharger(); return; }
        afficher(TEXTES_CONNEXION.connexion, { connexion: true });
      });
    } catch (erreur) {
      console.warn('⚠️ Connexion au compte indisponible :', erreur);
      afficher(TEXTES_CONNEXION.indisponible, { nouvelEssai: true });
    }
  });
}

/** Porte réelle : SDK Firebase embarqué (même projet que Warhammer). `ecran` : `#ecran-connexion` de la page. */
export async function exigerConnexion(ecran = document.getElementById('ecran-connexion')) {
  let sdk;
  try {
    const [app, auth] = await Promise.all([import('../../vendor/firebase/firebase-app.js'), import('../../vendor/firebase/firebase-auth.js')]);
    const appli = app.getApps()[0] || app.initializeApp(FIREBASE_CONFIG);
    sdk = { auth: auth.getAuth(appli), fournisseur: new auth.GoogleAuthProvider(), ...auth };
  } catch (erreur) {
    console.warn('⚠️ SDK Firebase indisponible :', erreur);
    return creerPorteJeu({ ecran, observerCompte: () => { throw erreur; }, connecter: () => Promise.reject(erreur) });
  }
  return creerPorteJeu({
    ecran,
    observerCompte: rappel => sdk.onAuthStateChanged(sdk.auth, rappel),
    connecter: () => sdk.signInWithPopup(sdk.auth, sdk.fournisseur)
  });
}
