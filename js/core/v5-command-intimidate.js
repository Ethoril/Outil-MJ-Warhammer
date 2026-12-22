// Rallier (Commandement) et Intimider en combat (livre de base V5 p. 169). Module pur : le Store donne le combat et les réponses du MJ
// (`input`), reçoit un aperçu complet et le recalcule au moment d'appliquer. Les deux Tests passent par le calcul du combat (`buildCombatTest`).
import { buildCombatTest } from './v5-combat-rules.js';
import { resolveV5TestModifiers } from './v5-test-modifiers.js';
import { applicableV5TalentTestFields } from './v5-talent-tests.js';
import { previewLeadershipRallyAllies } from './v5-effects.js';
import { combatIntimidationModifiers, groupIntimidationDefender, previewCombatIntimidation } from './v5-talent-psychology.js';
import { effectiveSkillScore } from './v5-magic-talents.js';
import { willpowerBase } from './creature-natures.js';
import { getReferenceCatalogue } from './reference-catalog.js';
import { canBeEngaged } from './engagements.js';
import { outnumberSide } from './outnumbering.js';
import { hasV5Talent } from './v5-talents.js';
import { activeSource, situationPlan } from './v5-talent-situations.js';

const CARAC = Object.freeze({ Commandement: 'Soc', Intimidation: 'F', Calme: 'FM' });
/** Présence imposante (p. 117) : en combat, un Commandement réussi peut prendre les unités du dé comme DR. */
const PRESENCE = 'talent-commanding-presence:sl';
const fold = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
const skillIdOf = name => getReferenceCatalogue().skills.find(row => row.nom === name)?.id ?? null;
const isDie = roll => Number.isInteger(roll) && roll >= 1 && roll <= 100;
const signed = amount => `${amount > 0 ? '+' : amount < 0 ? '−' : '±'}${Math.abs(amount)} DR`;
const levelOf = state => Math.max(1, Number(state?.level ?? 1) || 1);
export const brokenLevel = person => (person?.states || []).filter(row => ['brise', 'broken'].includes(fold(row?.key ?? row?.name))).reduce((sum, row) => sum + levelOf(row), 0);

/** Score actuel de la compétence : total de la fiche, sinon la Caractéristique (Endurance pour le Calme d'un Artificiel) ; `null` si inconnu. */
export function commandSkillScore(person, name) {
  const id = skillIdOf(name), row = (person?.skills || []).find(item => item?.id === id) || (person?.skills || []).find(item => fold(item?.name ?? item?.nom) === fold(name));
  const total = row?.total === null || row?.total === '' ? NaN : Number(row?.total);
  if (Number.isFinite(total)) return effectiveSkillScore(person, total, CARAC[name]);
  const value = name === 'Calme' ? willpowerBase(person).value : person?.caracs?.[CARAC[name]];
  return value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value);
}

const optionRank = result => [result.success ? 1 : 0, result.sl];
const better = (a, b) => { const [x, y] = [optionRank(a.result), optionRank(b.result)]; return x[0] > y[0] || (x[0] === y[0] && x[1] > y[1]); };

/**
 * Un Test d'un camp. `answers` : contexte du Test (réponses aux questions) ; `slChoice` ('sl' | 'units') : réponse à Présence imposante,
 * la meilleure sans réponse. Rend questions (`needsInput`), restrictions, messages à vérifier, détail, et `result` une fois le dé saisi.
 */
