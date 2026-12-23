// Scission et effets à la mort du Store. Enemy in Shadows Companion p. 84 (Horreur rose), Empire in Ruins Companion p. 63 (Squig colossal) et
// p. 64 (Necrofex Colossus), Middenheim p. 115 (Gardien élémentaire), Rough Nights & Hard Days p. 65 (Inta-Dapesht).
// Chaque effet dû vient de `dueDeathEffects` ; joué ou écarté, il est marqué dans `extensions.v5.deathEffects` et n'est plus proposé.
// Une seule commande, donc un seul Annuler. Une demande de dé rend `requires-input` sans rien écrire (voir api-trait-buttons.js).
import { uid } from '../models.js';
import { dueDeathEffects, splitCriticals } from '../creature-states.js';
import { buildParticipantFromBestiary } from '../bestiary-profiles.js';
import { sharedBestiaryLoader } from '../bestiary-loader.js';
import { CAMP_LABELS, participantCamp } from '../encounters.js';
import { insertParticipantsByInitiative } from '../turn-order.js';
import { appendCriticalWoundRecords, creatureLocationOf, criticalSeverity, incidentalArmour } from '../resolution/criticals.js';
import { acquireV5Conditions } from '../v5-effects.js';
import { conditionLevels } from '../v5-test-modifiers.js';
import { planMountedDodge } from '../v5-mounted-combat.js';
import { readCombatPosition } from '../v5-game-time.js';
import { d100 } from '../dice.js';
import { traitRequest, resolveTraitAnswer, testTargetOf, skillTotalOf, applyTraitPatches } from '../trait-effects.js';
import { registerNewV5Participants, withV5 } from './participant-registry.js';

const BLUE_HORROR = Object.freeze({ book: 'L23', id: 'E0-P-790' });
const ZOMBIE = Object.freeze({ book: 'L06', id: 'E0-P-094' });
// Empire in Ruins Companion p. 64 : « 3d10 zombies spring forth ».
const ZOMBIE_MIN = 3, ZOMBIE_MAX = 30;
const refuse = (reason, message) => ({ ok: false, reason, message });
const nameOf = row => row?.name || row?.id;
const people = envelope => envelope.combat?.participants || [];
const dueOf = (envelope, id, kind) => dueDeathEffects(people(envelope).find(row => row.id === id)).find(row => row.kind === kind) || null;
const bonusOf = value => (Number.isFinite(Number(value)) && value !== null && value !== '' ? Math.floor(Number(value) / 10) : 0);
const defaultLoader = book => sharedBestiaryLoader().book(book);

const mark = (draft, id, key, status, trigger) => ({ ...draft, combat: { ...draft.combat, participants: people(draft).map(row => (row.id === id
  ? withV5(row, v5 => ({ ...v5, deathEffects: { ...(v5.deathEffects || {}), [key]: { status, ...(trigger ? { trigger } : {}), ...(key === 'split' ? { criticals: splitCriticals(v5) } : {}), round: readCombatPosition(draft).round ?? null } } })) : row)) } });
const withLog = (draft, actor, text, detail) => ({ ...draft, log: [{ id: uid(), ts: Date.now(), kind: 'effect', actorId: actor.id, actorName: actor.name ?? null, targetId: null, text, detail }, ...(draft.log || [])].slice(0, 300) });

/** Ajoute des créatures du bestiaire : numérotées à la suite des présentes, placées dans l'ordre comme tout nouveau participant. */
function withNewcomers(draft, profileId, library, { count, camp, zone, ability }) {
  const taken = new Set(people(draft).map(row => row.name)), added = [];
  for (let index = 1; added.length < count; index += 1) {
    const built = buildParticipantFromBestiary(profileId, { library, camp, zone, index });
    if (!taken.has(built.name)) added.push(withV5({ ...built, states: [] }, v5 => ({ ...v5, summonedByAbility: ability })));
  }
  const participants = [...people(draft), ...added], next = { ...draft, combat: { ...draft.combat, participants } };
  if (draft.extensions?.v5?.combatInitiativeInitialized) registerNewV5Participants(draft, next);
  else next.combat.order = insertParticipantsByInitiative(draft.combat, participants);
  return { next, added };
}

