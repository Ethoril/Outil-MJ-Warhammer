// Firebase est embarqué avec la même version que celle auditée. Le graphe local
// permet à un compte déjà connecté de rouvrir l’outil même si le CDN est indisponible ;
// le réseau reste nécessaire pour une nouvelle connexion et la base distante.
import { initializeApp } from '../../vendor/firebase/firebase-app.js';
import { getDatabase, ref, get, runTransaction, onValue, set, update } from '../../vendor/firebase/firebase-database.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, onIdTokenChanged, signOut } from '../../vendor/firebase/firebase-auth.js';
import { transactionUpdate } from './sync-protocol.js';
import { createSyncSession, normalizeRemoteDocument } from './sync-session.js';
import { migrateV2SyncDocument, initializeV3Root } from './sync-migration.js';
import { googleAuthErrorCode, googleAuthErrorMessage, statutEchecEcouteAuth } from './auth-errors.js';
import { showToast } from '../ui/toast.js';
import { prepareRemoteLibrary, setRemoteLibraryToken } from './token-library-remote.js';
import { TOKEN_IMAGES } from '../data/token-images.js';
import { FIREBASE_CONFIG } from './firebase-config.js';
import { reparerNombresFirebase } from './firebase-reparation.js';

const firebaseConfig = FIREBASE_CONFIG;

let app = null;
let db = null;
let auth = null;
let provider = null;
let syncHandle = null;

try {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
  auth = getAuth(app);
  provider = new GoogleAuthProvider();
  console.log('✅ Firebase initialisé');
} catch (e) {
  console.warn('⚠️ Impossible d\'initialiser Firebase:', e);
}

/** Faux si le SDK Firebase n'a pas démarré (BOOT-09) : main.js garde alors l'adaptateur relançable. */
export const firebaseReady = () => Boolean(auth);

export async function loginWithGoogle() {
  try {
    if (!auth || !provider) throw Object.assign(new Error('Firebase non initialisé'), { code: 'auth/not-initialized' });
    // Keep the SDK call in the click gesture, before the first await.
    const result = await signInWithPopup(auth, provider);
    console.log('✅ Connecté:', result.user.displayName);
  } catch (error) {
    console.error('❌ Erreur connexion:', googleAuthErrorCode(error));
    // Pas de boîte native (décision du MJ du 06/11) : le message s'affiche en toast, plus longtemps qu'un toast ordinaire pour rester lisible.
    showToast(googleAuthErrorMessage(error, { online: navigator.onLine !== false }), 'error', null, 12000);
  }
}

export function logoutUser() {
  if (!auth) return Promise.resolve();
  return signOut(auth).then(() => {
    console.log('👋 Déconnecté');
    location.reload();
  });
}

