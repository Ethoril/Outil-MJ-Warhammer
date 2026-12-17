import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createPorteConnexion, decisionPorteContextReady } from '../../../js/ui/porte-connexion.js';
import { createStore } from '../../../js/core/store.js';

// Rejouer les branchements réels du démarrage avec un adaptateur local et une lecture suspendue.
// N’initialiser ni le SDK, ni le reste de l’interface.
function raccorder(Store, Bus, appPersistence = {}) {
  const source = readFileSync(new URL('../../../js/main.js', import.meta.url), 'utf8');
  function section(debut, fin) {
    const i = source.indexOf(debut), j = source.indexOf(fin, i);
    assert.ok(i >= 0 && j > i, 'Branchement de démarrage introuvable ' + debut);
    return source.slice(i, j);
  }
  const dom = new Map(), rappels = { fermetures: 0, ouvertures: 0 };
  const document = { getElementById(id) {
    if (!dom.has(id)) dom.set(id, { style: {} });
    return dom.get(id);
  } };
  runInNewContext([
    section('function fermerCompte()', 'const storeReady ='),
    section('const loginScreen =', 'if (!appPersistence && !Store.'),
    section('let compteOuvert =', 'let remoteAdapterStarting'),
    'demarrerLiaisonCarte = actif;',
    section('    initFirebaseSync(', '    remoteAdapterLoaded = firebaseReady();')
  ].join('\n'), {
    Store, Bus, document, appPersistence, createPorteConnexion, decisionPorteContextReady,
    initFirebaseSync(ouvrir, _, fermer) { Object.assign(rappels, { ouvrir, fermer }); },
    sortie: { fermer() { rappels.fermetures++; } }, location: { reload() {} },
    actif() { rappels.ouvertures++; },
    showToast(_m, _t, action) { if (action) rappels.reessayer = action.onClick; }
  });
  return { rappels, outil: dom.get('app-content') };
}

for (const reprise of [false, true]) {
  const phase = reprise ? 'Réessayer' : 'la première lecture';
  test('Déconnexion pendant ' + phase + ' • la réponse tardive laisse le compte fermé', async t => {
    t.mock.method(console, 'error', () => {});
    const debut = Promise.withResolvers(), fin = Promise.withResolvers(), echec = Promise.withResolvers();
    const Bus = {
      on(nom, fn) { this[nom] = fn; },
      emit(nom, ev) {
        this[nom]?.(ev);
        if (nom === 'context:ready' && !ev.ok) echec.resolve();
      }
    };
    let lectures = 0, sessions = 0;
    const factory = id => ({ async load() {
      if (id === 'guest') return { reserve: [], combat: {} };
      if (reprise && ++lectures === 1) throw Error('Lecture interrompue');
      debut.resolve();
      return fin.promise;
    } });
    const store = createStore({ storage: null, persistence: factory('guest'), persistenceFactory: factory, bus: Bus });
    await store.ready;
    const { rappels, outil } = raccorder(store, Bus);
    rappels.fermer();
    assert.equal(rappels.fermetures, 0);
    rappels.ouvrir({ contextId: 'account:essai', createSession() { sessions++; throw Error('Session inattendue'); } });
    let action;
    if (reprise) {
      await echec.promise;
      action = rappels.reessayer();
    }
    await debut.promise;
    rappels.fermer();
    fin.resolve({ schemaVersion: 4, combat: {}, reserve: [{ id: 'p', name: 'Garde', hp: 12, initiative: 30 }] });
    await Promise.all([store.attendreSauvegarde(), action]);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual([outil.style.display, rappels.ouvertures, rappels.fermetures], ['none', 0, 1]);
    assert.equal(sessions, 0);
  });
}

test('Seul le compte encore authentifié peut ouvrir la page', () => {
  const Bus = { on(nom, fn) { this[nom] = fn; } };
  const { rappels, outil } = raccorder({ attachSync() {}, detachSync() {} }, Bus);
  rappels.fermer();
  rappels.ouvrir({ contextId: 'account:actif', createSession() {} });
  Bus['context:ready']({ contextId: 'account:ancien', ok: true });
  assert.equal(outil.style.display, 'none');
  Bus['context:ready']({ contextId: 'account:actif', ok: true });
  assert.equal(outil.style.display, 'block');
  rappels.fermer();
  assert.deepEqual([outil.style.display, rappels.ouvertures, rappels.fermetures], ['none', 1, 1]);
});

test('Sans IndexedDB la connexion peut toujours ouvrir puis fermer la page', () => {
  const { rappels, outil } = raccorder({ attachSync() {}, detachSync() {} }, { on() {} }, null);
  rappels.fermer();
  rappels.ouvrir({ contextId: 'account:actif', createSession() {} });
  assert.equal(outil.style.display, 'block');
  rappels.fermer();
  assert.deepEqual([outil.style.display, rappels.ouvertures, rappels.fermetures], ['none', 1, 1]);
});
