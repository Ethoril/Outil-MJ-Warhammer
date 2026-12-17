import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../../../js/core/store.js';

const profil = { id: 'garde', name: 'Garde', hp: 12, initiative: 30 };
const initial = { revision: 0, confirmee: 0, modifiee: false, disponible: true, enAttente: false, erreur: null };
const persistance = () => ({ load: async () => null, saveAtomic: async () => ({ ok: true }) });

test('Sortie Warhammer — lecture refusée, puis réouverture sans modification fictive', async () => {
  const lecture = Promise.withResolvers();
  const base = persistance();
  base.load = () => lecture.promise;
  const store = createStore({ storage: null, persistence: base });
  assert.deepEqual(store.etatSauvegarde(), { ...initial, disponible: false, enAttente: true });
  const attente = store.attendreSauvegarde();
  const erreur = new Error('Lecture interdite');
  lecture.reject(erreur);
  await attente;
  assert.deepEqual(store.etatSauvegarde(), { ...initial, disponible: false, erreur });
  assert.equal(store.addProfile(profil), false);
  base.load = async () => null;
  await store.retryHydration();
  assert.deepEqual(store.etatSauvegarde(), initial);
});

test('Sortie Warhammer — sans IndexedDB, le repli partiel ne confirme pas une séance', () => {
  for (const storage of [null, { getItem: () => null, setItem() {} }]) {
    const store = createStore({ storage });
    assert.deepEqual(store.etatSauvegarde(), { ...initial, disponible: false });
    store.log('Jet fictif');
    assert.deepEqual(store.etatSauvegarde(), { ...initial, disponible: false, revision: 1, modifiee: true });
    assert.equal(JSON.parse(store.getFullJSON()).log[0].text, 'Jet fictif');
  }
});

test('Sortie Warhammer — attendre les commandes lentes, y compris le journal hors historique', async () => {
  const base = persistance();
  const store = createStore({ storage: null, persistence: base });
  await store.ready;
  const profilEcrit = Promise.withResolvers();
  const journalEcrit = Promise.withResolvers();
  const debutJournal = Promise.withResolvers();
  base.saveAtomic = ({ state }) => {
    if (!state.log.length) return profilEcrit.promise;
    debutJournal.resolve();
    return journalEcrit.promise;
  };
  const profilEnCours = store.addProfile(profil);
  assert.equal(store.etatSauvegarde().enAttente, true);
  assert.equal(store.etatSauvegarde().modifiee, true);
  const attenteProfil = store.attendreSauvegarde();
  const jet = store.log('Jet tardif');
  let termine = false;
  const attenteDeux = store.attendreSauvegarde().then(() => { termine = true; });
  profilEcrit.resolve({ ok: true });
  await Promise.all([profilEnCours, attenteProfil, debutJournal.promise]);
  assert.equal(termine, false);
  assert.equal(store.etatSauvegarde().enAttente, true);
  assert.equal(store.etatSauvegarde().confirmee, 1);
  journalEcrit.resolve({ ok: true });
  await Promise.all([jet, attenteDeux]);
  assert.deepEqual(store.etatSauvegarde(), { ...initial, revision: 2, confirmee: 2 });
  assert.equal(store.getLocalRevision(), 1);
  assert.equal(store.getLog()[0].text, 'Jet tardif');
});

test('Sortie Warhammer — un refus n’applique pas le brouillon. Une nouvelle réussite efface l’erreur', async () => {
  const base = persistance();
  const store = createStore({ storage: null, persistence: base });
  await store.ready;
  await store.addProfile(profil);
  const erreur = new Error('Quota dépassé');
  base.saveAtomic = async () => ({ ok: false, error: erreur });
  assert.equal((await store.log('Jet refusé')).ok, false);
  assert.deepEqual(store.etatSauvegarde(), { ...initial, revision: 1, confirmee: 1, erreur });
  assert.equal(store.getLog().length, 0);
  base.saveAtomic = persistance().saveAtomic;
  const annulation = store.undo();
  assert.equal(store.etatSauvegarde().enAttente, true);
  await store.attendreSauvegarde();
  assert.equal(await annulation, true);
  assert.deepEqual(store.etatSauvegarde(), { ...initial, revision: 2, confirmee: 2 });
  const retablissement = store.redo();
  assert.equal(store.etatSauvegarde().enAttente, true);
  await store.attendreSauvegarde();
  assert.equal(await retablissement, true);
  assert.deepEqual(store.etatSauvegarde(), { ...initial, revision: 3, confirmee: 3 });
});

test('Sortie Warhammer — le bac à sable reste exposé jusqu’au retour à la séance enregistrée', async () => {
  const store = createStore({ storage: null, persistence: persistance() });
  await store.ready;
  await store.addProfile(profil);
  await store.saveEncounter({ id: 'enc', title: 'test', entries: [{ id: 'e1', profileId: profil.id, quantity: 1, zone: 'active' }] });
  const avant = store.etatSauvegarde();
  await store.launchEncounter('enc');
  await store.log('Jet temporaire');
  assert.deepEqual(store.etatSauvegarde(), { ...avant, revision: avant.revision + 2, modifiee: true });
  await store.suspendActiveScene();
  assert.deepEqual(store.etatSauvegarde(), avant);
});

test('Sortie Warhammer — attendre la copie locale du compte, sans attendre son envoi distant', async () => {
  const store = createStore({ storage: null, persistence: persistance() });
  await store.ready;
  const copie = Promise.withResolvers();
  const envoi = Promise.withResolvers();
  let envois = 0;
  let operation = copie;
  store.attachSync({ createSession: () => ({
    open: async () => {},
    reconcile: async () => ({ status: 'synced' }),
    enqueue: () => operation.promise,
    flush: () => { envois++; return envoi.promise; },
    idle: () => envoi.promise
  }) });
  await new Promise(resolve => setImmediate(resolve));
  const commande = store.addProfile(profil);
  assert.equal(store.etatSauvegarde().enAttente, true);
  copie.resolve({ ok: true });
  await store.attendreSauvegarde();
  await commande;
  assert.equal(envois, 1);
  assert.deepEqual(store.etatSauvegarde(), { ...initial, revision: 1, confirmee: 1 });
  operation = Promise.withResolvers();
  const erreur = new Error('Copie impossible');
  const refus = assert.rejects(store.updateProfile(profil.id, { name: 'Autre' }), erreur);
  operation.reject(erreur);
  await Promise.all([refus, store.attendreSauvegarde()]);
  assert.deepEqual(store.etatSauvegarde(), { ...initial, revision: 1, confirmee: 1, erreur });
  assert.equal(store.getProfile(profil.id).name, profil.name);
  envoi.resolve();
});

test('Sortie Warhammer — l’ouverture du compte doit finir avant de confirmer l’état', async () => {
  const contexte = persistance();
  const lecture = Promise.withResolvers();
  contexte.load = () => lecture.promise;
  const store = createStore({ storage: null, persistence: persistance(), persistenceFactory: () => contexte });
  await store.ready;
  await store.log('Autre contexte');
  const changement = store.switchContext('account:test');
  assert.equal(store.etatSauvegarde().enAttente, true);
  const attente = store.attendreSauvegarde();
  const erreur = new Error('Première écriture refusée');
  contexte.saveAtomic = async () => ({ ok: false, error: erreur });
  lecture.resolve(null);
  await attente;
  assert.deepEqual(store.etatSauvegarde(), { ...initial, disponible: false, erreur });
  assert.equal((await changement).ok, false);
});
