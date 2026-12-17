import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createPersistence } from '../../../js/core/persistence.js';
import { createStore } from '../../../js/core/store.js';
import { createSyncSession } from '../../../js/core/sync-session.js';
import { applyOperation, createSyncDocument } from '../../../js/core/sync-protocol.js';

const profil = id => ({ id, name: id, hp: 12, initiative: 30 });
const distant = revision => createSyncDocument({
  schemaVersion: 4, reserve: revision === 1 ? [] : [profil('distant')]
}, { revision });

// Lecture 1 à l'ouverture, 2 pendant la réconciliation, 3 sur notification.
// La commande locale est confirmée avant de rendre la main au transport.
async function suspendre(t, numero, revision) {
  const contexte = 'account:test';
  const persistence = createPersistence({ indexedDB: new IDBFactory(), contextId: contexte });
  const debut = Promise.withResolvers(), suite = Promise.withResolvers();
  const prete = Promise.withResolvers(), fin = Promise.withResolvers();
  const envois = [];
  let compteur = 0, notifier, racine = distant(1);
  const transport = {
    subscribe(fn) { notifier = fn; return () => {}; },
    async read() {
      if (++compteur === numero) {
        debut.resolve();
        await suite.promise;
        racine = distant(revision);
      }
      return racine;
    },
    async transaction(operation) {
      envois.push(operation);
      const resultat = applyOperation(racine, operation);
      racine = resultat.document;
      return { status: resultat.applied ? 'committed' : 'aborted', root: racine };
    }
  };
  const store = createStore({ storage: null, persistence, contextId: contexte,
    onSyncStatus(statut) {
      if (statut === 'synced' || statut === 'conflict') {
        if (compteur < numero) prete.resolve();
        else fin.resolve(statut);
      }
    }
  });
  t.after(() => { suite.resolve(); store.detachSync(); persistence.close(); });
  await store.ready;
  store.attachSync({ contextId: contexte, createSession: options => createSyncSession({ ...options, transport }) });
  if (numero === 3) { await prete.promise; notifier(racine); }
  await debut.promise;
  return { store, persistence, envois, reprendre() { suite.resolve(); return fin.promise; } };
}

for (const numero of [1, 2]) {
  test('Commande confirmée pendant la lecture ' + numero + ' et distant concurrent → conflit sans publication', async t => {
    const { store, persistence, envois, reprendre } = await suspendre(t, numero, 2);
    await store.addProfile(profil('local'));
    await store.attendreSauvegarde();
    const avant = await persistence.load();
    assert.equal(avant.syncPending, true);
    assert.equal(store.etatSauvegarde().modifiee, false);
    assert.equal(await reprendre(), 'conflict');
    assert.deepEqual(store.listProfiles().map(p => p.id), ['local']);
    assert.deepEqual(await persistence.load(), avant);
    const conflit = JSON.parse(store.exportSyncConflict());
    assert.equal(conflit.local.state.reserve[0].id, 'local');
    assert.equal(conflit.remote.state.reserve[0].id, 'distant');
    assert.deepEqual(envois, []);
  });
}

test('Commande pendant la deuxième lecture et distant inchangé → publication unique sans conflit', async t => {
  const { store, persistence, envois, reprendre } = await suspendre(t, 2, 1);
  await store.addProfile(profil('local'));
  await store.attendreSauvegarde();
  assert.equal((await persistence.load()).syncPending, true);
  assert.equal(await reprendre(), 'synced');
  assert.equal(envois.length, 1);
  assert.equal(envois[0].state.reserve[0].id, 'local');
  assert.equal((await persistence.load()).reserve[0].id, 'local');
  assert.deepEqual(await persistence.listOutbox(), []);
});

for (const numero of [1, 2, 3]) {
  test('Journal confirmé pendant la lecture ' + numero + ' conservé après réception de la même révision', async t => {
    const { store, persistence, envois, reprendre } = await suspendre(t, numero, 1);
    await store.log('Jet fictif');
    await store.attendreSauvegarde();
    const { log, syncPending } = await persistence.load();
    assert.equal(log[0].text, 'Jet fictif');
    assert.equal(await reprendre(), 'synced');
    assert.deepEqual((await persistence.load()).log, log);
    assert.deepEqual(store.getLog(), log);
    assert.ok(envois.every(operation => !Object.hasOwn(operation.state, 'log')));
    if (!syncPending) assert.deepEqual(envois, []);
  });
}

for (const tardive of [true, false]) {
  test((tardive ? 'Réponse tardive' : 'Notification ancienne') + ' après adoption de la révision 3 → aucun recul du compte', async t => {
    const contextId = 'account:test';
    const persistence = createPersistence({ indexedDB: new IDBFactory(), contextId });
    const racine = n => createSyncDocument({ schemaVersion: 4, reserve: [profil('d' + n)] }, { revision: n });
    const attente = Promise.withResolvers(), suite = Promise.withResolvers(), terminee = Promise.withResolvers();
    let n = 0, notifier, session;
    const transport = {
      subscribe(fn) { notifier = fn; return () => {}; },
      async read() {
        if (++n === 1) return racine(1);
        if (n === 2 && tardive) { attente.resolve(); await suite.promise; return racine(2); }
        return racine(n === 2 || tardive ? 3 : 2);
      },
      transaction() { throw new Error('Envoi inattendu'); }
    };
    const store = createStore({ storage: null, persistence, contextId });
    t.after(() => { suite.resolve(); store.detachSync(); persistence.close(); });
    await store.ready;
    store.attachSync({ contextId, createSession(options) {
      session = createSyncSession({ ...options, transport });
      return { ...session, reconcile: params => session.reconcile(params).finally(terminee.resolve) };
    } });
    if (tardive) await attente.promise;
    else await terminee.promise;
    notifier(racine(tardive ? 3 : 2));
    await session.idle();
    suite.resolve();
    await terminee.promise;
    assert.equal(store.listProfiles()[0].id, 'd3');
    assert.equal((await persistence.load()).reserve[0].id, 'd3');
    assert.equal((await persistence.readSession()).baseRevision, 3);
    assert.deepEqual(await persistence.listOutbox(), []);
  });
}

