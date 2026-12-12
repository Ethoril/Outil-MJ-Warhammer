import { createAftermathState, validateAftermathState, previewAftermathAdvance, aftermathEnduranceScore, registerWoundIncident, advanceAftermathCalendar, archiveAftermathIncident, archiveAftermathDisease, archiveAftermathSequela, treatWoundIncident, treatInfection, treatSurgicalIncident, closeAftermathIncident, healAftermathFully, registerDisease, careForDisease } from '../v5-aftermath.js';
import { previewSequelaeAdvance, sequelaeOutstanding, planSequelae, sequelaWarnings, pendingSequelaDecisions, openSequelae, setSequelaFacts, immobilizeFracture, unbindFracture, resolveFractureHealing, treatTornMuscle, confirmResetLimb, recordPostEncounterTest, decideSurgeryDeadline, recordRelearning, decideImpressiveScars, recordCharacteristicLoss } from '../v5-sequelae.js';
import { previewFamiliarHealing } from '../familiars.js';
import { healV5Wounds } from '../v5-effects.js';
import { criticalDeathToughnessBonus } from '../store/critical-death.js';
import { updateCriticalDeathCountdown } from '../v5-critical-aftermath.js';
import { uid, cloneValue } from '../models.js';
import { sequelaCharacteristicTotals, sequelaEffectRows, sequelaPhase } from '../v5-sequela-effects.js';
import { consumeObstinate } from '../v5-obstinate.js';
import { aftermathSubjects, aftermathOwnership, mutableAftermathSubject, suspendedSubjectOf } from '../aftermath-subjects.js';

/** Q6 T6 : le testeur (participant) et les réponses du MJ aux questions d'États de ce Test (CA8, CA12). */
const aftermathTestOptions = (tester, input) => ({ tester: tester || null, conditionContext: input?.conditionContext || {} });
/** Saisie manuelle de Résistance : une valeur absente (null/undefined/chaîne vide, envoyée par l'UI pour un champ vide) reste manquante — jamais lue comme 0. */
const manualEnduranceScore = value => (value === null || value === undefined || String(value).trim() === '' ? null : (Number.isFinite(Number(value)) ? Math.floor(Number(value)) : null));
/** Sujet soignable par son identifiant : participant du combat en cours ou personnage suivi hors rencontre (`suivi:<id>`). */
const subjectIn = (draft, id) => (id == null ? null : aftermathSubjects(draft).find(row => row.id === id) || null);
const healerParticipant = (draft, input) => (input?.externalHealer ? null : subjectIn(draft, input?.healerId));
/** Écrit sur le patient (PV, États, Blessures Critiques), qu'il soit en rencontre ou suivi hors rencontre. */
const writePatient = (next, patientId, change) => {
  const handle = mutableAftermathSubject(next, patientId);
  if (!handle) return next;
  change(handle.target);
  return handle.commit();
};
/** CA13 : un suivi dont le sujet n'est ni en rencontre ni suivi hors rencontre (scène suspendue, ancien suivi) ne reçoit aucun soin. */
const consultationOnly = (input, kind, row, patient, details = {}) => (row && !patient
  ? { status: 'refused', reason: 'subject-unavailable', receipt: { id: input.operationId ?? null, kind, status: 'refused', reason: 'subject-unavailable', ...details } } : null);
/** Soigneur extérieur (CA22) : le reçu et le traitement portent son nom et la mention « extérieur ». */
const signExternalHealer = (outcome, found) => {
  if (!found?.external || !outcome?.receipt) return outcome;
  outcome.receipt.healerName = found.healer.healerName;
  outcome.receipt.healerExternal = true;
  if (outcome.receipt.status === 'applied') for (const list of ['incidents', 'diseases', 'sequelae']) for (const row of outcome.state?.[list] || []) {
    for (const entry of [...(row.treatments || []), ...(row.careLog || []), ...(row.history || []), ...(row.immobilization?.attempts || [])]) {
      if (entry?.healerId === found.healer.participantId) entry.healerName = found.healer.healerName;
    }
  }
  return outcome;
};
const countAftermathTest = (draft, state, outcome, actor, input) => {
  if (outcome.receipt?.status !== 'applied' || outcome.state?.revision === state.revision || !actor) return outcome;
  const context = input.conditionContext || {};
  const selected = context.preRollTalent === 'strong-minded' || context.obstinateTesterIds?.includes(actor.id);
  if (selected) consumeObstinate(draft, actor, { preRollTalent: 'strong-minded' });
  return outcome;
};

