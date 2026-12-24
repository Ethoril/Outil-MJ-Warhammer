// Cibles multiples (Explosion, Dispersion) : le contexte du moteur garde la liste des identifiants cochés par le MJ.
// Tant que le MJ n'a rien coché, la cible de l'attaque compte comme cochée : le moteur l'exige de toute façon
// (« inclure la cible initiale »). Une liste écrite par le MJ, même vide, l'emporte.
const qualityId = row => typeof row === 'string' ? row : row?.id;

export const MULTI_TARGET_KEYS = Object.freeze({ explosion: 'explosionTargetIds', dispersion: 'spreadTargetIds' });

/** Identifiants cochés pour `key` : la saisie du MJ, sinon la seule cible de l'attaque. */
export function chosenMultiTargets(context, key, targetId) {
  const chosen = context?.[key];
  if (Array.isArray(chosen)) return chosen;
  return targetId && targetId !== 'none' ? [targetId] : [];
}

/** Contexte envoyé au moteur : la cible de l'attaque précochée pour chaque qualité à cibles multiples de l'arme. */
export function withMultiTargetDefaults(context, qualities, targetId) {
  const next = { ...(context || {}) };
  for (const [quality, key] of Object.entries(MULTI_TARGET_KEYS)) {
    if (!(Array.isArray(qualities) ? qualities : []).some(row => qualityId(row) === quality)) continue;
    if (!Array.isArray(next[key]) && targetId && targetId !== 'none') next[key] = [targetId];
  }
  return next;
}

/**
 * Changement de cible : la nouvelle cible devient la case précochée, en tête ; l'ancienne est décochée ;
 * les autres choix du MJ restent. Une liste jamais écrite reste absente (la nouvelle cible compte alors comme cochée).
 */
export function retargetMultiTargets(context, previousId, nextId) {
  const next = { ...(context || {}) };
  for (const key of Object.values(MULTI_TARGET_KEYS)) {
    if (!Array.isArray(next[key])) continue;
    const others = next[key].filter(id => id !== previousId && id !== nextId);
    next[key] = nextId && nextId !== 'none' ? [nextId, ...others] : others;
  }
  return next;
}
