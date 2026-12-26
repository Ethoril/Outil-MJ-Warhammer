import {setStoreSanctifiedGround,removeStoreSanctifiedGround,enterStoreSanctifiedGround,leaveStoreSanctifiedGround,applyStoreDivineNavalEvent,startStoreDivineDailyWrath,waiveStoreDivineDailyWrathDay,closeStoreDivineDailyWrath,setStoreDivineRelic,removeStoreDivineRelic,applyStoreDivineSinEvent,returnStoreDivineJudgment,decideStoreDivineJudgmentRejection,createStoreDivinePenance,completeStoreDivinePenance,previewStoreDivineWrathRecovery,previewStoreDivine,setStoreDivineSin,endStoreDivinePrayer,finalizeDivineState,expireDivineAtPhases,expireDivineAtClock} from './v5-divine-store.js';
import { safeLocalStorage } from './safe-storage.js';
import { casterCaracs } from './creature-abilities.js';
import {processCombatTurnSpells,shieldAtTurnStart,previewSpellInteraction,removeExpiredSummons,endSpellEffectsOnEvent,spellTestContext,spellTestRequests} from './v5-magic-turn.js';
import {previewMagicMeditation,activeMagicTalent,magicTalentRank,effectiveSkillScore,baseCharacteristicScore} from './v5-magic-talents.js';
import { previewV5Test, selectV5Test, normalizeV5Roll } from './v5-roll.js';
import { previewV5SecondaryTest, secondaryTestDetail } from './v5-test-modifiers.js';
import { obstinateStatus, findObstinateActor, consumeObstinate } from './v5-obstinate.js';
import { previewV5Turn } from './v5-turn.js';
import {
  applyCorruptionAbsolution as applyCorruptionAbsolutionPure,
  calculateCorruptionThreshold,
  confirmCorruptionMutation as confirmCorruptionMutationPure,
  resolveCorruptionExposure,
  resolveCorruptionThresholdTest,
  secretManifestationDelay
} from './v5-corruption.js';
import { V5_CORRUPTION_MUTATION_CATALOG, resolveCorruptionMutationSelection } from './v5-corruption-mutation-catalog.js';
import {resoluteException} from './v5-talent-replacements.js';
import {previewChannelling, applyChannelling} from './v5-magic-channelling.js';
import {previewCasting, applyCasting} from './v5-magic-casting.js';
import {previewMiscast, applyMiscast, resolveMiscast} from './v5-magic-miscasts.js';
import {
  previewBurnout,
  applyBurnout,
  previewBurnoutRecovery,
  applyBurnoutRecovery,
  getCadaiRunes,
  deployCadaiRune,
  consumeCadaiRune,
  previewCadaiCorruptionReroll
} from './v5-magic-high.js';
import {
  previewDispelCasting,
  applyDispelCasting,
  previewDispelPersistent,
  applyDispelPersistent
} from './v5-magic-dispel.js';
import {
  applySpellEffects as applyParticipantSpellEffects,
  expireSpellEffects as expireParticipantSpellEffects,
  rebaseMagicLayers,
  currentMagicRound,
  endBeastForm as revertParticipantBeastForm,
  resolveMagicMissile,
  resolveSpellDamage,
  resolveTouchOpposition,
  resolveSpellHealing
} from './v5-magic-effects.js';
import {
  previewLoreAttribute,
  applyLoreAttribute as applyLoreAttributeInternal
} from './v5-magic-attributes.js';
import {
  previewBeastForm,
  applyBeastForm as applyParticipantBeastForm,
  previewVerdantApotheosis,
  applyVerdantApotheosis as applyVerdantApotheosisInternal,
  previewDaemonbane,
  applyDaemonbane as applyDaemonbaneInternal,
  restoreDaemonbaneMaxHp as restoreDaemonbaneMaxHpInternal,
  daemonbaneReductions,
  previewHandOfGlory,
  applyHandOfGlory as applyHandOfGloryInternal,
  calculateSapheryWard,
  testSapheryWard,
  applyScytheOfShyishRules
} from './v5-magic-arbitrations.js';
import {
  getSpellContract,
  getContractChoiceOptions,
  validateSpellTargets,
  isHostileTarget,
  validateSpellFingerprint,
  previewSpellExecution as previewSpellExecutionInternal,
  applySpellExecution as applySpellExecutionInternal
} from './v5-spell-contracts.js';
import {preventIdentifiedSurprise} from './v5-talent-situations.js';
import { listV5ReactionOpportunities, closeV5ReactionOpportunities } from './v5-reactions.js';
import { refreshV5TalentEffects,previewV5FrenzyExit } from './v5-talent-actions.js';
import { previewV5TalentConditions } from './v5-talents.js';
import { normalizeEffects } from './effects.js';
import { buildV5StoreActionInput, annotateV5StoreActionPreview, applyV5StoreAction, v5StoreActionState, v5StoreActionResult, v5StoreActionClock, commitV5StoreTalentUsages } from './v5-store-action.js';
import { getV5Fortune, getV5Fate, v5ResourceIdentity, consumeTemporaryFortune as consumeParticipantTempFortune, consumeTemporaryFate as consumeParticipantTempFate, projectV5Resources, projectV5ResourceEnvelope, commitV5Resources, creditFortuneCorruption, setV5Fortune, refreshV5Fortune, reconcileV5ResourceBindings, settleCharacterCounters } from './v5-resources.js';
import { acquireV5Conditions, recoverV5Condition, healV5Wounds } from './v5-effects.js';
import { decideExcessCritical } from './v5-excess-critical.js';
import { decideCriticalDeath as decideV5CriticalDeath, decideImmediateCriticalDeath as decideV5ImmediateCriticalDeath, decideStateDeath as decideV5StateDeath,previewSuddenDeath as previewV5SuddenDeath, decideSuddenDeath as decideV5SuddenDeath, updateCriticalDeathCountdown, previewAmputationShock as previewV5AmputationShock, applyAmputationShock as applyV5AmputationShock, amputationShockRequirements } from './v5-critical-aftermath.js';
import { encounterJournalScope, purgeEncounterJournal, purgeEncounterJournalHistory, tagNewEncounterLogs } from './encounter-journal.js';
import { momentumAfterChange, withMomentum, loseMomentumUnderFear } from './v5-combat-rules.js';
import { canUseV5Move } from './v5-combat-fumbles.js';
import { advanceGameClock, campaignDurationSeconds, createGameClock, deriveTurnPhasePlan, readCombatPosition, reconcileGameClockPosition } from './v5-game-time.js';
import { advanceCampaignSnapshot } from './v5-campaign-time.js';
import { proposeNewKeyword, referentialFromExtensions, setActiveReferential } from './creature-keywords.js';
import { attacksAreMagical } from './creature-natures.js';
import { syncDivineMagicSuppression } from './v5-divine-effects-zones.js';
import { validateFamiliarLink, buildFamiliarLink, familiarBackLink, familiarLinksOf, planFamiliarCreation, familiarLinkLabel, previewFamiliarCondition, previewFamiliarHealing, planFamiliarDeath, familiarDeathDamage, linkDeclaredFamiliars } from './familiars.js';
import { hasRegeneration, healRegeneratedCritical, planRegeneration } from './creature-regeneration.js';
import { hasManyHeads, headRegistryOf, applyHeadCritical, restoreHead, HEAD_STATES } from './creature-heads.js';
import { planPsychology, psychologyTraits } from './creature-psychology.js';
import { planSwarm, planStateOnWound } from './creature-states.js';
import { isSlann, contemplationOutcome } from './slann.js';

import { isV5BrokenEscapeActionBlocked } from './v5-broken-escape.js';

import {
  grappleTurnGateBlock,
  prayerCapClockNeeds,
  recordV5ActionUsage,
  standardV5ActionSpent,
  combatActionState,
  combatActionBlock,
  ordinaryActionAfterCombatActionBlock,
  combatMagicActionStore,
  canonicalFreeAttack,
  brokenEscapeActionSpent,
  combatReflexesActivation,
  combatReflexesAlreadyInitialized,
  combatReflexesAlreadyDeterminedMessage,
  isBrokenEscapeActor,
  brokenEscapeActionBlock,
  detonateDueV5Bombs,
  FLEE_FREE_ATTACK,
  isFleeFreeAttack,
  fleeFreeAttackInputRefusal,
  declaredFleeEngagedIds,
  withFleeFreeAttackCosts,
  recordFleeFreeAttack,
  isV5ActionUse,
  isExplicitV5NonAction,
  isV5SkillTest,
  brokenEscapeActionClassificationBlock,
  throwBrokenEscapeActionClassification,
  hasV5ReactionOpportunity,
  recordV5EscapeVisibility,
  isMagicBased,
  clearSessionClairvoyance,
  assertMiscastConditionsKept,
  pickBaseLayers
} from './store/v5-action-guards.js';

import {
  criticalDeathToughnessBonus,
  reconcileCriticalDeathForRound,
  reconcileCriticalDeathOnParticipantTransitions
} from './store/critical-death.js';



import { Profile, Participant, DiceLine, uid, cloneValue, normalizeCaracs, canonicalizeProfileFields, normalizeFicheFields, FICHE_DATA_FIELDS } from './models.js';
import { sanitizeArray, sanitizeProfile, sanitizeParticipant, sanitizeMagicEnvelope } from './sanitize.js';
import { MigrationError, migrateSnapshot, migrateLegacyStorage, applySchemaMigrations, legacySchemaVersion, LEGACY_SCHEMA_KEY, CURRENT_SCHEMA_VERSION } from './migrations.js';
import { createStateCommand, createCompactStateCommand, applyStateChanges } from './commands.js';
import { createHistory, recordCommand, canUndo as historyCanUndo, canRedo as historyCanRedo, undo as historyUndo, redo as historyRedo, historySnapshot, markExternalBoundary } from './history.js';
import { ORDER_MODES, effectiveOrder, moveInOrder, insertReinforcement, insertParticipantsByInitiative, setOrderMode as computeOrderMode, nextTurn as computeNextTurn, removeFromCombat, prepareCombatInitiative, playTurnNowCheck as computePlayTurnNowCheck, playedThisRound as computePlayedThisRound } from './turn-order.js';
import { createEncounter, normalizeEncounter, setEncounterEntry, removeEncounterEntry, duplicateEncounter, launchEncounter, addImprovisedParticipant, suspendScene, resumeScene } from './encounters.js';
import { carryMapRefs } from './map-link-state.js';
import { previewResolution as buildResolutionPreview, applyResolution as applyActionResolution, previewMountedSecondaryTest, withTriggeringStun } from './resolution.js';
import { simulateAction, applySimulation as applyActionSimulation, discardSimulation } from './simulation.js';
import { deriveReminders, pendingReminders, resolveReminder } from './reminders.js';
import { createScene, createIntention, createSceneEvent, createSceneClock, proposeSceneEvent, newlyProposedSceneEvents, resolveSceneEvent, applySceneEvent, advanceSceneClock } from './scene-events.js';
import { adoptSharedState, sharedState, sameSharedState } from './sync-protocol.js';
import { applyFicheSync as applyFicheSyncToDraft, planMountSync } from './fiche-sync.js';
import { planFicheWriteback, applyWritebackSuccess, applyConflictChoice, applyUndoDismissed, rememberAftermathOwners } from './fiche-writeback.js';
import { convertLegacyV4Profile } from './v5-legacy-conversion.js';
import { planMountedFall, V5_RIDE_SKILL_ID } from './v5-mounted-combat.js';
import { declaredMountOf, linkDeclaredMounts, mountProfileId, buildMountProfile, planMountToggle, applyMountToggle, mountAbsentOf, linkedMountOf } from './mounts.js';
import { createAftermathState, validateAftermathState, aftermathHealer, aftermathEnduranceScore, advanceAftermathCalendar } from './v5-aftermath.js';
import { aftermathSubjects, mutableAftermathSubject, followedCharacters, followedCharacterConflicts, planEncounterEnd, planFollowedCharacterRemoval, settleAftermathSubjects, clearSessionDivineLayers, aftermathRowLabel, aftermathPlaceOf } from './aftermath-subjects.js';

export const KEY = { SCHEMA: LEGACY_SCHEMA_KEY, EXTENSIONS: 'wfrp.extensions.v1', RESERVE: 'wfrp.reserve.v1', COMBAT: 'wfrp.combat.v1', LOG: 'wfrp.log.v1', DICE: 'wfrp.dice.v1', TS: 'wfrp.sync.ts.v1' };

import {
  withV5,
  newV5ParticipantOrder,
  registerNewV5Participants,
  withoutCombatInitiativeResolution,
  freshCombatScopedV5,
  clearV5FortuneAdvantageDeclaration,
  clearMountedRelation,
  dismountLinkedRiders
} from './store/participant-registry.js';
import { createDivineApi } from './store/api-divine.js';
import { createAftermathApi } from './store/api-aftermath.js';
import { createV5CombatActionsApi } from './store/api-v5-combat-actions.js';
import { createEngagementsApi, engageAfterMeleeAttack, withExpiredEngagements } from './store/api-engagements.js';
import { createTraitButtonsApi } from './store/api-trait-buttons.js';
import { createCommandIntimidateApi } from './store/api-command-intimidate.js';
import { clearDeathMarksOnRecovery, createDeathEffectsApi, restartedParticipant, withoutDeathMarks } from './store/api-death-effects.js';
import { createOptionalTraitsApi } from './store/api-optional-traits.js';
import { applyOptionalChoices } from './optional-traits.js';
import { withoutEngagements } from './engagements.js';


// G-MON-2 : mort ou inconscience confirmée hors résolution : chute automatique (rider-dead/unconscious, mount-dead/unconscious), comme pour la résolution.
// Engagements (spec CA8), chemin sans persistance : `id` quitte le combat ou passe au banc, ses paires sont défaites des deux côtés.
const unlinkEngagementsInMap = (participantsMap, id, markDirty, self = null) => {
  for (const row of withoutEngagements({ participants: [...participantsMap.values()] }, id).participants) {
    if (row === participantsMap.get(row.id)) continue;
    if (self && row.id === id) Object.assign(self, row);
    else { participantsMap.set(row.id, row); markDirty(`combat/participants/${row.id}`, row); }
  }
};
const fallFromSaddle = (participants, id) => dismountLinkedRiders(participants.map(row => row.id === id && row.extensions?.v5?.mounted === true ? clearMountedRelation(row) : row), id);

export function createStore({ storage = safeLocalStorage(), sync = null, persistence = null, persistenceFactory = null, contextId = 'guest', divineAuthority = 'MJ', appVersion = 'unknown', bus = null, now = () => new Date().toLocaleTimeString(), onSyncStatus = null, onLocalStatus = null, onReady = null } = {}) {
  const CLIENT_ID = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : uid();

  let reserve = new Map();
  let combat = { round: 0, currentActorId: null, order: [], participants: new Map() };
  let log = [];
  let diceLines = [];
  let stateExtensions = {};
  let encounters = [];
  let persistentCharacters = [];
  let archives = [];
  let activeScene = null;
  let suspendedScenes = [];
  let reminderChoices = [];
  let lastReminderTransition = {};
  let appliedResolutionIds = [];
  let historyState = createHistory();
  let pendingCommandBefore = null;
  let pendingCommandType = null;
  let orderMode = ORDER_MODES.AUTOMATIC;
  const issuedBrokenEscapePreviews = new Map();
  // Adversaires cochés comme engagés dans le panneau du Brisé (CA21 de la fuite du Brisé) : mémoire de l'écran, par Tour, non enregistrée.
  const declaredFleeEngaged = new Map();
  const issuedPaviseDeploymentPreviews = new Map();
  let localRevision = 0;
  // Remonte vérifiée par la carte (liaison RPG Map Display, contrat §8.2) : `({ rider, mount }) => Promise<{ ok, message? }>`.
  let mountGate = null;
  let lastRemoteRevision = -1;
  let turnSelectionPending = false;
  let lastAppliedTimestamp = 0;
  let hydrationComplete = !persistence;
  let hydrationFailed = false;
  // Mode de repli localStorage : une sauvegarde illisible par cette version
  // (schéma futur ou invalide) n'est jamais réécrite.
  let legacyWriteBlocked = null;
  let persistenceQueue = Promise.resolve();
  // All persistent commands are serialized before they can observe or replace
  // live state.  This is separate from the IDB write queue: a later command
  // must be built from the durable result of the previous one, otherwise a
  // rejected first write could roll back a second command.
  let commandQueue = Promise.resolve();
  let latestPersistenceToken = null;
  // Compteurs de séance en mémoire. La révision du jeu omet notamment le
  // journal et l’historique ne doit pas changer pour surveiller une sortie.
  let revisionSauvegarde = 0;
  let revisionConfirmee = 0;
  let erreurSauvegarde = null;
  let commandesEnCours = 0;
  let lectureEnCours = false;
  let changementContexte = null;
  const erreurLocale = error => error instanceof Error ? error : new Error(String(error || 'Écriture locale refusée'));

  function serialiserCommande(run) {
    if (!persistence) return run();
    commandesEnCours++;
    const task = commandQueue.then(run);
    const fin = () => { commandesEnCours--; };
    commandQueue = task.then(fin, fin);
    return task;
  }

  let operationSequence = 0;
  let hydrationInFlight = null;
  let importInFlight = null;
  let resolveReady;
  const readyPromise = new Promise(resolve => { resolveReady = resolve; });
  let syncEnabled = !persistence;
  let syncSession = null;
  let syncSessionReady = false;
  // Rencontre nommée « test » : bac à sable. Instantané pris au lancement, aucune écriture locale ni distante tant que la
  // scène test est active, puis retour exact à l'instantané quand elle se termine (fin, suspension, annulation, Undo).
  let sandbox = null;
  const isTestScene = scene => scene?.status === 'active' && String(scene.title || '').trim().toLowerCase() === 'test';
  // Seul un lancement ouvre le bac à sable : un import ou une synchronisation qui apporte une scène « test » reste persisté.
  const SANDBOX_ENTRY_COMMANDS = new Set(['launch-encounter', 'initialize-combat-initiative', 'resume-scene']);
  function enterSandboxIfTest(next, type) {
    if (sandbox || !SANDBOX_ENTRY_COMMANDS.has(type) || !isTestScene(next?.activeScene) || isTestScene(activeScene)) return;
    sandbox = { state: currentEnvelope(), history: historyState, revision: localRevision, pending: pendingProtocolState, revisionSauvegarde };
    reportLocalStatus('sandbox');
  }
  function settleSandbox(force = false) {
    if (!sandbox || (!force && isTestScene(activeScene))) return;
    const saved = sandbox; sandbox = null;
    revisionSauvegarde = saved.revisionSauvegarde;
    // Historique fermé : un « Annuler » après la fin du test ne doit pas défaire une commande antérieure au test.
    historyState = markExternalBoundary(saved.history, { reason: 'test-sandbox', revision: saved.revision }); localRevision = saved.revision; pendingProtocolState = saved.pending;
    applyDataToState(saved.state, { includeLog: true, includeHistory: false });
    lastSnapshot = null;
    reportLocalStatus('saved');
  }
  function refuserPendantTest() {
    if (sandbox) throw Object.assign(new Error('Rencontre « test » en cours : terminez-la avant de charger une autre partie.'), { code: 'SANDBOX_ACTIVE', userFacing: true });
  }
  let syncSessionStarting = false;
  let syncContextId = null;
  let syncAttachEpoch = 0;
  let pendingProtocolState = false;
  let guestImportCandidate = null;
  let legacyImportCandidate = null;

  let batchDepth = 0;
  let savePending = false;
  const pendingEvents = new Set();

  function parseTimestamp(ts) {
    if (typeof ts === 'number') return ts;
    if (typeof ts === 'string') {
      const parsed = Date.parse(ts);
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  }

  function validateCommandEnvelope(value) {
    const visit = (node, path = '$') => {
      if (typeof node === 'number' && !Number.isFinite(node)) throw new Error(`Valeur numérique invalide dans ${path}`);
      if (Array.isArray(node)) return node.forEach((child, index) => visit(child, `${path}[${index}]`));
      if (node && typeof node === 'object') Object.entries(node).forEach(([key, child]) => visit(child, `${path}.${key}`));
    };
    visit(value);
    if (!value || value.schemaVersion !== CURRENT_SCHEMA_VERSION || !Array.isArray(value.reserve) || !value.combat || typeof value.combat !== 'object') {
      throw new Error('Enveloppe de commande invalide');
    }
    for (const [index, profile] of value.reserve.entries()) {
      if (!profile || typeof profile.id !== 'string' || !profile.id.trim()) throw new Error(`Profil invalide à reserve[${index}]`);
    }
    const participants = Array.isArray(value.combat.participants) ? value.combat.participants : [];
    for (const [index, participant] of participants.entries()) {
      if (!participant || typeof participant.id !== 'string' || !participant.id.trim()) throw new Error(`Participant invalide à combat.participants[${index}]`);
    }
    if (!Array.isArray(value.log) || !Array.isArray(value.diceLines)) throw new Error('Journal ou lignes de dés invalides');
    return value;
  }

  function emitBus(event, payload) {
    if (batchDepth > 0) {
      if (event === 'combat:update') {
        pendingEvents.add('combat');
      } else {
        pendingEvents.add(event);
      }
    } else {
      if (bus && bus.emit) bus.emit(event, payload);
    }
  }

  function shieldAfterAttack(participants, preview, round) {
    const actorId = preview?.actorId || preview?.input?.actor?.id;
    if(['attack','attaque'].includes(preview?.input?.action?.type)){
      participants=endSpellEffectsOnEvent(participants,actorId,'attack');
      if(preview.targetId)participants=endSpellEffectsOnEvent(participants,preview.targetId,'incoming-attack');
    }
    const equipmentId = preview?.shieldAttack?.confirmed ? preview.shieldAttack.shieldId
      : preview?.input?.action?.extensions?.fiche?.equipmentId;
    if (!preview?.attack || !equipmentId) return participants;
    return participants.map(actor => {
      if (actor.id !== actorId || !actor.equipment?.some(item => item.id === equipmentId && item.kind === 'shield')) return actor;
      const unavailable = Array.isArray(actor.extensions?.shieldUnavailable) ? actor.extensions.shieldUnavailable : [];
      return { ...actor, extensions: { ...actor.extensions,
        shieldUnavailable: [...new Set([...unavailable, equipmentId])],
        shieldUnavailableCause: { ...actor.extensions?.shieldUnavailableCause, [equipmentId]: { resolutionId: preview.resolutionId, round } } } };
    });
  }
  function repairMaxHp(list) {
    list.forEach(p => {
      if (p.maxHp === undefined) {
        const prof = p.profileId ? reserve.get(p.profileId) : null;
        p.maxHp = prof ? Number(prof.maxHp ?? prof.hp) : null;
      }
    });
    return list;
  }

  const dirtyPaths = new Map();
  let firstFlush = true;

  function markDirty(path, val) {
    dirtyPaths.set(path, val);
  }

  // Le journal ne contient que des objets depuis le lot 10. Les entrées écrites avant
  // sont des chaînes : les accepter en les étiquetant 'legacy' plutôt que les jeter.
  // Appelée depuis load() ET loadFromJSON() — ces deux chemins ont divergé quatre fois.
  function normalizeLogEntries(list) {
    if (!Array.isArray(list)) return [];
    const out = list.map(item => {
      if (typeof item === 'string') return { id: uid(), ts: 0, time: '', kind: 'legacy', text: item };
      return (item && typeof item === 'object') ? item : null;
    }).filter(Boolean);
    if (out.length > 300) out.length = 300;
    return out;
  }

  function cleanupDiceLinesForParticipants(participantIds) {
    const ids = new Set(participantIds);
    const kept = [];
    diceLines.forEach(dl => {
      // Une ligne attachée à un combattant appartient au combat et ne doit pas
      // survivre à son retrait. Les lignes sans participantId sont des jets
      // indépendants (par exemple un d100 du MJ) et restent dans l'affichage.
      if (dl.participantId && ids.has(dl.participantId)) {
        markDirty(`diceLines/${dl.id}`, null);
        return;
      }
      if (dl.targetId && ids.has(dl.targetId)) {
        dl.targetId = null;
        markDirty(`diceLines/${dl.id}`, dl);
      }
      kept.push(dl);
    });
    diceLines = kept;
  }

  let lastSnapshot = null;
  let pendingRestore = null;

  function beginCommand(type = 'state-change') {
    // The legacy localStorage façade keeps its historical snapshot/undo
    // behavior. Structured command history is produced by executeCommand;
    // direct legacy mutators must not make every old UI keystroke undoable.
    if (persistence && pendingCommandBefore === null && canMutate()) {
      pendingCommandBefore = JSON.parse(JSON.stringify(currentEnvelope()));
      delete pendingCommandBefore.history;
      pendingCommandType = type;
    }
  }

  function commitPendingCommand() {
    if (!pendingCommandBefore) return;
    const before = pendingCommandBefore;
    const after = JSON.parse(JSON.stringify(currentEnvelope()));
    delete after.history;
    localRevision++;
    after.localRevision = localRevision;
    try {
      historyState = recordCommand(historyState, createStateCommand({
        id: `${CLIENT_ID}:command:${localRevision}`,
        type: pendingCommandType || 'state-change',
        before,
        after,
        baseRevision: localRevision - 1
      }));
    } finally {
      pendingCommandBefore = null;
      pendingCommandType = null;
    }
  }

  function recordSnapshot(reason = 'manual') {
    if (!persistence) beginCommand(reason);
    // Tout est cloné en profondeur, y compris la réserve et les participants.
    // Array.from(map.values()) ne rendrait que des références vivantes : une modification
    // en place postérieure à l'instantané (Object.assign dans updateProfile ou
    // updateParticipant) le contaminerait, et undo() restaurerait un état incohérent —
    // les éléments supprimés reviendraient, mais les champs modifiés depuis resteraient.
    lastSnapshot = JSON.parse(JSON.stringify({
      timestamp: new Date().toISOString(),
      reserve: Array.from(reserve.values()),
      combat: {
        round: combat.round,
        currentActorId: combat.currentActorId,
        order: combat.order,
        participants: Array.from(combat.participants.values())
      },
      log,
      diceLines,
      extensions: stateExtensions
    }));
    if (persistence) pendingRestore = { id: uid(), reason, state: lastSnapshot };
  }

  // Older saves (text import before canonical keys) stored `e`, `cc`… in every
  // projection; scenes and persistent characters bypass sanitizeParticipant.
  function withCanonicalCaracs(item) {
    return item && typeof item === 'object' && item.caracs && typeof item.caracs === 'object'
      ? { ...item, caracs: normalizeCaracs(item.caracs) } : item;
  }

  function withCanonicalSceneCaracs(scene) {
    return scene && typeof scene === 'object' && Array.isArray(scene.participants)
      ? { ...scene, participants: scene.participants.map(withCanonicalCaracs) } : scene;
  }

  function applyDataToState(data, { includeLog = false, includeHistory = true } = {}) {
    data = projectV5ResourceEnvelope(sanitizeMagicEnvelope(data));
    stateExtensions = data.extensions && typeof data.extensions === 'object' && !Array.isArray(data.extensions)
      ? JSON.parse(JSON.stringify(data.extensions)) : {};
    setActiveReferential(referentialFromExtensions(stateExtensions).referential);
    encounters = Array.isArray(data.encounters) ? cloneValue(data.encounters) : [];
    persistentCharacters = Array.isArray(data.persistentCharacters) ? cloneValue(data.persistentCharacters).map(withCanonicalCaracs) : [];
    archives = Array.isArray(data.archives) ? cloneValue(data.archives) : [];
    activeScene = data.activeScene && typeof data.activeScene === 'object' ? withCanonicalSceneCaracs(cloneValue(data.activeScene)) : null;
    suspendedScenes = Array.isArray(data.suspendedScenes) ? cloneValue(data.suspendedScenes).map(withCanonicalSceneCaracs) : [];
    reminderChoices = Array.isArray(data.reminderChoices) ? cloneValue(data.reminderChoices) : [];
    appliedResolutionIds = Array.isArray(data.appliedResolutionIds) ? [...data.appliedResolutionIds] : [];
    pendingProtocolState = Boolean(data.syncPending);
    localRevision = Number.isInteger(data.localRevision) && data.localRevision >= 0 ? data.localRevision : localRevision;
    if (includeHistory) historyState = data.history ? historySnapshot(data.history) : createHistory();
    orderMode = data.combat?.meta?.orderMode || data.combat?.orderMode || ORDER_MODES.AUTOMATIC;
    const rawReserve = sanitizeArray(data.reserve);
    const validProfiles = rawReserve.map(sanitizeProfile).filter(Boolean);
    if (rawReserve.length !== validProfiles.length)
      console.warn(`[Sync] ${rawReserve.length - validProfiles.length} profil(s) rejeté(s) (schéma invalide)`);
    reserve = new Map(validProfiles.map(o => [o.id, new Profile(o)]));

    const c = data.combat || {};
    const meta = c.meta || c;
    combat.round = Number(meta.round) || 0;

    const rawParts = sanitizeArray(c.participants);
    const validParts = repairMaxHp(rawParts.map(sanitizeParticipant).filter(Boolean));
    combat.participants = new Map(validParts.map(p => [p.id, new Participant(p)]));

    const validIds = new Set(combat.participants.keys());
    const rawOrder = sanitizeArray(meta.order || c.order).filter(id => typeof id === 'string' && validIds.has(id));
    combat.order = rawOrder;

    if (meta.currentActorId !== undefined || c.currentActorId !== undefined) {
      const cur = meta.currentActorId !== undefined ? meta.currentActorId : c.currentActorId;
      combat.currentActorId = (typeof cur === 'string' && validIds.has(cur)) ? cur : null;
    } else if (c.turnIndex !== undefined && Number(c.turnIndex) >= 0 && Number(c.turnIndex) < rawOrder.length) {
      combat.currentActorId = rawOrder[Number(c.turnIndex)] || null;
    } else {
      combat.currentActorId = null;
    }

    // Older snapshots stored the newly introduced scene and combat projections
    // independently. Rehydrate either side from the populated projection so a
    // reload cannot drop persistent-character links or live HP changes.
    if (activeScene && activeScene.status === 'active') {
      const sceneParticipants = Array.isArray(activeScene.participants) ? activeScene.participants : [];
      if (combat.participants.size === 0 && sceneParticipants.length) {
        combat.round = Number(activeScene.round) || 0;
        combat.currentActorId = activeScene.currentActorId || null;
        combat.order = Array.isArray(activeScene.order) ? [...activeScene.order] : [];
        const restored = repairMaxHp(sceneParticipants.map(sanitizeParticipant).filter(Boolean));
        combat.participants = new Map(restored.map(p => [p.id, new Participant(p)]));
      } else if (combat.participants.size && sceneParticipants.length === 0) {
        activeScene = { ...activeScene, round: combat.round, currentActorId: combat.currentActorId, order: [...combat.order], participants: cloneValue(Array.from(combat.participants.values())) };
      }
    }

    if (includeLog) log = normalizeLogEntries(data.log);
    // Le journal ne provient PLUS de Firebase (Lot 9.2) — local uniquement
    diceLines = sanitizeArray(data.diceLines).map(x => new DiceLine(x));
  }

  const pendingSync = new Map();
  let syncTimer = null;
  let syncInFlight = false;
  let syncRetryDelay = 300;

  function reportSyncStatus(status) {
    if (typeof onSyncStatus === 'function') onSyncStatus(status);
  }

  function reportLocalStatus(status) {
    if (typeof onLocalStatus === 'function') onLocalStatus(status);
  }

  function canMutate() {
    return !importInFlight && (!persistence || (hydrationComplete && !hydrationFailed));
  }

  function mergePathUpdates(target, incoming) {
    for (const [path, value] of Object.entries(incoming)) {
      // Un remplacement/suppression d'un parent rend obsolètes ses enfants.
      for (const existingPath of target.keys()) {
        if (existingPath === path || existingPath.startsWith(`${path}/`)) target.delete(existingPath);
      }
      // Si le parent est déjà en file, intégrer le dernier enfant dans sa
      // valeur évite d'envoyer deux chemins qui se recouvrent à Firebase.
      const parentPath = [...target.keys()].find(existingPath => path.startsWith(`${existingPath}/`));
      if (parentPath) {
        const parentValue = target.get(parentPath);
        const mergedParent = parentValue && typeof parentValue === 'object'
          ? JSON.parse(JSON.stringify(parentValue)) : {};
        let cursor = mergedParent;
        const segments = path.slice(parentPath.length + 1).split('/');
        segments.forEach((segment, index) => {
          if (index === segments.length - 1) cursor[segment] = JSON.parse(JSON.stringify(value));
          else {
            if (!cursor[segment] || typeof cursor[segment] !== 'object') cursor[segment] = {};
            cursor = cursor[segment];
          }
        });
        target.set(parentPath, mergedParent);
        continue;
      }
      target.set(path, value === undefined ? value : JSON.parse(JSON.stringify(value)));
    }
  }

  function scheduleSync(delay = 300) {
    if (syncTimer || syncInFlight || pendingSync.size === 0) return;
    syncTimer = setTimeout(() => {
      syncTimer = null;
      flushSync();
    }, delay);
  }

  function flushSync() {
    if (syncInFlight || pendingSync.size === 0 || !(sync && sync.dbRef)) return;
    const batch = new Map([...pendingSync].map(([path, value]) => [path, value === undefined ? value : JSON.parse(JSON.stringify(value))]));
    pendingSync.clear();
    syncInFlight = true;
    reportSyncStatus('sending');
    const updates = Object.fromEntries(batch);
    let write;
    try {
      if (sync.update) write = sync.update(sync.dbRef, updates);
      else if (sync.set) write = sync.set(sync.dbRef, updates);
      else write = Promise.resolve();
    } catch (error) {
      write = Promise.reject(error);
    }
    Promise.resolve(write).then(() => {
      syncInFlight = false;
      syncRetryDelay = 300;
      reportSyncStatus(pendingSync.size > 0 ? 'pending' : 'synced');
      scheduleSync();
    }).catch(error => {
      console.error('❌ Erreur sync → Firebase:', error);
      // Les modifications arrivées pendant l'envoi restent prioritaires en cas
      // de chevauchement ; le lot échoué est remis avant leurs chemins.
      const retry = new Map(batch);
      mergePathUpdates(retry, Object.fromEntries(pendingSync));
      pendingSync.clear();
      mergePathUpdates(pendingSync, Object.fromEntries(retry));
      syncInFlight = false;
      reportSyncStatus('error');
      scheduleSync(syncRetryDelay);
      syncRetryDelay = Math.min(syncRetryDelay * 2, 10000);
    });
  }

  function enqueueSync(updates) {
    if (!syncEnabled || !sync || !sync.dbRef) return;
    mergePathUpdates(pendingSync, updates);
    reportSyncStatus('pending');
    scheduleSync();
  }

  function currentEnvelope() {
    // Combat remains the canonical live editing surface.  When an active scene
    // exists, mirror its participant snapshot before serialising so legacy and
    // persistent stores cannot diverge after a direct combat mutation.
    let exportedScene = activeScene;
    if (activeScene && activeScene.status === 'active') {
      exportedScene = {
        ...activeScene,
        round: combat.round,
        currentActorId: combat.currentActorId,
        order: [...combat.order],
        participants: cloneValue(Array.from(combat.participants.values()))
      };
    }
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      appVersion,
      exportedAt: new Date().toISOString(),
      contextId,
      reserve: Array.from(reserve.values()),
      combat: {
        round: combat.round,
        currentActorId: combat.currentActorId,
        order: combat.order,
        orderMode,
        participants: Array.from(combat.participants.values())
      },
      log,
      diceLines,
      history: historyState,
      localRevision,
      encounters: cloneValue(encounters),
      persistentCharacters: cloneValue(persistentCharacters),
      archives: cloneValue(archives),
      ...(exportedScene ? { activeScene: cloneValue(exportedScene) } : {}),
      ...(suspendedScenes.length ? { suspendedScenes: cloneValue(suspendedScenes) } : {}),
      ...(reminderChoices.length ? { reminderChoices: cloneValue(reminderChoices) } : {}),
      ...(appliedResolutionIds.length ? { appliedResolutionIds: [...appliedResolutionIds] } : {}),
      ...(pendingProtocolState ? { syncPending: true } : {}),
      ...(Object.keys(stateExtensions).length ? { extensions: stateExtensions } : {})
    };
  }

  function restoreSourcePreview(record) {
    if (!record || typeof record !== 'object') throw new Error('Point de restauration invalide');
    const source = record.state;
    let migrated;
    if (source && source.format === 'legacy-localStorage' && source.keys && typeof source.keys === 'object') {
      const legacyStorage = {
        getItem(key) {
          return Object.prototype.hasOwnProperty.call(source.keys, key) ? source.keys[key] : null;
        }
      };
      migrated = migrateLegacyStorage(legacyStorage, { appVersion, contextId });
    } else {
      migrated = migrateSnapshot(source, { appVersion, contextId });
    }
    const data = migrated.data;
    const incomingProfileIds = new Set(data.reserve.map(profile => profile.id));
    const incomingParticipantIds = new Set(data.combat.participants.map(participant => participant.id));
    return {
      id: record.id,
      contextId: record.contextId,
      createdAt: record.createdAt,
      reason: record.reason || 'manual',
      sourceFormat: source?.format || 'snapshot-v2',
      data,
      report: migrated.report,
      counts: {
        profiles: data.reserve.length,
        participants: data.combat.participants.length,
        rejected: migrated.report.rejected.length,
        repaired: migrated.report.repaired.length,
        replacedProfiles: [...reserve.keys()].filter(id => incomingProfileIds.has(id)).length,
        replacedParticipants: [...combat.participants.keys()].filter(id => incomingParticipantIds.has(id)).length
      }
    };
  }

  // History commands describe editable shared state.  The journal and other
  // device-local choices continue evolving while a command is in the undo
  // stack, so replaying an older snapshot must not resurrect an old journal.
  function preserveLocalStateDuringHistory(state) {
    const current = currentEnvelope();
    return {
      ...state,
      // The journal is appended by independent local events and is therefore
      // intentionally outside command undo/redo. Other collections remain in
      // the snapshot because commands such as reminder decisions
      // must be reversible.
      log: cloneValue(current.log)
    };
  }

  const RESOLUTION_TYPE_LABELS = { attack: 'Attaque', skill: 'Compétence', test: 'Test', defense: 'Défense', opposition: 'Opposition' };

  function resolutionLogEntry(preview, resolution) {
    const rawInput = preview?.input || {};
    const { v5State, ...input } = rawInput;
    const actor = input.actor || {};
    const target = input.target || {};
    const actionType = preview?.actionType || input.action?.type || 'action';
    const targetLabel = target.name || preview?.targetId || 'cible';
    const outcome = preview?.success ? 'réussite' : 'échec';
    const opposed = preview?.opposition?.mode === 'opposed' ? preview.opposition : null;
    const wounds = Math.min(Math.max(0, Number(target.hp) || 0), (preview.damage?.finalDamage || 0) + (preview.critical?.application?.extraWounds || 0));
    const manualDamage = preview?.weapon?.status === 'manual' ? ` · dégâts à arbitrer (${preview.weapon.text})` : '';
    const ignoredProtection = preview.attack && actor.camp !== target.camp
      && input.v5?.context?.ignoredConditions?.includes('divine-protection')
      && (target.extensions?.v5?.divineEffects || []).some(layer => layer?.attackDeterrent);
    return {
      id: uid(), ts: Date.now(), kind: 'resolution',
      encounterId: activeScene?.encounterId || null, sceneId: activeScene?.id || null,
      actorId: actor.id || input.actorId || null,
      targetId: target.id || preview?.targetId || null,
      actorName: actor.name || null, targetName: target.name || null,
      text: `${RESOLUTION_TYPE_LABELS[actionType] || 'Action'} — ${opposed ? preview.hit ? 'touché' : 'pas de touche' : outcome} sur ${targetLabel} · DR ${opposed?.netSl ?? preview.sl}${preview.damage || preview.critical?.application?.extraWounds ? ` · ${wounds} Blessures` : ''}${preview.damage && preview.damageTransfer ? ` · Martyr : ${preview.damageTransfer.wounds} Blessures subies par ${preview.damageTransfer.toName}` : ''}${manualDamage}${preview.critical ? ' · critique' : ''}${preview.defenderCritical ? ' · critique défensif' : ''}${preview.familiarConditionRefusals?.length ? ` · États refusés : ${preview.familiarConditionRefusals.map(row => `${row.name || 'Homoncule'} (${row.state})`).join(', ')}` : ''}${ignoredProtection ? ' · Condition ignorée par le MJ : Bénédiction de Protection' : ''}${preview.fleeMove ? ` · ${preview.fleeMove}` : ''}`,
      detail: {
        ...(opposed ? { hit: Boolean(preview.hit), opposition: opposed } : {}),
        ruleVersion: preview.ruleVersion,
        input: cloneValue(input),
        test: cloneValue(preview.test),
        defenderTest: cloneValue(preview.defenderTest),
        defenderCritical: cloneValue(preview.defenderCritical),
        momentum: cloneValue(preview.momentum),
        resolutionId: preview?.resolutionId || null,
        actionType,
        roll: preview?.roll ?? null,
        targetScore: preview?.score?.target ?? null,
        sl: preview?.sl ?? null,
        resultTier: cloneValue(preview?.resultTier),
        defenderResultTier: cloneValue(preview?.defenderTest?.resultTier),
        ...(preview?.slBonus ? { slBonus: preview.slBonus } : {}),
        ...(preview?.location ? { location: { roll: preview.location.roll, name: preview.location.name } } : {}),
        damage: preview?.damage || null,
        supplementalEquipment: cloneValue(preview?.supplementalEquipment || null),
        ...(preview?.weapon ? { weapon: preview.weapon } : {}),
        critical: preview?.critical || null,
        fumble: preview?.fumble || null,
        ...(preview?.combatFailure ? { combatFailure: cloneValue({ fumble: preview.combatFailure.fumble, defender: preview.combatFailure.defender, misfire: preview.combatFailure.misfire, reminders: preview.combatFailure.reminders }) } : {}),
        ...(preview?.referenceVersion ? { referenceVersion: preview.referenceVersion } : {}),
        ...(preview?.mechanics ? { mechanics: cloneValue(preview.mechanics) } : {}),
        ...(preview?.protection ? { protection: cloneValue(preview.protection) } : {}),
        action: cloneValue(input.action || {}),
        ...(input.ammunitionId ? { ammunitionId: input.ammunitionId, ammunitionSources: cloneValue(input.ammunitionSources || []) } : {}),
        source: { actor: cloneValue(actor.ficheSnapshot?.source || null), target: cloneValue(target.ficheSnapshot?.source || null) },
        ...(preview?.talentTrace ? { talentTrace: cloneValue(preview.talentTrace) } : {}),
        ...(preview?.talents ? { talents: cloneValue(preview.talents) } : {}),
        ...(preview?.familiarConditionRefusals?.length ? { familiarConditionRefusals: cloneValue(preview.familiarConditionRefusals) } : {}),
        ...(preview?.weaponConditions ? { weaponConditions: cloneValue(preview.weaponConditions), targetConditionApplication: cloneValue(preview.targetConditionApplication), reminders: cloneValue(preview.reminders || []) } : {}),
        ...(preview?.talentPlans ? { talentPlans: cloneValue(preview.talentPlans), activeEffects: cloneValue(preview.activeEffects), damageReplacedByTalent: preview.damageReplacedByTalent, secondaryTargets: cloneValue(preview.secondaryTargets||[]) } : {}),
        ...(preview?.scatter ? { scatter: cloneValue(preview.scatter) } : {}),
        ...(preview?.engagedShot ? { engagedShot: cloneValue(preview.engagedShot) } : {}),
        ...(preview?.trip ? { trip: cloneValue(preview.trip) } : {}),
        ...(preview?.tripFall ? { tripFall: cloneValue(preview.tripFall) } : {}),
        ...(preview?.lethalDeath ? { lethalDeath: cloneValue(preview.lethalDeath) } : {}),
        ...(preview?.extraordinaryShot ? { extraordinaryShot: cloneValue(preview.extraordinaryShot) } : {}),
        ...(preview?.rangedRange ? { rangedRange: cloneValue(preview.rangedRange) } : {}),
        ...(preview?.meleeReachGuide ? { meleeReachGuide: cloneValue(preview.meleeReachGuide) } : {}),
        ...(resolution?.actionCostReceipt ? { actionCostReceipt: cloneValue(resolution.actionCostReceipt) } : {}),
        ...(resolution?.talentUsageReceipts?.length ? { talentUsageReceipts: cloneValue(resolution.talentUsageReceipts) } : {}),
        application: resolution?.application || null
      }
    };
  }

  function assertEditRevision(expected, actual) {
    if (expected !== undefined && expected !== actual) throw Object.assign(new Error('La séance a changé pendant l’enregistrement. Votre saisie est conservée : vérifiez les données actualisées, puis réessayez.'), { code: 'LOCAL_EDIT_STALE', userFacing: true });
  }

const CORRUPTION_SKILL_IDS = Object.freeze({
  resistance: 'skill-52_e9_73_69_73_74_61_6e_63_65-base',
  calm: 'skill-43_61_6c_6d_65-base'
});
const corruptionIdentity = row => row?.extensions?.ficheId || row?.ficheSnapshot?.charId || row?.persistentCharacterId || row?.id;
function findCorruptionSubject(envelope, id) {
  return (envelope.combat?.participants || []).find(row => row.id === id)
    || (envelope.reserve || []).find(row => row.id === id)
    || (envelope.persistentCharacters || []).find(row => row.id === id)
    || null;
}
function updateCorruptionCopies(envelope, id, transform) {
  const subject = findCorruptionSubject(envelope, id);
  if (!subject) throw new TypeError('Personnage introuvable');
  const identity = corruptionIdentity(subject);
  const update = rows => (rows || []).map(row => row.id === id || corruptionIdentity(row) === identity ? transform(cloneValue(row)) : row);
  envelope.reserve = update(envelope.reserve);
  envelope.persistentCharacters = update(envelope.persistentCharacters);
  envelope.combat = { ...(envelope.combat || {}), participants: update(envelope.combat?.participants) };
  if (envelope.activeScene) envelope.activeScene = { ...envelope.activeScene, participants: update(envelope.activeScene.participants) };
  envelope.suspendedScenes = (envelope.suspendedScenes || []).map(scene => ({ ...scene, participants: update(scene.participants) }));
  return findCorruptionSubject(envelope, id);
}
function corruptionFacts(participant) {
  const toughnessScore = Number(participant?.caracs?.E), willpowerScore = Number(participant?.caracs?.FM);
  if (!Number.isSafeInteger(toughnessScore) || toughnessScore < 0
    || !Number.isSafeInteger(willpowerScore) || willpowerScore < 0) {
    throw Object.assign(new Error('Bonus d’Endurance et de Force Mentale connus requis pour calculer le seuil.'), { code: 'CORRUPTION_FACTS_REQUIRED', userFacing: true });
  }
  const toughnessBonus = Math.floor(toughnessScore / 10), willpowerBonus = Math.floor(willpowerScore / 10);
  const pureSoul = (participant.talents || []).some(row => row?.id === 'talent-pure-soul' && row.status === 'resolved');
  return { toughnessBonus, willpowerBonus, pureSoul, threshold: calculateCorruptionThreshold({ toughnessBonus, willpowerBonus, pureSoul }) };
}
function corruptionSkillScore(participant, skillId, input = {}) {
  const skill = (participant.skills || []).find(row => row?.id === skillId && row.status !== 'unresolved');
  const rawScore = skill?.total ?? skill?.value;
  if (Number.isSafeInteger(rawScore) && rawScore >= 0 && rawScore <= 100) return { score: rawScore, scoreSource: 'resolved-skill' };
  const score = input.manualScore;
  if (Number.isSafeInteger(score) && score >= 0 && score <= 100 && typeof input.manualScoreReason === 'string' && input.manualScoreReason.trim()) {
    return { score, scoreSource: 'gm-manual', scoreReason: input.manualScoreReason.trim() };
  }
  throw Object.assign(new Error(`Compétence ${skillId} non résolue : saisissez un score fixé par le MJ et son motif.`), { code: 'CORRUPTION_SKILL_REQUIRED', userFacing: true });
}
/** Délai secret écoulé selon le temps de campagne (confirmation + jours) : rappel au MJ, jamais une marque automatique. */
function mutationManifestationDue(mutation, campaignSeconds) {
  const start = mutation?.confirmation?.campaignSeconds, days = mutation?.manifestation?.days;
  return mutation?.status === 'confirmed' && !Number.isFinite(mutation.manifestedAt) && Number.isSafeInteger(start) && Number.isSafeInteger(days)
    && Number.isSafeInteger(campaignSeconds) && campaignSeconds >= start + days * 86400;
}
function corruptionStatusFor(participant, baseRevision, sessionId = null, campaignSeconds = null) {
  const v5 = participant.extensions?.v5 || {};
  let facts = null, thresholdError = null;
  try { facts = corruptionFacts(participant); } catch (error) { thresholdError = error.message; }
  return {
    participantId: participant.id,
    name: participant.name,
    corruptionPoints: Number.isSafeInteger(v5.corruptionPoints) && v5.corruptionPoints >= 0 ? v5.corruptionPoints : null,
    pointsKnown: Number.isSafeInteger(v5.corruptionPoints) && v5.corruptionPoints >= 0,
    toughnessBonus: facts?.toughnessBonus ?? null,
    willpowerBonus: facts?.willpowerBonus ?? null,
    pureSoul: facts?.pureSoul ?? false,
    threshold: facts?.threshold ?? null,
    thresholdError,
    species: participant.species || participant.race || v5.species || v5.bestiary?.identity?.species || null,
    mutations: Array.isArray(v5.corruptionMutations) ? cloneValue(v5.corruptionMutations).map(row => ({ ...row, manifestationDue: mutationManifestationDue(row, campaignSeconds) })) : [],
    campaignSeconds,
    mutationCatalogRecords: Array.isArray(v5.corruptionMutationCatalogRecords) ? cloneValue(v5.corruptionMutationCatalogRecords) : [],
    pendingThresholdTest: v5.pendingCorruptionTest ? cloneValue(v5.pendingCorruptionTest) : null,
    pendingMutation: v5.pendingCorruptionMutation ? cloneValue(v5.pendingCorruptionMutation) : null,
    pendingCharacterLoss: v5.pendingCorruptionCharacterLoss ? cloneValue(v5.pendingCorruptionCharacterLoss) : null,
    characterLoss: v5.corruptionCharacterLoss ? cloneValue(v5.corruptionCharacterLoss) : null,
    corruptionSessionId: sessionId,
    sessionExposure: sessionId ? cloneValue((v5.corruptionExposures || []).find(row => row.sessionId === sessionId) || null) : null,
    pendingExposureSources: cloneValue(v5.pendingCorruptionExposures || []),
    baseRevision
  };
}
/**
 * Q6 T5 : Test de Corruption (Résistance ou Calme) par le calcul commun (États, talents, couches, séquelles). Test subi :
 * « a Test to resist … Corruption », « hold off your corruption » (V5 p. 187-188), donc un Inconscient le fait (CA21).
 * Une question d'État ou de séquelle sans réponse (`input.conditionContext`) rend `{ needsInput }` (CA8, CA22).
 */
function resolvedCorruptionTest(participant, skillId, input, participants = []) {
  const { score, ...scoreInfo } = corruptionSkillScore(participant, skillId, input);
  const difficultyDR=Number(input?.difficultyDR)||0;
  if(!Number.isSafeInteger(difficultyDR)||difficultyDR < -10||difficultyDR > 10)throw new TypeError('Modificateur du Test de Corruption hors limites');
  const calm = skillId === CORRUPTION_SKILL_IDS.calm;
  const secondary = previewV5SecondaryTest(participant, { score, roll: normalizeV5Roll(input.roll), kind: 'test',
    test: { characteristic: calm ? 'FM' : 'E', skill: calm ? 'Calme' : 'Résistance', passive: true, participants }, context: input?.conditionContext || {},
    slModifiers: difficultyDR ? [{ id: 'corruption-source', label: 'Source de Corruption', amount: difficultyDR }] : [] });
  if (!secondary.ready) return { needsInput: secondary.needsInput, blocked: secondary.blocked === true, unresolved: secondary.unresolved };
  const resolved = selectV5Test(secondary.preview, secondary.optionId);
  return { ...resolved, scoreInfo, detail: secondaryTestDetail(secondary) };
}
/** Retour d'un aperçu de Corruption dont le Test attend une réponse du MJ (CA8) ou est interdit (séquelle). */
const corruptionTestPending = (participant, baseRevision, test) => ({ status: test.blocked ? 'blocked' : 'needs-input', participantId: participant.id, baseRevision,
  needsInput: test.needsInput, missing: test.needsInput.map(row => row.field).filter(Boolean), unresolved: test.unresolved });
  // `participants` : plateau de la rencontre, pour une exposition immédiate (monture du cavalier) ; une exposition de fin de séance n'est pas
  // un Test en combat.
  function corruptionExposurePreview(participant, input, baseRevision, sessionId, participants = []) {
    const v5 = participant.extensions?.v5 || {};
    const immediateId=typeof input?.immediateExposureId==='string'?input.immediateExposureId:null;
    const immediate=immediateId?(v5.pendingCorruptionExposures||[]).find(row=>row.id===immediateId):null;
    if(immediateId&&!immediate)throw Object.assign(new Error('Cette source immédiate de Corruption est absente ou déjà résolue.'),{code:'CORRUPTION_EXPOSURE_NOT_PENDING',userFacing:true});
    if (!immediate && (typeof sessionId !== 'string' || !sessionId)) throw Object.assign(new Error('Démarrez explicitement une séance avant de résoudre la Corruption.'), { code: 'CORRUPTION_SESSION_REQUIRED', userFacing: true });
    if (!immediate && (v5.corruptionExposures || []).some(row => row?.sessionId === sessionId)) throw Object.assign(new Error('Le Test de Corruption de cette séance a déjà été résolu pour ce personnage.'), { code: 'CORRUPTION_SESSION_RESOLVED', userFacing: true });
    if (!immediate && (typeof input?.declaredSources !== 'string' || !input.declaredSources.trim())) throw Object.assign(new Error('Déclarez les sources d’exposition de la séance avant de retenir la plus forte.'), { code: 'CORRUPTION_SOURCES_REQUIRED', userFacing: true });
    if (!Number.isSafeInteger(v5.corruptionPoints) || v5.corruptionPoints < 0) {
      throw Object.assign(new Error('Saisissez d’abord les Points de Corruption connus ; aucune valeur zéro n’est supposée.'), { code: 'CORRUPTION_POINTS_REQUIRED', userFacing: true });
    }
    if (v5.pendingCorruptionTest || v5.pendingCorruptionMutation || v5.pendingCorruptionCharacterLoss) {
      throw Object.assign(new Error('Traitez la décision de Corruption en attente avant une nouvelle exposition.'), { code: 'CORRUPTION_PENDING', userFacing: true });
    }
    const facts = corruptionFacts(participant);
    const skillId=input?.skillId, influence=immediate?.influence||input?.influence, exposure=immediate?.exposure||input?.exposure,
      roll=input?.roll,manualScore=input?.manualScore,manualScoreReason=input?.manualScoreReason;
    const difficultyDR=immediate?.difficultyDR||0;
    const conditionContext = input?.conditionContext && typeof input.conditionContext === 'object' ? input.conditionContext : undefined;
    const testInput = { roll, manualScore, manualScoreReason,difficultyDR, conditionContext };
    const test = resolvedCorruptionTest(participant, skillId, testInput, immediate ? participants : []);
    if (test.needsInput) return corruptionTestPending(participant, baseRevision, test);
    const result = resolveCorruptionExposure({
      currentPoints: v5.corruptionPoints, threshold: facts.threshold, influence, exposure, skillId,
      success: test.success, sl: test.sl
    });
    return {
      status: 'ready', participantId: participant.id, baseRevision,
      sessionId: immediate ? null : sessionId,
      input: cloneValue({ skillId, influence, exposure, roll: normalizeV5Roll(roll), manualScore, manualScoreReason, declaredSources: input?.declaredSources || immediate?.source || '',
        ...(conditionContext ? { conditionContext } : {}),
        ...(immediate ? { immediateExposureId: immediate.id, sourceRuleId: immediate.sourceRuleId, source: immediate.source, difficultyDR } : {}) }),
      ...result, test: cloneValue({ ...test, ...result.test, scoreInfo: test.scoreInfo }),
      facts: { toughnessBonus: facts.toughnessBonus, willpowerBonus: facts.willpowerBonus, pureSoul: facts.pureSoul }
    };
  }
  function corruptionThresholdPreview(participant, input, baseRevision) {
    const v5 = participant.extensions?.v5 || {};
    if (!v5.pendingCorruptionTest || v5.pendingCorruptionTest.status !== 'pending') {
      throw Object.assign(new Error('Aucun Test contre la mutation n’est en attente.'), { code: 'CORRUPTION_THRESHOLD_NOT_PENDING', userFacing: true });
    }
    if (!Number.isSafeInteger(v5.corruptionPoints) || v5.corruptionPoints < 0) throw Object.assign(new Error('Points de Corruption connus requis.'), { code: 'CORRUPTION_POINTS_REQUIRED', userFacing: true });
    const facts = corruptionFacts(participant);
    if (v5.corruptionPoints <= facts.threshold) return { status: 'not-required', participantId: participant.id, baseRevision, threshold: facts.threshold, corruptionPoints: v5.corruptionPoints };
    const test = resolvedCorruptionTest(participant, CORRUPTION_SKILL_IDS.resistance, input || {});
    if (test.needsInput) return corruptionTestPending(participant, baseRevision, test);
    const mutations = Array.isArray(v5.corruptionMutations) ? v5.corruptionMutations : [];
    let outcome;
    try { outcome = resolveCorruptionThresholdTest({
      success: test.success, currentPoints: v5.corruptionPoints, willpowerBonus: facts.willpowerBonus,
      species: participant.species || participant.race || v5.species || v5.bestiary?.identity?.species,
      mutationDomainRoll: input?.mutationDomainRoll, gmChosenDomain: input?.gmChosenDomain,
      physicalMutationCount: mutations.filter(row => row?.domain === 'physical').length,
      mentalMutationCount: mutations.filter(row => row?.domain === 'mental').length,
      toughnessBonus: facts.toughnessBonus
    }); } catch (error) {
      if (/Jet de manifestation physique\/mentale doit être compris/.test(error?.message || '') && input?.mutationDomainRoll == null) {
        return { status: 'needs-input', participantId: participant.id, baseRevision, test, missing: ['mutationDomainRoll'] };
      }
      throw error;
    }
    if (outcome.status === 'needs-gm-choice') return { status: 'needs-input', participantId: participant.id, baseRevision, test, outcome, missing: ['gmChosenDomain'] };
    if (outcome.mutation) {
      let manifestation;
      try { manifestation = secretManifestationDelay({ dice: input?.manifestationDice }); }
      catch { return { status: 'needs-input', participantId: participant.id, baseRevision, test, outcome, missing: ['manifestationDice'] }; }
      return { status: 'ready', participantId: participant.id, baseRevision, input: cloneValue(input), test: cloneValue(test), outcome, manifestation, threshold: facts.threshold };
    }
    return { status: 'ready', participantId: participant.id, baseRevision, input: cloneValue(input), test: cloneValue(test), outcome, threshold: facts.threshold };
  }

  function sameValue(left, right) {
    return JSON.stringify(left ?? null) === JSON.stringify(right ?? null);
  }

  function hasSharedStateChange(before, after) {
    return !sameValue(sharedState(before || {}), sharedState(after || {}));
  }

  function mirrorSceneToCombat(state, scene) {
    const participants = Array.isArray(scene?.participants) ? cloneValue(scene.participants) : [];
    const ids = new Set(participants.map(item => item?.id).filter(Boolean));
    const order = (Array.isArray(scene?.order) ? scene.order : []).filter(id => ids.has(id));
    return {
      ...state,
      extensions: { ...(state.extensions || {}), v5: { ...(state.extensions?.v5 || {}), turnIndex: scene?.extensions?.v5?.turnIndex ?? state.extensions?.v5?.turnIndex ?? 1 } },
      combat: {
        ...(state.combat || {}),
        round: Number(scene?.round) || 0,
        currentActorId: ids.has(scene?.currentActorId) ? scene.currentActorId : null,
        order,
        participants
      }
    };
  }

  function mirrorCombatToScene(state, scene, revision = null) {
    if (!scene) return state;
    const nextScene = {
      ...cloneValue(scene),
      ...(state.extensions?.v5?.turnIndex !== undefined ? { extensions: { ...(scene.extensions || {}), v5: { ...(scene.extensions?.v5 || {}), turnIndex: state.extensions.v5.turnIndex } } } : {}),
      round: Number(state.combat?.round) || 0,
      currentActorId: state.combat?.currentActorId || null,
      order: Array.isArray(state.combat?.order) ? [...state.combat.order] : [],
      participants: cloneValue(state.combat?.participants || [])
    };
    if (Number.isInteger(revision)) nextScene.revision = revision;
    return { ...state, activeScene: nextScene };
  }

  /** Keep the scene and combat projections coherent at every command boundary. */
  function synchronizeSceneCombat(before, next, revision, intent = {}) {
    if (!next?.activeScene) {
      // Closing or suspending a scene also clears the old combat projection.
      if (before?.activeScene && !next.activeScene) {
        return { ...next, combat: { ...(next.combat || {}), round: 0, currentActorId: null, order: [], participants: [] } };
      }
      return next;
    }
    const sceneChanged = !sameValue(before?.activeScene, next.activeScene);
    const combatChanged = !sameValue(before?.combat, next.combat);
    if (!sceneChanged && !combatChanged) return next;
    // A command that edits the scene explicitly wins.  Combat actions then
    // mirror back into the scene, preserving the same participant objects.
    // Commands are allowed to touch both projections because hydration and
    // migration add canonical fields to each one.  Preserve the projection
    // the mutator actually edited instead of letting those derived fields
    // make combat overwrite an explicit scene consequence.
    const sceneRequested = intent.sceneRequested ?? sceneChanged;
    const combatRequested = intent.combatRequested ?? combatChanged;
    let result = sceneChanged && (!combatChanged || (sceneRequested && !combatRequested))
      ? mirrorSceneToCombat(next, next.activeScene)
      : mirrorCombatToScene(next, next.activeScene, revision);
    if (sceneChanged && combatChanged && next.activeScene?.status === 'active' && sceneRequested && combatRequested) {
      // Launch/add-improvised mutations intentionally originate in the scene;
      // regular combat mutations originate in combat.  A complete scene shape
      // with participants is the safe source for a newly created scene.
      const wasAbsent = !before?.activeScene;
      const wasSuspendedResume = before?.activeScene?.status === 'suspended';
      result = (wasAbsent || wasSuspendedResume) ? mirrorSceneToCombat(next, next.activeScene) : result;
    }
    return result;
  }

  function publishRevisionedStateIfNeeded(sharedChanged) {
    if (!sharedChanged || !syncSession || !syncSessionReady || sandbox) return Promise.resolve(null);
    pendingProtocolState = false;
    const state = currentEnvelope();
    return syncSession.enqueue({ state, localState: state })
      .then(() => syncSession.flush({ localState: currentEnvelope() }))
      .catch(error => {
        reportSyncStatus('error');
        return { ok: false, error };
      });
  }

  function queuePersistenceSave(updates = {}, restore = null, stateOverride = null, { includeOperation = true } = {}) {
    if (!persistence) return;
    if (sandbox) { reportLocalStatus('sandbox'); return Promise.resolve({ ok: true, sandbox: true }); }
    const operationEntries = includeOperation && Object.keys(updates).length ? [{
      operationId: `${CLIENT_ID}:${++operationSequence}`,
      sequence: operationSequence,
      createdAt: Date.now(),
      updates: JSON.parse(JSON.stringify(updates))
    }] : [];
    // Le clic utilisateur et l’exécution IDB sont séparés par une file : les
    // références vivantes doivent donc être clonées avant d’attendre, sinon
    // une modification suivante contaminerait la transaction en vol.
    const state = JSON.parse(JSON.stringify(stateOverride || currentEnvelope()));
    const restoreCopy = restore ? {
      id: restore.id || uid(),
      reason: restore.reason || 'manual',
      state: JSON.parse(JSON.stringify(restore.state))
    } : null;
    const token = {};
    const revision = revisionSauvegarde;
    latestPersistenceToken = token;
    reportLocalStatus('saving');
    persistenceQueue = persistenceQueue
      .then(() => persistence.saveAtomic({ state, operations: operationEntries, restore: restoreCopy }))
      .catch(error => {
        console.error('❌ Erreur de sauvegarde IndexedDB:', error);
        return { ok: false, error };
      })
      .then(result => {
        const refus = result?.ok === false;
        if (!refus && !stateOverride) revisionConfirmee = revision;
        if (latestPersistenceToken === token) {
          latestPersistenceToken = null;
          erreurSauvegarde = refus ? erreurLocale(result.error) : null;
          reportLocalStatus(refus ? 'error' : 'saved');
        }
        return refus ? result : { ok: true };
      });
    return persistenceQueue;
  }

  // Une commande (Undo/Redo compris) ne remplace la mémoire qu’après la
  // transaction locale. Si elle échoue, son brouillon ne sera jamais joué.
  function enregistrerCommande(state, operationQueued, restore, appliquer) {
    const transaction = operationQueued
      ? syncSession.enqueue({ state, localState: state, restore })
      : queuePersistenceSave({}, restore, state, { includeOperation: false });
    return Promise.resolve(transaction).then(result => {
      if (result?.ok === false) {
        erreurSauvegarde = erreurLocale(result.error);
      } else {
        revisionSauvegarde++;
        if (!sandbox) {
          revisionConfirmee = revisionSauvegarde;
          erreurSauvegarde = null;
        }
      }
      return appliquer(result);
    }, error => {
      erreurSauvegarde = erreurLocale(error);
      throw error;
    });
  }

  function persistLocal({ updates = {}, restore = null, includeOperation = true } = {}) {
    const rObj = Array.from(reserve.values());
    const cObj = {
      round: combat.round,
      currentActorId: combat.currentActorId,
      order: combat.order,
      participants: Array.from(combat.participants.values())
    };

    if (persistence) {
      return queuePersistenceSave(updates, restore, null, { includeOperation });
    } else if (storage && legacyWriteBlocked) {
      erreurSauvegarde = legacyWriteBlocked;
      reportLocalStatus('error');
      return { ok: false, error: legacyWriteBlocked };
    } else if (storage) {
      try {
        storage.setItem(KEY.SCHEMA, String(CURRENT_SCHEMA_VERSION));
        storage.setItem(KEY.RESERVE, JSON.stringify(rObj));
        storage.setItem(KEY.COMBAT, JSON.stringify(cObj));
        storage.setItem(KEY.LOG, JSON.stringify(log));
        storage.setItem(KEY.DICE, JSON.stringify(diceLines));
        storage.setItem(KEY.EXTENSIONS, JSON.stringify(stateExtensions));
        if (lastAppliedTimestamp) {
          storage.setItem(KEY.TS, String(lastAppliedTimestamp));
        }
        reportLocalStatus('saved');
      } catch (e) {
        erreurSauvegarde = erreurLocale(e);
        console.error('❌ Erreur de sauvegarde localStorage:', e);
        reportLocalStatus('error');
        // Entrée normalisée, pas une chaîne brute : depuis le lot 10 le journal ne contient
        // que des objets, et une chaîne insérée ici ne serait pas rendue — l'avertissement
        // deviendrait invisible précisément quand il compte.
        log.unshift({
          id: uid(), ts: Date.now(), time: now(), kind: 'management',
          actorId: null, targetId: null,
          text: '⚠️ Erreur de sauvegarde locale (quota dépassé ?)', detail: null
        });
        if (log.length > 300) log.length = 300;
      }
    }

    return { ok: true, rObj, cObj };
  }

  function save(fullSync = false) {
    // Sans IndexedDB, le test reste lui aussi en mémoire jusqu’au retour à la séance.
    if (!persistence && sandbox) return { ok: true };
    if (batchDepth > 0) {
      savePending = true;
      return;
    }
    if (persistence && !hydrationComplete) {
      savePending = true;
      return Promise.resolve({ ok: false, error: new Error('Persistance encore en cours') });
    }
    if (persistence && hydrationFailed) {
      return Promise.resolve({ ok: false, error: new Error('Persistance en mode récupération') });
    }

    // Ici l’état est déjà vivant. Le repli localStorage n’enregistre
    // qu’une partie de la séance et ne confirme jamais sa reprise complète.
    if (!lectureEnCours) revisionSauvegarde++;
    // Le journal et les autres données locales ne doivent pas créer un faux
    // état partagé. Une sauvegarde sans modification de données partagées ne
    // fait donc aucun envoi.
    if (!fullSync && dirtyPaths.size === 0) {
      return persistLocal();
    }

    const ts = Date.now();
    lastAppliedTimestamp = ts;

    const updates = {};
    updates['writer'] = CLIENT_ID;
    updates['timestamp'] = ts;

    if (firstFlush) {
      updates['log'] = null; // Purge du nœud log vestige (§9.2)
      firstFlush = false;
    }

    // Sans update(), les clés à chemin ('reserve/xxx') seraient invalides dans un set() :
    // on retombe alors sur l'instantané complet, c'est-à-dire le comportement d'avant le lot 9.
    const peutEcrireParChemin = !!(sync && sync.update);

    // Ne PAS retomber sur l'instantané complet quand rien n'est marqué : Store.log() sauvegarde
    // sans rien salir, et le journal n'est plus synchronisé. Un lot vide ne doit donc pousser
    // que writer et timestamp, qui suffisent à garder l'arbitrage cohérent.
    if (fullSync || !peutEcrireParChemin) {
      updates['extensions'] = cloneValue(stateExtensions);
      const reserveMap = {};
      reserve.forEach((p, id) => { reserveMap[id] = p; });
      updates['reserve'] = reserveMap;

      const partMap = {};
      combat.participants.forEach((p, id) => { partMap[id] = p; });
      updates['combat'] = {
        meta: { round: combat.round, currentActorId: combat.currentActorId, order: combat.order },
        participants: partMap
      };

      const diceMap = {};
      diceLines.forEach(dl => { diceMap[dl.id] = dl; });
      updates['diceLines'] = diceMap;
    } else {
      for (const [path, val] of dirtyPaths.entries()) {
        updates[path] = val;
      }
    }

    const restore = pendingRestore;
    pendingRestore = null;
    dirtyPaths.clear();
    // Include history in the same envelope as the mutation and outbox entry.
    // The persistence queue therefore observes one coherent command boundary.
    commitPendingCommand();
    const protocolReady = Boolean(syncSession && syncSessionReady && !sandbox);
    const persisted = persistLocal({
      updates,
      restore,
      includeOperation: !protocolReady && !(persistence && syncSession)
    });
    if (persistence && persisted?.then && restore) {
      persisted.then(result => {
        if (!result?.ok && !pendingRestore) pendingRestore = restore;
      });
    }
    const hasSharedChange = Object.keys(updates).some(key => key !== 'writer' && key !== 'timestamp');
    if (persistence && syncSession && !protocolReady && hasSharedChange) {
      // A click may happen while account reconciliation is still opening. Do
      // not emit a legacy path update; replay the captured local envelope as
      // one v2 operation once the session is ready.
      pendingProtocolState = true;
    }
    if (protocolReady) {
      const protocolState = currentEnvelope();
      return Promise.resolve(persisted).then(result => {
        if (result?.ok === false) return result;
        return syncSession.enqueue({ state: protocolState, localState: protocolState })
          // A successful local commit must enter the remote queue without
          // waiting for another user action; flush itself remains serialized
          // and will retain the outbox when the network is unavailable.
          .then(() => syncSession.flush({ localState: currentEnvelope() }))
          .then(() => result);
      }).catch(error => {
        reportSyncStatus('error');
        return { ok: false, error };
      });
    }
    if (persistence && syncSession) return persisted;
    enqueueSync(updates);
    return persisted;
  }

  function load() {
    if (!storage) return;
    let stored;
    let unreadable = false;
    const readKey = (key, fallback) => {
      try { return JSON.parse(storage.getItem(key) || fallback); }
      catch (e) { erreurSauvegarde = erreurLocale(e); unreadable = true; console.warn('Load error', key, e); return JSON.parse(fallback); }
    };
    try {
      // Même chaîne de migrations que les autres lectures ; une version future
      // ou invalide bloque toute écriture locale au lieu d'écraser la sauvegarde.
      stored = applySchemaMigrations({
        ...legacySchemaVersion(storage),
        extensions: readKey(KEY.EXTENSIONS, '{}'),
        reserve: readKey(KEY.RESERVE, '[]'),
        combat: readKey(KEY.COMBAT, 'null'),
        log: readKey(KEY.LOG, '[]'),
        diceLines: readKey(KEY.DICE, '[]')
      }).data;
    } catch (e) {
      erreurSauvegarde = erreurLocale(e);
      legacyWriteBlocked = e;
      console.warn('Load error', e);
      reportLocalStatus('error');
      return;
    }
    try {
      const extensions = stored.extensions;
      stateExtensions = extensions && typeof extensions === 'object' && !Array.isArray(extensions) ? extensions : {};
      setActiveReferential(referentialFromExtensions(stateExtensions).referential);
      const r = stored.reserve;
      reserve = new Map(r.map(o => [o.id, new Profile(o)]));
      const c = stored.combat;
      if (c) {
        combat.round = c.round || 0;
        combat.order = Array.isArray(c.order) ? c.order : [];
        const validParts = repairMaxHp((c.participants || []).map(sanitizeParticipant).filter(Boolean));
        combat.participants = new Map(validParts.map(p => [p.id, new Participant(p)]));

        const validIds = new Set(combat.participants.keys());
        if (c.currentActorId !== undefined) {
          combat.currentActorId = (typeof c.currentActorId === 'string' && validIds.has(c.currentActorId)) ? c.currentActorId : null;
        } else if (c.turnIndex !== undefined && Number(c.turnIndex) >= 0 && Number(c.turnIndex) < combat.order.length) {
          const migrated = combat.order[Number(c.turnIndex)];
          combat.currentActorId = validIds.has(migrated) ? migrated : null;
        } else {
          combat.currentActorId = null;
        }

        let repairedCount = 0;
        combat.participants.forEach(p => {
          if ((!p.caracs || Object.keys(p.caracs).length === 0) && p.profileId) {
            const prof = reserve.get(p.profileId);
            if (prof && prof.caracs) {
              p.caracs = { ...prof.caracs };
              repairedCount++;
            }
          }
        });
        if (repairedCount > 0) {
          console.log(`[Auto-Repair] ${repairedCount} combattants réparés.`);
          save();
        }
      }
      log = normalizeLogEntries(stored.log);
      const d = stored.diceLines;
      diceLines = (Array.isArray(d) ? d : []).map(x => new DiceLine(x));
      lastAppliedTimestamp = Number(storage.getItem(KEY.TS) || '0') || 0;
      const resourceEnvelope = currentEnvelope();
      reserve = new Map(projectV5Resources(resourceEnvelope, Array.from(reserve.values())).map(row => [row.id, new Profile(row)]));
      combat.participants = new Map(projectV5Resources(resourceEnvelope, Array.from(combat.participants.values())).map(row => [row.id, new Participant(row)]));
      // Lecture complete du stockage : l’état local initial est confirmé.
      // Une écriture ultérieure en quota dépassé repassera explicitement en erreur.
      reportLocalStatus(unreadable ? 'error' : 'saved');
    } catch (e) {
      erreurSauvegarde = erreurLocale(e);
      console.warn('Load error', e);
      reportLocalStatus('error');
    }
  }

  function byInitiative(a, b) {
    return (Number(b.initiative) || 0) - (Number(a.initiative) || 0) || String(a.name || '').localeCompare(String(b.name || ''));
  }

  // Position of `id` in an initiative-sorted list of ids (automatic order mode).
  function initiativeIndex(ids, id, participants) {
    const byId = new Map(participants.map(p => [p.id, p]));
    const moved = byId.get(id);
    const index = ids.findIndex(other => byId.has(other) && byInitiative(moved, byId.get(other)) < 0);
    return index < 0 ? ids.length : index;
  }

  // Participant copy of a reserve profile, as serialised in a command draft.
  // Traits optionnels cochés (lot L5) : profil effectif d'un profil de Réserve, calculé comme l'aperçu du panneau (le moteur lit les Traits
  // imprimés dans `traits` ou `extensions.traits`). Sans coche, le profil d'entrée est rendu tel quel (même objet).
  const effectiveProfile = source => applyOptionalChoices(source).profile;

  // Participant copy of a reserve profile, as serialised in a command draft.
  /**
   * Preuve d'initiative gardée par une scène qu'on suspend : la résolution en cours de l'enveloppe,
   * ou rien si l'initiative n'est pas tirée (une preuve ancienne ne doit pas survivre). La reprise la relit.
   */
  function sceneInitiativeProof(draft) {
    const scene = draft.activeScene || {}, v5 = { ...(scene.extensions?.v5 || {}) };
    const resolution = draft.extensions?.v5?.combatInitiativeInitialized === true ? draft.extensions.v5.combatInitiativeResolution : null;
    if (resolution) v5.combatInitiativeResolution = cloneValue(resolution); else delete v5.combatInitiativeResolution;
    // Le tour avancé est rangé dans la scène : il ne doit pas décaler une autre scène au même Round.
    const advancedTurn = draft.extensions?.v5?.advancedTurn;
    if (advancedTurn) v5.advancedTurn = cloneValue(advancedTurn); else delete v5.advancedTurn;
    return { ...(scene.extensions || {}), v5 };
  }

  function participantFromProfile(source, overrides = {}) {
    const prof = effectiveProfile(source);
    const checked = prof !== source;
    const extensions = cloneValue(prof.extensions || {});
    // Traits imprimés et cochés (format imprimé, D9) : seulement quand le profil porte des coches.
    if (checked && Array.isArray(extensions.traits)) extensions.traits = cloneValue(prof.traits);
    return {
      id: uid(), profileId: prof.id, name: prof.name, kind: prof.kind,
      initiative: prof.initiative, hp: prof.hp, maxHp: prof.maxHp ?? prof.hp,
      ...normalizeFicheFields(prof), extensions,
      armor: JSON.parse(JSON.stringify(prof.armor || {})),
      caracs: JSON.parse(JSON.stringify(prof.caracs || {})),
      actions: JSON.parse(JSON.stringify(prof.actions || source.actions || [])),
      tags: JSON.parse(JSON.stringify(prof.tags || [])),
      notes: prof.notes || '', zone: 'bench', states: [],
      ...(checked && Array.isArray(prof.traits) ? { traits: cloneValue(prof.traits) } : {}),
      ...overrides
    };
  }

  function diceLinesFromProfile(source, participantId) {
    const prof = effectiveProfile(source);
    return (Array.isArray(prof.diceLines) ? prof.diceLines : [])
      .map(template => ({ ...JSON.parse(JSON.stringify(template)), id: uid(), participantId, extensions: { ...template.extensions, profileActionId: template.id } }));
  }

  /**
   * Cascade du retrait (`removeParticipant`, `setMountAbsent`) : rend l'enveloppe sans `removedIds`, sans journal.
   * Suivis (CA10), familiers, montures, empoignades et leur Enchevêtré, engagements, ordre et tour, lignes de dés.
   */
  function removeParticipantsFromDraft(initial, removedIds, kept = []) {
    const gone = new Set(removedIds);
    const draft = planEncounterEnd(initial, { participantIds: removedIds, keepIds: kept }).envelope;
    const goneLinkIds = new Set();
    for (const item of draft.combat?.participants || []) for (const link of item.extensions?.v5?.grapples || [])
      if (gone.has(link.initiatorId) || gone.has(link.targetId)) goneLinkIds.add(link.id);
    const stripLinks = item => {
      let next = item;
      if (gone.has(next.extensions?.v5?.familiarOf?.masterId)) next = withV5(next, v5 => {
        const { familiarOf, ...rest } = v5;
        return rest;
      });
      if (familiarLinksOf(next).some(row => gone.has(row.familiarId))) next = withV5(next, v5 => ({ ...v5, familiarLinks: v5.familiarLinks.filter(row => !gone.has(row.familiarId)) }));
      // Monture restée seule : elle n'est plus la monture de personne.
      if (gone.has(next.extensions?.v5?.mountOf)) next = withV5(next, v5 => {
        const { mountOf, ...rest } = v5;
        return rest;
      });
      // Cavalier dont la monture part : à pied, sans monture pour la rencontre (la synchro des fiches ne la ramène pas).
      if (gone.has(next.extensions?.v5?.ownMountId)) next = withV5(next, v5 => {
        const { ownMountId, ...rest } = v5;
        return rest.declaredMount ? { ...rest, mountAbsent: true } : rest;
      });
      // Empoignades : le lien disparaît des deux côtés, avec l'Enchevêtré qu'il portait.
      if ((next.extensions?.v5?.grapples || []).some(link => goneLinkIds.has(link.id))) next = withV5(next, v5 => ({ ...v5, grapples: v5.grapples.filter(link => !goneLinkIds.has(link.id)) }));
      if ((next.states || []).some(state => state?.source?.kind === 'grapple' && goneLinkIds.has(state.source.linkId)))
        next = { ...next, states: next.states.filter(state => !(state?.source?.kind === 'grapple' && goneLinkIds.has(state.source.linkId))) };
      return next;
    };
    let participants = (draft.combat?.participants || []).filter(item => !gone.has(item.id)).map(stripLinks);
    for (const rid of removedIds) participants = withoutEngagements({ participants: dismountLinkedRiders(participants, rid) }, rid).participants;
    let order = draft.combat?.order || [], currentActorId = draft.combat?.currentActorId, everyone = draft.combat?.participants || [];
    for (const rid of removedIds) {
      const leaver = everyone.find(item => item.id === rid);
      const transition = leaver?.zone === 'active' ? removeFromCombat({ participants: everyone, order, currentActorId, participantId: rid }) : null;
      order = transition ? transition.order : order.filter(item => item !== rid);
      currentActorId = transition ? transition.currentActorId : (currentActorId === rid ? null : currentActorId);
      everyone = everyone.filter(item => item.id !== rid);
    }
    return {
      ...draft,
      // Un prêtre qui part emporte sa zone : la magie qu'elle suspendait revient aussitôt (Apaisez les vents, Archives of the Empire 3 p. 55).
      combat: { ...draft.combat, participants: syncDivineMagicSuppression(participants), order, currentActorId },
      diceLines: (draft.diceLines || []).filter(line => !gone.has(line.participantId)).map(line => gone.has(line.targetId) ? { ...line, targetId: null } : line)
    };
  }

  function addProfilesToDraft(draft, requested) {
    const profiles = new Map((draft.reserve || []).map(profile => [profile.id, profile]));
    // Un PJ entre avec les familiers déclarés par sa fiche et la monture déclarée par son profil (même zone), sauf ceux déjà en combat ou demandés.
    const present = new Set([...(draft.combat?.participants || []).map(item => item.profileId), ...requested.map(item => item.id)]);
    // `withoutMount` : le PJ entre « sans monture » pour la rencontre (réglage du MJ) ; sa monture déclarée reste dans la Réserve.
    const companionsOf = (profile, withoutMount) => [...(profile?.extensions?.v5?.declaredFamiliars || []), ...(declaredMountOf(profile) && !withoutMount ? [declaredMountOf(profile)] : [])];
    const additions = requested.flatMap(addition => [addition, ...companionsOf(profiles.get(addition.id), addition.withoutMount === true)
      .filter(row => profiles.has(row.profileId) && !present.has(row.profileId) && present.add(row.profileId)).map(row => ({ id: row.profileId, zone: addition.zone }))]);
    const participants = [...(draft.combat?.participants || [])];
    const lines = [...(draft.diceLines || [])];
    const usedNames = new Set(participants.map(item => item.name));
    const zoneOf = new Map(participants.map(item => [item.id, item.zone]));
    const active = (draft.combat?.order || []).filter(id => zoneOf.get(id) === 'active');
    const rest = (draft.combat?.order || []).filter(id => zoneOf.get(id) !== 'active');
    const automatic = (draft.combat?.orderMode || orderMode) !== ORDER_MODES.MANUAL;
    const added = [];
    for (const addition of additions) {
      const prof = profiles.get(addition.id);
      if (!prof) continue;
      const built = participantFromProfile(prof, { name: uniqueName(prof.name, usedNames), zone: addition.zone, ...(addition.camp ? { camp: addition.camp } : {}), ...(addition.entryId ? { source: { profileId: prof.id, encounterEntryId: addition.entryId } } : {}) });
      const participant = addition.withoutMount === true && declaredMountOf(built) ? withV5(built, v5 => ({ ...v5, mountAbsent: true })) : built;
      usedNames.add(participant.name);
      participants.push(participant);
      lines.push(...diceLinesFromProfile(prof, participant.id));
      if (addition.zone === 'active') active.splice(automatic ? initiativeIndex(active, participant.id, participants) : active.length, 0, participant.id);
      added.push(participant.name);
    }
    return { ...draft, combat: { ...draft.combat, participants: linkDeclaredMounts(linkDeclaredFamiliars(participants)), order: [...active, ...rest] }, diceLines: lines, added };
  }

  function encounterAdditions(draft, model) {
    const previous = (draft.encounters || []).find(item => item.id === model.id);
    const oldEntries = new Map((previous?.entries || []).map(entry => [entry.id, entry]));
    return model.entries.flatMap(entry => {
      const count = Math.max(0, entry.quantity - (oldEntries.get(entry.id)?.quantity || 0));
      return Array.from({ length: count }, () => ({ id: entry.profileId, zone: entry.zone, camp: entry.camp, entryId: entry.id }));
    });
  }

  // Suivi des séquelles : exécution privée d'une opération du registre (jamais exposée comme API) et lecture du soigneur sur sa fiche.
  const absentAftermathSubjects = (state, participants) => [...new Set(state.incidents.filter(row => row.status === 'open' && !participants.some(item => item.id === row.participantId)).map(row => row.participantId))];
  /** none | pending (décision du choc non prise) | absent | occurred : une amputation confirmée exige la Chirurgie (p.178). */
  function aftermathAmputation(record) {
    if (!record || !(record.sequela?.durableEffects || []).some(effect => effect.kind === 'amputation')) return 'none';
    const shocks = [record.amputationShock, ...(record.amputationShocks || [])].filter(Boolean);
    if (shocks.some(row => row.amputationOccurred === true)) return 'occurred';
    return record.amputationShockStatus === 'not-occurred' ? 'absent' : 'pending';
  }
  /** Soigneur, compétence de la fiche et d100 : aucune réussite ni DR n'est saisi à la main. */
  function aftermathHealerOf(draft, purpose, input) {
    // Soigneur extérieur (CA22) : nom, score, Bonus d'Intelligence et talent Chirurgie saisis par le MJ.
    if (input.externalHealer) {
      const { name, score, intelligenceBonus, hasSurgeryTalent } = input.externalHealer;
      if (typeof name !== 'string' || !name.trim() || !Number.isSafeInteger(score) || score < 0 || !Number.isSafeInteger(intelligenceBonus) || intelligenceBonus < 0) return { ok: false, reason: 'external-healer-facts-required' };
      return { ok: true, external: true, healer: { participantId: `external:${name.trim().toLocaleLowerCase('fr')}`, healerName: name.trim(), external: true, skill: purpose, skillId: null,
        skillName: purpose === 'animal-care' ? 'Soins aux animaux' : 'Guérison', score, advances: 1, intelligenceBonus, hasSurgeryTalent: hasSurgeryTalent === true } };
    }
    const participant = aftermathSubjects(draft).find(row => row.id === input.healerId);
    if (!participant) return { ok: false, reason: 'healer-required' };
    return aftermathHealer(participant, purpose, input.skillId ?? null);
  }
  /** Amputation vue par le suivi J2 : comme aftermathAmputation, mais aussi pour une perte posée sous condition (échec d'un Test) dans le registre F2-I. */
  function sequelaAmputation(record) {
    const direct = aftermathAmputation(record);
    if (direct !== 'none' || !record || !amputationShockRequirements(record).length) return direct;
    const shocks = [record.amputationShock, ...(record.amputationShocks || [])].filter(Boolean);
    if (shocks.some(row => row.amputationOccurred === true)) return 'occurred';
    return record.amputationShockStatus === 'not-occurred' ? 'absent' : 'pending';
  }
  /** Maladresse d'un Test de Guérison du suivi des séquelles : les Blessures perdues sont retirées au patient (p.170). */
  function withHealingFumble(outcome, patient) {
    if (patient && outcome.receipt.status === 'applied' && outcome.receipt.fumbleDamage) {
      outcome.afterApply = next => {
        const handle = mutableAftermathSubject(next, patient.id);
        if (!handle) return next;
        handle.target.hp = Math.max(0, Number(handle.target.hp) - outcome.receipt.fumbleDamage);
        return handle.commit();
      };
    }
    return outcome;
  }
  function runAftermathCommand(type, operation) {
    let outcome = null;
    const refused = new Error('aftermath operation was not applied');
    refused.aftermathRefused = true;
    let commit;
    try { commit = api.executeCommand(type, draft => {
      const extensions = draft.extensions || {};
      const v5 = extensions.v5 || {};
      const current = v5.aftermathRegister == null ? createAftermathState() : validateAftermathState(v5.aftermathRegister);
      outcome = operation(current, draft);
      if (outcome?.receipt?.status !== 'applied' || outcome.state.revision === current.revision) throw refused;
      let next = { ...draft, extensions: { ...extensions, v5: { ...v5, aftermathRegister: outcome.state } } };
      if (outcome.afterApply) next = outcome.afterApply(next);
      // Chantier H : la séquelle reste attribuée à la fiche du PJ après la fin du combat (participant recréé à chaque rencontre).
      return rememberAftermathOwners(next);
    }); } catch (error) {
      if (error?.aftermathRefused) return outcome;
      throw error;
    }
    return commit?.then ? commit.then(() => outcome).catch(error => {
      if (error?.aftermathRefused) return outcome;
      throw error;
    }) : outcome;
  }

  /** Échéances de campagne d'un brouillon (effets datés, échéances divines) une fois l'horloge avancée ; {ok:false, needsInput} sinon. */
  function stageCampaignProgress(draft, clock, advanced, seconds) {
    const progressed = advanceCampaignSnapshot(draft, { seconds, clock: draft.extensions?.v5?.gameClock });
    if (!progressed.ok) return { ok: false, needsInput: progressed.needsInput };
    const staged = { ...progressed.snapshot, extensions: { ...(progressed.snapshot.extensions || {}), v5: { ...(progressed.snapshot.extensions?.v5 || {}), gameClock: advanced.clock } } };
    const divine = expireDivineAtClock(staged, { fromClock: clock, toClock: advanced.clock, receipt: advanced.receipt });
    if (!divine.ok) return { ok: false, needsInput: divine.needsInput };
    return { ok: true, state: divine.state, processedSubjects: [...progressed.processedSubjects, ...divine.removed.map(row => ({ path: row.path, id: row.participantId, expiredEffectId: row.effectId }))] };
  }

  const AFTERMATH_DAY_SECONDS = 86400;
  const withAftermathAnchor = (state, syncedSeconds) => ({ ...state, extensions: { ...(state.extensions || {}), v5: { ...(state.extensions?.v5 || {}), aftermathClockSync: { syncedSeconds } } } });
  /** Un seul temps (C39) : le calendrier de convalescence suit l'horloge de campagne par jours entiers ; la fraction de jour est reportée (ancre `aftermathClockSync`). */
  function syncAftermathToClock(state, { fromSeconds, toSeconds, dailyTests = [], operationId, conditionContext = {}, conditionContexts = {} }) {
    const stored = state.extensions?.v5?.aftermathRegister;
    if (stored == null) return { ok: true, state };
    const register = validateAftermathState(stored);
    const anchor = Number.isSafeInteger(state.extensions?.v5?.aftermathClockSync?.syncedSeconds) ? state.extensions.v5.aftermathClockSync.syncedSeconds : fromSeconds;
    const days = Math.floor((toSeconds - anchor) / AFTERMATH_DAY_SECONDS);
    if (days < 1) return { ok: true, state: withAftermathAnchor(state, anchor) };
    const participants = aftermathSubjects(state);
    const enduranceScores = {};
    for (const incident of register.incidents) {
      const patient = participants.find(row => row.id === incident.participantId);
      const score = patient ? aftermathEnduranceScore(patient) : null;
      if (score !== null) enduranceScores[incident.participantId] = score;
    }
    const outcome = advanceAftermathCalendar(register, { operationId, expectedRevision: register.revision, days, dailyTests, enduranceScores, absentParticipantIds: absentAftermathSubjects(register, participants),
      // Q6 T6 (CA12) : même Test que l'écran de convalescence, modificateurs communs du patient compris.
      testers: Object.fromEntries(participants.map(row => [row.id, row])), conditionContext, conditionContexts });
    if (outcome.receipt.status !== 'applied') {
      const required = outcome.receipt.reason === 'daily-tests-required';
      // CA8 : un État ou une séquelle du patient exige une précision (« séquelle » quand c'en est une, T10) ; la réponse se donne dans
      // les Suites de combat (Avancer), qui relance le Test.
      if (outcome.receipt.reason === 'condition-input-required') return { ok: false, needsInput: [{ path: 'aftermath.dailyTests', code: 'condition-input-required', needsInput: outcome.receipt.needsInput,
        message: `Convalescence : ${outcome.receipt.needsInput.some(row => /^sequela/.test(row.field || '')) ? 'une séquelle' : 'un État'} du patient exige une précision (${outcome.receipt.needsInput.map(row => row.label).join(' ')}). Avancez ces jours depuis les Suites de combat pour y répondre.` }] };
      return { ok: false, needsInput: [{ path: 'aftermath.dailyTests', code: required ? 'aftermath-daily-tests' : outcome.receipt.reason, requiredDailyChecks: outcome.receipt.requiredDailyChecks || [],
        message: required ? 'Blessure non bandée : Tests quotidiens de Résistance à saisir avant d’avancer le temps.' : `Convalescence : ${outcome.receipt.reason}.` }] };
    }
    return { ok: true, state: withAftermathAnchor({ ...state, extensions: { ...state.extensions, v5: { ...state.extensions.v5, aftermathRegister: outcome.state } } }, anchor + days * AFTERMATH_DAY_SECONDS) };
  }
  /** « Jours à avancer » des Suites de combat : même temps que l'horloge de campagne, avancé de N jours dans la même commande. */
  function stageAftermathClock(draft, { days, operationId }) {
    const seconds = days * AFTERMATH_DAY_SECONDS;
    const clock = draft.extensions?.v5?.gameClock || createGameClock(draft);
    const anchor = Number.isSafeInteger(draft.extensions?.v5?.aftermathClockSync?.syncedSeconds) ? draft.extensions.v5.aftermathClockSync.syncedSeconds : clock.campaignSeconds;
    const advanced = advanceGameClock(clock, { id: `clock-v1:${clock.revision}:aftermath:${operationId}`, baseRevision: clock.revision, kind: 'campaign-time-advance', seconds, reason: `Convalescence : ${days} jour(s)` });
    if (!advanced.ok) return { ok: false, needsInput: [{ path: 'gameClock', code: advanced.status, message: 'Horloge de campagne : avance refusée.' }] };
    const staged = stageCampaignProgress(draft, clock, advanced, seconds);
    if (!staged.ok) return staged;
    return { ok: true, state: withAftermathAnchor(staged.state, anchor + seconds) };
  }

  function commitV5Effect(type, participantId, evaluate, supplied = {}) {
    const options = cloneValue(supplied);
    let receipt;
    const expected = options.baseRevision ?? localRevision;
    return Promise.resolve().then(() => api.executeCommand(type, draft => {
      if (draft.localRevision !== expected) throw Object.assign(new Error('Le combat a changé'), { code: 'V5_EFFECT_STALE' });
      if (options.resolutionId && (draft.extensions?.v5?.actionLedger?.appliedActions || []).some(row => row.actionId === options.resolutionId)) throw Object.assign(new Error('Événement déjà appliqué'), { code: 'V5_EFFECT_DUPLICATE' });
      const participant = projectV5Resources(draft, draft.combat?.participants || []).find(item => item.id === participantId);
      if (!participant) throw Object.assign(new Error('Participant introuvable'), { code: 'V5_EFFECT_STALE' });
      receipt = evaluate(participant, draft);
      if (!receipt.ready) throw Object.assign(new Error('Données requises pour l’état V5'), { code: 'V5_EFFECT_INPUT' });
      const additionalParticipantUpdates = new Map((receipt.additionalParticipants || []).map(row => [row.id, row]));
      if (receipt.talentUsageRequests?.length) {
        const initial = v5StoreActionState(draft);
        const applied = commitV5StoreTalentUsages({ talentUsageRequests: receipt.talentUsageRequests }, { status: 'applied', state: initial }, initial);
        if (applied.status !== 'applied') throw Object.assign(new Error('Usage de talent indisponible'), { code: 'V5_EFFECT_STALE' });
        draft.extensions = { ...(draft.extensions || {}), v5: { ...(draft.extensions?.v5 || {}), actionLedger: applied.state.v5ActionLedger } };
        receipt.talentUsageReceipts = applied.talentUsageReceipts;
      }
      for (const test of receipt.secondaryObstinateTests || []) consumeObstinate(draft, findObstinateActor(draft, test.participantId), test);
      if (type === 'recover-condition-v5' && options.method === 'fortune' && receipt.removed.length) {
        const current = getV5Fortune(draft, participant);
        if (current.balance === null) throw Object.assign(new Error('Initialisez le compteur de Chance du personnage.'), { code: 'V5_FORTUNE_UNKNOWN', userFacing: true });
        if (current.balance < 1) throw Object.assign(new Error('Aucun point de Chance disponible.'), { code: 'V5_FORTUNE_INSUFFICIENT', userFacing: true });
        receipt.participant.extensions = { ...(receipt.participant.extensions || {}), v5: { ...(receipt.participant.extensions?.v5 || {}), resources: { ...(receipt.participant.extensions?.v5?.resources || {}), fortune: current.balance - 1 } } };
        receipt.resourceCost = { resource: 'fortune', characterId: current.characterId, before: current.balance, amount: 1, after: current.balance - 1 };
        draft = commitV5Resources(draft, (draft.combat?.participants || []).map(item => item.id === participantId ? receipt.participant : item));
        receipt.participant = (draft.combat?.participants || []).find(item => item.id === participantId) || receipt.participant;
      }
      return { ...draft,
        combat: { ...draft.combat, participants: draft.combat.participants.map(item => item.id === participantId ? receipt.participant : additionalParticipantUpdates.get(item.id) || item) },
        log: [{ id: uid(), kind: 'effect', actorId: options.authorId || participantId, targetId: participantId,
          text: `${participant.name} · ${options.logLabel ? `${options.logLabel} : ` : ''}${type === 'heal-wounds-v5' ? `${receipt.hpDelta} Blessures récupérées` : type === 'recover-condition-v5' ? `${receipt.removed.length} effet(s) retiré(s)` : `${receipt.acquiredInstances} ${options.logState || 'État(s) acquis'}`}`,
          detail: { ruleVersion: receipt.ruleVersion, acquiredInstances: receipt.acquiredInstances, removed: receipt.removed, reminders: receipt.reminders, hpDelta: receipt.hpDelta,
            ...(receipt.mountedFall?.length ? { mountedFall: receipt.mountedFall } : {}), ...(receipt.resourceCost ? { resourceCost: receipt.resourceCost } : {}), ...(receipt.talentPlan ? { talentPlan: receipt.talentPlan, talentUsageReceipts: receipt.talentUsageReceipts } : {}) } }, ...(draft.log || [])].slice(0, 300) };
    })).then(result => result?.ok === false ? result : { ...receipt, status: 'applied', ok: true, persistence: result })
      .catch(error => {
        if (error.code === 'V5_EFFECT_DUPLICATE') return { status: 'duplicate', ok: true };
        if (error.code === 'V5_EFFECT_STALE') return { status: 'stale', requiresPreview: true };
        if (error.code === 'V5_EFFECT_INPUT') return { ...receipt, status: 'requires-input', baseRevision: expected, ...(type === 'acquire-conditions-v5' ? { performedTests: receipt.secondaryObstinateTests || [] } : {}),
          requests: receipt.needsInput.map(need => ({ ...need, participantId, participantName: need.participantName || combat.participants.get(participantId)?.name,
            kind: need.kind || (need.field === 'recoveryTest' ? 'test' : /^mountedRideRoll/.test(need.field) ? 'd100' : ['transition','recoveryMethod'].includes(need.field) ? 'manual' : ['minuteElapsed','restSatisfied','engaged','fullRoundHidden','causeEnded','medicalAttention','surgery','outOfCombat','overrideRecovery'].includes(need.field) ? 'boolean' : 'integer') })) };
        throw error;
      });
  }

  function v5EffectContext(draft, options) {
    const round = draft.combat?.round;
    if (!Number.isSafeInteger(round) || round < 1) return options;
    return { ...options, round, transition: { ...(options.transition || {}), round } };
  }

  function freshScene(scene) {
    return { ...scene, extensions: { ...(scene.extensions || {}), v5: { ...(scene.extensions?.v5 || {}), turnIndex: 1 } }, participants: (scene.participants || []).map(participant => withMomentum(participant, false)) };
  }

  // Same numbering as duplicateProfile: « Gobelin », « Gobelin 2 », « Gobelin 3 »…
  function uniqueName(name, usedNames) {
    if (!usedNames.has(name)) return name;
    let baseName = name;
    const match = name.match(/^(.*?)(\s\d+)?$/);
    if (match && match[2]) baseName = match[1];
    let maxNum = 0;
    for (const other of usedNames) {
      if (other === baseName) maxNum = Math.max(maxNum, 1);
      else if (other.startsWith(baseName + ' ')) {
        const s = other.substring(baseName.length + 1);
        if (/^\d+$/.test(s)) maxNum = Math.max(maxNum, parseInt(s));
      }
    }
    return `${baseName} ${maxNum + 1}`;
  }

  function setOrderByInitiative() {
    const arr = Array.from(combat.participants.values());
    arr.sort((a, b) => b.initiative - a.initiative || a.name.localeCompare(b.name));
    combat.order = arr.map(p => p.id);
  }

  function effectiveCombatOrder() {
    return effectiveOrder(Array.from(combat.participants.values()), {
      mode: !stateExtensions?.v5?.combatInitiativeInitialized&&stateExtensions?.v5?.orderRound===combat.round ? 'manual' : orderMode,
      order: combat.order,
      autoOrder: stateExtensions?.v5?.combatInitiativeResolution?.order,
      round:combat.round
    });
  }

  function magicCommand(type, mutator, options = {}, preview = null) {
    const expected = options.baseRevision ?? preview?.baseRevision ?? localRevision;
    return api.executeCommand(type, draft => {
      if (draft.localRevision !== expected) throw Object.assign(new Error('État modifié depuis l’aperçu : la partie a changé. Recalculez avant d’appliquer cette action magique.'), { code: 'V5_MAGIC_STALE', userFacing: true });
      return mutator(draft);
    }, { power: options.power });
  }

  // Bascule monté / à pied validée (`planMountToggle`) : écrite d'un coup, annulable.
  function applyMounted(riderId, rider, people, plan) {
    const mountName = people.find(row => row.id === plan.mountId)?.name || 'sa monture';
    const result = api.executeCommand('set-mounted', draft => ({ ...draft,
      combat: { ...draft.combat, participants: applyMountToggle(draft.combat?.participants || [], riderId, plan) },
      log: [{ id: uid(), ts: Date.now(), kind: 'effect', actorId: riderId, targetId: plan.mountId,
        text: plan.mounted ? `${rider.name} monte sur ${mountName}` : `${rider.name} met pied à terre (${mountName})`,
        detail: { kind: 'mounted-toggle', mounted: plan.mounted, mountId: plan.mountId } }, ...(draft.log || [])].slice(0, 300) }));
    return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true })) : { ...result, ok: true };
  }

  // Écriture de `setMountedState`, après la porte de remonte éventuelle.
  function applyMountedState(riderId, { mounted = false, mountId = null, baseRevision = localRevision } = {}) {
    return api.executeCommand('set-mounted-state-v5', draft => {
      if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La rencontre a changé. Relisez la monture du cavalier.'), { code: 'MOUNTED_STATE_STALE', userFacing: true });
      const participants = draft.combat?.participants || [];
      const rider = participants.find(row => row.id === riderId);
      if (!rider) throw Object.assign(new Error('Le cavalier doit être un participant de la rencontre.'), { code: 'MOUNTED_RIDER_REQUIRED', userFacing: true });
      if (mounted !== true) {
        return { ...draft, combat: { ...draft.combat, participants: participants.map(row => row.id === riderId ? clearMountedRelation(row) : row) } };
      }
      if (rider.zone !== 'active') throw Object.assign(new Error('Le cavalier doit être un participant actif.'), { code: 'MOUNTED_RIDER_REQUIRED', userFacing: true });
      if (typeof mountId !== 'string' || !mountId.trim() || mountId === riderId) throw Object.assign(new Error('Choisissez une monture active distincte du cavalier.'), { code: 'MOUNTED_MOUNT_REQUIRED', userFacing: true });
      const mount = participants.find(row => row.id === mountId);
      if (!mount || mount.zone !== 'active') throw Object.assign(new Error('La monture choisie doit être un participant actif.'), { code: 'MOUNTED_MOUNT_REQUIRED', userFacing: true });
      return { ...draft, combat: { ...draft.combat, participants: participants.map(row => row.id === riderId ? withV5(row, v5 => ({ ...v5, mounted: true, mountId })) : row) } };
    });
  }

  const api = {
    etatSauvegarde() {
      return {
        revision: revisionSauvegarde,
        confirmee: revisionConfirmee,
        modifiee: Boolean(commandesEnCours || sandbox || revisionSauvegarde !== revisionConfirmee),
        disponible: Boolean(persistence && hydrationComplete && !hydrationFailed && !lectureEnCours && !changementContexte),
        enAttente: Boolean(lectureEnCours || changementContexte || commandesEnCours || latestPersistenceToken),
        erreur: erreurSauvegarde
      };
    },
    async attendreSauvegarde() {
      // Instantané des files locales. Relire l’état après attente car une
      // nouvelle commande peut arriver. L’envoi réseau reste indépendant.
      await Promise.all([commandQueue, persistenceQueue, hydrationInFlight, changementContexte]);
    },
    executeCommand(type, mutator, { restore = null, recordHistory = true, purgeEncounterId = null, externalBoundary = null, onCommitted = null, power = null } = {}) {
      if (!canMutate()) throw new Error('Store non prêt');
      if (typeof mutator !== 'function') throw new TypeError('Mutateur de commande requis');
      // Commande validée et état en place, avant les événements `reserve`/`combat`/`log` : une erreur de l'abonné ne défait rien.
      // `command:applied`, une fois par commande jouée, avec l'état d'avant et d'après et, si la commande les donne (`power()`), les
      // faits du sort ou de la prière : la liaison en tire ce qu'elle montre aux joueurs. Annuler et rétablir ne passent pas ici ;
      // une annulation émet `command:undone` avec le même `id`.
      let commandId = null;
      const committed = (before, after) => {
        if (typeof onCommitted === 'function') try { onCommitted(); } catch (error) { console.error(error); }
        try { emitBus('command:applied', { id: commandId, type, facts: typeof power === 'function' ? power() : null, before, after }); } catch (error) { console.error(error); }
      };
      const run = () => {
        // Build every value from a clone.  In the persistent path this function
        // does not mutate the live Store until IDB has committed the candidate.
        const fullBefore = JSON.parse(JSON.stringify(currentEnvelope()));
        const before = JSON.parse(JSON.stringify(fullBefore));
        delete before.history;
        const draft = JSON.parse(JSON.stringify(before));
        let next;
        try {
          next = mutator(draft);
        } catch (error) {
          throw error;
        }
        if (next === undefined) throw new Error('La commande n’a produit aucun état');
        // Les soldes de Chance projetés sur les participants suivent toujours le registre (expirations comprises).
        next = finalizeDivineState(before,next);
        next = projectV5ResourceEnvelope(removeExpiredSummons(next));
        // Un import ou une restauration remplace la partie : ses valeurs ne sont pas des gestes de jeu à recopier.
        if (type !== 'import-replace' && type !== 'restore-point') next = settleCharacterCounters(before, next);
        next = tagNewEncounterLogs(before, next);
        const purgeScope = purgeEncounterId ? encounterJournalScope(fullBefore, purgeEncounterId) : null;
        if (purgeScope) next = purgeEncounterJournal(next, purgeScope);
        next = reconcileCriticalDeathOnParticipantTransitions(before,next);
        if (type !== 'import-replace' && type !== 'restore-point') next = clearDeathMarksOnRecovery(before, next);
        validateCommandEnvelope(next);
        // Canonicalize through the same migration/sanitize pipeline used by
        // hydration.  The exact canonical value is what both IDB and the live
        // Store receive, while the strict check above prevents NaN/future data
        // from being silently repaired during a command.
        const sceneRequested = !sameValue(before?.activeScene, next?.activeScene);
        const combatRequested = !sameValue(before?.combat, next?.combat);
        let canonical = migrateSnapshot(next, { appVersion, contextId }).data;
        canonical = synchronizeSceneCombat(before, canonical, localRevision + 1, { sceneRequested, combatRequested });
        // CAMP-10 : une fois le combat aligné sur la scène, un suivi rattaché suit son personnage et aucun suivi vivant
        // ne reste lié à un participant disparu.
        canonical = settleAftermathSubjects(before, canonical);
        // Scene activation/suspension and legacy combat edits can change the
        // canonical combat position without representing elapsed time. Keep
        // the clock's projection in the same atomic command and history state;
        // only a real clock revision may carry validated temporal phases.
        const beforeClock = before.extensions?.v5?.gameClock;
        const canonicalClock = canonical.extensions?.v5?.gameClock;
        if (canonicalClock) {
          const targetPosition = readCombatPosition(canonical);
          if (beforeClock && canonicalClock.revision > beforeClock.revision) {
            if (!sameValue(canonicalClock.combat, targetPosition)) {
              throw Object.assign(new Error('La position temporelle du reçu ne correspond pas au combat canonique.'), { code: 'V5_CLOCK_POSITION_CONFLICT' });
            }
          } else {
            const reconciled = reconcileGameClockPosition(canonicalClock, targetPosition);
            if (reconciled.changed) canonical = {
              ...canonical,
              extensions: { ...(canonical.extensions || {}), v5: { ...(canonical.extensions?.v5 || {}), gameClock: reconciled.clock } }
            };
          }
        }
        // A scene revision identifies changes to the scene.  Keep it
        // monotone with the command revision so a stale preview cannot be
        // silently regenerated over a live combat edit.
        if (canonical.activeScene && canonical.activeScene.status === 'active'
          && (!sameValue(before.activeScene, canonical.activeScene) || !sameValue(before.combat, canonical.combat))) {
          canonical.activeScene.revision = localRevision + 1;
        }
        const seenOccurrences = new Set(before.activeScene?.id === canonical.activeScene?.id ? before.activeScene?.extensions?.v5?.alertedEventOccurrences || [] : []);
        const newEventProposals = newlyProposedSceneEvents(before.activeScene, canonical.activeScene, seenOccurrences);
        if (newEventProposals.length) {
          const scene = canonical.activeScene;
          canonical.activeScene = { ...scene, extensions: { ...(scene.extensions || {}), v5: { ...(scene.extensions?.v5 || {}), alertedEventOccurrences: [...seenOccurrences] } } };
        }
        canonical = { ...canonical, syncPending: pendingProtocolState };
        validateCommandEnvelope(canonical);
        const after = JSON.parse(JSON.stringify(canonical));
        delete after.history;
        const baseRevision = localRevision;
        const nextRevision = recordHistory ? baseRevision + 1 : baseRevision;
        after.localRevision = nextRevision;
        // Journal mutations are local durable data, but they are not undoable
        // state commands.  Keeping them outside the structured history means a
        // profile edit followed by a log entry still undoes the profile edit in
        // one gesture, and a local log never consumes a shared revision.
        const baseHistory = purgeScope ? purgeEncounterJournalHistory(historyState, purgeScope, before) : historyState;
        // Avec une grande rencontre, deux instantanés complets dépassent la limite
        // de l'historique pour n'importe quelle commande (Tour suivant, PV, états) :
        // on n'enregistre alors que les changements réversibles.
        const compact = JSON.stringify(before).length + JSON.stringify(after).length > 200000;
        if (recordHistory) commandId = `${CLIENT_ID}:command:${nextRevision}`;
        const recordedHistory = recordHistory
          ? recordCommand(baseHistory, (compact ? createCompactStateCommand : createStateCommand)({
            id: commandId,
            type,
            baseRevision,
            before: purgeScope ? purgeEncounterJournal(before, purgeScope) : before,
            after
          }))
          : baseHistory;
        // Écriture déjà faite hors de l'outil (fiches) : la commande reste partagée, mais l'historique se ferme,
        // car annuler en deçà désaccorderait l'outil et la fiche (chantier H).
        const nextHistory = externalBoundary ? markExternalBoundary(recordedHistory, { ...externalBoundary, revision: nextRevision }) : recordedHistory;
        enterSandboxIfTest(after, type);
        const protocolReady = Boolean(syncSession && syncSessionReady && !sandbox);
        const remoteNeeded = recordHistory && (hasSharedStateChange(before, after) || pendingProtocolState);
        const markPending = !protocolReady && Boolean(syncSession) && hasSharedStateChange(before, after);
        const operationQueued = protocolReady && remoteNeeded;
        const persistedState = { ...after, history: nextHistory, syncPending: pendingProtocolState || markPending };
        // A restore point may be supplied as a factory so queued commands
        // snapshot the state immediately before their own commit, rather than
        // the state observed when the caller first requested the restore.
        const restoreForCommit = typeof restore === 'function'
          ? restore({ before: JSON.parse(JSON.stringify(fullBefore)), after: JSON.parse(JSON.stringify(after)) })
          : restore;
        if (persistence) {
          // La copie locale, la session et l’opération distante sont atomiques.
          return enregistrerCommande(persistedState, operationQueued, restoreForCommit,
            result => {
              if (result?.ok === false) return result;
              historyState = nextHistory;
              localRevision = nextRevision;
              pendingProtocolState = Boolean(persistedState.syncPending);
              applyDataToState(after, { includeLog: true, includeHistory: false });
              settleSandbox(type === 'reset-combat');
              for (const proposal of newEventProposals) emitBus('scene:event-proposed', proposal);
              committed(before, after);
              emitBus('reserve');
              emitBus('combat');
              emitBus('log');
              if (!protocolReady) {
                // The v2 session may still be opening (or offline).  Keep a
                // durable replay marker so reconciliation cannot adopt a
                // remote empty root over this local command.
                if (syncSession) pendingProtocolState = Boolean(persistedState.syncPending);
                return result;
              }
              // Local-only commands (journal/history) are durable but never
              // become remote operations. A pending pre-handshake state is
              // published once, then its local marker is cleared.
              pendingProtocolState = false;
              if (remoteNeeded && !operationQueued) {
                syncSession.enqueue({ state: currentEnvelope(), localState: currentEnvelope() })
                  .then(() => syncSession.flush({ localState: currentEnvelope() }))
                  .catch(() => reportSyncStatus('error'));
              } else if (operationQueued) {
                syncSession.flush({ localState: currentEnvelope() }).catch(() => reportSyncStatus('error'));
              } else {
                queuePersistenceSave({}, null, { ...currentEnvelope(), syncPending: false }, { includeOperation: false });
              }
              // Flushing is deliberately detached from the command promise:
              // a slow/offline network must not serialize or block the next
              // local command after its IDB transaction has committed.
              return result;
            });
        }

        // The localStorage compatibility path is intentionally synchronous for
        // the historical E02 tests.  It still applies only after command
        // validation, and save failures are reported by the legacy adapter.
        const previousHistory = historyState;
        try {
          historyState = nextHistory;
          localRevision = nextRevision;
          applyDataToState(after, { includeLog: true, includeHistory: false });
          for (const proposal of newEventProposals) emitBus('scene:event-proposed', proposal);
          const persisted = save(true);
          settleSandbox(type === 'reset-combat');
          committed(before, after);
          emitBus('reserve');
          emitBus('combat');
          emitBus('log');
          return persisted;
        } catch (error) {
          historyState = previousHistory;
          localRevision = baseRevision;
          throw error;
        }
      };

      return serialiserCommande(run);
    },
    batch(fn) {
      batchDepth++;
      try {
        fn();
      } finally {
        batchDepth--;
        if (batchDepth === 0) {
          if (savePending) {
            savePending = false;
            save();
          }
          const events = Array.from(pendingEvents);
          pendingEvents.clear();
          if (bus && bus.emit) events.forEach(e => bus.emit(e));
        }
      }
    },

    addProfile(p) {
      if (!canMutate()) return false;
      if (persistence) {
        const captured = convertLegacyV4Profile(canonicalizeProfileFields(JSON.parse(JSON.stringify(p))));
        return api.executeCommand('add-profile', draft => ({ ...draft, reserve: [...(draft.reserve || []), captured] }));
      }
      beginCommand('add-profile');
      const converted = convertLegacyV4Profile(p);
      reserve.set(converted.id, converted);
      markDirty(`reserve/${converted.id}`, converted);
      save();
      emitBus('reserve');
    },
    updateProfile(id, patch, { propagate = false, expectedLocalRevision } = {}) {
      if (!canMutate()) return false;
      const p = reserve.get(id);
      if (!p) return;
      if (persistence) {
        const capturedPatch = canonicalizeProfileFields(JSON.parse(JSON.stringify(patch || {})));
        return api.executeCommand('update-profile', draft => {
        assertEditRevision(expectedLocalRevision, draft.localRevision);
        // Le profil stocké est d'abord ramené à une seule collection, puis le
        // patch s'applique par-dessus : ses `diceLines` font foi, même vides.
        const profiles = (draft.reserve || []).map(item => item.id === id ? { ...canonicalizeProfileFields(item), ...capturedPatch } : item);
        // S-05 : caractéristiques et armure du profil = nouvelle base ; les couches magiques actives se recalculent dessus.
        const participants = propagate ? (draft.combat?.participants || []).map(item => item.profileId !== id ? item : {
          ...(capturedPatch.caracs || capturedPatch.armor ? { ...item, ...(isMagicBased(item) ? rebaseMagicLayers(item, { caracs: capturedPatch.caracs, armor: capturedPatch.armor }) : { caracs: capturedPatch.caracs ? cloneValue(capturedPatch.caracs) : item.caracs, armor: capturedPatch.armor ? cloneValue(capturedPatch.armor) : item.armor }) } : item),
          name: capturedPatch.name ?? item.name,
          kind: capturedPatch.kind ?? item.kind,
          initiative: capturedPatch.initiative ?? item.initiative,
          maxHp: capturedPatch.hp ?? item.maxHp,
          ...Object.fromEntries(FICHE_DATA_FIELDS.filter(key => Object.hasOwn(capturedPatch, key)).map(key => [key, cloneValue(capturedPatch[key])])),
          ...(capturedPatch.diceLines ? { actions: cloneValue(capturedPatch.diceLines) } : {})
        }) : draft.combat?.participants;
        return { ...draft, reserve: profiles, ...(propagate ? { combat: { ...draft.combat, participants } } : {}) };
        });
      }
      assertEditRevision(expectedLocalRevision, localRevision);
      beginCommand('update-profile');
      Object.assign(p, canonicalizeProfileFields(patch));
      if (p.tokenImage == null) delete p.tokenImage;
      if (p.tokenLibraryImage == null) delete p.tokenLibraryImage;
      if (p.tokenColor == null) delete p.tokenColor;
      markDirty(`reserve/${id}`, p);
      // Profiles are reusable templates; active participant copies are frozen
      // at import/launch time. Propagation is available only through the
      // explicit third argument and is never inferred from profile updates.
      if (propagate) {
        for (const part of combat.participants.values()) if (part.profileId === id) {
          Object.assign(part, { name: patch.name ?? part.name, kind: patch.kind ?? part.kind, initiative: patch.initiative ?? part.initiative, maxHp: patch.hp ?? part.maxHp });
          if (isMagicBased(part)) Object.assign(part, rebaseMagicLayers(part, { caracs: patch.caracs, armor: patch.armor }));
          else {
            if (patch.caracs) part.caracs = cloneValue(patch.caracs);
            if (patch.armor) part.armor = cloneValue(patch.armor);
          }
          for (const key of FICHE_DATA_FIELDS) if (Object.hasOwn(patch, key)) part[key] = cloneValue(patch[key]);
          markDirty(`combat/participants/${part.id}`, part);
        }
      }
      save();
      emitBus('reserve');
      if (propagate) emitBus('combat');
    },
    // Une commande conserve les Blessures subies au delta de maximum, sans modifier les états ni le tour.
    applyFicheSync(entries, { expectedLocalRevision } = {}) {
      if (!canMutate()) return false;
      const captured = JSON.parse(JSON.stringify(entries || []));
      const assertRevision = revision => { if (expectedLocalRevision !== undefined && revision !== expectedLocalRevision) throw Object.assign(new Error('La partie a changé depuis l’aperçu : actualisez la synchronisation.'), { code: 'fiche-plan-stale' }); };
      assertRevision(localRevision);
      // Rien à changer : pas de commande, donc pas d'entrée d'historique.
      const probe = JSON.parse(JSON.stringify(currentEnvelope()));
      if (applyFicheSyncToDraft(probe, captured) === probe) return { ok: true, changed: false };
      return api.executeCommand('sync-fiches', draft => {
        assertRevision(draft.localRevision);
        let next = applyFicheSyncToDraft(draft, captured);
        // Familiers déclarés par la fiche : liés tout de suite quand le maître et le familier sont déjà en combat.
        if (next.combat?.participants) next.combat = { ...next.combat, participants: linkDeclaredFamiliars(next.combat.participants) };
        // Monture déclarée par la fiche (création, remplacement ou nouvelle déclaration) : elle entre en attente, liée, avec un cavalier déjà en combat (comme setProfileMount).
        for (const entry of captured) {
          const before = (draft.reserve || []).find(row => row.id === entry.profileId) || entry.newProfile;
          if (!before || !planMountSync(entry.snapshot, before, draft.reserve).link) continue;
          const id = mountProfileId(entry.profileId), people = next.combat?.participants || [];
          const riders = people.filter(row => row.profileId === entry.profileId && !mountAbsentOf(row) && !people.some(other => other.id === row.extensions?.v5?.ownMountId));
          if (riders.length && (next.reserve || []).some(row => row.id === id)) { const { added, ...built } = addProfilesToDraft(next, riders.map(rider => ({ id, zone: 'bench', camp: rider.camp }))); next = built; }
        }
        return reconcileV5ResourceBindings(draft, next, captured);
      });
    },
    /** Vrai pendant une rencontre « test » : rien n'est enregistré ni envoyé aux fiches. */
    isTestSandbox() { return Boolean(sandbox); },
    /** Chantier H : différences durables à écrire sur les fiches (lot A) et dernier envoi, sans rien modifier. */
    planFicheWriteback() {
      if (sandbox) throw new Error('Rencontre « test » en cours : rien n’est envoyé aux fiches.');
      const envelope = JSON.parse(JSON.stringify(currentEnvelope()));
      return { ...planFicheWriteback(envelope), lastSend: envelope.extensions?.v5?.ficheWriteback?.lastSend || null, revision: localRevision };
    },
    /** Envoi (ou annulation) accepté par une fiche : une commande annulable de l'outil, journalisée sans valeur réservée au MJ. */
    applyFicheWritebackSuccess(charId, response, rows, options = {}) {
      if (sandbox) return Promise.reject(new Error('Rencontre « test » en cours : rien n’est envoyé aux fiches.'));
      if (!canMutate()) return false;
      const captured = JSON.parse(JSON.stringify({ response, rows, options: { sessionId: options.sessionId } }));
      const undo = (captured.rows || []).some(row => row.undoOf);
      return api.executeCommand(undo ? 'fiche-writeback-undo' : 'fiche-writeback', draft => {
        const next = applyWritebackSuccess(draft, charId, captured.response, captured.rows, captured.options);
        next.log = [{ id: uid(), ts: Date.now(), kind: 'management', text: `${undo ? 'Envoi annulé sur la fiche' : 'Envoyé à la fiche'} ${charId} : ${(captured.rows || []).filter(row => row.change).map(row => row.key).join(', ')} (révision ${captured.response.revision}).` }, ...(next.log || [])].slice(0, 300);
        return next;
      }, { externalBoundary: { reason: 'fiche-writeback', charId } });
    },
    /** Choix du MJ sur un champ en conflit (« Garder la fiche » / « Imposer l'outil »). */
    applyFicheWritebackConflictChoice(charId, key, choice, ficheValue) {
      if (!canMutate()) return false;
      return api.executeCommand('fiche-writeback-conflict', draft => {
        const next = applyConflictChoice(draft, charId, key, choice, ficheValue);
        next.log = [{ id: uid(), ts: Date.now(), kind: 'management', text: `Conflit sur la fiche ${charId} (${key}) : ${choice === 'fiche' ? 'valeur de la fiche gardée' : 'valeur de l’outil imposée'}.` }, ...(next.log || [])].slice(0, 300);
        return next;
      }, { externalBoundary: { reason: 'fiche-writeback-conflict', charId } });
    },
    /** Annulation clôturée sans envoi par le MJ (« Garder la fiche » sur tous les champs en conflit, audit 2.7). */
    applyFicheWritebackUndoDismissed(charId, undoOf) {
      if (!canMutate()) return false;
      return api.executeCommand('fiche-writeback-undo-dismissed', draft => {
        const next = applyUndoDismissed(draft, charId, undoOf);
        next.log = [{ id: uid(), ts: Date.now(), kind: 'management', text: `Annulation de la fiche ${charId} clôturée sans envoi : la fiche garde ses valeurs (opération ${undoOf}).` }, ...(next.log || [])].slice(0, 300);
        return next;
      }, { externalBoundary: { reason: 'fiche-writeback-undo-dismissed', charId } });
    },
    removeProfile(id) {
      if (!canMutate()) return false;
      if (!reserve.has(id)) return;
      if (persistence) return api.executeCommand('remove-profile', draft => ({ ...draft, reserve: (draft.reserve || []).filter(item => item.id !== id) }));
      beginCommand('remove-profile');
      recordSnapshot('delete-profile');
      reserve.delete(id);
      markDirty(`reserve/${id}`, null);
      save();
      emitBus('reserve');
    },
    clearReserve() {
      if (!canMutate()) return false;
      if (persistence) return api.executeCommand('clear-reserve', draft => ({
        ...draft,
        reserve: [],
        log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Réserve: supprimé ${(draft.reserve || []).length} profil(s)` }, ...(draft.log || [])].slice(0, 300)
      }));
      beginCommand('clear-reserve');
      recordSnapshot('clear-reserve');
      const count = reserve.size;
      reserve.clear();
      markDirty('reserve', null);
      save();
      emitBus('reserve');
      this.log(`Réserve: supprimé ${count} profil(s)`);
    },
    duplicateProfile(id) {
      const p = reserve.get(id);
      if (!p) return;
      let baseName = p.name;
      const match = p.name.match(/^(.*?)(\s\d+)?$/);
      if (match && match[2]) baseName = match[1];
      let maxNum = 0;
      for (const other of reserve.values()) {
        if (other.name === baseName) maxNum = Math.max(maxNum, 1);
        else if (other.name.startsWith(baseName + " ")) {
          const s = other.name.substring(baseName.length + 1);
          if (!isNaN(s)) maxNum = Math.max(maxNum, parseInt(s));
        }
      }
      const newProfile = new Profile({ ...p, id: uid(), name: `${baseName} ${maxNum + 1}`, armor: { ...p.armor }, caracs: { ...p.caracs }, diceLines: p.diceLines });
      this.addProfile(newProfile);
    },
    listProfiles() { return Array.from(reserve.values()); },
    getProfile(id) { return reserve.get(id) || null; },

    addParticipant(p) {
      if (!canMutate()) return false;
      if(p?.zone==='active'&&stateExtensions?.v5?.combatInitiativeInitialized===true&&!p.extensions?.v5?.combatInitiative?.initialized)
        throw Object.assign(new Error('Un ajout direct actif doit recevoir son jet d’Initiative dans le dialogue de préparation.'),{code:'COMBAT_INIT_REQUIRED',userFacing:true});
      if (persistence) {
        const captured = JSON.parse(JSON.stringify(p));
        return api.executeCommand('add-participant', draft => {
        const participants = [...(draft.combat?.participants || []), captured];
        const next={ ...draft, combat: { ...draft.combat, participants } };
        if(draft.extensions?.v5?.combatInitiativeInitialized)registerNewV5Participants(draft,next);
        else next.combat.order=newV5ParticipantOrder(draft,participants)??participants.slice().sort((a,b)=>Number(b.initiative)-Number(a.initiative)||String(a.name).localeCompare(String(b.name))).map(item=>item.id);
        return next;
        });
      }
      beginCommand('add-participant');
      combat.participants.set(p.id, p);
      markDirty(`combat/participants/${p.id}`, p);
      this.rebuildOrder();
      save();
      emitBus('combat');
    },
    /**
     * Retrait d'un participant en cours de rencontre, en cascade : ordre et tour, engagements, empoignades, lignes de dés et
     * cibles, liens de familier et de monture. `withMount` retire aussi la monture liée d'un cavalier ; sinon la
     * monture reste, déliée. Une monture retirée laisse son cavalier « sans monture » pour la rencontre (`mountAbsent`).
     * `keepIds` : participants à suivi ouvert gardés (CA10), `keep` vaut pour `id` seul.
     */
    removeParticipant(id, { keep = false, keepIds = null, withMount = false } = {}) {
      if (!canMutate()) return false;
      const participant = combat.participants.get(id);
      if (!participant) return;
      const riderMountId = participant.extensions?.v5?.mounted === true ? participant.extensions.v5.mountId : participant.extensions?.v5?.ownMountId;
      const removedIds = [id, ...(withMount && riderMountId && riderMountId !== id && combat.participants.has(riderMountId) ? [riderMountId] : [])];
      const kept = Array.isArray(keepIds) ? keepIds.filter(item => removedIds.includes(item)) : keep ? [id] : [];
      // CA10 : le retrait suit les règles de la fin du combat (report, garde ou archivage des suivis).
      const leaving = planEncounterEnd(currentEnvelope(), { participantIds: removedIds, keepIds: kept });
      const followed = leaving.reports.length + leaving.created.length + leaving.archived.length > 0;
      // Un participant lié (familier, monture, empoignade) passe par une commande annulable même sans persistance : l'historique des liens (commandes) ne se mêle pas à l'instantané hérité.
      const v5 = participant.extensions?.v5 || {};
      const linked = removedIds.length > 1 || familiarLinksOf(participant).length > 0 || Boolean(v5.familiarOf)
        || v5.mounted === true || Boolean(v5.ownMountId) || Boolean(v5.mountOf)
        || Array.from(combat.participants.values()).some(item => item.extensions?.v5?.mounted === true && item.extensions.v5.mountId === id)
        || Array.from(combat.participants.values()).some(item => (item.extensions?.v5?.grapples || []).some(link => link.initiatorId === id || link.targetId === id));
      if (persistence || linked || followed) return api.executeCommand('remove-participant', initial => {
        const draft = removeParticipantsFromDraft(initial, removedIds, kept);
        const names = removedIds.map(rid => combat.participants.get(rid)?.name).filter(Boolean);
        return { ...draft, log: [{ id: uid(), ts: Date.now(), kind: 'management', actorId: id, actorName: participant.name, text: `Combat: retiré ${names.join(' et ')}` }, ...(draft.log || [])].slice(0, 300) };
      });
      beginCommand('remove-participant');
      recordSnapshot('remove-participant');
      const turnTransition = participant.zone === 'active' ? removeFromCombat({ participants: Array.from(combat.participants.values()), order: combat.order, currentActorId: combat.currentActorId, participantId: id }) : null;
      combat.participants.delete(id);
      unlinkEngagementsInMap(combat.participants, id, markDirty);
      combat.participants.forEach((item, key) => {
        if (item.extensions?.v5?.mounted === true && item.extensions.v5.mountId === id) {
          const dismounted = clearMountedRelation(item);
          combat.participants.set(key, dismounted);
          markDirty(`combat/participants/${key}`, dismounted);
          return;
        }
        if (item.extensions?.v5?.familiarOf?.masterId !== id) return;
        const freed = withV5(item, v5 => {
          const { familiarOf, ...rest } = v5;
          return rest;
        });
        combat.participants.set(key, freed);
        markDirty(`combat/participants/${key}`, freed);
      });
      combat.order = turnTransition ? turnTransition.order : combat.order.filter(x => x !== id);
      if (turnTransition) combat.currentActorId = turnTransition.currentActorId;
      else if (combat.currentActorId === id) combat.currentActorId = null;
      if (turnTransition && combat.currentActorId) turnSelectionPending = true;
      markDirty(`combat/participants/${id}`, null);
      markDirty('combat/meta', { round: combat.round, currentActorId: combat.currentActorId, order: combat.order });
      cleanupDiceLinesForParticipants([id]);
      log.forEach(entry => {
        if (entry?.actorId === id && !entry.actorName) entry.actorName = participant.name;
        if (entry?.targetId === id && !entry.targetName) entry.targetName = participant.name;
      });
      save();
      emitBus('combat');
    },
    updateParticipant(id, patch, { expectedLocalRevision } = {}) {
      if (!canMutate()) return false;
      const p = combat.participants.get(id);
      if (!p) return;
      if (persistence) {
        const capturedPatch = JSON.parse(JSON.stringify(patch || {}));
        return api.executeCommand('update-participant', initial => {
          assertEditRevision(expectedLocalRevision, initial.localRevision);
          const draft = initial;
          let participants = (draft.combat?.participants || []).map(item => item.id === id ? momentumAfterChange(item, assertMiscastConditionsKept(item, { ...item, ...capturedPatch, ...pickBaseLayers(item, capturedPatch) })) : item);
          if (capturedPatch.zone === 'bench') participants = withoutEngagements({ participants: dismountLinkedRiders(participants.map(item => item.id === id ? clearMountedRelation(item) : item), id) }, id).participants;
          // L’acteur courant envoyé au banc rend la main à l’actif suivant.
          let currentActorId = draft.combat?.currentActorId;
          if (capturedPatch.zone === 'bench' && currentActorId === id) currentActorId = removeFromCombat({ participants, order: draft.combat?.order || [], currentActorId, participantId: id }).currentActorId;
          return { ...draft, combat: { ...draft.combat, participants, currentActorId } };
        });
      }
      assertEditRevision(expectedLocalRevision, localRevision);
      const wasDown = p.hp <= 0;
      Object.assign(p, momentumAfterChange(p, assertMiscastConditionsKept(p, { ...p, ...patch, ...pickBaseLayers(p, patch) })));
      if (wasDown && p.hp > 0) Object.assign(p, withoutDeathMarks(p));
      if (patch.zone === 'bench') {
        const dismounted = clearMountedRelation(p);
        Object.assign(p, dismounted);
        combat.participants.forEach((item, key) => {
          if (key === id || item.extensions?.v5?.mounted !== true || item.extensions.v5.mountId !== id) return;
          const linkedRider = clearMountedRelation(item);
          combat.participants.set(key, linkedRider);
          markDirty(`combat/participants/${key}`, linkedRider);
        });
        unlinkEngagementsInMap(combat.participants, id, markDirty, p);
      }
      // L’acteur courant envoyé au banc rend la main à l’actif suivant.
      if (patch.zone === 'bench' && combat.currentActorId === id) {
        combat.currentActorId = removeFromCombat({ participants: Array.from(combat.participants.values()), order: combat.order, currentActorId: combat.currentActorId, participantId: id }).currentActorId;
      }
      markDirty(`combat/participants/${id}`, p);
      save();
      if ('zone' in patch) emitBus('combat'); else emitBus('combat:update', { id, patch });
    },

    acquireConditions(id, states, options = {}) {
      const captured = cloneValue(states), context = cloneValue(options);
      // Un homoncule ne subit Hémorragique, Exténué, Empoisonné ou une maladie que d'une source magique (`options.magical`).
      for (const row of normalizeEffects(captured)) {
        const check = previewFamiliarCondition(combat.participants.get(id), row, { magical: context.magical === true });
        if (!check.ok) return Promise.resolve({ ok: false, status: 'refused', reason: 'familiar-condition', error: new Error(check.receipt.message + ' Le MJ peut l’imposer par « Modifier ».'), message: check.receipt.message + ' Le MJ peut l’imposer par « Modifier ».', receipt: check.receipt });
      }
      const actionId = context.resolutionId || uid();
      return commitV5Effect('acquire-conditions-v5', id, (participant, draft) => {
        const proposed = normalizeEffects(captured).map((row, index) => ({ ...row,
          key: row.key === 'stunned' ? 'sonne' : row.key,
          level: typeof captured[index] === 'object' && captured[index]?.level !== undefined ? captured[index].level : row.level }));
        const surprise=preventIdentifiedSurprise(participant,proposed,context.surpriseEventId);
        participant=surprise.participant;
        const talent = previewV5TalentConditions(participant, surprise.states, { state: v5StoreActionState(draft), clock: v5StoreActionClock(draft), actionId });
        const receipt = acquireV5Conditions(participant, talent.states, v5EffectContext(draft, { ...context, resolutionId: actionId, targetId: id }));
        const beforeStateIds = new Set((participant.states || []).map(row => row.id).filter(Boolean));
        const acquiredStates = (receipt.participant.states || []).filter(row => row.id && !beforeStateIds.has(row.id));
        const normalizedKeys = new Set(acquiredStates.map(row => String(row.key || row.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '')));
        const mountedFallReceipts = [], extraDismounts = new Map();
        const secondaryObstinateTests = [];
        const checkSkittish = subject => psychologyTraits(subject).some(row => row.key === 'skittish');
        const riders = (draft.combat?.participants || []).filter(row => row.extensions?.v5?.mounted === true && row.extensions.v5.mountId === id);
        const riderEvent = receipt.participant.extensions?.v5?.mounted === true
          ? normalizedKeys.has('inconscient') || normalizedKeys.has('aterre') ? 'rider-prone'
            : normalizedKeys.has('surpris') ? 'rider-surprised' : normalizedKeys.has('sonne') ? 'rider-stunned' : null
          : null;
        const mountEvent = riders.length
          ? normalizedKeys.has('inconscient') ? 'mount-unconscious' : normalizedKeys.has('aterre') ? 'mount-prone'
            : normalizedKeys.has('surpris') ? 'mount-surprised' : normalizedKeys.has('enchevetre') ? 'mount-entangled' : null
          : null;
        const fallTargets = riderEvent ? [{ rider: receipt.participant, event: riderEvent, mountTraits: [] }]
          : mountEvent ? riders.filter(rider => mountEvent !== 'mount-surprised' && mountEvent !== 'mount-entangled' || checkSkittish(participant))
            .filter(rider => mountEvent !== 'mount-entangled' || !(rider.states || []).some(state => ['enchevetre','entangled'].includes(String(state.key || state.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())))
            .map(rider => ({ rider, event: mountEvent, mountTraits: participant.traits || participant.profile?.traits || [] })) : [];
        for (const { rider, event, mountTraits } of fallTargets) {
          const plan = planMountedFall({ event, mountTraits, riderEntangled: (rider.states || []).some(state => ['enchevetre','entangled'].includes(String(state.key || state.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())), fallPreventedByEquipment: context.fallPreventedByEquipment === true, cause: context.mountedFallCause });
          if (plan.requiredTest) {
            const skill = (rider.skills || []).find(row => row?.id === V5_RIDE_SKILL_ID && row.status !== 'unresolved');
            const suffix = rider.id === id ? '' : ':' + rider.id;
            const conditionField = name => `mountedRideCondition${suffix}:${name}`;
            const manualScore = suffix ? context[`mountedRideScore${suffix}`] : context.mountedRideScore;
            const rideScore = Number.isSafeInteger(skill?.total) ? skill.total : manualScore !== null && manualScore !== undefined && manualScore !== '' && Number.isSafeInteger(Number(manualScore)) ? Number(manualScore) : null;
            const rideRoll = Number(suffix ? context[`mountedRideRoll${suffix}`] : context.mountedRideRoll);
            if (rideScore === null) receipt.needsInput.push({ field: `mountedRideScore${suffix}`, kind: 'integer', label: `${rider.name || rider.id} : score de Chevaucher` });
            if (!Number.isInteger(rideRoll) || rideRoll < 1 || rideRoll > 100) receipt.needsInput.push({ field: `mountedRideRoll${suffix}`, kind: 'd100', label: `${rider.name || rider.id} : Test de Chevaucher d100`, testTalentField: conditionField('preRollTalent'), testTalentParticipantId: rider.id });
            if (rideScore === null || !Number.isInteger(rideRoll) || rideRoll < 1 || rideRoll > 100) {
              receipt.ready = false;
              continue;
            }
            // Q6 · T4 : le calcul de resolution.js (calcul commun), pas un second. Le cavalier est testé avec ses États d'avant
            // l'acquisition, comme dans resolution.js, plus le Sonné qui déclenche le Test (MJ 09/11 CA26) ; réponses d'États dans
            // `mountedRideCondition<suffixe>:<champ>`.
            const tester = rider.id === id ? participant : rider;
            const ride = previewMountedSecondaryTest(event === 'rider-stunned' ? withTriggeringStun(tester, acquiredStates) : tester, { score: rideScore, roll: rideRoll, stat: 'Ag', skill: 'Chevaucher',
              slModifiers: [{ id: 'mounted:fall', label: 'Désarçonnement', amount: plan.requiredTest.modifier }],
              participants: draft.combat?.participants || [], context: spellTestContext(context, conditionField) });
            if (!ride.ready) {
              receipt.needsInput.push(...spellTestRequests(ride, conditionField, `${rider.name || rider.id} : Chevaucher`));
              receipt.ready = false;
              continue;
            }
            plan.test = { ...ride.test, detail: ride.detail };
            secondaryObstinateTests.push({ participantId: rider.id, testKey: conditionField(''), ...spellTestContext(context, conditionField) });
            if (plan.dismount === 'on-failed-test') plan.dismount = !plan.test.success;
          }
          mountedFallReceipts.push({ participantId: rider.id, event, ...plan });
          if (plan.dismount === true) extraDismounts.set(rider.id, clearMountedRelation(rider));
        }
        if (riderEvent && mountedFallReceipts.some(row => row.dismount === true)) receipt.participant = clearMountedRelation(receipt.participant);
        receipt.mountedFall = mountedFallReceipts;
        receipt.additionalParticipants = [...extraDismounts.values()].filter(row => row.id !== id);
        const exit=previewV5FrenzyExit(receipt.participant,{round:draft.combat?.round,resolutionId:actionId,state:v5StoreActionState(draft),clock:v5StoreActionClock(draft)});
        receipt.participant=exit.participant;
        const resolute=resoluteException({v5State:{participants:draft.combat?.participants||[]}},receipt.participant,{context},receipt.acquiredInstances,acquiredStates.map(row=>row.id));
        if(resolute.unresolved.length){
          receipt.ready=false;
          receipt.needsInput.push(...resolute.unresolved.map(label=>({field:'resolute',label})));
        }
        if(resolute.exceptions.length&&participant.extensions?.v5?.hasMomentum===true)receipt.participant={...receipt.participant,extensions:{...receipt.participant.extensions,v5:{...receipt.participant.extensions?.v5,hasMomentum:true}}};
        receipt.resoluteTest=resolute.test;
        if (resolute.test) secondaryObstinateTests.push({ participantId: id, ...(context.resoluteConditionContext || {}) });
        if (secondaryObstinateTests.length) receipt.secondaryObstinateTests = secondaryObstinateTests;
        if(exit.unresolved.length){
          receipt.ready=false;
          receipt.needsInput.push(...exit.unresolved.map(label=>({field:'frenzyExit',label})));
        }
        receipt.talentPlan = talent.plan;
        receipt.talentUsageRequests = talent.usageRequests.length||exit.usageRequests.length ? [...talent.usageRequests,...exit.usageRequests] : [{ actorId: id, actionId, costs: [], quotas: [], exemptions: [], clock: v5StoreActionClock(draft) }];
        if (!talent.plan.ready) {
          receipt.ready = false;
          receipt.needsInput.push(...talent.plan.unresolved.flatMap(item => item.fields.map(field => ({ field, label: 'Contexte requis pour le talent : ' + field }))));
        }
        return receipt;
      }, { ...context, resolutionId: actionId });
    },
    advanceCampaignTime(input, options = {}) {
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Commande de temps de campagne invalide');
      const { seconds, reason } = input;
      if (!Number.isSafeInteger(seconds) || seconds < 1) throw new TypeError('Secondes entières positives requises');
      if (typeof reason !== 'string' || !reason.trim()) throw new TypeError('Motif MJ requis');
      if (!persistence && storage != null) return { ok: false, status: 'requires-input', receipt: null,
        processedSubjects: [], needsInput: [{ path: 'storage', code: 'non-atomic-storage',
          message: 'Cette sauvegarde ne permet pas d’enregistrer ensemble l’heure de jeu et les échéances. Rechargez la partie avec une sauvegarde transactionnelle pour avancer le temps.' }] };
      const currentClock = stateExtensions?.v5?.gameClock || createGameClock(currentEnvelope());
      const clockBaseRevision = input.clockBaseRevision ?? currentClock.revision;
      if (!Number.isSafeInteger(clockBaseRevision) || clockBaseRevision < 0) throw new TypeError('Révision de clock invalide');
      const eventId = input.eventId ?? `clock-v1:${clockBaseRevision}:store:${CLIENT_ID}:${uid()}`;
      const event = { id: eventId, baseRevision: clockBaseRevision, kind: 'campaign-time-advance', seconds, reason };
      const localBaseRevision = options.baseRevision ?? localRevision;
      if (!Number.isSafeInteger(localBaseRevision) || localBaseRevision < 0) throw new TypeError('Révision locale invalide');
      const preflight = advanceGameClock(currentClock, event);
      if (preflight.status === 'duplicate') return { ok: true, status: 'duplicate', receipt: preflight.receipt, clock: preflight.clock, processedSubjects: [] };
      if (!preflight.ok) return { ok: false, status: preflight.status, receipt: preflight.receipt || null, clock: preflight.clock };
      const resultError = result => Object.assign(new Error(result.status), { code: 'CAMPAIGN_TIME_RESULT', result });
      let processedSubjects = [];
      let acceptedClock = null, acceptedReceipt = null;
      let command;
      try {
        command = api.executeCommand('advance-campaign-time', draft => {
          const clock = draft.extensions?.v5?.gameClock || createGameClock(draft);
          const advanced = advanceGameClock(clock, event);
          if (advanced.status === 'duplicate') throw resultError({ ok: true, status: 'duplicate', receipt: advanced.receipt, clock: advanced.clock, processedSubjects: [] });
          if (!advanced.ok) throw resultError({ ok: false, status: advanced.status, receipt: advanced.receipt || null, clock: advanced.clock });
          if (draft.localRevision !== localBaseRevision) throw resultError({ ok: false, status: 'stale', receipt: null, clock });
          const progressed = stageCampaignProgress(draft, clock, advanced, seconds);
          if (!progressed.ok) throw resultError({ ok: false, status: 'requires-input', receipt: null, clock, processedSubjects: [], needsInput: progressed.needsInput });
          const aftermath = syncAftermathToClock(progressed.state, { fromSeconds: clock.campaignSeconds, toSeconds: advanced.clock.campaignSeconds, dailyTests: input.dailyTests, operationId: `clock-aftermath:${eventId}`, conditionContext: input.conditionContext || {}, conditionContexts: input.conditionContexts || {} });
          if (!aftermath.ok) throw resultError({ ok: false, status: 'requires-input', receipt: null, clock, processedSubjects: [], needsInput: aftermath.needsInput });
          processedSubjects = progressed.processedSubjects;
          acceptedClock = advanced.clock;
          acceptedReceipt = advanced.receipt;
          return { ...aftermath.state,
            log: [{ id: uid(), kind: 'management', text: `Temps de campagne avancé de ${seconds} seconde(s) : ${reason.trim()}` }, ...(draft.log || [])].slice(0, 300)
          };
        });
      } catch (error) {
        if (error?.code === 'CAMPAIGN_TIME_RESULT') return error.result;
        throw error;
      }
      return Promise.resolve(command).then(persisted => {
        if (persisted?.ok === false) return { ok: false, status: 'persistence-error', receipt: null, error: persisted.error || null };
        return { ok: true, status: 'applied', receipt: acceptedReceipt || preflight.receipt, clock: acceptedClock || preflight.clock, processedSubjects };
      }).catch(error => {
        if (error?.code === 'CAMPAIGN_TIME_RESULT') return error.result;
        return { ok: false, status: 'persistence-error', receipt: null, error };
      });
    },
    advanceTalentMinutes(minutes, options = {}) {
      const seconds = campaignDurationSeconds(minutes, 'minutes');
      const clock = stateExtensions?.v5?.gameClock || createGameClock(currentEnvelope());
      return api.advanceCampaignTime({ seconds, reason: `Avance de durée : ${minutes} minute(s)`, clockBaseRevision: clock.revision }, options);
    },
    startTalentSession(options = {}){
      const sessionId = uid();
      return magicCommand('start-talent-session', draft => {
        const cleanSubject = row => clearSessionDivineLayers(clearSessionClairvoyance(row));
        const cleanScene = scene => scene ? { ...scene, participants: (scene.participants || []).map(cleanSubject),
          ...(scene.combat ? { combat: { ...scene.combat, participants: (scene.combat.participants || []).map(cleanSubject) } } : {}) } : scene;
        return { ...draft, reserve: (draft.reserve || []).map(cleanSubject),
          persistentCharacters: (draft.persistentCharacters || []).map(cleanSubject),
          combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(cleanSubject) },
          ...(draft.activeScene ? { activeScene: cleanScene(draft.activeScene) } : {}),
          suspendedScenes: (draft.suspendedScenes || []).map(cleanScene),
          extensions: { ...draft.extensions, v5: { ...draft.extensions?.v5, talentSessionId: sessionId } },
          log: [{ id: uid(), kind: 'management', text: 'Nouvelle séance : quotas des talents renouvelés.' }, ...(draft.log || [])].slice(0, 300) };
      }, options);
    },
    getFortune(id) {
      const envelope = currentEnvelope();
      const subject = envelope.combat.participants.find(item => item.id === id) || envelope.reserve.find(item => item.id === id) || envelope.persistentCharacters.find(item => item.id === id);
      if (!subject) throw new TypeError('Personnage introuvable');
      return { ...getV5Fortune(envelope, subject), baseRevision: localRevision };
    },
    getFate(id) {
      const envelope = currentEnvelope();
      const subject = envelope.combat.participants.find(item => item.id === id) || envelope.reserve.find(item => item.id === id) || envelope.persistentCharacters.find(item => item.id === id);
      if (!subject) throw new TypeError('Personnage introuvable');
      return { ...getV5Fate(envelope, subject), legacyResilience:subject.extensions?.legacyConversions?.v4ToV5===true, fortune:getV5Fortune(envelope,subject), baseRevision: localRevision };
    },
    declareV5FortuneAdvantage(actorId,{enabled=true,declarationId=null,baseRevision=localRevision}={}){
      if(typeof actorId!=='string'||!actorId.trim())throw new TypeError('Acteur requis pour déclarer Chance → Avantage');
      let declaration=null;
      const saved=api.executeCommand(enabled?'declare-fortune-advantage-v5':'cancel-fortune-advantage-v5',draft=>{
        if(draft.localRevision!==baseRevision)throw Object.assign(new Error('La partie a changé; redéclarez Chance → Avantage avant le jet.'),{code:'V5_EFFECT_STALE',userFacing:true});
        const rows=draft.extensions?.v5?.fortuneAdvantageDeclarations||[];
        let nextRows=rows.filter(row=>enabled?row.actorId!==actorId:declarationId?row.id!==declarationId:row.actorId!==actorId);
        if(enabled){
          const actor=(draft.combat?.participants||[]).find(row=>row.id===actorId);
          if(!actor)throw new TypeError('Acteur introuvable pour déclarer Chance → Avantage');
          declaration={id:uid(),actorId,characterId:v5ResourceIdentity(draft,actor),revision:draft.localRevision+1};
          nextRows=[...nextRows,declaration].slice(-100);
        }
        draft.extensions??={};
        draft.extensions.v5={...(draft.extensions.v5||{}),fortuneAdvantageDeclarations:nextRows};
        return draft;
      });
      const finish=persistence=>persistence?.ok===false?{status:'error',reason:persistence.error||'Déclaration non enregistrée'}:{status:'applied',declarationId:declaration?.id||null,persistence};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    setFate(id, amount, { reason = '', baseRevision = localRevision, permanentResilienceLoss = false } = {}) {
      if (!Number.isSafeInteger(amount) || amount < 0 || typeof reason !== 'string' || !reason.trim()) throw new TypeError('Montant et motif MJ requis pour le Destin');
      return api.executeCommand('set-fate-v5', draft => {
        let fortuneMaximumReducedBy=0;
        if(draft.localRevision!==baseRevision)throw Object.assign(new Error('La partie a changé. Recalculez le solde de Destin.'),{code:'V5_EFFECT_STALE',userFacing:true});
        const subject=(draft.combat?.participants||[]).find(row=>row.id===id)||(draft.reserve||[]).find(row=>row.id===id)||(draft.persistentCharacters||[]).find(row=>row.id===id);
        if(!subject)throw new TypeError('Personnage introuvable');
        if(permanentResilienceLoss===true){
          if(subject.extensions?.legacyConversions?.v4ToV5!==true)throw new TypeError('La perte permanente de Résilience est réservée aux profils convertis V4.');
          const before=getV5Fate(draft,subject).permanent,fortune=getV5Fortune(draft,subject);
          if(before===null||amount>=before)throw new TypeError('La perte permanente de Résilience doit réduire le Destin permanent connu.');
          if(fortune.permanent===null)throw new TypeError('Initialisez la Chance permanente avant d’en réduire le maximum.');
          fortuneMaximumReducedBy=before-amount;
          draft=setV5Fortune(draft,subject,Math.max(0,fortune.permanent-fortuneMaximumReducedBy),{source:'mj'});
        }
        const identity=v5ResourceIdentity(draft,subject);
        const update=rows=>(rows||[]).map(row=>{
          const rowIdentity=v5ResourceIdentity(draft,row);
          if(row.id!==id&&rowIdentity!==identity)return row;
          const next=cloneValue(row);
          next.extensions={...(next.extensions||{}),v5:{...(next.extensions?.v5||{}),fate:amount}};
          if(Object.hasOwn(next,'fate'))next.fate=amount;
          return next;
        });
        draft.reserve=update(draft.reserve);
        draft.persistentCharacters=update(draft.persistentCharacters);
        draft.combat={...(draft.combat||{}),participants:update(draft.combat?.participants)};
        if(draft.activeScene)draft.activeScene={...draft.activeScene,participants:update(draft.activeScene.participants)};
        draft.suspendedScenes=(draft.suspendedScenes||[]).map(scene=>({...scene,participants:update(scene.participants)}));
        draft.log=[{id:uid(),kind:'management',actorId:id,text:`Destin attribué/modifié manuellement : ${amount} point(s)`,detail:{kind:'set-fate-v5',amount,reason:reason.trim(),...(permanentResilienceLoss?{permanentResilienceLoss:true,fortuneMaximumReducedBy}: {})}},...(draft.log||[])].slice(0,300);
        return draft;
      });
    },
    setFortune(id, amount, options = {}) {
      const captured = cloneValue(options), expected = captured.baseRevision ?? localRevision, characterId = uid();
      return api.executeCommand('set-fortune-v5', draft => {
        if (draft.localRevision !== expected) throw Object.assign(new Error('La partie a changé. Recalculez le compteur de Chance.'), { code: 'V5_EFFECT_STALE', userFacing: true });
        const subject = (draft.combat?.participants || []).find(item => item.id === id) || (draft.reserve || []).find(item => item.id === id) || (draft.persistentCharacters || []).find(item => item.id === id);
        if (!subject) throw new TypeError('Personnage introuvable');
        if(captured.operation && !['correction','refresh'].includes(captured.operation))throw new TypeError('Opération de Chance invalide');
        if(captured.operation==='refresh')return refreshV5Fortune(draft,subject,amount,{reason:captured.reason,eventId:'fortune-refresh:'+characterId});
        return setV5Fortune(draft, subject, amount, { source: captured.source || 'mj', characterId });
      });
    },
    getCorruptionStatus(id) {
      const envelope = currentEnvelope();
      const sessionId = envelope.extensions?.v5?.talentSessionId || null;
      const subject = findCorruptionSubject(envelope, id);
      if (!subject) throw new TypeError('Personnage introuvable');
      return corruptionStatusFor(subject, localRevision, sessionId, (stateExtensions?.v5?.gameClock || createGameClock(currentEnvelope())).campaignSeconds);
    },
    declareWarpstoneDailyExposure(id, { itemId, attackId, dayLabel, confirmed = false, baseRevision = localRevision } = {}) {
      const sourceId=itemId||attackId;
      if (confirmed !== true || typeof sourceId !== 'string' || !sourceId || typeof dayLabel !== 'string' || !dayLabel.trim() || dayLabel.length > 80)
        throw Object.assign(new TypeError('Confirmez la journée et l’objet de malepierre porté hors boîte plombée.'), { code: 'CORRUPTION_WARPSTONE_DECLARATION_REQUIRED', userFacing: true });
      return api.executeCommand('declare-warpstone-daily-exposure-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez l’exposition de malepierre.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        const candidateItem = itemId ? subject?.equipment?.find(row => row.id === itemId) : null;
        const item = candidateItem?.kind==='weapon'&&/warp|malepierre|ratling|skaven|jezzail/i.test(`${candidateItem.name||''} ${candidateItem.source||''}`)?candidateItem:null;
        const profile=subject?.extensions?.v5?.bestiary;
        const attack=attackId?subject?.actions?.find(row=>row.id===attackId&&row.type==='attack'&&String(row.name||'').trim().toLocaleLowerCase('en')==='warpstone shard*'):null;
        const profileAttack=Boolean(attack&&profile?.book==='L22'&&String(profile.name||'').trim()==='Rat Ogre Bonebreaker');
        if (!subject || (!item && !profileAttack)) throw Object.assign(new TypeError('L’objet ou l’attaque contenant de la malepierre doit être une source réelle portée par le personnage.'), { code: 'CORRUPTION_WARPSTONE_ITEM_REQUIRED', userFacing: true });
        const stableSourceId=item?`equipment:${item.id}`:`profile-attack:${profile.id}:${attack.id}`;
        const sourceName=item?item.name:attack.name;
        const key = `warpstone-daily:${id}:${stableSourceId}:${dayLabel.trim()}`;
        const current = subject.extensions?.v5?.pendingCorruptionExposures || [];
        const resolved = subject.extensions?.v5?.warpstoneDailyExposureKeys || [];
        if (current.some(row => row.id === key) || resolved.includes(key)) throw Object.assign(new Error('Cette exposition quotidienne liée à cet objet a déjà été déclarée.'), { code: 'CORRUPTION_WARPSTONE_DUPLICATE', userFacing: true });
        updateCorruptionCopies(draft, id, row => {
          const extensions = row.extensions || {}, v5 = extensions.v5 || {};
          row.extensions = { ...extensions, v5: { ...v5, pendingCorruptionExposures: [...(v5.pendingCorruptionExposures || []), {
            id: key, sourceRuleId: 'F-L22-0139', source: `Malepierre portée : ${sourceName} · ${dayLabel.trim()}`,
            influence: 'minor', exposure: 'exposure', difficultyDR: 0, ...(item?{equipmentId:item.id}:{profileId:profile.id,actionId:attack.id}), declaredDay: dayLabel.trim()
          }].slice(-100) } };
          return row;
        });
        return draft;
      });
    },
    getCorruptionMutationCatalog() {
      return cloneValue(V5_CORRUPTION_MUTATION_CATALOG);
    },
    setCorruptionPoints(id, amount, { reason = '', baseRevision = localRevision } = {}) {
      if (!Number.isSafeInteger(amount) || amount < 0 || typeof reason !== 'string' || !reason.trim()) throw new TypeError('Valeur entière connue et motif MJ requis');
      return api.executeCommand('set-corruption-points-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez le solde de Corruption.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const facts = corruptionFacts(subject), current = subject.extensions?.v5 || {};
        if (current.pendingCorruptionMutation) throw Object.assign(new Error('Confirmez ou refusez la mutation en attente avant de corriger les Points de Corruption.'), { code: 'CORRUPTION_PENDING', userFacing: true });
        updateCorruptionCopies(draft, id, row => {
          const v5 = row.extensions?.v5 || {};
          const pendingTest = amount > facts.threshold ? v5.pendingCorruptionTest : null;
          row.extensions = { ...(row.extensions || {}), v5: { ...v5, corruptionPoints: amount,
            corruptionEntry: { kind: 'gm-fact', value: amount, reason: reason.trim(), sourceRule: 'corruption-ledger', updatedAt: Date.now() },
            ...(pendingTest ? { pendingCorruptionTest: pendingTest } : { pendingCorruptionTest: null }) } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : solde de Corruption connu fixé à ${amount} · décision MJ`,
          detail: { kind: 'set-corruption-points-v5', amount, reason: reason.trim() } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }).catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    previewCorruptionExposure(id, input = {}) {
      const baseRevision = input.baseRevision ?? localRevision;
      if (baseRevision !== localRevision) return { status: 'stale', baseRevision: localRevision };
      const envelope = currentEnvelope();
      const sessionId = envelope.extensions?.v5?.talentSessionId || null;
      const subject = findCorruptionSubject(envelope, id);
      if (!subject) throw new TypeError('Personnage introuvable');
      return corruptionExposurePreview(subject, input, baseRevision, sessionId, envelope.combat?.participants);
    },
    applyCorruptionExposure(id, preview) {
      if (preview?.status !== 'ready' || preview.participantId !== id || !preview.input || !Number.isSafeInteger(preview.baseRevision)) throw new TypeError('Aperçu de Corruption prêt requis');
      const baseRevision = preview.baseRevision, input = cloneValue(preview.input), exposureId = uid();
      return Promise.resolve(api.executeCommand('corruption-exposure-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Recalculez l’exposition à la Corruption.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const sessionId = draft.extensions?.v5?.talentSessionId || null;
        const result = corruptionExposurePreview(subject, input, baseRevision, sessionId, draft.combat?.participants);
        if (result.status !== 'ready') throw Object.assign(new Error('Réponse du MJ requise avant d’appliquer le Test de Corruption.'), { code: 'CORRUPTION_INPUT', userFacing: true });
        consumeObstinate(draft, subject, input.conditionContext);
        const exposure = { id: exposureId, influence: result.test.influence, kind: result.test.exposure,
          sessionId, declaredSources: String(input.declaredSources || '').trim(),
          skillId: result.test.skillId, roll: result.test.roll, success: result.test.success, sl: result.test.sl,
          scoreSource: result.test.scoreInfo.scoreSource, ...(result.test.scoreInfo.scoreReason ? { scoreReason: result.test.scoreInfo.scoreReason } : {}),
          gainedPoints: result.gainedPoints, pointsAfter: result.corruptionPoints, threshold: result.threshold, createdAt: Date.now() };
        updateCorruptionCopies(draft, id, row => {
          const oldV5 = row.extensions?.v5 || {};
          const immediateSource=(oldV5.pendingCorruptionExposures||[]).find(item=>item.id===input.immediateExposureId);
          const nextPoints = result.corruptionPoints;
          const pendingCorruptionTest = result.thresholdTestRequired
            ? { id: `corruption-test:${exposureId}`, status: 'pending', sourceExposureId: exposureId, pointsAtTrigger: nextPoints, thresholdAtTrigger: result.threshold }
            : oldV5.pendingCorruptionTest || null;
          row.extensions = { ...(row.extensions || {}), v5: { ...oldV5, corruptionPoints: nextPoints,
            corruptionExposures: [...(oldV5.corruptionExposures || []), exposure].slice(-500),
            ...(input.immediateExposureId ? { pendingCorruptionExposures: (oldV5.pendingCorruptionExposures || []).filter(row => row.id !== input.immediateExposureId) } : {}),
            ...(immediateSource?.declaredDay ? { warpstoneDailyExposureKeys: [...new Set([...(oldV5.warpstoneDailyExposureKeys||[]), immediateSource.id])].slice(-500) } : {}),
            pendingCorruptionTest } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : exposition ${result.test.exposure === 'prolonged' ? 'prolongée' : 'simple'} à la Corruption · ${result.gainedPoints} point(s)${input.immediateExposureId ? ` · source immédiate ${input.source || input.sourceRuleId || ''}` : ''}`,
          detail: { kind: 'corruption-exposure-v5', exposure, pendingThresholdTest: result.thresholdTestRequired } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      })).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error }
        : { status: 'applied', ok: true, exposureId, baseRevision: baseRevision + 1 })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    previewCorruptionThresholdTest(id, input = {}) {
      const baseRevision = input.baseRevision ?? localRevision;
      if (baseRevision !== localRevision) return { status: 'stale', baseRevision: localRevision };
      const subject = findCorruptionSubject(currentEnvelope(), id);
      if (!subject) throw new TypeError('Personnage introuvable');
      return corruptionThresholdPreview(subject, input, baseRevision);
    },
    applyCorruptionThresholdTest(id, preview) {
      if (!preview || preview.participantId !== id || !Number.isSafeInteger(preview.baseRevision)) throw new TypeError('Aperçu du Test de Corruption requis');
      const baseRevision = preview.baseRevision, input = cloneValue(preview.input || {}), testId = uid();
      return api.executeCommand('corruption-threshold-test-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Recalculez le Test contre la mutation.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const result = corruptionThresholdPreview(subject, input, baseRevision);
        if (result.status === 'blocked') throw Object.assign(new Error((result.unresolved || []).join(' ') || 'Test de Corruption interdit.'), { code: 'CORRUPTION_INPUT', userFacing: true });
        if (result.status === 'needs-input') throw Object.assign(new Error('Choix MJ requis avant d’appliquer le Test de Corruption.'), { code: 'CORRUPTION_INPUT', userFacing: true });
        if (result.status !== 'not-required') consumeObstinate(draft, subject, input.conditionContext);
        const oldV5 = subject.extensions?.v5 || {};
        let pendingMutation = null;
        updateCorruptionCopies(draft, id, row => {
          const v5 = row.extensions?.v5 || {};
          if (result.status === 'not-required') {
            row.extensions = { ...(row.extensions || {}), v5: { ...v5, pendingCorruptionTest: null,
              lastCorruptionThresholdTest: { id: testId, status: 'not-required', threshold: result.threshold, corruptionPoints: result.corruptionPoints } } };
          } else if (result.outcome?.status === 'deferred') {
            row.extensions = { ...(row.extensions || {}), v5: { ...v5, pendingCorruptionTest: null,
              lastCorruptionThresholdTest: { id: testId, status: 'deferred', roll: result.test.roll, success: true, sl: result.test.sl, threshold: result.threshold } } };
          } else if (result.outcome?.mutation) {
            pendingMutation = { id: `corruption-mutation:${testId}`, status: 'pending', domain: result.outcome.mutation.domain,
              manifestation: result.manifestation, sourceTest: { roll: result.test.roll, success: false, sl: result.test.sl },
              sourceThresholdTestId: testId };
            row.extensions = { ...(row.extensions || {}), v5: { ...v5, pendingCorruptionTest: null,
              pendingCorruptionMutation: pendingMutation,
              lastCorruptionThresholdTest: { id: testId, status: 'mutation-pending', roll: result.test.roll, success: false, sl: result.test.sl, threshold: result.threshold } } };
          } else throw Object.assign(new Error('Résultat de Test de Corruption incomplet.'), { code: 'CORRUPTION_INPUT', userFacing: true });
          return row;
        });
        const status = pendingMutation ? 'mutation-pending' : result.status === 'not-required' ? 'not-required' : 'deferred';
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : Test de seuil de Corruption · ${status}`,
          detail: { kind: 'corruption-threshold-test-v5', testId, status, ...(pendingMutation ? { domain: pendingMutation.domain } : {}) } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error }
        : { status: 'applied', ok: true, resultId: testId, baseRevision: baseRevision + 1 })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    resolveObsoleteCorruptionThresholdTest(id, { baseRevision = localRevision } = {}) {
      return api.executeCommand('resolve-obsolete-corruption-threshold-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez le seuil de Corruption.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const v5 = subject.extensions?.v5 || {};
        if (!v5.pendingCorruptionTest || v5.pendingCorruptionTest.status !== 'pending') throw Object.assign(new Error('Aucun Test de seuil en attente.'), { code: 'CORRUPTION_THRESHOLD_NOT_PENDING', userFacing: true });
        if (!Number.isSafeInteger(v5.corruptionPoints) || v5.corruptionPoints < 0) throw Object.assign(new Error('Points de Corruption connus requis.'), { code: 'CORRUPTION_POINTS_REQUIRED', userFacing: true });
        const facts = corruptionFacts(subject);
        if (v5.corruptionPoints > facts.threshold) throw Object.assign(new Error('Le solde dépasse toujours le seuil actuel ; le Test de Résistance reste requis.'), { code: 'CORRUPTION_THRESHOLD_STILL_EXCEEDED', userFacing: true });
        updateCorruptionCopies(draft, id, row => {
          const rowV5 = row.extensions?.v5 || {};
          row.extensions = { ...(row.extensions || {}), v5: { ...rowV5, pendingCorruptionTest: null,
            lastCorruptionThresholdTest: { id: rowV5.pendingCorruptionTest.id, status: 'not-required-after-threshold-change', threshold: facts.threshold, corruptionPoints: rowV5.corruptionPoints, resolvedAt: Date.now() } } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : Test de seuil de Corruption clôturé, seuil actuel non dépassé`,
          detail: { kind: 'resolve-obsolete-corruption-threshold-v5', threshold: facts.threshold, corruptionPoints: v5.corruptionPoints } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error } : { status: 'resolved', ok: true })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    confirmCorruptionMutation(id, { mutationId, catalogSelection = null, compatibilityDomain = null, baseRevision = localRevision } = {}) {
      if (!catalogSelection && (typeof mutationId !== 'string' || !mutationId.trim())) throw new TypeError('Description ou référence de mutation choisie par le MJ requise');
      const capturedId = typeof mutationId === 'string' ? mutationId.trim() : '';
      return api.executeCommand('confirm-corruption-mutation-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez la mutation en attente.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const v5 = subject.extensions?.v5 || {}, facts = corruptionFacts(subject);
        const selectedCatalog = catalogSelection ? resolveCorruptionMutationSelection(catalogSelection) : null;
        const pendingDomain = v5.pendingCorruptionMutation?.domain;
        if (selectedCatalog?.domain && v5.pendingCorruptionMutation?.status === 'pending' && selectedCatalog.domain !== pendingDomain) {
          throw Object.assign(new Error(`Cette table est ${selectedCatalog.domain === 'physical' ? 'physique' : 'mentale'} et ne correspond pas au domaine en attente.`), { code: 'CORRUPTION_DOMAIN_MISMATCH', userFacing: true });
        }
        if (selectedCatalog && !selectedCatalog.domain) {
          if (!['physical', 'mental'].includes(compatibilityDomain)) throw Object.assign(new Error('Choisissez explicitement si cette table sans domaine correspond à la mutation physique ou mentale.'), { code: 'CORRUPTION_COMPATIBILITY_REQUIRED', userFacing: true });
          if (v5.pendingCorruptionMutation?.status === 'pending' && compatibilityDomain !== pendingDomain) throw Object.assign(new Error('La compatibilité choisie ne correspond pas au domaine K1 en attente.'), { code: 'CORRUPTION_DOMAIN_MISMATCH', userFacing: true });
        } else if (compatibilityDomain !== null) {
          throw Object.assign(new Error('Un choix de compatibilité n’est pas applicable à une table dont le domaine est déjà établi.'), { code: 'CORRUPTION_COMPATIBILITY_UNEXPECTED', userFacing: true });
        }
        const result = confirmCorruptionMutationPure({ authoritativeState: {
          corruptionPoints: v5.corruptionPoints, toughnessBonus: facts.toughnessBonus, willpowerBonus: facts.willpowerBonus,
          pureSoul: facts.pureSoul, corruptionMutations: v5.corruptionMutations || [], pendingCorruptionMutation: v5.pendingCorruptionMutation
        }, mutationId: selectedCatalog?.entryId || capturedId, confirmed: true });
        if (result.status === 'stale') throw Object.assign(new Error('Le seuil a changé depuis le Test; recalculez le statut.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const mutation = { ...result.mutation, ...(selectedCatalog ? cloneValue(selectedCatalog) : {}),
          description: selectedCatalog?.label || capturedId, effectsApplied: false,
          ...(selectedCatalog && !selectedCatalog.domain ? { compatibilityDecision: { domain: compatibilityDomain, decidedBy: 'gm', decision: 'compatible-with-pending-k1-domain' } } : {}),
          confirmation: { confirmedBy: 'gm', confirmedAt: Date.now(), campaignSeconds: draft.extensions?.v5?.gameClock?.campaignSeconds ?? null },
          manifestation: cloneValue(v5.pendingCorruptionMutation.manifestation) };
        updateCorruptionCopies(draft, id, row => {
          const rowV5 = row.extensions?.v5 || {};
          row.extensions = { ...(row.extensions || {}), v5: { ...rowV5, corruptionPoints: result.corruptionPoints,
            corruptionMutations: [...(rowV5.corruptionMutations || []), mutation], pendingCorruptionMutation: null,
            ...(result.characterLoss ? { pendingCorruptionCharacterLoss: { id: `corruption-loss:${result.mutation.id}`, status: 'pending', sourceMutationId: result.mutation.id,
              physicalMutationCount: result.physicalMutationCount, mentalMutationCount: result.mentalMutationCount } } : {}) } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : mutation confirmée par le MJ · ${selectedCatalog?.label || capturedId}`,
          detail: { kind: 'confirm-corruption-mutation-v5', mutationId: result.mutation.id, domain: result.mutation.domain, characterLossPending: Boolean(result.characterLoss) } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error }
        : { status: 'confirmed', ok: true })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    /** Décision du MJ (07/11) : une mutation confirmée est marquée manifestée à la main ; elle ne part sur la fiche qu'ensuite. Annulable. */
    markCorruptionMutationManifested(id, { mutationId, baseRevision = localRevision } = {}) {
      return Promise.resolve(api.executeCommand('mark-corruption-mutation-manifested-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez les mutations.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const target = (subject.extensions?.v5?.corruptionMutations || []).find(row => row?.id === mutationId);
        if (!target || target.status !== 'confirmed') throw Object.assign(new Error('Mutation confirmée introuvable.'), { code: 'CORRUPTION_MUTATION_NOT_FOUND', userFacing: true });
        if (Number.isFinite(target.manifestedAt)) return draft;
        const manifestedAt = Date.now(), campaignSeconds = draft.extensions?.v5?.gameClock?.campaignSeconds ?? null;
        updateCorruptionCopies(draft, id, row => {
          const rowV5 = row.extensions?.v5 || {};
          row.extensions = { ...(row.extensions || {}), v5: { ...rowV5, corruptionMutations: (rowV5.corruptionMutations || []).map(item => item?.id === mutationId ? { ...item, manifestedAt, manifestedCampaignSeconds: campaignSeconds } : item) } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name, text: `${subject.name} : mutation manifestée · ${target.label || target.description || target.tableRowId}`,
          detail: { kind: 'mark-corruption-mutation-manifested-v5', mutationId } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      })).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error } : { status: 'manifested', ok: true })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    declineCorruptionMutation(id, { baseRevision = localRevision } = {}) {
      return Promise.resolve(api.executeCommand('decline-corruption-mutation-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez la mutation en attente.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const v5 = subject.extensions?.v5 || {};
        if (!v5.pendingCorruptionMutation || v5.pendingCorruptionMutation.status !== 'pending') throw Object.assign(new Error('Aucune mutation en attente à refuser.'), { code: 'CORRUPTION_MUTATION_NOT_PENDING', userFacing: true });
        const result = confirmCorruptionMutationPure({ authoritativeState: {
          corruptionPoints: v5.corruptionPoints, toughnessBonus: corruptionFacts(subject).toughnessBonus,
          willpowerBonus: corruptionFacts(subject).willpowerBonus, pureSoul: corruptionFacts(subject).pureSoul,
          corruptionMutations: v5.corruptionMutations || [], pendingCorruptionMutation: v5.pendingCorruptionMutation
        }, mutationId: 'gm-declined', confirmed: false });
        updateCorruptionCopies(draft, id, row => {
          const rowV5 = row.extensions?.v5 || {};
          row.extensions = { ...(row.extensions || {}), v5: { ...rowV5, pendingCorruptionMutation: null,
            lastCorruptionMutationDecision: { id: v5.pendingCorruptionMutation.id, status: 'declined', decidedAt: Date.now() } } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : mutation de Corruption refusée par le MJ`,
          detail: { kind: 'decline-corruption-mutation-v5', mutationId: v5.pendingCorruptionMutation.id } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      })).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error } : { status: 'declined', ok: true })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    applyCorruptionAbsolution(id, { amount, reason, baseRevision = localRevision } = {}) {
      if (typeof reason !== 'string' || !reason.trim()) throw new TypeError('Motif de l’absolution fixé par le MJ requis');
      return api.executeCommand('corruption-absolution-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez le solde de Corruption.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const v5 = subject.extensions?.v5 || {};
        if (v5.pendingCorruptionMutation) throw Object.assign(new Error('Confirmez ou refusez la mutation en attente avant l’absolution.'), { code: 'CORRUPTION_PENDING', userFacing: true });
        const result = applyCorruptionAbsolutionPure({ currentPoints: v5.corruptionPoints, amount, reason });
        const facts = corruptionFacts(subject);
        updateCorruptionCopies(draft, id, row => {
          const rowV5 = row.extensions?.v5 || {};
          row.extensions = { ...(row.extensions || {}), v5: { ...rowV5, corruptionPoints: result.corruptionPoints,
            corruptionAbsolutions: [...(rowV5.corruptionAbsolutions || []), { ...result.absolution, id: uid(), createdAt: Date.now() }],
            ...(result.corruptionPoints <= facts.threshold ? { pendingCorruptionTest: null } : {}) } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : absolution de Corruption · −${amount} point(s)`,
          detail: { kind: 'corruption-absolution-v5', amount, reason: reason.trim() } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error }
        : { status: 'applied', ok: true })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    decideCorruptionCharacterLoss(id, { confirmed, reason, baseRevision = localRevision } = {}) {
      if (typeof confirmed !== 'boolean' || typeof reason !== 'string' || !reason.trim()) throw new TypeError('Décision et motif MJ requis pour la perte de personnage');
      return api.executeCommand('decide-corruption-character-loss-v5', draft => {
        if (draft.localRevision !== baseRevision) throw Object.assign(new Error('La partie a changé. Relisez la décision de perte.'), { code: 'CORRUPTION_STALE', userFacing: true });
        const subject = findCorruptionSubject(draft, id);
        if (!subject) throw new TypeError('Personnage introuvable');
        const pending = subject.extensions?.v5?.pendingCorruptionCharacterLoss;
        if (!pending || pending.status !== 'pending') throw Object.assign(new Error('Aucune perte de personnage à arbitrer.'), { code: 'CORRUPTION_PENDING', userFacing: true });
        updateCorruptionCopies(draft, id, row => {
          const v5 = row.extensions?.v5 || {};
          row.extensions = { ...(row.extensions || {}), v5: { ...v5, pendingCorruptionCharacterLoss: null,
            corruptionCharacterLoss: { id: pending.id, status: confirmed ? 'confirmed' : 'declined', control: confirmed ? 'gm' : null, reason: reason.trim(), decidedBy: 'gm', decidedAt: Date.now() } } };
          return row;
        });
        draft.log = [{ id: uid(), kind: 'management', actorId: id, actorName: subject.name,
          text: `${subject.name} : perte de personnage ${confirmed ? 'confirmée' : 'refusée'} par le MJ`,
          detail: { kind: 'decide-corruption-character-loss-v5', confirmed, reason: reason.trim() } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }).then(result => result?.ok === false ? { status: 'error', ok: false, error: result.error }
        : { status: confirmed ? 'confirmed' : 'declined', ok: true })
        .catch(error => error?.code === 'CORRUPTION_STALE' ? { status: 'stale', ok: false, error: error.message } : Promise.reject(error));
    },
    healCriticalWound(participantId, criticalId) {
      return api.executeCommand('heal-critical-wound', draft => {
        const participant = (draft.combat?.participants || []).find(row => row.id === participantId);
        if (!participant) throw new TypeError('Participant introuvable');
        const records = participant.extensions?.v5?.criticalWounds || [];
        const critical = records.find(row => row.id === criticalId);
        if (!critical) throw new TypeError('Blessure Critique introuvable');
        participant.extensions.v5.criticalWounds = records.filter(row => row.id !== criticalId);
        const be=criticalDeathToughnessBonus(participant);
        if(be!==null){
          const reconciled=updateCriticalDeathCountdown(participant,{round:draft.combat?.round,toughnessBonus:be});
          if(reconciled.participant)Object.assign(participant,reconciled.participant);
        }
        draft.log = [{ id: uid(), kind: 'management', actorId: participantId, actorName: participant.name,
          text: `${participant.name} : Blessure Critique guérie manuellement · ${critical.name || criticalId}`,
          detail: { kind: 'heal-critical-wound', critical: cloneValue(critical) } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      });
    },
    decideCriticalDeath(participantId, decision, options = {}) {
      const captured=cloneValue(options);
      return api.executeCommand('decide-critical-death-v5',draft=>{
        const index=(draft.combat?.participants||[]).findIndex(row=>row.id===participantId);
        if(index<0)throw new TypeError('Participant introuvable');
        const result=decideV5CriticalDeath(draft.combat.participants[index],{decision,round:draft.combat?.round,bodyIntact:captured.bodyIntact===true});
        if(!['dead','declined'].includes(result.status))throw Object.assign(new Error(result.reason||'Confirmation MJ requise.'),{userFacing:true,code:'CRITICAL_DEATH_CONFIRMATION'});
        draft.combat.participants[index]=result.participant;
        if(result.status==='dead')draft.combat.participants=fallFromSaddle(draft.combat.participants,participantId);
        return draft;
      });
    },
    decideImmediateCriticalDeath(participantId, criticalId, decision, { decapitated = false, bodyIntact = false } = {}) {
      return api.executeCommand('decide-immediate-critical-death-v5',draft=>{
        const index=(draft.combat?.participants||[]).findIndex(row=>row.id===participantId);
        if(index<0)throw new TypeError('Participant introuvable');
        const result=decideV5ImmediateCriticalDeath(draft.combat.participants[index],{criticalId,decision,decapitated,bodyIntact:bodyIntact===true,round:draft.combat?.round??null});
        if(!['dead','declined'].includes(result.status))throw Object.assign(new Error(result.reason||'Confirmation MJ requise.'),{userFacing:true,code:'CRITICAL_DEATH_CONFIRMATION'});
        draft.combat.participants[index]=result.participant;
        if(result.status==='dead')draft.combat.participants=fallFromSaddle(draft.combat.participants,participantId);
        return draft;
      });
    },
    decideStateDeath(participantId, pendingId, decision, { bodyIntact = false } = {}) {
      return api.executeCommand('decide-state-death-v5',draft=>{
        const index=(draft.combat?.participants||[]).findIndex(row=>row.id===participantId);
        if(index<0)throw new TypeError('Participant introuvable');
        const result=decideV5StateDeath(draft.combat.participants[index],{pendingId,decision,bodyIntact:bodyIntact===true,round:draft.combat?.round??null});
        if(!['dead','declined'].includes(result.status))throw Object.assign(new Error(result.reason||'Confirmation MJ requise.'),{userFacing:true,code:'STATE_DEATH_CONFIRMATION'});
        draft.combat.participants[index]=result.participant;
        if(result.status==='dead')draft.combat.participants=fallFromSaddle(draft.combat.participants,participantId);
        return draft;
      });
    },
    /** Critique d'excédent dû (V5 p. 171) : d100 de gravité saisi, ou dette écartée par le MJ. Une commande, un seul ↶. */
    decideExcessCritical(participantId, id, { decision = 'apply', roll = null, locationRoll = null } = {}) {
      return api.executeCommand('decide-excess-critical-v5', draft => {
        const index = (draft.combat?.participants || []).findIndex(row => row.id === participantId);
        if (index < 0) throw new TypeError('Participant introuvable');
        const before = draft.combat.participants[index];
        const result = decideExcessCritical(before, { id, decision, roll, locationRoll, round: draft.combat?.round ?? null });
        if (!['applied', 'dismissed'].includes(result.status)) throw Object.assign(new Error(result.reason), { userFacing: true, code: 'EXCESS_CRITICAL' });
        draft.combat.participants[index] = result.status === 'applied' ? momentumAfterChange(before, result.participant) : result.participant;
        const { row, critical } = result;
        draft.log = [{ id: uid(), kind: 'effect', actorId: row.authorId, targetId: participantId,
          text: critical ? `${before.name} · Blessure Critique (${row.cause}, ${critical.location.name}) : ${roll} + ${row.excess * 10 + (Number(row.severityBonus) || 0)} = ${critical.effectRoll}, ${critical.effect.name}. ${critical.effect.eff}`
            : `${before.name} · Blessure Critique écartée par le MJ (${row.cause})`,
          detail: { kind: 'excess-critical', cause: row.cause, excess: row.excess, decision, roll, effectRoll: critical?.effectRoll ?? null } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      });
    },
    setSuddenDeathEnabled(enabled) {
      if (typeof enabled !== 'boolean') throw new TypeError('Réglage Mort subite invalide');
      return api.executeCommand('set-sudden-death-option-v5', draft => {
        draft.extensions ??= {};
        draft.extensions.v5 ??= {};
        draft.extensions.v5.suddenDeathEnabled = enabled;
        return draft;
      });
    },
    previewSuddenDeath(participantId, secondaryNpcConfirmed = false) {
      const snapshot = currentEnvelope();
      const participant = snapshot.combat?.participants?.find(row => row.id === participantId);
      if (!participant) return { status: 'blocked', ready: false, reason: 'Participant introuvable.', baseRevision: localRevision };
      return { ...previewV5SuddenDeath(participant, { tableOptionEnabled: snapshot.extensions?.v5?.suddenDeathEnabled === true, secondaryNpcConfirmed }), baseRevision: localRevision };
    },
    decideSuddenDeath(participantId, outcome, { secondaryNpcConfirmed = false, baseRevision } = {}) {
      return api.executeCommand('decide-sudden-death-v5', draft => {
        if (baseRevision !== undefined && baseRevision !== localRevision) throw Object.assign(new Error('La partie a changé depuis l’aperçu : actualisez avant de choisir.'), { userFacing: true, code: 'SUDDEN_DEATH_STALE' });
        if (draft.extensions?.v5?.suddenDeathEnabled !== true) throw Object.assign(new Error('Option Mort subite désactivée.'), { userFacing: true, code: 'SUDDEN_DEATH_DISABLED' });
        const index = (draft.combat?.participants || []).findIndex(row => row.id === participantId);
        if (index < 0) throw new TypeError('Participant introuvable');
        const plan = previewV5SuddenDeath(draft.combat.participants[index], { tableOptionEnabled: true, secondaryNpcConfirmed });
        const result = decideV5SuddenDeath(draft.combat.participants[index], plan, outcome);
        if (!['dead', 'unconscious'].includes(result.status)) throw Object.assign(new Error(result.reason || 'Choix MJ requis.'), { userFacing: true, code: 'SUDDEN_DEATH_CONFIRMATION' });
        draft.combat.participants[index] = result.participant;
        draft.combat.participants = fallFromSaddle(draft.combat.participants, participantId);
        draft.log = [{ id: uid(), kind: 'management', actorId: participantId, actorName: result.participant.name, text: `${result.participant.name} : mort subite — ${result.status === 'dead' ? 'mort' : 'inconscient'} (choix MJ)`, detail: { kind: 'sudden-death', outcome: result.status } }, ...(draft.log || [])].slice(0, 300);
        return draft;
      });
    },
    // Refonte E2 (CA8) : « Pas un figurant » — le MJ écarte ce participant de la mort subite. Champ facultatif, absent = faux.
    setSuddenDeathDeclined(participantId, declined = true) {
      if (typeof declined !== 'boolean') throw new TypeError('Choix « Pas un figurant » invalide');
      return api.executeCommand('set-sudden-death-declined-v5', draft => {
        const index = (draft.combat?.participants || []).findIndex(row => row.id === participantId);
        if (index < 0) throw new TypeError('Participant introuvable');
        const row = draft.combat.participants[index];
        const v5 = { ...(row.extensions?.v5 || {}) };
        if (declined) v5.suddenDeathDeclined = true; else delete v5.suddenDeathDeclined;
        draft.combat.participants[index] = { ...row, extensions: { ...(row.extensions || {}), v5 } };
        return draft;
      });
    },
    previewAmputationShock(input={}) {
      const snapshot=currentEnvelope(),participant=snapshot.combat?.participants?.find(row=>row.id===input.participantId);
      if(!participant)return{status:'blocked',ready:false,reason:'Participant introuvable.',baseRevision:localRevision};
      const record=(participant.extensions?.v5?.criticalAftermath||[]).find(row=>row.id===input.criticalId);
      if(!record)return{status:'blocked',ready:false,reason:'Blessure Critique introuvable.',baseRevision:localRevision};
      const receipts=[...(record.amputationShock?[record.amputationShock]:[]),...(record.amputationShocks||[])];
      const requirements=amputationShockRequirements(record).filter(row=>!receipts.some(receipt=>receipt.part===row.part&&receipt.difficultyDR===row.difficultyDR)&&(row.trigger!=='all-fingers-lost'||receipts.some(receipt=>receipt.part==='finger')));
      const selected=input.shockPart?requirements.filter(row=>row.part===input.shockPart):requirements;
      const deferredUntil=record.amputationShockDeferrals?.[input.shockPart||selected[0]?.part]?.untilRound;
      if(Number.isSafeInteger(deferredUntil)&&deferredUntil>Number(snapshot.combat?.round||0))return{status:'deferred',ready:false,reason:`Réexamen au Round ${deferredUntil}.`,deferredUntil,requirements:selected,baseRevision:localRevision};
      const difficulties=[...new Set(selected.map(row=>row.difficultyDR).filter(Number.isSafeInteger))];
      if(!selected.length)return{status:'duplicate',ready:false,record:cloneValue(record),baseRevision:localRevision};
      if(difficulties.length!==1)return{status:'blocked',ready:false,reason:'Difficulté source d’amputation absente ou ambiguë.',baseRevision:localRevision};
      if(input.difficultyDR!==undefined&&input.difficultyDR!==difficulties[0])return{status:'blocked',ready:false,reason:'Difficulté différente de la table V5 pour cette amputation.',baseRevision:localRevision};
      return{...previewV5AmputationShock({...input,participant,difficultyDR:difficulties[0]}),baseRevision:localRevision,requirements:selected};
    },
    deferAmputationShock(participantId,criticalId,shockPart) {
      return api.executeCommand('defer-amputation-shock-v5',draft=>{
        const index=(draft.combat?.participants||[]).findIndex(row=>row.id===participantId);
        if(index<0)throw Object.assign(new Error('Participant introuvable.'),{userFacing:true});
        const participant=draft.combat.participants[index],aftermath=participant.extensions?.v5?.criticalAftermath||[],record=aftermath.find(row=>row.id===criticalId);
        if(!record)throw Object.assign(new Error('Blessure Critique introuvable.'),{userFacing:true});
        const eligible=amputationShockRequirements(record).some(row=>row.part===shockPart&&row.trigger==='all-fingers-lost');
        const receipts=[...(record.amputationShock?[record.amputationShock]:[]),...(record.amputationShocks||[])];
        if(!eligible||!receipts.some(receipt=>receipt.part==='finger')||receipts.some(receipt=>receipt.part===shockPart))throw Object.assign(new Error('Ce choc ne peut pas être reporté.'),{userFacing:true});
        const untilRound=Math.max(1,Number(draft.combat?.round||0)+1);
        draft.combat.participants[index]={...participant,extensions:{...(participant.extensions||{}),v5:{...(participant.extensions?.v5||{}),criticalAftermath:aftermath.map(row=>row.id===criticalId?{...row,amputationShockDeferrals:{...(row.amputationShockDeferrals||{}),[shockPart]:{untilRound}}}:row)}}};
        draft.log=[{id:uid(),kind:'management',actorId:participantId,actorName:participant.name,text:`${participant.name} : choc d’amputation de la main reporté au Round ${untilRound}`,detail:{kind:'amputation-shock-deferred',criticalId,shockPart,untilRound}},...(draft.log||[])].slice(0,300);
        return draft;
      });
    },
    applyAmputationShock(preview={}) {
      if(preview.status==='duplicate')return Promise.resolve({status:'duplicate',record:cloneValue(preview.record)});
      if(preview.ready!==true)return Promise.resolve({status:preview.status||'blocked',reason:preview.reason||'Aperçu de choc d’amputation non prêt.'});
      if(!Number.isSafeInteger(preview.baseRevision))return Promise.resolve({status:'stale',reason:'Révision de l’aperçu absente.'});
      let receipt;
      const saved=api.executeCommand('apply-amputation-shock-v5',draft=>{
        if(draft.localRevision!==preview.baseRevision)throw Object.assign(new Error('La partie a changé; recalculez le choc d’amputation.'),{code:'V5_AMPUTATION_STALE',userFacing:true});
        const index=(draft.combat?.participants||[]).findIndex(row=>row.id===preview.participantId);
        if(index<0)throw Object.assign(new Error('Participant introuvable.'),{userFacing:true});
        const result=applyV5AmputationShock(draft.combat.participants[index],preview);
        if(result.status!=='applied'&&result.status!=='duplicate')throw Object.assign(new Error(result.reason||'Choc d’amputation refusé.'),{userFacing:true});
        if(result.status==='applied')draft.combat.participants[index]=result.participant;
        receipt={status:result.status,participantId:preview.participantId,criticalId:preview.criticalId,record:result.record||null};
        const appliedPart=result.record?.amputationShocks?.at(-1)?.part||result.record?.amputationShock?.part||preview.shockPart||'amputation';
        draft.log=[{id:uid(),kind:'management',actorId:preview.participantId,actorName:draft.combat.participants[index].name,text:`${draft.combat.participants[index].name} : choc d’amputation appliqué · ${appliedPart}`,detail:{kind:'amputation-shock',receipt:cloneValue(receipt)}},...(draft.log||[])].slice(0,300);
        return draft;
      });
      const finish=result=>result?.ok===false?{status:'error',reason:result.error}:{...receipt,persistence:result};
      return saved&&typeof saved.then==='function'?saved.then(finish):Promise.resolve(finish(saved));
    },
    recoverCondition(id, condition, options = {}) {
      const captured = cloneValue(options);
      return commitV5Effect('recover-condition-v5', id, (participant, draft) => recoverV5Condition(participant, condition, v5EffectContext(draft, captured)), options);
    },
    healWounds(id, amount, options = {}) {
      // Un homoncule ne guérit que par guérison naturelle ou par la magie (`options.source = { kind: 'natural' | 'spell' }`).
      const check = previewFamiliarHealing(combat.participants.get(id), options.source || {});
      if (!check.ok) return Promise.resolve({ ok: false, status: 'refused', reason: 'familiar-healing', error: new Error(check.receipt.message), message: check.receipt.message, receipt: check.receipt });
      return commitV5Effect('heal-wounds-v5', id, participant => healV5Wounds(participant, amount), options);
    },

    moveParticipant(id, zone, beforeId = null) {
      if (!canMutate()) return false;
      const p = combat.participants.get(id);
      if (!p) return;
      // Un capteur (Œil de l’aigle…) reste hors de l’ordre du combat : décision du MJ, il ne rejoint jamais les combattants.
      if (zone === 'active' && p.extensions?.sensor === true) throw Object.assign(new Error(`${p.name} est un capteur : il reste au banc, hors de l’ordre du combat.`), { code: 'SENSOR_NOT_COMBATANT', userFacing: true });
      if(zone==='active'&&p.zone!=='active'&&stateExtensions?.v5?.combatInitiativeInitialized===true&&!p.extensions?.v5?.combatInitiative?.initialized)
        throw Object.assign(new Error('Un combattant activé doit recevoir son jet d’Initiative dans le dialogue de préparation.'),{code:'COMBAT_INIT_REQUIRED',userFacing:true});
      if (persistence) return api.executeCommand('move-participant', initial => {
        const draft = initial;
        let participants = (draft.combat?.participants || []).map(item => item.id === id ? { ...item, zone } : item);
        // Au banc, le participant quitte sa monture et libère ses cavaliers (comme updateParticipant).
        if (zone === 'bench') participants = withoutEngagements({ participants: dismountLinkedRiders(participants.map(item => item.id === id ? clearMountedRelation(item) : item), id) }, id).participants;
        const remaining = (draft.combat?.order || []).filter(item => item !== id);
        const active = remaining.filter(item => participants.find(p => p.id === item)?.zone === 'active');
        const bench = remaining.filter(item => participants.find(p => p.id === item)?.zone === 'bench');
        const target = zone === 'active' ? active : bench;
        const automatic = (draft.combat?.orderMode || orderMode) !== ORDER_MODES.MANUAL;
        const position = beforeId && target.includes(beforeId) ? target.indexOf(beforeId)
          : (zone === 'active' && beforeId === null && automatic ? initiativeIndex(target, id, participants) : target.length);
        target.splice(position, 0, id);
        // L’acteur courant envoyé au banc rend la main à l’actif suivant (calcul sur l’ordre d’origine, comme au retrait).
        let currentActorId = draft.combat?.currentActorId;
        if (zone === 'bench' && currentActorId === id) currentActorId = removeFromCombat({ participants, order: draft.combat?.order || [], currentActorId, participantId: id }).currentActorId;
        const next={ ...draft, combat: { ...draft.combat, participants, order: [...active, ...bench], orderMode: zone === 'active' && beforeId !== null ? ORDER_MODES.MANUAL : orderMode, currentActorId } };
        if(zone==='active'&&draft.extensions?.v5?.combatInitiativeInitialized)registerNewV5Participants(draft,next);
        return next;
      });
      p.zone = zone;
      if (zone === 'active' && beforeId !== null) orderMode = ORDER_MODES.MANUAL;
      if (zone === 'bench') {
        Object.assign(p, clearMountedRelation(p));
        combat.participants.forEach((item, key) => {
          if (key === id || item.extensions?.v5?.mounted !== true || item.extensions.v5.mountId !== id) return;
          const linkedRider = clearMountedRelation(item);
          combat.participants.set(key, linkedRider);
          markDirty(`combat/participants/${key}`, linkedRider);
        });
        unlinkEngagementsInMap(combat.participants, id, markDirty, p);
      }
      const remainingOrder = combat.order.filter(xId => xId !== id);
      const activeOrder = remainingOrder.filter(xId => combat.participants.get(xId)?.zone === 'active');
      const benchOrder = remainingOrder.filter(xId => combat.participants.get(xId)?.zone === 'bench');
      const targetArr = zone === 'active' ? activeOrder : benchOrder;
      if (beforeId && targetArr.includes(beforeId)) targetArr.splice(targetArr.indexOf(beforeId), 0, id);
      else if (zone === 'active' && beforeId === null && orderMode !== ORDER_MODES.MANUAL) targetArr.splice(initiativeIndex(targetArr, id, Array.from(combat.participants.values())), 0, id);
      else targetArr.push(id);
      // L’acteur courant envoyé au banc rend la main à l’actif suivant (calcul sur l’ordre d’origine, comme au retrait).
      if (zone === 'bench' && combat.currentActorId === id) {
        combat.currentActorId = removeFromCombat({ participants: Array.from(combat.participants.values()), order: combat.order, currentActorId: combat.currentActorId, participantId: id }).currentActorId;
      }
      combat.order = [...activeOrder, ...benchOrder];
      markDirty(`combat/participants/${id}`, p);
      markDirty('combat/meta', { round: combat.round, currentActorId: combat.currentActorId, order: combat.order, orderMode });
      save();
      emitBus('combat');
    },

    // Ordered participants first, then those outside the order (bench after a
    // launch), which never take a turn but must stay visible.
    listParticipants() {
      const ordered = combat.order.map(id => combat.participants.get(id)).filter(Boolean);
      const inOrder = new Set(ordered.map(p => p.id));
      const outside = Array.from(combat.participants.values()).filter(p => !inOrder.has(p.id)).sort(byInitiative);
      return [...ordered, ...outside];
    },

    setRoundTurn(round, currentActorId) {
      if (!canMutate()) return false;
      if (persistence) return api.executeCommand('set-round-turn', draft => {
        let next={ ...draft, combat: { ...draft.combat, round, currentActorId } };
        if(round>(draft.combat?.round||0))next.combat=detonateDueV5Bombs(next.combat,draft.combat?.currentActorId,Number(draft.extensions?.v5?.turnIndex)||0);
        reconcileCriticalDeathForRound(next,round);
        return next;
      });
      beginCommand('set-round-turn');
      const oldRound=combat.round||0,oldActorId=combat.currentActorId;
      combat.round = round;
      combat.currentActorId = currentActorId;
      if(round>oldRound){
        const next=detonateDueV5Bombs({participants:Array.from(combat.participants.values())},oldActorId,Number(stateExtensions?.v5?.turnIndex)||0);
        for(const participant of next.participants)combat.participants.set(participant.id,participant);
      }
      const participants=Array.from(combat.participants.values());
      reconcileCriticalDeathForRound({combat:{participants}},round);
      for(const participant of participants)combat.participants.set(participant.id,participant);
      const clock = stateExtensions?.v5?.gameClock;
      if (clock) {
        const reconciled = reconcileGameClockPosition(clock, readCombatPosition(currentEnvelope()));
        if (reconciled.changed) stateExtensions = {
          ...stateExtensions,
          v5: { ...(stateExtensions.v5 || {}), gameClock: reconciled.clock }
        };
      }
      markDirty('combat/meta', { round: combat.round, currentActorId: combat.currentActorId, order: combat.order });
      save();
      emitBus('combat');
    },
    rebuildOrder() {
      if (persistence) return api.executeCommand('rebuild-order', draft => {
        const participants = draft.combat?.participants || [];
        if(draft.extensions?.v5?.combatInitiativeInitialized){
          const order=effectiveOrder(participants,{mode:ORDER_MODES.AUTOMATIC,order:draft.combat?.order||[],autoOrder:draft.extensions?.v5?.combatInitiativeResolution?.order,round:draft.combat?.round});
          return {...draft,combat:{...draft.combat,order,orderMode:ORDER_MODES.AUTOMATIC}};
        }
        const order = participants.slice().sort((a, b) => Number(b.initiative) - Number(a.initiative) || String(a.name).localeCompare(String(b.name))).map(participant => participant.id);
        return { ...draft, combat: { ...draft.combat, order } };
      });
      if(stateExtensions?.v5?.combatInitiativeInitialized){
        orderMode=ORDER_MODES.AUTOMATIC;
        combat.order=effectiveOrder(Array.from(combat.participants.values()),{mode:ORDER_MODES.AUTOMATIC,order:combat.order,autoOrder:stateExtensions.v5.combatInitiativeResolution?.order,round:combat.round});
        markDirty('combat/meta',{round:combat.round,currentActorId:combat.currentActorId,order:combat.order,orderMode});
        save();
        emitBus('combat');
        return;
      }
      setOrderByInitiative();
      markDirty('combat/meta', { round: combat.round, currentActorId: combat.currentActorId, order: combat.order });
    },

    getEffectiveOrder() { return effectiveCombatOrder(); },
    getOrderMode() { return orderMode; },
    isCombatInitiativeInitialized() { return stateExtensions?.v5?.combatInitiativeInitialized===true; },
    /** Filet au démarrage (11/12/2026) : l'initiative est tirée ET chaque combattant actif a la sienne ; sinon « Commencer » rouvre le plateau. */
    isCombatInitiativeComplete() {
      const active=Array.from(combat.participants.values()).filter(row=>row.zone==='active');
      return stateExtensions?.v5?.combatInitiativeInitialized===true&&active.length>0&&active.every(row=>row.extensions?.v5?.combatInitiative?.initialized===true);
    },
    previewEncounterLaunch(idOrEncounter) {
      const encounter=typeof idOrEncounter==='string'?encounters.find(item=>item.id===idOrEncounter):idOrEncounter;
      if(!encounter)throw new Error('Rencontre introuvable');
      let sequence=0;
      const scene=launchEncounter(encounter,{profiles:Array.from(reserve.values()),persistentCharacters,activeScene,now:null,idFactory:()=>`f2a:launch:${encounter.id}:${localRevision}:${sequence++}`});
      return {scene,baseRevision:localRevision,encounterId:encounter.id,kind:'launch'};
    },
    previewEncounterEdit(input) {
      if (!activeScene || Number(combat.round) <= 0) return null;
      const model = normalizeEncounter(input);
      const draft = currentEnvelope();
      if (draft.activeScene?.encounterId !== model.id || Number(draft.combat?.round) <= 0) return null;
      const additions = encounterAdditions(draft, model);
      if (!additions.some(item => item.zone === 'active')) return null;
      const built = addProfilesToDraft(draft, additions);
      const oldIds = new Set((draft.combat?.participants || []).map(row => row.id));
      const added = built.combat.participants.filter(row => !oldIds.has(row.id));
      if (added.length !== additions.length) throw new Error('Un profil ajouté à la rencontre est introuvable.');
      const tieOrders = {}, opposedRolls = {}, tieChoices = {};
      for (const group of stateExtensions?.v5?.combatInitiativeResolution?.tieGroups || []) {
        const key = (group.participantIds || []).join('|');
        if (group.bracketOrder?.length) tieOrders[key] = [...group.bracketOrder];
        if (group.chosenOrder?.length) tieChoices[key] = [...group.chosenOrder];
        for (const match of group.matches || []) {
          const matchId = `${key}:${match.initiatorId}:${match.opponentId}`;
          opposedRolls[matchId] = { initiatorRoll: match.initiatorRoll, opponentRoll: match.opponentRoll, ...(match.initiatorOptionId ? { initiatorChoice: match.initiatorOptionId } : {}), ...(match.opponentOptionId ? { opponentChoice: match.opponentOptionId } : {}), ...(match.initiatorConditionPenaltyMode ? { initiatorConditionPenaltyMode: match.initiatorConditionPenaltyMode } : {}), ...(match.opponentConditionPenaltyMode ? { opponentConditionPenaltyMode: match.opponentConditionPenaltyMode } : {}) };
        }
      }
      return { kind: 'edit-active-encounter', encounter: model, baseRevision: localRevision, participants: built.combat.participants, addedIds: added.map(row => row.id), participantDiceLines: built.diceLines.filter(line => added.some(row => row.id === line.participantId)), tieOrders, opposedRolls, tieChoices };
    },
    previewCombatRestart() {
      const scene=activeScene?.status==='active'?activeScene:null;
      if(scene){
        const encounter=encounters.find(item=>item.id===scene.encounterId);
        if(!encounter)throw new Error('Rencontre d’origine introuvable');
        if(!(encounter.entries||[]).length)throw new Error('La rencontre n’a plus aucun combattant');
        let sequence=0;
        const launched=launchEncounter(encounter,{profiles:Array.from(reserve.values()),persistentCharacters,activeScene:null,now:null,idFactory:()=>`f2a:restart:${encounter.id}:${localRevision}:${sequence++}`});
        return {kind:'restart-scene',baseRevision:localRevision,encounterId:encounter.id,sceneId:scene.id,startedAt:scene.startedAt,scene:{...launched,id:scene.id,startedAt:scene.startedAt}};
      }
      const participants=Array.from(combat.participants.values()).map(item=>withMomentum({...item,hp:item.maxHp??item.hp,states:[],extensions:{...(item.extensions||{}),v5:{...(item.extensions?.v5||{}),combatInitiative:undefined}}},false));
      return {kind:'restart-free',baseRevision:localRevision,participants,participantIds:participants.filter(row=>row.zone==='active').map(row=>row.id)};
    },
    previewCombatInitialization(input = {}) {
      const captured=cloneValue(input||{}),expected=captured.baseRevision??captured.scenePreview?.baseRevision??captured.staging?.baseRevision??localRevision;
      const scenePreview=captured.scenePreview?cloneValue(captured.scenePreview):null,staging=captured.staging?cloneValue(captured.staging):null;
      const participants=Array.isArray(captured.participants)?captured.participants:scenePreview?.scene?.participants||staging?.scene?.participants||staging?.participants||currentEnvelope().combat?.participants||[];
      const plan=prepareCombatInitiative(participants,{...staging,...captured,tieOrders:captured.tieOrders??staging?.tieOrders,opposedRolls:captured.opposedRolls??staging?.opposedRolls,tieChoices:captured.tieChoices??staging?.tieChoices});
      if(captured.startCombat===true&&!participants.some(row=>row?.zone==='active')){
        plan.needsInput.push({field:'activeCombatants',label:'Au moins un combattant actif est requis pour initialiser le combat.'});
        plan.ready=false;
        plan.status='requires-input';
      }
      const mountedAmbush = [];
      // G6 : un cavalier dont la Vigilance a réussi n'est pas Surpris, donc pas de Chevaucher.
      const vigilant = new Set((plan.vigilance || []).filter(row => row.success).map(row => row.participantId));
      if (captured.surprisedCamp) for (const rider of participants.filter(row => row.zone === 'active' && row.camp === captured.surprisedCamp && !vigilant.has(row.id) && row.extensions?.v5?.mounted === true && row.extensions?.v5?.mountId)) {
        const fall = planMountedFall({ event: 'rider-surprised' });
        if (!fall.requiredTest) continue;
        const skill = (rider.skills || []).find(row => row?.id === V5_RIDE_SKILL_ID && row.status !== 'unresolved');
        const answer = captured.mountedRideTests?.[rider.id] || {};
        const score = Number.isSafeInteger(skill?.total) ? skill.total : Number.isSafeInteger(Number(answer.score)) ? Number(answer.score) : null;
        const roll = Number(answer.roll);
        const entry = { participantId: rider.id, event: 'rider-surprised', ...fall };
        if (score === null) plan.needsInput.push({ field: `mountedRideScore:${rider.id}`, kind: 'integer', min: 0, max: 100, label: `${rider.name || rider.id} : score de Chevaucher` });
        if (!Number.isInteger(roll) || roll < 1 || roll > 100) plan.needsInput.push({ field: `mountedRideRoll:${rider.id}`, kind: 'd100', min: 1, max: 100, label: `${rider.name || rider.id} : d100 de Chevaucher (Surpris, +4 DR)` });
        // Q6 · T4 : Surpris à cheval par le calcul commun (resolution.js) ; réponses d'États dans mountedRideTests.<id>.conditionContext.
        const ride = score !== null && Number.isInteger(roll) && roll >= 1 && roll <= 100 ? previewMountedSecondaryTest(rider, { score, roll, stat: 'Ag', skill: 'Chevaucher',
          slModifiers: [{ id: 'mounted:fall', label: 'Surpris à cheval', amount: 4 }], participants, context: answer.conditionContext,
          answerAt: `mountedRideTests.${rider.id}.conditionContext` }) : null;
        if (ride && !ride.ready) {
          plan.needsInput.push(...ride.needsInput.map(row => ({ ...row, field: row.field ? `rideCondition:${rider.id}:${row.field}` : `rideBlocked:${rider.id}`,
            kind: row.field ? 'boolean' : 'manual', label: `${rider.name || rider.id} : Chevaucher : ${row.label}` })));
          plan.ready = false;
          plan.status = 'requires-input';
        } else if (ride) {
          entry.test = { ...ride.test, detail: ride.detail };
          entry.dismount = !entry.test.success;
        } else {
          plan.ready = false;
          plan.status = 'requires-input';
        }
        mountedAmbush.push(entry);
      }
      return {...plan,baseRevision:expected,participantIds:participants.filter(row=>row.zone==='active').map(row=>row.id),
        ...(captured.startCombat===true?{startCombat:true}:{}),
        ...(scenePreview?{scenePreview}:{}),
        ...(staging?{staging}:{}),
        mountedFall: mountedAmbush,
        request:{diceById:captured.diceById||{},combatReflexesById:captured.combatReflexesById||{},characteristicById:captured.characteristicById||{},tieOrders:captured.tieOrders??staging?.tieOrders??{},opposedRolls:captured.opposedRolls??staging?.opposedRolls??{},tieChoices:captured.tieChoices??staging?.tieChoices??{},surprisedCamp:captured.surprisedCamp??null,mountedRideTests:captured.mountedRideTests||{},vigilanceRolls:captured.vigilanceRolls||{}}};
    },
    previewCombatParticipantActivation(id) {
      const participant=(currentEnvelope().combat?.participants||[]).find(row=>row.id===id);
      if(!participant)throw new Error('Combattant introuvable');
      if(stateExtensions?.v5?.combatInitiativeInitialized!==true||participant.extensions?.v5?.combatInitiative?.initialized)return null;
      const participants=(currentEnvelope().combat?.participants||[]).map(row=>row.id===id?{...row,zone:'active'}:cloneValue(row));
      const tieOrders={},opposedRolls={},tieChoices={};
      for(const group of stateExtensions?.v5?.combatInitiativeResolution?.tieGroups||[]){
        const key=(group.participantIds||[]).join('|');
        if(group.bracketOrder?.length)tieOrders[key]=[...group.bracketOrder];
        if(group.chosenOrder?.length)tieChoices[key]=[...group.chosenOrder];
        for(const match of group.matches||[]){
          const matchId=`${key}:${match.initiatorId}:${match.opponentId}`;
          opposedRolls[matchId]={initiatorRoll:match.initiatorRoll,opponentRoll:match.opponentRoll,
            ...(match.initiatorOptionId?{initiatorChoice:match.initiatorOptionId}:{}),...(match.opponentOptionId?{opponentChoice:match.opponentOptionId}:{}),
            ...(match.initiatorConditionPenaltyMode?{initiatorConditionPenaltyMode:match.initiatorConditionPenaltyMode}:{}),...(match.opponentConditionPenaltyMode?{opponentConditionPenaltyMode:match.opponentConditionPenaltyMode}:{})};
        }
      }
      return {kind:'activate-pre-round',participantId:id,baseRevision:localRevision,participants,tieOrders,opposedRolls,tieChoices};
    },
    previewCombatParticipantAddition(participantOrProfileId, { withoutMount = false } = {}) {
      if(stateExtensions?.v5?.combatInitiativeInitialized!==true)return null;
      const current=currentEnvelope(),profiles=new Map((current.reserve||[]).map(row=>[row.id,row]));
      let participant,profile=null;
      if(typeof participantOrProfileId==='string'){
        profile=profiles.get(participantOrProfileId);
        if(!profile)throw new Error('Profil introuvable');
        const names=new Set((current.combat?.participants||[]).map(row=>row.name));
        participant=participantFromProfile(profile,{name:uniqueName(profile.name,names),zone:'active'});
        if(withoutMount===true&&declaredMountOf(participant))participant=withV5(participant,v5=>({...v5,mountAbsent:true}));
      }else{
        participant=cloneValue(participantOrProfileId||{});
        if(!participant.id)throw new TypeError('Le participant doit avoir un identifiant.');
        participant.zone='active';
      }
      if((current.combat?.participants||[]).some(row=>row.id===participant.id))throw new Error('Ce participant est déjà dans le combat.');
      const participants=[...(current.combat?.participants||[]).map(cloneValue),participant],tieOrders={},opposedRolls={},tieChoices={};
      for(const group of stateExtensions?.v5?.combatInitiativeResolution?.tieGroups||[]){
        const key=(group.participantIds||[]).join('|');
        if(group.bracketOrder?.length)tieOrders[key]=[...group.bracketOrder];
        if(group.chosenOrder?.length)tieChoices[key]=[...group.chosenOrder];
        for(const match of group.matches||[]){
          const matchId=`${key}:${match.initiatorId}:${match.opponentId}`;
          opposedRolls[matchId]={initiatorRoll:match.initiatorRoll,opponentRoll:match.opponentRoll,...(match.initiatorOptionId?{initiatorChoice:match.initiatorOptionId}:{}),...(match.opponentOptionId?{opponentChoice:match.opponentOptionId}:{}),...(match.initiatorConditionPenaltyMode?{initiatorConditionPenaltyMode:match.initiatorConditionPenaltyMode}:{}),...(match.opponentConditionPenaltyMode?{opponentConditionPenaltyMode:match.opponentConditionPenaltyMode}:{})};
        }
      }
      return {kind:'add-active-participant-pre-round',participant,profileId:profile?.id||participant.profileId||null,
        participantDiceLines:profile?diceLinesFromProfile(profile,participant.id):[],baseRevision:localRevision,participants,tieOrders,opposedRolls,tieChoices};
    },
    applyCombatInitialization(preview = {}) {
      const captured=cloneValue(preview||{}),expected=captured.baseRevision;
      if(!Number.isSafeInteger(expected)||expected!==localRevision)return {ok:false,status:'stale',requiresPreview:true};
      const verifiedMounted = api.previewCombatInitialization({ ...captured, ...(captured.request || {}), baseRevision: expected });
      if (!verifiedMounted.ready) return { ok: false, status: 'requires-input', needsInput: cloneValue(verifiedMounted.needsInput || []) };
      if(captured.ready!==true)return {ok:false,status:'requires-input',needsInput:cloneValue(captured.needsInput||[])};
      const current=currentEnvelope(),scenePreview=captured.scenePreview||null,staging=captured.staging||null,currentParticipants=scenePreview?.scene?.participants||staging?.scene?.participants||staging?.participants||current.combat?.participants||[],activeIds=currentParticipants.filter(row=>row.zone==='active').map(row=>row.id);
      if(captured.startCombat===true&&!activeIds.length)return {ok:false,status:'requires-input',needsInput:[{field:'activeCombatants',label:'Au moins un combattant actif est requis pour démarrer le combat.'}]};
      if(!scenePreview&&JSON.stringify(activeIds)!==JSON.stringify(captured.participantIds||[]))return {ok:false,status:'stale',requiresPreview:true};
      let plan=prepareCombatInitiative(currentParticipants,captured.request||{});
      if(!plan.ready)return {ok:false,status:'requires-input',needsInput:plan.needsInput};
      const command=api.executeCommand('initialize-combat-initiative',draft=>{
        if(draft.localRevision!==expected)throw Object.assign(new Error('Le combat a changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
        let sourceScene=scenePreview?.scene||staging?.scene||null;
        let sourceParticipants=sourceScene?.participants||staging?.participants||draft.combat?.participants||[];
        if(staging?.kind==='add-active-participant-pre-round'){
          if((draft.combat?.participants||[]).some(row=>row.id===staging.participant?.id)
            ||staging.profileId&&!(draft.reserve||[]).some(row=>row.id===staging.profileId))throw Object.assign(new Error('Le participant à ajouter a changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
        }
        if(staging?.kind==='launch'||staging?.kind==='restart-scene'){
          if(draft.localRevision!==expected)throw Object.assign(new Error('Le combat a changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
          const encounter=(draft.encounters||[]).find(item=>item.id===staging.encounterId);
          if(!encounter)throw Object.assign(new Error('La rencontre a changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
          const liveScene=draft.activeScene?.status==='active'?draft.activeScene:null;
          if(staging.kind==='launch'&&liveScene)throw Object.assign(new Error('Une scène est déjà active.'),{code:'COMBAT_INIT_STALE'});
          if(staging.kind==='restart-scene'&&(!liveScene||liveScene.id!==staging.sceneId||liveScene.encounterId!==staging.encounterId))throw Object.assign(new Error('La scène a changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
          let index=0;
          const prefix=staging.kind==='launch'?'launch':'restart';
          const rebuilt=launchEncounter(encounter,{profiles:draft.reserve||[],persistentCharacters:draft.persistentCharacters||[],activeScene:null,now:null,idFactory:()=>`f2a:${prefix}:${encounter.id}:${expected}:${index++}`});
          if(JSON.stringify(rebuilt.participants.map(row=>row.id))!==JSON.stringify((staging.scene?.participants||[]).map(row=>row.id))
            ||rebuilt.id!==staging.scene?.id&&staging.kind==='launch')throw Object.assign(new Error('La composition a changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
          if(staging.kind==='restart-scene'){
            // G11 (contrat §7, décision du MJ du 24/11/2026) : les participants recréés reprennent le `ref` de carte des participants de la scène vivante.
            rebuilt.participants=carryMapRefs(liveScene?.participants||[],rebuilt.participants||[]);
            sourceParticipants=carryMapRefs(liveScene?.participants||[],sourceParticipants);
          }
          sourceScene=staging.kind==='restart-scene'?{...rebuilt,id:staging.sceneId,startedAt:staging.startedAt}:{...rebuilt,status:'active'};
        }
        if(staging?.kind==='restart-free')sourceParticipants=(draft.combat?.participants||[]).map(restartedParticipant).map(item=>{
          const reset=withMomentum({...item,hp:item.maxHp??item.hp,states:[],extensions:{...(item.extensions||{}),v5:{...(item.extensions?.v5||{}),combatInitiative:undefined}}},false);
          const extensions={...(reset.extensions||{})},v5={...(extensions.v5||{})};
          delete v5.grapples;
          extensions.v5=v5;
          return {...reset,extensions};
        });
        const ids=sourceParticipants.filter(row=>row.zone==='active').map(row=>row.id);
        if(captured.startCombat===true&&!ids.length)throw Object.assign(new Error('Au moins un combattant actif est requis pour démarrer le combat.'),{code:'COMBAT_INIT_INPUT',needsInput:[{field:'activeCombatants',label:'Au moins un combattant actif est requis pour démarrer le combat.'}]});
        if(!scenePreview&&JSON.stringify(ids)!==JSON.stringify(captured.participantIds||[]))throw Object.assign(new Error('Les combattants actifs ont changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
        if(scenePreview&&!(draft.encounters||[]).some(item=>item.id===scenePreview.scene.encounterId))throw Object.assign(new Error('La rencontre a changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
        plan=prepareCombatInitiative(sourceParticipants,captured.request||{});
        if(!plan.ready)throw Object.assign(new Error('La préparation du combat est incomplète.'),{code:'COMBAT_INIT_INPUT',needsInput:plan.needsInput});
        const quotaState = sourceScene ? { ...draft, activeScene: { ...sourceScene, participants: sourceParticipants } } : draft;
        for (const fall of verifiedMounted.mountedFall || []) if (fall.test) {
          const rider = sourceParticipants.find(row => row.id === fall.participantId);
          consumeObstinate(quotaState, rider, captured.request?.mountedRideTests?.[fall.participantId]?.conditionContext);
        }
        draft.extensions = quotaState.extensions;
        const planned=new Map(plan.participants.map(row=>[row.id,row]));
        let nextParticipants=sourceParticipants.map(row=>{
          const next=cloneValue(planned.get(row.id)||row),meta=next.extensions?.v5?.combatInitiative;
          if(meta?.initialized&&meta.talentId==='talent-combat-reflexes')delete next.extensions.v5.combatReflexesPreparation;
          return next;
        }),log=[...(draft.log||[])];
        const resolution={version:1,participants:plan.participants.filter(row=>row.zone==='active').map(row=>({participantId:row.id,characteristic:row.extensions?.v5?.combatInitiative?.characteristic,characteristicSource:row.extensions?.v5?.combatInitiative?.characteristicSource,die:row.extensions?.v5?.combatInitiative?.die,bonus:row.extensions?.v5?.combatInitiative?.bonus,score:row.extensions?.v5?.combatInitiative?.score,...(row.extensions?.v5?.combatInitiative?.talentId==='talent-combat-reflexes'?{talentId:'talent-combat-reflexes',dice:[...row.extensions.v5.combatInitiative.dice],choice:row.extensions.v5.combatInitiative.choice,...(row.extensions.v5.combatInitiative.preparationProvenance?{preparationProvenance:cloneValue(row.extensions.v5.combatInitiative.preparationProvenance)}:{})}:{})})),order:[...plan.order],tieGroups:plan.tieGroups.map(group=>{
          const matches=plan.oppositions.filter(match=>match.groupKey===group.key);
          return {participantIds:[...group.participantIds],directChoice:group.participantIds.length>=3,bracketOrder:[...(captured.request?.tieOrders?.[group.key]||[])],matches:matches.map(match=>({id:match.id,initiatorId:match.initiatorId,opponentId:match.opponentId,initiatorRoll:match.initiator.roll,initiatorDR:match.initiator.sl,initiatorOptionId:match.initiator.optionId,initiatorConditionPenaltyMode:match.initiatorConditionPenaltyMode,opponentRoll:match.opponent.roll,opponentDR:match.opponent.sl,opponentOptionId:match.opponent.optionId,opponentConditionPenaltyMode:match.opponentConditionPenaltyMode,winnerId:match.winnerId,netDR:match.netSl,tie:match.tie})),winnerId:matches.at(-1)?.winnerId||null,chosenOrder:[...(captured.request?.tieChoices?.[group.key]||[])]};
        })};
        if(plan.surprisedCamp){
          // G6 (p. 116, 161) : identifiant de la Surprise généré ; une Vigilance réussie évite Surpris, les autres le reçoivent.
          const surpriseEventId=uid(),avoided=new Set((plan.vigilance||[]).filter(row=>row.success).map(row=>row.participantId));
          for(const row of plan.vigilance||[]){
            const name=nextParticipants.find(item=>item.id===row.participantId)?.name||row.participantId;
            log=[{id:uid(),ts:Date.now(),kind:'effect',targetId:row.participantId,text:`${name} : Vigilance, Test de Perception (${row.score}, d100 ${row.roll}, ${row.sl>=0?'+':''}${row.sl} DR)${row.success?' — Surprise évitée':' — Surpris'}`,
              detail:{kind:'vigilance',surpriseEventId,vigilance:cloneValue(row)}},...log].slice(0,300);
          }
          nextParticipants=nextParticipants.map(row=>{
            if(row.zone!=='active'||row.camp!==plan.surprisedCamp||avoided.has(row.id))return row;
            const acquired=acquireV5Conditions(row,[{name:'Surpris',source:{kind:'combat-ambush',eventId:surpriseEventId}}],{round:sourceScene||staging?0:Number(draft.combat?.round)||0});
            if(acquired.reminders.length)log=[...acquired.reminders.map(text=>({kind:'reminder',actorId:row.id,text})),...log];
            return acquired.participant;
          });
          const dismounted = new Set((captured.mountedFall || []).filter(row => row.event === 'rider-surprised' && row.dismount === true).map(row => row.participantId));
          nextParticipants = nextParticipants.map(row => dismounted.has(row.id) ? clearMountedRelation(row) : row);
          for (const fall of captured.mountedFall || []) if (fall.event === 'rider-surprised') {
            log = [{ id: uid(), ts: Date.now(), kind: 'effect', targetId: fall.participantId,
              text: `${nextParticipants.find(row => row.id === fall.participantId)?.name || fall.participantId} : Test de Chevaucher contre la surprise${fall.test ? ` (${fall.test.roll}, ${fall.test.sl} DR)` : ''}${fall.dismount ? ' — désarçonné' : ' — reste en selle'}`,
              detail: { kind: 'mounted-fall', mountedFall: [cloneValue(fall)] } }, ...log].slice(0, 300);
          }
        }
        const order=plan.order;
        const startsNewScope=staging?.kind==='launch'||staging?.kind==='restart-scene'||staging?.kind==='restart-free'||captured.startCombat===true;
        const combatScopeId=startsNewScope?uid():draft.extensions?.v5?.combatScopeId;
        const extensions={...(draft.extensions||{}),v5:{...(draft.extensions?.v5||{}),...(combatScopeId?{combatScopeId}:{}),combatInitiativeInitialized:true,combatInitiativeResolution:resolution,orderRound:Number(draft.combat?.round)>0?draft.combat.round:null}};
        if (staging?.kind === 'edit-active-encounter') {
          if (draft.activeScene?.encounterId !== staging.encounter.id || Number(draft.combat?.round) <= 0) throw Object.assign(new Error('La rencontre a changé depuis la préparation.'), { code: 'COMBAT_INIT_STALE' });
          const addedIds = new Set(staging.addedIds);
          const existing = new Map((draft.combat?.participants || []).map(row => [row.id, row]));
          const merged = nextParticipants.map(row => addedIds.has(row.id) ? row : existing.get(row.id)).filter(Boolean);
          const inserted = insertParticipantsByInitiative(draft.combat, merged);
          const updatedResolution = { ...resolution, order: inserted };
          return { ...draft, encounters: [...(draft.encounters || []).filter(item => item.id !== staging.encounter.id), staging.encounter],
            combat: { ...draft.combat, participants: merged, order: inserted },
            extensions: { ...extensions, v5: { ...extensions.v5, combatInitiativeResolution: updatedResolution } },
            diceLines: [...(draft.diceLines || []), ...(staging.participantDiceLines || [])] };
        }
        if(sourceScene){
          const scene=freshScene({...cloneValue(sourceScene),status:'active',round:0,currentActorId:null,participants:nextParticipants,order,extensions:{...(sourceScene.extensions||{}),v5:{...(sourceScene.extensions?.v5||{}),...(combatScopeId?{combatScopeId}:{}),combatInitiativeResolution:resolution}}});
          let nextExtensions=extensions,diceLines=draft.diceLines||[],reminderChoices=draft.reminderChoices||[];
          if(staging?.kind==='restart-scene'){
            const v5=extensions.v5||{},ledger=v5.actionLedger,oldIds=new Set((draft.activeScene?.participants||[]).map(row=>row.id));
            nextExtensions={...extensions,v5:{...freshCombatScopedV5(v5,combatScopeId),combatInitiativeInitialized:true,combatInitiativeResolution:resolution,orderRound:null,...(ledger?{actionLedger:{...ledger,quotaUsage:(ledger.quotaUsage||[]).filter(row=>!String(row.scopeKey||'').includes(':0:pre-combat'))}}:{})}};
            diceLines=diceLines.filter(line=>!oldIds.has(line.participantId)).map(line=>oldIds.has(line.targetId)?{...line,targetId:null}:line);
            reminderChoices=reminderChoices.filter(choice=>!String(choice.id||'').startsWith(`${draft.activeScene?.id}:`));
          }
          return {...draft,extensions:nextExtensions,activeScene:scene,combat:{...draft.combat,round:0,currentActorId:null,participants:nextParticipants,order,orderMode:ORDER_MODES.AUTOMATIC},
            encounters:(draft.encounters||[]).map(item=>item.id===scene.encounterId?{...item,status:'active'}:item),diceLines,reminderChoices,
            log:(staging?.kind==='restart-scene'?[{id:uid(),ts:Date.now(),kind:'management',text:`Combat « ${scene.title} » recommencé : retour au lancement.`},...log]:log).slice(0,300)};
        }
        if(staging?.kind==='restart-free'){
          if(JSON.stringify(ids)!==JSON.stringify(staging.participantIds||[]))throw Object.assign(new Error('Les combattants ont changé depuis la préparation.'),{code:'COMBAT_INIT_STALE'});
          const v5=draft.extensions?.v5||{},ledger=v5.actionLedger;
          return {...draft,extensions:{...(draft.extensions||{}),v5:{...freshCombatScopedV5(v5,combatScopeId),combatInitiativeInitialized:true,combatInitiativeResolution:resolution,orderRound:null,...(ledger?{actionLedger:{...ledger,quotaUsage:(ledger.quotaUsage||[]).filter(row=>!String(row.scopeKey||'').includes(':0:pre-combat'))}}:{})}},combat:{...draft.combat,round:0,currentActorId:null,participants:nextParticipants,order,orderMode:ORDER_MODES.AUTOMATIC},log:[{id:uid(),ts:Date.now(),kind:'management',text:'Combat recommencé : PV remis au maximum.'},...log].slice(0,300)};
        }
        // En cours de Round (C27) : le renfort est inséré à son rang dans la piste figée ; un rang déjà dépassé attend le Round suivant.
        const inRound=Number(draft.combat?.round)>0;
        if(staging?.kind==='activate-pre-round'){
          const placed=inRound?insertParticipantsByInitiative(draft.combat,nextParticipants):order;
          const placedResolution=inRound?{...resolution,order:placed}:resolution;
          const scene=draft.activeScene?{...draft.activeScene,participants:nextParticipants,order:placed,extensions:{...(draft.activeScene.extensions||{}),v5:{...(draft.activeScene.extensions?.v5||{}),combatInitiativeResolution:placedResolution}}}:draft.activeScene;
          return {...draft,extensions:inRound?{...extensions,v5:{...extensions.v5,combatInitiativeResolution:placedResolution}}:extensions,activeScene:scene,combat:{...draft.combat,participants:nextParticipants,order:placed,orderMode:inRound?draft.combat.orderMode:ORDER_MODES.AUTOMATIC}};
        }
        if(staging?.kind==='add-active-participant-pre-round'){
          const logEntry={id:uid(),ts:Date.now(),kind:'management',text:inRound?`${staging.participant.name} ajouté directement actif en renfort au Round ${draft.combat.round}, avec Initiative.`:`${staging.participant.name} ajouté directement actif avec Initiative avant le Round 1.`};
          const placed=inRound?insertParticipantsByInitiative(draft.combat,nextParticipants):order;
          const placedResolution=inRound?{...resolution,order:placed}:resolution;
          const scene=draft.activeScene?{...draft.activeScene,participants:nextParticipants,order:placed,extensions:{...(draft.activeScene.extensions||{}),v5:{...(draft.activeScene.extensions?.v5||{}),combatInitiativeResolution:placedResolution}}}:draft.activeScene;
          return {...draft,extensions:inRound?{...extensions,v5:{...extensions.v5,combatInitiativeResolution:placedResolution}}:extensions,activeScene:scene,combat:{...draft.combat,participants:nextParticipants,order:placed,orderMode:inRound?draft.combat.orderMode:ORDER_MODES.AUTOMATIC},
            diceLines:[...(draft.diceLines||[]),...(staging.participantDiceLines||[])],log:[logEntry,...(draft.log||[])].slice(0,300)};
        }
        const firstActorId=order[0]||null,round=captured.startCombat===true?1:Number(draft.combat?.round)||0;
        const startedLog=captured.startCombat===true&&firstActorId?[{id:uid(),kind:'management',actorId:firstActorId,actorName:nextParticipants.find(row=>row.id===firstActorId)?.name,text:`Combat démarré. Round 1. Tour: ${nextParticipants.find(row=>row.id===firstActorId)?.name}`},...log]:log;
        // Un tour avancé (E4c) d'un combat précédent ne survit pas au démarrage.
        const nextV5=captured.startCombat===true?(({advancedTurn,...rest})=>({...rest,turnIndex:1,combatId:uid()}))(extensions.v5||{}) : extensions.v5;
        return {...draft,extensions:{...extensions,v5:nextV5},combat:{...draft.combat,round,currentActorId:captured.startCombat===true?firstActorId:draft.combat?.currentActorId||null,participants:nextParticipants,order,orderMode:ORDER_MODES.AUTOMATIC},log:startedLog.slice(0,300)};
      });
      const finish=result=>result?.ok===false?{...result,status:'persistence-error'}:{...result,status:'applied',order:[...plan.order]};
      const fail=error=>error?.code==='COMBAT_INIT_STALE'?{ok:false,status:'stale',requiresPreview:true}:error?.code==='COMBAT_INIT_INPUT'?{ok:false,status:'requires-input',needsInput:error.needsInput||[]}:Promise.reject(error);
      return command&&typeof command.then==='function'?command.then(finish).catch(fail):finish(command);
    },
    setOrderMode(mode = ORDER_MODES.AUTOMATIC) {
      if (!canMutate()) return false;
      if (persistence) return api.executeCommand('set-order-mode', draft => {
        const result = computeOrderMode(draft.combat?.participants || [], {
          mode, order: draft.combat?.order || [], autoOrder:draft.extensions?.v5?.combatInitiativeResolution?.order, currentActorId: draft.combat?.currentActorId || null
        });
        return { ...draft, combat: { ...draft.combat, order: result.order, currentActorId: result.currentActorId, orderMode: result.mode } };
      });
      beginCommand('set-order-mode');
      const result = computeOrderMode(Array.from(combat.participants.values()), {
        mode, order: combat.order, autoOrder:stateExtensions?.v5?.combatInitiativeResolution?.order, currentActorId: combat.currentActorId
      });
      orderMode = result.mode;
      combat.order = result.order;
      combat.currentActorId = result.currentActorId;
      markDirty('combat/meta', { round: combat.round, currentActorId: combat.currentActorId, order: combat.order, orderMode });
      save();
      emitBus('combat');
      return true;
    },
    moveInOrder(id, beforeId = null) {
      if (!canMutate() || !combat.participants.has(id)) return false;
      if (persistence) return api.executeCommand('move-in-order', draft => ({
        ...draft,
        combat: { ...draft.combat, order: moveInOrder(draft.combat?.order || [], id, beforeId), orderMode: ORDER_MODES.MANUAL }
      }));
      beginCommand('move-in-order');
      orderMode = ORDER_MODES.MANUAL;
      combat.order = moveInOrder(combat.order, id, beforeId);
      markDirty('combat/meta', { round: combat.round, currentActorId: combat.currentActorId, order: combat.order, orderMode });
      save();
      emitBus('combat');
      return true;
    },
    insertReinforcement(id) {
      if (!canMutate() || !combat.participants.has(id)) return false;
      if (persistence) return api.executeCommand('insert-reinforcement', draft => ({
        ...draft,
        combat: { ...draft.combat, order: insertReinforcement(draft.combat?.order || [], id, draft.combat?.currentActorId || null), orderMode: ORDER_MODES.MANUAL }
      }));
      beginCommand('insert-reinforcement');
      orderMode = ORDER_MODES.MANUAL;
      combat.order = insertReinforcement(combat.order, id, combat.currentActorId);
      markDirty('combat/meta', { round: combat.round, currentActorId: combat.currentActorId, order: combat.order, orderMode });
      save();
      emitBus('combat');
      return true;
    },
    nextTurn() {
      if (!canMutate()) return false;
      const current=currentEnvelope(),actor=current.combat?.participants?.find(row=>row.id===current.combat?.currentActorId),keyActor=actor?.id,seq=current.extensions?.v5?.brokenEscape?.byActorId?.[keyActor];
      const carriesBroken=(actor?.states||[]).some(row=>['brise','broken'].includes(String(row.key||row.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()));
      const sequenceCompletedThisTurn=seq?.turnId===v5StoreActionClock(current).turnId&&seq?.fleeCommitted&&seq?.sprintCommitted;
      if(carriesBroken&&seq?.visibleToAnyEnemy!==false&&!sequenceCompletedThisTurn){
        const clock=v5StoreActionClock(current),ledger=current.extensions?.v5?.actionLedger||{quotaUsage:[]},actionSpent=standardV5ActionSpent(current,keyActor,clock)||(ledger.quotaUsage||[]).some(row=>row.actorId===keyActor&&row.quotaId==='system:turn-action'&&row.scope==='turn'&&row.scopeKey===JSON.stringify([clock.encounterId,clock.turnId])&&row.used>0),fleeThisTurn=seq?.turnId===clock.turnId&&seq?.fleeCommitted;
        const midturn=actionSpent&&!fleeThisTurn;
        const message=midturn?'DIV-BROKEN-MIDTURN-01 : décision MJ explicite requise pour cette occurrence; aucune Action supplémentaire ni report automatique.':'Brisé impose Move (Flee), puis Action (Sprint) tant que le MJ ne confirme pas la sortie de vue.';
        throw Object.assign(new Error(message),{code:midturn?'DIV-BROKEN-MIDTURN-01':'BROKEN_ESCAPE_REQUIRED',userFacing:true});
      }
      let transitionResult = null;
      return api.executeCommand('next-turn', draft => {
        const beforePosition = readCombatPosition(draft);
        const order = effectiveOrder(draft.combat?.participants || [], {
          mode: draft.combat?.orderMode || ORDER_MODES.AUTOMATIC, order: draft.combat?.order || [], autoOrder:draft.extensions?.v5?.combatInitiativeResolution?.order, round: draft.combat?.round || 0
        });
        const { advancedTurn: nextAdvancedTurn, ...result } = computeNextTurn({
          participants: draft.combat?.participants || [], order,
          currentActorId: draft.combat?.currentActorId || null, round: draft.combat?.round || 0, advanced: draft.extensions?.v5?.advancedTurn
        });
        const fumbleEffects=(draft.combat?.participants||[]).flatMap(participant=>participant.extensions?.v5?.combatEffects||[]).filter(effect=>effect.kind==='acts-last-next-round');
        const legacyFumble=!draft.extensions?.v5?.combatInitiativeInitialized&&fumbleEffects.length>0;
        const fumbleReorderDue=fumbleEffects.some(effect=>Number(effect.round)===result.round);
        const fumbleOrderBoundary=fumbleEffects.some(effect=>Number(effect.round)===result.round||Number(effect.round)===draft.combat?.round);
        const preserveFumbleSource=legacyFumble&&fumbleEffects.some(effect=>Number(effect.round)>=Number(draft.combat?.round||0));
        if(legacyFumble&&result.round>(draft.combat?.round||0)&&fumbleOrderBoundary){
          result.order=effectiveOrder(draft.combat?.participants||[],{mode:draft.combat?.orderMode||ORDER_MODES.AUTOMATIC,order:draft.combat?.order||[],autoOrder:draft.extensions?.v5?.combatInitiativeResolution?.order,round:result.round});
          result.currentActorId=result.order[0]||null;
        }
        else if(result.round>(draft.combat?.round||0)&&(draft.extensions?.v5?.combatInitiativeInitialized||fumbleReorderDue)){
          result.order=effectiveOrder(draft.combat?.participants||[],{mode:draft.combat?.orderMode||ORDER_MODES.AUTOMATIC,order:result.order,autoOrder:draft.extensions?.v5?.combatInitiativeResolution?.order,round:result.round});
          result.currentActorId=result.order[0]||null;
        }
        transitionResult = result;
        const realTurn = beforePosition.round > 0 && Boolean(beforePosition.currentActorId) && Boolean(result.currentActorId);
        const nextTurnIndex = realTurn ? beforePosition.turnIndex + 1 : beforePosition.turnIndex;
        let combat = { ...draft.combat, participants: draft.combat?.participants || [], order: preserveFumbleSource?(draft.combat?.order||result.order):result.order,
          currentActorId: result.currentActorId, round: result.round };
        if(realTurn)combat.participants=combat.participants.map(participant=>({...participant,extensions:{...(participant.extensions||{}),v5:{...(participant.extensions?.v5||{}),combatEffects:(participant.extensions?.v5?.combatEffects||[]).filter(effect=>effect.kind!=='acts-last-next-round'||Number(effect.round)>=Number(result.round))}}}));
        if(realTurn)combat=detonateDueV5Bombs(combat,beforePosition.currentActorId,beforePosition.turnIndex);
        if(realTurn&&beforePosition.currentActorId){
          combat.participants=combat.participants.map(participant=>participant.id!==beforePosition.currentActorId?participant:{...participant,
            extensions:{...(participant.extensions||{}),v5:{...(participant.extensions?.v5||{}),combatEffects:(participant.extensions?.v5?.combatEffects||[]).filter(effect=>!['lose-next-action','lose-next-move'].includes(effect.kind)||(Number.isSafeInteger(effect.createdTurnIndex)?effect.createdTurnIndex>=beforePosition.turnIndex:false))}}});
        }
        let extensions = draft.extensions || {};
        let v5 = extensions.v5 || {};
        let activeScene = draft.activeScene;
        let clock = v5.gameClock || createGameClock(draft);
        const fromClock=cloneValue(clock);
        let clockReceipt=null;
        if (JSON.stringify(clock.combat) !== JSON.stringify(beforePosition))
          throw Object.assign(new Error('La projection de l’horloge est décalée du combat canonique.'), { code: 'V5_CLOCK_POSITION_CONFLICT' });
        let phases = [];
        if (realTurn) {
          const toPosition = { ...beforePosition, round: result.round, turnIndex: nextTurnIndex, currentActorId: result.currentActorId };
          phases = deriveTurnPhasePlan({ from: beforePosition, to: toPosition });
          const clockResult = advanceGameClock(clock, {
            id: `clock-v1:${clock.revision}:store-next-turn-${CLIENT_ID}-${draft.localRevision || 0}-${++operationSequence}`,
            baseRevision: clock.revision, kind: 'combat-transition', sceneId: beforePosition.sceneId,
            from: beforePosition, to: toPosition, phases
          });
          if (!clockResult.ok) throw Object.assign(new Error('La transition legacy ne correspond pas à la révision de l’horloge.'), { code: 'V5_CLOCK_STALE' });
          clock = clockResult.clock;
          clockReceipt=clockResult.receipt;
          phases = clockResult.validatedPhases;
          v5 = { ...v5, turnIndex: nextTurnIndex, gameClock: clock };
          if (activeScene?.status === 'active') activeScene = { ...activeScene,
            extensions: { ...(activeScene.extensions || {}), v5: { ...(activeScene.extensions?.v5 || {}), turnIndex: nextTurnIndex } } };
        } else {
          const positionAfter = readCombatPosition({ ...draft, combat, extensions, activeScene });
          clock = reconcileGameClockPosition(clock, positionAfter).clock;
          v5 = { ...v5, gameClock: clock };
        }
        // Tour avancé (E4c) : remis à zéro au round suivant, sinon mis à jour ; absent reste absent.
        const advancedTurn = result.round > (draft.combat?.round || 0) ? null : nextAdvancedTurn;
        if (advancedTurn !== undefined) { const { advancedTurn: dropped, ...rest } = v5; v5 = advancedTurn ? { ...rest, advancedTurn } : rest; }
        extensions = { ...extensions, v5 };
        const unshielded = shieldAtTurnStart(combat.participants, result.currentActorId);
        const processed = processCombatTurnSpells(unshielded, result.round, result.currentActorId,
          { actorId: draft.combat?.currentActorId, round: draft.combat?.round });
        combat.participants = processed;
        if (realTurn && phases.length) {
          const expired = expireDivineAtPhases({ ...draft, combat }, phases);
          combat.participants = expired.combat.participants;
        }
        let nextState={ ...draft, activeScene, extensions, combat };
        if(realTurn&&clockReceipt){
          const divine=expireDivineAtClock(nextState,{fromClock,toClock:clock,receipt:clockReceipt});
          if(!divine.ok)throw Object.assign(new Error(divine.needsInput.map(row=>row.message).join(' ')),{code:'V5_TURN_INPUT',needsInput:divine.needsInput});
          nextState=divine.state;
        }
        if(result.round>(draft.combat?.round||0)&&(draft.combat?.round||0)>0)nextState=withExpiredEngagements(nextState,draft.combat.round);
        reconcileCriticalDeathForRound(nextState,result.round);
        transitionResult = { ...result, phases, clock: cloneValue(clock) };
        return nextState;
      });
    },
    // Refonte E4c (CA24-CA25) : « Jouer son tour maintenant ». Commande annulable ; l'ordre ne change pas ; le combattant
    // avancé et celui qui reprendra sont gardés dans `extensions.v5.advancedTurn` (facultatif, absent = rien d'avancé).
    playTurnNowCheck(participantId) {
      return computePlayTurnNowCheck({ participants: Array.from(combat.participants.values()), order: effectiveCombatOrder(), currentActorId: combat.currentActorId,
        round: combat.round, advanced: stateExtensions?.v5?.advancedTurn, participantId });
    },
    getPlayedThisRound() {
      return computePlayedThisRound({ participants: Array.from(combat.participants.values()), order: effectiveCombatOrder(), currentActorId: combat.currentActorId,
        round: combat.round, advanced: stateExtensions?.v5?.advancedTurn });
    },
    // Lot E7a (CA25 bis) : même chemin que « Tour suivant » (aperçu `previewV5Turn` avec le combattant imposé, puis
    // application en une seule commande annulable) : début de Tour de l'avancé, horloge et turnIndex avancés comme une
    // transition de Tour. Rend l'aperçu `requires-input` quand des jets sont à saisir (`{ inputs, baseRevision }` au second appel).
    playTurnNow(participantId, { inputs = {}, baseRevision } = {}) {
      if (!canMutate()) return false;
      const check = api.playTurnNowCheck(participantId);
      const name = combat.participants.get(participantId)?.name || 'Ce combattant';
      const refused = reason => ({ ok: false, message: `${name} ne peut pas jouer son tour maintenant : ${reason}.` });
      if (!check.ok) return refused(check.reason);
      const options = { inputs: cloneValue(inputs || {}), playNow: participantId };
      const expected = baseRevision ?? localRevision;
      if (expected !== localRevision) return { status: 'stale', requiresPreview: true };
      const preview = previewV5Turn(JSON.parse(api.getFullJSON()), options);
      if (preview.status === 'requires-input') return preview;
      if (!preview.ready) return { ...refused(preview.error || 'transition de tour refusée'), status: preview.status };
      const finish = result => result?.ok === false ? result : { status: 'applied', ok: true, persistence: result };
      const fail = error => {
        if (error.code === 'V5_TURN_STALE') return { status: 'stale', requiresPreview: true };
        if (error.code === 'V5_TURN_INPUT') return error.preview;
        throw error;
      };
      try {
        const commit = api.executeCommand('play-turn-now', draft => {
          if (draft.localRevision !== expected) throw Object.assign(new Error('Le combat a changé'), { code: 'V5_TURN_STALE' });
          const current = previewV5Turn(draft, options);
          if (current.status === 'refused') throw Object.assign(new Error(refused(current.error).message), { userFacing: true });
          if (!current.ready) throw Object.assign(new Error('Des données sont requises'), { code: 'V5_TURN_INPUT', preview: current });
          for (const test of current.performedTests || []) consumeObstinate(current.state, findObstinateActor(draft, test.participantId), test);
          return current.state;
        });
        return commit && typeof commit.then === 'function' ? commit.then(finish).catch(fail) : finish(commit);
      } catch (error) { return fail(error); }
    },
    consumeTurnSelection() {
      const pending = turnSelectionPending;
      turnSelectionPending = false;
      return pending;
    },
    usesPersistence() { return Boolean(persistence); },

    getCombat() { return combat; },
    getReserve() { return reserve; },
    getDiceLines() { return diceLines; },
    getLog() { return log; },

    addDiceLine(dl) {
      if (!canMutate()) return false;
      if (persistence) {
        const captured = JSON.parse(JSON.stringify(dl));
        return api.executeCommand('add-dice-line', draft => ({ ...draft, diceLines: [...(draft.diceLines || []), new DiceLine(captured)] }));
      }
      beginCommand('add-dice-line');
      const newLine = new DiceLine(dl);
      diceLines.push(newLine);
      markDirty(`diceLines/${newLine.id}`, newLine);
      save();
      emitBus('combat');
    },
    updateDiceLine(id, patch, noRender = false) {
      if (!canMutate()) return false;
      const i = diceLines.findIndex(x => x.id === id);
      if (i < 0) return;
      if (persistence) {
        const capturedPatch = JSON.parse(JSON.stringify(patch || {}));
        return api.executeCommand('update-dice-line', draft => ({ ...draft, diceLines: (draft.diceLines || []).map(item => item.id === id ? { ...item, ...capturedPatch } : item) }));
      }
      beginCommand('update-dice-line');
      Object.assign(diceLines[i], patch);
      markDirty(`diceLines/${id}`, diceLines[i]);
      save();
      if (!noRender) emitBus('combat');
    },
    removeDiceLine(id) {
      if (!canMutate()) return false;
      beginCommand('remove-dice-line');
      if (!diceLines.some(item => item.id === id)) return;
      if (persistence) return api.executeCommand('remove-dice-line', draft => ({ ...draft, diceLines: (draft.diceLines || []).filter(item => item.id !== id) }));
      recordSnapshot('delete-dice-line');
      diceLines = diceLines.filter(x => x.id !== id);
      markDirty(`diceLines/${id}`, null);
      save();
      emitBus('combat');
    },
    duplicateDiceLine(id) {
      const src = diceLines.find(x => x.id === id);
      if (!src) return;
      this.addDiceLine(new DiceLine({ ...src, id: uid() }));
    },

    importFromReserve(ids) {
      if (!canMutate()) return false;
      const selectedIds = Array.isArray(ids) ? [...ids] : [];
      if (persistence) return api.executeCommand('import-reserve', draft => {
        const profiles = new Map((draft.reserve || []).map(profile => [profile.id, profile]));
        const participants = [...(draft.combat?.participants || [])];
        const lines = [...(draft.diceLines || [])];
        for (const id of selectedIds) {
          const prof = profiles.get(id);
          if (!prof) continue;
          const participant = participantFromProfile(prof);
          participants.push(participant);
          lines.push(...diceLinesFromProfile(prof, participant.id));
        }
        const order = participants.slice().sort((a, b) => Number(b.initiative) - Number(a.initiative) || String(a.name).localeCompare(String(b.name))).map(item => item.id);
        return {
          ...draft,
          combat: { ...draft.combat, participants, order },
          diceLines: lines,
          log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Import: ${selectedIds.length} participant(s)` }, ...(draft.log || [])].slice(0, 300)
        };
      });
      beginCommand('import-reserve');
      this.batch(() => {
        selectedIds.forEach(id => {
          const prof = reserve.get(id);
          if (!prof) return;
          const p = new Participant({
            profileId: prof.id, name: prof.name, kind: prof.kind,
            initiative: prof.initiative, hp: prof.hp, maxHp: prof.maxHp ?? prof.hp,
      ...normalizeFicheFields(prof), extensions: cloneValue(prof.extensions || {}),
            armor: { ...prof.armor }, caracs: { ...prof.caracs }, zone: 'bench'
          });
          this.addParticipant(p);

          if (prof.diceLines && Array.isArray(prof.diceLines)) {
            prof.diceLines.forEach(tpl => {
              this.addDiceLine(new DiceLine({
                participantId: p.id,
                base: tpl.base,
                note: tpl.note,
                damage: tpl.damage || 0,
                damageFormula: tpl.damageFormula ?? null,
                qualities: tpl.qualities || []
              }));
            });
          }
        });
        this.log(`Import: ${selectedIds.length} participant(s)`);
      });
    },
    /**
     * Library « Ajouter au combat »: one participant per profile id (repeat an id
     * to add several copies). Bench participants stay out of the turn order, as
     * after a launch; with an active scene the combat edit is mirrored into it.
     */
    addProfilesToCombat(profileIds, { zone = 'bench', withoutMount = false } = {}) {
      const selectedIds = (Array.isArray(profileIds) ? profileIds : [profileIds]).filter(id => reserve.has(id));
      if (!selectedIds.length) throw new Error('Aucun profil à ajouter');
      const targetZone = zone === 'active' ? 'active' : 'bench';
      if(targetZone==='active'&&stateExtensions?.v5?.combatInitiativeInitialized===true)
        throw Object.assign(new Error('Un profil ajouté directement actif doit recevoir son jet d’Initiative dans le dialogue de préparation.'),{code:'COMBAT_INIT_REQUIRED',userFacing:true});
      return api.executeCommand('add-profiles-to-combat', draft => {
        const { added, ...next } = addProfilesToDraft(draft, selectedIds.map(id => ({ id, zone: targetZone, ...(withoutMount === true ? { withoutMount: true } : {}) })));
        if (!added.length) throw new Error('Aucun profil à ajouter');
        return {
          ...next,
          log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Combat: ajouté ${added.join(', ')} (${targetZone === 'active' ? 'en jeu' : 'en attente'})` }, ...(draft.log || [])].slice(0, 300)
        };
      });
    },
    exportToReserve() {
      if (!canMutate()) return false;
      let warnings = [];
      const commit = api.executeCommand('export-reserve', draft => {
        const participants = draft.combat?.participants || [];
        const byProfile = new Map(participants.filter(participant => participant.profileId).map(participant => [participant.profileId, participant]));
        const missing = new Set();
        const updatedPersistent = new Map();
        const conflicted = new Set();
        const conflicts = new Set();
        const reserve = (draft.reserve || []).map(profile => {
          const participant = byProfile.get(profile.id);
          if (!participant) return profile;
          if (!profile.extensions?.ficheId) return { ...profile, hp: participant.hp, maxHp: participant.maxHp };
          // Current health belongs to each explicitly linked persistent character.
          for (const copy of participants.filter(item => item.profileId === profile.id)) {
            // CA26 : une copie sans lien ne représente pas un personnage déjà représenté par un autre exemplaire du combat.
            const represented = id => participants.some(item => item.id !== copy.id && item.persistentCharacterId === id);
            const candidates = (draft.persistentCharacters || []).filter(character => copy.persistentCharacterId
              ? character.id === copy.persistentCharacterId
              : character.profileId === profile.id || character.extensions?.ficheId === profile.extensions.ficheId);
            if (!copy.persistentCharacterId && candidates.length && candidates.every(character => represented(character.id))) continue;
            if (candidates.length !== 1) {
              missing.add(profile.name);
              continue;
            }
            const character = candidates[0];
            if (conflicted.has(character.id)) continue;
            const current = { ...character, hp: copy.hp, maxHp: copy.maxHp, states: cloneValue(copy.states || []) };
            const previous = updatedPersistent.get(character.id);
            if (previous && !sameValue({ hp: previous.hp, maxHp: previous.maxHp, states: previous.states }, { hp: current.hp, maxHp: current.maxHp, states: current.states })) {
              updatedPersistent.delete(character.id);
              conflicted.add(character.id);
              conflicts.add(`Santé de ${character.name || profile.name} non reportée : plusieurs états de participants liés sont différents. Choisissez l’état à conserver.`);
            } else updatedPersistent.set(character.id, current);
          }
          return { ...profile, hp: profile.maxHp ?? profile.hp };
        });
        const count = reserve.filter(profile => byProfile.has(profile.id)).length;
        warnings = [...conflicts, ...[...missing].map(name => `Santé de ${name} non reportée : aucun personnage persistant lié de façon unique. Maximum de réserve conservé.`)];
        const notice = warnings.length ? ` ; ${warnings.join(' ')}` : '';
        return { ...draft, reserve,
          persistentCharacters: (draft.persistentCharacters || []).map(character => updatedPersistent.get(character.id) || character),
          log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Export → Réserve: ${count} profil(s) traités${notice}` }, ...(draft.log || [])].slice(0, 300) };
      });
      const withWarnings = result => ({ ...(result || {}), warnings });
      return commit?.then ? commit.then(withWarnings) : withWarnings(commit);
    },

    canUndo() { return historyCanUndo(historyState) || Boolean(lastSnapshot); },
    canRedo() { return historyCanRedo(historyState); },
    getHistory() { return historySnapshot(historyState); },
    captureSnapshot() { recordSnapshot(); },
    undo() {
      if (!canMutate()) return false;
      // Avant `reserve` et `combat` : la carte efface les traces de la commande au lieu d'y voir un soin (contrat de liaison §9.8).
      const signalUndone = id => { try { emitBus('command:undone', { id }); } catch (error) { console.error(error); } };
      if (historyCanUndo(historyState)) {
        const applyUndo = () => {
          const transition = historyUndo(historyState);
          if (!transition.command) return false;
          const nextRevision = localRevision + 1;
          const beforeHistory = historyState;
          const beforeRevision = localRevision;
          const current = currentEnvelope();
          const state = preserveLocalStateDuringHistory(transition.command.data?.compactState === 1
            ? applyStateChanges(current, transition.command.inverse.changes)
            : JSON.parse(JSON.stringify(transition.command.inverse.state)));
          state.localRevision = nextRevision;
          const sharedChanged = transition.command.data?.compactState === 1
            ? hasSharedStateChange(current, state)
            : hasSharedStateChange(transition.command.result.state, transition.command.inverse.state);
          const protocolReady = Boolean(syncSession && syncSessionReady && !sandbox);
          const operationQueued = protocolReady && sharedChanged;
          const persistState = { ...state, history: transition.history, ...(!protocolReady && syncSession && sharedChanged ? { syncPending: true } : {}) };
          const finish = result => {
            if (result?.ok === false) return false;
            historyState = transition.history;
            localRevision = nextRevision;
            try { applyDataToState(state, { includeLog: true, includeHistory: false }); settleSandbox(); }
            catch (error) {
              historyState = beforeHistory;
              localRevision = beforeRevision;
              throw error;
            }
            lastSnapshot = null;
            signalUndone(transition.command.id);
            emitBus('reserve');
            emitBus('combat');
            emitBus('log');
            if (operationQueued) {
              pendingProtocolState = false;
              syncSession.flush({ localState: currentEnvelope() }).catch(() => reportSyncStatus('error'));
            } else {
              if (!protocolReady && syncSession && sharedChanged) pendingProtocolState = true;
              publishRevisionedStateIfNeeded(sharedChanged);
            }
            return true;
          };
          if (persistence) {
            return enregistrerCommande(persistState, operationQueued, null, finish);
          }
          historyState = transition.history;
          localRevision = nextRevision;
          applyDataToState(state, { includeLog: true, includeHistory: false });
          save(true);
          settleSandbox();
          signalUndone(transition.command.id);
          emitBus('reserve');
          emitBus('combat');
          emitBus('log');
          return true;
        };
        return serialiserCommande(applyUndo);
      }
      if (!lastSnapshot) return false;
      const snap = lastSnapshot;
      lastSnapshot = null;
      applyDataToState(snap);
      if (Array.isArray(snap.log)) {
        log = snap.log;
      }
      save(true);
      signalUndone(null);
      emitBus('reserve');
      emitBus('combat');
      emitBus('log');
      this.log('⏪ Action annulée.');
      return true;
    },
    redo() {
      if (!canMutate() || !historyCanRedo(historyState)) return false;
      const applyRedo = () => {
        const transition = historyRedo(historyState);
        if (!transition.command) return false;
        const nextRevision = localRevision + 1;
        const current = currentEnvelope();
        const state = preserveLocalStateDuringHistory(transition.command.data?.compactState === 1
          ? applyStateChanges(current, transition.command.result.changes)
          : JSON.parse(JSON.stringify(transition.command.result.state)));
        state.localRevision = nextRevision;
        const sharedChanged = transition.command.data?.compactState === 1
          ? hasSharedStateChange(current, state)
          : hasSharedStateChange(transition.command.inverse.state, transition.command.result.state);
        const protocolReady = Boolean(syncSession && syncSessionReady && !sandbox);
        const operationQueued = protocolReady && sharedChanged;
        const persistState = { ...state, history: transition.history, ...(!protocolReady && syncSession && sharedChanged ? { syncPending: true } : {}) };
        const finish = result => {
          if (result?.ok === false) return false;
          historyState = transition.history;
          localRevision = nextRevision;
          applyDataToState(state, { includeLog: true, includeHistory: false });
          settleSandbox();
          emitBus('reserve');
          emitBus('combat');
          emitBus('log');
          if (operationQueued) {
            pendingProtocolState = false;
            syncSession.flush({ localState: currentEnvelope() }).catch(() => reportSyncStatus('error'));
          } else {
            if (!protocolReady && syncSession && sharedChanged) pendingProtocolState = true;
            publishRevisionedStateIfNeeded(sharedChanged);
          }
          return true;
        };
        if (persistence) {
          return enregistrerCommande(persistState, operationQueued, null, finish);
        }
        historyState = transition.history;
        localRevision = nextRevision;
        applyDataToState(state, { includeLog: true, includeHistory: false });
        save(true);
        settleSandbox();
        emitBus('reserve');
        emitBus('combat');
        emitBus('log');
        return true;
      };
      return serialiserCommande(applyRedo);
    },

    log(entry) {
      if (!canMutate()) return false;
      if (persistence) {
        let persistentItem;
        if (typeof entry === 'string') {
          persistentItem = { id: uid(), ts: Date.now(), time: now(), kind: 'management', text: entry };
        } else if (entry && typeof entry === 'object') {
          const actor = entry.actorId ? (combat.participants.get(entry.actorId) || reserve.get(entry.actorId)) : null;
          const target = entry.targetId ? (combat.participants.get(entry.targetId) || reserve.get(entry.targetId)) : null;
          persistentItem = {
            id: entry.id || uid(), ts: entry.ts || Date.now(), time: entry.time || now(),
            kind: entry.kind || 'management', encounterId: entry.encounterId || activeScene?.encounterId || null, sceneId: entry.sceneId || activeScene?.id || null, actorId: entry.actorId || null, targetId: entry.targetId || null,
            actorName: entry.actorName || actor?.name || null, targetName: entry.targetName || target?.name || null,
            text: entry.text || '', detail: entry.detail || null
          };
        } else return;
        return api.executeCommand('append-log', draft => ({
          ...draft, log: [persistentItem, ...(draft.log || [])].slice(0, 300)
        }), { recordHistory: false });
      }
      let item;
      if (typeof entry === 'string') {
        item = { id: uid(), ts: Date.now(), time: now(), kind: 'management', encounterId: activeScene?.encounterId || null, sceneId: activeScene?.id || null, text: entry };
      } else if (entry && typeof entry === 'object') {
        const actor = entry.actorId ? (combat.participants.get(entry.actorId) || reserve.get(entry.actorId)) : null;
        const target = entry.targetId ? (combat.participants.get(entry.targetId) || reserve.get(entry.targetId)) : null;
        item = {
          id: entry.id || uid(),
          ts: entry.ts || Date.now(),
          time: entry.time || now(),
          kind: entry.kind || 'management',
          encounterId: entry.encounterId || activeScene?.encounterId || null, sceneId: entry.sceneId || activeScene?.id || null,
          actorId: entry.actorId || null,
          targetId: entry.targetId || null,
          actorName: entry.actorName || actor?.name || null,
          targetName: entry.targetName || target?.name || null,
          text: entry.text || '',
          detail: entry.detail || null
        };
      } else {
        return;
      }
      log.unshift(item);
      if (log.length > 300) log.length = 300;
      const persisted = save();
      emitBus('log');
      return persisted;
    },
    clearLog() {
      if (!canMutate()) return false;
      if (persistence) return api.executeCommand('clear-log', draft => ({ ...draft, log: [] }), { recordHistory: false });
      beginCommand('clear-log');
      recordSnapshot('clear-log');
      log = [];
      save();
      emitBus('log');
      return true;
    },
    /** Participants à garder ou non à la fin du combat, ou au retrait de `participantIds` (CA8, CA9). */
    previewEncounterEnd({ participantIds = null } = {}) {
      return planEncounterEnd(currentEnvelope(), { participantIds }).needsChoice;
    },
    /** Fin du combat en une commande (un seul ↶) : reports sur les personnages suivis, gardes et archivages (CA6 à CA11). */
    endEncounter({ keepIds = [] } = {}) {
      if (!canMutate()) return false;
      return api.executeCommand('reset-combat', draft => {
        const plan = planEncounterEnd(draft, { keepIds });
        const base = plan.envelope;
        const notes = [
          plan.created.length ? `personnage(s) suivi(s) : ${plan.created.map(row => row.name).join(', ')}` : '',
          plan.archived.length ? `${plan.archived.length} suivi(s) archivé(s)` : ''
        ].filter(Boolean).join(' ; ');
        return {
          ...base,
          extensions: withoutCombatInitiativeResolution(base.extensions),
          combat: { ...base.combat, round: 0, currentActorId: null, order: [], participants: [] },
          diceLines: [],
          log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Combat terminé.${notes ? ` Hors rencontre : ${notes}.` : ''}` }, ...(base.log || [])].slice(0, 300)
        };
      });
    },
    resetCombat() {
      if (!canMutate()) return false;
      if (persistence) return api.endEncounter();
      beginCommand('reset-combat');
      recordSnapshot('end-combat');
      cleanupDiceLinesForParticipants(combat.participants.keys());
      combat = { round: 0, currentActorId: null, order: [], participants: new Map() };
      stateExtensions=withoutCombatInitiativeResolution(stateExtensions);
      markDirty('combat', { meta: { round: 0, currentActorId: null, order: [] }, participants: null });
      save();
      this.log('Combat terminé.');
      emitBus('combat');
    },

    getLocalRevision() { return localRevision; },
    listEncounters() { return cloneValue(encounters); },
    saveEncounter(input) {
      const model = normalizeEncounter(input);
      return api.executeCommand('save-encounter', draft => {
        let next = { ...draft, encounters: [...(draft.encounters || []).filter(item => item.id !== model.id), model] };
        if (draft.activeScene?.encounterId !== model.id) return next;
        const additions = encounterAdditions(draft, model);
        if (Number(draft.combat?.round) > 0 && additions.some(item => item.zone === 'active')) throw Object.assign(new Error('Les nouveaux combattants actifs doivent recevoir leur jet d’Initiative.'), { code: 'COMBAT_INIT_REQUIRED', userFacing: true });
        if (additions.length) {
          const { added, ...updated } = addProfilesToDraft(next, additions);
          next = updated;
          if (Number(draft.combat?.round) === 0 && additions.some(item => item.zone === 'active') && draft.extensions?.v5?.combatInitiativeInitialized === true) {
            next.extensions = { ...next.extensions, v5: { ...next.extensions.v5, combatInitiativeInitialized: false } };
          }
          if (Number(draft.combat?.round) > 0) {
            const order = insertParticipantsByInitiative(draft.combat, next.combat.participants);
            next.combat = { ...next.combat, order };
            const resolution = next.extensions?.v5?.combatInitiativeResolution;
            if (resolution) next.extensions = { ...next.extensions, v5: { ...next.extensions.v5, combatInitiativeResolution: { ...resolution, order } } };
          }
        }
        return next;
      });
    },
    deleteEncounter(id) {
      return api.executeCommand('delete-encounter', draft => {
        const scenes = [draft.activeScene, ...(draft.suspendedScenes || [])].filter(scene => scene?.encounterId === id);
        const sceneIds = new Set(scenes.map(scene => scene.id));
        const participantIds = new Set(scenes.flatMap(scene => (scene.participants || []).map(item => item.id)));
        const removingActive = draft.activeScene?.encounterId === id;
        const purged = purgeEncounterJournal(draft, encounterJournalScope(draft, id));
        return {
          ...purged,
          encounters: (draft.encounters || []).filter(item => item.id !== id),
          activeScene: removingActive ? null : draft.activeScene,
          suspendedScenes: (draft.suspendedScenes || []).filter(scene => scene.encounterId !== id),
          combat: removingActive ? { ...draft.combat, round: 0, currentActorId: null, order: [], participants: [] } : draft.combat,
          diceLines: (draft.diceLines || []).filter(line => !participantIds.has(line.participantId))
            .map(line => participantIds.has(line.targetId) ? { ...line, targetId: null } : line),
          reminderChoices: (draft.reminderChoices || []).filter(choice => ![...sceneIds].some(sceneId => choice.id?.startsWith(`${sceneId}:`)))
        };
      }, { purgeEncounterId: id });
    },
    duplicateEncounter(id) {
      const source = encounters.find(item => item.id === id);
      if (!source) throw new Error('Rencontre introuvable');
      const model = duplicateEncounter(source);
      return api.executeCommand('duplicate-encounter', draft => ({ ...draft, encounters: [...(draft.encounters || []), model] }));
    },
    setEncounterEntry(id, profileId, options = {}) {
      const source = encounters.find(item => item.id === id);
      if (!source) throw new Error('Rencontre introuvable');
      const next = setEncounterEntry(source, profileId, options);
      return api.executeCommand('edit-encounter-entry', draft => ({ ...draft, encounters: (draft.encounters || []).map(item => item.id === id ? next : item) }));
    },
    /** Référentiel de mots-clés de créature : base figée + ajouts du MJ de la sauvegarde. */
    getKeywordReferential() { return referentialFromExtensions(stateExtensions).referential; },
    /** Ajout d'un mot-clé par le MJ : refusé (avec le terme existant à utiliser) s'il double ou presque un terme connu. Aucun retrait ni renommage. */
    addCreatureKeyword(input) {
      const proposal = proposeNewKeyword(input, referentialFromExtensions(stateExtensions).referential);
      if (!proposal.ok) return { ok: false, reason: proposal.reason, existing: proposal.existing, message: proposal.message };
      const result = api.executeCommand('add-creature-keyword', draft => {
        const v5 = draft.extensions?.v5 || {};
        return { ...draft, extensions: { ...(draft.extensions || {}), v5: { ...v5, keywordReferential: { terms: [...(v5.keywordReferential?.terms || []), proposal.term] } } } };
      });
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, term: proposal.term })) : { ...result, term: proposal.term };
    },
    /** Lien maître-familier (F2) : les deux côtés sont posés par une seule commande annulable ; refus sans révision ni historique. */
    linkFamiliar(masterId, familiarId, input = {}) {
      const master = combat.participants.get(masterId), familiar = combat.participants.get(familiarId);
      const check = validateFamiliarLink(master, familiar, input);
      if (!check.ok) return check;
      const link = buildFamiliarLink(familiar, input, { id: uid(), createdAt: Date.now() });
      const result = api.executeCommand('link-familiar', draft => ({ ...draft, combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => {
        if (item.id === masterId) return withV5(item, v5 => ({ ...v5, familiarLinks: [...(v5.familiarLinks || []), link] }));
        if (item.id === familiarId) return withV5(item, v5 => ({ ...v5, familiarOf: familiarBackLink(master, link) }));
        return item;
      }) } }));
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true, link })) : { ...result, ok: true, link };
    },
    /**
     * Création de familier (B10, décisions du MJ du 22/10 et du 04/11) : lien posé des deux côtés, 1 Destin débité du maître
     * (plus un par point supplémentaire cédé, chacun à répartir), familier d'un PJ passé PNJ allié : une seule commande annulable.
     */
    createFamiliar(masterId, familiarId, input = {}) {
      const master = combat.participants.get(masterId), familiar = combat.participants.get(familiarId);
      const plan = planFamiliarCreation(master, familiar, input);
      if (!plan.ok) return plan;
      const creation = { resource: plan.resource, before: plan.before, spent: plan.spent, after: plan.after, pointsToDistribute: plan.pointsToDistribute, balanceEntered: plan.balanceEntered, campBefore: familiar.camp };
      const link = { ...buildFamiliarLink(familiar, input, { id: uid(), createdAt: Date.now() }), creation };
      const result = api.executeCommand('create-familiar', draft => ({ ...draft,
        combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => {
          if (item.id === masterId) {
            const next = withV5(item, v5 => ({ ...v5, familiarLinks: [...(v5.familiarLinks || []), link], [plan.resource]: plan.after }));
            return plan.resource === 'fate' ? { ...next, fate: plan.after } : next;
          }
          if (item.id === familiarId) return { ...withV5(item, v5 => ({ ...v5, familiarOf: familiarBackLink(master, link) })), camp: plan.camp };
          return item;
        }) },
        log: [{ id: uid(), kind: 'management', actorId: masterId, targetId: familiarId,
          text: `Création de familier : ${familiarLinkLabel(link, familiar)}, lié à ${master.name} (${plan.spent} ${plan.label}, ${plan.before} → ${plan.after})`,
          detail: { kind: 'create-familiar', linkId: link.id, ...creation } }, ...(draft.log || [])].slice(0, 300) }));
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true, link })) : { ...result, ok: true, link };
    },
    unlinkFamiliar(masterId, linkId) {
      const master = combat.participants.get(masterId), link = familiarLinksOf(master).find(row => row.id === linkId);
      if (!link) return { ok: false, reason: 'unknown-link', message: 'Lien introuvable.' };
      const result = api.executeCommand('unlink-familiar', draft => ({ ...draft, combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => {
        if (item.id === masterId) return withV5(item, v5 => ({ ...v5, familiarLinks: (v5.familiarLinks || []).filter(row => row.id !== linkId) }));
        if (item.id === link.familiarId && item.extensions?.v5?.familiarOf?.linkId === linkId) {
          const freed = withV5(item, v5 => {
            const { familiarOf, ...rest } = v5;
            return rest;
          });
          // Le camp d'avant la création (familier d'un PJ passé PNJ allié) est rendu.
          return link.creation?.campBefore !== undefined ? { ...freed, camp: link.creation.campBefore } : freed;
        }
        return item;
      }) } }));
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true })) : { ...result, ok: true };
    },
    /** Portée d'un familier animal : booléen posé par le MJ, jamais calculé. */
    /**
     * Monture déclarée par un profil : `mount` = `{ template, bestiaryId, name }` (champs de Réserve copiés du bestiaire) crée ou
     * remplace le profil `monture-<profil>` ; null retire la déclaration (le profil de la monture reste en bibliothèque).
     * Les participants du profil reçoivent la déclaration et se lient à la monture déjà en combat. Annulable.
     */
    setProfileMount(profileId, mount = null) {
      const profile = reserve.get(profileId);
      if (!profile) return { ok: false, reason: 'unknown-profile', message: 'Profil introuvable.' };
      if (mount && !mount.template) return { ok: false, reason: 'no-template', message: 'Profil de la monture manquant.' };
      const id = mountProfileId(profileId);
      const captured = mount ? buildMountProfile(profileId, { ...mount, template: cloneValue(mount.template) }) : null;
      const declared = captured?.declared || null;
      const declare = row => withV5(row, v5 => { const { declaredMount, ...rest } = v5; return declared ? { ...rest, declaredMount: declared } : rest; });
      const result = api.executeCommand('set-profile-mount', draft => {
        let profiles = (draft.reserve || []).map(row => row.id === profileId ? declare(row) : row);
        if (captured) {
          const built = captured.profile;
          profiles = profiles.some(row => row.id === id) ? profiles.map(row => row.id === id ? built : row) : [...profiles, built];
        }
        let next = { ...draft, reserve: profiles,
          ...(draft.combat ? { combat: { ...draft.combat, participants: linkDeclaredMounts((draft.combat.participants || []).map(row => row.profileId === profileId ? declare(row) : row)) } } : {}) };
        // Cavalier déjà en combat sans monture : elle entre en attente, liée, dans son camp (« Faire entrer » règle son Initiative).
        if (declared) {
          const people = next.combat?.participants || [];
          const riders = people.filter(row => row.profileId === profileId && !mountAbsentOf(row) && !people.some(other => other.id === row.extensions?.v5?.ownMountId));
          if (riders.length) { const { added, ...built } = addProfilesToDraft(next, riders.map(rider => ({ id, zone: 'bench', camp: rider.camp }))); next = built; }
        }
        return { ...next,
          log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Réserve: monture de ${profile.name} ${declared ? `: ${declared.name}` : 'retirée'}` }, ...(draft.log || [])].slice(0, 300) };
      });
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true })) : { ...result, ok: true };
    },
    /**
     * « Sans monture » pour la rencontre (réglage du MJ, la fiche et le profil ne changent pas). `absent` true : la monture
     * liée sort de la rencontre (même cascade qu'un retrait) et la synchro des fiches ne la ramène pas ; false : la monture
     * déclarée revient en attente, liée (« Faire entrer » règle son Initiative). Annulable.
     */
    setMountAbsent(riderId, absent) {
      if (!canMutate()) return false;
      const rider = combat.participants.get(riderId);
      if (!rider) return { ok: false, reason: 'unknown-rider', message: 'Cavalier introuvable.' };
      const declared = declaredMountOf(rider);
      if (!declared) return { ok: false, reason: 'no-declared-mount', message: `${rider.name || 'Ce participant'} n’a pas de monture déclarée.` };
      if (Boolean(absent) === mountAbsentOf(rider)) return { ok: true, changed: false };
      const result = api.executeCommand('set-mount-absent', initial => {
        const people = initial.combat?.participants || [];
        const current = people.find(row => row.id === riderId);
        if (!current) throw new Error('Cavalier introuvable.');
        const flag = draft => ({ ...draft, combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(row => row.id === riderId
          ? withV5(row, v5 => { const { mountAbsent, ...rest } = v5; return absent ? { ...rest, mountAbsent: true } : rest; }) : row) } });
        let next;
        if (absent) {
          const mount = linkedMountOf(current, people);
          next = flag(mount ? removeParticipantsFromDraft(initial, [mount.id]) : initial);
        } else {
          next = flag(initial);
          const linked = linkedMountOf(next.combat.participants.find(row => row.id === riderId), next.combat.participants);
          if (!linked && (next.reserve || []).some(row => row.id === declared.profileId)) {
            const { added, ...built } = addProfilesToDraft(next, [{ id: declared.profileId, zone: 'bench', camp: current.camp }]);
            next = built;
          }
        }
        return { ...next, log: [{ id: uid(), ts: Date.now(), kind: 'management', actorId: riderId, actorName: rider.name,
          text: absent ? `Combat: ${rider.name} sans monture pour la rencontre` : `Combat: ${rider.name} retrouve sa monture (${declared.name})` }, ...(initial.log || [])].slice(0, 300) };
      });
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true })) : { ...result, ok: true };
    },
    /**
     * Monté / à pied : `mounted` true met en selle sur la monture liée (ou `mountId`, choisie parmi les participants actifs),
     * false fait mettre pied à terre ; le lien durable reste pour remonter. Refus explicites (monture absente, en attente, déjà montée). Annulable.
     */
    setMounted(riderId, mounted, { mountId = null } = {}) {
      const people = Array.from(combat.participants.values());
      const rider = people.find(row => row.id === riderId);
      const plan = planMountToggle(rider, people, { mounted: mounted === true, mountId });
      if (!plan.ok) return plan;
      if (plan.mounted && mountGate) {
        return Promise.resolve(mountGate({ rider, mount: people.find(row => row.id === plan.mountId) })).then(answer => {
          if (answer?.ok === false) return { ok: false, reason: answer.reason || 'refused', message: answer.message };
          // La rencontre a pu changer pendant l'attente : la bascule se revalide sur l'état courant.
          const fresh = Array.from(combat.participants.values()), freshRider = fresh.find(row => row.id === riderId);
          const again = planMountToggle(freshRider, fresh, { mounted: true, mountId: plan.mountId });
          return again.ok ? applyMounted(riderId, freshRider, fresh, again) : again;
        });
      }
      return applyMounted(riderId, rider, people, plan);
    },
    /** Branche la vérification de remonte par la carte (§8.2) ; `null` la retire. */
    setMountGate(gate) { mountGate = typeof gate === 'function' ? gate : null; },
    setFamiliarRange(masterId, linkId, inRange) {
      const master = combat.participants.get(masterId), link = familiarLinksOf(master).find(row => row.id === linkId);
      if (!link || link.system !== 'animal') return { ok: false, reason: 'unknown-link', message: 'Lien d’animal introuvable.' };
      const result = api.executeCommand('set-familiar-range', draft => ({ ...draft, combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => item.id === masterId
        ? withV5(item, v5 => ({ ...v5, familiarLinks: (v5.familiarLinks || []).map(row => row.id === linkId ? { ...row, inRange: inRange === true } : row) })) : item) } }));
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true })) : { ...result, ok: true };
    },
    /**
     * Mort d'un familier animal : le maître passe un Test de Calme (Difficile, −2 sauf elfe) que le MJ résout à la table ;
     * sur un échec, deux d10 saisis donnent des Blessures directes (ni Bonus d'Endurance ni armure). Rien n'est appliqué sans confirmation. Annulable.
     */
    resolveFamiliarDeath(masterId, familiarId, options = {}) {
      const master = combat.participants.get(masterId), familiar = combat.participants.get(familiarId);
      const plan = planFamiliarDeath(master, familiar);
      if (!plan.applicable) return { ok: false, reason: 'no-animal-link', message: plan.reason };
      // La mort ne se résout qu'une fois par lien : la marque `deathResolved` posée sur le lien bloque toute seconde saisie.
      if (familiarLinksOf(master).find(row => row.id === plan.linkId)?.deathResolved) return { ok: false, reason: 'already-resolved', message: 'Mort du familier déjà résolue.' };
      let damage = 0;
      if (options.calmFailed === true) {
        const dealt = familiarDeathDamage(options.rolls);
        if (!dealt.ok) return { ok: false, reason: 'rolls', message: dealt.message };
        damage = dealt.damage;
      }
      const result = api.executeCommand('familiar-death', draft => ({ ...draft,
        combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => {
          if (item.id !== masterId) return item;
          // Même commande : Annuler retire la marque en même temps que les Blessures.
          const marked = withV5(item, v5 => ({ ...v5, familiarLinks: (v5.familiarLinks || []).map(row => row.id === plan.linkId
            ? { ...row, deathResolved: { familiarId, calmFailed: options.calmFailed === true, damage } } : row) }));
          return damage ? momentumAfterChange(marked, { ...marked, hp: Math.max(0, (Number(marked.hp) || 0) - damage) }) : marked;
        }) },
        log: [{ id: uid(), kind: 'effect', actorId: familiarId, targetId: masterId,
          text: `${familiar.name} · Mort du familier : ${master.name} ${options.calmFailed === true ? `rate le ${plan.calmTest.label}, ${damage} Blessure(s) directe(s)` : `réussit le ${plan.calmTest.label}`}`,
          detail: { kind: 'familiar-death', linkId: plan.linkId, calmModifier: plan.calmTest.modifier, calmFailed: options.calmFailed === true, damage, reminders: plan.reminders } }, ...(draft.log || [])].slice(0, 300) }));
      const done = value => ({ ...value, ok: value?.ok !== false, damage, plan });
      return typeof result?.then === 'function' ? result.then(done) : done(result);
    },
    /** Régénération (début de Round) : le MJ saisit le d10 ; soin et guérison d'un critique en une seule commande annulable. */
    applyRegeneration(participantId, roll, options = {}) {
      const participant = combat.participants.get(participantId);
      if (!hasRegeneration(participant)) return { ok: false, reason: 'no-regeneration', message: 'Ce participant n’a pas le Trait Régénération.' };
      const plan = planRegeneration(participant, { roll, fireWounds: options.fireWounds, fireCriticalIds: options.fireCriticalIds });
      if (!plan.available) return { ok: false, reason: 'refused', message: plan.unresolved.join(' ') };
      const amount = plan.heal?.amount ?? 0;
      let healed = 0;
      const result = api.executeCommand('regeneration', draft => {
        const target = (draft.combat?.participants || []).find(item => item.id === participantId);
        if (!target) throw new TypeError('Participant introuvable');
        const receipt = healV5Wounds(target, amount);
        healed = receipt.hpDelta ?? 0;
        const next = plan.criticalHeal
          ? healRegeneratedCritical(receipt.participant, plan.criticalHeal.id)
          : receipt.participant;
        return { ...draft,
          combat: { ...draft.combat, participants: draft.combat.participants.map(item => (item.id === participantId ? next : item)) },
          log: [{ id: uid(), kind: 'effect', actorId: participantId, targetId: participantId,
            text: `${target.name} · Régénération (d10 ${roll}) : ${healed} Blessure(s) regagnée(s)${plan.criticalHeal ? ` · Blessure Critique guérie (${plan.criticalHeal.name || plan.criticalHeal.id})` : ''}`,
            detail: { kind: 'regeneration', roll, healed, criticalHeal: plan.criticalHeal, reminders: plan.reminders } }, ...(draft.log || [])].slice(0, 300) };
      });
      const done = value => ({ ...value, ok: value?.ok !== false, healed, criticalHeal: plan.criticalHeal });
      return typeof result?.then === 'function' ? result.then(done) : done(result);
    },
    /**
     * Trait Peur ou Terreur d'une créature, au contact ou à la vue : pose l'effet en attente du Test de Calme (`fear-of-talent` /
     * `terror-of-talent`) sur la cible désignée, ou sur chaque adversaire actif ; alliés, immunisés et rencontre déjà subie exemptés. Annulable.
     */
    applyCreaturePsychology(sourceId, key, options = {}) {
      const source = combat.participants.get(sourceId);
      const label = key === 'fear' ? 'Peur' : 'Terreur';
      if (!['fear', 'terror'].includes(key) || !psychologyTraits(source).some(trait => trait.key === key)) return { ok: false, reason: 'no-trait', message: `Ce participant n’a pas le Trait ${label}.` };
      const envelope = currentEnvelope();
      const encounterId = v5StoreActionClock(envelope).encounterId || 'default-encounter';
      const active = (envelope.combat?.participants || []).filter(item => item.zone === 'active' && item.id !== sourceId);
      const targets = options.targetId ? active.filter(item => item.id === options.targetId) : active.filter(item => item.camp !== source.camp);
      const additions = new Map();
      const blocked = [];
      for (const target of targets) {
        const plan = planPsychology(source, key, { target, encounterId });
        if (!plan.available) blocked.push(...plan.unresolved);
        else if (plan.states.length) additions.set(target.id, plan.states);
      }
      if (!additions.size) return { ok: false, reason: 'no-target', message: [...new Set(blocked)].join(' ') || `${label} : aucune cible à affecter (alliée, immunisée ou rencontre déjà subie).` };
      const names = targets.filter(item => additions.has(item.id)).map(item => item.name || item.id);
      const result = api.executeCommand('creature-psychology', draft => ({ ...draft,
        combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => (additions.has(item.id) ? loseMomentumUnderFear({ ...item, states: [...(item.states || []), ...additions.get(item.id)] }) : item)) },
        log: [{ id: uid(), kind: 'effect', actorId: sourceId, targetId: options.targetId || null,
          text: `${source.name} · ${label} : Test de Calme demandé à ${names.join(', ')}`,
          detail: { kind: 'creature-psychology', key, targetIds: [...additions.keys()] } }, ...(draft.log || [])].slice(0, 300) }));
      const done = value => ({ ...value, ok: value?.ok !== false, targetIds: [...additions.keys()] });
      return typeof result?.then === 'function' ? result.then(done) : done(result);
    },
    /**
     * Nuée en fin de Round : chaque adversaire engagé (désigné par le MJ, le moteur ne suit pas l'engagement) perd 1 Blessure directe
     * (livre de base, Traits de créature, Swarm). Une seule commande annulable.
     */
    applySwarmEndOfRound(swarmId, engagedIds = []) {
      const swarm = combat.participants.get(swarmId);
      const plan = planSwarm(swarm);
      if (!plan.available) return { ok: false, reason: 'no-swarm', message: 'Ce participant n’a pas le Trait Nuée.' };
      const ids = [...new Set(engagedIds)].filter(id => id !== swarmId && combat.participants.get(id)?.zone === 'active');
      if (!ids.length) return { ok: false, reason: 'no-target', message: 'Nuée : désignez au moins un adversaire engagé.' };
      const amount = plan.endOfRound.amount;
      const result = api.executeCommand('swarm-end-of-round', draft => ({ ...draft,
        combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => (ids.includes(item.id) ? momentumAfterChange(item, { ...item, hp: Math.max(0, (Number(item.hp) || 0) - amount) }) : item)) },
        log: [{ id: uid(), kind: 'effect', actorId: swarmId, targetId: null,
          text: `${swarm.name} · Nuée, fin de Round : ${amount} Blessure(s) à ${ids.map(id => combat.participants.get(id).name || id).join(', ')}`,
          detail: { kind: 'swarm-end-of-round', targetIds: ids, amount } }, ...(draft.log || [])].slice(0, 300) }));
      const done = value => ({ ...value, ok: value?.ok !== false, targetIds: ids });
      return typeof result?.then === 'function' ? result.then(done) : done(result);
    },
    /** Venin : une Blessure infligée par le porteur empoisonne la cible (difficulté de récupération imprimée sur le Trait, sinon refus). Annulable. */
    applyCreatureVenom(sourceId, targetId) {
      const source = combat.participants.get(sourceId);
      const target = combat.participants.get(targetId);
      const plan = planStateOnWound(source, 'venom');
      if (plan.unresolved.some(text => /absent du participant/.test(text))) return { ok: false, reason: 'no-trait', message: 'Ce participant n’a pas le Trait Venin.' };
      if (!plan.available) return { ok: false, reason: 'refused', message: plan.unresolved.join(' ') };
      if (!target || target.id === sourceId) return { ok: false, reason: 'no-target', message: 'Venin : désignez la cible blessée.' };
      const difficulty = plan.effects[0].recoveryDifficulty;
      // Un homoncule n'est empoisonné que par un porteur de Venin magique.
      const allowed = previewFamiliarCondition(target, 'Empoisonné', { magical: attacksAreMagical(source) });
      if (!allowed.ok) return { ok: false, reason: 'familiar-condition', message: allowed.receipt.message, receipt: allowed.receipt };
      const receipt = acquireV5Conditions(target, [{ name: 'Empoisonné', level: 1, source: { kind: 'creature-venom', sourceId, difficulty } }], { round: combat.round });
      if (!receipt.acquiredInstances) return { ok: false, reason: 'ignored', message: [...receipt.reminders, 'Venin : aucun effet (immunité ou état déjà présent).'].join(' ') };
      const result = api.executeCommand('creature-venom', draft => ({ ...draft,
        combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => (item.id === targetId ? receipt.participant : item)) },
        log: [{ id: uid(), kind: 'effect', actorId: sourceId, targetId,
          text: `${source.name} · Venin (${difficulty}) : ${target.name} est Empoisonné`,
          detail: { kind: 'creature-venom', difficulty } }, ...(draft.log || [])].slice(0, 300) }));
      const done = value => ({ ...value, ok: value?.ok !== false, reminders: receipt.reminders });
      return typeof result?.then === 'function' ? result.then(done) : done(result);
    },
    /** Plusieurs têtes : état d'une tête (Blessure Critique à la tête, guérison), posé par le MJ ; le registre est gardé dans `extensions.v5.heads`. */
    setHeadState(participantId, headId, state) {
      const participant = combat.participants.get(participantId);
      if (!hasManyHeads(participant)) return { ok: false, reason: 'no-heads', message: 'Ce participant n’a pas le Trait Plusieurs têtes.' };
      if (!HEAD_STATES.includes(state)) return { ok: false, reason: 'bad-state', message: 'État de tête inconnu.' };
      const registry = headRegistryOf(participant);
      const next = state === 'healthy' ? restoreHead(registry, headId) : applyHeadCritical(participant, registry, state, headId);
      if (next.unresolved?.length) return { ok: false, reason: 'refused', message: next.unresolved.join(' ') };
      const heads = state === 'healthy' ? next : next.registry;
      const result = api.executeCommand('set-head-state', draft => ({ ...draft, combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => (item.id === participantId ? withV5(item, v5 => ({ ...v5, heads })) : item)) } }));
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true })) : { ...result, ok: true };
    },
    /** Slann : à bord du palanquin ou au sol (−3 aux Tests d'incantation et de Focalisation tant qu'il est au sol). Annulable. */
    setSlannAboard(participantId, aboard) {
      if (!isSlann(combat.participants.get(participantId))) return { ok: false, reason: 'not-slann', message: 'Réservé aux profils de Slann.' };
      const result = api.executeCommand('set-slann-aboard', draft => ({ ...draft, combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => (item.id === participantId ? withV5(item, v5 => ({ ...v5, slann: { ...(v5.slann || {}), aboard: aboard !== false } })) : item)) } }));
      return typeof result?.then === 'function' ? result.then(done => ({ ...done, ok: true })) : { ...result, ok: true };
    },
    /** Contemplation slann : le MJ saisit les DR du Test de Perception (+0 réussi ou −0 échec marginal pour un zéro) ; la table donne l'état (Brume de pensée : deux Exténué posés ; Détaché : Stupide en rappel). Annulable. */
    applySlannContemplation(participantId, sl, options = {}) {
      const slann = combat.participants.get(participantId);
      const plan = contemplationOutcome(slann, sl, options);
      if (!plan.available) return { ok: false, reason: 'refused', message: plan.unresolved.join(' ') };
      // Stupide (Détaché) est une psychologie, pas un État du moteur : il reste dans le rappel du journal.
      const adds = plan.conditions.filter(row => row.name === 'Fatigued').map(row => ({ name: 'Exténué', level: row.count || 1, source: { kind: 'slann-contemplation' } }));
      const receipt = adds.length ? acquireV5Conditions(slann, adds, { round: combat.round }) : null;
      const result = api.executeCommand('slann-contemplation', draft => ({ ...draft,
        combat: { ...draft.combat, participants: (draft.combat?.participants || []).map(item => (item.id === participantId && receipt ? receipt.participant : item)) },
        log: [{ id: uid(), kind: 'effect', actorId: participantId, targetId: participantId,
          text: `${slann.name} · Contemplation (DR ${plan.receipt.zero ? (plan.receipt.zero === 'success' ? '+0' : '−0') : sl}) : ${plan.reminders.join(' ')}`,
          detail: { kind: 'slann-contemplation', sl: plan.receipt.sl, zero: plan.receipt.zero, outcome: plan.outcome } }, ...(draft.log || [])].slice(0, 300) }));
      const done = value => ({ ...value, ok: value?.ok !== false, outcome: plan.outcome, reminders: [...plan.reminders, ...(receipt?.reminders || [])] });
      return typeof result?.then === 'function' ? result.then(done) : done(result);
    },
    listPersistentCharacters() { return cloneValue(persistentCharacters); },
    savePersistentCharacter(input) {
      const character = cloneValue(input || {});
      if (!character.id) character.id = uid();
      return api.executeCommand('save-persistent-character', draft => ({ ...draft, persistentCharacters: [...(draft.persistentCharacters || []).filter(item => item.id !== character.id), character] }));
    },
    /** Supprimer un personnage suivi archive ses suivis ouverts (CA39) ; `previewFollowedCharacterRemoval` en donne le nombre. */
    previewFollowedCharacterRemoval(id) {
      return { archived: planFollowedCharacterRemoval(currentEnvelope(), id).archived.length };
    },
    deletePersistentCharacter(id) {
      return api.executeCommand('delete-persistent-character', draft => {
        const plan = planFollowedCharacterRemoval(draft, id);
        if (!plan.archived.length) return plan.envelope;
        const name = (draft.persistentCharacters || []).find(item => item.id === id)?.name || 'Personnage';
        return { ...plan.envelope, log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `${name} supprimé : ${plan.archived.length} suivi(s) archivé(s).` }, ...(plan.envelope.log || [])].slice(0, 300) };
      });
    },
    /** Sujets soignables : participants du combat, puis personnages suivis hors rencontre (`offEncounter`). */
    listAftermathSubjects() {
      const present = api.listParticipants();
      const ids = new Set(present.map(row => row.id));
      return cloneValue([...present, ...aftermathSubjects(currentEnvelope()).filter(row => !ids.has(row.id)).map(row => ({ ...row, offEncounter: true }))]);
    },
    /** Personnages suivis avec leur situation : `combat`, `suspendue` (consultation seule) ou `suivi` (hors rencontre). */
    listFollowedCharacters() {
      return cloneValue(followedCharacters(currentEnvelope()).map(row => ({ id: row.id, name: row.character.name || row.subject.name || '', where: row.where, subjectId: row.subjectId, hp: row.subject.hp, maxHp: row.subject.maxHp })));
    },
    /** Fiches portées par plusieurs personnages suivis (CA38) : le MJ choisit lequel garder. */
    listFollowedCharacterConflicts() { return followedCharacterConflicts(currentEnvelope()); },
    resolveFollowedCharacterConflict({ keepId } = {}) {
      return api.executeCommand('resolve-followed-character-conflict', draft => {
        const conflict = followedCharacterConflicts(draft).find(row => row.characters.some(item => item.id === keepId));
        if (!conflict) throw Object.assign(new Error('Ce personnage n’est plus en double.'), { userFacing: true });
        let next = draft, archived = 0;
        for (const other of conflict.characters.filter(item => item.id !== keepId)) {
          const plan = planFollowedCharacterRemoval(next, other.id);
          next = plan.envelope; archived += plan.archived.length;
        }
        const kept = conflict.characters.find(item => item.id === keepId);
        return { ...next, log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Personnage suivi gardé : ${kept.name}. Doublon(s) supprimé(s)${archived ? `, ${archived} suivi(s) archivé(s)` : ''}.` }, ...(next.log || [])].slice(0, 300) };
      });
    },
    /** Nom stable d'une ligne du registre (CA2 à CA4). */
    getAftermathRowLabel(row) { return aftermathRowLabel(currentEnvelope(), row); },
    getAftermathSubjectPlace(participantId) { return aftermathPlaceOf(currentEnvelope(), participantId); },
    getActiveScene() { return cloneValue(activeScene); },
    listSuspendedScenes() { return cloneValue(suspendedScenes); },
    launchEncounter(idOrEncounter) {
      const encounter = typeof idOrEncounter === 'string' ? encounters.find(item => item.id === idOrEncounter) : idOrEncounter;
      if (!encounter) throw new Error('Rencontre introuvable');
      // Une scène lancée est un combat neuf : la preuve d'initiative d'un combat précédent ne la suit pas (11/12/2026).
      return api.executeCommand('launch-encounter', draft => ({
        ...draft,
        extensions: withoutCombatInitiativeResolution(draft.extensions),
        activeScene: freshScene(launchEncounter(encounter, { profiles: draft.reserve || [], persistentCharacters: draft.persistentCharacters || [], activeScene: draft.activeScene || null })),
        encounters: (draft.encounters || []).map(item => item.id === encounter.id ? { ...item, status: 'active' } : item)
      }));
    },
    // Remet le combat à son départ en une commande annulable : relance de la rencontre d'origine
    // (scène active), ou PV au maximum et états vidés (combat monté sans rencontre).
    restartCombat() {
      const scene = activeScene?.status === 'active' ? activeScene : null;
      const missing = () => new Error('Rencontre d’origine introuvable : supprimez le combat associé, puis relancez une rencontre.');
      const empty = () => new Error('La rencontre n’a plus aucun combattant : complétez sa composition avant de recommencer.');
      const source = scene ? encounters.find(item => item.id === scene.encounterId) : null;
      if (scene && !source) throw missing();
      if (scene && !(source.entries || []).length) throw empty();
      if (!scene && !combat.participants.size) throw new Error('Aucun combat à recommencer');
      // Le Round 0 recommence : son quota d'attaques gratuites (Tour « :0:pre-combat ») est remis à zéro.
      const freshV5 = draft => {
        const v5 = freshCombatScopedV5(draft.extensions?.v5), ledger = v5.actionLedger;
        return { ...v5, ...(ledger ? { actionLedger: { ...ledger, quotaUsage: (ledger.quotaUsage || []).filter(row => !String(row.scopeKey || '').includes(':0:pre-combat')) } } : {}) };
      };
      const withoutGrapples=participant=>{
        const updated={...participant,states:[]},extensions={...(updated.extensions||{})},v5={...(extensions.v5||{})};
        delete v5.grapples;
        extensions.v5=v5;
        updated.extensions=extensions;
        return updated;
      };
      const withoutPaviseDeployments=participant=>{
        const updated={...participant},extensions={...(updated.extensions||{})},v5={...(extensions.v5||{})};
        delete v5.paviseDeploymentByItemId;
        extensions.v5=v5;
        updated.extensions=extensions;
        return updated;
      };
      return api.executeCommand('restart-combat', initial => {
        const draft = initial;
        const current = draft.activeScene?.status === 'active' ? draft.activeScene : null;
        if (!current) {
          return {
            ...draft,
            extensions: { ...(draft.extensions || {}), v5: freshV5(draft) },
            combat: {
              ...draft.combat, round: 0, currentActorId: null,
              participants: (draft.combat?.participants || []).map(item => (withMomentum(withoutPaviseDeployments(withoutGrapples(restartedParticipant({ ...item, hp: item.maxHp ?? item.hp }))), false)))
            },
            log: [{ id: uid(), ts: Date.now(), kind: 'management', text: 'Combat recommencé : PV remis au maximum.' }, ...(draft.log || [])].slice(0, 300)
          };
        }
        const encounter = (draft.encounters || []).find(item => item.id === current.encounterId);
        if (!encounter) throw missing();
        if (!(encounter.entries || []).length) throw empty();
        const launched = freshScene(launchEncounter(encounter, { profiles: draft.reserve || [], persistentCharacters: draft.persistentCharacters || [], activeScene: null }));
        // G11 (contrat §7, décision du MJ du 24/11/2026) : les participants recréés reprennent le `ref` de carte de la scène vivante.
        launched.participants=carryMapRefs(current.participants||[],launched.participants||[]);
        launched.participants=(launched.participants||[]).map(withoutPaviseDeployments);
        const resetV5=freshV5(draft);
        const nextScene = { ...launched, participants:(launched.participants||[]).map(withoutGrapples), id: current.id, startedAt: current.startedAt,
          extensions:{...(launched.extensions||{}),v5:{...(launched.extensions?.v5||{}),combatScopeId:resetV5.combatScopeId}} };
        const oldIds = new Set((current.participants || []).map(item => item?.id).filter(Boolean));
        return {
          ...draft,
          extensions: { ...(draft.extensions || {}), v5: resetV5 },
          activeScene: nextScene,
          // Départ : ordre d'initiative, donc mode automatique même si la piste avait été réordonnée à la main.
          combat: { ...draft.combat, round: 0, currentActorId: null, order: [...nextScene.order], participants: cloneValue(nextScene.participants), orderMode: ORDER_MODES.AUTOMATIC },
          diceLines: (draft.diceLines || []).filter(line => !oldIds.has(line.participantId)).map(line => oldIds.has(line.targetId) ? { ...line, targetId: null } : line),
          reminderChoices: (draft.reminderChoices || []).filter(choice => !String(choice.id || '').startsWith(`${current.id}:`)),
          log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Combat « ${nextScene.title} » recommencé : retour au lancement.` }, ...(draft.log || [])].slice(0, 300)
        };
      });
    },
    addImprovisedParticipant(participant) {
      if (!activeScene) throw new Error('Aucune scène active');
      return api.executeCommand('add-improvised-participant', draft => ({ ...draft, activeScene: addImprovisedParticipant(draft.activeScene, participant) }));
    },
    suspendActiveScene() {
      if (!activeScene) throw new Error('Aucune scène active');
      return api.executeCommand('suspend-scene', draft => {
        // Les opportunités de réaction fermées et le tour avancé rangé dans la scène priment sur l'enveloppe d'origine.
        const closed = closeV5ReactionOpportunities(draft);
        const extensions = withoutCombatInitiativeResolution(closed.extensions);
        if (extensions.v5 && 'advancedTurn' in extensions.v5) {
          const { advancedTurn, ...v5SansTourAvance } = extensions.v5;
          extensions.v5 = v5SansTourAvance;
        }
        return {
          ...closed, activeScene: null, extensions,
          suspendedScenes: [...(draft.suspendedScenes || []), suspendScene({ ...draft.activeScene, participants: (draft.activeScene.participants || []).map(participant => withMomentum(participant, false)), extensions: sceneInitiativeProof(draft) })],
          combat: { ...draft.combat, round: 0, currentActorId: null, order: [], participants: [] },
          encounters: (draft.encounters || []).map(item => item.id === draft.activeScene.encounterId ? { ...item, status: 'suspended' } : item)
        };
      });
    },
    /**
     * Ferme une scène dont la rencontre n'existe plus — le seul chemin qui relâche une scène sans
     * passer par la carte de sa rencontre (impasse du 19/11/2026, cf. `orphanScenes`).
     *
     * ⛔ Refuse toute scène encore rattachée à une rencontre, et c'est LA garantie de ce chemin : il
     * ne peut pas servir à jeter un combat que le MJ retrouverait autrement. Sans ce refus, on aurait
     * ajouté une deuxième façon de perdre une scène vivante pour en réparer une morte.
     *
     * Le ménage est celui de `deleteEncounter` : journal de la rencontre purgé, combat remis à zéro.
     */
    discardOrphanScene(sceneId) {
      if (!canMutate()) return false;
      return api.executeCommand('discard-orphan-scene', draft => {
        const known = new Set((draft.encounters || []).map(item => item?.id).filter(Boolean));
        const orpheline = scene => Boolean(scene?.id) && scene.id === sceneId && !known.has(scene.encounterId);
        const retireActive = orpheline(draft.activeScene);
        const suspendues = (draft.suspendedScenes || []).filter(orpheline);
        if (!retireActive && !suspendues.length) {
          throw new Error('Scène introuvable, ou rattachée à une rencontre : rien n’a été écarté.');
        }
        const encounterId = (retireActive ? draft.activeScene : suspendues[0]).encounterId;
        const purged = typeof encounterId === 'string' && encounterId.trim()
          ? purgeEncounterJournal(draft, encounterJournalScope(draft, encounterId))
          : draft;
        // ⛔ Pas de remise à zéro du combat ici, et c'est MESURÉ, pas supposé : la scène active
        // relâchée, le miroir scène→combat le vide déjà (participants et round à zéro). La ligne
        // qu'on écrirait par prudence ne change rien — vérifié en la retirant — et deux chemins
        // vers la même donnée finissent toujours par diverger.
        return {
          ...purged,
          activeScene: retireActive ? null : purged.activeScene,
          suspendedScenes: (purged.suspendedScenes || []).filter(scene => !orpheline(scene))
        };
      });
    },
    resumeScene(id) {
      const scene = suspendedScenes.find(item => item.id === id);
      if (!scene) throw new Error('Scène suspendue introuvable');
      return api.executeCommand('resume-scene', draft => {
        const v5={...(draft.extensions?.v5||{})},proof=scene.extensions?.v5?.combatInitiativeResolution,sceneAdvancedTurn=scene.extensions?.v5?.advancedTurn;
        if(scene.extensions?.v5?.combatScopeId)v5.combatScopeId=scene.extensions.v5.combatScopeId;
        else delete v5.combatScopeId;
        if(sceneAdvancedTurn)v5.advancedTurn=cloneValue(sceneAdvancedTurn);
        else delete v5.advancedTurn;
        if(proof){
          v5.combatInitiativeInitialized=true;
          v5.combatInitiativeResolution=proof;
        }
        else {
          delete v5.combatInitiativeInitialized;
          delete v5.combatInitiativeResolution;
          delete v5.orderRound;
        }
        return {
          ...draft,
          extensions:{...(draft.extensions||{}),v5},
          activeScene: resumeScene(scene, { activeScene: draft.activeScene || null }),
          suspendedScenes: (draft.suspendedScenes || []).filter(item => item.id !== id),
          encounters: (draft.encounters || []).map(item => item.id === scene.encounterId ? { ...item, status: 'active' } : item)
        };
      });
    },
    getReactionOpportunities(actorId) {
      const envelope = currentEnvelope();
      return listV5ReactionOpportunities(envelope, actorId, { clock: v5StoreActionClock(envelope) });
    },
  };

  Object.assign(api, createEngagementsApi({ api, currentEnvelope }));
  Object.assign(api, createOptionalTraitsApi({ api, currentEnvelope }));
  Object.assign(api, createTraitButtonsApi({ api, currentEnvelope }));
  Object.assign(api, createCommandIntimidateApi({ api, currentEnvelope }));
  Object.assign(api, createDeathEffectsApi({ api, currentEnvelope, removeParticipantsFromDraft }));
  Object.assign(api, createV5CombatActionsApi({ api, currentEnvelope, issuedBrokenEscapePreviews, issuedPaviseDeploymentPreviews, declaredFleeEngaged }), {
    previewResolution(input = {}) {
      const snapshot=currentEnvelope();
      input=structuredClone(input);
      if(input.reactionId&&!input.v5?.reactionId)input.v5={...(input.v5||{}),reactionId:input.reactionId};
      const actorForAction=snapshot.combat?.participants?.find(row=>row.id===(input.actorId||input.actor?.id));
      const grappleGate=grappleTurnGateBlock(snapshot,input,actorForAction);
      if(grappleGate)return {...grappleGate,baseRevision:localRevision,input:structuredClone(input)};
      // A named target that is no longer in the encounter must be refused, not crash the test builder.
      if(input.targetId&&!input.target&&!snapshot.combat?.participants?.some(row=>row.id===input.targetId))return {ready:false,status:'requires-input',code:'TARGET_NOT_FOUND',error:'Cible introuvable : elle a quitté la rencontre.',unresolved:['Cible introuvable : elle a quitté la rencontre.'],baseRevision:localRevision,input:structuredClone(input)};
      if(input.v5?.context?.trip===true){
        const context=input.v5.context,actor=snapshot.combat?.participants?.find(row=>row.id===(input.actorId||input.actor?.id)),target=snapshot.combat?.participants?.find(row=>row.id===(input.targetId||input.target?.id)),clock=v5StoreActionClock(snapshot),primary=(snapshot.extensions?.v5?.standardTurnActions||[]).find(row=>row.actionId===context.tripPrimaryResolutionId&&row.actorId===actor?.id&&row.targetId===target?.id&&row.hit===true&&row.actionType==='attack'&&row.turnId===clock.turnId&&row.encounterId===clock.encounterId),skill=target?.skills?.find(row=>row.id===context.athleticsSkillId&&/athlet/i.test(String(row.name||row.nom||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''))),knownSkill=Number(skill?.total??skill?.value),declaredSkill=Number(context.athleticsScore),force=Number(actor?.caracs?.F),declaredForce=Number(context.forceScore);
        const athleticsScore=Number.isFinite(knownSkill)?knownSkill:context.athleticsScoreConfirmed===true&&Number.isFinite(declaredSkill)?declaredSkill:null,forceScore=Number.isFinite(force)?force:context.forceScoreConfirmed===true&&Number.isFinite(declaredForce)?declaredForce:null;
        const missing=[];
        if(!actor||!target)missing.push('Choisir l’attaquant et la cible du Croche-pied.');
        if(!primary)missing.push('Croche-pied : une touche appliquée de cet attaquant sur cette cible pendant ce Tour est requise.');else if(!primary.qualityIds?.includes('croche-pied'))missing.push('Croche-pied : l’attaque appliquée doit provenir d’une arme portant l’atout Croche-pied.');
        if((snapshot.extensions?.v5?.combatActions?.trippedResolutionIds||[]).includes(context.tripPrimaryResolutionId))missing.push('Croche-pied : cette touche a déjà été utilisée.');
        if(forceScore===null)missing.push('Croche-pied : Force absente ; confirmer la caractéristique du MJ.');
        if(athleticsScore===null)missing.push('Croche-pied : Athlétisme absent ; confirmer le score de la cible par le MJ.');
        if(missing.length)return {ready:false,status:'requires-input',error:missing[0],unresolved:missing,baseRevision:localRevision,input};
        input.action={...(input.action||{}),type:'opposition',attr:'F',base:forceScore,label:'Force',extensions:{...(input.action?.extensions||{}),fiche:{...(input.action?.extensions?.fiche||{}),skillId:null}}};
        input.defense={...(input.defense||{}),base:athleticsScore,label:'Athlétisme',v5:{...(input.defense?.v5||{}),kind:'test',context:{...(input.defense?.v5?.context||{}),...(skill?.id?{skillId:skill.id}:{})}}};
        input.v5={...input.v5,kind:'test',context:{...input.v5.context,isAction:false},costs:[...(input.v5.costs||[]).filter(row=>row.id!=='combat:trip:momentum'),{id:'combat:trip:momentum',resource:'momentum',amount:1}]};
      }
      if(isFleeFreeAttack(input)){
        const refusal=fleeFreeAttackInputRefusal(snapshot,input,declaredFleeEngagedIds(declaredFleeEngaged,snapshot,input.targetId||input.target?.id));
        if(refusal)return {ready:false,status:'requires-input',error:refusal,unresolved:[refusal],baseRevision:localRevision,input:structuredClone(input)};
        input=withFleeFreeAttackCosts(input);
      }
      const reactionCandidate=Boolean(input.v5?.reactionId||input.reactionId),ordinaryIntent=!reactionCandidate&&(isV5ActionUse(null,input)||['attack','attaque'].includes(input.action?.type)),freeAttackCandidate=input.v5?.extraAttack===true&&['divine-free-attack','reaction-strike','glorious-demise','frenzy',FLEE_FREE_ATTACK].includes(input.v5?.context?.freeAttackTalent);
      if(ordinaryIntent&&!freeAttackCandidate){
        const block=ordinaryActionAfterCombatActionBlock(snapshot,actorForAction?.id);
        if(block)return {...block,baseRevision:localRevision,input:structuredClone(input)};
      }
      const combatAction=combatActionState(snapshot).byActorId?.[actorForAction?.id],clockNow=v5StoreActionClock(snapshot),activeCombatAction=combatAction&&combatAction.encounterId===clockNow.encounterId&&(combatAction.kind==='aim'||combatAction.turnId===clockNow.turnId)?combatAction:null;
      if(['attack','attaque'].includes(String(input.action?.type||'').toLocaleLowerCase())&&actorForAction?.id&&clockNow.turnId&&clockNow.encounterId){
        const weaponId=input.action?.extensions?.fiche?.equipmentId||input.action?.extensions?.equipment?.id;
        const salvoPriorShots=(snapshot.extensions?.v5?.standardTurnActions||[]).filter(row=>row.actorId===actorForAction.id&&row.weaponId===weaponId&&row.encounterId===clockNow.encounterId&&row.turnId===clockNow.turnId&&row.kind==='action'&&row.actionType==='attack').length;
        input.v5={...(input.v5||{}),context:{...(input.v5?.context||{}),salvoPriorShotsThisTurn:salvoPriorShots}};
      }
      if(input.v5?.context)delete input.v5.context.aimedTargetId;
      if(activeCombatAction?.kind==='aim'&&input.v5?.kind==='ranged'&&input.targetId===activeCombatAction.targetId&&(activeCombatAction.weaponId?input.action?.extensions?.fiche?.equipmentId===activeCombatAction.weaponId:String(input.action?.name||input.action?.nom||input.action?.note||'').trim().toLowerCase()===String(activeCombatAction.weaponName||'').trim().toLowerCase())){input.v5={...input.v5,context:{...(input.v5.context||{}),aimedTargetId:activeCombatAction.targetId}};}
      const movement=combatActionState(snapshot).movementByActorId?.[actorForAction?.id];
      if(movement&&movement.turnId===clockNow.turnId&&movement.encounterId===clockNow.encounterId&&input.v5?.kind==='ranged')input.v5={...input.v5,context:{...(input.v5.context||{}),movedBeforeRangedAttack:true}};
      const defenseId=input.targetId||input.defense?.actorId,defensive=combatActionState(snapshot).byActorId?.[defenseId];
      if(defensive?.kind==='defensive'&&defensive.encounterId===clockNow.encounterId){
        const skillId=input.defense?.extensions?.fiche?.skillId||input.defense?.v5?.context?.skillId;
        if(skillId===defensive.skillId){input.defense={...input.defense,v5:{...(input.defense.v5||{}),context:{...(input.defense.v5?.context||{}),combatDefensiveActionBonus:2}}};}
      }
      if(combatReflexesAlreadyInitialized(snapshot,input))return {ready:false,status:'requires-input',error:combatReflexesAlreadyDeterminedMessage,unresolved:[combatReflexesAlreadyDeterminedMessage],baseRevision:localRevision,input:structuredClone(input)};
      let prepared;
      try{prepared=buildV5StoreActionInput(snapshot,input);}catch(error){
        if(!(error instanceof TypeError)||!error.message.startsWith('Seconde arme :'))throw error;
        return {ready:false,status:'requires-input',error:error.message,unresolved:[error.message],baseRevision:localRevision,input};
      }
      const actorId=prepared.actor?.id||prepared.actorId||input.actorId, escape=snapshot.extensions?.v5?.brokenEscape?.byActorId?.[actorId];
      const escapeActor=snapshot.combat?.participants?.find(row=>row.id===actorId);
      const reaction=hasV5ReactionOpportunity(prepared);
      if(!reaction&&!isExplicitV5NonAction(null,input)&&escapeActor?.states?.some(row=>['brise','broken'].includes(String(row.key||row.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()))){
        const visibility=input.brokenEscapeFacts?.visibleToAnyEnemy;
        const blocked=isV5BrokenEscapeActionBlocked(escapeActor,{visibleToAnyEnemy:visibility,sequence:escape});
        if(blocked)return {ready:false,status:'requires-input',error:blocked==='needs-fact'?'Le MJ doit confirmer la visibilité envers tout ennemi.':'Brisé impose Move (Flee), puis Action (Sprint) tant que le personnage reste visible.',needsInput:blocked==='needs-fact'?[{field:'brokenEscapeFacts.visibleToAnyEnemy',label:'Confirmer la visibilité actuelle envers tout ennemi.'}]:[],baseRevision:localRevision,input:structuredClone(input)};
      }
      const classificationBlock=!reaction?brokenEscapeActionClassificationBlock(escapeActor,null,input):null;
      if(classificationBlock)return {...classificationBlock,baseRevision:localRevision,input:structuredClone(input)};
      prepared.prayerSLContext={sceneId:snapshot.activeScene?.status==='active'?snapshot.activeScene.id:null,round:snapshot.combat?.round};
      const actor=snapshot.combat?.participants?.find(row=>row.id===actorId);
      if(actor){
        const needs=prayerCapClockNeeds(actor,snapshot,`combat.participants.${actor.id}`);
        if(needs.length)return {ready:false,status:'requires-input',error:needs[0].message,needsInput:needs,unresolved:needs.map(row=>row.message),baseRevision:localRevision};
      }
      const defenderSkillId=prepared.defense?.extensions?.fiche?.skillId||prepared.defense?.v5?.context?.skillId
        ||input.defense?.extensions?.fiche?.skillId||input.defense?.v5?.context?.skillId;
      if(defenderSkillId==='skill-50_72_69_e8_72_65-base'){
        const defenderId=prepared.target?.id||prepared.targetId||input.targetId;
        const defender=snapshot.combat?.participants?.find(row=>row.id===defenderId);
        if(defender){
          const needs=prayerCapClockNeeds(defender,snapshot,`combat.participants.${defender.id}`);
          if(needs.length)return {ready:false,status:'requires-input',error:needs[0].message,needsInput:needs,unresolved:needs.map(row=>row.message),baseRevision:localRevision};
        }
      }
      const preview=annotateV5StoreActionPreview(buildResolutionPreview(prepared), prepared);
      if(preview.grapple?.link&&clockNow.turnId)preview.grapple.link.createdTurnId=clockNow.turnId;
      if(!reaction&&ordinaryIntent&&!canonicalFreeAttack(preview,input)){
        const block=ordinaryActionAfterCombatActionBlock(snapshot,actorForAction?.id);
        if(block)return {...block,baseRevision:localRevision,input:structuredClone(input)};
      }
      if(!reaction&&isV5ActionUse(preview,input)){
        const actionBlock=brokenEscapeActionBlock(snapshot,actorId);
        if(actionBlock)return {...actionBlock,baseRevision:localRevision,input:structuredClone(input)};
      }
      if(!reaction&&preview.attack===true){
        const actionBlock=brokenEscapeActionBlock(snapshot,actorId);
        if(actionBlock)return {...actionBlock,baseRevision:localRevision,input:structuredClone(input)};
      }
      return {...preview,ready:(preview.unresolved||[]).length===0,input:{...(preview.input||prepared),brokenEscapeFacts:structuredClone(input.brokenEscapeFacts)}};
    },
    previewV5CombatAction(input={}){
      const snapshot=currentEnvelope(),actorId=input.actorId||snapshot.combat?.currentActorId,actor=snapshot.combat?.participants?.find(row=>row.id===actorId),clock=v5StoreActionClock(snapshot);
      const needsInput=[];
      if(!['aim','defensive'].includes(input.kind))needsInput.push('Choisir Visée ou Défensive.');
      if(!actor||actor.zone!=='active'||actorId!==snapshot.combat?.currentActorId)needsInput.push('L’Action doit viser le combattant actif du Tour.');
      let aimWeapon=null;
      let aimWeaponRanged=false;
      if(input.kind==='aim'&&actor){
        aimWeapon=actor.equipment?.find(item=>item.id===input.weaponId&&item.kind==='weapon');
        const label=String(aimWeapon?.category||'')+' '+String(aimWeapon?.name||'');
        aimWeaponRanged=Boolean(aimWeapon&&((String(aimWeapon.range||'').trim())||aimWeapon.ranged===true||/distance|projectile|arc |arbal[eè]te|fronde|armes?.?à.?feu/i.test(label)));
        if(!aimWeapon&&!(typeof input.weaponName==='string'&&input.weaponName.trim()&&input.rangedWeaponConfirmed===true))needsInput.push('Choisir une arme à distance équipée ou déclarer explicitement au MJ la nature et le nom de l’arme.');else if(aimWeapon&&!aimWeaponRanged&&input.rangedWeaponConfirmed!==true)needsInput.push('Confirmer explicitement que l’arme choisie est à distance (portée numérique inconnue).');else if(input.rangedWeaponHeldConfirmed!==true)needsInput.push('Confirmer que l’arme à distance choisie est en main.');
      }
      if(input.kind==='aim'&&!snapshot.combat?.participants?.some(row=>row.id===input.targetId&&row.zone==='active'))needsInput.push('Choisir une cible active pour la Visée.');
      if(input.kind==='defensive'&&(!input.skillId||!actor?.skills?.some(skill=>skill.id===input.skillId)))needsInput.push('Choisir une compétence défensive possédée.');
      const spent=standardV5ActionSpent(snapshot,actorId,clock)||Boolean(combatActionBlock(snapshot,actorId));
      if(spent)needsInput.push('Une Action a déjà été dépensée pendant ce Tour.');
      return {ready:needsInput.length===0,status:needsInput.length?'requires-input':'ready',kind:input.kind,actorId,targetId:input.targetId||null,skillId:input.skillId||null,weaponId:aimWeapon?.id||null,weaponName:aimWeapon?.name||input.weaponName?.trim()||null,rangedWeaponConfirmed:aimWeaponRanged||input.rangedWeaponConfirmed===true,rangedWeaponHeldConfirmed:input.rangedWeaponHeldConfirmed===true,actionId:input.actionId||`combat-action:${actorId}:${clock.turnId}:${input.kind}`,clock,baseRevision:localRevision,needsInput,unresolved:needsInput};
    },
    /**
     * Course signalée par la carte (L6), validée par le MJ : consomme l'Action du Tour du combattant actif. Refus sans
     * rien écrire hors de son Tour ou si l'Action est déjà dépensée. Annulable.
     */
    spendV5RunAction(actorId){
      const check=draft=>{
        const clock=v5StoreActionClock(draft),actor=draft.combat?.participants?.find(row=>row.id===actorId);
        if(!actor||draft.combat?.currentActorId!==actorId||!clock.turnId)return {ok:false,reason:'not-turn',message:'Ce n’est pas le Tour de ce combattant.'};
        if(standardV5ActionSpent(draft,actorId,clock)||combatActionBlock(draft,actorId))return {ok:false,reason:'spent',message:'Une Action a déjà été dépensée pendant ce Tour.'};
        return {ok:true,clock,actor};
      };
      const first=check(currentEnvelope());
      if(!first.ok)return first;
      const saved=api.executeCommand('v5-run-action',draft=>{
        const again=check(draft);
        if(!again.ok)throw Object.assign(new Error(again.message),{userFacing:true});
        recordV5ActionUsage(draft,actorId,`run:${actorId}:${again.clock.turnId}`);
        draft.log=[{id:uid(),ts:Date.now(),kind:'effect',actorId,text:`${again.actor.name} court (Action utilisée)`,detail:{kind:'map-run'}},...(draft.log||[])].slice(0,300);
        return draft;
      });
      return saved&&typeof saved.then==='function'?saved.then(result=>(result?.ok===false?{ok:false,reason:'error',message:result.error}:{ok:true})):{ok:true};
    },
    /**
     * Mouvement du tour annulé sur la carte (`map.turnReset`, contrat §10, version 2 ; E10, CA31). Pour le combattant actif,
     * dans son Tour : rend l'Action si seule la Course signalée par la carte (`v5-run-action`) l'a dépensée, et remet à zéro
     * le déplacement du Tour (déplacement déclaré et quota `system:turn-move`). Une seule commande annulable ; idempotente :
     * rien à rendre ni à remettre à zéro, `{ ok: false, reason: 'nothing' }` sans rien écrire. Hors du Tour : `not-turn`.
     */
    resetV5TurnFromMap(actorId){
      const plan=draft=>{
        const clock=v5StoreActionClock(draft),actor=draft.combat?.participants?.find(row=>row.id===actorId);
        if(!actor||draft.combat?.currentActorId!==actorId||!clock.turnId)return {ok:false,reason:'not-turn',message:'Ce n’est pas le Tour de ce combattant : rien à rendre.'};
        const sameTurn=row=>row?.actorId===actorId&&row.encounterId===clock.encounterId&&row.turnId===clock.turnId;
        const spent=(draft.extensions?.v5?.standardTurnActions||[]).filter(sameTurn),runId=`run:${actorId}:${clock.turnId}`;
        const actionRestored=spent.length>0&&spent.every(row=>row.actionId===runId)&&!combatActionBlock(draft,actorId);
        const movement=combatActionState(draft).movementByActorId?.[actorId],moveKey=JSON.stringify([clock.encounterId,clock.turnId]);
        const declared=Boolean(movement&&movement.turnId===clock.turnId&&movement.encounterId===clock.encounterId);
        const quota=(draft.extensions?.v5?.actionLedger?.quotaUsage||[]).some(row=>row.actorId===actorId&&row.quotaId==='system:turn-move'&&row.scope==='turn'&&row.scopeKey===moveKey);
        if(!actionRestored&&!declared&&!quota)return {ok:false,reason:'nothing',message:`${actor.name} : ni Action de Course ni déplacement à rendre pour ce Tour.`};
        return {ok:true,clock,actor,runId,moveKey,actionRestored,moveReset:declared||quota};
      };
      const first=plan(currentEnvelope());
      if(!first.ok)return first;
      const saved=api.executeCommand('v5-map-turn-reset',draft=>{
        const again=plan(draft);
        if(!again.ok)throw Object.assign(new Error(again.message),{userFacing:true});
        const v5=draft.extensions.v5;
        if(again.actionRestored)v5.standardTurnActions=v5.standardTurnActions.filter(row=>row.actionId!==again.runId);
        const movement=v5.combatActions?.movementByActorId?.[actorId];
        if(movement&&movement.turnId===again.clock.turnId&&movement.encounterId===again.clock.encounterId)delete v5.combatActions.movementByActorId[actorId];
        if(v5.actionLedger?.quotaUsage)v5.actionLedger.quotaUsage=v5.actionLedger.quotaUsage.filter(row=>!(row.actorId===actorId&&row.quotaId==='system:turn-move'&&row.scope==='turn'&&row.scopeKey===again.moveKey));
        const what=[again.actionRestored?'Action rendue':'',again.moveReset?'déplacement remis à zéro':''].filter(Boolean).join(', ');
        draft.log=[{id:uid(),ts:Date.now(),kind:'effect',actorId,text:`${again.actor.name} : mouvement annulé sur la carte (${what})`,detail:{kind:'map-turn-reset'}},...(draft.log||[])].slice(0,300);
        return draft;
      });
      const done={ok:true,actionRestored:first.actionRestored,moveReset:first.moveReset};
      return saved&&typeof saved.then==='function'?saved.then(result=>(result?.ok===false?{ok:false,reason:'error',message:result.error}:done)):done;
    },
    // Faits du Tour affichés par la barre d'actions : déplacement déclaré ce Tour, Visée en cours.
    getV5TurnFacts(actorId){
      const snapshot=currentEnvelope(),clock=v5StoreActionClock(snapshot),actions=combatActionState(snapshot),movement=actions.movementByActorId?.[actorId],aim=actions.byActorId?.[actorId];
      return {moved:Boolean(movement&&movement.turnId===clock.turnId&&movement.encounterId===clock.encounterId),aimTargetId:aim?.kind==='aim'&&aim.encounterId===clock.encounterId?aim.targetId||null:null};
    },
    declareV5CombatMovement(input={}){
      const snapshot=currentEnvelope(),actorId=input.actorId||snapshot.combat?.currentActorId,clock=v5StoreActionClock(snapshot),actor=snapshot.combat?.participants?.find(row=>row.id===actorId);
      if(!actor||actor.zone!=='active'||actorId!==snapshot.combat?.currentActorId)return {status:'blocked',reason:'Le déplacement doit être déclaré pour l’acteur du Tour courant.'};
      const movement=canUseV5Move(actor.extensions?.v5?.combatEffects||[]);
      if(!movement.ready)return {status:'blocked',reason:movement.reason};
      const saved=api.executeCommand('v5-combat-movement-declared',draft=>{
        if(draft.localRevision!==snapshot.localRevision||v5StoreActionClock(draft).turnId!==clock.turnId)throw Object.assign(new Error('Le Tour a changé; redéclarez le déplacement.'),{userFacing:true});
        const live=draft.combat?.participants?.find(row=>row.id===actorId);
        const liveMovement=canUseV5Move(live?.extensions?.v5?.combatEffects||[]);
        if(!liveMovement.ready)throw Object.assign(new Error(liveMovement.reason),{userFacing:true,code:'V5_MOVE_LOST'});
        const root=draft.extensions?.v5||{},state=structuredClone(root.combatActions||{byActorId:{},receipts:[]}),movement={actorId,encounterId:clock.encounterId,turnId:clock.turnId,round:clock.round};
        state.movementByActorId??={};
        state.movementByActorId[actorId]=movement;
        if(state.byActorId?.[actorId]?.kind==='aim')delete state.byActorId[actorId];
        state.receipts=[...(state.receipts||[]),{id:`movement:${actorId}:${clock.turnId}`,kind:'movement-declared',...movement}].slice(-300);
        draft.extensions??={};
        draft.extensions.v5={...root,combatActions:state};
        return draft;
      });
      return saved&&typeof saved.then==='function'?saved.then(result=>result?.ok===false?{status:'error',reason:result.error}:{status:'applied',actorId,clock,persistence:result}):{status:'applied',actorId,clock,persistence:saved};
    },
    applyV5CombatAction(preview){
      const captured=cloneValue(preview),actorId=captured?.actorId,clock=captured?.clock;
      if(!captured?.ready)return Promise.resolve({status:'blocked',reason:'Action spéciale non prête.'});
      let receipt;
      const saved=api.executeCommand('v5-combat-action',draft=>{
        const now=v5StoreActionClock(draft),actor=draft.combat?.participants?.find(row=>row.id===actorId);
        if(draft.localRevision!==captured.baseRevision||now.turnId!==clock.turnId||now.encounterId!==clock.encounterId)throw Object.assign(new Error('Le Tour a changé; recalculez l’Action.'),{userFacing:true});
        if(!actor||draft.combat?.currentActorId!==actorId||standardV5ActionSpent(draft,actorId,now)||combatActionBlock(draft,actorId))throw Object.assign(new Error('Une Action a déjà été dépensée ou le Tour ne correspond plus.'),{userFacing:true});
        const root=draft.extensions?.v5||{},state=structuredClone(root.combatActions||{byActorId:{},receipts:[]});
        state.byActorId??={};
        state.byActorId[actorId]={actorId,kind:captured.kind,targetId:captured.targetId,skillId:captured.skillId,weaponId:captured.weaponId||null,weaponName:captured.weaponName||null,rangedWeaponConfirmed:captured.rangedWeaponConfirmed===true,rangedWeaponHeldConfirmed:captured.rangedWeaponHeldConfirmed===true,turnId:now.turnId,encounterId:now.encounterId,round:now.round,actionId:captured.actionId};
        receipt={id:captured.actionId,kind:captured.kind,actorId,targetId:captured.targetId,skillId:captured.skillId,weaponId:captured.weaponId||null,weaponName:captured.weaponName||null,rangedWeaponConfirmed:captured.rangedWeaponConfirmed===true,rangedWeaponHeldConfirmed:captured.rangedWeaponHeldConfirmed===true,clock:now};
        state.receipts=[...(state.receipts||[]),receipt].slice(-300);
        draft.extensions??={};
        draft.extensions.v5={...root,combatActions:state};
        recordV5ActionUsage(draft,actorId,captured.actionId);
        return draft;
      });
      const finish=result=>result?.ok===false?{status:'error',reason:result.error}:{status:'applied',receipt,persistence:result};
      return saved&&typeof saved.then==='function'?saved.then(finish):Promise.resolve(finish(saved));
    },
    applyResolution(supplied) {
      const preview = cloneValue(supplied);
      const actorId=preview.input?.actor?.id||preview.input?.actorId||preview.actorId||preview.input?.source?.id;
      const snapshot=currentEnvelope(),escapeActor=snapshot.combat?.participants?.find(row=>row.id===actorId),escape=snapshot.extensions?.v5?.brokenEscape?.byActorId?.[actorId];
      const grappleGate=grappleTurnGateBlock(snapshot,preview.input||{},escapeActor);
      if(grappleGate)return Promise.resolve({status:'manual',reason:grappleGate.error,code:grappleGate.code});
      const ordinaryIntent=(isV5ActionUse(preview,preview.input||{})||['attack','attaque'].includes(preview.input?.action?.type))&&!canonicalFreeAttack(preview,preview.input||{});
      if(combatReflexesAlreadyInitialized(snapshot,preview.input||{}))return Promise.resolve({status:'manual',reason:combatReflexesAlreadyDeterminedMessage});
      const guardPrepared=buildV5StoreActionInput(snapshot,preview.input||{}),reaction=hasV5ReactionOpportunity(guardPrepared);
      if(!reaction&&ordinaryIntent){
        const block=ordinaryActionAfterCombatActionBlock(snapshot,actorId);
        if(block)return Promise.resolve({status:'manual',reason:block.error,code:block.code});
      }
      if(!reaction&&!isExplicitV5NonAction(preview,preview.input||{})&&escapeActor?.states?.some(row=>['brise','broken'].includes(String(row.key||row.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()))){
        const blocked=isV5BrokenEscapeActionBlocked(escapeActor,{visibleToAnyEnemy:preview.input?.brokenEscapeFacts?.visibleToAnyEnemy,sequence:escape});
        if(blocked)throw new Error(blocked==='needs-fact'?'Le MJ doit confirmer la visibilité envers tout ennemi.':'Brisé impose Move (Flee), puis Action (Sprint) tant que le personnage reste visible.');
        throwBrokenEscapeActionClassification(brokenEscapeActionClassificationBlock(escapeActor,preview,preview.input||{}));
        if(isV5ActionUse(preview,preview.input||{})){
          const actionBlock=brokenEscapeActionBlock(snapshot,actorId);
          if(actionBlock)throw Object.assign(new Error(actionBlock.error),{userFacing:true,code:actionBlock.code});
        }
      }
      let semanticResult = null;
      const commit = api.executeCommand('apply-resolution', draft => {

        if(combatReflexesAlreadyInitialized(draft,preview.input||{}))throw Object.assign(new Error(combatReflexesAlreadyDeterminedMessage),{code:'RESOLUTION_MANUAL'});

        const commitPrepared=buildV5StoreActionInput(draft,preview.input||{}),commitReaction=hasV5ReactionOpportunity(commitPrepared),commitActor=draft.combat?.participants?.find(row=>row.id===actorId);
        if(!commitReaction&&ordinaryIntent){
          const block=ordinaryActionAfterCombatActionBlock(draft,actorId);
          if(block)throw Object.assign(new Error(block.error),{code:'RESOLUTION_MANUAL'});
        }
        if(!commitReaction)throwBrokenEscapeActionClassification(brokenEscapeActionClassificationBlock(commitActor,preview,preview.input||{}));
        if(!commitReaction&&isV5ActionUse(preview,preview.input||{})){
          const actionBlock=brokenEscapeActionBlock(draft,actorId);
          if(actionBlock)throw Object.assign(new Error(actionBlock.error),{userFacing:true,code:actionBlock.code});
        }
        const fleeFreeAttack=isFleeFreeAttack(preview.input),fleeRefusal=fleeFreeAttack&&fleeFreeAttackInputRefusal(draft,preview.input,declaredFleeEngagedIds(declaredFleeEngaged,draft,preview.input.targetId||preview.input.target?.id));
        if(fleeRefusal)throw Object.assign(new Error(fleeRefusal),{code:'RESOLUTION_MANUAL'});
        let result;
        try { result = applyV5StoreAction(preview, draft, state => applyActionResolution(preview, state)); }
        catch (error) {
          error.code = error.code || 'RESOLUTION_INVALID';
          throw error;
        }
        if (result.status === 'duplicate') {
          const error = new Error('Résultat déjà appliqué');
          error.code = 'RESOLUTION_DUPLICATE';
          throw error;
        }
        if (result.status !== 'applied') {
          const error = new Error(result.reason || 'Résolution périmée');
          error.code = result.status === 'stale' ? 'RESOLUTION_STALE' : 'RESOLUTION_MANUAL';
          throw error;
        }
        const resolvedActorId=preview.input?.actor?.id||preview.input?.actorId;
        result.state.participants = shieldAfterAttack(result.state.participants, preview, draft.combat?.round ?? 0);
        result.resolution = { ...result.resolution, actionCostReceipt: result.actionCostReceipt, talentUsageReceipts: result.talentUsageReceipts };
        semanticResult = result;
        const next=clearV5FortuneAdvantageDeclaration({
          ...v5StoreActionResult(draft, result),
          // Effets de Traits à la blessure (L3) : leurs lignes suivent celle du coup, dans la même commande.
          log: [...cloneValue(preview.traitPlans?.logs || []).reverse(), resolutionLogEntry(preview, result.resolution), ...(draft.log || [])].slice(0, 300)
        },resolvedActorId);
        for (const test of preview.secondaryObstinateTests || []) consumeObstinate(next, findObstinateActor(next, test.participantId), test);
        const exposure = preview.fateAction?.cancelled || preview.fateSurvival ? null : preview.supplementalEquipment?.exposure;
        const exposureTargetId = exposure?.participantId || preview.targetId || preview.input?.target?.id || preview.input?.targetId;
        if (exposure && exposureTargetId) updateCorruptionCopies(next, exposureTargetId, row => {
          const extensions = row.extensions || {}, oldV5 = extensions.v5 || {};
          const id = `${preview.resolutionId}:corruption:${exposure.sourceRuleId}`;
          const pending = oldV5.pendingCorruptionExposures || [];
          if (pending.some(item => item.id === id)) return row;
          row.extensions = { ...extensions, v5: { ...oldV5, pendingCorruptionExposures: [...pending, {
            id, sourceRuleId: exposure.sourceRuleId, source: exposure.source, influence: exposure.influence,
            exposure: 'exposure', difficultyDR: exposure.skillModifier || 0, resolutionId: preview.resolutionId,
            createdAt: Date.now()
          }].slice(-100) } };
          return row;
        });
        if(isV5ActionUse(preview,preview.input||{})&&!commitReaction){
          recordV5ActionUsage(next,resolvedActorId,preview.resolutionId);
          const v5=next.extensions?.v5||{},rows=v5.standardTurnActions||[],weaponId=preview.input?.action?.extensions?.fiche?.equipmentId,qualityIds=(preview.input?.action?.qualities||[]).map(row=>typeof row==='string'?row:row?.id).filter(Boolean);
          next.extensions.v5={...v5,standardTurnActions:rows.map(row=>row.actionId===preview.resolutionId?{...row,targetId:preview.targetId||preview.input?.target?.id||preview.input?.targetId||null,weaponId:weaponId||null,qualityIds:[...new Set(qualityIds)],hit:preview.hit===true,actionType:preview.actionType}:row)};
        }
        const combatRoot=next.extensions?.v5||{},combatState=structuredClone(combatRoot.combatActions||{byActorId:{},receipts:[]}),owned=combatState.byActorId?.[resolvedActorId];
        if(preview.input?.v5?.context?.trip===true){
          const primaryId=preview.input.v5.context.tripPrimaryResolutionId;
          if((combatState.trippedResolutionIds||[]).includes(primaryId))throw Object.assign(new Error('Cette touche a déjà servi pour un Croche-pied.'),{userFacing:true});
          combatState.trippedResolutionIds=[...(combatState.trippedResolutionIds||[]),primaryId].slice(-500);
        }
        if(owned?.kind==='aim'&&(preview.attack===true||preview.input?.v5?.context?.isAction===true||preview.input?.v5?.context?.movedBeforeRangedAttack===true))delete combatState.byActorId[resolvedActorId];
        if(combatState.byActorId?.[actorId]?.kind==='aim'&&preview.input?.v5?.kind==='ranged'&&preview.input?.targetId===combatState.byActorId[actorId].targetId&&preview.attack===true)delete combatState.byActorId[actorId];
        const defendedActorId=preview.targetId||preview.input?.target?.id||preview.input?.targetId;
        if(preview.defenderTest&&combatState.byActorId?.[defendedActorId]?.kind==='aim')delete combatState.byActorId[defendedActorId];
        next.extensions??={};
        next.extensions.v5={...combatRoot,combatActions:combatState};
        engageAfterMeleeAttack(next,preview);
        if(fleeFreeAttack)recordFleeFreeAttack(next,draft.combat.currentActorId,actorId,'played');
        if(!reaction&&!isExplicitV5NonAction(preview,preview.input||{})&&escapeActor?.states?.some(row=>['brise','broken'].includes(String(row.key||row.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())))recordV5EscapeVisibility(next,actorId,preview.input?.brokenEscapeFacts?.visibleToAnyEnemy,preview.resolutionId);
        return next;
      // Résolution réellement appliquée (jamais à l'aperçu, ni en stale, manual, duplicate ou erreur) : `resolution:applied`,
      // une fois, avant `combat` ; la liaison carte en tire `fx.attack` avant le `token.state` du même coup (contrat §9.3).
      }, { onCommitted: () => emitBus('resolution:applied', { ...semanticResult, status: 'applied' }) });
      return Promise.resolve(commit).then(persisted => {
        if (persisted?.ok === false) return { status: 'error', reason: 'Résolution non sauvegardée' };
        return { ...semanticResult, status: 'applied', persistence: persisted };
      }).catch(error => {
        if (error?.code === 'RESOLUTION_DUPLICATE') return { status: 'duplicate', resolution: preview };
        if (error?.code === 'RESOLUTION_STALE') return { status: 'stale', requiresPreview: true };
        if (error?.code === 'RESOLUTION_MANUAL') return { status: 'manual', reason: error.message };
        if (error?.code === 'RESOLUTION_INVALID') return { status: 'error', reason: error.message };
        throw error;
      });
    },
    simulateAction(input = {}) {
      const envelope=currentEnvelope(),sourceState=v5StoreActionState(envelope);
      if(combatReflexesAlreadyInitialized(envelope,input))return {ready:false,status:'requires-input',error:combatReflexesAlreadyDeterminedMessage,sourceState};
      const prepared=buildV5StoreActionInput(envelope,input);
      const owner=prepared.actor?.id||prepared.actorId||input.actorId,person=envelope.combat?.participants?.find(row=>row.id===owner),sequence=envelope.extensions?.v5?.brokenEscape?.byActorId?.[owner];
      const reaction=hasV5ReactionOpportunity(prepared),freeTest=isExplicitV5NonAction(null,input);
      if(isBrokenEscapeActor(person)&&!reaction&&!freeTest){
        const blocked=isV5BrokenEscapeActionBlocked(person,{visibleToAnyEnemy:input.brokenEscapeFacts?.visibleToAnyEnemy,sequence});
        if(blocked)return {ready:false,status:'requires-input',error:blocked==='needs-fact'?'Le MJ doit confirmer la visibilité envers tout ennemi.':'Brisé impose Move (Flee), puis Action (Sprint) tant que le personnage reste visible.',sourceState};
      }
      const classificationBlock=!reaction?brokenEscapeActionClassificationBlock(person,null,input):null;
      if(classificationBlock)return {...classificationBlock,sourceState};
      const simulation = simulateAction(prepared.v5State, prepared);
      if (simulation.preview) simulation.preview = annotateV5StoreActionPreview(simulation.preview, prepared);
      simulation.sourceState = sourceState;
      if(isBrokenEscapeActor(person)&&!reaction&&isV5ActionUse(simulation.preview,input)){
        const actionBlock=brokenEscapeActionBlock(envelope,owner);
        if(actionBlock)return {...actionBlock,mode:'simulation',sourceState,preview:simulation.preview};
      }
      return simulation;
    },
    applySimulation(supplied) {
      const simulation=cloneValue(supplied),input=simulation.preview?.input||{},actorId=input.actor?.id||input.actorId,env=currentEnvelope(),actor=env.combat?.participants?.find(row=>row.id===actorId),sequence=env.extensions?.v5?.brokenEscape?.byActorId?.[actorId];
      if(combatReflexesAlreadyInitialized(env,input))throw Object.assign(new Error(combatReflexesAlreadyDeterminedMessage),{userFacing:true,code:'COMBAT_REFLEXES_ALREADY_DETERMINED'});
      const prepared=buildV5StoreActionInput(env,input),reaction=hasV5ReactionOpportunity(prepared),freeTest=isExplicitV5NonAction(simulation.preview,input);
      if(isBrokenEscapeActor(actor)&&!reaction&&!freeTest){
        const blocked=isV5BrokenEscapeActionBlocked(actor,{visibleToAnyEnemy:input.brokenEscapeFacts?.visibleToAnyEnemy,sequence});
        if(blocked)throw new Error(blocked==='needs-fact'?'Le MJ doit confirmer la visibilité envers tout ennemi.':'Brisé impose Move (Flee), puis Action (Sprint) tant que le personnage reste visible.');
      }
      if(!reaction)throwBrokenEscapeActionClassification(brokenEscapeActionClassificationBlock(actor,simulation.preview,input));
      if(isBrokenEscapeActor(actor)&&!reaction&&isV5ActionUse(simulation.preview,input)){
        const actionBlock=brokenEscapeActionBlock(env,actorId);
        if(actionBlock)throw Object.assign(new Error(actionBlock.error),{userFacing:true,code:actionBlock.code});
      }
      let semanticResult = null;
      // applyActionSimulation has already executed the pure resolution. Passing
      // result.resolution back through applyResolution would apply it twice and
      // immediately report a duplicate. Commit the returned state once through
      // the Store command boundary so it remains undoable and revisioned.
      const commit = api.executeCommand('apply-simulation', draft => {
        const commitPrepared=buildV5StoreActionInput(draft,input),commitReaction=hasV5ReactionOpportunity(commitPrepared),commitActor=draft.combat?.participants?.find(row=>row.id===actorId);
        if(!commitReaction)throwBrokenEscapeActionClassification(brokenEscapeActionClassificationBlock(commitActor,simulation.preview,input));
        if(isBrokenEscapeActor(commitActor)&&!commitReaction&&isV5ActionUse(simulation.preview,input)){
          const actionBlock=brokenEscapeActionBlock(draft,actorId);
          if(actionBlock)throw Object.assign(new Error(actionBlock.error),{userFacing:true,code:actionBlock.code});
        }
        const result = applyV5StoreAction(simulation.preview, draft, state => applyActionSimulation(simulation, state));
        if (result.status === 'duplicate') {
          const error = new Error('Simulation déjà appliquée');
          error.code = 'SIMULATION_DUPLICATE';
          throw error;
        }
        if (result.status !== 'applied') {
          const error = new Error(result.reason || 'Simulation périmée');
          error.code = result.status === 'stale' ? 'SIMULATION_STALE' : 'SIMULATION_INVALID';
          throw error;
        }
        result.state.participants = shieldAfterAttack(result.state.participants, simulation.preview, draft.combat?.round ?? 0);
        result.resolution = { ...result.resolution, actionCostReceipt: result.actionCostReceipt, talentUsageReceipts: result.talentUsageReceipts };
        semanticResult = result;
        const next=clearV5FortuneAdvantageDeclaration({
          ...v5StoreActionResult(draft, result),
          log: [resolutionLogEntry(simulation.preview, result.resolution), ...(draft.log || [])].slice(0, 300)
        },actorId);
        for (const test of simulation.preview.secondaryObstinateTests || []) consumeObstinate(next, findObstinateActor(next, test.participantId), test);
        if(isV5ActionUse(simulation.preview,input)&&!commitReaction)recordV5ActionUsage(next,actorId,simulation.preview.resolutionId);
        if(isBrokenEscapeActor(commitActor))recordV5EscapeVisibility(next,actorId,input.brokenEscapeFacts?.visibleToAnyEnemy,simulation.preview.resolutionId);
        engageAfterMeleeAttack(next,simulation.preview);
        return next;
      });
      return Promise.resolve(commit).then(persisted => {
        if (persisted?.ok === false) return { status: 'error', reason: 'Simulation non sauvegardée' };
        return { ...semanticResult, status: 'applied', persistence: persisted };
      }).catch(error => {
        if (error?.code === 'SIMULATION_DUPLICATE') return { status: 'duplicate', simulation };
        if (error?.code === 'SIMULATION_STALE') return { status: 'stale', requiresPreview: true };
        if (error?.code === 'SIMULATION_INVALID') return { status: 'error', reason: error.message };
        throw error;
      });
    },    getSimulationState() {
      return v5StoreActionState(currentEnvelope());
    },
    discardSimulation(simulation) { return discardSimulation(simulation); },
    previewChannelling(input = {}) {
      const actorId = input.actorId || input.actor?.id || combat.currentActorId;
      const blocked=combatActionBlock(currentEnvelope(),actorId);
      if(blocked)return {...blocked,allowed:false,unresolved:[blocked.error]};
      const participant = (combat.participants.get(actorId)) || Array.from(combat.participants.values())[0];
      return {...previewChannelling(participant, {...input,participants:[...combat.participants.values()],assistant:combat.participants.get(input.assistantId),turnKey:String(combat.round || 1)+':'+String(stateExtensions?.v5?.turnIndex || 1)}),input:structuredClone(input),baseRevision:localRevision};
    },
    applyChannelling(preview, options = {}) {
      const actorId=options.actorId||preview.input?.actorId||combat.currentActorId;
      return applyChannelling(combatMagicActionStore(api,actorId,preview.input?.conditionContext), preview, {...options,actorId,turnKey:String(combat.round || 1)+':'+String(stateExtensions?.v5?.turnIndex || 1)});
    },
    previewCasting(spell, input = {}) {
      const actorId = input.actorId || input.actor?.id || combat.currentActorId;
      const blocked=combatActionBlock(currentEnvelope(),actorId);
      if(blocked)return {...blocked,allowed:false,unresolved:[blocked.error]};
      const participant = (combat.participants.get(actorId)) || Array.from(combat.participants.values())[0];
      return {...previewCasting(participant, spell, {...input,participants:[...combat.participants.values()],assistant:combat.participants.get(input.assistantId),turnKey:String(combat.round || 1)+':'+String(stateExtensions?.v5?.turnIndex || 1)}),input:structuredClone(input),baseRevision:localRevision};
    },
    applyCasting(preview, options = {}) {
      const actorId=options.actorId||preview.input?.actorId||combat.currentActorId;
      return applyCasting(combatMagicActionStore(api,actorId,preview.input?.conditionContext), preview, {...options,actorId});
    },
    previewMiscast(input = {}) {
      const actorId = input.actorId || input.actor?.id || combat.currentActorId;
      const participant = (combat.participants.get(actorId)) || Array.from(combat.participants.values())[0];
      const bfm = input.bfm !== undefined ? input.bfm : Math.floor((Number(casterCaracs(participant).FM) || 0) / 10);
      return previewMiscast({ ...input, bfm, participant });
    },
    applyMiscast(preview, options = {}) {
      return applyMiscast(api, preview, options);
    },
    previewBurnout(input = {}) {
      const actorId = input.actorId || input.actor?.id || combat.currentActorId;
      const participant = (combat.participants.get(actorId)) || Array.from(combat.participants.values())[0];
      return previewBurnout({ participant, ...input });
    },
    applyBurnout(preview, options = {}) {
      return applyBurnout(api, preview, options);
    },
    previewBurnoutRecovery(input = {}) {
      const actorId = input.actorId || input.actor?.id || combat.currentActorId;
      const participant = (combat.participants.get(actorId)) || Array.from(combat.participants.values())[0];
      return { ...previewBurnoutRecovery(participant && projectV5Resources(currentEnvelope(), [participant])[0], { ...input, envelope: currentEnvelope() }), baseRevision: localRevision };
    },
    applyBurnoutRecovery(preview, options = {}) {
      const captured = cloneValue(preview), context = cloneValue(options), expected = context.baseRevision ?? captured?.baseRevision ?? localRevision;
      if (captured?.possible === false) throw Object.assign(new Error(captured.reason || 'Récupération d’épuisement impossible.'), { userFacing: true });
      return applyBurnoutRecovery({ ...api, executeCommand: (type, mutator) => magicCommand(type, mutator, { baseRevision: expected }) }, captured, context);
    },
    rerollCorruptionWithCadai(input={}){
      input = cloneValue(input);
      return magicCommand('v5-cadai-corruption',draft=>{
        const participants=draft.combat?.participants || [],i=participants.findIndex(p=>p.id===input.actorId);
        if(i<0)throw new Error('Acteur introuvable.');
        // HEPG p. 84 : la Corruption doit découler d'une exécution réelle de Haute Magie de cet acteur ; un jet de Corruption ne se relance qu'une fois.
        const executions=draft.extensions?.v5?.highMagicExecutions || [],e=executions.findIndex(row=>row.id===input.castExecutionId && row.actorId===input.actorId);
        if(e<0)throw new Error('Relance de Corruption : exécution de Haute Magie de ce lanceur introuvable.');
        const corruptionId=String(input.corruptionId || 'corruption');
        const actor=participants[i],spell=getSpellContract(executions[e].spellId);
        const reroll=previewCadaiCorruptionReroll(actor,{participants,spell,castExecutionId:input.castExecutionId,accessible:input.accessible,firstRoll:input.firstRoll,reroll:input.reroll,slModifier:Number(input.slModifier || 0),alreadyRerolled:executions[e].rerolledCorruption.includes(corruptionId),conditionContext:input.conditionContext||{}});
        // T10 : les questions d'États ou de séquelle du Test de Calme repartent avec l'erreur, pour que le panneau les pose.
        if(!reroll.ready)throw Object.assign(new Error(reroll.error),{userFacing:true,...(reroll.needsInput?{needsInput:reroll.needsInput}:{})});
        consumeObstinate(draft, actor, input.conditionContext);
        const paid=consumeCadaiRune(actor,{purpose:'corruption'});
        if(!paid.success)throw new Error(paid.reason);
        participants[i]=paid.participant;
        participants[i].extensions.v5.lastCadaiCorruption={firstRoll:reroll.firstRoll,reroll:reroll.reroll,test:reroll.test,slModifier:reroll.slModifier,castExecutionId:input.castExecutionId,corruptionId,remaining:paid.remaining};
        draft.extensions.v5.highMagicExecutions=executions.map((row,index)=>index===e?{...row,rerolledCorruption:[...row.rerolledCorruption,corruptionId]}:row);
        draft.log=[{id:uid(),kind:'magic',ts:Date.now(),text:'Rune des Cadai : Test de Corruption relancé '+reroll.firstRoll+' → '+reroll.reroll+' ; '+reroll.test.sl+' DR, '+(reroll.test.success?'réussite':'échec')+'. Conséquences d’exposition à reporter sur la fiche.'},...(draft.log || [])];
        return draft;
      }, input);
    },
    activateMindOverBody(actorId, options = {}){
      return magicCommand('v5-mind-over-body-fortune',draft=>{
        const participants=draft.combat?.participants || [],actor=participants.find(p=>p.id===actorId);
        const effect=activeMagicTalent(actor,'mind-over-body');
        if(!effect || effect.magicTalentRank<3 || magicTalentRank(actor,'mind-over-body')<3)throw new Error('Contemplation active et rang 3 requis.');
        if(effect.ignoreCriticalPenalties)throw new Error('Blessures critiques déjà ignorées pour cette contemplation.');
        const fortune=getV5Fortune(draft,actor).balance;
        if(fortune==null || fortune<1)throw new Error('Un Point de Chance initialisé est requis.');
        const before=structuredClone(draft);
        actor.extensions.v5.resources={...(actor.extensions.v5.resources || {}),fortune:fortune-1};
        effect.ignoreCriticalPenalties=true;
        const paid=commitV5Resources(before,participants);
        draft.extensions=paid.extensions;
        draft.combat.participants=paid.combat.participants;
        draft.log=[{id:uid(),kind:'magic',ts:Date.now(),text:'L’esprit sur le corps : 1 Chance dépensée ; pénalités de Blessures Critiques ignorées pendant cette contemplation. Les blessures restent présentes.'},...(draft.log || [])];
        return projectV5ResourceEnvelope(draft);
      }, options);
    },
    startMagicAdventure(options = {}){return magicCommand('v5-magic-adventure',draft=>{
      draft.extensions ??={};
      draft.extensions.v5 ??={};
      draft.extensions.v5.magicAdventureId=uid();
      return draft;
    }, options);},
    applyMagicMeditation(input={}){
      input = cloneValue(input);
      return magicCommand('v5-magic-meditation',draft=>{
        const participants=draft.combat?.participants || [],index=participants.findIndex(p=>p.id===input.actorId);
        if(index<0)throw new Error('Acteur introuvable.');
        const needs=prayerCapClockNeeds(participants[index],draft,`combat.participants.${input.actorId}`);
        if(needs.length)throw Object.assign(new Error(needs[0].message),{userFacing:true,needsInput:needs});
        input.prayerSLContext={sceneId:draft.activeScene?.status==='active'?draft.activeScene.id:null,round:draft.combat?.round};
        const preview=previewMagicMeditation(participants[index],input);
        // T10 : questions d'États ou de séquelle du Test de Prière (`input.conditionContext`) renvoyées au panneau.
        if(!preview.ready)throw Object.assign(new Error(preview.error),{userFacing:true,...(preview.needsInput?{needsInput:preview.needsInput}:{})});
        consumeObstinate(draft, participants[index], input.conditionContext);
        if(preview.success){
          if(preview.yenlui){
            participants[index].extensions ??={};
            participants[index].extensions.v5 ??={};
            participants[index].extensions.v5.yenlui=preview.yenlui;
          }
          else {
            participants[index]=expireParticipantSpellEffects(participants[index],{spellId:input.talentId}).participant;
            participants[index]=applyParticipantSpellEffects(participants[index],preview.effect,{round:currentMagicRound(draft.combat)}).participant;
          }
        }
        const slTrace=preview.prayerSLAdjustment?` · Courroux « Pensez à vos actes » : ${preview.prayerSLAdjustment.rawSL} DR bruts → ${preview.prayerSLAdjustment.effectiveSL} DR appliqués (plafond +0, huit jours impériaux)`:'';
        draft.log=[{id:uid(),ts:Date.now(),kind:'magic',text:input.name+' : '+(preview.success?'méditation réussie':'échec')+' ; jet '+input.roll+' ; '+preview.test.sl+' DR'+slTrace},...(draft.log || [])];
        return draft;
      }, input);
    },
    getCadaiRunes(actorId = null) {
      const targetId = actorId || combat.currentActorId;
      const participant = (combat.participants.get(targetId)) || Array.from(combat.participants.values())[0];
      return getCadaiRunes(participant);
    },
    deployCadaiRune(input = {}) {
      input = cloneValue(input);
      const actorId = input.actorId || input.actor?.id || combat.currentActorId;
      return magicCommand('v5-cadai-deploy', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === actorId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        if(input.reset){
          participants[index].extensions ??={};
          participants[index].extensions.v5 ??={};
          participants[index].extensions.v5.cadaiRunes={deployed:0,max:Math.floor((Number(participants[index].caracs?.FM)||0)/10)};
        }
        else {
          if(input.conditionsConfirmed!==true)throw new Error('Lire/Écrire, matériel et conditions de déploiement requis.');
          const skill=(participants[index].skills || []).find(row=>/savoir.*magie|lore.*magic/i.test(row.name || row.nom || ''));
          const score=Number(skill?.total ?? skill?.score ?? skill?.value ?? participants[index].caracs?.Int) || 0;
          // Q6 T5 : Test de Savoir (Magie) par le calcul commun ; Test actif d'un Round (Inconscient, Surpris : CA14).
          const secondary=previewV5SecondaryTest(participants[index],{score,roll:normalizeV5Roll(input.roll),kind:'test',test:{characteristic:'Int',skill:skill?.name||skill?.nom||'Savoir (Magie)',isAction:true,participants},context:input.conditionContext||{}});
          if(!secondary.ready)throw Object.assign(new Error(secondary.needsInput.map(row=>row.label).join(' ')),{userFacing:true,needsInput:secondary.needsInput});
          consumeObstinate(draft, participants[index], input.conditionContext);
          const test=selectV5Test(secondary.preview,secondary.optionId);
          if(test.success)participants[index] = deployCadaiRune(participants[index], {count:1});
          draft.log=[{id:uid(),ts:Date.now(),kind:'magic',text:'Déploiement Cadai (1 Round) : '+(test.success?'réussi':'échec')+' ; jet '+input.roll+' ; '+test.sl+' DR'},...(draft.log || [])];
        }
        const runes = getCadaiRunes(participants[index]);
        draft.log = [
          { id: uid(), ts: Date.now(), kind: 'magic', text: `Runes des Cadai déployées : ${runes.deployed}/${runes.max}` },
          ...(draft.log || [])
        ].slice(0, 300);
        return draft;
      }, input);
    },
    consumeCadaiRune(input = {}) {
      const actorId = input.actorId || input.actor?.id || combat.currentActorId;
      return api.executeCommand('v5-cadai-consume', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === actorId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        const res = consumeCadaiRune(participants[index], input);
        if (!res.success) throw new Error(res.reason);
        participants[index] = res.participant;
        draft.log = [
          { id: uid(), ts: Date.now(), kind: 'magic', text: res.summary },
          ...(draft.log || [])
        ].slice(0, 300);
        return draft;
      });
    },
    previewDispelCasting(castingPreview, input = {}) {
      const dispellerId = input.dispellerId || input.actorId || combat.currentActorId;
      const blocked=combatActionBlock(currentEnvelope(),dispellerId);
      if(blocked)return {...blocked,allowed:false,unresolved:[blocked.error]};
      const dispeller = (combat.participants.get(dispellerId)) || Array.from(combat.participants.values())[0];
      const round = input.round !== undefined ? input.round : currentMagicRound(combat);
      return previewDispelCasting(dispeller, castingPreview, { turnKey: `${round}:${stateExtensions?.v5?.turnIndex ?? 1}`, round, ...input, participants: [...combat.participants.values()] });
    },
    applyDispelCasting(preview, options = {}) {
      return applyDispelCasting(combatMagicActionStore(api,preview.dispellerId,preview.input?.conditionContext), preview, options);
    },
    previewDispelPersistent(persistentEffect, input = {}) {
      const dispellerId = input.dispellerId || input.actorId || combat.currentActorId;
      const blocked=combatActionBlock(currentEnvelope(),dispellerId);
      if(blocked)return {...blocked,allowed:false,unresolved:[blocked.error]};
      const dispeller = (combat.participants.get(dispellerId)) || Array.from(combat.participants.values())[0];
      return previewDispelPersistent(dispeller, persistentEffect, { ...input, participants: [...combat.participants.values()] });
    },
    applyDispelPersistent(preview, options = {}) {
      if(preview.baseRevision!==undefined && preview.baseRevision!==localRevision)throw new Error('État modifié : recalcul requis.');
      return applyDispelPersistent(combatMagicActionStore(api,preview.dispellerId,preview.input?.conditionContext), preview, options);
    },
    applySpellEffects(participantId, effectDefinition, options = {}) {
      const targetId = participantId || combat.currentActorId;
      return api.executeCommand('v5-spell-effects-apply', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === targetId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        const res = applyParticipantSpellEffects(participants[index], effectDefinition, {
          ...options,
          round: currentMagicRound(draft.combat)
        });
        participants[index] = res.participant;
        const logText = `Effet magique appliqué sur ${participants[index].name || targetId} : ${effectDefinition.spellName || effectDefinition.id || 'Sort'}`;
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: logText }, ...(draft.log || [])].slice(0, 300);
        return projectV5ResourceEnvelope(draft);
      });
    },
    expireSpellEffects(participantId, filter = {}) {
      const targetId = participantId || combat.currentActorId;
      return api.executeCommand('v5-spell-effects-expire', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === targetId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        const res = expireParticipantSpellEffects(participants[index], filter);
        participants[index] = res.participant;
        const logText = `Expiration d’effets magiques sur ${participants[index].name || targetId} (${res.removedEffects.length} effet(s) retiré(s))`;
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: logText }, ...(draft.log || [])].slice(0, 300);
        return projectV5ResourceEnvelope(draft);
      });
    },
    consumeTemporaryFortune(participantId, amount = 1) {
      const targetId = participantId || combat.currentActorId;
      let consumedCount = 0;
      const result = api.executeCommand('v5-consume-temp-fortune', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === targetId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        const res = consumeParticipantTempFortune(participants[index], amount);
        participants[index] = res.participant;
        creditFortuneCorruption(draft, participants, participants[index], res.consumed);
        consumedCount = res.consumed;
        const logText = `${participants[index].name || targetId} consomme ${res.consumed} point(s) de Chance temporaire(s)`;
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: logText }, ...(draft.log || [])].slice(0, 300);
        return projectV5ResourceEnvelope(draft);
      });
      // En persistance la commande est asynchrone : le compte n'est connu qu'une fois l'état écrit.
      return typeof result?.then === 'function' ? result.then(done => done?.ok === false ? { ...done, consumed: 0 } : { consumed: consumedCount }) : { consumed: consumedCount };
    },
    consumeTemporaryFate(participantId, amount = 1) {
      const targetId = participantId || combat.currentActorId;
      let consumedCount = 0;
      const result = api.executeCommand('v5-consume-temp-fate', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === targetId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        const res = consumeParticipantTempFate(participants[index], amount);
        participants[index] = res.participant;
        consumedCount = res.consumed;
        const logText = `${participants[index].name || targetId} consomme ${res.consumed} point(s) de Destin temporaire(s)`;
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: logText }, ...(draft.log || [])].slice(0, 300);
        return projectV5ResourceEnvelope(draft);
      });
      // En persistance la commande est asynchrone : le compte n'est connu qu'une fois l'état écrit.
      return typeof result?.then === 'function' ? result.then(done => done?.ok === false ? { ...done, consumed: 0 } : { consumed: consumedCount }) : { consumed: consumedCount };
    },
    previewLoreAttribute(input = {}) {
      const casterId = input.casterId || input.caster?.id || combat.currentActorId;
      const caster = (combat.participants.get(casterId)) || Array.from(combat.participants.values())[0];
      const targets = (input.targetIds || []).map(id => combat.participants.get(id)).filter(Boolean);
      return { ...previewLoreAttribute({
        caster,
        targets: targets.length > 0 ? targets : (input.targets || []),
        ...input
      }), baseRevision: localRevision };
    },
    applyLoreAttribute(preview, options = {}) {
      preview = structuredClone(preview);
      options = cloneValue(options);
      return magicCommand('v5-lore-attribute-apply', draft => {
        const participants = draft.combat?.participants || [];
        const casterId = options.casterId || preview.casterId || combat.currentActorId;
        const caster = participants.find(p => p.id === casterId);
        const targets = participants.filter(p => (options.targetIds || []).includes(p.id));
        const res = applyLoreAttributeInternal(draft, preview, { ...options, caster, targets, enemies: options.enemies || participants.filter(p => isHostileTarget(caster, p)) });
        for (const [id, updated] of res.updatedParticipants.entries()) {
          const idx = participants.findIndex(p => p.id === id);
          if (idx !== -1) participants[idx] = updated;
        }
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: `Attribut de Domaine ${preview.loreName || preview.lore} appliqué` }, ...(draft.log || [])].slice(0, 300);
        return projectV5ResourceEnvelope(draft);
      }, options, preview);
    },
    previewBeastForm(beastProfile, input = {}) {
      const casterId = input.casterId || combat.currentActorId;
      const caster = (combat.participants.get(casterId)) || Array.from(combat.participants.values())[0];
      return { ...previewBeastForm(caster, beastProfile, input), baseRevision: localRevision };
    },
    applyBeastForm(casterId, beastProfile, options = {}) {
      beastProfile = cloneValue(beastProfile);
      options = cloneValue(options);
      const targetId = casterId || combat.currentActorId;
      return magicCommand('v5-beast-form-apply', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === targetId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        const res = applyParticipantBeastForm(participants[index], beastProfile, options);
        participants[index] = res.participant;
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: `${participants[index].name} adopte la ${res.preview.spellName} (${beastProfile.name})` }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }, options);
    },
    revertBeastForm(casterId) {
      const targetId = casterId || combat.currentActorId;
      return api.executeCommand('v5-beast-form-revert', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === targetId);
        if (index === -1) throw new Error('Participant introuvable dans le combat');
        const res = revertParticipantBeastForm(participants[index]);
        participants[index] = res.participant;
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: `${participants[index].name} reprend sa forme normale (${res.woundsCarriedOver} Blessure(s) conservée(s))` }, ...(draft.log || [])].slice(0, 300);
        return draft;
      });
    },
    previewVerdantApotheosis(input = {}) {
      const casterId = input.casterId || combat.currentActorId;
      const caster = (combat.participants.get(casterId)) || Array.from(combat.participants.values())[0];
      const corpses = (input.corpseIds || []).map(id => combat.participants.get(id)).filter(Boolean);
      return { ...previewVerdantApotheosis({
        caster,
        corpses: corpses.length > 0 ? corpses : (input.corpses || []),
        ...input
      }), baseRevision: localRevision };
    },
    applyVerdantApotheosis(preview, options = {}) {
      preview = structuredClone(preview);
      options = cloneValue(options);
      return magicCommand('v5-verdant-apotheosis-apply', draft => {
        const participants = draft.combat?.participants || [];
        const targetCorpses = participants.filter(p => preview.results.some(r => r.corpseId === p.id));
        const res = applyVerdantApotheosisInternal(targetCorpses, preview);
        for (const updated of res.updatedCorpses) {
          const idx = participants.findIndex(p => p.id === updated.id);
          if (idx !== -1) participants[idx] = updated;
        }
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: `Apothéose Verdoyante : ${preview.admissibleCount} participant(s) revenu(s) à la vie` }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }, options, preview);
    },
    previewDaemonbane(targetId, input = {}) {
      const casterId = input.casterId || combat.currentActorId;
      const caster = (combat.participants.get(casterId)) || Array.from(combat.participants.values())[0];
      const target = combat.participants.get(targetId);
      return { ...previewDaemonbane({ caster, target, ...input }), baseRevision: localRevision };
    },
    applyDaemonbane(targetId, preview, options = {}) {
      preview = structuredClone(preview);
      options = cloneValue(options);
      return magicCommand('v5-daemonbane-apply', draft => {
        const participants = draft.combat?.participants || [];
        const index = participants.findIndex(p => p.id === targetId);
        if (index === -1) throw new Error('Participant démon introuvable');
        const res = applyDaemonbaneInternal(participants[index], preview);
        participants[index] = res.target;
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: `Fléau des Démons : ${preview.summary}` }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }, options, preview);
    },
    /** D-15 : fin de rencontre, le MJ restaure les Bmax divisées par le Fléau des Démons (toutes, ou celles des ids donnés). */
    restoreDaemonbaneMaxHp(targetIds = null) {
      return api.executeCommand('v5-daemonbane-restore', draft => {
        const participants = draft.combat?.participants || [];
        const names = [];
        participants.forEach((p, index) => {
          if (!p.extensions?.v5?.daemonbaneMaxHp || (targetIds && !targetIds.includes(p.id))) return;
          participants[index] = restoreDaemonbaneMaxHpInternal(p);
          names.push(p.name);
        });
        if (!names.length) throw new Error('Aucune Blessure maximale divisée à restaurer.');
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: `Fléau des Démons : Bmax restaurées (${names.join(', ')})` }, ...(draft.log || [])].slice(0, 300);
        return draft;
      });
    },
    listDaemonbaneReductions() {
      return daemonbaneReductions(Array.from(combat.participants.values()));
    },
    previewHandOfGlory(targetIds = [], input = {}) {
      const casterId = input.casterId || combat.currentActorId;
      const caster = (combat.participants.get(casterId)) || Array.from(combat.participants.values())[0];
      const targets = (targetIds || []).map(id => combat.participants.get(id)).filter(Boolean);
      return { ...previewHandOfGlory({
        caster,
        targets: targets.length > 0 ? targets : (input.targets || []),
        ...input
      }), baseRevision: localRevision };
    },
    applyHandOfGlory(targetIds = [], preview, options = {}) {
      targetIds = [...targetIds];
      preview = structuredClone(preview);
      options = cloneValue(options);
      return magicCommand('v5-hand-of-glory-apply', draft => {
        const participants = draft.combat?.participants || [];
        const targets = participants.filter(p => targetIds.includes(p.id));
        const res = applyHandOfGloryInternal(targets, preview, options);
        for (const updated of res.updatedTargets) {
          const idx = participants.findIndex(p => p.id === updated.id);
          if (idx !== -1) participants[idx] = updated;
        }
        draft.log = [{ id: uid(), ts: Date.now(), kind: 'magic', text: `Main de Gloire : ${preview.summary}` }, ...(draft.log || [])].slice(0, 300);
        return draft;
      }, options, preview);
    },
    getHighMagicExecutions(actorId = combat.currentActorId) {
      return cloneValue((stateExtensions.v5?.highMagicExecutions || []).filter(row => row.actorId === actorId));
    },
  });

  const divineApi = createDivineApi({ api, currentEnvelope, divineAuthority });
  Object.assign(api, {
    getDivineAccessGrants: divineApi.getDivineAccessGrants,
    resolveDivineAccess: divineApi.resolveDivineAccess,
    grantDivineAccess: divineApi.grantDivineAccess,
    revokeDivineAccessGrant: divineApi.revokeDivineAccessGrant,
    getDivineContract: divineApi.getDivineContract,
    getAllDivineContracts: divineApi.getAllDivineContracts,
    canManageDivinePenances: divineApi.canManageDivinePenances,
    getDivinePenanceExamples: divineApi.getDivinePenanceExamples,
    async createDivinePenance(actorId,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut créer une pénitence.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-penance-create',draft=>{
        transition=createStoreDivinePenance(draft,actorId,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,status:transition.status,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async completeDivinePenance(actorId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut clôturer une pénitence.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      const initial=completeStoreDivinePenance(currentEnvelope(),actorId,id,{...captured,baseRevision:expected});
      if(initial.status==='duplicate')return {ok:true,status:'duplicate',record:initial.record};
      let transition;
      const saved=api.executeCommand('divine-penance-complete',draft=>{
        transition=completeStoreDivinePenance(draft,actorId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,status:transition.status,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    previewDivineAbsolution: divineApi.previewDivineAbsolution,
    resolveDivineImposedTest: divineApi.resolveDivineImposedTest,
    setDivineZoneMembers: divineApi.setDivineZoneMembers,
    spendDivineCounter: divineApi.spendDivineCounter,
    pushDivineCounter: divineApi.pushDivineCounter,
    setDivineFlag: divineApi.setDivineFlag,
    applyDivineAbsolution: divineApi.applyDivineAbsolution,
    async setSanctifiedGround(input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut poser une terre sanctifiée.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-ground-set',draft=>{
        transition=setStoreSanctifiedGround(draft,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async removeSanctifiedGround(id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut retirer une terre sanctifiée.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-ground-remove',draft=>{
        transition=removeStoreSanctifiedGround(draft,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async enterSanctifiedGround(participantId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut résoudre l’entrée sur une terre sanctifiée.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-ground-enter',draft=>{
        transition=enterStoreSanctifiedGround(draft,participantId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,affected:transition.affected,outcome:transition.outcome};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async leaveSanctifiedGround(participantId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut résoudre la sortie d’une terre sanctifiée.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-ground-leave',draft=>{
        transition=leaveStoreSanctifiedGround(draft,participantId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async applyDivineNavalEvent(input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut enregistrer un événement naval.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-naval-event',draft=>{
        transition=applyStoreDivineNavalEvent(draft,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    previewDivineNavalEvent: divineApi.previewDivineNavalEvent,
    getDivineDailyWrathStatus: divineApi.getDivineDailyWrathStatus,
    async startDivineDailyWrath(actorId,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut ouvrir ce suivi.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-daily-wrath-start',draft=>{
        transition=startStoreDivineDailyWrath(draft,actorId,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async waiveDivineDailyWrathDay(actorId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut écarter un jour.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-daily-wrath-waive',draft=>{
        transition=waiveStoreDivineDailyWrathDay(draft,actorId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async closeDivineDailyWrath(actorId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut clore ce suivi.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-daily-wrath-close',draft=>{
        transition=closeStoreDivineDailyWrath(draft,actorId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async setDivineRelic(actorId,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut poser une relique.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-relic-set',draft=>{
        transition=setStoreDivineRelic(draft,actorId,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async removeDivineRelic(actorId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut retirer une relique.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-relic-remove',draft=>{
        transition=removeStoreDivineRelic(draft,actorId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    getDivineSinEvents: divineApi.getDivineSinEvents,
    getDivineSinReminders: divineApi.getDivineSinReminders,
    previewDivineSinEvent: divineApi.previewDivineSinEvent,
    async applyDivineSinEvent(input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut exécuter un événement de Péché.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-sin-event',draft=>{
        transition=applyStoreDivineSinEvent(draft,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async returnDivineJudgment(actorId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut décider le retour après le Jugement dernier.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-judgment-return',draft=>{
        transition=returnStoreDivineJudgment(draft,actorId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,status:transition.status,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    async decideDivineJudgmentRejection(actorId,id,input={}){
      if(divineAuthority!=='MJ')throw new Error('Seul le MJ peut confirmer ou refuser le rejet.');
      const captured=cloneValue(input),expected=captured.baseRevision??localRevision;
      let transition;
      const saved=api.executeCommand('divine-judgment-rejection',draft=>{
        transition=decideStoreDivineJudgmentRejection(draft,actorId,id,{...captured,baseRevision:expected});
        return transition.state;
      });
      const finish=result=>result?.ok===false?result:{ok:true,status:transition.status,record:transition.record};
      return saved&&typeof saved.then==='function'?saved.then(finish):finish(saved);
    },
    previewDivineWrathRecovery(input={}) {
      const envelope=currentEnvelope(),actorId=input.actorId,actor=envelope.combat?.participants?.find(row=>row.id===actorId);
      const spent=combatActionBlock(envelope,actorId);
      if(spent)return {...spent,baseRevision:localRevision};
      const block=brokenEscapeActionBlock(envelope,actorId);
      if(block)return block;
      if(isBrokenEscapeActor(actor)){
        const visible=input.brokenEscapeFacts?.visibleToAnyEnemy;
        if(typeof visible!=='boolean'||isV5BrokenEscapeActionBlocked(actor,{visibleToAnyEnemy:visible,sequence:envelope.extensions?.v5?.brokenEscape?.byActorId?.[actorId]}))return {ready:false,status:'blocked',error:'Brisé : résoudre Flee/Sprint et confirmer la visibilité avant cette Prière.'};
      }
      return previewStoreDivineWrathRecovery(envelope,input);
    },
    applyDivineWrathRecovery: divineApi.applyDivineWrathRecovery,
    previewDivineExecution(identifier,input={}) {
      const envelope=currentEnvelope(),actorId=input.actorId||envelope.combat?.currentActorId,actor=envelope.combat?.participants?.find(row=>row.id===actorId),sequence=envelope.extensions?.v5?.brokenEscape?.byActorId?.[actorId];
      const actionSpent=combatActionBlock(envelope,actorId);
      if(actionSpent)return {...actionSpent,baseRevision:localRevision};
      const actionBlock=brokenEscapeActionBlock(envelope,actorId);
      if(actionBlock)return {...actionBlock,baseRevision:localRevision};
      const brise=actor?.states?.some(row=>['brise','broken'].includes(String(row.key||row.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()));
      if(brise){
        const fact=input.brokenEscapeFacts?.visibleToAnyEnemy;
        if(typeof fact!=='boolean')return {ready:false,status:'requires-input',error:'Le MJ doit confirmer la visibilité actuelle envers tout ennemi.',needsInput:[{field:'brokenEscapeFacts.visibleToAnyEnemy',label:'Confirmer la visibilité actuelle envers tout ennemi.'}],baseRevision:localRevision};
       const blocked=isV5BrokenEscapeActionBlocked(actor,{visibleToAnyEnemy:fact,sequence});
       if(blocked)return {ready:false,status:'blocked',error:'Brisé impose Move (Flee), puis Action (Sprint) tant que le personnage reste visible.',baseRevision:localRevision};
       const actionBlock=brokenEscapeActionBlock(envelope,actorId);
       if(actionBlock)return {...actionBlock,baseRevision:localRevision};
      }
      return previewStoreDivine(envelope,identifier,input);
    },
    applyDivineExecution: divineApi.applyDivineExecution,
    endDivinePrayer(executionId,options={}) {
      const expected=options.baseRevision??localRevision;
      return api.executeCommand('v5-divine-end',draft=>{
        if(draft.localRevision!==expected)throw Object.assign(new Error('La partie a changé : vérifiez les prières actives.'),{userFacing:true});
        return endStoreDivinePrayer(draft,executionId,options);
      });
    },
    setDivineSin(actorId,value,options={}) {
      const expected=options.baseRevision??localRevision;
      return api.executeCommand('v5-divine-sin',draft=>{
        if(draft.localRevision!==expected)throw Object.assign(new Error('La partie a changé : vérifiez le total de Péchés.'),{userFacing:true});
        return setStoreDivineSin(draft,actorId,value,options);
      });
    },
    getSpellContract(identifier) {
      return getSpellContract(identifier);
    },
    getContractChoiceOptions(contractOrId) {
      const contract = typeof contractOrId === 'object' && contractOrId?.id ? contractOrId : getSpellContract(contractOrId);
      return getContractChoiceOptions(contract);
    },
    validateSpellTargets(actor, contractOrId, targets = [], options = {}) {
      const contract = typeof contractOrId === 'object' && contractOrId?.id ? contractOrId : getSpellContract(contractOrId);
      return validateSpellTargets(actor, contract, targets, options);
    },
    validateSpellFingerprint(contract, sourceSpell) {
      return validateSpellFingerprint(contract, sourceSpell);
    },
    previewSpellExecution(contractOrId, input = {}) {
      const contract = typeof contractOrId === 'object' && contractOrId?.id ? contractOrId : getSpellContract(contractOrId);
      const actorId = input.actorId || input.casterId || combat.currentActorId;
      const actionSpent=combatActionBlock(currentEnvelope(),actorId);
      if(actionSpent)return {...actionSpent,baseRevision:localRevision};
      const actor = (combat.participants.get(actorId)) || Array.from(combat.participants.values())[0];
      const actionBlock=brokenEscapeActionBlock(currentEnvelope(),actorId);
      if(actionBlock)return {...actionBlock,baseRevision:localRevision};
      if(actor?.states?.some(row=>['brise','broken'].includes(String(row.key||row.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()))){
        const blocked=isV5BrokenEscapeActionBlocked(actor,{visibleToAnyEnemy:input.brokenEscapeFacts?.visibleToAnyEnemy,sequence:currentEnvelope().extensions?.v5?.brokenEscape?.byActorId?.[actorId]});
        if(blocked)return {ready:false,status:'requires-input',error:blocked==='needs-fact'?'Le MJ doit confirmer la visibilité envers tout ennemi.':'Brisé impose Move (Flee), puis Action (Sprint) tant que le personnage reste visible.',needsInput:blocked==='needs-fact'?[{field:'brokenEscapeFacts.visibleToAnyEnemy',label:'Confirmer la visibilité actuelle envers tout ennemi.'}]:[],baseRevision:localRevision};
      }
      const targetIds = input.targetIds || (input.targetId ? [input.targetId] : []);
      const targets = targetIds.map(id => combat.participants.get(id)).filter(Boolean);
      const roster = Array.from(combat.participants.values());
      const preview = previewSpellExecutionInternal(actor, contract, targets.length > 0 ? targets : (input.targets || []), {...input,magicAdventureId:stateExtensions?.v5?.magicAdventureId,fortuneByTarget:Object.fromEntries(roster.map(p=>[p.id,getV5Fortune(currentEnvelope(),p).balance])),participants:roster,assistant:combat.participants.get(input.assistantId),round:currentMagicRound(combat),turnKey:String(combat.round || 1)+':'+String(stateExtensions?.v5?.turnIndex || 1)});
      const keyOfState = row => String(row?.key || row?.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const newlyAcquired = (before, after, names) => (after?.states || []).some(state => names.has(keyOfState(state)) && !(before?.states || []).some(old => old.id && old.id === state.id));
      const mountedFall = [];
      const addMountedFall = row => { if (!mountedFall.some(old => old.participantId === row.participantId && old.event === row.event)) mountedFall.push(row); };
      if (preview.ready !== false) for (const receipt of preview.targetResults || []) {
        const before = roster.find(row => row.id === receipt.targetId), after = receipt.appliedSim?.participant || receipt.vortexParticipant;
        if (!before || !after) continue;
        const event = before.extensions?.v5?.mounted === true
          ? newlyAcquired(before, after, new Set(['surpris'])) ? 'rider-surprised'
            : newlyAcquired(before, after, new Set(['sonne'])) ? 'rider-stunned'
              : newlyAcquired(before, after, new Set(['inconscient'])) ? 'rider-unconscious'
                : newlyAcquired(before, after, new Set(['aterre'])) ? 'rider-prone' : null
          : null;
        if (event) addMountedFall({ participantId: before.id, event, ...(event === 'rider-stunned' ? { triggerStates: (after.states || []).filter(state => !(before.states || []).some(old => old.id && old.id === state.id)) } : {}), ...planMountedFall({ event }) });
        if ((receipt.kill || receipt.destroyed) && before.extensions?.v5?.mounted === true) addMountedFall({ participantId: before.id, event: 'rider-dead', ...planMountedFall({ event: 'rider-dead' }) });
        const riders = roster.filter(row => row.extensions?.v5?.mounted === true && row.extensions.v5.mountId === before.id);
        if (riders.length) {
          const mountEvent = receipt.kill || receipt.destroyed ? 'mount-dead'
            : newlyAcquired(before, after, new Set(['inconscient'])) ? 'mount-unconscious'
            : newlyAcquired(before, after, new Set(['aterre'])) ? 'mount-prone'
              : newlyAcquired(before, after, new Set(['surpris'])) ? 'mount-surprised'
                : newlyAcquired(before, after, new Set(['enchevetre'])) ? 'mount-entangled' : null;
          if (mountEvent) for (const rider of riders) {
            const traits = before.traits || before.profile?.traits || [];
            const riderEntangled = (rider.states || []).some(state => ['enchevetre','entangled'].includes(keyOfState(state)));
            const fall = planMountedFall({ event: mountEvent, mountTraits: traits, riderEntangled , cause: input.mountedFallCause });
            if (fall.requiredTest || fall.falls) addMountedFall({ participantId: rider.id, mountId: before.id, event: mountEvent, ...fall });
          }
        }
      }
      if (preview.ready !== false) for (const receipt of preview.secondaryResults || []) {
        const before = roster.find(row => row.id === receipt.targetId);
        if (!before || !Array.isArray(receipt.conditions) || !receipt.conditions.length) continue;
        const after = acquireV5Conditions(before, receipt.conditions).participant;
        const event = before.extensions?.v5?.mounted === true
          ? newlyAcquired(before, after, new Set(['surpris'])) ? 'rider-surprised'
            : newlyAcquired(before, after, new Set(['sonne'])) ? 'rider-stunned'
              : newlyAcquired(before, after, new Set(['inconscient'])) ? 'rider-unconscious'
                : newlyAcquired(before, after, new Set(['aterre'])) ? 'rider-prone' : null : null;
        if (event) addMountedFall({ participantId: before.id, event, ...(event === 'rider-stunned' ? { triggerStates: (after.states || []).filter(state => !(before.states || []).some(old => old.id && old.id === state.id)) } : {}), ...planMountedFall({ event }) });
        const riders = roster.filter(row => row.extensions?.v5?.mounted === true && row.extensions.v5.mountId === before.id);
        if (riders.length) {
          const mountEvent = newlyAcquired(before, after, new Set(['inconscient'])) ? 'mount-unconscious'
            : newlyAcquired(before, after, new Set(['aterre'])) ? 'mount-prone'
              : newlyAcquired(before, after, new Set(['surpris'])) ? 'mount-surprised'
                : newlyAcquired(before, after, new Set(['enchevetre'])) ? 'mount-entangled' : null;
          if (mountEvent) for (const rider of riders) {
            const fall = planMountedFall({ event: mountEvent, mountTraits: before.traits || before.profile?.traits || [], riderEntangled: (rider.states || []).some(state => ['enchevetre','entangled'].includes(keyOfState(state))) , cause: input.mountedFallCause });
            if (fall.requiredTest || fall.falls) addMountedFall({ participantId: rider.id, mountId: before.id, event: mountEvent, ...fall });
          }
        }
      }
      if (preview.ready !== false && roster.some(row => row.extensions?.v5?.mounted === true)) {
        try {
          const simulatedEnvelope = cloneValue(currentEnvelope());
          const simulationResult = applySpellExecutionInternal(simulatedEnvelope, contract, { ...input, preview });
          if (simulationResult?.ready === false) throw new Error('Simulation d’application incomplète');
          const simulatedRoster = simulatedEnvelope.combat?.participants || [];
          for (const before of roster) {
            const after = simulatedRoster.find(row => row.id === before.id);
            if (!after) continue;
            const riders = roster.filter(row => row.extensions?.v5?.mounted === true && row.extensions.v5.mountId === before.id);
            const event = before.extensions?.v5?.mounted === true
              ? after.extensions?.v5?.dead === true ? 'rider-dead'
                : newlyAcquired(before, after, new Set(['inconscient'])) ? 'rider-unconscious'
                  : newlyAcquired(before, after, new Set(['aterre'])) ? 'rider-prone'
                    : newlyAcquired(before, after, new Set(['surpris'])) ? 'rider-surprised'
                      : newlyAcquired(before, after, new Set(['sonne'])) ? 'rider-stunned' : null : null;
            if (event) addMountedFall({ participantId: before.id, event, ...(event === 'rider-stunned' ? { triggerStates: (after.states || []).filter(state => !(before.states || []).some(old => old.id && old.id === state.id)) } : {}), ...planMountedFall({ event }) });
            const mountEvent = after.extensions?.v5?.dead === true ? 'mount-dead'
              : newlyAcquired(before, after, new Set(['inconscient'])) ? 'mount-unconscious'
                : newlyAcquired(before, after, new Set(['aterre'])) ? 'mount-prone'
                  : newlyAcquired(before, after, new Set(['surpris'])) ? 'mount-surprised'
                    : newlyAcquired(before, after, new Set(['enchevetre'])) ? 'mount-entangled' : null;
            if (riders.length && mountEvent) for (const rider of riders) {
              const fall = planMountedFall({ event: mountEvent, mountTraits: before.traits || before.profile?.traits || [], riderEntangled: (rider.states || []).some(state => ['enchevetre','entangled'].includes(keyOfState(state))) , cause: input.mountedFallCause });
              if (fall.requiredTest || fall.falls) addMountedFall({ participantId: rider.id, mountId: before.id, event: mountEvent, ...fall });
            }
          }
        } catch {
          preview.ready = false;
          preview.status = 'mounted-fall-check-required';
          preview.error = 'Impossible de vérifier les conséquences montées de ce sort. Corrigez les données du sort avant application.';
        }
      }
      const needsInput = [];
      const mountedCounts = new Map();
      for (const fall of mountedFall) if (fall.requiredTest) mountedCounts.set(fall.participantId, (mountedCounts.get(fall.participantId) || 0) + 1);
      for (const fall of mountedFall) {
        if (!fall.requiredTest) continue;
        const rider = roster.find(row => row.id === fall.participantId), skill = rider?.skills?.find(row => row?.id === V5_RIDE_SKILL_ID && row.status !== 'unresolved');
        const multiple = mountedCounts.get(fall.participantId) > 1;
        const personAnswers = input.mountedRideTests?.[fall.participantId] || {};
        const answer = multiple ? personAnswers[fall.event] || {} : personAnswers[fall.event] || personAnswers;
        const key = `${fall.participantId}${multiple ? ':' + fall.event : ''}`;
        const path = `mountedRideTests.${fall.participantId}${multiple ? '.' + fall.event : ''}.conditionContext`;
        const score = Number.isSafeInteger(skill?.total) ? skill.total : answer.score !== '' && answer.score != null && Number.isSafeInteger(Number(answer.score)) ? Number(answer.score) : null;
        const roll = Number(answer.roll);
        if (score === null) needsInput.push({ field: `mountedRideScore:${key}`, kind: 'integer', min: 0, max: 100, label: `${rider?.name || fall.participantId} : score de Chevaucher` });
        if (!Number.isInteger(roll) || roll < 1 || roll > 100) needsInput.push({ field: `mountedRideRoll:${key}`, kind: 'd100', min: 1, max: 100, label: `${rider?.name || fall.participantId} : d100 de Chevaucher (${fall.event}, ${fall.requiredTest.modifier >= 0 ? '+' : ''}${fall.requiredTest.modifier} DR)` });
        // Q6 · T4 : Désarçonnement par le calcul commun (resolution.js) ; réponses d'États dans mountedRideTests.<id>.conditionContext.
        // MJ 09/11 CA26 : le Sonné qui déclenche le Test compte dans ce Test.
        const ride = score !== null && Number.isInteger(roll) && roll >= 1 && roll <= 100 ? previewMountedSecondaryTest(withTriggeringStun(rider, fall.triggerStates), { score, roll, stat: 'Ag', skill: 'Chevaucher',
          slModifiers: [{ id: 'mounted:fall', label: 'Désarçonnement', amount: fall.requiredTest.modifier }], participants: roster, context: answer.conditionContext,
          answerAt: path }) : null;
        if (ride?.questions?.length) preview.applicableQuestions = [...(preview.applicableQuestions || []), ...ride.questions];
        if (ride && !ride.ready) needsInput.push(...ride.needsInput.map(row => ({ ...row, field: row.field ? `rideCondition:${key}:${row.field}` : `rideBlocked:${key}`,
          kind: row.field ? 'boolean' : 'manual', label: `${rider?.name || fall.participantId} : Chevaucher : ${row.label}` })));
        else if (ride) {
          fall.test = { ...ride.test, detail: ride.detail };
          fall.conditionContext = cloneValue(answer.conditionContext || {});
          fall.dismount = !fall.test.success;
        }
      }
      if (mountedFall.length) {
        preview.mountedFall = mountedFall;
        if (needsInput.length) {
          preview.ready = false;
          preview.status = 'requires-input';
          preview.needsInput = [...(preview.needsInput || []), ...needsInput];
          preview.error = 'Test de Chevaucher requis avant d’appliquer les conséquences du sort.';
        }
      }
      return { ...preview, baseRevision: localRevision };
    },
    async applySpellExecution(contractOrId, input = {}) {
      input = cloneValue(input);
      const mountedPreflight = api.previewSpellExecution(contractOrId, input);
      if (mountedPreflight.status === 'mounted-fall-check-required') return { ...mountedPreflight, ok: false, status: 'requires-input' };
      if (mountedPreflight.mountedFall?.length && mountedPreflight.needsInput?.some(need => /^(mountedRide|rideCondition:|rideBlocked:)/.test(need.field || ''))) {
        return { ...mountedPreflight, ok: false, status: 'requires-input' };
      }
      if (mountedPreflight.mountedFall?.length) input.preview = { ...(input.preview || {}), mountedFall: cloneValue(mountedPreflight.mountedFall) };
      let execResult = null;
      const command = magicCommand('v5-spell-execution-apply', draft => {
        const contract = typeof contractOrId === 'object' && contractOrId?.id ? contractOrId : getSpellContract(contractOrId);
        const beforeResources=structuredClone(draft);
        const actorId=input.actorId||input.casterId||draft.combat?.currentActorId,actor=draft.combat?.participants?.find(row=>row.id===actorId);
        const actionSpent=combatActionBlock(draft,actorId);
        if(actionSpent)throw Object.assign(new Error(actionSpent.error),{userFacing:true,code:actionSpent.code});
        const actionBlock=brokenEscapeActionBlock(draft,actorId);
        if(actionBlock)throw Object.assign(new Error(actionBlock.error),{userFacing:true,code:actionBlock.code});
        if(actor?.states?.some(row=>['brise','broken'].includes(String(row.key||row.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()))){
          const blocked=isV5BrokenEscapeActionBlocked(actor,{visibleToAnyEnemy:input.brokenEscapeFacts?.visibleToAnyEnemy,sequence:draft.extensions?.v5?.brokenEscape?.byActorId?.[actorId]});
          if(blocked)throw Object.assign(new Error(blocked==='needs-fact'?'Le MJ doit confirmer la visibilité envers tout ennemi.':'Brisé impose Move (Flee), puis Action (Sprint) tant que le personnage reste visible.'),{userFacing:true});
        }
        execResult = applySpellExecutionInternal(draft, contract, input);
        if (execResult?.ready !== false) {
          if (mountedPreflight.castingPreview?.roll != null) consumeObstinate(draft, actor, input.conditionContext || input.options?.conditionContext);
          if (mountedPreflight.dispelReaction) {
            const reaction = mountedPreflight.dispelReaction;
            consumeObstinate(draft, findObstinateActor(draft, reaction.dispellerId), input.dispelReaction?.conditionContext || input.options?.dispelReaction?.conditionContext);
          }
          for (const test of mountedPreflight.performedTests || []) consumeObstinate(draft, findObstinateActor(draft, test.participantId), test);
          for (const fall of input.preview?.mountedFall || []) if (fall.test) {
            consumeObstinate(draft, findObstinateActor(draft, fall.participantId), fall.conditionContext);
          }
          const dismounted = new Set((input.preview?.mountedFall || []).filter(row => row.dismount === true).map(row => row.participantId));
          if (dismounted.size) draft.combat.participants = draft.combat.participants.map(row => dismounted.has(row.id) ? clearMountedRelation(row) : row);
          for (const fall of input.preview?.mountedFall || []) {
            const rider = draft.combat.participants.find(row => row.id === fall.participantId);
            draft.log = [{ id: uid(), ts: Date.now(), kind: 'effect', targetId: fall.participantId,
              text: `${rider?.name || fall.participantId} : conséquence montée du sort (${fall.event})${fall.test ? ` · Chevaucher ${fall.test.roll}, ${fall.test.sl} DR` : ''}${fall.dismount ? ' — désarçonné' : fall.falls ? ' — chute automatique' : ' — reste en selle'}`,
              detail: { kind: 'mounted-fall', mountedFall: [cloneValue(fall)] } }, ...(draft.log || [])].slice(0, 300);
          }
          registerNewV5Participants(beforeResources, draft);
          if(draft.extensions?.v5?.combatActions?.byActorId?.[actorId]?.kind==='aim')delete draft.extensions.v5.combatActions.byActorId[actorId];
        }
        // V5 p. 255 : une attaque magique effectivement appliquée termine aussi l’invisibilité, dans la même commande.
        const offensive=input.offensiveAction===true || contract.effects?.missile || contract.effects?.damage || contract.effects?.rolledDamage || contract.effects?.vortex || contract.effects?.breath || contract.effects?.sleep || contract.effects?.dropHeldObject || contract.effects?.opposedTest || contract.effects?.suppression || ['damage','magic-missile'].includes(contract.effects?.type) || (contract.effects?.conditions || []).some(s=>/aveugl|sonn|enchev|empoison|brise|enflam|hemorrag/i.test(typeof s==='string'?s:s.name));
        if(offensive && (input.targetIds || []).some(id=>id!==(input.actorId || draft.combat.currentActorId)))draft.combat.participants=endSpellEffectsOnEvent(draft.combat.participants,input.actorId || draft.combat.currentActorId,'attack');
        const paid=(draft.combat?.participants || []).filter(p=>p.extensions?.v5?.magicDefianceAdventure && p.extensions.v5.magicDefianceAdventure!==beforeResources.combat?.participants?.find(old=>old.id===p.id)?.extensions?.v5?.magicDefianceAdventure);
        if(paid.length){
          const beforeParticipants=beforeResources.combat?.participants || [];
          const committed=commitV5Resources(beforeResources,beforeParticipants.map(p=>paid.find(next=>next.id===p.id) || p));
          draft.extensions.v5.characterResources=committed.extensions?.v5?.characterResources || [];
          draft.combat.participants=draft.combat.participants.map(p=>paid.some(row=>row.id===p.id)?committed.combat.participants.find(row=>row.id===p.id):p);
        }
        if(execResult?.ready!==false){
          const tracked=recordV5ActionUsage(draft,actorId,input.preview?.executionId||input.preview?.actionId||`spell:${contract.id}:${draft.localRevision}`);
          if(!tracked.ok)throw Object.assign(new Error(tracked.reason),{userFacing:true});
        }
        return projectV5ResourceEnvelope(draft);
      }, { baseRevision: input.baseRevision, power: () => execResult?.ready === false ? null : { power: 'spell', actorId: input.actorId || input.casterId || combat.currentActorId,
        contract: typeof contractOrId === 'object' && contractOrId?.id ? contractOrId : getSpellContract(contractOrId), result: execResult, impactId: input.impactId ?? null,
        targetIds: input.targetIds || input.options?.targetIds || input.options?.targetsCrossed?.map(row => row.id) || (input.targetId ? [input.targetId] : (input.preview?.targets || []).map(row => row.id)) } }, input.preview);
      const result = persisted => persisted?.ok === false ? persisted : execResult;
      return command && typeof command.then === 'function' ? command.then(result) : result(command);
    },
    previewSpellInteraction(input = {}) { return previewSpellInteraction(currentEnvelope(),input); },
    applySpellInteraction(input = {}) {
      const expected=input.baseRevision ?? localRevision;
      const preview=previewSpellInteraction(currentEnvelope(),input);
      if(!preview.ready) return {...preview,ok:false};
      if(expected!==localRevision) return {ok:false,ready:false,status:'stale',error:'Le combat a changé.'};
      return api.executeCommand('v5-spell-interaction',draft=>{
        if(draft.localRevision!==expected) throw new Error('Le combat a changé.');
        const result=previewSpellInteraction(draft,input);
        if(!result.ready) throw new Error(result.error);
        for(const test of result.performedTests || []) consumeObstinate(result.state, findObstinateActor(result.state,test.participantId), test);
        return result.state;
      });
    },
    getReminders(transition = {}) {
      lastReminderTransition = cloneValue(transition || {});
      if (!activeScene) return [];
      const actorId = transition.actorId || activeScene.currentActorId;
      const actor = (activeScene.participants || []).find(item => item?.id === actorId);
      const snapshot = {
        ...activeScene,
        sceneId: activeScene.id,
        states: actor?.states || [],
        consequences: activeScene.consequences || [],
        reinforcements: activeScene.reinforcements || []
      };
      // The name only feeds the displayed text; reminder ids stay unchanged.
      const named = actor?.name && !transition.actorName ? { ...transition, actorName: actor.name } : transition;
      return pendingReminders(deriveReminders(snapshot, named, reminderChoices));
    },
    // Rappels portés par un participant (carte de combat) : indépendants de la scène active, donc aussi pour un combat monté depuis la bibliothèque.
    getParticipantReminders(participantId) {
      const snapshot = { sceneId: activeScene?.id || 'combat', participants: Array.from(combat.participants.values()).filter(item => item?.id === participantId), allParticipants: Array.from(combat.participants.values()) };
      return pendingReminders(deriveReminders(snapshot, { id: `round-${combat.round || 0}`, type: 'participant', round: combat.round || 0 }, reminderChoices)).filter(item => item.kind === 'participant-reminder');
    },
    resolveParticipantReminder(participantId, id, decision, details = {}) {
      const snapshot = { sceneId: activeScene?.id || 'combat', participants: Array.from(combat.participants.values()).filter(item => item?.id === participantId), allParticipants: Array.from(combat.participants.values()) };
      const transition = { id: `round-${combat.round || 0}`, type: 'participant', round: combat.round || 0 };
      const derived = deriveReminders(snapshot, transition, reminderChoices);
      const choice = resolveReminder(derived, id, decision, { text: derived.find(item => item.id === id)?.text, ...details }).find(item => item.id === id)?.choice;
      if (!choice) return false;
      return api.executeCommand('resolve-reminder', draft => ({ ...draft, reminderChoices: [...(draft.reminderChoices || []).filter(item => item.id !== id), choice] }));
    },
    listReminderChoices() { return cloneValue(reminderChoices); },
    resolveReminder(id, decision, details = {}) {
      if (!activeScene) return false;
      const transition = lastReminderTransition || {};
      const actorId = transition.actorId || activeScene.currentActorId;
      const actor = (activeScene.participants || []).find(item => item?.id === actorId);
      const snapshot = { ...activeScene, sceneId: activeScene.id, states: actor?.states || [], consequences: activeScene.consequences || [], reinforcements: activeScene.reinforcements || [] };
      const next = resolveReminder(deriveReminders(snapshot, transition, reminderChoices), id, decision, details);
      const choice = next.find(item => item.id === id)?.choice;
      if (!choice) return false;
      return api.executeCommand('resolve-reminder', draft => ({ ...draft, reminderChoices: [...(draft.reminderChoices || []).filter(item => item.id !== id), choice] }));
    },
    saveReminderDecision({ reminderId, decision, details = {} } = {}) {
      return api.resolveReminder(reminderId, decision, details);
    },
    createIntention(input) { return api.executeCommand('create-intention', draft => ({ ...draft, activeScene: { ...draft.activeScene, intentions: [...(draft.activeScene?.intentions || []), createIntention(input)] } })); },
    createSceneEvent(input) { return createSceneEvent(input); },
    saveSceneEvent(event) {
      if (!activeScene) throw new Error('Aucune scène active');
      const value = createSceneEvent(event);
      return api.executeCommand('save-scene-event', draft => ({ ...draft, activeScene: { ...draft.activeScene, events: [...(draft.activeScene.events || []).filter(item => item.id !== value.id), value] } }));
    },
    deleteSceneEvent(id) {
      if (!activeScene) throw new Error('Aucune scène active');
      return api.executeCommand('delete-scene-event', draft => ({ ...draft, activeScene: { ...draft.activeScene, events: (draft.activeScene.events || []).filter(item => item.id !== id) } }));
    },
    createSceneClock(input) { return createSceneClock(input); },
    saveSceneClock(clock) {
      if (!activeScene) throw new Error('Aucune scène active');
      const value = createSceneClock(clock);
      return api.executeCommand('save-scene-clock', draft => ({ ...draft, activeScene: { ...draft.activeScene, clocks: [...(draft.activeScene.clocks || []).filter(item => item.id !== value.id), value] } }));
    },
    deleteSceneClock(id) {
      if (!activeScene) throw new Error('Aucune scène active');
      return api.executeCommand('delete-scene-clock', draft => ({ ...draft, activeScene: { ...draft.activeScene, clocks: (draft.activeScene.clocks || []).filter(item => item.id !== id) } }));
    },
    proposeSceneEvent(event, options = {}) { return activeScene ? proposeSceneEvent(activeScene, event, options) : { status: 'not-eligible' }; },
    previewSceneEvent(event, options = {}) {
      if (!activeScene) return { status: 'not-eligible', reason: 'Aucune scène active' };
      const proposal = proposeSceneEvent(activeScene, event, { manual: Boolean(options.confirmed || options.manual) });
      return { ...proposal, baseRevision: localRevision, sceneRevision: activeScene.revision ?? null };
    },
    applySceneEvent(event, options = {}) {
      // Décision du MJ (26/10) : tout personnage a son jet d’Initiative avant le Round 1, renfort de scène compris.
      const reinforcementId = event?.consequence?.type === 'reinforcement' ? (event.consequence.participantId || event.consequence.id) : null;
      const reinforced = reinforcementId ? combat.participants.get(reinforcementId) : null;
      if (reinforced && reinforced.zone !== 'active' && stateExtensions?.v5?.combatInitiativeInitialized === true && !reinforced.extensions?.v5?.combatInitiative?.initialized)
        return Promise.resolve({ status: 'error', code: 'COMBAT_INIT_REQUIRED', reason: 'Un renfort doit d’abord recevoir son jet d’Initiative : faites-le entrer en jeu depuis le banc.' });
      let semanticResult = null;
      const commit = api.executeCommand('apply-scene-event', draft => {
        const scene = draft.activeScene;
        if (!scene) {
          const error = new Error('Aucune scène active');
          error.code = 'SCENE_EVENT_INVALID';
          throw error;
        }
        if (options.baseRevision !== undefined && options.baseRevision !== draft.localRevision) {
          const error = new Error('Scène périmée');
          error.code = 'SCENE_EVENT_STALE';
          throw error;
        }
        if (options.sceneRevision !== undefined && options.sceneRevision !== (scene.revision ?? null)) {
          const error = new Error('Aperçu de scène périmé');
          error.code = 'SCENE_EVENT_STALE';
          throw error;
        }
        const result = applySceneEvent(scene, event, { manual: Boolean(options.confirmed || options.manual) });
        if (result.status === 'duplicate') {
          const error = new Error('Occurrence déjà résolue');
          error.code = 'SCENE_EVENT_DUPLICATE';
          throw error;
        }
        if (result.status !== 'applied') {
          const error = new Error('Condition de scène non satisfaite');
          error.code = 'SCENE_EVENT_NOT_ELIGIBLE';
          throw error;
        }
        semanticResult = result;
        return { ...draft, activeScene: result.scene, log: [{ id: uid(), ts: Date.now(), kind: 'management', text: `Événement appliqué : ${event.id}${result.result.note ? ` · ${result.result.note}` : ''}`, detail: { kind: 'scene-event', occurrenceId: result.occurrenceId } }, ...(draft.log || [])].slice(0, 300) };
      });
      return Promise.resolve(commit).then(persisted => {
        if (persisted?.ok === false) return { status: 'error', reason: 'Événement non sauvegardé' };
        return { ...semanticResult, persistence: persisted };
      }).catch(error => {
        if (error?.code === 'SCENE_EVENT_DUPLICATE') return { status: 'duplicate' };
        if (error?.code === 'SCENE_EVENT_STALE') return { status: 'stale', requiresPreview: true };
        if (error?.code === 'SCENE_EVENT_NOT_ELIGIBLE') return { status: 'not-eligible' };
        if (error?.code === 'SCENE_EVENT_INVALID') return { status: 'error', reason: error.message };
        throw error;
      });
    },
    resolveSceneEvent(event) {
      if (!activeScene) throw new Error('Aucune scène active');
      return api.executeCommand('resolve-scene-event', draft => ({ ...draft, activeScene: resolveSceneEvent(draft.activeScene, event) }));
    },
    advanceSceneClock(clockId, amount = 1) {
      if (!activeScene) throw new Error('Aucune scène active');
      return api.executeCommand('advance-scene-clock', draft => ({ ...draft, activeScene: advanceSceneClock(draft.activeScene, clockId, amount) }));
    },
    importParsedProfiles(profiles = []) {
      const captured = cloneValue(profiles);
      return api.executeCommand('import-text-profiles', draft => ({ ...draft, reserve: [...(draft.reserve || []), ...captured.map(profile => convertLegacyV4Profile({ ...canonicalizeProfileFields(profile), id: profile.id || uid(), caracs: normalizeCaracs(profile.caracs) }))] }));
    },

    setMountedState(riderId, { mounted = false, mountId = null, baseRevision = localRevision } = {}) {
      const rider = combat.participants.get(riderId), mount = combat.participants.get(mountId);
      const remount = mounted === true && mountGate && rider && mount && !(rider.extensions?.v5?.mounted === true && rider.extensions.v5.mountId === mountId);
      if (remount) {
        return Promise.resolve(mountGate({ rider, mount })).then(answer => {
          if (answer?.ok === false) throw Object.assign(new Error(answer.message || 'La carte refuse la mise en selle.'), { code: 'MOUNTED_MAP_REFUSED', userFacing: true });
          return applyMountedState(riderId, { mounted, mountId, baseRevision });
        });
      }
      return applyMountedState(riderId, { mounted, mountId, baseRevision });
    },
    ...createAftermathApi({ api, currentEnvelope, absentAftermathSubjects, runAftermathCommand, stageAftermathClock, aftermathHealerOf, sequelaAmputation, aftermathAmputation, withHealingFumble }),
    // Accesseurs légers du rendu (U1) : mêmes lectures que JSON.parse(getFullJSON()), sans sérialiser l'enveloppe.
    // Valeurs simples ou copies : le rendu ne peut pas muter l'état du store.
    getTurnIndex({ scene = false } = {}) {
      const raw = scene ? (activeScene?.extensions?.v5?.turnIndex ?? stateExtensions?.v5?.turnIndex) : stateExtensions?.v5?.turnIndex;
      return raw === undefined || (raw !== null && typeof raw === 'object') ? null : raw;
    },
    isSuddenDeathEnabled() {
      return stateExtensions?.v5?.suddenDeathEnabled === true;
    },
    // Secondes de l'horloge de campagne (extensions.v5.gameClock.campaignSeconds), null sans horloge.
    getCampaignSeconds() {
      const seconds = stateExtensions?.v5?.gameClock?.campaignSeconds;
      return seconds === undefined || (seconds !== null && typeof seconds === 'object') ? null : seconds;
    },
    getActionClock(actorId = null) {
      return v5StoreActionClock({
        ...(activeScene ? { activeScene } : {}),
        extensions: stateExtensions,
        combat: { round: combat.round, currentActorId: actorId ?? combat.currentActorId }
      });
    },
    listTurnActions(actorId) {
      if (actorId == null) return [];
      const { encounterId, turnId } = api.getActionClock(actorId);
      return cloneValue((stateExtensions?.v5?.standardTurnActions || []).filter(row => row.actorId === actorId && row.encounterId === encounterId && row.turnId === turnId));
    },
    // `includeHistory: false` : fichier de sauvegarde, sans les instantanés d'annulation (l'import repart d'un historique neuf).
    getFullJSON({ includeHistory = true } = {}) {
      const data = currentEnvelope();
      if (!includeHistory) delete data.history;
      return JSON.stringify(data, null, 2);
    },
    async listRestorePoints() {
      if (!persistence || typeof persistence.listRestorePoints !== 'function') return [];
      const points = await persistence.listRestorePoints();
      return Array.isArray(points) ? points.map(point => ({
        id: point.id,
        contextId: point.contextId,
        createdAt: point.createdAt,
        reason: point.reason || 'manual',
        sourceFormat: point.state?.format || 'snapshot-v2',
        localRevision: Number.isInteger(point.state?.localRevision) ? point.state.localRevision : null
      })) : [];
    },
    async previewRestorePoint(id) {
      if (!persistence || typeof persistence.listRestorePoints !== 'function') {
        throw new Error('Points de restauration indisponibles');
      }
      if (typeof id !== 'string' || !id.trim()) throw new TypeError('restore id invalide');
      const baseRevision = localRevision;
      const points = await persistence.listRestorePoints();
      const point = points.find(item => item?.id === id);
      if (!point) throw new Error('Point de restauration introuvable');
      return { ...restoreSourcePreview(point), baseRevision };
    },
    async restorePoint(id, options = {}) {
      if (!persistence || typeof persistence.listRestorePoints !== 'function') {
        throw new Error('Points de restauration indisponibles');
      }
      if (typeof id !== 'string' || !id.trim()) throw new TypeError('restore id invalide');
      refuserPendantTest();
      const lookupRevision = localRevision;
      const expectedRevision = options.expectedRevision ?? options.expectedLocalRevision ?? options.expected?.localRevision ?? lookupRevision;
      if (expectedRevision !== undefined && expectedRevision !== localRevision) {
        return { status: 'stale', expectedRevision, currentRevision: localRevision };
      }
      const preview = await api.previewRestorePoint(id);
      if (options.expectedPointRevision !== undefined
        && options.expectedPointRevision !== preview.data.localRevision) {
        return { status: 'stale', expectedPointRevision: options.expectedPointRevision, pointRevision: preview.data.localRevision ?? null };
      }
      const importData = {
        ...preview.data,
        // The restore itself is a visible management action, while the
        // journal remains local and bounded like a regular import.
        log: [{ id: uid(), ts: Date.now(), kind: 'management', text: '↩️ Point de restauration chargé.' }, ...(preview.data.log || [])].slice(0, 300)
      };
      const beforeRestoreId = uid();
      const persisted = await api.executeCommand('restore-point', draft => {
        if (draft.localRevision !== expectedRevision) {
          const error = new Error('État modifié pendant la prévisualisation');
          error.code = 'RESTORE_STALE';
          throw error;
        }
        return importData;
      }, {
        restore: ({ before }) => ({ id: beforeRestoreId, reason: 'restore-before', state: before })
      }).catch(error => {
        if (error?.code === 'RESTORE_STALE') return { status: 'stale', expectedRevision, currentRevision: localRevision };
        throw error;
      });
      if (persisted?.status === 'stale') return persisted;
      if (persisted?.ok === false) throw persisted?.error || new Error('Restauration non sauvegardée');
      return { status: 'restored', id, ...preview.report, report: preview.report, counts: preview.counts, persistence: persisted };
    },
    previewImport(jsonStr) {
      const raw = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
      // Un fichier exporté par la page d’un autre jeu porte la marque de son jeu : le refus nomme ce jeu (le reste de la validation ne change pas).
      if (raw && raw.format === 'outil-mj-sauvegarde' && typeof raw.jeu === 'string' && raw.jeu !== 'warhammer') {
        const nom = raw.nomJeu || raw.jeu;
        throw Object.assign(new MigrationError('Fichier d’un autre jeu', { reason: 'fichier-autre-jeu' }), {
          userFacing: true,
          message: `Ce fichier vient de ${nom} : ouvrez-le depuis la page de ce jeu.`
        });
      }
      const migrated = migrateSnapshot(raw, { appVersion, contextId });
      // Un registre de convalescence invalide serait refusé plus tard, au premier geste de suivi : l'import le refuse tout de suite.
      if (migrated.data.extensions?.v5?.aftermathRegister != null) {
        try { validateAftermathState(migrated.data.extensions.v5.aftermathRegister); }
        catch { throw Object.assign(new MigrationError('registre de convalescence invalide', { reason: 'registre-convalescence-invalide' }), { userFacing: true, message: 'Ce fichier contient un registre de convalescence invalide : la sauvegarde n’a pas été chargée.' }); }
      }
      const incomingProfileIds = new Set(migrated.data.reserve.map(profile => profile.id));
      const incomingParticipantIds = new Set(migrated.data.combat.participants.map(participant => participant.id));
      return {
        data: migrated.data,
        report: migrated.report,
        counts: {
          profiles: migrated.data.reserve.length,
          participants: migrated.data.combat.participants.length,
          rejected: migrated.report.rejected.length,
          repaired: migrated.report.repaired.length,
          replacedProfiles: [...reserve.keys()].filter(id => incomingProfileIds.has(id)).length,
          replacedParticipants: [...combat.participants.keys()].filter(id => incomingParticipantIds.has(id)).length
        }
      };
    },
    loadFromJSON(jsonStr) {
      try {
        if (persistence && !canMutate()) {
          return Promise.reject(new Error('Persistance non prête : import suspendu'));
        }
        refuserPendantTest();
        const preview = this.previewImport(jsonStr);
        if (!persistence) {
          recordSnapshot('import-replace');
          applyDataToState(preview.data, { includeLog: true });
          save(true);
          emitBus('reserve');
          emitBus('combat');
          emitBus('log');
          this.log('📂 Données chargées.');
          return preview.report;
        }
        // L’import remplaçant suit la même commande atomique que les gestes
        // utilisateur : migration, historique, nouvel état et restauration
        // sont écrits avant que le Store vivant ne change.
        const beforeImportId = uid();
        const restore = ({ before }) => ({ id: beforeImportId, reason: 'import-replace', state: before });
        pendingRestore = null;
        const importData = {
          ...preview.data,
          log: [{ id: uid(), ts: Date.now(), kind: 'management', text: '📂 Données chargées.' }, ...(preview.data.log || [])].slice(0, 300)
        };
        const importTransaction = api.executeCommand('import-replace', () => importData, { restore }).then(result => {
          if (result?.ok === false) throw result?.error || new Error('Import non sauvegardé');
          pendingRestore = null;
          return preview.report;
        }).catch(error => {
          pendingRestore = null;
          throw error;
        });
        importInFlight = importTransaction;
        return importTransaction.finally(() => { importInFlight = null; });
      } catch (e) {
        console.error('Erreur chargement:', e);
        throw e;
      }
    }
  });

  async function hydratePersistence() {
    lectureEnCours = true;
    let readyResult;
    let ecritureInitiale;
    try {
      const persisted = await persistence.load();
      if (persisted) {
        applyDataToState(migrateSnapshot(persisted, { appVersion, contextId }).data, { includeLog: true });
      } else if (storage && contextId === 'guest') {
        const migrated = migrateLegacyStorage(storage, { appVersion, contextId });
        applyDataToState(migrated.data, { includeLog: true });
        const legacyKeys = Object.values(KEY).reduce((raw, key) => {
          raw[key] = storage.getItem(key);
          return raw;
        }, {});
        ecritureInitiale = await persistence.saveAtomic({
          state: migrated.data,
          // Garder la source brute permet une restauration fidèle même si la
          // migration enrichit ou répare des champs à l’import.
          restore: {
            reason: 'migration',
            state: { format: 'legacy-localStorage', contextId, keys: legacyKeys }
          }
        });
      } else {
        applyDataToState({ reserve: [], combat: {}, log: [], diceLines: [] }, { includeLog: true });
        ecritureInitiale = await persistence.saveAtomic({ state: currentEnvelope() });
      }
      if (ecritureInitiale?.ok === false) throw erreurLocale(ecritureInitiale.error);
      if (combat.order.length === 0 && combat.participants.size > 0) setOrderByInitiative();
      hydrationComplete = true;
      hydrationFailed = false;
      erreurSauvegarde = null;
      readyResult = { ok: true };
      reportLocalStatus('saved');
    } catch (error) {
      // L’état mémoire est potentiellement vide ou partiel. Le laisser
      // modifiable ferait courir le risque d’écraser la source au prochain
      // clic. Le Store reste consultable pour export/récupération, mais toute
      // écriture est refusée tant qu’une réhydratation n’a pas réussi.
      hydrationComplete = false;
      hydrationFailed = true;
      erreurSauvegarde = erreurLocale(error);
      console.error('❌ Erreur de réhydratation IndexedDB:', error);
      reportLocalStatus('error');
      readyResult = { ok: false, error };
    } finally {
      lectureEnCours = false;
      resolveReady(readyResult || { ok: false, error: new Error('Persistance non initialisée') });
      if (typeof onReady === 'function') onReady(readyResult);
      if (readyResult?.ok && savePending) {
        savePending = false;
        save();
      }
    }
    return readyResult;
  }

  api.retryHydration = () => {
    if (!persistence) return Promise.resolve({ ok: true });
    if (hydrationInFlight) return hydrationInFlight;
    // Le premier rattachement a été bloqué par l’échec de lecture. Une déconnexion
    // ou un autre compte pendant le nouvel essai invalide cette demande.
    const epoch = syncAttachEpoch;
    const reprendre = hydrationFailed && !syncSession && typeof sync?.createSession === 'function';
    hydrationInFlight = hydratePersistence().then(result => {
      if (result.ok && reprendre && epoch === syncAttachEpoch) api.attachSync(sync);
      return result;
    }).finally(() => { hydrationInFlight = null; });
    return hydrationInFlight;
  };

  async function ouvrirContexte(nextContextId) {
    if (!persistenceFactory || typeof nextContextId !== 'string' || !nextContextId.trim()) {
      throw new Error('Changement de contexte indisponible');
    }
    if (nextContextId === contextId) return { ok: true };
    // Le bouton Réessayer du démarrage peut encore relire le contexte précédent.
    await hydrationInFlight;
    await commandQueue;
    await persistenceQueue;
    await syncSession?.idle?.();
    syncSession?.stop?.();
    lastRemoteRevision = -1;
    contextId = nextContextId;
    sandbox = null;
    revisionSauvegarde = revisionConfirmee = 0;
    erreurSauvegarde = null;
    syncSession = null;
    syncContextId = null;
    syncSessionReady = false;
    pendingProtocolState = false;
    legacyImportCandidate = null;
    hydrationComplete = false;
    hydrationFailed = false;
    applyDataToState({ reserve: [], combat: {}, log: [], diceLines: [] }, { includeLog: true });
    // Clear the previous context immediately while the new IDB context loads.
    if (bus && bus.emit) {
      bus.emit('reserve');
      bus.emit('combat');
      bus.emit('log');
    }
    persistence?.close?.();
    persistence = persistenceFactory(contextId);
    hydrationInFlight = hydratePersistence().finally(() => { hydrationInFlight = null; });
    return hydrationInFlight.then(result => {
      if (result?.ok && bus && bus.emit) {
        bus.emit('reserve');
        bus.emit('combat');
        bus.emit('log');
      }
      // Le contexte demandé est lu (ou sa lecture a échoué) : main.js n'ouvre l'outil et la liaison carte qu'à ce moment,
      // jamais sur le contexte « guest » du démarrage (plus de mode invité, 10/12/2026).
      if (bus && bus.emit) bus.emit('context:ready', { contextId: nextContextId, ok: result?.ok !== false });
      return result;
    });
  }

  api.switchContext = nextContextId => {
    const ouverture = ouvrirContexte(nextContextId).finally(() => {
      if (changementContexte === ouverture) changementContexte = null;
    });
    changementContexte = ouverture;
    return ouverture;
  };

  api.whenIdle = () => Promise.all([persistenceQueue, syncSession?.idle?.()]);
  api.detachSync = () => {
    syncAttachEpoch++;
    lastRemoteRevision = -1;
    syncSession?.stop?.();
    syncSession = null;
    syncContextId = null;
    syncSessionReady = false;
    pendingProtocolState = false;
    sync = null;
    syncSessionStarting = false;
  };
  // Un conflit tranché remet la session en service : sans cela, un conflit ouvert dès la réconciliation initiale
  // laissait syncSessionReady à faux pour toute la séance, chaque commande restait marquée « à envoyer » sans partir,
  // et le rechargement suivant rouvrait le même conflit face à un distant de plus en plus ancien (11/12/2026).
  const sessionRetablie = (session, epoch) => result => {
    if (epoch === syncAttachEpoch && syncSession === session) {
      syncSessionReady = true;
      pendingProtocolState = false;
      if (sandbox) sandbox.pending = false;
    }
    return result;
  };
  // La scène d'une rencontre « test » n'entre jamais dans un choix de conflit.
  const partieReelle = () => sandbox ? sandbox.state : currentEnvelope();
  api.resolveSyncRemote = options => {
    if (!syncSession) return Promise.reject(new Error('Session distante indisponible'));
    return syncSession.resolveRemote({ ...(options || {}), localState: options?.localState ?? partieReelle() })
      .then(sessionRetablie(syncSession, syncAttachEpoch));
  };
  api.resolveSyncLocal = options => {
    if (!syncSession) return Promise.reject(new Error('Session distante indisponible'));
    const local = options?.localState ?? partieReelle();
    return syncSession.resolveLocal({ ...(options || {}), state: options?.state ?? local, localState: local })
      .then(sessionRetablie(syncSession, syncAttachEpoch));
  };
  api.exportSyncConflict = () => syncSession?.exportConflict() || null;
  api.importGuestSnapshot = snapshot => {
    if (!snapshot) return Promise.reject(new Error('Aucune donnée invitée à importer'));
    // loadFromJSON already commits the v2 operation (and starts its background
    // flush) as one command.  A second full save here would publish a duplicate
    // operation and advance the remote revision twice on explicit legacy import.
    return Promise.resolve(api.loadFromJSON(JSON.stringify(snapshot)));
  };

  if (persistence) {
    hydrationInFlight = hydratePersistence().finally(() => { hydrationInFlight = null; });
  }
  else {
    lectureEnCours = true;
    load();
    lectureEnCours = false;
    if (combat.order.length === 0 && combat.participants.size > 0) setOrderByInitiative();
    resolveReady({ ok: true });
  }

  let syncListenerStarted = false;

  function startSyncListener() {
    if (syncListenerStarted) return;
    if (!(sync && sync.onValue && sync.dbRef)) return;
    syncListenerStarted = true;

    sync.onValue(sync.dbRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) return;
      if (data.writer === CLIENT_ID) return;

      const incomingTs = parseTimestamp(data.timestamp);
      if (incomingTs && lastAppliedTimestamp && incomingTs < lastAppliedTimestamp) {
        console.warn('⚠️ Données serveur plus anciennes que l\'état local — ignorées');
        api.log('⚠️ Données serveur plus anciennes que l\'état local — conservées localement en attente de résolution');
        return;
      }

      try {
        // Les anciens listeners Firebase pouvaient ne livrer qu’un sous-ensemble
        // du document. Compléter les branches absentes avec l’état courant évite
        // qu’un événement de journal ou de métadonnées ne soit interprété comme
        // un document vide, tout en faisant passer le résultat par la migration
        // commune avant application.
        const current = currentEnvelope();
        const migrated = migrateSnapshot({
          ...data,
          reserve: data.reserve ?? current.reserve,
          combat: data.combat ?? current.combat,
          diceLines: data.diceLines ?? current.diceLines
        }, { appVersion, contextId });
        applyDataToState(migrated.data);
        if (incomingTs) {
          lastAppliedTimestamp = incomingTs;
        }
        persistLocal();
        if (bus && bus.emit) {
          bus.emit('reserve');
          bus.emit('combat');
          bus.emit('log');
        }
        console.log('🔄 Sync Firebase → Local');
      } catch (e) {
        console.error('❌ Erreur sync Firebase → Local:', e);
      }
    });
  }

  // L'authentification Firebase est asynchrone : le handle de synchro n'existe pas
  // encore quand main.js construit le Store. Sans ce point d'attache, sync resterait
  // null pour toujours et l'application tournerait en localStorage seul, sans erreur
  // ni symptôme visible.
  api.attachSync = (handle) => {
    if (!handle || syncListenerStarted) return;
    // BOOT-02 : le protocole v3 (`createSession`) repose sur le stockage local. Sans lui, l'ancien chemin d'écriture
    // (update/set) serait refusé par les règles distantes, en boucle : on ne s'attache pas, et on le dit.
    if (!persistence && typeof handle.createSession === 'function') { reportSyncStatus('noLocalStore'); return; }
    sync = handle;
    if (persistence) {
      // E05 lit/réconcilie le serveur avant toute publication. Les mutations
      // locales arrivées avant cette étape restent dans l’outbox de transition
      // et sont converties ou écartées explicitement par sync-session.
      if (typeof handle.createSession !== 'function') {
        reportSyncStatus('connected');
        return;
      }
      const requestedContext = handle.contextId || contextId;
      // Authentication may switch directly from account A to account B. A
      // session is scoped to its context and cannot be reused for the other
      // account.
      if (syncSession && syncContextId === requestedContext) return;
      if (contextId === 'guest' && requestedContext.startsWith('account:')) {
        const candidate = currentEnvelope();
        const hasGuestData = candidate.reserve.length > 0 || candidate.combat.participants.length > 0
          || candidate.log.length > 0 || candidate.diceLines.length > 0;
        guestImportCandidate = hasGuestData ? JSON.parse(JSON.stringify(candidate)) : null;
      }
      const attachEpoch = ++syncAttachEpoch;
      lastRemoteRevision = -1;
      syncSessionStarting = true;
      const startSession = () => {
        if (attachEpoch !== syncAttachEpoch) return Promise.resolve(null);
        syncSession = handle.createSession({
          persistence,
          contextId: requestedContext,
          deviceId: `${requestedContext}:${CLIENT_ID}`,
          onStatus: status => reportSyncStatus(status),
          onConflict: conflict => {
            reportSyncStatus('conflict');
            if (bus && bus.emit) bus.emit('sync:conflict', conflict);
          },
          onRemoteState: (data, root = {}) => {
            const remoteData = cloneValue(data || {});
            const remoteRoot = cloneValue(root || {});
            // Pendant une rencontre « test », le distant s'applique à la partie mise de côté, jamais à la scène d'essai.
            const current = sandbox ? sandbox.state : currentEnvelope();
            const remoteRevision = Number.isInteger(remoteRoot.revision) ? remoteRoot.revision : null;
            const remoteChanged = remoteRevision !== null
              ? remoteRevision > lastRemoteRevision
              : !sameSharedState(remoteData, current);
            if (!remoteChanged) return null;
            // Receiving our already persisted cloud snapshot after a reload is
            // an acknowledgement, not an external edit. Retain undo/redo and
            // the local revision; sync-session saves this with its cursor.
            if (sameSharedState(remoteData, current)) return {
              state: { ...current, syncPending: false },
              commit: () => {
                if (attachEpoch !== syncAttachEpoch) return;
                if (sandbox) sandbox.pending = false; else pendingProtocolState = false;
                if (remoteRevision !== null) lastRemoteRevision = Math.max(lastRemoteRevision, remoteRevision);
              }
            };
            // Build the complete next envelope before touching the live store.
            // sync-session persists this candidate together with its session and
            // invokes commit only after that transaction succeeds.
            const nextHistory = markExternalBoundary(sandbox ? sandbox.history : historyState, {
              reason: 'remote-sync', revision: remoteRoot.revision ?? 0
            });
            const nextLocalRevision = (sandbox ? sandbox.revision : localRevision) + 1;
            const nextData = {
              ...adoptSharedState(current, remoteData),
              log: current.log,
              history: nextHistory,
              archives: current.archives,
              reminderChoices: current.reminderChoices,
              appliedResolutionIds: current.appliedResolutionIds,
              syncPending: false,
              localRevision: nextLocalRevision
            };
            return {
              state: nextData,
              commit: () => {
                if (attachEpoch !== syncAttachEpoch) return;
                if (remoteRevision !== null) lastRemoteRevision = Math.max(lastRemoteRevision, remoteRevision);
                // Relu ici : le test a pu s'ouvrir ou se fermer pendant l'écriture locale.
                if (sandbox) {
                  Object.assign(sandbox, { state: nextData, history: nextHistory, revision: nextLocalRevision, pending: false });
                  return;
                }
                historyState = nextHistory;
                localRevision = nextLocalRevision;
                applyDataToState(nextData);
                if (bus && bus.emit) {
                  bus.emit('reserve');
                  bus.emit('combat');
                  bus.emit('log');
                }
              }
            };
          }
        });
        syncContextId = requestedContext;
        return syncSession.open({ initialState: currentEnvelope() })
        .then(() => syncSession.reconcile({ localState: currentEnvelope() }))
        .then(result => {
            if (attachEpoch !== syncAttachEpoch) return result;
            syncSessionReady = result.status === 'synced' || result.status === 'pending';
            // Only offer the guest snapshot when reconciliation found an
            // empty remote root and there is no account-local work to publish.
            // Keep this decision from the initial read: flush() can retain
            // remoteAvailable=false after creating the first remote root.
            const guestImportEligible = result.status === 'pending'
              && result.remoteAvailable === false
              && !pendingProtocolState
              && (!Array.isArray(result.outbox) || result.outbox.length === 0);
            const readyState = currentEnvelope();
            // Un envoi refusé au démarrage (réseau, « maxretry » de Firebase) laisse l'opération dans la file : la session
            // la renvoie d'elle-même et reste en service pour la suite de la séance. Seule une erreur de protocole l'arrête
            // (Mac de David, 11/12/2026 : plus rien ne partait après un « maxretry » au rechargement).
            const flushTolerant = () => syncSession.flush({ localState: currentEnvelope() }).catch(error => {
              if (error?.name === 'SyncProtocolError') throw error;
              console.warn('⚠️ Envoi Firebase différé, nouvel essai automatique :', error);
              reportSyncStatus('error');
              return { status: 'pending', remoteAvailable: result.remoteAvailable, error };
            });
            const replay = pendingProtocolState && (result.status === 'pending' || result.status === 'synced')
              ? syncSession.enqueue({ state: readyState, localState: readyState })
                .then(() => {
                  // L'état est dans la file durable : le marqueur « à envoyer » n'a plus lieu d'être, même si l'envoi échoue.
                  pendingProtocolState = false;
                  return persistence.saveAtomic({ state: currentEnvelope() });
                })
                .then(flushTolerant)
              : result.status === 'pending'
                ? flushTolerant()
                : Promise.resolve(result);
            return replay.then(async value => {
              // The old root is read only as a migration source. It is never
              // attached to the v2 session and cannot trigger a write before
              // the user explicitly imports it.
              if (typeof handle.legacyMigration === 'function' && requestedContext.startsWith('account:')) {
                try {
                  const legacy = await handle.legacyMigration();
                  if (legacy && value?.remoteAvailable === false) {
                    const migrated = migrateSnapshot(legacy, { appVersion, contextId: requestedContext });
                    const hasData = migrated.data.reserve.length > 0
                      || migrated.data.combat.participants.length > 0
                      || migrated.data.log.length > 0;
                    if (hasData) legacyImportCandidate = JSON.parse(JSON.stringify(migrated.data));
                  }
                } catch (error) {
                  console.warn('⚠️ Migration distante legacy indisponible:', error);
                }
              }
              if (guestImportCandidate && attachEpoch === syncAttachEpoch) {
                // A guest draft is only offered when the account has no v2
                // document and the read completed online. Never surface an
                // import action beside an already-synced account: importing
                // it replaces the account state with this older snapshot.
                if (guestImportEligible && bus?.emit) {
                  bus.emit('sync:guest-import-available', { snapshot: guestImportCandidate, contextId: requestedContext });
                } else if (bus?.emit) {
                  // Compte déjà rempli : l'ancien brouillon invité n'est ni importé ni effacé ; il est proposé en fichier.
                  bus.emit('sync:guest-export-available', { snapshot: guestImportCandidate, contextId: requestedContext });
                }
                guestImportCandidate = null;
              }
              if (legacyImportCandidate && attachEpoch === syncAttachEpoch && bus?.emit) {
                bus.emit('sync:guest-import-available', {
                  snapshot: legacyImportCandidate,
                  contextId: requestedContext,
                  kind: 'legacy'
                });
                legacyImportCandidate = null;
              }
              return value;
            });
          });
      };
      const contextSwitch = requestedContext !== contextId && persistenceFactory
        ? api.switchContext(requestedContext)
        : hydrationInFlight ?? Promise.resolve({ ok: hydrationComplete && !hydrationFailed });
      // open() peut écrire l’état initial. Ne jamais lui confier un compte non relu.
      contextSwitch.then(result => result.ok ? startSession() : null).catch(error => {
        if (attachEpoch !== syncAttachEpoch) return;
        syncSessionReady = false;
        console.error('❌ Réconciliation Firebase → Local impossible:', error);
        reportSyncStatus('error');
      }).finally(() => {
        if (attachEpoch === syncAttachEpoch) syncSessionStarting = false;
      });
      return;
    }
    startSyncListener();
    // Instantané complet explicite : à la connexion, rien n'est marqué comme sale et il faut
    // pourtant pousser tout le travail fait avant l'authentification.
    save(true);
  };

  api.ready = readyPromise;
  api.getObstinateStatus = (actorId, stagedActor = null, stagedScene = null) => {
    const state = currentEnvelope();
    const sceneActor = stagedScene?.participants?.find(row => row.id === actorId);
    const context = sceneActor ? { ...state, activeScene: stagedScene } : state;
    return obstinateStatus(context, sceneActor || findObstinateActor(state, actorId) || (stagedActor?.id === actorId ? stagedActor : null));
  };
  api.getObstinateIdentity = actorId => {
    const state = currentEnvelope(), actor = findObstinateActor(state, actorId);
    return actor ? (v5ResourceIdentity(state, actor) || `instance:${actor.id}`) : null;
  };

  startSyncListener();

  return api;
}
