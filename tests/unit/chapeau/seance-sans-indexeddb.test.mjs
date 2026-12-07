// Démarrage quand le navigateur interdit IndexedDB (recette globale du 06/12/2026, MJ-02.1, suite de 4.4.1) :
// certains navigateurs lèvent une SecurityError dès la LECTURE de `indexedDB` (cookies bloqués, profil restreint).
// Pour Cthulhu, Imperium et L'Ombre, `creerSeance()` ne doit pas lever ; `demarrer()` échoue proprement (l'interface
// passe alors en « Sans sauvegarde ») et la séance reste jouable en mémoire. Test écrit avant la correction (Claude).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerSeance as seanceCthulhu } from '../../../cthulhu/app.js';
import { creerSeance as seanceImperium } from '../../../imperium/seance.js';
import { creerSeance as seanceOmbre } from '../../../ombre/seance.js';
import { createPersistence } from '../../../js/core/persistence.js';

/** Faux localStorage vide. */
function stockage() {
  const valeurs = new Map();
  return { getItem: c => (valeurs.has(c) ? valeurs.get(c) : null), setItem: (c, v) => valeurs.set(c, String(v)), removeItem: c => valeurs.delete(c) };
}

/** Rend `globalThis.indexedDB` illisible (SecurityError à la lecture) le temps de `fn`. */
async function sansIndexedDb(fn) {
  const avant = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
  Object.defineProperty(globalThis, 'indexedDB', {
    configurable: true,
    get() { throw new DOMException('Stockage IndexedDB bloqué pour le test', 'SecurityError'); }
  });
  try { return await fn(); } finally {
    if (avant) Object.defineProperty(globalThis, 'indexedDB', avant); else delete globalThis.indexedDB;
  }
}

for (const [jeu, creerSeance] of [['Cthulhu', seanceCthulhu], ['Imperium', seanceImperium], ['L’Ombre', seanceOmbre]]) {
  test(`${jeu} : la séance se crée et reste jouable quand la lecture d’indexedDB lève une SecurityError`, async () => {
    await sansIndexedDb(async () => {
      const seance = creerSeance({ stockage: stockage() });
      await assert.rejects(seance.demarrer(), /IndexedDB indisponible/);
      const resultat = seance.agir('essai', etat => ({ ...etat }));
      assert.equal(resultat.erreur ?? null, null);
      await seance.attendre();
    });
  });
}

test('createPersistence sans indexedDB passé : erreur « IndexedDB indisponible », pas la SecurityError du navigateur', async () => {
  await sansIndexedDb(() => {
    assert.throws(() => createPersistence({ contextId: 'essai' }), /IndexedDB indisponible/);
  });
});
