import {wrathForcedPrayerGate,wrathForcedPrayerLift} from './v5-divine-prayer-caps.js';
/** Pure V5 turn transition; every die is an explicit input and all actors share one commit. */
import {expireDivineEffects,expireDivineStasis} from './v5-divine-engine.js';
import { withExpiredEngagements } from './store/api-engagements.js';
import {refreshEffectLayers} from './v5-magic-effects.js';
import { effectiveOrder, nextTurn, readAdvancedTurn, playTurnNow } from './turn-order.js';
import { advanceV5Effects, acquireV5Conditions } from './v5-effects.js';
import { getV5CriticalEffect } from '../data/v5-crits.js';
import { processCombatTurnSpells, shieldAtTurnStart, recurringSpellHits, roundSpellEffects } from './v5-magic-turn.js';
import { advanceGameClock, createGameClock, deriveTurnPhasePlan, readCombatPosition } from './v5-game-time.js';
import { expireDivineAtClock } from './v5-divine-store.js';
import { resolveV5ConditionTestContext } from './v5-test-context.js';
import { v5CombatActionClock } from './v5-resources.js';
import { collectRoundTraitEffects, applyTraitPatches, momentumCount } from './trait-effects.js';
import { engagedWith } from './engagements.js';
import { collectDivineRecurringEffects } from './v5-divine-recurring.js';
import { inDivineStasis } from './v5-divine-effects-gear.js';
import { syncDivineMagicSuppression } from './v5-divine-effects-zones.js';

