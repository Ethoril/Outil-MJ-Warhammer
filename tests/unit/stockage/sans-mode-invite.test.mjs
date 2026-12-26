// Plus de mode invité (10/12/2026) : l'outil ne s'ouvre que sur un compte lu, la carte ne reçoit rien avant,
// les données de l'ancien mode invité ne sont ni effacées ni importées d'office.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexedDB } from 'fake-indexeddb';
import { createPorteConnexion, MESSAGES_PORTE } from '../../../js/ui/porte-connexion.js';
import { statusSummary, SYNC_STATUS_LABELS } from '../../../js/ui/status-summary.js';
import { createStore } from '../../../js/core/store.js';
import { createPersistence } from '../../../js/core/persistence.js';
import { createSyncSession } from '../../../js/core/sync-session.js';
import { createSyncDocument } from '../../../js/core/sync-protocol.js';

const racine = new URL('../../../', import.meta.url);
const lire = chemin => readFileSync(new URL(chemin, racine), 'utf8');
const noeud = () => ({ style: { display: '' }, hidden: false, textContent: '' });

test('porte : sans compte, seul l’écran de connexion et son bouton sont visibles', () => {
  const ecran = noeud(), outil = noeud(), statut = noeud(), bouton = noeud(), reessayer = noeud();
  const porte = createPorteConnexion({ loginScreen: ecran, appContent: outil, statusEl: statut, loginButton: bouton, retryButton: reessayer });
  porte.deconnecte();
  assert.equal(ecran.style.display, 'flex');
  assert.equal(outil.style.display, 'none');
  assert.equal(bouton.hidden, false);
  assert.equal(reessayer.hidden, true);
  assert.equal(statut.textContent, MESSAGES_PORTE.connexion);
  assert.equal(porte.estOuvert(), false);
});

test('porte : SDK indisponible, rien de l’outil, bouton de nouvel essai', () => {
  const ecran = noeud(), outil = noeud(), bouton = noeud(), reessayer = noeud();
  const porte = createPorteConnexion({ loginScreen: ecran, appContent: outil, loginButton: bouton, retryButton: reessayer });
  porte.indisponible();
  assert.equal(outil.style.display, 'none');
  assert.equal(bouton.hidden, true);
  assert.equal(reessayer.hidden, false);
});

test('porte : l’ouverture montre l’outil et lance onOpen une seule fois ; une déconnexion ensuite appelle onClose', () => {
  const ecran = noeud(), outil = noeud();
  let ouvertures = 0, fermetures = 0;
  const porte = createPorteConnexion({ loginScreen: ecran, appContent: outil, onOpen: () => ouvertures++, onClose: () => fermetures++ });
  porte.deconnecte();
  assert.equal(fermetures, 0, 'un démarrage sans compte n’est pas une fermeture');
  porte.ouvrir(); porte.ouvrir();
  assert.equal(ouvertures, 1);
  assert.equal(outil.style.display, 'block');
  assert.equal(ecran.style.display, 'none');
  porte.indisponible();
  assert.equal(outil.style.display, 'block', 'un compte ouvert reste ouvert si le SDK tousse');
  porte.deconnecte();
  assert.equal(fermetures, 1);
  assert.equal(outil.style.display, 'none');
});

test('statut : « Non connecté » remplace le mode invité, jamais « Enregistré sur cet appareil »', () => {
  assert.equal(SYNC_STATUS_LABELS.signedOut, 'Non connecté');
  assert.deepEqual(statusSummary('saved', 'signedOut'), { label: 'Non connecté', tone: 'warn' });
  assert.doesNotMatch(Object.values(SYNC_STATUS_LABELS).join(' '), /invité/i);
});

test('main.js : rien n’affiche l’outil hors de la porte ; la liaison carte attend l’ouverture du compte', () => {
  const main = lire('js/main.js');
  const sync = lire('js/core/sync.js');
  assert.doesNotMatch(main, /appContent\.style\.display\s*=\s*'block'/);
  assert.doesNotMatch(sync, /style\.display\s*=\s*'block'/);
  assert.doesNotMatch(main, /switchContext\('guest'\)/);
  const debutLiaison = main.indexOf('demarrerLiaisonCarte = () => {');
  const canal = main.indexOf('new BroadcastChannel(MAP_LINK_CHANNEL)');
  assert.ok(debutLiaison > 0 && canal > debutLiaison, 'le canal de la carte ne s’ouvre que dans demarrerLiaisonCarte');
  assert.match(main, /onOpen: \(\) => demarrerLiaisonCarte\?\.\(\)/);
  assert.match(main, /startsWith\('account:'\)\) porteConnexion\.ouvrir\(\)/);
  const html = lire('index.html');
  assert.match(html, /id="btn-google-login-screen"[^>]*data-google-login/);
  assert.doesNotMatch(html, /Distant : invité/);
});

