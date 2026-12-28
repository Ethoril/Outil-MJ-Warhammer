import { applySchemaMigrations, CURRENT_SCHEMA_VERSION } from './migrations.js';
import { migrateSnapshot } from './migrations.js';
import { advanceGameClock } from './v5-game-time.js';
import { validatePrayerSLCaps, getPrayerSLModifiers } from './v5-divine-prayer-caps.js';
import {
  SyncProtocolError,
  adoptSharedState,
  createOperation,
  createSyncDocument,
  sameSharedState,
  transactionUpdate,
  validateSyncDocument
} from './sync-protocol.js';

const PROTOCOL_VERSION = 3;
const clone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
const stableClockValue = value => {
  if (Array.isArray(value)) return `[${value.map(stableClockValue).join(',')}]`;
  if (!value || typeof value !== 'object') return JSON.stringify(value);
  return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${stableClockValue(value[key])}`).join(',')}}`;
};

function normalizeRemoteDocument(raw) {
  // Realtime Database omits empty maps and can return null for a new path.
  // It also removes an empty nested array, so restore only this known canonical
  // registry shape at the remote boundary. Local imports and protocol
  // operations continue through validateSyncDocument without this repair.
  if (raw == null || (typeof raw === 'object' && Object.keys(raw).length === 0)) {
    return createSyncDocument();
  }
  let candidate = raw;
  // Document distant écrit par une version plus ancienne de l'outil : même chaîne de migrations que les sauvegardes
  // locales, pour que l'état distant et l'état local se comparent dans le même schéma.
  const remoteVersion = raw?.state?.schemaVersion;
  if (raw?.state && typeof raw.state === 'object' && !Array.isArray(raw.state) && Number.isInteger(remoteVersion) && remoteVersion >= 3 && remoteVersion < CURRENT_SCHEMA_VERSION) {
    candidate = { ...raw, state: applySchemaMigrations(raw.state).data };
  }
  raw = candidate;
  const access = raw?.state?.extensions?.v5?.divineAccess;
  if (access && typeof access === 'object' && !Array.isArray(access) && access.schemaVersion === 1) {
    let remoteAccess = access;
    if (!Object.hasOwn(access, 'grants') && Object.keys(access).length === 1) {
      remoteAccess = { schemaVersion: 1, grants: [] };
    } else if (Array.isArray(access.grants)) {
      let repaired = false;
      const grants = access.grants.map(row => {
        if (row && typeof row === 'object' && !Array.isArray(row)
          && ['once', 'durable'].includes(row.scope) && !Object.hasOwn(row, 'sceneId')) {
          repaired = true;
          return { ...row, sceneId: null };
        }
        return row;
      });
      if (repaired) remoteAccess = { ...access, grants };
    }
    if (remoteAccess !== access) {
      candidate = {
        ...raw,
        state: {
          ...raw.state,
          extensions: {
            ...raw.state.extensions,
            v5: { ...raw.state.extensions.v5, divineAccess: remoteAccess }
          }
        }
      };
    }
  }
  // RTDB omits null leaves. Restore only the empty-state clock representation
  // and nullable combat coordinates that this schema defines; local imports
  // stay strict and never pass through this decoder.
  const gameClock = candidate?.state?.extensions?.v5?.gameClock;
  if (gameClock && typeof gameClock === 'object' && !Array.isArray(gameClock)
    && gameClock.schemaVersion === 1 && Number.isSafeInteger(gameClock.revision)
    && gameClock.combat && typeof gameClock.combat === 'object' && !Array.isArray(gameClock.combat)) {
    let repaired = false;
    const combat = { ...gameClock.combat };
    const canonicalSceneId = candidate.state.activeScene?.status === 'active'
      ? candidate.state.activeScene.id : null;
    if (!Object.hasOwn(combat, 'sceneId') && canonicalSceneId == null) { combat.sceneId = null; repaired = true; }
    if (!Object.hasOwn(combat, 'currentActorId') && candidate.state.combat?.currentActorId == null) {
      combat.currentActorId = null; repaired = true;
    }
    let lastEvent = gameClock.lastEvent;
    if (gameClock.revision === 0 && !Object.hasOwn(gameClock, 'lastEvent')) { lastEvent = null; repaired = true; }
    else if (lastEvent && typeof lastEvent === 'object' && !Array.isArray(lastEvent)
      && typeof lastEvent.payloadFingerprint === 'string'
      && ((lastEvent.kind === 'combat-transition' && Array.isArray(lastEvent.validatedPhases))
        || (lastEvent.kind === 'campaign-time-advance' && !Object.hasOwn(lastEvent, 'validatedPhases')))) {
      // RTDB drops null leaves and empty arrays recursively. Attest any nullable
      // combat phase fields, or a missing empty campaign phase list, against a
      // replay of the canonical payload fingerprint. Local imports stay strict.
      try {
        const event = JSON.parse(lastEvent.payloadFingerprint);
        // Build a valid ephemeral predecessor receipt for positive revisions;
        // the normal clock invariant requires every nonzero revision to retain
        // its lastEvent. This seed exists only to replay/attest the received
        // payload and is never persisted.
        const seedEvent = event.baseRevision > 0 ? {
          id: `clock-v1:${event.baseRevision - 1}:remote-normalizer-seed`,
          baseRevision: event.baseRevision - 1, kind: 'campaign-time-advance',
          seconds: 1, reason: 'Seed interne de validation du reçu distant'
        } : null;
        const seedReceipt = seedEvent ? {
          id: seedEvent.id, baseRevision: seedEvent.baseRevision, resultRevision: event.baseRevision,
          payloadFingerprint: stableClockValue(seedEvent), kind: seedEvent.kind, validatedPhases: []
        } : null;
        const replay = advanceGameClock({ schemaVersion: 1, revision: event.baseRevision, campaignSeconds: 0,
          combat: event.kind === 'combat-transition' ? event.from : combat, lastEvent: seedReceipt }, event);
        const receiptMatches = replay.ok && replay.receipt.payloadFingerprint === lastEvent.payloadFingerprint
          && replay.receipt.id === lastEvent.id && replay.receipt.baseRevision === lastEvent.baseRevision
          && replay.receipt.resultRevision === lastEvent.resultRevision && replay.receipt.kind === lastEvent.kind
          && (lastEvent.kind === 'campaign-time-advance'
            ? !Object.hasOwn(lastEvent, 'validatedPhases') && replay.validatedPhases.length === 0
            : replay.validatedPhases.length === lastEvent.validatedPhases.length);
        if (receiptMatches) {
          if (lastEvent.kind === 'campaign-time-advance') {
            lastEvent = { ...lastEvent, validatedPhases: [] };
            repaired = true;
          } else {
            let phaseRepair = false;
            const validatedPhases = lastEvent.validatedPhases.map((row, index) => {
              const canonical = replay.validatedPhases[index];
              if (!row || typeof row !== 'object' || Array.isArray(row)) return row;
              const restored = { ...row };
              for (const key of ['sceneId', 'actorId']) {
                if (!Object.hasOwn(restored, key) && canonical[key] === null) {
                  restored[key] = null;
                  phaseRepair = true;
                }
              }
              return restored;
            });
            if (phaseRepair) { lastEvent = { ...lastEvent, validatedPhases }; repaired = true; }
          }
        }
      } catch { /* strict validation below rejects unauthenticated/partial receipts */ }
    }
    if (repaired) {
      candidate = {
        ...candidate,
        state: {
          ...candidate.state,
          extensions: {
            ...candidate.state.extensions,
            v5: { ...candidate.state.extensions.v5, gameClock: { ...gameClock, combat, lastEvent } }
          }
        }
      };
    }
  }
  // RTDB omits nullable leaves. A cap placed at the pristine clock (revision 0,
  // campaign second 0) has a uniquely attestable null lastEventId; repair only
  // that remote shape. Local imports continue through strict validation.
  const remoteClock=candidate?.state?.extensions?.v5?.gameClock;
  if(remoteClock?.schemaVersion===1&&Number.isSafeInteger(remoteClock.revision)&&remoteClock.revision>=0
    &&Number.isSafeInteger(remoteClock.campaignSeconds)&&remoteClock.campaignSeconds>=0){
    const repairedState=clone(candidate.state);let capAnchorRepair=false;
    const patchParticipant=participant=>{
      const effects=participant?.extensions?.v5?.divineEffects;
      if(!Array.isArray(effects))return;
      for(const layer of effects){
        const anchor=layer?.type==='prayer-sl-cap'?layer.clockAnchor:null;
        if(anchor&&anchor.clockRevision===0&&anchor.campaignSeconds===0&&!Object.hasOwn(anchor,'lastEventId')){
          const candidate=clone(participant);
          for(const row of candidate.extensions.v5.divineEffects||[]){
            if(row?.type==='prayer-sl-cap'&&row.clockAnchor?.clockRevision===0&&row.clockAnchor.campaignSeconds===0
              &&!Object.hasOwn(row.clockAnchor,'lastEventId'))row.clockAnchor.lastEventId=null;
          }
          if(validatePrayerSLCaps(candidate,{clock:remoteClock}).ok){anchor.lastEventId=null;capAnchorRepair=true;}
        }
      }
    };
    (repairedState.combat?.participants||[]).forEach(patchParticipant);
    (repairedState.reserve||[]).forEach(patchParticipant);
    (repairedState.persistentCharacters||[]).forEach(patchParticipant);
    (repairedState.activeScene?.participants||[]).forEach(patchParticipant);
    (repairedState.suspendedScenes||[]).forEach(scene=>(scene?.participants||[]).forEach(patchParticipant));
    if(capAnchorRepair)candidate={...candidate,state:repairedState};
  }
  // RTDB also omits a null `roundAnchor.sceneId`. Restore it only on this
  // remote boundary and only when the complete, source-validated lesson layer
  // proves that null is its canonical value. Local imports remain strict.
  const repairedState=candidate?.state&&typeof candidate.state==='object'?clone(candidate.state):null;let lessonAnchorRepair=false;
  const patchLessonAnchor=participant=>{
    const effects=participant?.extensions?.v5?.divineEffects;
    if(!Array.isArray(effects)||!effects.some(layer=>layer?.type==='prayer-sl-modifier'
      &&layer.roundAnchor&&typeof layer.roundAnchor==='object'&&!Object.hasOwn(layer.roundAnchor,'sceneId')))return;
    const trial=clone(participant);
    for(const layer of trial.extensions.v5.divineEffects)if(layer?.type==='prayer-sl-modifier'
      &&layer.roundAnchor&&typeof layer.roundAnchor==='object'&&!Object.hasOwn(layer.roundAnchor,'sceneId'))layer.roundAnchor.sceneId=null;
    if(!getPrayerSLModifiers(trial).ok)return;
    for(const layer of participant.extensions.v5.divineEffects)if(layer?.type==='prayer-sl-modifier'
      &&layer.roundAnchor&&typeof layer.roundAnchor==='object'&&!Object.hasOwn(layer.roundAnchor,'sceneId'))layer.roundAnchor.sceneId=null;
    lessonAnchorRepair=true;
  };
  const visitRows=rows=>{if(Array.isArray(rows))rows.forEach(patchLessonAnchor);};
  if(repairedState){
    visitRows(repairedState.combat?.participants);visitRows(repairedState.reserve);visitRows(repairedState.persistentCharacters);
    visitRows(repairedState.activeScene?.participants);
    (repairedState.suspendedScenes||[]).forEach(scene=>visitRows(scene?.participants));
    if(lessonAnchorRepair)candidate={...candidate,state:repairedState};
  }
  return validateSyncDocument(candidate);
}

