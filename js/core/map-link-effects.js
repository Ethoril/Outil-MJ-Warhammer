/**
 * Pouvoirs, Traits et points Warhammer montrés aux joueurs sur la carte (contrat §9.4 à §9.7, §9.9) : traduit `command:applied` du Store
 * en messages de liaison. Tout vient des données et de l'état ; ce qu'ils ne disent pas est omis, jamais deviné.
 */
import { getSpellContract, isHostileTarget } from './v5-spell-contracts.js';
import { hasMomentum } from './v5-combat-rules.js';
import { getV5Fate, getV5Fortune } from './v5-resources.js';
import { engagedWith } from './engagements.js';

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

const plain = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const peopleOf = state => state?.combat?.participants || [];
const findIn = (state, id) => peopleOf(state).find(row => row.id === id);
const lostHp = (before, after, id) => {
  const from = findIn(before, id)?.hp, to = findIn(after, id)?.hp;
  return Number.isFinite(from) && Number.isFinite(to) ? Math.max(0, from - to) : null;
};

/** Prière appliquée : exaucée ou non, dieu, rite, Courroux non évité. */
const prayerEffectOf = ({ actorId, contract, result, targetIds = [] }) => ({ type: 'fx.prayer', authorId: actorId, outcome: result?.success ? 'granted' : 'unanswered',
  god: plain(contract?.deity), rite: contract?.type, ...(result?.wrath?.triggered && !result.wrath.avoided ? { wrath: true } : {}),
  // Sans réponse, comme un sort raté : les cibles ne regardent pas les joueurs.
  ...(result?.success ? { targets: targetIds.map(id => ({ id })) } : {}) });

/** Faits d'un sort, d'une focalisation, d'une dissipation ou d'une prière → argument de `link.power`, ou `null`. */
function powerEffectOf(facts, before, after) {
  const { power, actorId, result, targetIds = [], impactId = null } = facts || {};
  if (!actorId) return null;
  if (power === 'prayer') return prayerEffectOf(facts);
  const mishap = miscastSeverityOf(result);
  const base = { type: 'fx.spell', authorId: actorId, ...(mishap ? { mishap } : {}) };
  if (power === 'channelling') return { ...base, form: 'channel', outcome: result?.success ? 'cast' : 'failed' };
  if (power === 'dispel') return { ...base, outcome: 'dispelled', domain: spellDomainOf(getSpellContract(facts.spellId)), targets: targetIds.map(id => ({ id })) };
  if (power !== 'spell') return null;
  const contract = facts.contract;
  const outcome = result?.dispelled ? 'dispelled' : result?.spellSuccess === true ? 'cast' : 'failed';
  const effect = { ...base, outcome, domain: spellDomainOf(contract) };
  // Un sort raté se défait sur son lanceur : ses cibles ne regardent pas les joueurs.
  if (outcome === 'failed') return effect;
  const ids = [...new Set(targetIds)];
  const hurts = outcome === 'cast' && wounds(contract?.effects || {});
  return { ...effect, form: spellFormOf(contract, findIn(before, actorId), ids.map(id => findIn(before, id)).filter(Boolean)), impactId,
    targets: ids.map(id => { const damage = hurts ? lostHp(before, after, id) : null; return { id, ...(damage === null ? {} : { damage }) }; }) };
}

const newRows = (before, after) => { const known = new Set((before?.log || []).map(row => row.id)); return (after?.log || []).filter(row => !known.has(row.id)); };

/** Avancement de la recharge d'une arme : DR cumulés et total demandé, Griffonsfoot compris (il garde son propre compteur). */
function reloadOf(item) {
  const v5 = item?.extensions?.v5 || {};
  const [done, total] = v5.griffonsfootReloadRequiredSuccesses ? [v5.griffonsfootReloadProgress, v5.griffonsfootReloadRequiredSuccesses]
    : [v5.reloadState?.accumulatedSuccesses ?? v5.reloadProgress, v5.reloadState?.requiredSuccesses ?? v5.reloadRequiredSuccesses];
  return { done: Number(done) || 0, total: Number(total) || 0 };
}
/**
 * Test de recharge → jauge (`progress`). La commande de recharge dit aussi un Test raté (gain 0) ; une résolution (Griffonsfoot, arquebuse à salve) ne
 * montre que ce qu'elle ajoute.
 */