test('Store : le changement vers le compte annonce context:ready, après lecture du compte', async () => {
  const records = new Map([['guest', { reserve: [{ id: 'g', name: 'Invité' }], combat: {}, log: [], diceLines: [] }],
    ['account:a', { reserve: [{ id: 'a', name: 'Compte' }], combat: {}, log: [], diceLines: [] }]]);
  const factory = contextId => ({ async load() { return structuredClone(records.get(contextId) || null); }, async saveAtomic() {} });
  const emis = [];
  let profilAuSignal = null;
  const store = createStore({ storage: null, persistence: factory('guest'), persistenceFactory: factory, contextId: 'guest',
    bus: { emit: (event, payload) => { emis.push({ event, payload }); if (event === 'context:ready') profilAuSignal = store.getProfile('a')?.name ?? null; } } });
  await store.ready;
  assert.equal(emis.some(e => e.event === 'context:ready'), false, 'le contexte de démarrage n’ouvre rien');
  await store.switchContext('account:a');
  const signal = emis.find(e => e.event === 'context:ready');
  assert.deepEqual(signal?.payload, { contextId: 'account:a', ok: true });
  assert.equal(profilAuSignal, 'Compte', 'le signal part une fois le compte lu');
});

test('Store : brouillon invité à côté d’un compte rempli — proposé en fichier, jamais importé ni effacé', async () => {
  const dbName = `sans-invite-${Date.now()}`;
  const ouverts = [];
  const ouvrir = contextId => { const p = createPersistence({ indexedDB, dbName, contextId }); ouverts.push(p); return p; };
  const emis = [];
  let synchro;
  const synchronise = new Promise(resolve => { synchro = resolve; });
  const store = createStore({ storage: null, persistence: ouvrir('guest'), persistenceFactory: ouvrir, contextId: 'guest',
    bus: { emit: (event, payload) => emis.push({ event, payload }) }, onSyncStatus: s => { if (s === 'synced') synchro(); } });
  await store.ready;
  await store.addProfile({ id: 'pj-invite', name: 'PJ du mode invité', hp: 10, initiative: 30 });
  const racineDistante = createSyncDocument({ schemaVersion: 3, reserve: [{ id: 'pj-compte', name: 'PJ du compte' }],
    combat: { round: 0, order: [], participants: [] }, diceLines: [] }, { revision: 4 });
  store.attachSync({ contextId: 'account:x', createSession: options => createSyncSession({ ...options,
    transport: { async read() { return racineDistante; }, async transaction() { throw new Error('aucune écriture attendue'); }, subscribe() { return () => {}; } },
    deviceId: 'sans-invite' }) });
  await synchronise;
  await new Promise(resolve => setTimeout(resolve, 0));
  const exportPropose = emis.find(e => e.event === 'sync:guest-export-available');
  assert.equal(exportPropose?.payload.snapshot.reserve.some(p => p.id === 'pj-invite'), true);
  assert.equal(emis.some(e => e.event === 'sync:guest-import-available'), false);
  assert.equal(store.getProfile('pj-invite'), null, 'rien n’est importé dans le compte');
  await store.whenIdle();
  store.detachSync();
  const invite = await createPersistence({ indexedDB, dbName, contextId: 'guest' }).load();
  assert.equal(invite.reserve.some(p => p.id === 'pj-invite'), true, 'le brouillon invité reste sur le poste');
  ouverts.forEach(p => p.close());
});

// Porte des autres jeux (Cthulhu, Imperium, L'Ombre), sans SDK.
import { creerPorteJeu, TEXTES_CONNEXION } from '../../../js/core/connexion-requise.js';

function ecranFactice() {
  const element = () => ({ hidden: true, textContent: '', ecouteurs: {}, addEventListener(type, f) { this.ecouteurs[type] = f; }, click() { this.ecouteurs.click?.(); } });
  const parties = { '[data-connexion-statut]': element(), '[data-connexion-google]': element(), '[data-connexion-reessayer]': element() };
  return { hidden: false, parties, querySelector: sel => parties[sel] ?? null };
}

test('porte des jeux : sans compte, écran et bouton Google ; la promesse attend', async () => {
  const ecran = ecranFactice();
  let rappel;
  let tenue = false;
  creerPorteJeu({ ecran, observerCompte: r => { rappel = r; }, connecter: async () => {} }).then(() => { tenue = true; });
  assert.equal(ecran.parties['[data-connexion-statut]'].textContent, TEXTES_CONNEXION.verification);
  rappel(null);
  await new Promise(r => setTimeout(r, 0));
  assert.equal(tenue, false);
  assert.equal(ecran.hidden, false);
  assert.equal(ecran.parties['[data-connexion-google]'].hidden, false);
  assert.equal(ecran.parties['[data-connexion-statut]'].textContent, TEXTES_CONNEXION.connexion);
});

