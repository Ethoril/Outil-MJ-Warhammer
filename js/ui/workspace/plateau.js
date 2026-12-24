// Plateau des mêlées (maquette B, spec engagements S1-S3) : zones (une par mêlée, Libres) et barre d'actions du combattant
// actif, dont chaque bouton annonce sa conséquence avant le clic. Les cartouches eux-mêmes sont construits par workspace-view
// (refonte, lot E4a : un clic sur un cartouche choisit la cible) ; ce module ne fait que le découpage, les commandes et la
// barre d'actions du bas, sans numéros ni raccourcis : les actions préparées de l'acteur et « ce qu'il peut faire d'ici ».
import { meleeGroups, engagedWith, deriveEngagementContext } from '../../core/engagements.js';
import { outnumberSide, planOutnumbering } from '../../core/outnumbering.js';
import { inferV5Kind, currentActionScore } from '../../core/v5-combat-rules.js';
import { awakeningMessage, noFleeMessage } from '../../core/v5-spell-restrictions.js';
import { CONDITION_QUESTIONS } from '../../core/condition-effects.js';
import { MIXED_CONDITION_QUESTION, testQuestionLabel, answeredSequelaFields } from '../../core/v5-test-modifiers.js';
import { renderObstinateChoice } from '../test-questions.js';
import { actionHasDamage } from '../../core/damage.js';
import { describeWeaponDamage } from '../../core/resolution.js';
import { qualityLabel } from '../../core/quality-normalization.js';
import { immuneToFearState } from '../../core/v5-psychology-immunity.js';
import { brokenLevel, rallyCandidates, rallyRefusal } from '../../core/v5-command-intimidate.js';

