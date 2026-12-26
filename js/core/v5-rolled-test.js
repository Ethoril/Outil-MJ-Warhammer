// Test simple d'un participant résolu depuis son d100 (recharge, Calme contre une attaque, choc d'amputation, Vortex…) : score de la
// fiche, difficulté, puis calcul commun des Tests secondaires. Module pur : ne tire aucun dé, n'invente aucun score.
import { previewV5SecondaryTest, secondaryTestDetail } from './v5-test-modifiers.js';
import { effectiveSkillScore } from './v5-magic-talent-rank.js';
import { weaponSkillFor } from './equipment.js';

const fold = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s*\(.*$/, '').trim();
const ALIASES = { resistance: ['resistance', 'endurance'], calme: ['calme', 'calm', 'cool'] };
const whole = value => (value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Math.max(0, Math.floor(Number(value))));

/** Score du Test : compétence de la fiche si elle y est, sinon caractéristique ; `null` si la fiche ne donne ni l'une ni l'autre. */
export function rolledTestScore(subject, { characteristic, skill = '' } = {}) {
  const names = ALIASES[fold(skill)] || (skill ? [fold(skill)] : []);
  const row = (subject?.skills || []).find(item => names.includes(fold(item?.name ?? item?.nom)) && whole(item.total ?? item.score) !== null);
  return row ? effectiveSkillScore(subject, whole(row.total ?? row.score), characteristic) : whole(subject?.caracs?.[characteristic]);
}

/** Test de recharge : compétence de tir avec l'arme (Projectiles, spécialité de l'arme), Action du Tour. */
export function reloadTestSpec(actor, weapon) {
  const skill = weaponSkillFor(actor, weapon);
  return { characteristic: 'CT', skill: skill?.name || 'Projectiles', score: skill?.score ?? null, isAction: true };
}

export const validD100 = roll => Number.isInteger(roll) && roll >= 1 && roll <= 100;

/**
 * `spec` : `{ characteristic, skill, dr, passive, isAction, score }` (`score` : déjà connu de l'appelant, `null` pour le demander).
 * `answer` : `{ roll, score, context }`, saisie du MJ ; son score ne sert que si la fiche n'en donne pas.
 * Rend `{ ready: true, success, sl, roll, score, detail }`, ou `{ ready: false, score, needsRoll?, needsScore?, needsInput, blocked? }`.
 */
export function rolledTest(subject, spec = {}, answer = {}, participants = []) {
  const known = spec.score !== undefined ? whole(spec.score) : rolledTestScore(subject, spec), score = known ?? whole(answer.score);
  if (score === null) return { ready: false, score, needsScore: true, needsInput: [] };
  if (!validD100(answer.roll)) return { ready: false, score, needsRoll: true, needsInput: [] };
  const secondary = previewV5SecondaryTest(subject, { score, roll: answer.roll, kind: 'test', context: answer.context || {},
    test: { characteristic: spec.characteristic, skill: spec.skill || '', passive: spec.passive === true, isAction: spec.isAction === true, participants },
    slModifiers: spec.dr ? [{ id: 'test-difficulty', label: 'Difficulté du Test', amount: spec.dr }] : [] });
  if (!secondary.ready) return { ready: false, score, blocked: secondary.blocked === true, needsInput: secondary.needsInput };
  return { ready: true, success: secondary.result.success, sl: secondary.result.sl, roll: answer.roll, score, detail: secondaryTestDetail(secondary) };
}