function reloadEffectsOf(type, before, after) {
  const tested = type === 'v5-weapon-reload' ? newRows(before, after).find(row => row.detail?.kind === 'v5-weapon-reload') : null;
  if (!tested && type !== 'apply-resolution') return [];
  return peopleOf(after).flatMap(person => (person.equipment || []).flatMap(item => {
    if (tested && (person.id !== tested.actorId || item.id !== tested.detail.equipmentId)) return [];
    const { done, total } = reloadOf(item), from = Math.min(done, reloadOf((findIn(before, person.id)?.equipment || []).find(row => row.id === item.id)).done);
    return total >= 1 && (tested || done > from) ? [{ type: 'fx.action', action: 'reload', authorId: person.id, progress: { before: from, gain: done - from, total } }] : [];
  }));
}

const lastReceipt = (state, key) => (state?.extensions?.v5?.[key]?.receipts || []).at(-1);
const foesOf = (state, id) => engagedWith(state?.combat, peopleOf(state), id);
const ORDINARY_ACTIONS = { aim: 'aim', defensive: 'guard' };
/** Peur totale d'un personnage : une Peur aggravée compte autant qu'une nouvelle. */
const fearsOf = person => (person?.states || []).filter(row => /^(peur|fear)\b/.test(plain(row.key || row.name))).reduce((sum, row) => sum + (Number(row.rating) || 1), 0);

/** Actions sans coup porté (§9.9), lues sur ce que la commande vient d'écrire. Une Action ratée ou seulement commencée ne montre rien. */
function actionEffectsOf(type, before, after) {
  const show = (action, authorId, targetIds = [], more = {}) => [{ type: 'fx.action', action, authorId, targets: targetIds.map(id => ({ id })), ...more }];
  const row = newRows(before, after)[0];
  switch (type) {
    case 'v5-combat-action': {
      const done = lastReceipt(after, 'combatActions');
      return done && Object.hasOwn(ORDINARY_ACTIONS, done.kind) ? show(ORDINARY_ACTIONS[done.kind], done.actorId, done.kind === 'aim' ? [done.targetId] : []) : [];
    }
    case 'v5-pavise-deployment':
      return row?.detail?.after?.status === 'planted' ? show('pavise', row.actorId, [], { facing: row.detail.after.facing }) : [];
    case 'set-participant-position':
      return peopleOf(after).filter(person => person.extensions?.v5?.position?.cover === true && findIn(before, person.id)?.extensions?.v5?.position?.cover !== true)
        .flatMap(person => show('cover', person.id));
    case 'disengage-v5': {
      const left = row ? foesOf(before, row.actorId).filter(id => !foesOf(after, row.actorId).includes(id)) : [];
      return left.length ? show('disengage', row.actorId, left) : [];
    }
    case 'flee-v5':
      return row ? show('flee', row.actorId) : [];
    case 'v5-broken-escape': {
      const done = lastReceipt(after, 'brokenEscape');
      return done?.action === 'flee' ? show('flee', done.actorId) : [];
    }
    case 'intimidate-v5':
      return row ? show('intimidate', row.actorId, (row.detail?.targetIds || []).filter(id => fearsOf(findIn(after, id)) > fearsOf(findIn(before, id)))) : [];
    default:
      return [];
  }
}

/** Victime du vampire : la cible de sa dernière attaque au journal ; sans elle, l'effet reste sur lui. */
const lastPreyOf = (state, id) => (state?.log || []).find(row => row.kind === 'resolution' && row.actorId === id && row.targetId && row.targetId !== id)?.targetId;

const isDead = participant => participant?.extensions?.v5?.dead === true;
const hasPhoenix = participant => (participant?.traits || []).some(trait => /pho?enix/.test(plain(typeof trait === 'string' ? trait : trait?.name)));

