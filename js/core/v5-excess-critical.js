import { clone } from './resolution/common.js';
import { CALLED_SHOT_LOCATIONS, appendCriticalWoundRecords, creatureLocationOf, criticalApplication, criticalItems, secondCritical } from './resolution/criticals.js';
import { acquireV5Conditions } from './v5-effects.js';

/**
 * Critique d'excédent dû hors du coup principal (allié touché par maladresse, Sang corrosif, empoignade, explosion d'arme…).
 * Livre de base V5 p. 171 : tout Dégât qui ferait passer sous 0 Blessure inflige une Blessure Critique, +10 au d100 par Blessure
 * au-delà de 0 ; p. 164 : la même règle au moment d'appliquer les Dégâts. La perte elle-même s'arrête à 0.
 * Le dé n'est pas connu quand la perte s'applique : la dette est notée sur le blessé (`extensions.v5.excessCriticals`) et la case
 * « À décider » demande le d100. Une liste absente se lit comme vide.
 */
export const EXCESS_CRITICAL_FIELD = 'excessCriticals';
const isD100 = value => Number.isInteger(value) && value >= 1 && value <= 100;
const knownHp = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));

/** Critiques d'excédent encore à lancer pour ce participant. */
export function excessCriticalsOf(participant) {
  const rows = participant?.extensions?.v5?.[EXCESS_CRITICAL_FIELD];
  return Array.isArray(rows) ? rows.filter(row => row?.id && Number(row.excess) > 0) : [];
}

/** Localisation complète d'une clé « HEAD », « BODY », « ARM », « LEG » (bras et jambes : côté si connu). */
export function excessLocation(key, side = null) {
  const found = Object.values(CALLED_SHOT_LOCATIONS).find(row => row.key === key && (row.side === side || side === null && row.side === null));
  return found ? { roll: null, ...found } : key === 'ARM' || key === 'LEG' ? { roll: null, key, side: null, name: key === 'ARM' ? 'Bras' : 'Jambe' } : null;
}

/** Même localisation, lue sur le nom rendu par les sorts et miracles (« Tête », « Bras Gauche », « Corps »…) ; inconnue : null, elle sera demandée. */
export function excessLocationOfName(name) {
  const text = String(name || '').toLowerCase();
  const side = /gauche|left/.test(text) ? 'left' : /droit|right/.test(text) ? 'right' : null;
  const key = /t[eê]te|head/.test(text) ? 'HEAD' : /corps|torse|body/.test(text) ? 'BODY' : /bras|arm/.test(text) ? 'ARM' : /jambe|leg/.test(text) ? 'LEG' : null;
  return key ? excessLocation(key, key === 'ARM' || key === 'LEG' ? side : null) : null;
}

/** Note sur `participant` (modifié sur place) le critique dû pour `excess` Blessures au-delà de 0. Deux coups d'une même source comptent chacun. */
export function noteExcessCritical(participant, excess, { id, cause = 'Dégâts', location = null, authorId = null, round = null, severityBonus = 0 } = {}) {
  if (!id || !(excess > 0) || participant.extensions?.v5?.dead === true) return participant;
  const rows = excessCriticalsOf(participant), key = `${id}:excess:${participant.id}`;
  const count = rows.filter(row => row.id === key || String(row.id).startsWith(`${key}#`)).length;
  participant.extensions = { ...(participant.extensions || {}) };
  participant.extensions.v5 = { ...(participant.extensions.v5 || {}),
    [EXCESS_CRITICAL_FIELD]: [...rows, { id: count ? `${key}#${count + 1}` : key, excess, cause, location: location ? clone(location) : null, authorId, round, severityBonus: Number(severityBonus) || 0 }] };
  return participant;
}

/**
 * Retire des Blessures causées par des Dégâts et note le critique dû si elles dépassent celles qui restaient.
 * `location` null : la localisation sera demandée avec la gravité.
 */
export function loseDamageWounds(participant, amount, details = {}) {
  const before = Math.max(0, Number(participant.hp) || 0), lost = Math.max(0, Number(amount) || 0), excess = lost - before;
  const next = { ...clone(participant), hp: Math.max(0, before - lost) };
  return knownHp(participant.hp) ? noteExcessCritical(next, excess, details) : next;
}

/** Applique le d100 de gravité (et la localisation si elle manquait), ou écarte la dette (« dismiss », choix du MJ). */
export function decideExcessCritical(participant, { id, decision, roll = null, locationRoll = null, round = null } = {}) {
  const row = excessCriticalsOf(participant).find(item => item.id === id);
  if (!row) return { status: 'blocked', participant, reason: 'Critique d’excédent introuvable.' };
  if (!['apply', 'dismiss'].includes(decision)) return { status: 'blocked', participant, reason: 'Choix du MJ requis.' };
  let next = clone(participant);
  const rest = excessCriticalsOf(next).filter(item => item.id !== id);
  next.extensions.v5 = { ...next.extensions.v5 };
  if (rest.length) next.extensions.v5[EXCESS_CRITICAL_FIELD] = rest; else delete next.extensions.v5[EXCESS_CRITICAL_FIELD];
  if (decision === 'dismiss') return { status: 'dismissed', participant: next, row };
  if (!row.location && !isD100(locationRoll)) return { status: 'needs-input', participant, reason: 'Saisissez le d100 de localisation (1 à 100).' };
  if (!isD100(roll)) return { status: 'needs-input', participant, reason: 'Saisissez le d100 de gravité (1 à 100).' };
  const location = row.location || creatureLocationOf(locationRoll, participant);
  const critical = secondCritical(null, { secondEffect: roll }, row.excess * 10 + (Number(row.severityBonus) || 0), false, location);
  if (!critical.effect) return { status: 'blocked', participant, reason: 'Ligne critique V5 introuvable.' };
  const at = round ?? row.round ?? null, beforeStates = participant.states || [];
  const application = criticalApplication(criticalItems(null, critical, []));
  next.hp = Math.max(0, (Number(next.hp) || 0) - application.extraWounds);
  if (application.states.length) {
    const receipt = acquireV5Conditions(next, application.states.map(state => ({ ...state, source: { ...(state.source || {}), kind: 'critical', resolutionId: row.id, authorId: row.authorId } })),
      { resolutionId: row.id, authorId: row.authorId, targetId: next.id, round: at, source: { kind: 'critical' } });
    if (receipt.needsInput?.length) return { status: 'blocked', participant, reason: receipt.needsInput.map(item => item.label).join(' ') };
    next = receipt.participant;
  }
  appendCriticalWoundRecords(next, [critical], { resolutionId: row.id, authorId: row.authorId, round: at, beforeStates, source: 'excess' });
  return { status: 'applied', participant: next, row, critical };
}