function sideTest({ person, opponent = null, participants, skill, roll, answers = {}, slModifiers = [], isAction = false, defending = false, slChoice, clock = {} }) {
  const skillId = skillIdOf(skill), score = commandSkillScore(person, skill), attr = CARAC[skill];
  const context = { ...answers, skillId, inCombat: true, ...(defending ? {} : { isAction }) };
  const action = { type: 'skill', attr, base: score, label: skill, note: skill, qualities: [], extensions: { fiche: { skillId }, v5: { kind: 'test', scoreIsCurrent: true } } };
  const asked = resolveV5TestModifiers(person, { characteristic: attr, skill, skillCharacteristic: attr, kind: 'test', role: defending ? 'defender' : 'actor', opponent, participants, isAction,
    action, settings: { kind: 'test', context } }, context);
  const build = units => {
    const settings = { kind: 'test', context, slModifiers, talentChoices: { [`${PRESENCE}:keep`]: units, [`${PRESENCE}:reverse`]: units } };
    const die = isDie(roll) ? roll : 50, other = { type: 'skill', base: 0, qualities: [], label: '', extensions: {} };
    return buildCombatTest(defending
      ? { actor: opponent, target: person, action: other, roll: 50, v5: { kind: 'test', context: {} }, defense: { ...action, roll: die, v5: settings }, v5State: { participants }, v5Clock: clock }
      : { actor: person, target: opponent, action, roll: die, v5: settings, v5State: { participants }, v5Clock: clock }, defending ? 'defender' : 'actor');
  };
  const variants = (slChoice ? [slChoice === 'units'] : [false, true]).map(units => ({ units, built: build(units) }));
  const options = variants.flatMap(({ units, built }) => built.test.options.map(option => ({ ...option, units, built })));
  const best = options.reduce((top, option) => (better(option, top) ? option : top), options[0]), { built } = best;
  const presence = isDie(roll) ? (built.talentSLChoices || []).find(row => row.optionId === best.id) || null : null;
  const questions = new Set(asked.needsInput.map(row => row.label));
  const advantage = built.test.advantage || {};
  const detail = [...best.result.details.modifiers.filter(row => row.amount).map(row => `${row.label} : ${signed(row.amount)}`), ...(advantage.advantage || []).map(row => `Avantage : ${row.label || row.id}`),
    ...(advantage.disadvantage || []).map(row => `Désavantage : ${row.label || row.id}`), ...(built.droppedModifiers || []).map(row => `${row.label} : ${signed(row.amount)}, écarté`),
    ...(isDie(roll) && best.reversed ? [`Jet inversé : ${best.result.roll}`] : [])];
  return { id: person.id, name: person.name || person.id, skill, score, needsInput: asked.needsInput, restrictions: [...new Set(built.restrictions)], detail,
    fields: applicableV5TalentTestFields(person, skillId), notes: [...new Set(built.unresolved)].filter(label => !questions.has(label)),
    presence: presence ? { sl: presence.sl, units: presence.units, chosen: best.units ? 'units' : 'sl' } : null, result: isDie(roll) ? best.result : null };
}

const find = (participants, id) => participants.find(row => row.id === id);
const nameOf = person => person?.name || person?.id;
const blocked = (reason, extra = {}) => ({ status: 'blocked', reason, ...extra });
const askFor = side => `À préciser avant le Test : ${side.name} · ${side.needsInput.map(row => row.label).join(' ; ')}`;

/** Alliés Brisés que le meneur peut rallier : même côté, en jeu, vivants. */
export function rallyCandidates(leader, participants = []) {
  return participants.filter(row => row.id !== leader?.id && row.zone === 'active' && row.extensions?.v5?.dead !== true && outnumberSide(row) === outnumberSide(leader) && brokenLevel(row) > 0);
}
/** Raison qui interdit de rallier (p. 169 : « as long as you don't have the Broken Condition »), sinon `null`. */
export function rallyRefusal(leader, participants = []) {
  if (!leader || leader.zone !== 'active') return 'Meneur introuvable dans le combat.';
  if (leader.extensions?.v5?.dead === true) return `${nameOf(leader)} est mort : il ne peut rallier personne (p. 169).`;
  if (brokenLevel(leader) > 0) return `${nameOf(leader)} est Brisé : il ne peut rallier personne (p. 169).`;
  return rallyCandidates(leader, participants).length ? null : 'aucun allié Brisé';
}

