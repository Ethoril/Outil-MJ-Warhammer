/**
 * Pouvoirs Warhammer montrés aux joueurs sur la carte (contrat §9.4) : traduit les faits de `power:applied` (`executeCommand`,
 * option `power`) en message de liaison. Tout vient des données du sort ; ce qu'elles ne disent pas est omis, jamais deviné.
 */
import { getSpellContract, isHostileTarget } from './v5-spell-contracts.js';

/** Domaines du catalogue dont le nom diffère de celui du contrat de liaison ; les autres passent à l'identique. */
const DOMAINS = { arcane: 'petty', 'elven-arcane': 'elven', 'elven-petty': 'elven', vaul: 'elven', hoeth: 'elven', mathlann: 'sea', 'little-waaagh': 'waaagh', 'big-waaagh': 'waaagh' };
export const spellDomainOf = contract => DOMAINS[contract?.domain] || contract?.domain || null;

const SHIELD_KEYS = ['ward', 'wardFilter', 'damageReduction', 'damageReductionFormula'];
/** Effets durables portés par la cible : bénéfice pour un allié, malédiction pour un ennemi. */
const LASTING_KEYS = ['traits', 'talents', 'testModifiers', 'statModifiers', 'movementMultiplier', 'movementSet', 'weaponBonus', 'fortunePoints', 'fatePoints', 'flyRating', 'immunities'];
const LASTING_TYPES = ['traits', 'test-modifiers', 'stat-modifiers', 'transformation'];
const has = (effects, keys) => keys.some(key => effects[key] != null);

/** Le sort inflige des Blessures à ses cibles. */
const wounds = effects => effects.type === 'magic-missile' || effects.type === 'damage' || has(effects, ['missile', 'damage', 'rolledDamage']);

/**
 * Forme montrée (`form`, §9.4), déduite des effets déclarés du contrat ; `null` quand rien ne la donne (sort narratif). Un
 * effet durable se lit selon le camp des cibles, et reste sans forme si le sort touche les deux camps.
 */
export function spellFormOf(contract, caster = null, targets = []) {
  const effects = contract?.effects;
  if (!effects) return null;
  if (effects.type === 'summon' || has(effects, ['summon', 'summonProfile', 'assistedSummon'])) return 'summon';
  if (effects.specialState?.teleport) return 'teleport';
  if (effects.specialState?.firewall) return 'wall';
  if (has(effects, ['vortex', 'assistedVortex'])) return 'vortex';
  if (wounds(effects)) return effects.aoe ? 'area' : effects.type === 'magic-missile' || effects.missile ? 'missile' : null;
  if (['healing', 'resurrection'].includes(effects.type) || effects.healing) return 'heal';
  if (['ward', 'armor'].includes(effects.type) || has(effects, SHIELD_KEYS)) return 'ward';
  const hostile = targets.filter(target => isHostileTarget(caster, target)).length;
  if (LASTING_TYPES.includes(effects.type) || has(effects, LASTING_KEYS)) {
    if (targets.length && hostile === 0) return 'boon';
    if (targets.length && hostile === targets.length) return effects.aoe ? 'area' : 'curse';
  }
  if (effects.aoe) return 'area';
  return effects.conditions?.length && hostile && hostile === targets.length ? 'curse' : null;
}

/** Incident magique d'un résultat appliqué (`{ applied, miscast }`) ou d'un aperçu (`{ table }`) : `minor`, `major` ou `null`. */
export function miscastSeverityOf(result) {
  const miscast = result?.miscast?.miscast || result?.miscast;
  if (!miscast || miscast.cancelled || result.miscast.cancelled) return null;
  return { MINOR: 'minor', MAJOR: 'major' }[miscast.table] || null;
}

const peopleOf = state => state?.combat?.participants || [];
const findIn = (state, id) => peopleOf(state).find(row => row.id === id);
const lostHp = (before, after, id) => {
  const from = findIn(before, id)?.hp, to = findIn(after, id)?.hp;
  return Number.isFinite(from) && Number.isFinite(to) ? Math.max(0, from - to) : null;
};

/** Faits de `power:applied` → argument de `link.power`, ou `null` si rien n'est à montrer. */
export function powerEffectOf(applied) {
  const { power, actorId, result, targetIds = [], impactId = null, before, after } = applied || {};
  if (!actorId) return null;
  const mishap = miscastSeverityOf(result);
  const base = { type: 'fx.spell', authorId: actorId, ...(mishap ? { mishap } : {}) };
  if (power === 'channelling') return { ...base, form: 'channel', outcome: result?.success ? 'cast' : 'failed' };
  if (power === 'dispel') return { ...base, outcome: 'dispelled', domain: spellDomainOf(getSpellContract(applied.spellId)), targets: targetIds.map(id => ({ id })) };
  if (power !== 'spell') return null;
  const contract = applied.contract;
  const outcome = result?.dispelled ? 'dispelled' : result?.spellSuccess === true ? 'cast' : 'failed';
  const effect = { ...base, outcome, domain: spellDomainOf(contract) };
  // Un sort raté se défait sur son lanceur : ses cibles ne regardent pas les joueurs.
  if (outcome === 'failed') return effect;
  const ids = [...new Set(targetIds)];
  const hurts = outcome === 'cast' && wounds(contract?.effects || {});
  return { ...effect, form: spellFormOf(contract, findIn(before, actorId), ids.map(id => findIn(before, id)).filter(Boolean)), impactId,
    targets: ids.map(id => { const damage = hurts ? lostHp(before, after, id) : null; return { id, ...(damage === null ? {} : { damage }) }; }) };
}
