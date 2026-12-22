/** Pure E06 state normalization. */
import { slugify } from './keywords.js';

export const EFFECT_MODES = Object.freeze({
  AUTOMATIC: 'automatic',
  REMINDER: 'reminder',
  MANUAL: 'manual'
});

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isFiniteNumber = value => Number.isFinite(Number(value));

function safeSet(target, key, value) {
  Object.defineProperty(target, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}

const clone = value => {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(clone);
  const out = {};
  for (const [key, child] of Object.entries(value)) safeSet(out, key, clone(child));
  return out;
};

function stateKey(name) {
  return slugify(name || '');
}

function stateId(raw, index, key) {
  if (isRecord(raw) && typeof raw.id === 'string' && raw.id.trim()) return raw.id;
  return `state-${index + 1}-${key || 'unknown'}`;
}

function normalizeDuration(value) {
  if (value === null || value === undefined || value === '' || !isFiniteNumber(value)) return null;
  const duration = Number(value);
  // parseState historically maps zero and invalid durations to persistent/null.
  return duration > 0 ? Math.floor(duration) : null;
}

function normalizeLevel(value) {
  if (value === null || value === undefined || value === '' || !isFiniteNumber(value)) return 1;
  const level = Number(value);
  return level > 0 ? Math.max(1, Math.floor(level)) : 1;
}

/** Normalize one historical string or modern state object without merging entries. */
export function normalizeState(raw, index = 0) {
  let source = {};
  let name = '';
  let duration = null;
  let level = 1;

  if (typeof raw === 'string') {
    const separator = raw.indexOf('|');
    name = (separator < 0 ? raw : raw.slice(0, separator)).trim();
    duration = separator < 0 ? null : normalizeDuration(raw.slice(separator + 1));
  } else if (isRecord(raw)) {
    source = clone(raw);
    name = typeof raw.name === 'string' ? raw.name.trim()
      : (typeof raw.key === 'string' ? raw.key.trim() : (typeof raw.id === 'string' ? raw.id.trim() : ''));
    level = normalizeLevel(raw.level);
    if (hasOwn(raw, 'duration')) duration = normalizeDuration(raw.duration);
    else if (hasOwn(raw, 'remainingTurns')) duration = normalizeDuration(raw.remainingTurns);
    else if (hasOwn(raw, 'turns')) duration = normalizeDuration(raw.turns);
  } else {
    name = String(raw ?? '').trim();
  }

  const key = ['talent-active','talent-pending'].includes(source.kind) && typeof source.key==='string' && /^[a-z0-9:-]+$/.test(source.key) ? source.key : stateKey(name);
  const out = source;
  safeSet(out, 'id', stateId(raw, index, key));
  safeSet(out, 'key', key);
  safeSet(out, 'name', name);
  safeSet(out, 'level', level);
  safeSet(out, 'duration', duration);
  if (!hasOwn(out, 'source')) safeSet(out, 'source', null);
  return out;
}

/** Normalize all states; duplicate semantic entries remain separate occurrences. */
export function normalizeEffects(states = []) {
  if (!Array.isArray(states)) return [];
  return states
    .filter(raw => (typeof raw === 'string' && raw.trim()) || (isRecord(raw) && typeof (raw.name ?? raw.key ?? raw.id) === 'string' && String(raw.name ?? raw.key ?? raw.id).trim()))
    .map((raw, index) => normalizeState(raw, index));
}


const CAPABILITIES = Object.freeze({
  hemorragique: { mode: EFFECT_MODES.AUTOMATIC, trigger: 'endOfTurn', effect: 'hp-minus-per-level' },
  enflamme: { mode: EFFECT_MODES.AUTOMATIC, trigger: 'endOfTurn', effect: 'periodic-damage' },
  surpris: { mode: EFFECT_MODES.AUTOMATIC, trigger: 'endOfTurn', effect: 'expires' },
  sonne: { mode: EFFECT_MODES.REMINDER, trigger: 'roll', effect: 'current-name-malus' },
  aveugle: { mode: EFFECT_MODES.REMINDER, trigger: 'roll', effect: 'current-name-malus' },
  assourdi: { mode: EFFECT_MODES.REMINDER, trigger: 'roll', effect: 'reminder' },
  extenue: { mode: EFFECT_MODES.REMINDER, trigger: 'roll', effect: 'current-name-malus' },
  brise: { mode: EFFECT_MODES.REMINDER, trigger: 'roll', effect: 'current-name-malus' },
  inconscient: { mode: EFFECT_MODES.REMINDER, trigger: 'manual', effect: 'reminder' }
});

/** Return the local capability matrix; unknown effects remain manual. */
export function resolveEffectCapability(effect) {
  const name = typeof effect === 'string' ? effect : (effect?.key || effect?.name || '');
  const key = stateKey(name);
  const capability = CAPABILITIES[key] || {
    mode: EFFECT_MODES.MANUAL, trigger: 'manual', effect: 'unknown'
  };
  return { key, known: Boolean(CAPABILITIES[key]), ...clone(capability) };
}