/**
 * Blessure Critique de l'éclatement (livre de base V5 p. 171 : « If Damage would reduce a character to below 0 Wounds, instead reduce them to
 * 0 Wounds and inflict a Critical Wound », +10 par Blessure au-delà) : États, registre des Critiques, et mort proposée au MJ si la table la dit.
 */
function withBlastCritical(participant, hit, { squigId, resolutionId, round }) {
  const { critical, location } = hit, beforeStates = participant.states || [];
  const receipt = acquireV5Conditions(participant, (critical.parsed?.states || []).map(state => ({ ...state, source: { ...state.source, kind: 'critical' } })),
    { resolutionId, authorId: squigId, targetId: participant.id, round, toughnessBonus: bonusOf(participant.caracs?.E), source: {} });
  if (receipt.needsInput.length) throw Object.assign(new Error(`${nameOf(participant)} : ${receipt.needsInput[0].label}`), { userFacing: true });
  const updated = structuredClone(receipt.participant);
  appendCriticalWoundRecords(updated, [{ ...critical, location, pending: false }], { resolutionId, authorId: squigId, round, beforeStates, source: 'messy-demise' });
  return updated;
}

/**
 * Créature relevée ou combat recommencé : effets à la mort déjà tranchés et note de retour effacés, donc proposés à la prochaine mort.
 * Une scission déjà tranchée ne revient pas pour les Blessures Critiques que la créature garde, seulement à zéro Blessure.
 */
export function withoutDeathMarks(participant) {
  const v5 = participant.extensions?.v5, noted = (v5?.reminders || []).some(note => note?.id === 'death-return');
  if (!v5?.deathEffects && !noted) return participant;
  const { deathEffects, ...others } = v5;
  const rest = deathEffects?.split && (v5.criticalWounds || []).length ? { ...others, deathEffects: { split: { status: 'dismissed', trigger: 'critical', criticals: splitCriticals(v5), round: deathEffects.split.round ?? null } } } : others;
  return { ...participant, extensions: { ...participant.extensions, v5: { ...rest, ...(noted ? { reminders: v5.reminders.filter(note => note?.id !== 'death-return') } : {}) } } };
}

/**
 * Combat recommencé sans rencontre d'origine : Blessures au maximum, donc plus de mort ni de décompte en cours, ni d'aura sur la
 * carte (contrat de liaison §10.2 : sa durée compte des rounds du combat abandonné).
 */
export function restartedParticipant(participant) {
  let clean = withoutDeathMarks(participant);
  if (clean.extensions?.aurasCarte) {
    const { aurasCarte: _auras, ...extensions } = clean.extensions;
    clean = { ...clean, extensions };
  }
  if (!clean.extensions?.v5) return clean;
  const { dead: _dead, deathCause: _cause, pendingStateDeath: _pending, ...v5 } = clean.extensions.v5;
  return { ...clean, extensions: { ...clean.extensions, v5 } };
}

/** Repasser au-dessus de zéro Blessure lève les marques : la mort suivante pose de nouveau la question. */
export function clearDeathMarksOnRecovery(before, next) {
  const fallen = new Set(people(before).filter(row => row.hp <= 0).map(row => row.id));
  let changed = false;
  const participants = people(next).map(row => {
    const clean = fallen.has(row.id) && row.hp > 0 ? withoutDeathMarks(row) : row;
    changed ||= clean !== row;
    return clean;
  });
  return changed ? { ...next, combat: { ...next.combat, participants } } : next;
}

