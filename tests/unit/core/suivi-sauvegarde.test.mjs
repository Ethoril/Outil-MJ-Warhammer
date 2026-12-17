// Lot 02. La promesse de fin de file se résout même si IndexedDB refuse l’écriture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBDatabase, IDBFactory } from 'fake-indexeddb';
import { creerSeance as cthulhu } from '../../../cthulhu/app.js';
import { creerSeance as imperium } from '../../../imperium/seance.js';
import { creerSeance as ombre } from '../../../ombre/seance.js';
import { creerSuiviSauvegarde } from '../../../js/core/suivi-sauvegarde.js';

const depart = { revision: 0, confirmee: 0, modifiee: false, disponible: false, enAttente: false, erreur: null };
const pret = { ...depart, disponible: true };
const modifier = seance => seance.agir('essai', etat => ({
  ...etat, reserve: { ...etat.reserve, profils: etat.reserve.profils.slice(1) }
}));

for (const [jeu, creerSeance] of Object.entries({ cthulhu, imperium, ombre })) {
  test(`${jeu} sans base : seules les actions effectives exposent une modification`, async () => {
    const s = creerSeance({ indexedDB: null, stockage: null });
    assert.deepEqual(s.etatSauvegarde(), depart);
    const debut = s.demarrer();
    assert.equal(s.etatSauvegarde().enAttente, true);
    await assert.rejects(debut, /IndexedDB indisponible/);
    await s.attendre();
    const { erreur } = s.etatSauvegarde();
    assert.match(erreur.message, /IndexedDB indisponible/);
    assert.deepEqual(s.etatSauvegarde(), { ...depart, erreur });
    assert.equal(s.agir('sans effet', etat => etat).change, false);
    assert.equal(s.annuler(), false);
    await assert.rejects(s.importer('x'), /JSON/);
    assert.equal(s.etatSauvegarde().revision, 0);
    assert.equal(modifier(s).change, true);
    await s.attendre();
    assert.deepEqual(s.etatSauvegarde(), { ...depart, revision: 1, modifiee: true, erreur });
    const fichier = JSON.stringify(s.exporter());
    assert.equal(s.etatSauvegarde().modifiee, true);
    assert.equal(s.annuler(), true);
    assert.equal(s.retablir(), true);
    const avant = s.etat;
    await assert.rejects(s.effacer(), /point de restauration/);
    await assert.rejects(s.importer(fichier), /point de restauration/);
    assert.equal(s.etat, avant);
    assert.equal(s.peutAnnuler(), true);
    assert.deepEqual(s.etatSauvegarde(), { ...depart, revision: 3, modifiee: true, erreur });
    s.fermer();
  });

  test(`${jeu} : confirmation, restauration et reprise ne changent pas le format`, async () => {
    const options = { indexedDB: new IDBFactory(), stockage: null };
    const s = creerSeance(options);
    assert.equal(await s.demarrer(), 'neuve');
    assert.deepEqual(s.etatSauvegarde(), pret);
    const taille = s.etat.reserve.profils.length;
    assert.equal(modifier(s).change, true);
    assert.deepEqual(s.etatSauvegarde(), { ...pret, revision: 1, modifiee: true, enAttente: true });
    await s.attendre();
    assert.deepEqual(s.etatSauvegarde(), { ...pret, revision: 1, confirmee: 1 });
    await s.effacer();
    await s.restaurer((await s.versions())[0].id);
    assert.deepEqual(s.etatSauvegarde(), { ...pret, revision: 3, confirmee: 3 });
    assert.equal(s.etat.reserve.profils.length, taille - 1);
    s.fermer();

    const reprise = creerSeance(options);
    assert.equal(await reprise.demarrer(), 'reprise');
    assert.deepEqual(reprise.etatSauvegarde(), pret);
    assert.equal(reprise.etat.reserve.profils.length, taille - 1);
    assert.equal('revision' in reprise.exporter().contenu, false);
    reprise.fermer();
  });

  test(`${jeu} sans base : ouvrir un premier fichier en mémoire reste possible, le remplacer est refusé`, async () => {
    const s = creerSeance({ indexedDB: null, stockage: null });
    await assert.rejects(s.demarrer(), /IndexedDB/);
    const fichier = s.exporter();
    fichier.contenu.reserve = { ...fichier.contenu.reserve, profils: fichier.contenu.reserve.profils.slice(1) };
    const texte = JSON.stringify(fichier);
    await s.importer(texte);
    assert.equal(s.etat.reserve.profils.length, fichier.contenu.reserve.profils.length);
    assert.equal(s.etatSauvegarde().modifiee, true);
    await assert.rejects(s.importer(texte), /point de restauration/);
    assert.deepEqual(s.etatSauvegarde().revision, 1);
    s.fermer();
  });

  for (const geste of ['importer', 'effacer', 'restaurer']) {
    test(`${jeu} · ${geste} : un échec isolé préserve la séance et son historique, même après une autre écriture`, async () => {
      const options = { indexedDB: new IDBFactory(), stockage: null };
      const s = creerSeance(options);
      await s.demarrer();
      const fichier = JSON.stringify(s.exporter());
      await s.effacer(); // point témoin pour Restaurer
      const versions = await s.versions();
      modifier(s);
      modifier(s);
      s.annuler();
      await s.attendre();
      const avant = structuredClone(s.etat);
      const historique = structuredClone(s.historique);
      const numero = s.etatSauvegarde().revision;
      const proto = IDBDatabase.prototype;
      const transaction = proto.transaction;
      let pannes = 0;
      proto.transaction = function (noms, mode, ...suite) {
        if (mode === 'readwrite' && !pannes) {
          pannes++;
          throw new DOMException('Quota dépassé', 'QuotaExceededError');
        }
        return transaction.call(this, noms, mode, ...suite);
      };
      const lancer = () => s[geste](geste === 'importer' ? fichier : versions[0].id);
      try {
        await assert.rejects(lancer(), /point de restauration/);
      } finally {
        proto.transaction = transaction;
      }
      assert.equal(pannes, 1);
      assert.deepEqual(s.etat, avant);
      assert.deepEqual(s.historique, historique);
      assert.equal(s.etatSauvegarde().revision, numero);
      assert.equal(s.etatSauvegarde().erreur.name, 'QuotaExceededError');
      assert.deepEqual(await s.versions(), versions);
      assert.ok(s.retablir());
      await s.attendre();
      assert.equal(s.etatSauvegarde().erreur, null);
      s.fermer();
      const reprise = creerSeance(options);
      assert.equal(await reprise.demarrer(), 'reprise');
      assert.ok(reprise.annuler());
      assert.deepEqual(reprise.etat, avant);
      await reprise.attendre();
      reprise.fermer();
    });
  }

  test(`${jeu} : aucune commande intercalée pendant la validation du remplacement`, async () => {
    const s = creerSeance({ indexedDB: new IDBFactory(), stockage: null });
    await s.demarrer();
    const debut = s.exporter().contenu;
    modifier(s);
    modifier(s);
    s.annuler();
    const avant = s.etat;
    const fin = s.effacer();
    assert.equal(s.etat, avant, 'pas de changement anticipé');
    assert.equal(s.etatSauvegarde().enAttente, true);
    assert.equal(modifier(s).change, false);
    assert.equal(s.annuler(), false);
    assert.equal(s.retablir(), false);
    await assert.rejects(s.effacer(), /en cours/);
    await fin;
    assert.deepEqual(s.etat, debut);
    const versions = await s.versions();
    assert.equal(versions.length, 1);
    await s.restaurer(versions[0].id);
    assert.deepEqual(s.etat, avant);
    s.fermer();
  });
}