for (const [numero, journal] of [[0, false], [1, false], [2, false], [2, true]]) {
  const etape = ['l’initialisation du curseur', 'l’ouverture', 'la réconciliation'][numero];
  test((journal ? 'Journal' : 'Profil') + ' modifié entre la lecture locale et l’écriture pendant ' + etape, async t => {
    const contextId = 'account:test';
    const base = createPersistence({ indexedDB: new IDBFactory(), contextId });
    const fin = Promise.withResolvers(), envois = [];
    let n = 0, action;
    const persistence = { ...base,
      async readSession() {
        const session = await base.readSession();
        if (numero === 0 && !action) {
          action = store.addProfile(profil('local'));
          await action;
        }
        return session;
      },
      load() {
        const lu = base.load();
        if (numero > 0 && n === numero && !action) action = journal ? store.log('Jet simultané') : store.addProfile(profil('local'));
        return lu;
      }
    };
    const transport = {
      async read() { n++; return distant(numero < 2 ? 2 : n); },
      transaction(operation) { envois.push(operation); throw new Error('Envoi inattendu'); }
    };
    const store = createStore({ storage: null, persistence, contextId, onSyncStatus(statut) {
      if (statut === 'synced' || statut === 'conflict') fin.resolve(statut);
    } });
    t.after(() => { store.detachSync(); base.close(); });
    await store.ready;
    store.attachSync({ contextId, createSession: options => createSyncSession({ ...options, transport }) });
    const statut = await fin.promise;
    assert.ok(action);
    await action;
    await store.attendreSauvegarde();
    const sauvegarde = await base.load();
    assert.deepEqual(envois, []);
    if (journal) {
      assert.equal(sauvegarde.log[0]?.text, 'Jet simultané');
      assert.deepEqual(store.getLog(), sauvegarde.log);
    } else {
      assert.equal(statut, 'conflict');
      assert.ok(sauvegarde.reserve.some(p => p.id === 'local'));
      assert.ok(store.getProfile('local'));
      assert.equal(sauvegarde.syncPending, true);
      assert.equal((await base.readSession()).baseRevision, Math.max(0, numero - 1));
      const conflit = JSON.parse(store.exportSyncConflict());
      assert.ok(conflit.local.state.reserve.some(p => p.id === 'local'));
      assert.equal(conflit.remote.state.reserve[0].id, 'distant');
    }
  });
}

test('Un accusé tardif ne fait pas reculer le curseur après notification d’une révision plus récente', async t => {
  const persistence = createPersistence({ indexedDB: new IDBFactory() });
  const attente = Promise.withResolvers(), suite = Promise.withResolvers();
  let racine = distant(1), notifier;
  const transport = {
    read: async () => racine,
    subscribe(fn) { notifier = fn; return () => {}; },
    async transaction(operation) {
      racine = applyOperation(racine, operation).document;
      const accuse = racine;
      attente.resolve();
      await suite.promise;
      return { status: 'committed', root: accuse };
    }
  };
  const session = createSyncSession({ persistence, deviceId: 'ici', transport });
  t.after(() => { suite.resolve(); session.stop(); persistence.close(); });
  await session.open();
  const state = { schemaVersion: 4, reserve: [profil('local')] };
  await session.enqueue({ state, localState: state });
  const envoi = session.flush();
  await attente.promise;
  racine = applyOperation(racine, { deviceId: 'autre', sequence: 1, baseRevision: 2, state: distant(3).state }).document;
  notifier(racine);
  await session.idle();
  assert.equal((await persistence.readSession()).baseRevision, 3);
  suite.resolve();
  assert.equal((await envoi).remote.revision, 3);
  assert.equal((await persistence.readSession()).baseRevision, 3);
  assert.equal((await persistence.load()).reserve[0].id, 'distant');
  assert.deepEqual(await persistence.listOutbox(), []);
});

test('Une relecture pendant un conflit conserve la migration v2, les données locales et l’ancien curseur', async t => {
  const persistence = createPersistence({ indexedDB: new IDBFactory() });
  const state = { schemaVersion: 2, reserve: [{ ...profil('local'), armor: { arms: 2 } }],
    combat: { round: 1, participants: [] }, log: ['Jet'], extensions: { temoin: 5 }, syncPending: true };
  await persistence.saveAtomic({ state, session: { protocolVersion: 3, deviceId: 'ici', baseRevision: 1, sequence: 0 } });
  const session = createSyncSession({ persistence, transport: {
    read: async () => distant(2), transaction() { throw new Error('Envoi inattendu'); }
  } });
  t.after(() => { session.stop(); persistence.close(); });
  await session.open();
  assert.equal((await session.reconcile()).status, 'conflict');
  const local = JSON.parse(session.exportConflict()).local.state;
  assert.equal(local.schemaVersion, 4);
  assert.equal(local.reserve[0].armorLocations.rightArm, 2);
  assert.equal(local.extensions.temoin, 5);
  assert.deepEqual(local.log, ['Jet']);
  assert.deepEqual(await persistence.load(), local);
  assert.equal((await persistence.readSession()).baseRevision, 1);
});