/** Traits joués et ralliement, lus sur les lignes que la commande vient d'écrire au journal ; renaissance du phénix, sur l'état. */
function traitEffectsOf(before, after) {
  const effects = newRows(before, after).filter(row => row.detail).flatMap(({ actorId, targetId, detail }) => {
    if (detail.kind === 'regeneration' && (detail.healed > 0 || detail.criticalHeal)) return [{ type: 'fx.trait', trait: 'regeneration', authorId: actorId, late: true }];
    if (detail.kind === 'creature-rear-up' && targetId) return [{ type: 'fx.trait', trait: 'trample', authorId: actorId, targets: [{ id: targetId }] }];
    if (detail.kind === 'creature-venom' && targetId) return [{ type: 'fx.trait', trait: 'venom', authorId: actorId, targets: [{ id: targetId }] }];
    if (detail.kind === 'creature-vampiric-heal' && detail.gained > 0) {
      const prey = lastPreyOf(before, actorId);
      return [{ type: 'fx.trait', trait: 'drain', authorId: actorId, ...(prey ? { targets: [{ id: prey }] } : {}) }];
    }
    if (detail.kind === 'creature-split') return [{ type: 'fx.trait', trait: 'split', authorId: actorId, among: peopleOf(before) }];
    if (detail.kind === 'trait-effect' && detail.key === 'corrosive' && detail.hits?.length) return [{ type: 'fx.trait', trait: 'corrosive', authorId: actorId, targets: detail.hits.map(hit => ({ id: hit.id })), late: true }];
    if (detail.kind === 'leadership-rally' && detail.targetIds?.length) return [{ type: 'fx.point', point: 'rally', authorId: actorId, targets: detail.targetIds.map(id => ({ id })), late: true }];
    return [];
  });
  for (const person of peopleOf(after)) if (!isDead(person) && isDead(findIn(before, person.id)) && hasPhoenix(person)) effects.push({ type: 'fx.trait', trait: 'phoenix', authorId: person.id, late: true });
  return effects;
}

/** Commandes qui remettent une partie en place ou reviennent en arrière : elles ne jouent rien. */
const REPLACING = new Set(['import-replace', 'restore-point', 'restart-combat', 'reset-combat', 'resume-scene', 'launch-encounter', 'sync-fiches',
  'resolve-followed-character-conflict', 'v5-map-turn-reset']);

/** Point temporaire dépensé : la couche d'effet est toujours là, entamée ; retirée ou expirée, elle disparaît avec ses points. */
const LAYER_POINTS = { fate: 'remainingTempFate', fortune: 'remainingTempFortune' };
const layersOf = person => ['spellEffects', 'divineEffects'].flatMap(key => person?.extensions?.v5?.[key] || []);
const drewTemporary = (old, person, key) => layersOf(person).some(layer => layer?.id
  && layersOf(old).some(row => row?.id === layer.id && Number(row[LAYER_POINTS[key]]) > (Number(layer[LAYER_POINTS[key]]) || 0)));

/**
 * Points gagnés ou dépensés, lus en comparant les deux états : Élan pris ou perdu, Chance et Destin en baisse. Corruption en hausse,
 * pour les PJ seulement (choix de David, 24/12/2026). Une saisie du MJ (`set-…`, `update-…`) d'un seul point, dépensé ou gagné, se
 * montre ; un autre écart est une correction, qui ne se montre pas.
 */
function pointEffectsOf(type, before, after) {
  const byHand = /^(set|update)-/.test(type);
  const spent = (key, read, person, old) => {
    const from = read(before, old).permanent, to = read(after, person).permanent;
    const lost = Number.isFinite(from) && Number.isFinite(to) ? from - to : 0;
    return (byHand ? lost === 1 : lost > 0) || drewTemporary(old, person, key);
  };
  const corrupted = (person, old) => {
    const from = old.extensions?.v5?.corruptionPoints, to = person.extensions?.v5?.corruptionPoints;
    // Solde encore inconnu : le saisir n'est pas un gain.
    const gain = Number.isFinite(from) && Number.isFinite(to) ? to - from : 0;
    return person.kind === 'PJ' && (byHand ? gain === 1 : gain > 0);
  };
  return peopleOf(after).flatMap(person => {
    const old = findIn(before, person.id);
    if (!old || person.zone !== 'active' || old.zone !== 'active' || isDead(person)) return [];
    const points = [];
    // Dépenser un Destin baisse aussi le maximum de Chance : un seul point se montre.
    if (spent('fate', getV5Fate, person, old)) points.push('fate');
    else if (spent('fortune', getV5Fortune, person, old)) points.push('fortune');
    if (hasMomentum(person) !== hasMomentum(old)) points.push(hasMomentum(person) ? 'momentum' : 'momentum-lost');
    if (corrupted(person, old)) points.push('corruption');
    return points.map(point => ({ type: 'fx.point', point, authorId: person.id, late: true }));
  });
}

/** `command:applied` (`{ type, facts, before, after }`) → arguments de `link.power`, dans l'ordre ; `late` : à envoyer après `refresh`. */
export function commandEffectsOf({ type = '', facts = null, before, after } = {}) {
  if (REPLACING.has(type) || type.startsWith('fiche-writeback') || !before || !after) return [];
  const power = powerEffectOf(facts, before, after);
  return [...(power ? [power] : []), ...actionEffectsOf(type, before, after), ...reloadEffectsOf(type, before, after), ...traitEffectsOf(before, after), ...pointEffectsOf(type, before, after)];
}