export function createAftermathApi({ api, currentEnvelope, absentAftermathSubjects, runAftermathCommand, stageAftermathClock, aftermathHealerOf, sequelaAmputation, aftermathAmputation, withHealingFumble }) {
  return {
    getAftermathState() {
      const stored = currentEnvelope().extensions?.v5?.aftermathRegister;
      return stored == null ? createAftermathState() : validateAftermathState(stored);
    },
    previewAftermathAdvance(input = {}) {
      const participants = aftermathSubjects(currentEnvelope());
      const state = api.getAftermathState();
      const preview = previewAftermathAdvance(state, { ...input, absentParticipantIds: absentAftermathSubjects(state, participants) });
      if (preview.status !== 'ready') return preview;
      return { ...preview, sequelaEvents: previewSequelaeAdvance(state, preview.days).map(event => ({ ...event, participantName: participants.find(row => row.id === event.participantId)?.name || null })), requiredDailyChecks: preview.requiredDailyChecks.map(check => {
        const patient = participants.find(row => row.id === check.participantId);
        return { ...check, participantName: patient?.name || null, score: patient ? aftermathEnduranceScore(patient) : null };
      }) };
    },
    /** F2-I occurrences that have no incident yet: the only way (with a lost-Wounds cause) to open one. */
    listAftermathProposals() {
      const linked = new Set(api.getAftermathState().incidents.filter(row => row.source.kind === 'critical').map(row => `${row.participantId}:${row.source.criticalId}`));
      return aftermathSubjects(currentEnvelope()).flatMap(participant => (participant.extensions?.v5?.criticalAftermath || [])
        .filter(record => !linked.has(`${participant.id}:${record.id}`))
        .map(record => ({
          participantId: participant.id, participantName: participant.name, criticalId: record.id, criticalWoundId: record.criticalWoundId,
          effectName: record.effectName, location: record.location,
          requiresSurgery: (record.sequela?.durableEffects || []).some(effect => effect.kind === 'surgery-required')
        })));
    },
    registerAftermathIncident(input = {}) {
      return runAftermathCommand('register-aftermath-incident', (state, draft) => {
        const refuse = reason => ({ status: 'refused', reason, receipt: { id: input.operationId ?? null, kind: 'incident', status: 'refused', reason } });
        const participant = subjectIn(draft, input.participantId);
        if (!participant) return refuse('unknown-subject');
        let source, requiresSurgery = false, id = input.id;
        if (input.criticalId != null) {
          // Lien par identifiant stable avec l'occurrence F2-I ; l'exigence de chirurgie vient de la table, jamais de la saisie.
          const record = (participant.extensions?.v5?.criticalAftermath || []).find(row => row.id === input.criticalId);
          if (!record) return refuse('critical-occurrence-not-found');
          source = { kind: 'critical', criticalId: record.id, criticalWoundId: record.criticalWoundId };
          requiresSurgery = (record.sequela?.durableEffects || []).some(effect => effect.kind === 'surgery-required');
          id ??= `incident:${record.id}`;
        } else if (typeof input.cause === 'string' && input.cause.trim()) {
          // Blessures perdues sans critique : le patient doit réellement en avoir perdu.
          if (!(Number(participant.hp) < Number(participant.maxHp))) return refuse('no-wounds-lost');
          source = { kind: 'wounds-lost', cause: input.cause.trim() };
          id ??= `incident:${input.operationId}`;
        } else return refuse('incident-source-required');
        return registerWoundIncident(state, { id, operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, participantId: participant.id, source, subjectKind: input.subjectKind, bandaged: input.bandaged, requiresSurgery, owner: aftermathOwnership(draft, participant) });
      });
    },
    advanceAftermathCalendar(input = {}) {
      return runAftermathCommand('advance-aftermath-calendar', (state, draft) => {
        const participants = aftermathSubjects(draft);
        const enduranceScores = {};
        for (const incident of state.incidents) {
          const patient = participants.find(row => row.id === incident.participantId);
          const score = patient ? aftermathEnduranceScore(patient) : null;
          if (score !== null) enduranceScores[incident.participantId] = score;
        }
        const outcome = advanceAftermathCalendar(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, days: input.days, dailyTests: input.dailyTests, enduranceScores, absentParticipantIds: absentAftermathSubjects(state, participants), testers: Object.fromEntries(participants.map(row => [row.id, row])), conditionContext: input.conditionContext || {}, conditionContexts: input.conditionContexts || {} });
        if (outcome.receipt.status !== 'applied') return outcome;
        // Un seul temps (C39) : les mêmes jours avancent l'horloge de campagne, dans la même commande (un seul ↶).
        const clocked = stageAftermathClock(draft, { days: outcome.receipt.days, operationId: input.operationId });
        if (!clocked.ok) return { ...outcome, receipt: { ...outcome.receipt, status: 'refused', reason: 'campaign-time-requires-input', needsInput: clocked.needsInput } };
        outcome.afterApply = next => {
          const staged = stageAftermathClock(next, { days: outcome.receipt.days, operationId: input.operationId });
          if (!staged.ok) throw new Error('Horloge de campagne : avance impossible');
          for (const check of outcome.receipt.processedDailyChecks || []) {
            const context = { ...(input.conditionContext || {}), ...(input.conditionContexts?.[check.participantId] || {}) };
            const chosen = context.preRollTalent === 'strong-minded' || context.obstinateTesterIds?.includes(check.participantId);
            if (chosen) consumeObstinate(staged.state, subjectIn(staged.state, check.participantId), { preRollTalent: 'strong-minded' });
          }
          return staged.state;
        };
        return outcome;
      });
    },
    /** Patient retiré du combat : l'incident est archivé, l'historique reste, plus aucun Test n'est attendu. */
    archiveAftermathIncident(input = {}) {
      return runAftermathCommand('archive-aftermath-incident', (state, draft) => {
        const incident = state.incidents.find(row => row.id === input.incidentId);
        if (incident && subjectIn(draft, incident.participantId)) return { status: 'refused', reason: 'subject-still-present', receipt: { id: input.operationId ?? null, kind: 'archive-incident', status: 'refused', reason: 'subject-still-present', incidentId: input.incidentId } };
        return archiveAftermathIncident(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, incidentId: input.incidentId });
      });
    },
    /** Maladie d'un sujet parti (ancien suivi, scène suspendue) : archivage, l'historique reste. */
    archiveAftermathDisease(input = {}) {
      return runAftermathCommand('archive-aftermath-disease', (state, draft) => {
        const disease = (state.diseases || []).find(row => row.id === input.diseaseId);
        if (disease && subjectIn(draft, disease.participantId)) return { status: 'refused', reason: 'subject-still-present', receipt: { id: input.operationId ?? null, kind: 'archive-disease', status: 'refused', reason: 'subject-still-present', diseaseId: input.diseaseId } };
        return archiveAftermathDisease(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, diseaseId: input.diseaseId });
      });
    },
    /** Séquelle orpheline (sujet parti sans scène à reprendre) : archivage, l'historique reste. */
    archiveAftermathSequela(input = {}) {
      return runAftermathCommand('archive-aftermath-sequela', (state, draft) => {
        const sequela = (state.sequelae || []).find(row => row.id === input.sequelaId);
        if (sequela && subjectIn(draft, sequela.participantId)) return { status: 'refused', reason: 'subject-still-present', receipt: { id: input.operationId ?? null, kind: 'archive-sequela', status: 'refused', reason: 'subject-still-present', sequelaId: input.sequelaId } };
        return archiveAftermathSequela(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId });
      });
    },
    /** « Elle est soignée » (décision du MJ, sans Test) : PV au maximum, Hémorragiques retirés, suivis de Blessures perdues clos. Annulable. */
    healAftermathFully(input = {}) {
      return runAftermathCommand('heal-aftermath-fully', (state, draft) => {
        const patient = subjectIn(draft, input.participantId);
        if (!patient) return { status: 'refused', reason: 'unknown-subject', receipt: { id: input.operationId ?? null, kind: 'full-heal', status: 'refused', reason: 'unknown-subject', participantId: input.participantId } };
        const outcome = healAftermathFully(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, participantId: patient.id, hp: patient.hp, maxHp: patient.maxHp });
        if (outcome.receipt.status === 'applied') {
          const receipt = outcome.receipt;
          outcome.afterApply = next => writePatient(next, patient.id, target => {
            const healing = healV5Wounds(target, Math.max(0, Number(target.maxHp) - Number(target.hp)));
            target.hp = healing.participant.hp;
            target.states = healing.participant.states;
            target.extensions = healing.participant.extensions;
            receipt.healed = healing.hpDelta;
            receipt.currentWoundsAfter = target.hp;
            if (healing.reminders?.length) receipt.reminders = healing.reminders;
          });
        }
        return outcome;
      });
    },
    treatAftermathWound(input = {}) {
      return runAftermathCommand('treat-aftermath-wound', (state, draft) => {
        const incident = state.incidents.find(row => row.id === input.incidentId);
        const patient = incident && subjectIn(draft, incident.participantId);
        const refuse = reason => ({ status: 'refused', reason, receipt: { id: input.operationId ?? null, kind: 'treatment', status: 'refused', reason, incidentId: input.incidentId } });
        if (incident && !patient) return refuse('subject-unavailable');
        // Un homoncule ne guérit que par guérison naturelle ou par magie : ni Soin ni médecine.
        if (patient && !previewFamiliarHealing(patient, { kind: 'heal' }).ok) return refuse('familiar-healing');
        const found = incident ? aftermathHealerOf(draft, incident.subjectKind === 'animal' ? 'animal-care' : 'heal', input) : { ok: false };
        const outcome = treatWoundIncident(state, { ...aftermathTestOptions(healerParticipant(draft, input), input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, incidentId: input.incidentId, healer: found.ok ? found.healer : null, roll: input.roll, wounds: Number(patient?.hp) || 0, supplies: input.supplies, difficultyDR: input.difficultyDR ?? 0, d10: input.d10 ?? null, inCombat: input.inCombat === true, bleedingOnly: input.bleedingOnly === true, surgeryChoice: input.surgeryChoice ?? null });
        countAftermathTest(draft, state, outcome, healerParticipant(draft, input), input);
        if (outcome.receipt.reason === 'healer-skill-required' && found.reason) outcome.receipt.reason = found.reason;
        signExternalHealer(outcome, found);
        if (outcome.receipt.status === 'applied') {
          const receipt = outcome.receipt;
          // Même chemin que les autres soins : Empaleuse fiché, Empoisonné à 0, plafond de Blessures, Hémorragiques retirés par Blessure rendue.
          outcome.afterApply = next => writePatient(next, patient.id, target => {
            const planned = receipt.bleedingOnly ? receipt.bleedingToRemove : receipt.healed;
            if (planned > 0) {
              const hpBefore = target.hp;
              const ceilingProbe = receipt.bleedingOnly ? { ...target, maxHp: Number(target.hp) + planned + 1 } : target;
              const healing = healV5Wounds(ceilingProbe, planned);
              target.states = healing.participant.states;
              if (!receipt.bleedingOnly) {
                target.hp = healing.participant.hp;
                target.extensions = healing.participant.extensions;
              }
              receipt.healed = receipt.bleedingOnly ? 0 : healing.hpDelta;
              receipt.bleedingRemoved = healing.removed.length;
              if (healing.healingBlockedByLodgedProjectiles) receipt.healingBlockedByLodgedProjectiles = healing.healingBlockedByLodgedProjectiles;
              if (receipt.bleedingOnly) target.hp = hpBefore;
            }
            if (receipt.fumbleDamage) target.hp = Math.max(0, Number(target.hp) - receipt.fumbleDamage);
            receipt.currentWoundsAfter = target.hp;
          });
        }
        return outcome;
      });
    },
    treatAftermathInfection(input = {}) {
      return runAftermathCommand('treat-aftermath-infection', (state, draft) => {
        const incident = state.incidents.find(row => row.id === input.incidentId);
        const gone = consultationOnly(input, 'infection-treatment', incident, incident && subjectIn(draft, incident.participantId), { incidentId: input.incidentId });
        if (gone) return gone;
        const found = input.remedy === true || !incident ? { ok: false } : aftermathHealerOf(draft, incident.subjectKind === 'animal' ? 'animal-care' : 'heal', input);
        const outcome = treatInfection(state, { ...aftermathTestOptions(healerParticipant(draft, input), input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, incidentId: input.incidentId, healer: found.ok ? found.healer : null, roll: input.roll ?? null, remedy: input.remedy === true });
        if (!input.remedy) countAftermathTest(draft, state, outcome, healerParticipant(draft, input), input);
        if (outcome.receipt.reason === 'healer-skill-required' && found.reason) outcome.receipt.reason = found.reason;
        signExternalHealer(outcome, found);
        return outcome;
      });
    },
    treatAftermathSurgicalIncident(input = {}) {
      return runAftermathCommand('treat-aftermath-surgery', (state, draft) => {
        const incident = state.incidents.find(row => row.id === input.incidentId);
        const patient = incident && subjectIn(draft, incident.participantId);
        const record = incident?.source.kind === 'critical' ? (patient?.extensions?.v5?.criticalAftermath || []).find(row => row.id === incident.source.criticalId) : null;
        const gone = consultationOnly(input, 'surgery', incident, patient, { incidentId: input.incidentId });
        if (gone) return gone;
        const found = aftermathHealerOf(draft, 'heal', input);
        const outcome = treatSurgicalIncident(state, { ...aftermathTestOptions(healerParticipant(draft, input), input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, incidentId: input.incidentId, healer: found.ok ? found.healer : null, roll: input.roll, surgeryRequired: sequelaAmputation(record) === 'occurred' || (record?.sequela?.durableEffects || []).some(effect => effect.kind === 'surgery-deadline'), d10: input.d10 ?? null, wounds: Number(patient?.hp) || 0 });
        countAftermathTest(draft, state, outcome, healerParticipant(draft, input), input);
        if (outcome.receipt.reason === 'healer-skill-required' && found.reason) outcome.receipt.reason = found.reason;
        signExternalHealer(outcome, found);
        if (outcome.receipt.status === 'applied' && outcome.receipt.fumbleDamage) {
          outcome.afterApply = next => writePatient(next, patient.id, target => { target.hp = Math.max(0, Number(target.hp) - outcome.receipt.fumbleDamage); });
        }
        return outcome;
      });
    },
    /** Critique guéri (V5 p.172, 178) : États retirés, malus temporaires terminés (MJ), chirurgie faite si exigée ou si une amputation a eu lieu. */
    closeAftermathIncident(input = {}) {
      return runAftermathCommand('close-aftermath-incident', (state, draft) => {
        const refuse = (reason, details = {}) => ({ status: 'refused', reason, receipt: { id: input.operationId ?? null, kind: 'close-incident', status: 'refused', reason, incidentId: input.incidentId, ...details } });
        const incident = state.incidents.find(row => row.id === input.incidentId);
        const patient = incident && subjectIn(draft, incident.participantId);
        let statesCleared = true, wound = null, record = null, surgeryRequired = false;
        if (incident?.status === 'open' && incident.source.kind === 'critical') {
          if (!patient) return refuse('unknown-subject');
          record = (patient.extensions?.v5?.criticalAftermath || []).find(row => row.id === incident.source.criticalId);
          if (!record) return refuse('critical-occurrence-not-found');
          const amputation = aftermathAmputation(record);
          if (amputation === 'pending') return refuse('amputation-decision-pending');
          // Lésions, pertes et durables (J2) : un critique n'est guéri que quand chacune de ses séquelles a un suivi terminé ; l'historique et les effets permanents restent.
          const outstanding = sequelaeOutstanding(state, incident.id, { planned: planSequelae(record), amputation: sequelaAmputation(record) });
          if (outstanding.length) return refuse(outstanding.some(row => row.reason === 'not-opened') ? 'sequelae-follow-up-not-opened' : 'sequelae-follow-up-open', { outstanding });
          // Toute amputation exige la Chirurgie (p.178), y compris les pertes fonctionnelles et les pertes conditionnelles confirmées.
          surgeryRequired = sequelaAmputation(record) === 'occurred';
          wound = (patient.extensions?.v5?.criticalWounds || []).find(row => row.id === incident.source.criticalWoundId) || null;
          if ((record.sequela?.states || []).length) {
            // Un enregistrement sans stateIds (ancien ou non rattaché) n'est jamais validé tout seul : le MJ confirme.
            if (wound?.stateIds?.length) {
              const stateIds = new Set(wound.stateIds);
              statesCleared = !(patient.states || []).some(row => stateIds.has(row.id) && Number(row.level ?? 1) > 0);
            } else statesCleared = input.statesConfirmed === true;
          }
        }
        const outcome = closeAftermathIncident(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, incidentId: input.incidentId, statesCleared, temporaryEffectsEnded: input.temporaryEffectsEnded === true, surgeryRequired });
        if (outcome.receipt.status === 'applied' && wound) {
          outcome.afterApply = next => writePatient(next, patient.id, target => {
            target.extensions.v5.criticalWounds = (target.extensions.v5.criticalWounds || []).filter(row => row.id !== wound.id);
            const be = criticalDeathToughnessBonus(target);
            if (be !== null) {
              const reconciled = updateCriticalDeathCountdown(target, { round: next.combat?.round, toughnessBonus: be });
              if (reconciled.participant) Object.assign(target, reconciled.participant);
            }
            next.log = [{ id: uid(), kind: 'management', actorId: target.id, actorName: target.name,
              text: `${target.name} : Blessure Critique guérie (états et malus temporaires terminés) · ${record.effectName || record.id}`,
              detail: { kind: 'heal-critical-wound', incidentId: incident.id, criticalId: record.id } }, ...(next.log || [])].slice(0, 300);
          });
        }
        return outcome;
      });
    },
    /** Séquelles de la convalescence (F2-J2) : suivis, phases, décisions en attente, étapes proposées par incident et pertes de caractéristique à renvoyer à la fiche. */
    listAftermathSequelae() {
      const state = api.getAftermathState();
      const participants = aftermathSubjects(currentEnvelope());
      const day = state.calendar.currentDay;
      const incidents = state.incidents.filter(row => row.status === 'open' && row.source.kind === 'critical').map(incident => {
        const record = (participants.find(row => row.id === incident.participantId)?.extensions?.v5?.criticalAftermath || []).find(row => row.id === incident.source.criticalId);
        const planned = record ? planSequelae(record) : [];
        return { incidentId: incident.id, participantId: incident.participantId, planned, needsOpening: planned.some(item => !(state.sequelae || []).some(row => row.id === item.id)),
          outstanding: sequelaeOutstanding(state, incident.id, { planned, amputation: sequelaAmputation(record) }) };
      });
      const characteristics = {};
      for (const id of new Set((state.sequelae || []).map(row => row.participantId))) {
        const totals = sequelaCharacteristicTotals(sequelaEffectRows(state, id), { lifetime: 'permanent' });
        if (Object.keys(totals).length) characteristics[id] = totals;
      }
      return { day, sequelae: (state.sequelae || []).map(row => ({ ...cloneValue(row), phase: sequelaPhase(row, day), warnings: sequelaWarnings(state, row) })), incidents, pending: pendingSequelaDecisions(state), characteristics };
    },
    openAftermathSequelae(input = {}) {
      return runAftermathCommand('open-aftermath-sequelae', (state, draft) => {
        const incident = state.incidents.find(row => row.id === input.incidentId);
        const patient = incident && subjectIn(draft, incident.participantId);
        const record = incident?.source.kind === 'critical' ? (patient?.extensions?.v5?.criticalAftermath || []).find(row => row.id === incident.source.criticalId) : null;
        const toughnessBonus = Number.isSafeInteger(input.toughnessBonus) && input.toughnessBonus >= 0 ? input.toughnessBonus : (patient ? criticalDeathToughnessBonus(patient) : null);
        return openSequelae(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, incidentId: input.incidentId, record, toughnessBonus, facts: input.facts || {} });
      });
    },
    setAftermathSequelaFacts(input = {}) {
      return runAftermathCommand('set-aftermath-sequela-facts', (state, draft) => {
        const sequela = (state.sequelae || []).find(row => row.id === input.sequelaId);
        const patient = sequela && subjectIn(draft, sequela.participantId);
        const toughnessBonus = Number.isSafeInteger(input.toughnessBonus) && input.toughnessBonus >= 0 ? input.toughnessBonus : (patient ? criticalDeathToughnessBonus(patient) : null);
        return setSequelaFacts(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId, facts: input.facts || {}, toughnessBonus });
      });
    },
    immobilizeAftermathFracture(input = {}) {
      return runAftermathCommand('immobilize-aftermath-fracture', (state, draft) => {
        const found = aftermathHealerOf(draft, 'heal', input);
        const sequela = (state.sequelae || []).find(row => row.id === input.sequelaId);
        const patient = sequela && subjectIn(draft, sequela.participantId);
        const gone = consultationOnly(input, 'immobilization', sequela, patient, { sequelaId: input.sequelaId });
        if (gone) return gone;
        const outcome = immobilizeFracture(state, { ...aftermathTestOptions(healerParticipant(draft, input), input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId, healer: found.ok ? found.healer : null, roll: input.roll, d10: input.d10 ?? null, wounds: Number(patient?.hp) || 0 });
        countAftermathTest(draft, state, outcome, healerParticipant(draft, input), input);
        if (outcome.receipt.reason === 'healer-skill-required' && found.reason) outcome.receipt.reason = found.reason;
        signExternalHealer(outcome, found);
        return withHealingFumble(outcome, patient);
      });
    },
    unbindAftermathFracture(input = {}) {
      return runAftermathCommand('unbind-aftermath-fracture', state => unbindFracture(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId }));
    },
    resolveAftermathFracture(input = {}) {
      return runAftermathCommand('resolve-aftermath-fracture', (state, draft) => {
        const sequela = (state.sequelae || []).find(row => row.id === input.sequelaId);
        const patient = sequela && subjectIn(draft, sequela.participantId);
        // Patient absent d'une scène suspendue : sa Résistance est lue dans la scène (lecture seule), rien n'y est écrit.
        const suspended = !patient && sequela ? suspendedSubjectOf(draft, sequela.participantId) : null;
        const tester = patient || suspended;
        // Ancien suivi sans sujet lisible : le MJ saisit la Résistance de la fiche papier.
        const manualScore = manualEnduranceScore(input.enduranceScore);
        const outcome = resolveFractureHealing(state, { ...aftermathTestOptions(tester, input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId, enduranceScore: manualScore ?? (tester ? aftermathEnduranceScore(tester) : null), roll: input.roll ?? null });
        return outcome.receipt?.waived === false ? countAftermathTest(draft, state, outcome, patient || null, input) : outcome;
      });
    },
    treatAftermathTornMuscle(input = {}) {
      return runAftermathCommand('treat-aftermath-torn-muscle', (state, draft) => {
        const found = aftermathHealerOf(draft, 'heal', input);
        const sequela = (state.sequelae || []).find(row => row.id === input.sequelaId);
        const patient = sequela && subjectIn(draft, sequela.participantId);
        const gone = consultationOnly(input, 'muscle-heal', sequela, patient, { sequelaId: input.sequelaId });
        if (gone) return gone;
        const outcome = treatTornMuscle(state, { ...aftermathTestOptions(healerParticipant(draft, input), input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId, healer: found.ok ? found.healer : null, roll: input.roll, difficultyDR: input.difficultyDR ?? 0, d10: input.d10 ?? null, wounds: Number(patient?.hp) || 0 });
        countAftermathTest(draft, state, outcome, healerParticipant(draft, input), input);
        if (outcome.receipt.reason === 'healer-skill-required' && found.reason) outcome.receipt.reason = found.reason;
        signExternalHealer(outcome, found);
        return withHealingFumble(outcome, patient);
      });
    },
    confirmAftermathResetLimb(input = {}) {
      return runAftermathCommand('confirm-aftermath-reset-limb', state => confirmResetLimb(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId }));
    },
    recordAftermathPostEncounterTest(input = {}) {
      return runAftermathCommand('record-aftermath-post-encounter-test', (state, draft) => {
        const sequela = (state.sequelae || []).find(row => row.id === input.sequelaId);
        const patient = sequela && subjectIn(draft, sequela.participantId);
        // Patient absent d'une scène suspendue : sa Résistance est lue dans la scène (lecture seule), rien n'y est écrit.
        const suspended = !patient && sequela ? suspendedSubjectOf(draft, sequela.participantId) : null;
        const tester = patient || suspended;
        // Ancien suivi sans sujet lisible : le MJ saisit la Résistance de la fiche papier.
        const manualScore = manualEnduranceScore(input.enduranceScore);
        const outcome = recordPostEncounterTest(state, { ...aftermathTestOptions(tester, input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId, enduranceScore: manualScore ?? (tester ? aftermathEnduranceScore(tester) : null), roll: input.roll });
        return countAftermathTest(draft, state, outcome, patient || null, input);
      });
    },
    decideAftermathSurgeryDeadline(input = {}) {
      return runAftermathCommand('decide-aftermath-surgery-deadline', state => decideSurgeryDeadline(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId, footLost: input.footLost, side: input.side ?? null }));
    },
    recordAftermathRelearning(input = {}) {
      return runAftermathCommand('record-aftermath-relearning', state => recordRelearning(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, sequelaId: input.sequelaId, hundredsOfXp: input.hundredsOfXp }));
    },
    decideAftermathImpressiveScars(input = {}) {
      return runAftermathCommand('decide-aftermath-impressive-scars', (state, draft) => {
        const subject = subjectIn(draft, input.participantId);
        if (!subject) return { status: 'refused', reason: 'unknown-subject', receipt: { id: input.operationId ?? null, kind: 'scar-decision', status: 'refused', reason: 'unknown-subject' } };
        return decideImpressiveScars(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, participantId: input.participantId, agreed: input.agreed, owner: aftermathOwnership(draft, subject) });
      });
    },
    /** Perte de caractéristique décidée par le MJ (V5 p.177). Rien n'est écrit sur la fiche : la valeur est conservée avec sa provenance pour le retour futur. */
    recordAftermathCharacteristicLoss(input = {}) {
      return runAftermathCommand('record-aftermath-characteristic-loss', (state, draft) => {
        const subject = subjectIn(draft, input.participantId);
        if (!subject) return { status: 'refused', reason: 'unknown-subject', receipt: { id: input.operationId ?? null, kind: 'characteristic-loss', status: 'refused', reason: 'unknown-subject' } };
        return recordCharacteristicLoss(state, { operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, participantId: input.participantId, carac: input.carac, amount: input.amount, base: input.base ?? null, advances: input.advances ?? null, reason: input.reason, owner: aftermathOwnership(draft, subject) });
      });
    },
    registerAftermathDisease(input = {}) {
      return runAftermathCommand('register-aftermath-disease', (state, draft) => {
        // Un sujet de scène suspendue peut recevoir un suivi au registre (consultation seule, rien n'est écrit sur lui).
        const subject = subjectIn(draft, input.participantId) || suspendedSubjectOf(draft, input.participantId);
        if (!subject) return { status: 'refused', reason: 'unknown-subject', receipt: { id: input.operationId ?? null, kind: 'disease', status: 'refused', reason: 'unknown-subject' } };
        return registerDisease(state, { id: input.id ?? `disease:${input.operationId}`, operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, participantId: input.participantId, label: input.label, durationDays: input.durationDays, sequelaId: (state.sequelae || []).some(row => row.id === input.sequelaId && row.kind === 'disease' && row.participantId === input.participantId) ? input.sequelaId : null, owner: aftermathOwnership(draft, subject) });
      });
    },
    careForAftermathDisease(input = {}) {
      return runAftermathCommand('care-aftermath-disease', (state, draft) => {
        const disease = (state.diseases || []).find(row => row.id === input.diseaseId);
        const gone = consultationOnly(input, 'disease-care', disease, disease && subjectIn(draft, disease.participantId), { diseaseId: input.diseaseId });
        if (gone) return gone;
        const found = aftermathHealerOf(draft, 'heal', input);
        const outcome = careForDisease(state, { ...aftermathTestOptions(healerParticipant(draft, input), input), operationId: input.operationId, expectedRevision: input.expectedRevision ?? state.revision, diseaseId: input.diseaseId, healer: found.ok ? found.healer : null, roll: input.roll, difficultyDR: input.difficultyDR ?? 0, rested: input.rested === true });
        countAftermathTest(draft, state, outcome, healerParticipant(draft, input), input);
        if (outcome.receipt.reason === 'healer-skill-required' && found.reason) outcome.receipt.reason = found.reason;
        signExternalHealer(outcome, found);
        return outcome;
      });
    },
  };
}