test('porte des jeux : un compte efface l’écran et tient la promesse une fois ; sa fermeture recharge la page', async () => {
  const ecran = ecranFactice();
  let rappel, recharges = 0, connexions = 0;
  const porte = creerPorteJeu({ ecran, observerCompte: r => { rappel = r; }, connecter: async () => { connexions++; }, recharger: () => { recharges++; } });
  rappel(null);
  ecran.parties['[data-connexion-google]'].click();
  await new Promise(r => setTimeout(r, 0));
  assert.equal(connexions, 1);
  assert.equal(recharges, 0);
  rappel({ uid: 'u' });
  assert.deepEqual(await porte, { uid: 'u' });
  assert.equal(ecran.hidden, true);
  rappel(null);
  assert.equal(recharges, 1);
});

test('porte des jeux : SDK en panne, message et nouvel essai, jamais d’ouverture', async () => {
  const ecran = ecranFactice();
  let tenue = false;
  creerPorteJeu({ ecran, observerCompte: () => { throw new Error('sdk'); }, connecter: async () => {} }).then(() => { tenue = true; });
  await new Promise(r => setTimeout(r, 0));
  assert.equal(tenue, false);
  assert.equal(ecran.parties['[data-connexion-reessayer]'].hidden, false);
  assert.equal(ecran.parties['[data-connexion-google]'].hidden, true);
  assert.equal(ecran.parties['[data-connexion-statut]'].textContent, TEXTES_CONNEXION.indisponible);
});

test('porte des jeux, un changement direct de compte ferme la séance précédente', async () => {
  const ecran = ecranFactice();
  let rappel, recharges = 0;
  const porte = creerPorteJeu({ ecran, observerCompte: r => { rappel = r; }, recharger: () => { recharges++; } });
  rappel({ uid: 'a' });
  await porte;
  rappel({ uid: 'a' });
  assert.equal(recharges, 0);
  rappel({ uid: 'b' });
  assert.equal(ecran.hidden, false);
  assert.equal(recharges, 1);
});

test('porte des jeux, réseau muet : le dernier compte de ce navigateur ouvre la page sans attendre la vérification', async () => {
  const memoire = uid => ({ uid, lire() { return this.uid; }, ecrire(suivant) { this.uid = suivant; } });
  const attendre = ms => new Promise(r => setTimeout(r, ms));
  // Jamais connecté ici : la porte reste fermée
  let tenue = false;
  creerPorteJeu({ ecran: ecranFactice(), observerCompte: () => {}, dernierCompte: memoire(null), delai: 5 }).then(() => { tenue = true; });
  await attendre(20);
  assert.equal(tenue, false);
  // Déjà connecté : ouverture au bout du délai, puis la vérification tranche
  for (const [suite, attendu, garde] of [[{ uid: 'u' }, 0, 'u'], [null, 1, null], [{ uid: 'autre' }, 1, 'autre']]) {
    const ecran = ecranFactice(), dernierCompte = memoire('u');
    let rappel, recharges = 0;
    const porte = creerPorteJeu({ ecran, observerCompte: r => { rappel = r; }, recharger: () => { recharges++; }, dernierCompte, delai: 5 });
    assert.equal(ecran.hidden, false);
    assert.deepEqual(await Promise.race([porte, attendre(500)]), { uid: 'u' });
    assert.equal(ecran.hidden, true);
    rappel(suite);
    assert.equal(recharges, attendu);
    assert.equal(ecran.hidden, attendu === 0);
    assert.equal(dernierCompte.uid, garde);
  }
  // Déconnecté avant la fin du délai : l'ancien compte n'ouvre plus rien
  let rappel;
  tenue = false;
  creerPorteJeu({ ecran: ecranFactice(), observerCompte: r => { rappel = r; }, dernierCompte: memoire('u'), delai: 5 }).then(() => { tenue = true; });
  rappel(null);
  await attendre(20);
  assert.equal(tenue, false);
});

test('les trois jeux ne lancent leur interface qu’après la porte, et la page porte l’écran', () => {
  for (const [jeu, racineApp] of [['cthulhu', 'cthulhu-app'], ['imperium', 'imperium-app'], ['ombre', 'ombre-app']]) {
    const app = lire(`${jeu}/app.js`);
    const porte = app.slice(app.indexOf(`getElementById('${racineApp}')`));
    // Lot 7A : la sortie sûre est tenue par le socle commun, rendu par lancerInterface.
    assert.ok(porte.includes('exigerConnexion(undefined, () => socle?.sortie?.fermer()).then(compte => { socle = lancerInterface(compte); });'), jeu);
    assert.doesNotMatch(app, new RegExp(`getElementById\\('${racineApp}'\\)\\) lancerInterface\\(\\)`), jeu);
    const html = lire(`${jeu}/index.html`);
    assert.match(html, /<div id="ecran-connexion">/);
    assert.match(html, /#ecran-connexion\[hidden\] \{ display: none; \}/);
  }
  const sw = lire('sw.js');
  for (const module of ['js/core/connexion-requise.js', 'js/core/firebase-config.js', 'js/ui/porte-connexion.js']) assert.ok(sw.includes(`'./${module}'`), `${module} précaché`);
});