/**
 * Seigneur de guerre (p. 128) : « All allies you influence with Leadership during battle (see page 169) may use your Leadership rather than
 * their Cool to resist Fear until the end of the battle ». Un allié rallié porte l'effet du Talent, le même que par son action propre.
 */
function warLeaderStates(leader, resolutionId) {
  const origin = hasV5Talent(leader, 'talent-war-leader') ? situationPlan(leader, 'war-leader').proposals.find(row => row.op === 'activateTalent')?.origins?.[0] : null;
  if (!origin) return row => row;
  const commandBase = commandSkillScore(leader, 'Commandement');
  return row => ({ ...row, states: [...(row.states || []).filter(state => state.key !== 'war-leader'), { id: `${resolutionId}:war-leader:${row.id}`, key: 'war-leader',
    name: 'Commandement contre la Peur', kind: 'talent-pending', level: 1, duration: null, authorId: leader.id, targetId: row.id, source: origin, commandBase }] });
}

/**
 * Ralliement (p. 169), Action gratuite : 1 Brisé retiré, plus 1 par DR après le premier, répartis par le MJ. `input` : `roll`, `context`,
 * `slChoice`, `distribution` ({ idAllié: nombre }). `status` : 'blocked', 'needs-input', 'needs-rolls', 'needs-distribution' ou 'ready'.
 */
export function previewRally({ participants = [], leaderId, input = {}, clock = {}, resolutionId = 'leadership-rally' } = {}) {
  const leader = find(participants, leaderId), refusal = rallyRefusal(leader, participants);
  if (refusal) return blocked(refusal);
  const people = rallyCandidates(leader, participants), allies = people.map(row => ({ id: row.id, name: nameOf(row), broken: brokenLevel(row) }));
  if (commandSkillScore(leader, 'Commandement') === null) return blocked(`Commandement de ${nameOf(leader)} inconnu : renseignez sa Sociabilité.`);
  const side = sideTest({ person: leader, participants, skill: 'Commandement', roll: input.roll, answers: input.context, slChoice: input.slChoice, clock });
  const base = { allies, leader: side };
  if (side.restrictions.length) return blocked(`${side.name} ne peut pas rallier : ${side.restrictions.join(' ')}`, base);
  if (side.needsInput.length) return { ...base, status: 'needs-input', needsInput: side.needsInput, reason: askFor(side) };
  if (!side.result) return { ...base, status: 'needs-rolls', reason: 'Saisissez le d100 du Test de Commandement.' };
  const test = { success: side.result.success, sl: side.result.sl };
  if (!test.success) return { ...base, status: 'ready', success: false, budget: 0, sl: test.sl, patches: [], summary: `${side.name} échoue à rallier (${test.sl} DR) : aucun Brisé retiré.` };
  const distribution = Object.fromEntries(Object.entries(input.distribution || {}).filter(([, count]) => count !== 0 && count !== null && count !== undefined));
  const budget = previewLeadershipRallyAllies({ leader, allies: people, test, distribution: {} }).budget;
  const outcome = { ...base, success: true, budget, sl: test.sl, spent: Object.values(distribution).reduce((sum, count) => sum + (Number(count) || 0), 0) };
  if (!Object.keys(distribution).length) return { ...outcome, status: 'needs-distribution', reason: `Réussi (${test.sl} DR) : ${budget} Brisé à retirer. Répartissez-les entre les alliés.` };
  for (const [id, count] of Object.entries(distribution)) {
    const ally = allies.find(row => row.id === id);
    if (!ally) return { ...outcome, status: 'needs-distribution', reason: 'Répartition refusée : seul un allié Brisé peut être rallié.' };
    if (!Number.isSafeInteger(count) || count < 0) return { ...outcome, status: 'needs-distribution', reason: `${ally.name} : saisissez un nombre entier de Brisé à retirer.` };
    if (count > ally.broken) return { ...outcome, status: 'needs-distribution', reason: `${ally.name} n’a que ${ally.broken} Brisé.` };
  }
  const plan = previewLeadershipRallyAllies({ leader, allies: people, test, distribution });
  if (!plan.ready) return { ...outcome, status: 'needs-distribution', reason: outcome.spent > budget ? `Budget de ${budget} Brisé dépassé : ${outcome.spent} demandés.` : plan.error };
  const inspire = warLeaderStates(leader, resolutionId);
  return { ...outcome, status: 'ready', patches: plan.participants.filter(row => distribution[row.id]).map(row => inspire(row)),
    summary: `${side.name} rallie (${test.sl} DR, ${budget} Brisé au plus) : ${allies.filter(row => distribution[row.id]).map(row => `${row.name} −${distribution[row.id]} Brisé`).join(', ')}` };
}

