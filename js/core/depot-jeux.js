// Séance des trois jeux dans la base du compte : `jeux-v1/<compte>/<jeu>` (règle : firebase.database.rules.json).
// Seul module de cette synchronisation qui connaît Firebase ; les décisions sont dans js/core/synchro-jeux.js.
import { FIREBASE_CONFIG } from './firebase-config.js';

export const RACINE = 'jeux-v1';
/** Une coupure plus courte que ce délai (mise en veille d'un onglet, ouverture de la page) n'est pas annoncée. */
const DELAI_COUPURE = 4000;

/** Dépôt sur un SDK donné (`ref`, `onValue`, `runTransaction`) : testable sans le SDK embarqué. */
export function creerDepot({ sdk, base, uid, jeu, delaiCoupure = DELAI_COUPURE }) {
  const lieu = sdk.ref(base, `${RACINE}/${uid}/${jeu}`);
  return {
    observer({ surDocument, surConnexion, surErreur }) {
      let coupure = null;
      const arrets = [
        sdk.onValue(sdk.ref(base, '.info/connected'), avis => {
          clearTimeout(coupure);
          if (avis.val() === true) surConnexion(true);
          else coupure = setTimeout(() => surConnexion(false), delaiCoupure);
        }),
        sdk.onValue(lieu, avis => surDocument(avis.val()), surErreur)
      ];
      return () => { clearTimeout(coupure); for (const arret of arrets) arret(); };
    },
    async transaction(fn) {
      const { committed, snapshot } = await sdk.runTransaction(lieu, fn, { applyLocally: false });
      return { ecrit: committed, document: snapshot.val() };
    }
  };
}

/** Dépôt réel, sur l'application Firebase ouverte par la porte de connexion. */
export async function ouvrirDepot(uid, jeu) {
  const [app, sdk] = await Promise.all([import('../../vendor/firebase/firebase-app.js'), import('../../vendor/firebase/firebase-database.js')]);
  const base = sdk.getDatabase(app.getApps()[0] || app.initializeApp(FIREBASE_CONFIG));
  return creerDepot({ sdk, base, uid, jeu });
}