function simulation(persistance, surSauvegarde = () => {}) {
  let valeur = 0;
  return creerSuiviSauvegarde({
    creerPersistance: () => ({ async open() {}, async load() { return null; }, close() {}, ...persistance }),
    instantane: () => ({ valeur: ++valeur }),
    reprendre: () => {},
    surSauvegarde
  });
}

test('la file inclut la lecture initiale et ne retente aucune transaction si elle échoue', async () => {
  const lecture = Promise.withResolvers();
  let tentatives = 0;
  const suivi = simulation({
    load() { tentatives++; return lecture.promise; },
    saveAtomic() { tentatives++; },
    listRestorePoints() { tentatives++; }
  });
  const debut = suivi.demarrer();
  const attente = suivi.attendre();
  assert.deepEqual(suivi.etatSauvegarde(), { ...depart, enAttente: true });
  const erreur = new Error('Lecture refusée');
  lecture.reject(erreur);
  await assert.rejects(debut, erreur);
  await attente;
  assert.deepEqual(suivi.etatSauvegarde(), { ...depart, erreur });
  await suivi.ecrire();
  assert.deepEqual(await suivi.points(), []);
  assert.equal(tentatives, 1);
  assert.deepEqual(suivi.etatSauvegarde(), { ...depart, revision: 1, modifiee: true, erreur });
});

