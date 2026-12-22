/** Pure, persistable E14 reminder derivation. */
import { riderMountDisadvantage } from './v5-mounted-combat.js';
import { sizeReminders } from './creature-size.js';
import { manyHeadsReminderItems } from './creature-heads.js';
import { regenerationReminders } from './creature-regeneration.js';
import { psychologyReminders } from './creature-psychology.js';
import { senseReminders } from './creature-senses.js';
import { movementReminders } from './creature-movement.js';
import { stateReminders } from './creature-states.js';
import { natureReminders } from './creature-natures.js';
import { creatureMagicReminders } from './creature-magic.js';
import { creatureAbilityReminders } from './creature-abilities.js';
import { slannTraitReminders } from './slann.js';
import { familiarReminders, companionTalents } from './familiars.js';
import { catalogueReminders } from './optional-traits.js';
import { divineZoneReminders } from './v5-divine-effects-zones.js';

// Un module de Trait par ligne : [clé stable, fonction participant → textes]. Ajouter ici les autres `xxxReminders`.
const TRAIT_REMINDERS = [['size', sizeReminders], ['heads', manyHeadsReminderItems], ['regeneration', regenerationReminders], ['psychology', psychologyReminders], ['senses', senseReminders], ['movement', movementReminders], ['states', stateReminders], ['natures', natureReminders], ['magic', creatureMagicReminders], ['abilities', creatureAbilityReminders], ['slann', slannTraitReminders], ['familiar', familiarReminders], ['catalogue', person => catalogueReminders(person, TRAIT_REMINDERS.slice(0, -1).map(([, fn]) => fn))]];
// Rappels du maître d'un animal à portée : talents de compagnon donnés (appliqués aux Tests) ou déjà connus (+1 DR à la main), sans équivalent V5.
const companionReminderTexts = (person, participants) => {
  const { granted, bonuses, reminders } = companionTalents(person, participants);
  return [...granted.filter(row => row.talentId).map(row => `Talent de compagnon : ${row.name} (compté pour ses Tests tant que l’animal est à portée).`),
    ...bonuses.map(row => `${row.label} : +1 DR quand ce talent s’applique, à ajouter à la main.`), ...reminders];
};
// Un module rend des textes (clé = rang) ou des `{ key, text }` (clé stable par sens du rappel).
const traitReminderTexts = person => TRAIT_REMINDERS.flatMap(([name, fn]) => fn(person).map((entry, index) => (typeof entry === 'string' ? { key: `${name}-${index}`, text: entry } : { key: `${name}-${entry.key}`, text: entry.text })));

// G-DIV-12 : une couche divine reçue d'un autre prêtre doit se voir sur la fiche de celui qui la porte.
const CALENDAR_UNITS = { minutes: 'minute(s)', hours: 'heure(s)', days: 'jour(s)' };
// Rappel enrichi (L9) : une couche divine portant `reminder` (libellé court, portée, cibles) s'affiche sur le participant qui la porte, avec son échéance.
const divineLayerReminders = (person, participants = []) => (person?.extensions?.v5?.divineEffects || []).filter(layer => layer?.reminder?.label).map(layer => {
  const { label, range, targets, durationNote } = layer.reminder;
  const caster = layer.casterId && layer.casterId !== person.id ? participants.find(row => row?.id === layer.casterId)?.name : null;
  const details = [range ? `portée : ${range}` : null, targets ? `cible : ${targets}` : null].filter(Boolean).join(' ; ');
  const calendar = CALENDAR_UNITS[layer.duration?.unit];
  const end = layer.expiry?.round ? (layer.expiry.phase === 'endOfTurn' ? `fin du Tour du prêtre, Round ${layer.expiry.round}` : `fin du Round ${layer.expiry.round}`)
    : calendar ? `${layer.duration.value} ${calendar} (temps de campagne)` : 'fin à la main par le MJ';
  return { key: `divine-reminder-${layer.id}`, text: `${label}${caster ? ` (prêtre : ${caster})` : ''}${details ? ` (${details})` : ''} · ${end}${durationNote ? ` · ${durationNote}` : ''}.` };
});
// Monture non dressée à la guerre (V5 p. 157) : le Désavantage est appliqué par l'outil ; la fuite de la monture reste au MJ.
const untrainedMountReminders = (person, participants = []) => (riderMountDisadvantage(person, participants)
  ? [{ key: 'untrained-mount', text: 'Monture non dressée à la guerre : elle fuira probablement, au MJ de décider (p. 157).' }] : []);
const divineStateReminders = (person, participants = []) => [
  ...(person?.extensions?.v5?.specialStates?.orderlyDisengage === true
    ? [{ key: 'divine-orderly-disengage', text: 'En Bon Ordre (prière) : en Fuite, les engagés ne gagnent ni Élan ni attaque gratuite ; le Désengagement est dispensé du Test ; le Brisé reste dû (appliqué par le moteur).' }] : []),
  ...divineLayerReminders(person, participants)];

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function safeSet(target, key, value) {
  Object.defineProperty(target, key, { value, writable: true, enumerable: true, configurable: true });
}

