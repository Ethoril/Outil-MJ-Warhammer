// Audit 2.1 : démarrage / connexion — (a) écran de connexion figé sans bouton quand
// l'initialisation de l'écoute d'authentification Firebase échoue (statut « offline » au lieu de
// « sdkFailed », donc porteConnexion.indisponible() jamais appelée) ; (b) `context:ready` avec
// ok:false ouvrant quand même une app vide en lecture seule, sans proposition de relecture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { createPorteConnexion, decisionPorteContextReady } from '../../../js/ui/porte-connexion.js';
import { statutEchecEcouteAuth } from '../../../js/core/auth-errors.js';
import { createStore } from '../../../js/core/store.js';

const racine = new URL('../../../', import.meta.url);
const lire = chemin => readFileSync(new URL(chemin, racine), 'utf8');
const noeud = () => ({ style: { display: '' }, hidden: false, textContent: '' });

test('2.1a : un échec de l’écoute d’authentification remonté hors ligne devient « sdkFailed » (bouton « Réessayer »), pas « offline »', () => {
  assert.equal(statutEchecEcouteAuth(true), 'sdkFailed');
  assert.equal(statutEchecEcouteAuth(false), 'offline');

});

test('2.1a : la porte offre un bouton « Réessayer le chargement » quand le SDK du compte n’a pas démarré', () => {
  const ecran = noeud(), outil = noeud(), statut = noeud(), bouton = noeud(), reessayer = noeud();
  const porte = createPorteConnexion({ loginScreen: ecran, appContent: outil, statusEl: statut, loginButton: bouton, retryButton: reessayer });
  porte.indisponible();
  assert.equal(outil.style.display, 'none', 'rien de l’outil n’est visible');
  assert.equal(ecran.style.display, 'flex');
  assert.equal(reessayer.hidden, false, 'le bouton « Réessayer le chargement » doit apparaître pour sortir de l’écran figé');
  assert.match(statut.textContent, /réessay/i);
  assert.equal(porte.estOuvert(), false);
});

test('2.1b : la décision sur `context:ready` distingue compte lu, compte illisible et contexte ignoré', () => {
  assert.equal(decisionPorteContextReady({ contextId: 'account:u1', ok: true }), 'ouvrir');
  assert.equal(decisionPorteContextReady({ contextId: 'account:u1', ok: false }), 'hydratation-echouee');
  assert.equal(decisionPorteContextReady({ contextId: 'guest', ok: true }), 'ignorer');
  assert.equal(decisionPorteContextReady({}), 'ignorer');
});

test('2.1b : Store émet context:ready ok:false quand la lecture du compte échoue, et une relecture (retryHydration) rouvre la mutation', async () => {
  let lectures = 0;
  const factory = contextId => ({
    async load() {
      if (contextId === 'account:corrompu' && lectures++ === 0) throw new Error('IDB corrompue');
      return { reserve: [], combat: {}, log: [], diceLines: [] };
    },
    async saveAtomic() {},
    close() {}
  });
  const emis = [];
  const store = createStore({ storage: null, persistence: factory('guest'), persistenceFactory: factory, contextId: 'guest',
    bus: { emit: (event, payload) => emis.push({ event, payload }) } });
  await store.ready;
  await store.switchContext('account:corrompu');
  const signal = emis.find(e => e.event === 'context:ready');
  assert.deepEqual(signal?.payload, { contextId: 'account:corrompu', ok: false }, 'le signal annonce l’échec de lecture');
  assert.equal(store.addProfile({ id: 'x', name: 'X' }), false, 'tant que la lecture échoue, toute écriture est refusée');
  const retry = await store.retryHydration();
  assert.equal(retry?.ok, true, 'une nouvelle lecture du compte est une sortie possible');
  assert.notEqual(store.addProfile({ id: 'x', name: 'X' }), false, 'après relecture réussie, l’écriture est rouverte');
});