const el = (tag, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const enemiesOf = (person, people) => people.filter(other => other.id !== person.id && outnumberSide(other) !== outnumberSide(person));
const ATTACKS = ['attack', 'attaque'];
// Q6 · T2 : questions d'États du Désengagement (CA8), mêmes champs et libellés que le panneau de résolution.
const QUESTION_LABELS = { involvesMovement: CONDITION_QUESTIONS.movement, runningOrHiding: CONDITION_QUESTIONS.escape, reliesOnSight: CONDITION_QUESTIONS.sight,
  usesFellowship: CONDITION_QUESTIONS.fellowship, conditionPenaltyMode: MIXED_CONDITION_QUESTION };
const signedSl = amount => `${amount > 0 ? '+' : amount < 0 ? '−' : '±'}${Math.abs(amount)} DR`;

/** Zones du plateau dans l'ordre du Round : mêlées (ordre de leur premier membre), puis Libres. */
export function plateauZones(active) {
  const combat = { participants: active }, groups = meleeGroups(combat, active), engaged = new Set(groups.flatMap(group => group.ids));
  const zones = groups.map((group, index) => {
    const members = active.filter(person => group.ids.includes(person.id));
    const sides = new Map();
    for (const person of members) sides.set(outnumberSide(person), (sides.get(outnumberSide(person)) || 0) + 1);
    const counts = [...sides.values()].sort((a, b) => b - a);
    return { kind: 'melee', id: group.id, title: `Mêlée ${index + 1}`, ratio: counts.length > 1 ? counts.join(' contre ') : '', members };
  });
  zones.push({ kind: 'free', id: 'free', title: 'Libres', members: active.filter(person => !engaged.has(person.id)) });
  return zones;
}

/** Première action d'attaque du combattant d'un genre donné ('melee' | 'ranged'), au sens de l'inférence du moteur. */
const attackOfKind = (actions, kind) => actions.findIndex(action => ATTACKS.includes(action.type) && inferV5Kind(action, {}) === kind);

/**
 * Actions préparées de l'acteur pour la barre du bas (refonte E4a) : une entrée par arme ou test préparé, comme les puces
 * de la résolution ; un clic choisit l'action (la cible ne change pas). Magie et prières restent dans « Autres actions ».
 */
export function preparedActionRows({ actor, actions = [], actionKeys = [], selectedKey = null }) {
  const rows = [];
  actions.forEach((action, index) => {
    if (['channelling', 'cast', 'dispel'].includes(action.type) || String(action.id || '').startsWith('activate:overcome-fear')) return;
    const key = actionKeys[index];
    if (key == null) return;
    const qualities = (action.qualities || []).map(quality => qualityLabel(quality)).filter(Boolean);
    // K4 : le score montré est celui que le calcul prend (Caractéristique effective : prières, sorts, malus).
    const score = Number.isFinite(Number(action.base)) && actor ? currentActionScore(actor, action) : action.base;
    const facts = [action.base != null && action.base !== '' ? `${action.attr ? `${action.attr} ` : ''}${score}` : '', ...(actionHasDamage(action) ? [`dégâts ${describeWeaponDamage(action, actor.caracs, actor)}`] : []), ...qualities].filter(Boolean);
    rows.push({ id: `prepared-${key}`, group: 'actor', label: String(action.note || action.name || action.attr || 'Action'), consequence: facts.join(' · ') || 'action préparée',
      pressed: key === selectedKey, run: commands => commands.select({ actionKey: key }) });
  });
  return rows;
}

/**
 * Modèle de la barre d'actions : `{ id, label, consequence, disabled?, run }` où `run` reçoit les commandes
 * (`select`, `disengage`, `flee`, `brokenFlee`, `rally`, `intimidate`). `actions` : actions préparées de l'acteur (avec leur clé) ;
 * `targetId` : la cible choisie par son cartouche (« Charger » porte sur elle).
 */
export function actionBarModel({ actor, active, actions = [], actionKeys = [], previewDisengage, previewIntimidation = null, turnFacts = {}, targetId = null, charging = false }) {
  if (!actor || actor.zone !== 'active') return [];
  const engagedIds = engagedWith({ participants: active }, active, actor.id), engagedFoes = enemiesOf(actor, active).filter(foe => engagedIds.includes(foe.id));
  const freeFoes = enemiesOf(actor, active);
  const meleeIndex = attackOfKind(actions, 'melee'), rangedIndex = attackOfKind(actions, 'ranged');
  const meleeKey = meleeIndex >= 0 ? actionKeys[meleeIndex] : null, rangedKey = rangedIndex >= 0 ? actionKeys[rangedIndex] : null;
  const rows = [];
  for (const foe of engagedFoes) {
    const derived = deriveEngagementContext({ combat: { participants: active }, participants: active, actorId: actor.id, targetId: foe.id, kind: 'melee' });
    const plan = planOutnumbering({ actor, target: foe, participants: active, context: derived });
    rows.push({ id: `attack-${foe.id}`, label: `Attaquer · ${foe.name}`, consequence: [plan.outnumbered || plan.surrounded ? plan.summary : 'engagés', ...(meleeKey ? [] : ['aucune arme de mêlée préparée'])].join(' · '),
      run: commands => commands.select({ targetId: foe.id, ...(meleeKey ? { actionKey: meleeKey } : {}) }) });
  }
  if (engagedFoes.length) {
    const plan = previewDisengage(actor.id);
    const consequence = plan.mode === 'surrounded' ? 'impossible : encerclé (Fuir reste possible)' : plan.mode === 'momentum' ? 'perd l’Élan, sans Test'
      : plan.mode === 'orderly' ? 'En Bon Ordre : sans Élan ni Test' : plan.mode === 'restricted' ? `impossible : ${plan.reason}` : `Test opposé contre ${active.find(row => row.id === plan.bestOpponentId)?.name || 'l’adversaire'}${plan.outnumbered ? ', Désavantage (infériorité)' : ''}`;
    rows.push({ id: 'disengage', label: 'Se désengager', consequence: plan.mode === 'awakening' ? `impossible : ${plan.reason}` : consequence,
      ...(plan.mode === 'awakening' ? { disabled: true } : {}), run: commands => commands.disengage() });
    const orderly = actor.extensions?.v5?.specialStates?.orderlyDisengage === true;
    // REGLES-10 : Acceptation du Destin interdit la fuite ; le moteur la refuse aussi.
    const noFlee = noFleeMessage(actor);
    rows.push({ id: 'flee', label: 'Fuir', consequence: noFlee ? `impossible : ${noFlee}` : orderly ? `En Bon Ordre : pas d’Élan pour ${engagedFoes.map(foe => foe.name).join(', ')} ; Brisé dû`
      : `Élan et attaque gratuite pour ${engagedFoes.map(foe => foe.name).join(', ')} ; +${engagedFoes.length} Brisé`, ...(noFlee ? { disabled: true } : {}), run: commands => commands.flee() });
  }
  // Charge (p. 163, refonte E4c, CA26-CA27) : sur la cible choisie par son cartouche, pour tout ennemi non engagé avec
  // l'acteur, sans limite de nombre. Engagé ailleurs, la règle est annoncée et le clic vaut forçage par le MJ.
  const chargeTarget = targetId ? active.find(row => row.id === targetId) : null;
  if (freeFoes.length) {
    const foe = chargeTarget && freeFoes.includes(chargeTarget) ? chargeTarget : null;
    if (foe && !engagedIds.includes(foe.id)) rows.push({ id: `charge-${foe.id}`, label: `Charger · ${foe.name}`,
      consequence: engagedFoes.length ? 'interdit : déjà engagé (p. 163) · clic = forcer (MJ)' : 'Élan si la distance de charge est atteinte (p. 163)',
      // G1-c : bouton enfoncé tant que la charge est déclarée ; un second clic la retire, sans changer ni cible ni arme.
      pressed: charging === true,
      run: commands => charging === true ? commands.select({ charging: false }) : commands.select({ targetId: foe.id, charging: true, ...(meleeKey ? { actionKey: meleeKey } : {}) }) });
    else rows.push({ id: 'charge', label: 'Charger', disabled: true, run: () => {},
      consequence: foe ? `déjà engagé avec ${foe.name} : Attaquer (p. 163)` : chargeTarget && chargeTarget.id !== actor.id ? 'la cible n’est pas un adversaire'
        : 'choisir la cible : clic sur son cartouche' });
  }
  if (rangedKey) {
    const target = enemiesOf(actor, active).find(foe => !engagedIds.includes(foe.id)) || enemiesOf(actor, active)[0];
    if (target) {
      const derived = deriveEngagementContext({ combat: { participants: active }, participants: active, actorId: actor.id, targetId: target.id, kind: 'ranged' });
      const consequence = derived.shooterEngagedElsewhere ? 'engagé : Pistolet seulement' : derived.targetEngaged ? 'cible engagée : Désavantage, déviation possible' : 'tir libre';
      rows.push({ id: `shoot-${target.id}`, label: `Tirer · ${target.name}`, consequence, run: commands => commands.select({ targetId: target.id, actionKey: rangedKey }) });
    }
  }
  // Viser (une Action) : déclaré d'un clic avec l'arme du tir préparé ; le clic du MJ vaut confirmation de l'arme tenue.
  // La cible choisie par son cartouche (targetId) prime sur le premier ennemi (audit 3.10).
  const chosenTarget = targetId ? enemiesOf(actor, active).find(foe => foe.id === targetId) : null;
  const aimTarget = chosenTarget || engagedFoes[0] || enemiesOf(actor, active).find(foe => !engagedIds.includes(foe.id)) || enemiesOf(actor, active)[0];
  if (aimTarget && rangedIndex >= 0) {
    const shot = actions[rangedIndex], equipmentId = shot.extensions?.fiche?.equipmentId;
    const weapon = equipmentId && (actor.equipment || []).some(item => item.id === equipmentId && item.kind === 'weapon')
      ? { weaponId: equipmentId } : { weaponName: String(shot.name || shot.nom || shot.note || 'Arme de tir').trim() };
    const aimed = turnFacts.aimTargetId === aimTarget.id;
    rows.push({ id: `aim-${aimTarget.id}`, label: `Viser · ${aimTarget.name}`, consequence: aimed ? 'visée en cours : le prochain tir sur cette cible en profite' : 'une Action : le prochain tir sur cette cible en profite',
      disabled: aimed, run: commands => commands.aim({ targetId: aimTarget.id, ...weapon, rangedWeaponConfirmed: true, rangedWeaponHeldConfirmed: true }) });
  }
  // Se déplacer (le Move du Tour) : noté pour le tir (−1 DR) et la Visée, qui s'annule.
  rows.push({ id: 'move', label: 'Se déplacer', consequence: turnFacts.moved ? 'déplacement noté ce Tour : −1 DR au tir, Visée perdue' : 'noter le déplacement du Tour : −1 DR au tir, annule la Visée',
    disabled: turnFacts.moved === true, run: commands => commands.move() });
  // Peur (Test étendu de Calme, en fin de Round) : DR cumulés contre l'indice de chaque Peur en cours.
  const fearIndex = actions.findIndex(action => action.id === 'activate:overcome-fear');
  if (fearIndex >= 0) {
    const fears = (actor.states || []).filter(row => row.key === 'fear-of-talent' && row.overcome !== true && !immuneToFearState(actor, row));
    const name = id => active.find(row => row.id === id)?.name;
    rows.unshift({ id: 'overcome-fear', label: 'Surmonter la Peur', consequence: `Test de Calme étendu, une tentative par Round : ${fears.map(row => `${name(row.authorId) || row.name} ${Number(row.successes) || 0}/${row.rating} DR`).join(', ') || 'Peur en cours'}`,
      run: commands => commands.select({ actionKey: actionKeys[fearIndex], targetId: 'none' }) });
  }
  // Commandement (p. 169) : rallier les alliés Brisés, Action gratuite ; interdit à un meneur Brisé.
  const shaken = rallyCandidates(actor, active);
  if (shaken.length) {
    const refusal = rallyRefusal(actor, active);
    rows.push({ id: 'rally', label: 'Rallier', consequence: refusal ? `impossible : ${refusal}` : `Action gratuite, Test de Commandement : retirer des Brisé (${shaken.map(row => `${row.name} ${brokenLevel(row)}`).join(', ')})`,
      disabled: Boolean(refusal), run: commands => commands.rally() });
  }
  // Intimidation (p. 169) : une Action ; le Store dit si elle est possible maintenant.
  if (previewIntimidation && freeFoes.length) {
    const plan = previewIntimidation(actor.id);
    rows.push({ id: 'intimidate', label: 'Intimider', consequence: plan.status === 'blocked' ? `impossible : ${plan.reason}` : 'une Action : Test opposé, la cible a Peur de lui',
      disabled: plan.status === 'blocked', run: commands => commands.intimidate() });
  }
  rows.push({ id: 'other', label: 'Autres actions', consequence: 'magie, prière ou Test : ouvre le menu', run: commands => commands.openOther() });
  // REGLES-10 : Chant vivifiant, la créature qui s'éveille perd son Tour ; seul le panneau complet reste ouvert (le moteur refuse l'Action).
  const awakening = awakeningMessage(actor);
  if (awakening) return rows.map(row => row.id === 'other' ? row : { ...row, disabled: true, consequence: `impossible : ${awakening}` });
  return rows;
}

/**
 * Barre d'actions du bas (refonte E4a) : les actions préparées de l'acteur (`prepared`), puis « ce qu'il peut faire d'ici »
 * (`rows` : attaquer, se désengager, fuir, charger, tirer, viser, se déplacer, autres actions). Un bouton par entrée,
 * libellé et conséquence ; ni numéro ni raccourci clavier (les touches 1 à 4 gardent les espaces).
 */
export function renderActionBar(container, { actor, rows, prepared = [], commands }) {
  const bar = el('section', 'workspace-action-bar');
  bar.setAttribute('aria-label', `Actions de ${actor.name}`);
  bar.appendChild(el('p', 'workspace-action-bar-title', `${actor.name} · ce qu’il peut faire d’ici`));
  const list = el('div', 'workspace-action-bar-list');
  const add = (row, className = '') => {
    const action = el('button', `workspace-action-bar-item${className}`);
    action.type = 'button';
    action.dataset.focusKey = `plateau-${row.id}`;
    action.dataset.barAction = row.id;
    action.append(el('strong', '', row.label), el('span', '', row.consequence));
    // Le nom accessible dit la même chose que l'écran ; la conséquence entière reste lisible au survol.
    action.setAttribute('aria-label', row.group === 'actor' ? `Choisir l’action ${row.label} : ${row.consequence}` : `${row.label} : ${row.consequence}`);
    action.title = row.consequence;
    if (row.group === 'actor' || 'pressed' in row) action.setAttribute('aria-pressed', String(row.pressed === true));
    action.disabled = row.disabled === true;
    action.addEventListener('click', () => row.run(commands));
    list.appendChild(action);
  };
  prepared.forEach(row => add(row, ' is-prepared'));
  if (prepared.length && rows.length) list.appendChild(el('span', 'workspace-action-bar-sep'));
  rows.forEach(row => add(row));
  bar.appendChild(list);
  container.appendChild(bar);
  return bar;
}

/**
 * Formulaire de Désengagement (p. 163) : compétence, deux d100, aperçu recalculé à chaque saisie, puis Appliquer.
 * `state` : { skill, actorRoll, opponentRoll, force } gardé par l'appelant ; `onChange(patch)`, `onApply()`, `onClose()`.
 */
export function renderDisengageForm(container, { actor, plan, state, active, onChange, onApply, onClose, getObstinateStatus }) {
  const form = el('section', 'workspace-disengage');
  form.setAttribute('aria-label', `Désengagement de ${actor.name}`);
  form.appendChild(el('p', 'workspace-action-bar-title', `${actor.name} se désengage`));
  const name = id => active.find(row => row.id === id)?.name || id;
  if (plan.mode === 'surrounded') {
    form.appendChild(el('p', 'workspace-muted', plan.reason));
    const force = el('button', 'workspace-secondary', 'Passer outre (décision du MJ)');
    force.type = 'button';
    force.addEventListener('click', () => onChange({ force: true }));
    form.appendChild(force);
  } else if (plan.mode === 'test') {
    const skillLabel = el('label', 'workspace-type', 'Compétence'), skill = el('select');
    skill.setAttribute('aria-label', 'Compétence du Désengagement');
    skill.append(new Option(`Esquive (${plan.skill === 'esquive' ? plan.actorScore : '—'})`, 'esquive'), new Option('Acrobaties', 'acrobaties'));
    skill.value = plan.skill;
    skill.addEventListener('change', () => onChange({ skill: skill.value }));
    skillLabel.appendChild(skill);
    const roll = (label, key) => {
      const field = el('label', 'workspace-type', label), input = el('input');
      input.type = 'number';
      input.min = '1';
      input.max = '100';
      input.value = state[key] ?? '';
      input.setAttribute('aria-label', label);
      input.addEventListener('change', () => onChange({ [key]: input.value === '' ? undefined : Number(input.value) }));
      field.appendChild(input);
      return field;
    };
    form.append(skillLabel, roll(`d100 de ${actor.name} (score ${plan.actorScore}${plan.outnumbered ? ', Désavantage' : ''})`, 'actorRoll'),
      roll(`d100 de ${name(plan.bestOpponentId)} (meilleure Mêlée ${plan.opponentScore})`, 'opponentRoll'));
    // T10 : Obstiné (V5 p. 127) choisi avant le jet, pour chaque camp qui a le talent ; réponse dans le contexte du camp.
    for (const [key, person] of [['context', actor], ['opponentContext', active.find(row => row.id === plan.bestOpponentId)]]) {
      const answers = state[key] || {};
      const choice = renderObstinateChoice(person, answers.preRollTalent, value => { const next = { ...answers }; if (value === 'strong-minded') next.preRollTalent = value; else delete next.preRollTalent; onChange({ [key]: next }); },
        { focusKey: `disengage-${key}-pre-roll-talent`, title: `Obstiné avant le jet — ${person?.name || ''}`, status: person && getObstinateStatus?.(person.id) });
      if (choice) form.appendChild(choice);
    }
    // CA8 : précision demandée par un État (posée, ou déjà répondue et modifiable), réponse dans le contexte du camp.
    for (const [side, key, who] of [['actor', 'context', actor.name], ['opponent', 'opponentContext', name(plan.bestOpponentId)]]) {
      const answers = state[key] || {};
      // MJ 09/11 CA22 : les circonstances de séquelle (champs `sequela…`) se posent et se corrigent de la même façon.
      const asked = (plan.needsInput || []).filter(row => row.side === side && row.field);
      const fields = [...new Set([...asked.map(row => row.field), ...Object.keys(answers).filter(field => QUESTION_LABELS[field]), ...answeredSequelaFields(answers)])];
      for (const field of fields) {
        const label = `${who} : ${QUESTION_LABELS[field] || asked.find(row => row.field === field)?.label || testQuestionLabel(field) || field}`, wrap = el('label', 'workspace-type', label), select = el('select');
        select.setAttribute('aria-label', label);
        select.append(new Option('À préciser', ''), ...(field === 'conditionPenaltyMode' ? [new Option('Pénalité en DR', 'sl'), new Option('Désavantage', 'disadvantage')] : [new Option('Oui', 'true'), new Option('Non', 'false')]));
        const current = answers[field];
        select.value = current === undefined ? '' : String(current);
        select.addEventListener('change', () => {
          const next = { ...answers };
          if (select.value === '') delete next[field]; else next[field] = field === 'conditionPenaltyMode' ? select.value : select.value === 'true';
          onChange({ [key]: next });
        });
        wrap.appendChild(select);
        form.appendChild(wrap);
      }
    }
    // Messages non bloquants (talent ou sort à préciser, restriction d'État) : affichés pour que le MJ tranche, sans bloquer.
    const questions = new Set((plan.needsInput || []).map(row => row.label));
    for (const [who, side] of [[actor.name, plan.actorModifiers], [name(plan.bestOpponentId), plan.opponentModifiers]])
      for (const message of [...new Set([...(side?.unresolved || []), ...(side?.restrictions || [])])].filter(text => !questions.has(text)))
        form.appendChild(el('p', 'workspace-muted', `${who} : ${message} (à vérifier par le MJ)`));
    // CA5 : détail des modificateurs de chaque camp, avec leur source ; un modificateur écarté reste visible, barré.
    const sides = [[actor.name, plan.actorModifiers], [name(plan.bestOpponentId), plan.opponentModifiers]].filter(([, side]) => side?.rows?.length);
    if (sides.length) {
      const detail = el('div', 'workspace-disengage-detail');
      detail.setAttribute('aria-label', 'Modificateurs du Désengagement');
      for (const [who, side] of sides) for (const row of side.rows) {
        const effect = row.kind === 'advantage' ? 'Avantage' : row.kind === 'disadvantage' ? 'Désavantage' : signedSl(Number(row.amount) || 0);
        const text = `${who} · ${row.label} (${row.source}) : ${effect}${row.dropped ? ` — écarté${row.rule ? ` (${row.rule})` : ''}` : ''}`;
        const line = el('p', 'workspace-formula-notes');
        line.appendChild(row.dropped ? el('s', '', text) : document.createTextNode(text));
        detail.appendChild(line);
      }
      form.appendChild(detail);
    }
  }
  if (plan.summary || (plan.status !== 'ready' && plan.reason && plan.mode !== 'surrounded')) form.appendChild(el('p', plan.status === 'ready' ? '' : 'workspace-muted', plan.summary || plan.reason));
  if (plan.fleeMove) form.appendChild(el('p', 'workspace-disengage-flee', plan.fleeMove));
  const row = el('div', 'workspace-inline-actions'), apply = el('button', 'workspace-primary', 'Appliquer le désengagement'), close = el('button', 'workspace-secondary', 'Fermer');
  apply.type = 'button';
  close.type = 'button';
  apply.disabled = plan.status !== 'ready';
  apply.addEventListener('click', onApply);
  close.addEventListener('click', onClose);
  row.append(apply, close);
  form.appendChild(row);
  container.appendChild(form);
  return form;
}

/**
 * Refonte E2b (décision 6 du relevé §A) : ce que le formulaire de Désengagement attend du MJ, pour la case « À décider ».
 * Encerclé (p. 163) : « Passer outre » ou « Renoncer » ; question d'État sans réponse : « Répondre » (mène au champ).
 * Rend `null` quand rien n'attend. `handlers` : `onForce`, `onClose`, `onAnswer`, appelés par le clic dans la case.
 */
export function disengageDecision({ actor, plan, state = {} } = {}, handlers = {}) {
  if (!actor?.id || !plan) return null;
  const base = { id: `fuite:${actor.id}`, kind: 'fuite', participantId: actor.id };
  if (plan.mode === 'surrounded') {
    if (state.force === true) return null;
    return { ...base, titre: `${actor.name} est encerclé : passer outre ?`, detail: plan.reason || '',
      options: [{ key: 'override', label: 'Passer outre' }, { key: 'close', label: 'Renoncer' }],
      onChoose: key => (key === 'override' ? handlers.onForce?.() : handlers.onClose?.()) };
  }
  const contextOf = side => (side === 'opponent' ? state.opponentContext : state.context) || {};
  const open = (plan.needsInput || []).find(row => row?.field && contextOf(row.side)[row.field] === undefined);
  if (!open) return null;
  return { ...base, titre: `${actor.name} se désengage : ${QUESTION_LABELS[open.field] || open.label || testQuestionLabel(open.field) || open.field}`,
    options: [{ key: 'answer', label: 'Répondre' }], onChoose: () => handlers.onAnswer?.(open) };
}