const clone = value => {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(clone);
  const out = {};
  for (const [key, child] of Object.entries(value)) safeSet(out, key, clone(child));
  return out;
};

export const REMINDER_DECISIONS = Object.freeze({ RESOLVE: 'resolve', IGNORE: 'ignore', SNOOZE: 'snooze' });

function keyPart(value, fallback = 'unknown') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function reminder(input, sceneId, transitionId) {
  const effectId = keyPart(input.effectId || input.id, input.kind || 'reminder');
  const kind = keyPart(input.kind);
  return {
    // Kind is part of identity: an expiring haemorrhage and its announced
    // automatic consequence are two distinct decisions for one transition.
    id: `${sceneId}:${transitionId}:${kind}:${effectId}`,
    sceneId,
    transitionId,
    effectId,
    kind,
    mode: input.mode || 'reminder',
    text: keyPart(input.text, 'Décision à prendre'),
    status: 'pending',
    ...(hasOwn(input, 'payload') ? { payload: clone(input.payload) } : {})
  };
}

function stateKey(state) {
  const name = typeof state === 'string' ? state.split('|', 1)[0] : (state?.key || state?.name || '');
  return String(name).toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Display text only: reminder ids never depend on it.
function turnLabel(snapshot, transition) {
  const participants = Array.isArray(snapshot.participants) ? snapshot.participants : [];
  const name = keyPart(transition.actorName, '')
    || keyPart(participants.find(item => item?.id && item.id === transition.actorId)?.name, '');
  const base = transition.type === 'endTurn' ? 'Fin du tour' : 'Début du tour';
  return name ? `${base} de ${name}` : base;
}

/** Derive current reminders; rendering/reloading this result has no side effect. */
export function deriveReminders(snapshot = {}, transition = {}, choices = []) {
  const sceneId = keyPart(snapshot.sceneId || transition.sceneId, 'scene');
  const transitionId = keyPart(transition.id || transition.type, 'transition');
  const candidates = [];
  if (transition.type === 'startTurn' || transition.type === 'endTurn') {
    candidates.push({ kind: transition.type, effectId: transition.actorId || 'turn', text: transition.text || turnLabel(snapshot, transition), mode: 'reminder' });
  }
  const states = Array.isArray(snapshot.states) ? snapshot.states : [];
  for (const state of states) {
    const key = stateKey(state);
    const duration = typeof state === 'object' ? state.duration : null;
    if (duration === 1 || (Array.isArray(transition.expiredEffectIds) && transition.expiredEffectIds.includes(state.id))) {
      candidates.push({ kind: 'effect-expiring', effectId: state.id || key, text: `${state.name || key} expire`, mode: 'reminder', payload: { state: clone(state) } });
    }
    if (key === 'hemorragique' && transition.type === 'endTurn') {
      candidates.push({ kind: 'automatic-announced', effectId: state.id || key, text: 'Hémorragie à appliquer', mode: 'automatic', payload: { state: clone(state) } });
    }
  }
  for (const item of Array.isArray(snapshot.consequences) ? snapshot.consequences : []) {
    if (!item.resolved) candidates.push({ kind: 'consequence', effectId: item.id, text: item.text, mode: 'reminder', payload: clone(item) });
  }
  for (const item of Array.isArray(snapshot.reinforcements) ? snapshot.reinforcements : []) {
    if (!item.arrived && (item.expectedAt === transition.round || item.expectedAt === transition.id)) {
      candidates.push({ kind: 'reinforcement', effectId: item.id, text: item.text || 'Renfort attendu', mode: 'reminder', payload: clone(item) });
    }
  }
  // Rappels portés par un participant (`extensions.v5.reminders` : armure non déterminée du bestiaire, démon expiré).
  for (const person of Array.isArray(snapshot.participants) ? snapshot.participants : []) {
    if (!person?.id) continue;
    // Rappels dérivés des Traits (calculés à l'affichage, jamais écrits dans le participant) : permanents, donc réservés à la carte
    // et au Personnage actif (transition « participant »), jamais à « À traiter » qui ne garde que les rappels liés à un moment.
    if (transition.type === 'participant') {
      const entries = [...traitReminderTexts(person), ...untrainedMountReminders(person, snapshot.allParticipants || snapshot.participants), ...divineStateReminders(person, snapshot.allParticipants || snapshot.participants), ...divineZoneReminders(person, snapshot.allParticipants || snapshot.participants), ...companionReminderTexts(person, snapshot.allParticipants || snapshot.participants).map((text, index) => ({ key: `companion-${index}`, text }))];
      for (const { key, text } of entries) candidates.push({ kind: 'participant-reminder', effectId: `${person.id}:trait-${key}`, text: `${person.name || 'Participant'} : ${text}`, mode: 'reminder' });
    }
    for (const note of Array.isArray(person.extensions?.v5?.reminders) ? person.extensions.v5.reminders : []) {
      if (!note?.id || typeof note.text !== 'string') continue;
      candidates.push({ kind: 'participant-reminder', effectId: `${person.id}:${note.id}`, text: `${person.name || 'Participant'} : ${note.text}`, mode: 'reminder' });
    }
  }
  const selected = [];
  const seen = new Set();
  const priorChoices = new Map((Array.isArray(choices) ? choices : []).map(choice => [choice.id, choice]));
  // Un rappel de participant résolu ou ignoré ne revient pas aux transitions suivantes (son id dépend du Round).
  // Le texte alors affiché est conservé : un rappel dont le contenu change (têtes valides…) réapparaît.
  const recordedText = choice => choice?.text ?? choice?.choice?.text;
  const sameText = (recorded, text) => recorded === undefined || recorded === text;
  const settledParticipantReminders = new Map((Array.isArray(choices) ? choices : [])
    .filter(choice => [REMINDER_DECISIONS.RESOLVE, REMINDER_DECISIONS.IGNORE].includes(choice?.decision || choice?.choice?.decision))
    .filter(choice => String(choice.id).includes(':participant-reminder:'))
    .map(choice => [String(choice.id).slice(String(choice.id).indexOf(':participant-reminder:')), recordedText(choice)]));
  for (const candidate of candidates) {
    const settledKey = `:participant-reminder:${candidate.effectId}`;
    if (candidate.kind === 'participant-reminder' && settledParticipantReminders.has(settledKey) && sameText(settledParticipantReminders.get(settledKey), candidate.text)) continue;
    const item = reminder(candidate, sceneId, transitionId);
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    let choice = priorChoices.get(item.id);
    if (candidate.kind === 'participant-reminder' && choice && !sameText(recordedText(choice), candidate.text)) choice = undefined;
    const decision = choice?.decision || choice?.choice?.decision;
    if (decision === REMINDER_DECISIONS.IGNORE || decision === REMINDER_DECISIONS.RESOLVE) {
      item.status = decision;
      item.choice = clone(choice);
    } else if (decision === REMINDER_DECISIONS.SNOOZE) {
      const until = choice?.snoozeUntil || choice?.choice?.snoozeUntil;
      const stillSnoozed = !until
        || (until.transitionId && until.transitionId === transitionId)
        || (until.round !== undefined && Number(transition.round) < Number(until.round));
      if (stillSnoozed) {
        item.status = 'snoozed';
        item.choice = clone(choice);
      } else {
        item.choice = clone(choice);
      }
    }
    selected.push(item);
  }
  return selected;
}

export function pendingReminders(reminders = []) {
  return (Array.isArray(reminders) ? reminders : []).filter(reminder => reminder.status === 'pending').map(clone);
}

/** Record a user decision without deleting the occurrence. */
export function resolveReminder(reminders, id, decision, details = {}) {
  if (!Object.values(REMINDER_DECISIONS).includes(decision)) throw new TypeError('Décision de rappel invalide');
  if (!Array.isArray(reminders)) return [];
  return reminders.map(item => {
    if (item.id !== id) return clone(item);
    const choice = { id, decision, ...clone(details) };
    if (decision === REMINDER_DECISIONS.SNOOZE && !choice.snoozeUntil) {
      // A snooze is scoped to this transition by default. It becomes due on
      // the next transition even when the caller supplied no extra metadata.
      choice.snoozeUntil = { transitionId: item.transitionId };
    }
    return { ...clone(item), status: decision, choice };
  });
}

// Bloc des rappels portés par un participant, pour sa carte de combat (armure imprimée non déterminée, démon expiré…).
export const PARTICIPANT_REMINDER_ACTIONS = [['resolve', 'Fait'], ['ignore', 'Ignorer']];

/** Construit le bloc des rappels ; `createElement` est celui du document (ou un double en test). Renvoie null s'il n'y en a pas. */
export function buildParticipantReminders(createElement, reminders = []) {
  const pending = (Array.isArray(reminders) ? reminders : []).filter(item => item?.status === 'pending');
  if (!pending.length) return null;
  const block = createElement('div');
  block.className = 'actor-reminders';
  for (const item of pending) {
    const row = createElement('div');
    row.className = 'actor-reminder';
    row.dataset.reminderId = item.id;
    const text = createElement('span');
    text.textContent = `⚠ ${item.text}`;
    row.appendChild(text);
    for (const [decision, label] of PARTICIPANT_REMINDER_ACTIONS) {
      const button = createElement('button');
      button.type = 'button';
      button.className = 'tiny btn-reminder';
      button.dataset.decision = decision;
      button.textContent = label;
      row.appendChild(button);
    }
    block.appendChild(row);
  }
  return block;
}