test('deux écritures lentes, puis quota dépassé et reprise sur une nouvelle action', async () => {
  const premiere = Promise.withResolvers(), seconde = Promise.withResolvers();
  const notifications = [], valeurs = [];
  const suivi = simulation({
    async saveAtomic({ state }) {
      valeurs.push(state.valeur);
      if (state.valeur === 2) await premiere.promise;
      if (state.valeur === 3) await seconde.promise;
    }
  }, erreur => notifications.push(erreur));
  assert.equal(await suivi.demarrer(), 'neuve');
  suivi.ecrire();
  const ancienneFile = suivi.attendre();
  suivi.ecrire();
  const derniereFile = suivi.attendre();
  assert.notEqual(ancienneFile, derniereFile);
  await Promise.resolve();
  assert.deepEqual(valeurs, [1, 2]);
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, revision: 2, modifiee: true, enAttente: true });
  premiere.resolve();
  await ancienneFile;
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, revision: 2, confirmee: 1, modifiee: true, enAttente: true });
  const erreur = new DOMException('Quota dépassé', 'QuotaExceededError');
  seconde.reject(erreur);
  await derniereFile;
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, revision: 2, confirmee: 1, modifiee: true, erreur });
  suivi.ecrire();
  assert.equal(suivi.etatSauvegarde().erreur, erreur);
  await suivi.attendre();
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, revision: 3, confirmee: 3 });
  assert.deepEqual(notifications, [null, null, erreur, null]);
  assert.deepEqual(valeurs, [1, 2, 3, 4]);
});

test('une première écriture refusée laisse la séance neuve sans action à perdre', async () => {
  const erreur = new DOMException('Quota dépassé', 'QuotaExceededError');
  const suivi = simulation({ saveAtomic() { throw erreur; } });
  assert.equal(await suivi.demarrer(), 'neuve');
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, erreur });
  await suivi.ecrire();
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, erreur, revision: 1, modifiee: true });
});

test('pendant la lecture, une action en mémoire et une séance existante restent toutes deux intactes', async () => {
  const options = { indexedDB: new IDBFactory(), stockage: null };
  const initiale = cthulhu(options);
  await initiale.demarrer();
  const taille = initiale.etat.reserve.profils.length;
  modifier(initiale);
  modifier(initiale);
  await initiale.attendre();
  initiale.fermer();

  const active = cthulhu(options);
  const lecture = active.demarrer();
  modifier(active);
  await assert.rejects(lecture, /modifiée pendant la lecture/);
  await active.attendre();
  assert.equal(active.etatSauvegarde().disponible, false);
  assert.equal(active.etatSauvegarde().modifiee, true);
  assert.equal(active.exporter().contenu.reserve.profils.length, taille - 1);
  active.fermer();

  const relue = cthulhu(options);
  assert.equal(await relue.demarrer(), 'reprise');
  assert.equal(relue.etat.reserve.profils.length, taille - 2);
  relue.fermer();
});

test('la création de la séance ne confirme pas une action ajoutée pendant sa première écriture', async () => {
  const debut = Promise.withResolvers(), fin = Promise.withResolvers(), action = Promise.withResolvers();
  const suivi = simulation({
    saveAtomic({ state }) {
      if (state.valeur === 1) { debut.resolve(); return fin.promise; }
      return action.promise;
    }
  });
  const creation = suivi.demarrer();
  await debut.promise;
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, enAttente: true });
  suivi.ecrire();
  fin.resolve();
  assert.equal(await creation, 'neuve');
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, enAttente: true, revision: 1, modifiee: true });
  action.resolve();
  await suivi.attendre();
  assert.deepEqual(suivi.etatSauvegarde(), { ...pret, revision: 1, confirmee: 1 });
});