const kinds = { fireRoll: 'd10', bleedingDeathRoll: 'd10', fireCriticalRoll: 'd100', bleedingEnduranceTest: 'test', poisonEnduranceTest: 'test', recoveryTest: 'test', currentWounds: 'manual' };
function brokenEscapeTurnGate(state){
 const actor=state.combat?.participants?.find(row=>row.id===state.combat?.currentActorId);
 const context=actor&&resolveV5ConditionTestContext(actor,{characteristic:'Ag',isAction:true,involvesMovement:true,runningOrHiding:true,requiresSight:false,reliesOnSight:false});
 if(!(context?.levels?.brise>0))return null;
 const {encounterId,turnId}=v5CombatActionClock(state);
 if(!turnId)return {status:'requires-input',code:'BROKEN_ESCAPE_CLOCK',error:'Horloge canonique du Tour requise pour vérifier la fuite de Brisé.',needsInput:[{field:'clock.turnId',label:'Établir l’horloge canonique du Tour.'}]};
 const sequence=state.extensions?.v5?.brokenEscape?.byActorId?.[actor.id];
 if(sequence?.turnId===turnId&&sequence.factsCommitted===true&&sequence.visibleToAnyEnemy===false)return null;
 if(sequence?.turnId===turnId&&sequence.fleeCommitted===true&&sequence.sprintCommitted===true)return null;
 // Audit 1.6 : Move (Flee) confirmé « hors de vue de tous les ennemis » vaut sortie de vue ; Sprint non requis.
 if(sequence?.turnId===turnId&&sequence.fleeCommitted===true&&sequence.visibleToAnyEnemy===false)return null;
 // Audit 1.6 : décision MJ explicite enregistrée (DIV-BROKEN-MIDTURN-01) pour ce Tour.
 if(sequence?.turnId===turnId&&sequence.midturnDecision===true)return null;
 const key=JSON.stringify([encounterId,turnId]),ledger=state.extensions?.v5?.actionLedger||{quotaUsage:[]};
 const actionSpent=(ledger.quotaUsage||[]).some(row=>row.actorId===actor.id&&row.quotaId==='system:turn-action'&&row.scope==='turn'&&row.scopeKey===key&&row.used>0)||(state.extensions?.v5?.standardTurnActions||[]).some(row=>row.actorId===actor.id&&row.encounterId===encounterId&&row.turnId===turnId);
 if(actionSpent&&!(sequence?.turnId===turnId&&sequence?.fleeCommitted))return {status:'blocked',code:'DIV-BROKEN-MIDTURN-01',error:'Une Action a été dépensée avant Move (Flee) : décision MJ explicite requise pour cette occurrence.',needsInput:[{field:'decision.DIV-BROKEN-MIDTURN-01',label:'Décision MJ explicite requise; aucune Action supplémentaire ni report automatique.'}]};
 return {status:'blocked',code:'BROKEN_ESCAPE_REQUIRED',error:'Brisé exige Move (Flee), puis Action (Sprint) si visible, ou une attestation MJ hors vue.',needsInput:[{field:'brokenEscapeFacts.visibleToAnyEnemy',label:'Résoudre Flee/Sprint ou confirmer explicitement hors vue.'}]};
}
// Tour avancé : `undefined` laisse le champ tel quel (absent reste absent), `null` l'efface, un objet le remplace.
function withAdvancedTurn(v5, value) {
  if (value === undefined) return v5;
  const { advancedTurn, ...rest } = v5;
  return value ? { ...rest, advancedTurn: value } : rest;
}
// Refonte E7a (CA25 bis) : `playNow` = « Jouer son tour maintenant » de ce combattant. Même transition de Tour que « Tour
// suivant » (horloge, turnIndex, début de Tour du combattant imposé, demandes de saisie), sans fin de Tour de celui qu'on
// interrompt : il reprend ensuite son Tour (sans rejouer son début) et sa fin de Tour garde son moment d'aujourd'hui.
export function previewV5Turn(state, { inputs = {}, playNow = null } = {}) {
  const before = structuredClone(state);
  const combat = before.combat || {};
  if (!combat.round) return { status: 'idle', ready: false, baseRevision: state.localRevision || 0, requests: [] };
  // Les verrous de fin de Tour (prière forcée du Courroux, fuite de Brisé) portent sur le Tour interrompu : ils jouent à sa reprise.
  if (!playNow) {
  const prayerGate=wrathForcedPrayerGate(before,combat.currentActorId,{endingTurn:true});if(prayerGate)return {...prayerGate,baseRevision:before.localRevision||0,requests:[]};
  const brokenGate=brokenEscapeTurnGate(before);if(brokenGate)return {...brokenGate,ready:false,baseRevision:before.localRevision||0,requests:[]};
  }
  const prayerLift=wrathForcedPrayerLift(before,combat.currentActorId);
  // Le froid prend effet sur l'ordre automatique au prochain Round, jamais sur les Tours en cours.
  const order = before.extensions?.v5?.orderRound===combat.round?effectiveOrder(combat.participants || [],{mode:'manual',order:combat.order}):effectiveOrder(combat.participants || [], { mode: combat.orderMode, order: combat.order,autoOrder:before.extensions?.v5?.combatInitiativeResolution?.order,round:combat.round });
  // Tour avancé (refonte E4c) : `advancedTurn` est retiré de la transition (il vit dans extensions.v5, pas dans combat).
  let nextAdvancedTurn, transition;
  if (playNow) {
    // L'ordre ne change pas ; le combattant imposé prend le Tour dans le même Round.
    const advanced = playTurnNow({ participants: combat.participants, order, currentActorId: combat.currentActorId, round: combat.round,
      advanced: before.extensions?.v5?.advancedTurn, participantId: playNow });
    if (!advanced.ok) return { status: 'refused', ready: false, baseRevision: state.localRevision || 0, requests: [], error: advanced.reason };
    transition = { currentActorId: advanced.currentActorId, round: combat.round };
    nextAdvancedTurn = advanced.advancedTurn;
  } else ({ advancedTurn: nextAdvancedTurn, ...transition } = nextTurn({ participants: combat.participants, order, currentActorId: combat.currentActorId, round: combat.round, advanced: before.extensions?.v5?.advancedTurn }));
  // Celui qui reprend son tour après un tour avancé a déjà eu son début de Tour : il n'est pas rejoué.
  const resumingTurn = !playNow && Boolean(readAdvancedTurn(before.extensions?.v5?.advancedTurn, combat.round)?.resumeActorId) && transition.round === combat.round
    && transition.currentActorId === before.extensions.v5.advancedTurn.resumeActorId;
  if (!transition.currentActorId) return { status: 'idle', ready: false, baseRevision: state.localRevision || 0, requests: [] };
  const fromPosition = readCombatPosition(before);
  const turn = fromPosition.turnIndex;
  const clock = before.extensions?.v5?.gameClock || createGameClock(before);
  if (JSON.stringify(clock.combat) !== JSON.stringify(fromPosition)) return { status: 'clock-conflict', ready: false,
    baseRevision: before.localRevision || 0, requests: [], error: 'La projection de l’horloge ne correspond pas au combat canonique.' };
  let toPosition = { ...fromPosition, round: transition.round, turnIndex: turn + 1, currentActorId: transition.currentActorId };
  let phasePlan;
  try { phasePlan = deriveTurnPhasePlan({ from: fromPosition, to: toPosition }); }
  catch (error) { return { status: 'clock-conflict', ready: false, baseRevision: before.localRevision || 0, requests: [], error: error.message }; }
  const phaseRows = name => phasePlan.filter(item => item.phase === name);
  const phaseRow = name => phaseRows(name).at(-1) || null;
  const requests = [], receipts = [], effectLogs = [], performedTests = [];
  const noteTests = result => performedTests.push(...(result.performedTests || []));
  let participants = (combat.participants || []).map(participant => structuredClone(participant));
  const runPhase = (phase, rows) => {
    const start = rows[0], finish = rows.at(-1);
    if (!start || !finish) throw new Error(`Plan de phases incomplet : ${phase}`);
    const { round, actorId, turnIndex: serial } = start;
    participants = participants.map(participant => {
      // Combat clocks for actors waiting to enter the scene do not advance.
      if (phase === 'endOfRound' && participant.zone !== 'active') return participant;
      // Lumière de stase : rien n'avance pour le porteur (États, pertes, expirations) ; seule sa couche de stase suit son échéance.
      if (inDivineStasis(participant)) {
        const opening = expireDivineStasis(participant, { ...start, turn: start.turnIndex }), closing = expireDivineStasis(opening.participant, { ...finish, turn: finish.turnIndex });
        const ended = opening.removed.concat(closing.removed);
        if (!ended.length) return participant;
        effectLogs.push({ id: `v5-turn:${before.localRevision || 0}:${serial}:${phase}:${participant.id}`, kind: 'effect', actorId: participant.id, actorName: participant.name,
          text: `${participant.name} · fin de la stase`, detail: { phase, round, turn: serial, removed: ended.map(id => ({ id, kind: 'divine-effect' })) } });
        return refreshEffectLayers(closing.participant, participant);
      }
      const beforeDivine=expireDivineEffects(participant,{...start,turn:start.turnIndex});
      if(beforeDivine.removed.length)participant=refreshEffectLayers(beforeDivine.participant,participant);
      const data = inputs[participant.id] || {};
      const receipt = advanceV5Effects(participant, { phase, round, actorId, turn: serial }, data);
      for (const need of receipt.needsInput) requests.push({ ...need, participantId: participant.id, participantName: participant.name, kind: kinds[need.field] || 'integer' });
      let updated = receipt.participant;
      for (const critical of receipt.criticalRequests) {
        if (!Number.isInteger(data.fireCriticalRoll) || data.fireCriticalRoll < 1 || data.fireCriticalRoll > 100) {
          requests.push({ participantId: participant.id, participantName: participant.name, field: 'fireCriticalRoll', kind: 'd100', label: 'Critique de feu au corps : jet de gravité d100', bonus: critical.bonus });
          continue;
        }
        const severity = data.fireCriticalRoll + critical.bonus;
        const effect = getV5CriticalEffect(critical.location, severity);
        if (!effect) throw new Error('Table de critique V5 absente');
        updated.hp = Math.max(0, updated.hp - effect.parsed.extraWounds);
        const acquired = acquireV5Conditions(updated, effect.parsed.states, { authorId: participant.id, targetId: participant.id, round, toughnessBonus: data.toughnessBonus, source: { kind: 'fire-critical', severity } });
        updated = acquired.participant;
        receipt.acquiredInstances += acquired.acquiredInstances;
        receipt.removed.push(...acquired.removed);
        for (const need of acquired.needsInput) requests.push({ ...need, participantId: participant.id, participantName: participant.name, kind: kinds[need.field] || 'integer' });
        receipt.reminders.push(`Critique au corps ${severity} : ${effect.name}. ${effect.eff}`);
        receipt.reminders.push(...effect.parsed.reminders);
        if (effect.parsed.death) { receipt.death = true; receipt.deathCause ??= 'fire'; receipt.deathSource ??= 'fire-critical'; }
        receipt.fireCritical = { ...critical, roll: data.fireCriticalRoll, severity, effect };
      }
      // Mort proposée par un état (Hémorragique, Empoisonné, Suffocation, critique de feu) : décision MJ en attente,
      // confirmée par decideStateDeath, qui pose la mort V5 et sa cause pour la carte.
      if (receipt.death && updated.extensions?.v5?.dead !== true) {
        updated = { ...updated, extensions: { ...(updated.extensions || {}), v5: { ...(updated.extensions?.v5 || {}),
          pendingStateDeath: { id: `state-death:${participant.id}:${round}:${serial}:${phase}`, cause: receipt.deathCause || 'blood', source: receipt.deathSource || null, round, phase,
            reminders: receipt.reminders.filter(text => /mort|décès|Hémorragique|Empoisonné|Critique/i.test(text)) } } } };
      }
      const afterDivine=expireDivineEffects(updated,{...finish,turn:finish.turnIndex});
      if(afterDivine.removed.length)updated=refreshEffectLayers(afterDivine.participant,updated);
      receipt.removed.push(...beforeDivine.removed.concat(afterDivine.removed).map(id=>({id,kind:'divine-effect'})));
      receipt.participant = updated;
      receipt.hpDelta = (Number(updated.hp) || 0) - (Number(participant.hp) || 0);
      receipts.push({ participantId: participant.id, phase, ...receipt });
      if (receipt.hpDelta || receipt.removed.length || receipt.acquiredInstances || receipt.reminders.length || receipt.fireCritical || receipt.death) {
        effectLogs.push({ id: `v5-turn:${before.localRevision || 0}:${serial}:${phase}:${participant.id}`,  kind: 'effect', actorId: participant.id, actorName: participant.name,
          text: `${participant.name} · ${phase === 'endOfRound' ? 'fin de Round' : phase === 'startOfTurn' ? 'début de Tour' : 'fin de Tour'}${receipt.hpDelta ? ` · ${-receipt.hpDelta} Blessures perdues` : ''}${receipt.removed.length ? ` · ${receipt.removed.length} effet(s) retiré(s)` : ''}${receipt.death ? ' · décès à confirmer par le MJ' : ''}`,
          detail: { ruleVersion: receipt.ruleVersion, phase, round, turn: serial, hpBefore: participant.hp, hpAfter: updated.hp,
            input: structuredClone(data), removed: receipt.removed, reminders: receipt.reminders, fireCritical: receipt.fireCritical || null, death: receipt.death } });
      }
      return updated;
    });
    // Apaisez les vents : une zone échue rétablit les sorts de ses présents.
    participants = syncDivineMagicSuppression(participants);
  };
  // Lumière de stase : les sorts, Traits et Tests imposés d'une étape laissent intacts les participants en stase (ni demande ni journal).
  const holdStasis = step => {
    const held = new Map(participants.filter(inDivineStasis).map(participant => [participant.id, participant]));
    if (!held.size) return step();
    const counts = [requests.length, effectLogs.length, performedTests.length];
    step();
    participants = participants.map(participant => held.get(participant.id) || participant);
    const free = row => !held.has(row?.participantId ?? row?.actorId);
    [requests, effectLogs, performedTests].forEach((rows, index) => rows.splice(counts[index], Infinity, ...rows.slice(counts[index]).filter(free)));
  };
  // Effets de Traits d'office (D5 b) : demandes dans `requests`, patches appliqués dans ce même état, donc un seul commit et un seul ↶.
  const traitPlans = [], traitReminders = [];
  const runTraits = (phase, row, extra = {}) => {
    const out = collectRoundTraitEffects({ participants, phase, round: row.round, turnIndex: row.turnIndex, actorId: row.actorId, inputs, ...extra });
    if (out.patches.length) participants = applyTraitPatches(participants, out.patches);
    for (const request of out.requests) requests.push({ ...request, participantName: request.participantName ?? participants.find(row => row.id === request.participantId)?.name });
    effectLogs.push(...out.logs);
    traitPlans.push(...out.plans.map(plan => ({ ...plan, phase })));
    traitReminders.push(...out.unresolved);
  };
  // Tests imposés des prières (miracles narratifs, F2) : début de Round et début du Tour du porteur, même forme de demandes.
  const runDivine = (phase, row) => {
    const out = collectDivineRecurringEffects({ participants, phase, round: row.round, turnIndex: row.turnIndex, actorId: row.actorId, inputs });
    participants = out.participants; requests.push(...out.requests); effectLogs.push(...out.logs);
  };
  if (playNow) {
    // Tour avancé : rien ne se termine pour celui qu'on interrompt ; seules les échéances « au prochain Tour de » l'avancé tombent.
    holdStasis(()=>{ participants = processCombatTurnSpells(participants, transition.round, transition.currentActorId, null); });
  } else {
  runPhase('endOfTurn', phaseRows('endOfTurn'));
  const ending=phaseRow('endOfTurn');
  const expiry=phaseRow('expiry'),caster=phaseRow('endOfCasterTurn');
  holdStasis(()=>{
  runTraits('endOfTurn', ending);
  const endedSpells=roundSpellEffects(participants,ending.phase,ending.round,inputs,ending.actorId);participants=endedSpells.participants;requests.push(...endedSpells.requests);effectLogs.push(...endedSpells.logs);noteTests(endedSpells);
  const closingSpells=roundSpellEffects(participants,expiry.phase,expiry.round,inputs,expiry.actorId);participants=closingSpells.participants;requests.push(...closingSpells.requests);effectLogs.push(...closingSpells.logs);noteTests(closingSpells);
  participants = processCombatTurnSpells(participants, transition.round, transition.currentActorId, { actorId: combat.currentActorId, round: combat.round });
  const casterSpells=roundSpellEffects(participants,caster.phase,caster.round,inputs,caster.actorId);participants=casterSpells.participants;requests.push(...casterSpells.requests);effectLogs.push(...casterSpells.logs);noteTests(casterSpells);
  });
  }
  if (transition.round > combat.round) {
    // Recette G-DIV-2 : les effets de sort de fin de Round (étouffement…) se résolvent avant l'expiration des couches
    // divines de ce même Round ; un Souffle « jusqu'à la fin du Round 6 » protège encore à ce passage.
    const endRound=phaseRows('endOfRound').at(-1),startRound=phaseRow('startOfRound');
    const roundSpells=row=>{const spells=roundSpellEffects(participants,row.phase,row.round,inputs,row.actorId); participants=spells.participants; requests.push(...spells.requests); effectLogs.push(...spells.logs);noteTests(spells);};
    holdStasis(()=>roundSpells(endRound));
    // Instable : l'Élan se lit tel qu'il est à la fin du Round, avant que les pertes de fin de Round ne le fassent tomber.
    const momentumAtRoundEnd = new Map(participants.map(participant => [participant.id, momentumCount(participant)]));
    runPhase('endOfRound', phaseRows('endOfRound'));
    holdStasis(()=>{
    runTraits('endOfRound', endRound, { engagedIdsOf: id => engagedWith({ participants }, participants, id),
      momentumOf: participant => momentumAtRoundEnd.get(participant.id) ?? momentumCount(participant) });
    roundSpells(startRound);
    runTraits('startOfRound', startRound);
    runDivine('startOfRound', startRound);
    });
  }
  if(transition.round>combat.round){transition.order=effectiveOrder(participants,{mode:combat.orderMode,order:combat.order,autoOrder:before.extensions?.v5?.combatInitiativeResolution?.order,round:transition.round});transition.currentActorId=transition.order[0] || null;}
  toPosition = { ...fromPosition, round: transition.round, turnIndex: turn + 1, currentActorId: transition.currentActorId };
  try { phasePlan = deriveTurnPhasePlan({ from: fromPosition, to: toPosition }); }
  catch (error) { return { status: 'clock-conflict', ready: false, baseRevision: before.localRevision || 0, requests: [], error: error.message }; }
  if (!resumingTurn) {
  runPhase('startOfTurn', phaseRows('startOfTurn'));
  const starting=phaseRow('startOfTurn');
  holdStasis(()=>{
  runDivine('startOfTurn', starting);
  const startSpells=roundSpellEffects(participants,starting.phase,starting.round,inputs,starting.actorId);participants=startSpells.participants;requests.push(...startSpells.requests);effectLogs.push(...startSpells.logs);noteTests(startSpells);
  participants = shieldAtTurnStart(participants, transition.currentActorId);
  // Sorts à coups récurrents (Lames Azurées) : portés au début du Tour de l'adversaire désigné.
  const recurring = recurringSpellHits(participants, transition.currentActorId, inputs);
  participants = recurring.participants;
  requests.push(...recurring.requests);
  effectLogs.push(...recurring.logs);
  noteTests(recurring);
  });
  }
  const nextActor = participants.find(participant => participant.id === transition.currentActorId);
  const uniqueRequests = requests.filter((request, index) => requests.findIndex(other => other.participantId === request.participantId && other.field === request.field) === index);
  const clockEvent = {
    // A repeated preview of the same state is the same CAS payload (safe to
    // retry); every accepted transition changes the base revision, while this
    // producer marker keeps it distinct from legacy Store.nextTurn events.
    id: `clock-v1:${clock.revision}:v5-${playNow ? 'play-now' : 'preview'}-${before.localRevision || 0}-${turn}-${toPosition.turnIndex}-${encodeURIComponent(toPosition.currentActorId)}`,
    baseRevision: clock.revision, kind: 'combat-transition', sceneId: fromPosition.sceneId,
    from: fromPosition, to: toPosition, phases: phasePlan
  };
  const clockResult = advanceGameClock(clock, clockEvent);
  if (!clockResult.ok) return { status: `clock-${clockResult.status}`, ready: false, baseRevision: before.localRevision || 0, requests: [], error: 'La transition de Tour n’a pas pu être validée sur l’horloge.' };
  let stateAfter = { ...before,
    ...(before.activeScene ? { activeScene: { ...before.activeScene, extensions: { ...(before.activeScene.extensions || {}), v5: { ...(before.activeScene.extensions?.v5 || {}), turnIndex: turn + 1 } } } } : {}),
    extensions: { ...(before.extensions || {}), v5: withAdvancedTurn({ ...(before.extensions?.v5 || {}), turnIndex: turn + 1,orderRound:transition.round, gameClock: clockResult.clock },
      transition.round > combat.round ? null : nextAdvancedTurn) },
    combat: { ...combat, participants, ...transition },
    log: [...(prayerLift?[{ id: `wrath-forced-lift:${before.localRevision || 0}:${turn}:${combat.currentActorId}`, kind: 'management', actorId: prayerLift.actorId, actorName: prayerLift.actorName,
      text: `Courroux 76-80 : Prière imposée levée — ${prayerLift.actorName} ne peut plus prier (${prayerLift.reason}) ; la sanction court jusqu’à son échéance de Rounds.` }]:[]),
      { id: `v5-turn:${before.localRevision || 0}:${turn}:management`,  kind: 'management', actorId: nextActor?.id, actorName: nextActor?.name,
      text: playNow ? `▶ ${nextActor?.name || '—'} joue son tour maintenant (puis reprise : ${participants.find(participant => participant.id === nextAdvancedTurn.resumeActorId)?.name || '—'})`
        : `▶ ${transition.round !== combat.round ? `Round ${transition.round} — ` : ''}Tour de ${nextActor?.name || '—'}` }, ...effectLogs, ...(before.log || [])].slice(0, 300) };
  const combatActions=stateAfter.extensions?.v5?.combatActions;
  if(combatActions?.byActorId?.[nextActor?.id]?.kind==='defensive'){
    const expired={...combatActions.byActorId};delete expired[nextActor.id];
    stateAfter={...stateAfter,extensions:{...stateAfter.extensions,v5:{...stateAfter.extensions.v5,combatActions:{...combatActions,byActorId:expired}}}};
  }
  const divineClock=expireDivineAtClock(stateAfter,{fromClock:clock,toClock:clockResult.clock,receipt:clockResult.receipt});
  if(!divineClock.ok)return {status:'requires-input',ready:false,baseRevision:before.localRevision||0,requests:[],error:divineClock.needsInput.map(row=>row.message).join(' '),needsInput:divineClock.needsInput};
  stateAfter=divineClock.state;
  // Engagements (p. 163) : une paire sans attaque pendant le Round qui s'achève cesse.
  if (transition.round > combat.round && combat.round > 0) stateAfter = withExpiredEngagements(stateAfter, combat.round);
  if (transition.round > combat.round) {
    const reminders = stateAfter.combat.participants.filter(participant => participant.zone === 'active' && (participant.extensions?.v5?.divineEffects || []).some(layer => layer.freeAttack))
      .map(participant => ({ id: `divine-free-attack:${transition.round}:${participant.id}`, kind: 'reminder', actorId: participant.id,
        text: `Attaque Rapide disponible pour ${participant.name} (Test d’Initiative +0, main principale).` }));
    stateAfter.log = [...reminders, ...(stateAfter.log || [])].slice(0, 300);
  }
  return { status: uniqueRequests.length ? 'requires-input' : 'ready', ready: !uniqueRequests.length,
    baseRevision: before.localRevision || 0, inputs: structuredClone(inputs), requests: uniqueRequests, receipts, transition, phases: clockResult.validatedPhases, clockReceipt: clockResult.receipt, state: stateAfter,
    ...(traitPlans.length ? { traitPlans } : {}), ...(traitReminders.length ? { traitReminders: [...new Set(traitReminders)] } : {}),
    performedTests: [...new Map(performedTests.map(test => [JSON.stringify([test.participantId,test.testKey]),test])).values()] };
}
