/** Pure binary Momentum rules. Exceptions identify a loss reason, never a blanket immunity. */
const bool = (value, field) => {
  if (typeof value !== 'boolean') throw new TypeError(`${field} doit être booléen`);
  return value;
};
const count = value => {
  if (!Number.isInteger(value) || value < 0) throw new TypeError('Quantité d’événement invalide');
  return value;
};
// Peur (V5 v3 p.183) : l'Élan est perdu à l'instant où la Peur s'installe et ne se regagne pas tant qu'elle dure.
const LOSS_REASONS = new Set(['oppositionLost', 'meleeTestFailed', 'woundsLost', 'conditionAcquired', 'combatPause', 'combatEnd']);
// gainBlocked : le participant ne peut pas gagner d'Élan (Faux de Shyish, V5 v3 p.247) mais garde celui qu'il a.
export function previewMomentumEvents({ hasMomentum, events = [], exceptions = [], frightened = false, gainBlocked = false } = {}) {
  let momentum = bool(hasMomentum, 'Élan');
  bool(frightened, 'Peur');
  bool(gainBlocked, 'Gain bloqué');
  if (!Array.isArray(events) || !Array.isArray(exceptions)) throw new TypeError('Événements d’Élan invalides');
  const guards = exceptions.map(item => {
    if (!item || !LOSS_REASONS.has(item.reason) || typeof item.talentId !== 'string' || !item.talentId.trim()) throw new TypeError('Exception d’Élan invalide');
    bool(item.applies, 'Exception applicable');
    return { ...item };
  });
  const trace = [];
  const seen = new Set();
  for (const event of events) {
    if (!event || typeof event.id !== 'string' || !event.id.trim()) throw new TypeError('Événement sans identité');
    if (seen.has(event.id)) throw new TypeError('Événement d’Élan dupliqué');
    seen.add(event.id);
    let effect;
    if (event.type === 'opposedMeleeWon' || event.type === 'chargeEnemy' || event.type === 'profileMomentumGain') effect = 'gain';
    else if (event.type === 'spend') effect = 'spend';
    else if (event.type === 'opposedMeleeLost') effect = 'oppositionLost';
    else if (event.type === 'meleeTestFailed') effect = 'meleeTestFailed';
    else if (event.type === 'woundsLost') effect = count(event.amount) > 0 ? 'woundsLost' : 'none';
    else if (event.type === 'conditionAcquired') effect = count(event.instances) > 0 ? 'conditionAcquired' : 'none';
    else if (event.type === 'combatPause' || event.type === 'combatEnd') effect = event.type;
    else throw new TypeError('Événement d’Élan non couvert');
    const before = momentum;
    const preventedBy = guards.filter(guard => guard.applies && guard.reason === effect).map(guard => guard.talentId);
    if (effect === 'gain') momentum = frightened ? false : gainBlocked ? momentum : true;
    else if (effect === 'spend') momentum = false;
    else if (effect !== 'none' && !preventedBy.length) momentum = false;
    trace.push({ eventId: event.id, effect, before, after: momentum, preventedBy });
  }
  return { before: hasMomentum, after: momentum, details: trace };
}