export function initFirebaseSync(onUserConnected, onStatus = () => {}, onUserDisconnected = () => {}, avantDeconnexion = action => action()) {
  let initialized = false;
  let starting = false;
  let unsubscribeAuth, unsubscribeToken, offlineBannerObserver;

  function showOfflineBanner() {
    if (document.getElementById('offline-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'offline-banner';
    banner.style.cssText = 'position:fixed; bottom:0; left:0; right:0; background:#9c5a28; color:#fff; text-align:center; padding:6px 12px; font-size:0.85em; font-weight:bold; z-index:9999; box-shadow:0 -2px 6px rgba(0,0,0,0.3);';
    banner.textContent = '📡 Hors-ligne — la synchronisation reprendra à la reconnexion ; l’état local est indiqué séparément.';
    document.body.appendChild(banner);
    const measure = () => document.body.style.setProperty('--offline-banner-height', banner.getBoundingClientRect().height + 'px');
    measure();
    if (typeof ResizeObserver === 'function') {
      offlineBannerObserver = new ResizeObserver(measure);
      offlineBannerObserver.observe(banner, { box: 'border-box' });
    }
  }

  function handleAuthFailure(error) {
    initialized = false;
    unsubscribeAuth?.();
    unsubscribeToken?.();
    unsubscribeAuth = unsubscribeToken = null;
    console.warn('⚠️ Initialisation Firebase Auth échouée:', error);
    const online = navigator.onLine !== false;
    onStatus(statutEchecEcouteAuth(online));
    if (!online) showOfflineBanner();
  }

  async function startAuth() {
    if (initialized || starting || !auth) {
      // BOOT-09 : SDK non démarré, ce n'est pas une coupure réseau ; pas de bandeau « hors ligne ».
      if (!auth) onStatus('sdkFailed');
      return;
    }
    starting = true;
    // Restore Firebase's persisted identity even when no network is available.
    // The matching local account stays usable; a new login still needs the network.
    if (!navigator.onLine) { onStatus('offline'); showOfflineBanner(); }
    else onStatus('connecting');
    document.querySelectorAll('[data-google-login]').forEach(btn => {
      if (btn.dataset.firebaseBound === 'true') return;
      btn.dataset.firebaseBound = 'true';
      btn.addEventListener('click', () => loginWithGoogle());
    });

    const handleAuthState = (user) => {
    const userInfo = document.getElementById('user-info');

    if (user) {
      console.log('👤 Utilisateur:', user.displayName, '(' + user.uid + ')');
      // L'outil ne s'affiche qu'une fois le compte lu : main.js l'ouvre (porte de connexion), pas l'authentification.
      onStatus(navigator.onLine ? 'connected' : 'offline');

      if (userInfo) {
        userInfo.innerHTML = `👤 ${user.displayName} · Compte <button id="btn-logout" class="ghost" style="margin-left:10px;">Déconnexion</button>`;
        const btnLogout = document.getElementById('btn-logout');
        if (btnLogout) btnLogout.addEventListener('click', () => avantDeconnexion(logoutUser));
      }

      // v3 isolates new data from old clients. v2 initializes this namespace once;
      // v1 remains available only through the explicit historical import.
      const path = `wfrp-sessions-v3/${user.uid}/current`;
      const dbRef = ref(db, path);
      const previousDbRef = ref(db, `wfrp-sessions-v2/${user.uid}/current`);
      const legacyDbRef = ref(db, `wfrp-sessions/${user.uid}/current`);
      const transport = {
        async read() {
          const snapshot = await get(dbRef);
          if (snapshot.val() != null) return snapshot.val();
          const previous = (await get(previousDbRef)).val();
          if (previous == null) return null;
          const migrated = migrateV2SyncDocument(previous);
          const result = await runTransaction(dbRef, current => initializeV3Root(current, migrated), { applyLocally: false });
          return result.snapshot?.val?.() ?? (await get(dbRef)).val();
        },
        async transaction(operation) {
          const tenter = () => runTransaction(dbRef, current => transactionUpdate(normalizeRemoteDocument(current), operation), { applyLocally: false });
          let result;
          try {
            result = await tenter();
          } catch (error) {
            // « maxretry » : une borne technique trop grande pour Firebase bloque la racine ; on la retire, puis un essai.
            if (error?.message !== 'maxretry') throw error;
            const retires = await reparerNombresFirebase({ get, update, dbRef });
            if (!retires.length) throw error;
            console.warn('🔧 Firebase : nombres hors limite retirés de la racine', retires);
            result = await tenter();
          }
          return {
            status: result.committed ? 'committed' : 'aborted',
            root: result.snapshot?.val?.() ?? null
          };
        },
        subscribe(callback) {
          return onValue(dbRef, snapshot => callback(snapshot.val()), error => {
            console.warn('⚠️ Lecture RTDB interrompue:', error?.message || error);
            onStatus('offline');
          });
        },
        async readLegacy() {
          const snapshot = await get(legacyDbRef);
          return snapshot.val();
        }
      };
      syncHandle = {
        dbRef, legacyDbRef, set, update, onValue, contextId: `account:${user.uid}`,
        legacyMigration: () => transport.readLegacy(),
        createSession: options => createSyncSession({ ...options, transport, contextId: `account:${user.uid}` })
      };

      if (onUserConnected) onUserConnected(syncHandle);
    } else {
      console.log('❌ Non connecté');
      // Plus de mode invité : l'écran de connexion reste devant l'outil (onUserDisconnected le montre).
      onStatus('signedOut');
      if (userInfo) userInfo.textContent = '';
      syncHandle = null;
      onUserDisconnected();
    }
    };
    try {
      // Le SDK embarqué renvoie un désabonnement. Attendre sa promesse d’initialisation
      // avant d’enregistrer les observateurs permet de traiter aussi son rejet.
      await auth._initializationPromise;
      unsubscribeAuth = onAuthStateChanged(auth, handleAuthState, handleAuthFailure);
      initialized = true;
      // Vignettes de la bibliothèque de pions sur R2 (I-7 de la carte) : le registre de la carte donne le pack, le jeton du
      // compte connecté ouvre le Worker ; il suit chaque renouvellement. Un échec laisse les adresses locales.
      void prepareRemoteLibrary({ registryUrl: '../rpg-map-display/maps/catalog-sources.json', paths: TOKEN_IMAGES.map(row => row.path) });
      unsubscribeToken = onIdTokenChanged(auth, user => {
        if (!user) { setRemoteLibraryToken(null); return; }
        user.getIdToken().then(setRemoteLibraryToken, () => setRemoteLibraryToken(null));
      });
    } catch (error) {
      handleAuthFailure(error);
    } finally {
      starting = false;
    }
  }

  // Détection des événements réseau globaux. Le retour en ligne relance
  // l'initialisation si le SDK était prêt mais que le premier accès était hors-ligne.
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      console.log('🌐 Réseau rétabli');
      const banner = document.getElementById('offline-banner');
      if (banner) {
        offlineBannerObserver?.disconnect();
        offlineBannerObserver = null;
        banner.remove();
        document.body.style.removeProperty('--offline-banner-height');
      }
      if (initialized) onStatus(syncHandle ? 'connected' : 'signedOut');
      else startAuth();
    }, { once: false });
    window.addEventListener('offline', () => {
      console.warn('📡 Mode hors-ligne détecté');
      onStatus('offline');
      showOfflineBanner();
    });
  }

  startAuth();

  return syncHandle;
}