export function createDeathEffectsApi({ api, currentEnvelope, removeParticipantsFromDraft }) {
  const find = id => people(currentEnvelope()).find(row => row.id === id);
  /** Localisations déjà tirées de l'éclatement en cours : la même entre la demande du Critique et l'application. */
  const blastLocations = new Map();
  /** Commande d'un effet : revérifié dû au moment d'écrire (double clic, annulation entre-temps). */
  async function commit(type, participantId, kind, change) {
    try {
      const result = await api.executeCommand(type, draft => {
        const due = dueOf(draft, participantId, kind);
        if (!due) throw Object.assign(new Error('Cet effet n’est plus à jouer.'), { userFacing: true, code: 'DEATH_EFFECT_DONE' });
        return change(draft, due);
      });
      return { ...result, ok: result?.ok !== false };
    } catch (error) {
      if (error?.code === 'DEATH_EFFECT_DONE') return refuse('not-due', error.message);
      throw error;
    }
  }
  async function profilesOf({ book, id }, loadBook) {
    try { const library = await loadBook(book); return library.some(row => row.id === id) ? library : null; } catch { return null; }
  }
  const unreadable = name => refuse('bestiary', `Bestiaire illisible : ${name} n’a pas pu être ajouté. Réessayez.`);
  const notDue = () => refuse('not-due', 'Cet effet n’est pas à jouer maintenant.');

  return {
    /** Scission (p. 84) : l'Horreur rose est retirée, deux Horreurs bleues intactes prennent sa place, dans son camp et sa zone. */
    async applySplit(participantId, { loadBook = defaultLoader } = {}) {
      if (!dueOf(currentEnvelope(), participantId, 'split')) return notDue();
      const library = await profilesOf(BLUE_HORROR, loadBook);
      if (!library) return unreadable('Horreur bleue');
      return commit('creature-split', participantId, 'split', (draft, due) => {
        const source = people(draft).find(row => row.id === participantId), wasCurrent = draft.combat?.currentActorId === participantId;
        // Jouée : marquée `applied` avec son déclencheur, jamais proposée de nouveau.
        const marked = mark(draft, participantId, due.key, 'applied', due.trigger);
        const { next, added } = withNewcomers(removeParticipantsFromDraft(marked, [participantId]), BLUE_HORROR.id, library, { count: 2, camp: participantCamp(source), zone: source.zone || 'active', ability: 'split' });
        // Seule en jeu pendant son Tour : la main passe à la première Horreur bleue.
        if (wasCurrent && !next.combat.currentActorId) next.combat.currentActorId = next.combat.order[0] ?? null;
        return withLog(next, source, `Scission : ${nameOf(source)} est remplacée par ${added.map(nameOf).join(' et ')}, intactes`, { kind: 'creature-split', addedIds: added.map(row => row.id) });
      });
    },

    /**
     * Fin ignoble du Squig colossal (p. 63) : « Anyone within 3 yards », donc les présents désignés par le MJ (`presentIds`), engagés ou non.
     * Esquive (+0) de chacun ; ratée, 2d10 moins Endurance et armure de la localisation (tirée par l'outil, D19), minimum 1.
     */
    async applyDeathBlast(participantId, { presentIds = [], inputs = null, rollLocation = () => d100() } = {}) {
      const envelope = currentEnvelope(), squig = find(participantId);
      if (!dueOf(envelope, participantId, 'blast')) return notDue();
      const ids = [...new Set(presentIds || [])], board = people(envelope), present = ids.map(id => board.find(row => row.id === id));
      if (!ids.length) return refuse('no-target', 'Cochez les personnes à moins de 3 mètres, ou écartez l’effet.');
      if (present.some(row => !row || row.id === participantId || row.zone !== 'active' || row.extensions?.v5?.dead === true)) return refuse('bad-target', 'Une personne cochée n’est plus en jeu : revoyez la liste.');
      const requests = [], dodged = [], hits = [], answerOf = (row, request) => resolveTraitAnswer(request, inputs?.[row.id]?.[request.field]);
      for (const row of present) {
        // Inconscient : « completely unaware of your surroundings » (V5 p. 187), donc ni demande ni Esquive.
        const helpless = Boolean(conditionLevels(row).get('inconscient'));
        if (!helpless) {
          const raw = row.caracs?.Ag, base = skillTotalOf(row, 'dodge', raw === null || raw === undefined || raw === '' ? NaN : Number(raw));
          // Mêmes circonstances qu'une Esquive de mêlée : mouvement et vue comptent. Score inconnu : le MJ saisit le résultat.
          const request = traitRequest({ field: 'messyDemiseDodge', kind: 'test', participantId: row.id, participantName: row.name, label: `${nameOf(row)} · Esquive (+0) contre l’éclatement de ${nameOf(squig)}`,
            ...(Number.isFinite(base) ? { testTarget: testTargetOf(row, { characteristic: 'Ag', base, participants: board, test: { skill: 'Esquive' },
              context: { involvesMovement: true, runningOrHiding: false, reliesOnSight: true, usesFellowship: false }, disadvantageSources: planMountedDodge(row).disadvantageSources }) } : {}) });
          const answer = answerOf(row, request);
          if (!answer) { requests.push(request); continue; }
          if (answer.success) { dodged.push(row); continue; }
        }
        const request = traitRequest({ field: 'messyDemiseDamage', kind: '2d10', participantId: row.id, participantName: row.name, label: `${nameOf(row)} · dégâts (2d10)` });
        const answer = answerOf(row, request);
        if (answer) hits.push({ row, dice: answer.value }); else requests.push(request);
      }
      if (requests.length) return { ok: false, status: 'requires-input', requests };
      const struck = hits.map(({ row, dice }) => {
        const key = `${participantId}:${row.id}`;
        if (!blastLocations.has(key)) blastLocations.set(key, rollLocation(row));
        const location = creatureLocationOf(blastLocations.get(key), row), armour = Number(incidentalArmour(row, location)) || 0;
        const hit = { id: row.id, name: nameOf(row), dice, location, armour, amount: Math.max(1, dice - bonusOf(row.caracs?.E) - armour) };
        const excess = row.hp !== null && row.hp !== '' && Number.isFinite(Number(row.hp)) && Number(row.maxHp) > 0 ? hit.amount - Math.max(0, Number(row.hp)) : 0;
        if (excess <= 0) return hit;
        const request = traitRequest({ field: 'messyDemiseCritical', kind: 'd100', participantId: row.id, participantName: row.name,
          label: `${hit.name} · Blessure Critique (${location.name}), gravité d100, +${excess * 10} ajoutés par l’outil` });
        const answer = answerOf(row, request);
        if (answer) hit.critical = criticalSeverity(location, answer.value, excess * 10); else requests.push(request);
        return hit;
      });
      if (requests.length) return { ok: false, status: 'requires-input', requests };
      const losses = struck.map(({ critical, ...hit }) => ({ ...hit, location: hit.location.name,
        ...(critical ? { critical: { roll: critical.effectRollBase, severity: critical.effectRoll, name: critical.effect?.name ?? null } } : {}) }));
      const critText = hit => (hit.critical ? `, Blessure Critique ${hit.critical.effectRoll} : ${hit.critical.effect.name}. ${hit.critical.effect.eff}` : '');
      const resolutionId = `messy-demise:${uid()}`;
      const text = [...dodged.map(row => `${nameOf(row)} esquive`), ...struck.map(hit => `${hit.name} (${hit.location.name}, 2d10 : ${hit.dice}) −${hit.amount} Blessure(s)${critText(hit)}`)].join(' ; ');
      const applied = await commit('creature-messy-demise', participantId, 'blast', (draft, due) => {
        const round = readCombatPosition(draft).round ?? null, crits = new Map(struck.filter(hit => hit.critical).map(hit => [hit.id, hit]));
        const wounded = applyTraitPatches(people(draft), losses.map(hit => ({ type: 'wounds', participantId: hit.id, amount: hit.amount, cause: 'messy-demise' })))
          .map(row => (crits.has(row.id) ? withBlastCritical(row, crits.get(row.id), { squigId: participantId, resolutionId, round }) : row));
        const participants = applyTraitPatches(wounded, [...crits.values()].filter(hit => hit.critical.parsed?.death === true).map(hit => ({ type: 'state-death', participantId: hit.id,
          pending: { id: `state-death:${resolutionId}:${hit.id}`, cause: 'blood', source: 'messy-demise-critical', round, phase: null, reminders: [`Critique ${hit.critical.effectRoll} : ${hit.critical.effect.name}. ${hit.critical.effect.eff}`] } })));
        return withLog(mark({ ...draft, combat: { ...draft.combat, participants } }, participantId, due.key, 'applied'), squig, `${nameOf(squig)} éclate : ${text}`, { kind: 'creature-messy-demise', dodgedIds: dodged.map(row => row.id), hits: losses });
      });
      if (applied.ok) for (const key of [...blastLocations.keys()]) if (key.startsWith(`${participantId}:`)) blastLocations.delete(key);
      return applied;
    },

    /** Jardin de cadavres du Necrofex Colossus (p. 64) : 3d10 zombies. Le livre ne donne ni leur camp ni leur place : le MJ choisit. */
    async spawnDeathZombies(participantId, { count, camp, loadBook = defaultLoader } = {}) {
      if (!dueOf(currentEnvelope(), participantId, 'zombies')) return notDue();
      if (!Number.isInteger(count) || count < ZOMBIE_MIN || count > ZOMBIE_MAX) return refuse('bad-count', `Nombre de zombies : un entier de ${ZOMBIE_MIN} à ${ZOMBIE_MAX} (3d10, Empire in Ruins Companion p. 64).`);
      if (!Object.hasOwn(CAMP_LABELS, String(camp))) return refuse('bad-camp', 'Choisissez le camp des zombies.');
      const library = await profilesOf(ZOMBIE, loadBook);
      if (!library) return unreadable('Zombie');
      return commit('creature-garden-of-corpses', participantId, 'zombies', (draft, due) => {
        const source = people(draft).find(row => row.id === participantId);
        const { next, added } = withNewcomers(mark(draft, participantId, due.key, 'applied'), ZOMBIE.id, library, { count, camp, zone: 'active', ability: due.key });
        return withLog(next, source, `${nameOf(source)} vaincu : ${count} ${count > 1 ? 'zombies surgissent' : 'zombie surgit'} (${CAMP_LABELS[camp]})`, { kind: 'creature-garden-of-corpses', count, camp, addedIds: added.map(row => row.id) });
      });
    },

    /** Retour noté au journal et sur la créature : Gardien élémentaire (p. 115), `days` de 1 à 10 ; Inta-Dapesht (p. 65), 8 heures. */
    async noteDeathReturn(participantId, { days } = {}) {
      const due = dueOf(currentEnvelope(), participantId, 'return');
      if (!due) return notDue();
      const rolled = due.delay === 'd10 jours';
      if (rolled && !(Number.isInteger(days) && days >= 1 && days <= 10)) return refuse('bad-days', 'Jours avant le retour : un entier de 1 à 10.');
      const text = rolled ? `retour dans ${days} jour${days > 1 ? 's' : ''} après sa mort, sauf précautions (au MJ)` : `retour dans ${due.delay} après sa mort, avec toutes ses Blessures`;
      return commit('creature-death-return', participantId, 'return', (draft, row) => {
        const source = people(draft).find(item => item.id === participantId), next = mark(draft, participantId, row.key, 'applied', row.trigger);
        next.combat.participants = next.combat.participants.map(item => (item.id === participantId
          ? withV5(item, v5 => ({ ...v5, reminders: [...(v5.reminders || []).filter(note => note.id !== 'death-return'), { id: 'death-return', text }] })) : item));
        return withLog(next, source, `${nameOf(source)} · ${row.label} : ${text}`, { kind: 'creature-death-return', key: row.key, ...(rolled ? { days } : { hours: 8 }) });
      });
    },

    /** Le MJ écarte un effet dû (personne à portée, précautions prises…) : rien ne se passe, il n'est plus proposé. */
    async dismissDeathEffect(participantId, key) {
      const due = dueDeathEffects(find(participantId)).find(row => row.key === key);
      if (!due) return notDue();
      return commit('dismiss-death-effect', participantId, due.kind, draft => {
        const source = people(draft).find(row => row.id === participantId);
        // Écartée : marquée avec le déclencheur qui l'a fait apparaître (p. 84 : Critique subi ou zéro Blessure).
        return withLog(mark(draft, participantId, key, 'dismissed', due.trigger), source, `${nameOf(source)} · ${due.label} : écarté par le MJ`, { kind: 'death-effect-dismissed', key });
      });
    }
  };
}