// A v2 root contains only the shared branches.  Keep the local envelope around
// it so choosing/reconciling a remote root cannot silently delete the journal,
// dice or future client-local extensions.
function mergeRemoteState(remoteState, envelope) {
  const local = clone(envelope) || {};
  const remote = clone(remoteState) || {};
  return { ...adoptSharedState(local, remote), log: local.log ?? [] };
}

  function isProtocolError(error) {
  return error instanceof SyncProtocolError || error?.code === 'SCHEMA_INCOMPATIBLE'
    || error?.code === 'INVALID_DOCUMENT' || error?.code === 'INVALID_STATE'
    || error?.code === 'INVALID_RECEIPTS';
}

function validCurrentOperation(operation) {
  try {
    createOperation(operation);
    return true;
  } catch {
    return false;
  }
}

function hasSharedData(state) {
  return Object.entries(state || {}).some(([key, value]) => {
    if (key === 'schemaVersion') return false;
    if (Array.isArray(value)) return value.length > 0;
    if (value && typeof value === 'object') return Object.keys(value).length > 0;
    return value !== null && value !== undefined;
  });
}

function makeSession(session, deviceId) {
  const candidate = session && typeof session === 'object' && (session.protocolVersion === undefined || session.protocolVersion === PROTOCOL_VERSION) ? session : {};
  return {
    protocolVersion: PROTOCOL_VERSION,
    deviceId: typeof candidate.deviceId === 'string' && candidate.deviceId.trim()
      ? candidate.deviceId : deviceId,
    sequence: Number.isInteger(candidate.sequence) && candidate.sequence >= 0 ? candidate.sequence : 0,
    baseRevision: Number.isInteger(candidate.baseRevision) && candidate.baseRevision >= 0 ? candidate.baseRevision : 0
  };
}

