/** Synchronisation des jeux entre postes, contre les émulateurs Auth et RTDB locaux, avec le vrai SDK embarqué, le vrai dépôt
 * (js/core/depot-jeux.js) et les vraies règles (firebase.database.rules.json).
 *   firebase emulators:exec --only auth,database --project demo-outil-mj --non-interactive "node tests/synchro-jeux-emulator.mjs"
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { IDBFactory } from 'fake-indexeddb';
import * as App from '../vendor/firebase/firebase-app.js';
import * as Auth from '../vendor/firebase/firebase-auth.js';
import * as Base from '../vendor/firebase/firebase-database.js';
import { creerDepot, RACINE } from '../js/core/depot-jeux.js';
import { creerSynchroJeu } from '../js/core/synchro-jeux.js';
import { creerSeance } from '../ombre/seance.js';

const [hote, port] = (process.env.FIREBASE_DATABASE_EMULATOR_HOST || '127.0.0.1:9000').split(':');
const authHote = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
assert.ok(['127.0.0.1', 'localhost'].includes(hote) && /^(127\.0\.0\.1|localhost):\d+$/.test(authHote), 'émulateurs strictement locaux');
const espace = `demo-jeux-${Date.now()}`;
const rest = (chemin, options = {}) => fetch(`http://${hote}:${port}/${chemin}.json?ns=${espace}&access_token=owner`, options);
const pause = ms => new Promise(r => setTimeout(r, ms));
const jusqua = async (f, quoi) => { for (let i = 0; i < 400; i++) { if (await f()) return; await pause(25); } assert.fail(`délai dépassé : ${quoi}`); };
const json = x => JSON.parse(JSON.stringify(x));

const regles = await rest('.settings/rules', { method: 'PUT', body: await readFile(new URL('../firebase.database.rules.json', import.meta.url), 'utf8') });
assert.equal(regles.status, 200, `règles refusées : ${await regles.clone().text()}`);

let n = 0;
async function appareil(courriel) {
  const app = App.initializeApp({ apiKey: 'demo', projectId: 'demo-outil-mj', databaseURL: `http://${hote}:${port}?ns=${espace}` }, `poste-${++n}`);
  const auth = Auth.initializeAuth(app, { persistence: Auth.inMemoryPersistence });
  Auth.connectAuthEmulator(auth, `http://${authHote}`, { disableWarnings: true });
  if (courriel) await Auth.signInWithEmailAndPassword(auth, courriel, 'motdepasse').catch(() => Auth.createUserWithEmailAndPassword(auth, courriel, 'motdepasse'));
  const base = Base.getDatabase(app);
  return { app, base, uid: auth.currentUser?.uid };
}
const refuse = (promesse, quoi) => assert.rejects(promesse, /permission.?denied/i, quoi);

const a = await appareil('alice@control.test'), a2 = await appareil('alice@control.test');
const b = await appareil('bob@control.test'), personne = await appareil(null);
assert.equal(a.uid, a2.uid);
const lieu = (p, uid = a.uid, jeu = 'cthulhu') => Base.ref(p.base, `${RACINE}/${uid}/${jeu}`);
const doc = (plus = {}) => ({ revision: 1, version: 1, outil: '1.0.0', suite: '', ecriture: 'e1', date: 1, etat: 'js:{}', ...plus });

// --- Règles ---
await Base.set(lieu(a), doc());
assert.deepEqual((await Base.get(lieu(a2))).val(), doc());
await refuse(Base.get(lieu(b)), 'lecture par un autre compte');
await refuse(Base.get(lieu(personne)), 'lecture sans compte');
await refuse(Base.set(lieu(b), doc({ revision: 2 })), 'écriture par un autre compte');
await refuse(Base.set(lieu(personne), doc({ revision: 2 })), 'écriture sans compte');
await refuse(Base.set(lieu(a), null), 'effacement');
await refuse(Base.set(lieu(a, a.uid, 'autre-jeu'), doc()), 'jeu inconnu');
for (const [quoi, plus] of [['révision sautée', { revision: 3 }], ['révision identique', { revision: 1 }], ['révision décimale', { revision: 1.5 }],
  ['version en texte', { revision: 2, version: '1' }], ['outil absent', { revision: 2, outil: null }], ['suite en nombre', { revision: 2, suite: 3 }], ['écriture vide', { revision: 2, ecriture: '' }], ['état absent', { revision: 2, etat: null }],
  ['état en objet', { revision: 2, etat: { a: 1 } }], ['date absente', { revision: 2, date: null }], ['champ inconnu', { revision: 2, intrus: 1 }]]) {
  await refuse(Base.set(lieu(a), doc(plus)), quoi);
}
await Base.set(lieu(a), doc({ revision: 2, ecriture: 'e2' }));

// --- Dépôt : transactions concurrentes et supposition nulle ---
const depot = p => creerDepot({ sdk: Base, base: p.base, uid: a.uid, jeu: 'imperium', delaiCoupure: 0 });
const essai = (p, nom) => depot(p).transaction(actuel => (actuel ? undefined : doc({ ecriture: nom })));
const [un, deux] = await Promise.all([essai(a, 'un'), essai(a2, 'deux')]);
assert.equal(Number(un.ecrit) + Number(deux.ecrit), 1, 'une seule création gagne');
assert.equal(un.document.ecriture, deux.document.ecriture);
const suite = await depot(a2).transaction(actuel => (!actuel ? doc({ ecriture: 'trois', revision: 9 }) : actuel.ecriture === un.document.ecriture ? { ...doc({ ecriture: 'trois' }), revision: 2 } : undefined));
assert.equal(suite.ecrit, true); assert.equal(suite.document.revision, 2);
const perimee = await depot(a).transaction(actuel => (!actuel ? doc({ ecriture: 'x', revision: 2 }) : actuel.ecriture === un.document.ecriture ? doc({ ecriture: 'x', revision: 2 }) : undefined));
assert.equal(perimee.ecrit, false); assert.equal(perimee.document.ecriture, 'trois');

// --- Deux postes entiers, L'Ombre (la plus grosse séance) ---
async function poste(p) {
  const seance = creerSeance({ indexedDB: new IDBFactory(), stockage: null });
  await seance.demarrer();
  const s = { seance, p, conflits: 0, receptions: 0 };
  s.synchro = creerSynchroJeu({ uid: p.uid, port: seance.synchro, delai: 20, surConflit: c => { if (c) s.conflits++; }, surReception: () => s.receptions++,
    depot: creerDepot({ sdk: Base, base: p.base, uid: p.uid, jeu: 'ombre', delaiCoupure: 0 }) });
  s.synchro.demarrer();
  s.retirer = k => seance.agir('x', e => ({ ...e, reserve: { ...e.reserve, profils: e.reserve.profils.slice(k) } }));
  s.contenu = () => json(seance.exporter().contenu);
  s.repos = () => jusqua(() => s.synchro.etat.code === 'a-jour', `à jour (${s.synchro.etat.code} ${s.synchro.etat.erreur?.message})`);
  return s;
}
const p1 = await poste(a), p2 = await poste(a2);
await p1.repos(); await p2.repos();
p1.retirer(1);
await jusqua(() => p2.receptions === 1, 'réception'); await p1.repos(); await p2.repos();
assert.deepEqual(p2.contenu(), p1.contenu());
// hors ligne : plusieurs actions, envoi au retour, sans question
Base.goOffline(a2.base);
await jusqua(() => p2.synchro.etat.code === 'hors-ligne', 'hors ligne');
p2.retirer(1); await pause(60); p2.retirer(1); await pause(60);
Base.goOnline(a2.base);
await p2.repos(); await jusqua(() => p1.contenu().reserve.profils.length === p2.contenu().reserve.profils.length, 'rattrapage');
assert.deepEqual(p1.contenu(), p2.contenu()); assert.equal(p1.conflits + p2.conflits, 0);
// conflit
Base.goOffline(a2.base); p2.retirer(1); await pause(60); p1.retirer(3); await p1.repos();
Base.goOnline(a2.base);
await jusqua(() => p2.synchro.conflit, 'question');
const attendu = p2.contenu();
await p2.synchro.resoudre('ici', p2.synchro.conflit.id); await p2.repos();
await jusqua(() => JSON.stringify(p1.contenu()) === JSON.stringify(attendu), 'la version gardée arrive sur l’autre poste');
assert.equal(p1.conflits, 0);
// coupure en plein envoi, dix fois
for (let i = 0; i < 10; i++) {
  p1.seance.agir('x', e => ({ ...e, rencontre: null, reserve: { ...e.reserve, profils: e.reserve.profils.slice(1) } }));
  await pause(20 + i * 6); Base.goOffline(a.base); await pause(10); Base.goOnline(a.base);
  await p1.repos();
}
await jusqua(() => JSON.stringify(p2.contenu()) === JSON.stringify(p1.contenu()), 'B suit après les coupures');
assert.equal(p1.conflits, 0, 'une coupure en plein envoi ne pose pas de question');

// --- Règle absente : le jeu le dit et continue ---
await rest('.settings/rules', { method: 'PUT', body: JSON.stringify({ rules: { autre: { '.read': false } } }) });
const c = await poste(await appareil('alice@control.test'));
await jusqua(() => c.synchro.etat.code === 'refus', 'refus');
assert.equal(c.retirer(1).change, true);

console.log('PASS synchronisation des jeux sur émulateur');
process.exit(0);