test('2.1b : la porte ne s’ouvre pas sur un compte illisible (pas d’app vide en lecture seule) et rouvre après une relecture réussie', () => {
  const ecran = noeud(), outil = noeud(), statut = noeud();
  const porte = createPorteConnexion({ loginScreen: ecran, appContent: outil, statusEl: statut });
  porte.hydratationEchouee();
  assert.equal(porte.estOuvert(), false, 'aucune ouverture sur ok:false');
  assert.equal(outil.style.display, 'none', 'l’outil n’est pas ouvert en lecture seule');
  assert.equal(ecran.style.display, 'flex', 'l’écran de connexion reste visible');
  assert.ok(statut.textContent.length > 0 && !/Chargement/.test(statut.textContent), 'le message figé « Chargement de votre espace… » est remplacé par une erreur explicite');
  porte.ouvrir(); // main.js ne l’appelle qu’après un Store.retryHydration() réussi
  assert.equal(porte.estOuvert(), true);
});

test('2.1b : main.js route `context:ready` par la décision et ne rouvre l’outil qu’après une relecture réussie', () => {
  const main = lire('js/main.js');
  assert.match(main, /decisionPorteContextReady/, 'le handler context:ready passe par la décision extraite');
  assert.match(main, /hydratationEchouee/, 'le cas ok:false garde l’écran de connexion avec son message d’erreur');
  assert.match(main, /startsWith\('account:'\)\) porteConnexion\.ouvrir\(\)/, 'l’ouverture ne vise toujours que le compte lu');
  const handler = main.slice(main.indexOf("Bus.on('context:ready'"), main.indexOf("Bus.on('context:ready'") + 900);
  assert.match(handler, /retryHydration/, 'une sortie (nouvelle lecture du compte) est proposée sur ok:false');
});

test('2.1 — un rejet asynchrone de l’initialisation Firebase en ligne atteint sdkFailed', async () => {
  const sources = new Map([
    ['../../vendor/firebase/firebase-app.js', 'export const initializeApp = () => ({})'],
    ['../../vendor/firebase/firebase-database.js', 'export const getDatabase = () => ({}), ref = () => {}, get = () => {}, runTransaction = () => {}, onValue = () => {}, set = () => {}, update = () => {}'],
    ['../../vendor/firebase/firebase-auth.js', 'export const getAuth = () => ({ _initializationPromise: globalThis.auditAuthReady() }); export class GoogleAuthProvider {} export const signInWithPopup = () => {}, onAuthStateChanged = () => (() => {}), onIdTokenChanged = () => (() => {}), signOut = () => {}'],
    ['./token-library-remote.js', 'export const prepareRemoteLibrary = async () => {}, setRemoteLibraryToken = () => {}']
  ]);
  const hook = registerHooks({ resolve(specifier, context, next) {
    if (context.parentURL?.endsWith('/js/core/sync.js?audit-auth') && sources.has(specifier)) {
      return { url: 'data:text/javascript,' + encodeURIComponent(sources.get(specifier)), shortCircuit: true };
    }
    return next(specifier, context);
  } });
  let rejectInitialization;
  const previousDocument = globalThis.document;
  const onlineDescriptor = Object.getOwnPropertyDescriptor(globalThis.navigator, 'onLine');
  globalThis.auditAuthReady = () => {
    const initialization = new Promise((_, reject) => { rejectInitialization = reject; });
    initialization.catch(() => {}); // Le harnais observe le rejet même quand l’adaptateur passe à côté.
    return initialization;
  };
  globalThis.document = { querySelector: () => null, querySelectorAll: () => [] };
  Object.defineProperty(globalThis.navigator, 'onLine', { configurable: true, value: true });
  try {
    const { initFirebaseSync } = await import('../../../js/core/sync.js?audit-auth');
    const statuses = [];
    initFirebaseSync(() => {}, status => statuses.push(status));
    assert.deepEqual(statuses, ['connecting']);
    rejectInitialization(new Error('Firebase indisponible pendant le démarrage'));
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(statuses, ['connecting', 'sdkFailed']);
  } finally {
    hook.deregister();
    globalThis.document = previousDocument;
    if (onlineDescriptor) Object.defineProperty(globalThis.navigator, 'onLine', onlineDescriptor);
    else delete globalThis.navigator.onLine;
    delete globalThis.auditAuthReady;
  }
});
