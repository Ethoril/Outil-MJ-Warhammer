import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
export const R = new URL('../../../', import.meta.url).href;
const req = createRequire(import.meta.url);
export const { IDBFactory } = await import(pathToFileURL(req.resolve('fake-indexeddb')).href);
export const { createPersistence } = await import(R + 'js/core/persistence.js');
export const { createStore } = await import(R + 'js/core/store.js');
export const { createSyncSession, normalizeRemoteDocument: normal } = await import(R + 'js/core/sync-session.js');
export const { applyOperation, createSyncDocument } = await import(R + 'js/core/sync-protocol.js');
export const { rtdb } = await import(R + 'tests/unit/stockage/rtdb.helper.js');
export const attendre = (ms = 60) => new Promise(r => setTimeout(r, ms));
/** Attend un fait plutôt qu'une durée (60 ms ne suffisent pas à deux postes sur une machine chargée). Au bout de `delai`, rend la
 * main sans erreur : c'est l'assertion qui suit qui dit ce qui manque. */
export async function jusqua(condition, delai = 5000) {
  const fin = Date.now() + delai;
  while (!condition() && Date.now() < fin) await attendre(5);
}
export const idsDuCompte = srv => Object.values(srv.racine?.state?.reserve || {}).map(p => p.id);
export const profil = (id, x = {}) => ({ id, name: id, kind: 'PNJ', hp: 12, initiative: 30,
  caracs: { CC: 30, E: 30, FM: 30, I: 30, Ag: 30 }, ...x });

/** Compte distant partagé par plusieurs postes ; il perd les null et les listes vides, comme RTDB. */
export function serveur() {
  let racine = null;
  const abonnes = new Set();
  const s = {
    porte: null,
    get racine() { return racine; },
    transport: () => ({
      subscribe(fn) {
        abonnes.add(fn);
        queueMicrotask(() => fn(structuredClone(racine)));
        return () => abonnes.delete(fn);
      },
      async read() {
        if (s.porte) await s.porte();
        return structuredClone(racine);
      },
      async transaction(op) {
        const r = applyOperation(racine == null ? null : normal(racine), op);
        if (r.applied) {
          racine = rtdb(r.document);
          for (const f of abonnes) f(structuredClone(racine));
        }
        return { status: r.applied || r.status === 'duplicate' ? 'committed' : 'aborted', root: structuredClone(racine) };
      }
    })
  };
  return s;
}

export async function poste(t, srv, nom) {
  const contextId = 'account:test', evts = [], statuts = [];
  const persistence = createPersistence({ indexedDB: new IDBFactory(), contextId, dbName: nom });
  const store = createStore({ storage: null, persistence, contextId,
    onSyncStatus: x => statuts.push(x), bus: { emit: (e, p) => evts.push([e, p]) } });
  t.after(() => { store.detachSync(); persistence.close(); });
  await store.ready;
  if (srv) {
    store.attachSync({ contextId, createSession: o => createSyncSession({ ...o, transport: srv.transport() }) });
    await jusqua(() => statuts.includes('synced'));
  }
  return { store, persistence, evts, statuts };
}