/** Adversaires qu'on peut intimider : en jeu, debout, conscients. */
export function intimidationCandidates(actor, participants = []) {
  return participants.filter(row => row.id !== actor?.id && canBeEngaged(row) && outnumberSide(row) !== outnumberSide(actor));
}

const fearsFrom = (target, authorId, encounterId) => (target.states || []).filter(state => state.key === 'fear-of-talent' && state.authorId === authorId && state.encounterId === encounterId && activeSource(state))
  .sort((a, b) => b.rating - a.rating);

/**
 * Intimidation en combat (p. 169) : un seul Test opposé, puis Peur envers l'intimidateur pour chaque cible non immunisée. `input` : `targetIds`,
 * `opposition` ('calm' : la cible ; 'rabble' : foule désorganisée ; 'led' : ennemi bien commandé, avec `leaderId`), `group` (−2 DR, d'office
 * à partir de deux cibles), `roll`, `defenseRoll`, `context`, `defenseContext`. L'Action elle-même est contrôlée par le Store.
 */
export function previewIntimidation({ participants = [], actorId, input = {}, clock = {}, encounterId = 'default-encounter', resolutionId = 'combat-intimidation' } = {}) {
  const actor = find(participants, actorId);
  if (!canBeEngaged(actor)) return blocked('Intimidateur introuvable ou hors de combat.');
  // p. 185 : un Brisé emploie son Mouvement et son Action à fuir, puis à se cacher.
  if (brokenLevel(actor) > 0) return blocked(`${nameOf(actor)} est Brisé : son Action sert à fuir ou à se cacher (p. 185).`);
  const candidates = intimidationCandidates(actor, participants), foes = candidates.map(row => ({ id: row.id, name: nameOf(row), calm: commandSkillScore(row, 'Calme'), command: commandSkillScore(row, 'Commandement') }));
  if (!foes.length) return blocked('aucun adversaire à intimider');
  const targetIds = [...new Set(input.targetIds || [])], many = targetIds.length > 1, group = typeof input.group === 'boolean' ? input.group : many;
  const opposition = input.opposition === 'led' || (input.opposition === 'rabble' && many) ? input.opposition : many ? null : 'calm';
  const base = { foes, targetIds, group, opposition };
  const ask = (reason, extra = {}) => ({ ...base, ...extra, status: 'needs-input', needsInput: extra.needsInput || [], reason });
  if (targetIds.some(id => !foes.some(row => row.id === id))) return ask('Chaque cible doit être un adversaire en état de combattre.');
  if (!targetIds.length) return ask('Choisissez au moins une cible.');
  if (!opposition) return ask('Plusieurs cibles : foule désorganisée ou ennemi bien commandé ?');
  if (opposition === 'led' && !foes.some(row => row.id === input.leaderId)) return ask('Choisissez le chef adverse : son Commandement s’oppose au Test.');
  const chosen = groupIntimidationDefender({ wellLed: opposition === 'led', leader: foes.find(row => row.id === input.leaderId), foes: foes.filter(row => targetIds.includes(row.id)) });
  if (!chosen) return ask(opposition === 'led' ? 'Commandement du chef inconnu : renseignez sa Sociabilité.' : 'Calme d’une cible inconnu : renseignez sa Force Mentale.');
  if (commandSkillScore(actor, 'Intimidation') === null) return blocked(`Intimidation de ${nameOf(actor)} inconnue : renseignez sa Force.`, base);
  const defender = find(participants, chosen.id);
  const own = sideTest({ person: actor, opponent: defender, participants, skill: 'Intimidation', roll: input.roll, answers: input.context, slModifiers: combatIntimidationModifiers({ targetGroup: group }), isAction: true, clock });
  const theirs = sideTest({ person: defender, opponent: actor, participants, skill: chosen.skill, roll: input.defenseRoll, answers: input.defenseContext, defending: true, clock });
  // p. 187 : un Surpris ne se défend pas dans un Test opposé ; le Test d'Intimidation est alors simple.
  const unopposed = theirs.restrictions.length > 0, sides = { ...base, actor: own, defender: theirs, unopposed };
  if (own.restrictions.length) return blocked(`${own.name} ne peut pas intimider : ${own.restrictions.join(' ')}`, sides);
  const open = [own, ...(unopposed ? [] : [theirs])].filter(side => side.needsInput.length);
  if (open.length) return { ...sides, status: 'needs-input', needsInput: open.flatMap(side => side.needsInput), reason: open.map(askFor).join(' ') };
  if (!own.result || (!unopposed && !theirs.result)) return { ...sides, status: 'needs-rolls', reason: unopposed ? 'Saisissez le d100 d’Intimidation.' : 'Saisissez les deux d100 du Test opposé.' };
  const actorSl = own.result.sl, defenseSl = unopposed ? null : theirs.result.sl;
  // Test simple réussi à 0 DR : Peur 1. Test opposé : DR nets ; égalité = échec de l'intimidateur (décision du MJ du 22/10).
  const authorTest = { sl: unopposed ? (own.result.success ? Math.max(1, actorSl) : 0) : actorSl }, defenceTest = { sl: unopposed ? 0 : defenseSl };
  const success = authorTest.sl > defenceTest.sl;
  const outcomes = targetIds.map(id => {
    const target = find(participants, id), pose = person => previewCombatIntimidation({ author: actor, target: person, authorTest, defenceTest, encounterId, resolutionId });
    const fear = pose(target);
    // Déjà effrayée par le même intimidateur : la Peur la plus haute reste (décision du MJ du 22/12) ; les DR déjà acquis contre elle aussi.
    const fears = fear.reason === 'already-encountered' ? fearsFrom(target, actor.id, encounterId) : [], held = fears[0];
    if (held) {
      const [stronger] = pose({ ...target, states: target.states.filter(state => !fears.includes(state)) }).addedStates;
      const raised = stronger?.rating > held.rating ? [{ ...held, name: stronger.name, rating: stronger.rating }] : [];
      return { id, name: nameOf(target), rating: raised[0]?.rating ?? held.rating, exempt: !raised.length, states: raised,
        text: raised.length ? `Peur portée de ${held.rating} à ${stronger.rating}` : `Peur (${held.rating}) déjà en cours, inchangée` };
    }
    return { id, name: nameOf(target), rating: fear.addedStates[0]?.rating ?? 0, exempt: fear.exempt === true, states: fear.addedStates,
      text: fear.addedStates.length ? `Peur (${fear.addedStates[0].rating})` : fear.reason === 'already-encountered' ? 'déjà confronté à cette Peur, rien de plus' : fear.exempt ? 'immunisé, aucun effet' : fear.error || 'aucun effet' };
  });
  const score = unopposed ? `${actorSl} DR, sans opposition` : `${actorSl} DR contre ${defenseSl}, ${theirs.skill} de ${theirs.name}`;
  return { ...sides, status: 'ready', success, actorSl, defenseSl, outcomes,
    summary: success ? `${own.name} intimide (${score}) : ${outcomes.map(row => `${row.name} : ${row.text}`).join(' ; ')}` : `${own.name} n’intimide personne (${score}).` };
}