/**
 * Durable account/guest session state, independent from Store and the DOM.
 * `transport` is injected by sync.js/tests and must expose read() and
 * transaction(operation). A transaction returns {status:'committed'|'aborted',
 * root} or a canonical root directly.
 */
export function createSyncSession({
  persistence,
  transport,
  contextId = 'guest',
  deviceId,
  now = () => Date.now(),
  onStatus = () => {},
  onConflict = () => {},
  onRemoteState = () => {}
} = {}) {
  if (!persistence || typeof persistence.load !== 'function' || typeof persistence.saveAtomic !== 'function') {
    throw new TypeError('persistence IDB requise');
  }
  if (!transport || typeof transport.read !== 'function' || typeof transport.transaction !== 'function') {
    throw new TypeError('transport read/transaction requis');
  }
  const localDeviceId = typeof deviceId === 'string' && deviceId.trim()
    ? deviceId : `device-${Math.random().toString(36).slice(2)}-${now()}`;
  let opened = false;
  let opening = null;
  let session = null;
  let remote = null;
  let remoteAvailable = false;
  let localState = null;
  let conflictState = null;
  // Vrai quand session.baseRevision désigne une révision distante réellement synchronisée (curseur relu ou synchro faite).
  let baseKnown = false;
  // Compte les distants adoptés qui changent l'état local : une commande calculée avant l'un d'eux l'ignore.
  let adoptions = 0;
  let revisionAdoptee = 0;
  let stopped = false;
  let epoch = 0;
  let unsubscribe = null;
  let mutationQueue = Promise.resolve();
  // Network transport must not block the durable local mutation queue. A slow
  // or offline Firebase transaction may run while subsequent commands are
  // appended to IDB and remain immediately usable offline.
  let transportQueue = Promise.resolve();
  let flushInFlight = null;
  let flushRequested = false;
  let retryTimer = null;
  let retryDelay = 500;

  function scheduleFlushRetry(options) {
    if (stopped || retryTimer || conflictState) return;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      flush(options).catch(() => {});
    }, retryDelay);
    // A retry must keep the browser session alive, but should not hold a Node
    // test process open after an intentionally offline scenario.
    retryTimer.unref?.();
    retryDelay = Math.min(retryDelay * 2, 10000);
  }

  // La relecture de contrôle doit conserver la migration effectuée à l’ouverture.
  function readLocalState(value) {
    return value?.schemaVersion === 2 ? migrateSnapshot(value).data : clone(value ?? {});
  }

  async function open({ initialState = null } = {}) {
    if (stopped) throw new Error('Session arrêtée');
    if (opened) return { session: clone(session), remote: clone(remote), remoteAvailable, localState: clone(localState) };
    if (opening) return opening;
    opening = (async () => {
      const atOpening = await persistence.load();
      localState = readLocalState(initialState ?? atOpening);
      const storedSession = typeof persistence.readSession === 'function' ? await persistence.readSession() : null;
      session = makeSession(storedSession, localDeviceId);
      baseKnown = Number.isInteger(storedSession?.baseRevision) && storedSession.baseRevision > 0;
      const oldOutbox = typeof persistence.listOutbox === 'function' ? await persistence.listOutbox() : [];
      const incompatibleOutbox = oldOutbox.some(operation => !validCurrentOperation(operation));
      if (incompatibleOutbox || storedSession?.protocolVersion !== PROTOCOL_VERSION) {
        // Une commande peut aussi aboutir pendant readSession ou listOutbox,
        // avant même la première lecture réseau.
        await withLocalSnapshot(async (previous, verifier) => {
          if (previous !== atOpening) localState = readLocalState(previous ?? localState);
          if (incompatibleOutbox) {
            localState = { ...localState, syncPending: true };
            await persistence.saveAtomic({ state: localState, session, verifier, resetOutbox: true,
              restore: { reason: 'protocol-transition-v3', state: clone(localState) } });
            onStatus('transition');
          } else {
            await persistence.saveAtomic({ state: localState, session, verifier });
          }
        }, atOpening);
      }
      let readFailed = false;
      try {
        observeRemote(await transport.read());
      } catch (error) {
        if (isProtocolError(error)) {
          onStatus('error');
          throw error;
        }
        readFailed = true;
        remoteAvailable = false;
        remote = null;
        onStatus('offline');
      }
      // Le passage depuis une file incompatible exige toujours un choix explicite.
      if (remoteAvailable && (oldOutbox.length === 0 || incompatibleOutbox)) {
        await reconcileSnapshot(localState, { opening: true, incompatibleOutbox });
      }
      if (stopped) throw new Error('Session arrêtée');
      opened = true;
      if (typeof transport.subscribe === 'function') {
        const localEpoch = epoch;
        unsubscribe = transport.subscribe(raw => {
          if (stopped || localEpoch !== epoch) return;
          mutationQueue = mutationQueue.then(async () => {
            if (stopped || localEpoch !== epoch) return;
            observeRemote(raw);
            await reconcile({ localState });
          }).catch(error => {
            if (isProtocolError(error)) onStatus('error');
            else onStatus('offline');
          });
        });
      }
      if (!readFailed) onStatus(conflictState ? 'conflict' : 'ready');
      return { session: clone(session), remote: clone(remote), remoteAvailable, localState: clone(localState) };
    })().finally(() => { opening = null; });
    return opening;
  }

  // Ce que la session a reçu à cet instant. Une commande calculée maintenant et mise en file plus tard le joint à
  // `enqueue`, pour qu'un distant adopté entre les deux ouvre un conflit au lieu d'être écrasé.
  function reperer() {
    return { adoptions, revision: session?.baseRevision ?? 0 };
  }

  async function enqueue({ state, localState: nextLocalState = localState, restore = null, repere = null } = {}) {
    const { adoptions: adoptionsVues, revision: revisionVue } = repere ?? reperer();
    const task = mutationQueue.then(async () => {
      await open();
      const existing = typeof persistence.listOutbox === 'function' ? await persistence.listOutbox() : [];
      const sequence = Math.max(session.sequence, ...existing
        .filter(operation => operation.deviceId === session.deviceId)
        .map(operation => operation.sequence)) + 1;
      const queuedBase = existing.length
        ? Math.max(...existing.map(operation => operation.baseRevision + 1))
        // L'état reçu a été calculé avant l'adoption d'un distant : garder l'ancienne base ouvre un conflit au lieu
        // d'effacer en silence ce que l'autre poste vient d'écrire.
        : adoptions !== adoptionsVues ? Math.max(0, Math.min(revisionVue, revisionAdoptee - 1)) : session.baseRevision;
      const candidateSession = { ...session, sequence, baseRevision: queuedBase };
      const operation = createOperation({
        deviceId: candidateSession.deviceId,
        sequence: candidateSession.sequence,
        baseRevision: candidateSession.baseRevision,
        state
      });
      const candidateLocalState = clone(nextLocalState ?? localState ?? {});
      await persistence.saveAtomic({ state: candidateLocalState, operations: [operation], session: candidateSession, restore });
      session = candidateSession;
      localState = candidateLocalState;
      onStatus('pending');
      return clone(operation);
    });
    mutationQueue = task.catch(() => {});
    return task;
  }

  // La lecture initiale et les notifications se chevauchent. Une réponse
  // tardive ne peut pas faire reculer une racine déjà observée dans la séance.
  function observeRemote(raw) {
    const document = normalizeRemoteDocument(raw);
    const available = raw != null && Object.keys(raw).length > 0;
    if ((remoteAvailable && !available) || document.revision < remote?.revision) return;
    remote = document;
    remoteAvailable = available;
  }

  // La séance, son curseur et la vue du Store ne changent qu'après validation
  // de la transaction locale. En particulier, un refus ne vaut pas accusé.
  async function adoptRemote(remoteState, remoteDocument, { resetOutbox = false, restore = null, verifier } = {}) {
    const prepared = await Promise.resolve(onRemoteState(clone(remoteState), clone(remoteDocument)));
    const state = prepared?.state ? clone(prepared.state) : mergeRemoteState(remoteState, localState);
    // Relire la révision déjà reçue n'apprend rien de l'autre poste, même si les branches vides, que Firebase omet, la
    // font paraître différente.
    const change = (resetOutbox || !baseKnown || remoteDocument.revision > session.baseRevision)
      && !sameSharedState(remoteState, localState ?? {});
    const candidate = { ...session, baseRevision: remoteDocument.revision, sequence: remoteDocument.receipts[session.deviceId] || 0 };
    await persistence.saveAtomic({ state, session: candidate, resetOutbox, restore, verifier });
    session = candidate;
    localState = state;
    baseKnown = true;
    if (change) { adoptions += 1; revisionAdoptee = remoteDocument.revision; }
    await prepared?.commit?.();
  }

  // Comparer dans la transaction d’écriture. Le journal, par exemple, peut
  // changer sans faire varier localRevision. Seule une course avérée donne
  // lieu à une nouvelle décision, jamais une erreur de stockage.
  async function withLocalSnapshot(apply, previous) {
    const changed = new Error('Séance modifiée pendant la synchronisation');
    while (!stopped) {
      if (previous === undefined) previous = await persistence.load();
      const revision = remote?.revision;
      const verifier = current => {
        if (stopped || revision !== remote?.revision
          || JSON.stringify(current ?? null) !== JSON.stringify(previous ?? null)) throw changed;
      };
      try {
        return await apply(previous, verifier);
      } catch (error) {
        if (error !== changed) throw error;
        previous = undefined;
      }
    }
    throw new Error('Session arrêtée');
  }

  function reconcileSnapshot(nextLocalState, { opening = false, incompatibleOutbox = false } = {}) {
    return withLocalSnapshot(async (previous, verifier) => {
      const target = remote;
      const pending = Boolean(previous?.syncPending || nextLocalState?.syncPending || localState?.syncPending);
      localState = readLocalState(previous ?? nextLocalState ?? localState);
      if (!pending && !incompatibleOutbox) {
        await adoptRemote(target.state, target, { verifier });
        if (!opening) onStatus('synced');
        return { status: 'synced', remote: clone(target), remoteAvailable };
      }
      // Un distant inchangé autorise le rejeu. En conflit, ne pas avancer le
      // curseur : le choix du MJ doit rester disponible après rechargement.
      const moved = !baseKnown || target.revision !== session.baseRevision;
      const conflict = incompatibleOutbox || (moved && hasSharedData(target.state));
      const candidate = conflict ? session : { ...session, baseRevision: target.revision };
      if (opening) await persistence.saveAtomic({ state: localState, session: candidate, verifier });
      session = candidate;
      if (conflict) {
        conflictState = { local: [], localState: clone(localState), remote: clone(target), baseRevision: target.revision };
        onConflict({ local: [], localState: clone(localState), remote: clone(target) });
      }
      const status = conflict ? 'conflict' : 'pending';
      onStatus(status);
      return { status, remote: clone(target), remoteAvailable, outbox: [] };
    });
  }

  async function reconcile({ localState: nextLocalState = localState } = {}) {
    await open({ initialState: nextLocalState });
    try {
      observeRemote(await transport.read());
    } catch (error) {
      if (isProtocolError(error)) {
        onStatus('error');
        throw error;
      }
      onStatus('offline');
      return { status: 'offline', remote: clone(remote), remoteAvailable };
    }
    if (conflictState) { conflictState.remote = clone(remote); onStatus('conflict'); return { status: 'conflict', remote: clone(remote), remoteAvailable, outbox: clone(conflictState.local) }; }
    let outbox = typeof persistence.listOutbox === 'function' ? await persistence.listOutbox() : [];
    if (remoteAvailable) {
      // A committed transaction can lose its client ack. Receipts settle those
      // operations before revision comparison, making reconnect idempotent.
      // Recommencer tant qu'il en reste : un envoi en cours peut faire avancer `remote` pendant ces attentes, et sa
      // propre opération, déjà reçue, passerait sinon pour un conflit avec un autre poste.
      const recue = item => remote.receipts[item.deviceId] >= item.sequence;
      while (outbox.some(recue)) {
        for (const operation of outbox.filter(recue)) {
          await persistence.acknowledge(operation.operationId || `${operation.deviceId}:${operation.sequence}`);
          session.baseRevision = remote.revision;
        }
        outbox = await persistence.listOutbox();
      }
      if (outbox.length === 0) return reconcileSnapshot(nextLocalState);
    }
    if (outbox.some(operation => !validCurrentOperation(operation))) {
      onStatus('error');
      throw new SyncProtocolError('File d’opérations antérieure au protocole v3', 'SCHEMA_INCOMPATIBLE');
    }
    if (remoteAvailable && outbox.some((operation, index) => operation.baseRevision !== remote.revision + index)) {
      conflictState = {
        local: clone(outbox), localState: clone(localState), remote: clone(remote),
        baseRevision: session.baseRevision
      };
      onConflict({ local: clone(outbox), localState: clone(localState), remote: clone(remote) });
      onStatus('conflict');
      return { status: 'conflict', remote: clone(remote), remoteAvailable, outbox: clone(outbox) };
    }
    return { status: 'pending', remote: clone(remote), remoteAvailable, outbox: clone(outbox) };
  }

  async function flushNow({ localState: nextLocalState = localState } = {}) {
    await open({ initialState: nextLocalState });
    const outbox = typeof persistence.listOutbox === 'function' ? await persistence.listOutbox() : [];
    for (const operation of outbox) {
      if (!validCurrentOperation(operation)) {
        onStatus('error');
        throw new SyncProtocolError('Opération locale incompatible avec v3', 'SCHEMA_INCOMPATIBLE');
      }
      const result = await transport.transaction(clone(operation));
      if (result?.status === 'aborted') {
        observeRemote(result.root ?? await transport.read());
        if (remote.receipts[operation.deviceId] >= operation.sequence) {
          await persistence.acknowledge(operation.operationId || `${operation.deviceId}:${operation.sequence}`);
          session.baseRevision = remote.revision;
          continue;
        }
        conflictState = {
          local: clone(operation), localState: clone(localState), remote: clone(remote),
          baseRevision: operation.baseRevision
        };
        onConflict({ local: clone(operation), localState: clone(localState), remote: clone(remote) });
        onStatus('conflict');
        return { status: 'conflict', remote: clone(remote), remoteAvailable };
      }
      const root = normalizeRemoteDocument(result?.root ?? result?.document ?? result);
      // Une notification peut avoir déjà acquitté cette opération et adopté
      // une version ultérieure pendant que la transaction réseau attendait.
      if (remote && root.revision < remote.revision) {
        session.baseRevision = Math.max(session.baseRevision, root.revision);
      } else {
        remote = root;
        session.baseRevision = root.revision;
      }
      baseKnown = true;
      const operationId = operation.operationId || `${operation.deviceId}:${operation.sequence}`;
      if (typeof persistence.acknowledgeSession === 'function') {
        await persistence.acknowledgeSession(operationId, { ...session });
        localState = clone(await persistence.load() ?? nextLocalState ?? localState ?? {});
      } else {
        await persistence.acknowledge(operationId);
        // Compatibility adapters without acknowledgeSession retain the old
        // fallback, but still reload immediately before writing the cursor.
        localState = clone(await persistence.load() ?? nextLocalState ?? localState ?? {});
        await persistence.saveAtomic({ state: localState, session: { ...session } });
      }
    }
    onStatus('synced');
    return { status: 'synced', remote: clone(remote), remoteAvailable };
  }

  async function flush(options = {}) {
    if (flushInFlight) {
      // A command appended while the current transport was in flight needs a
      // follow-up drain automatically; callers must not need a third click.
      flushRequested = true;
      return flushInFlight;
    }
    const durableBarrier = mutationQueue;
    const task = transportQueue.then(() => durableBarrier).then(() => flushNow(options));
    const retriableTask = task.then(result => {
      retryDelay = 500;
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      return result;
    }).catch(error => {
      if (!isProtocolError(error)) scheduleFlushRetry(options);
      throw error;
    });
    const chained = retriableTask.then(result => {
      flushInFlight = null;
      if (flushRequested) {
        flushRequested = false;
        // The current chained promise is also the transport queue tail. Reset
        // that tail before recursively draining, otherwise the follow-up
        // flush would wait on itself forever.
        transportQueue = Promise.resolve();
        return flush(options);
      }
      return result;
    }, error => {
      flushInFlight = null;
      flushRequested = false;
      throw error;
    });
    transportQueue = chained.catch(() => {});
    flushInFlight = chained;
    return chained;
  }

  async function resolveRemote({ localState: nextLocalState = localState } = {}) {
    if (!conflictState) throw new Error('Aucun conflit à résoudre');
    const chosen = conflictState.remote;
    const savedLocalState = clone(nextLocalState ?? conflictState.localState ?? localState ?? {});
    localState = { ...savedLocalState, syncPending: false };
    await adoptRemote(chosen.state, chosen, {
      resetOutbox: true,
      restore: { reason: 'conflict-remote', state: { local: savedLocalState, remote: chosen } }
    });
    conflictState = null;
    onStatus('synced');
    return { status: 'resolved-remote', remote: clone(chosen) };
  }

  async function resolveLocal({ state, localState: nextLocalState = localState } = {}) {
    if (!conflictState) throw new Error('Aucun conflit à résoudre');
    const base = conflictState.remote;
    const chosenLocalState = { ...clone(nextLocalState ?? conflictState.localState ?? localState ?? {}), syncPending: false };
    const outgoingState = clone(state ?? chosenLocalState);
    session.baseRevision = base.revision;
    // The old queued operations are discarded.  Reuse the server receipt as
    // the durable sequence anchor so the replacement operation is accepted.
    session.sequence = base.receipts[session.deviceId] || 0;
    await persistence.saveAtomic({
      state: chosenLocalState,
      session: { ...session },
      resetOutbox: true,
      restore: { reason: 'conflict-local', state: { local: chosenLocalState, remote: base } }
    });
    conflictState = null;
    await enqueue({ state: outgoingState, localState: chosenLocalState });
    return flush({ localState: chosenLocalState });
  }

  function exportConflict() {
    if (!conflictState) throw new Error('Aucun conflit à exporter');
    return JSON.stringify({
      format: 'wfrp-conflict-v2',
      local: {
        state: conflictState.localState ?? conflictState.local?.state ?? {},
        operations: conflictState.local
      },
      remote: conflictState.remote
    }, null, 2);
  }

  function stop() {
    stopped = true;
    epoch++;
    if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
    unsubscribe?.();
    unsubscribe = null;
    onStatus('stopped');
  }

  function idle() {
    return mutationQueue;
  }

  return Object.freeze({ contextId, deviceId: localDeviceId, open, repere: reperer, enqueue, reconcile, flush, resolveRemote, resolveLocal, exportConflict, stop, idle });
}

export { normalizeRemoteDocument };
