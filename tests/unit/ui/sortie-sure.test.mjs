import test from 'node:test';
import assert from 'node:assert/strict';
import { creerSortieSure } from '../../../js/ui/sortie-sure.js';

function simuler(options = {}) {
  const etat = { revision: 1, confirmee: 1, disponible: true, enAttente: false, erreur: null, modifiee: false };
  const fenetre = new EventTarget();
  let departs = 0, questions = 0;
  const sortie = creerSortieSure({ fenetre, etatSauvegarde: () => etat, attendre: async () => {},
    demander: async () => { questions++; return false; }, ...options });
  return { etat, fenetre, sortie,
    quitter: () => sortie.quitter(() => { departs++; }),
    bilan: () => [departs, questions],
    avertit() {
      const evenement = new Event('beforeunload', { cancelable: true });
      Object.defineProperty(evenement, 'returnValue', { writable: true });
      return !fenetre.dispatchEvent(evenement);
    }
  };
}

test('un échec après une réussite impose un choix et empêche la mise à jour', async () => {
  const { etat, sortie, quitter, avertit, bilan } = simuler();
  assert.equal(avertit(), false);
  etat.revision++;
  etat.erreur = new DOMException('Quota dépassé', 'QuotaExceededError');
  assert.equal(avertit(), true);
  assert.equal(await sortie.actualisable(), false);
  assert.equal(await quitter(), false);
  assert.deepEqual(bilan(), [0, 1]);
  etat.confirmee = etat.revision;
  etat.erreur = null;
  assert.equal(avertit(), false);
  assert.equal(await sortie.actualisable(), true);
  assert.equal(await quitter(), true);
  assert.deepEqual(bilan(), [1, 1]);
});

test('la copie locale suffit pour changer de jeu, une lecture en erreur interdit une mise à jour', async () => {
  const { etat, quitter, sortie, bilan } = simuler();
  etat.erreur = new Error('Lecture impossible');
  etat.disponible = false;
  assert.equal(await sortie.actualisable(), false);
  assert.equal(await quitter(), true);
  assert.deepEqual(bilan(), [1, 0]);
});

test('une attente interminable rend la main sans valider le second départ', async () => {
  const { etat, quitter, sortie, bilan } = simuler({ attendre: () => new Promise(() => {}), delai: 10 });
  etat.enAttente = true;
  const demandes = [quitter(), quitter(), sortie.actualisable()];
  assert.deepEqual(await Promise.all(demandes), [false, false, false]);
  assert.deepEqual(bilan(), [0, 1]);
});

test('une autorisation de quitter ne vaut ni pour un retour arrière ni pour une nouvelle fermeture', async () => {
  const { etat, fenetre, quitter, avertit, bilan } = simuler({ demander: async () => true });
  etat.modifiee = true;
  assert.equal(avertit(), true);
  assert.equal(await quitter(), true);
  assert.equal(avertit(), false);
  fenetre.dispatchEvent(new Event('pageshow'));
  assert.equal(avertit(), true);
  assert.deepEqual(bilan(), [1, 0]);
});

test('une déconnexion forcée masque la séance, ferme le dialogue et annule un départ en cours', async () => {
  const choix = Promise.withResolvers();
  let ferme = false;
  const { etat, fenetre, quitter, sortie, avertit, bilan } = simuler({ demander: () => choix.promise });
  fenetre.document = { body: { hidden: false }, querySelectorAll: () => [{ close: () => { ferme = true; } }] };
  etat.modifiee = true;
  const demande = quitter();
  await Promise.resolve();
  sortie.fermer();
  choix.resolve(true);
  assert.equal(await demande, false);
  assert.equal(ferme, true);
  assert.equal(fenetre.document.body.hidden, true);
  assert.equal(avertit(), false);
  assert.deepEqual(bilan(), [0, 0]);
});
