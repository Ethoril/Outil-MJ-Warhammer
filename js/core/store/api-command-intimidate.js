// Commandes « Rallier » et « Intimider » du Store (livre de base V5 p. 169). Chaque aperçu est recalculé dans la commande ; une seule commande,
// donc un seul Annuler, et une ligne de journal, que le Test réussisse ou non.
import { uid } from '../models.js';
import { previewRally as rallyPlan, previewIntimidation as intimidationPlan } from '../v5-command-intimidate.js';
import { loseMomentumUnderFear } from '../v5-combat-rules.js';
import { v5StoreActionClock } from '../v5-store-action.js';
import { consumeObstinate } from '../v5-obstinate.js';
import { assertMiscastConditionsKept, combatActionBlock, grappleTurnGateBlock, recordV5ActionUsage, standardV5ActionSpent } from './v5-action-guards.js';

const fail = message => { throw Object.assign(new Error(message), { userFacing: true }); };
const people = envelope => envelope.combat?.participants || [];
const find = (envelope, id) => people(envelope).find(row => row.id === id);
const withLog = (draft, actorId, targetId, text, detail) => ({ ...draft, log: [{ id: uid(), ts: Date.now(), kind: 'effect', actorId, targetId, text, detail }, ...(draft.log || [])].slice(0, 300) });
const mapPeople = (draft, change) => ({ ...draft, combat: { ...draft.combat, participants: people(draft).map(change) } });

/** L'Intimidation coûte l'Action du Tour : raison du refus, sinon `null`. Sans Tour suivi, le MJ juge. */
function actionRefusal(envelope, actor) {
  const clock = v5StoreActionClock(envelope);
  if (!actor || !clock.encounterId || !clock.turnId) return null;
  if (envelope.combat?.currentActorId !== actor.id) return `Ce n’est pas le Tour de ${actor.name || actor.id}.`;
  if (standardV5ActionSpent(envelope, actor.id, clock) || combatActionBlock(envelope, actor.id)) return 'Une Action a déjà été dépensée pendant ce Tour.';
  return grappleTurnGateBlock(envelope, { action: { type: 'skill', name: 'Intimidation' }, v5: { context: { isAction: true } } }, actor)?.error || null;
}

export function createCommandIntimidateApi({ api, currentEnvelope }) {
  const rally = (envelope, leaderId, input, resolutionId) => rallyPlan({ participants: people(envelope), leaderId, input, clock: v5StoreActionClock(envelope), resolutionId });
  const intimidation = (envelope, actorId, input, resolutionId) => {
    const clock = v5StoreActionClock(envelope), refusal = actionRefusal(envelope, find(envelope, actorId));
    return refusal ? { status: 'blocked', reason: refusal }
      : intimidationPlan({ participants: people(envelope), actorId, input, clock, encounterId: clock.encounterId || 'default-encounter', resolutionId });
  };
  const ready = plan => (plan.status === 'ready' ? plan : fail(plan.reason || 'La situation a changé : recalculez.'));
  return {
    previewRally: (leaderId, input = {}) => ({ ...rally(currentEnvelope(), leaderId, input), baseRevision: currentEnvelope().localRevision || 0 }),
    /** Ralliement : Action gratuite, l'Action du Tour n'est pas touchée. Double clic refusé : `input.baseRevision` est la révision de l'aperçu. */
    applyRally(leaderId, input = {}) {
      const expected = Number.isInteger(input.baseRevision) ? input.baseRevision : currentEnvelope().localRevision || 0;
      ready(rally(currentEnvelope(), leaderId, input));
      const resolutionId = `rally:${uid()}`;
      return api.executeCommand('rally-allies-v5', draft => {
        if (draft.localRevision !== expected) throw Object.assign(new Error('Le combat a changé depuis l’aperçu : recalculez le ralliement.'), { userFacing: true, code: 'RALLY_STALE' });
        const plan = ready(rally(draft, leaderId, input, resolutionId)), changed = new Map(plan.patches.map(row => [row.id, row]));
        const next = mapPeople(draft, row => (changed.has(row.id) ? assertMiscastConditionsKept(row, changed.get(row.id)) : row));
        consumeObstinate(next, find(next, leaderId), input.context);
        return withLog(next, leaderId, plan.patches.length === 1 ? plan.patches[0].id : null, `Commandement · ${plan.summary}`,
          { kind: 'leadership-rally', roll: input.roll, sl: plan.sl, budget: plan.budget, targetIds: plan.patches.map(row => row.id) });
      });
    },
    previewIntimidation: (actorId, input = {}) => intimidation(currentEnvelope(), actorId, input),
    /** Intimidation : une Action, dépensée même si le Test échoue ; Peur posée sur chaque cible non immunisée. */
    applyIntimidation(actorId, input = {}) {
      const resolutionId = `intimidation:${uid()}`;
      ready(intimidation(currentEnvelope(), actorId, input, resolutionId));
      return api.executeCommand('intimidate-v5', draft => {
        const plan = ready(intimidation(draft, actorId, input, resolutionId)), fears = new Map(plan.outcomes.filter(row => row.states.length).map(row => [row.id, row.states]));
        const next = mapPeople(draft, row => {
          if (fears.has(row.id)) return loseMomentumUnderFear({ ...row, states: [...(row.states || []).filter(state => !fears.get(row.id).some(fear => fear.id === state.id)), ...fears.get(row.id)] });
          // Maladresse « −1 DR à la prochaine Action » : cette Action la consomme.
          const queued = row.id === actorId ? row.extensions?.v5?.combatEffects : null;
          return queued?.some(effect => effect.kind === 'next-action-sl')
            ? { ...row, extensions: { ...row.extensions, v5: { ...row.extensions.v5, combatEffects: queued.filter(effect => effect.kind !== 'next-action-sl') } } } : row;
        });
        consumeObstinate(next, find(next, actorId), input.context);
        if (!plan.unopposed) consumeObstinate(next, find(next, plan.defender.id), input.defenseContext);
        // Une Visée en cours se perd avec une autre Action, comme pour un sort.
        if (next.extensions?.v5?.combatActions?.byActorId?.[actorId]?.kind === 'aim') delete next.extensions.v5.combatActions.byActorId[actorId];
        recordV5ActionUsage(next, actorId, resolutionId);
        return withLog(next, actorId, plan.targetIds.length === 1 ? plan.targetIds[0] : null, `Intimidation · ${plan.summary}`,
          { kind: 'combat-intimidation', roll: input.roll, defenseRoll: plan.unopposed ? null : input.defenseRoll, sl: plan.actorSl, defenseSl: plan.defenseSl, targetIds: plan.targetIds });
      });
    }
  };
}
