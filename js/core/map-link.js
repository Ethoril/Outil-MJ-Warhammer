/**
 * Canal de liaison vers RPG Map Display (contrat v1 §2, §7), adaptateur Warhammer. Le protocole (canal, battement,
 * instantané, cycle de vie des pions, montures, distances, Course) est commun à tous les jeux : `map-link-protocol.js`
 * (multi-jeux, lot L1). Ce module construit la projection Warhammer (pions de `map-link-state.js`, engagements de
 * `map-link-feedback.js`, Forme bestiale) et garde ses exports et la signature de `createMapLink`.
 */
import { warhammerMapProjection } from './map-link-state.js';
import { engagementPairsOf } from './map-link-feedback.js';
import { createMapLinkProtocol } from './map-link-protocol.js';
import { isDodgeDefenseInput, naturalPlanOf } from './resolution.js';
import { breathElementOf } from './creature-combat.js';
import { weaponSkillGroupInfo } from './equipment.js';
import { commandEffectsOf } from './map-link-effects.js';
import { effetDe } from './rattachement-effets.js';
import { creatureSizeOf } from './creature-size.js';
import { ARMES_WARHAMMER, effetDuTir } from '../data/effets-warhammer.js';

export { MAP_LINK_CHANNEL, MAP_LINK_PING_MS, MAP_LINK_TIMEOUT_MS, MAP_LINK_ECHO_MS, MOUNT_REQUEST_TIMEOUT_MS, MOUNT_NOT_ADJACENT_MESSAGE,
  splitsOf, effectsOf } from './map-link-protocol.js';

/** Forme portée par un participant (`kind:nom`), `''` hors forme : un changement entre deux lectures est une prise ou un retour. */
export function formSignatureOf(participant) {
  const form = participant?.extensions?.v5?.beastForm;
  return form && typeof form === 'object' ? `${form.kind || 'beast'}:${form.name ?? form.beastProfile?.name ?? ''}` : '';
}

/**
 * Issue d'une attaque Warhammer pour `fx.attack` (contrat §9.3), lue sur le résultat d'une résolution appliquée par le Store
 * (`{ status: 'applied', resolution, state }`). Livre de base V4, test opposé :
 * - critique sur la cible (touché sur un double réussi, ou double réussi malgré l'opposition perdue, qui la blesse) → `critical` ;
 * - touché → `hit` ;
 * - non touché, défenseur vainqueur de l'opposition à l'Esquive → `dodged`, au Corps à corps (parade, arme ou bouclier) → `parried` ;
 * - tout autre non touché (raté simple, maladresse, tir sans défense, enrayement, attaque annulée par le Destin) → `miss`.
 * `null` si ce n'est pas une attaque appliquée : aucun `fx.attack`.
 */
export function attackOutcomeOf(applied) {
  const resolution = applied?.status === 'applied' ? applied.resolution : null;
  if (!resolution || resolution.attack !== true) return null;
  if (resolution.critical) return 'critical';
  if (resolution.hit === true) return 'hit';
  if (resolution.opposition?.winner === 'defender') {
    if (isDodgeDefenseInput(resolution.input?.defense)) return 'dodged';
    if (resolution.defenderTest?.kind === 'melee') return 'parried';
  }
  return 'miss';
}

const plain = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Attaque naturelle déclarée (`creature-combat.js`) → effet montré ; le Piétinement attend son dessin. */
const NATURAL_FAMILIES = { breath: 'breath', gaze: 'gaze', web: 'web', vomit: 'vomit', howl: 'howl', tentacles: 'tentacles', bite: 'bite', horns: 'horns', tail: 'tail',
  tongue: 'whip', chill: 'chill' };
// K2 : noms d'attaque imprimés (bestiaires V4 et V5, anglais et français) qui montrent une famille naturelle. Lecture pour
// l'affichage seulement : `inferNaturalAttackKey` décide des dégâts et écarte, à raison, les livres V5 et le Vomissement.
const NATURAL_NAMES = new Map(Object.entries({
  breath: ['breath', 'souffle'], gaze: ['petrifying gaze', 'regard petrifiant'], web: ['web', 'toile'],
  vomit: ['vomit', 'vomissement', 'vomi'], howl: ['ghostly howl', 'hurlement fantomatique'], tentacles: ['tentacles', 'tentacle', 'tentacules', 'tentacule'],
  chill: ['chill grasp', 'etreinte glaciale'], engulf: ['engulf', 'engloutissement']
}).flatMap(([key, names]) => names.map(name => [name, key])));
/** Armes de créature nommées par leur partie du corps (« Sickle Claws », « Fanged Maw », « Queue épineuse ») ; la première citée l'emporte. */
const BODY_PARTS = [['claws', /\b(claws?|griffes?|talons)\b/], ['bite', /\b(bite|morsures?|teeth|dents|fangs|crocs|jaws|mandibles|maw)\b/],
  ['horns', /\b(horns|cornes|antlers|tusks|defenses)\b/], ['tail', /\b(tail|queue)\b/], ['whip', /\b(tongue|langue)\b/]];
/** « Vomit », « Tentacles 2 », « Tentacules », « Souffle (Feu) » → famille ; une arme liée à l'équipement n'en est jamais une. */
function naturalKeyByName(action) {
  if (action?.extensions?.fiche?.equipmentId || action?.extensions?.equipment) return null;
  const name = plain(action?.name).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*[+-]?\d+$/, '').trim();
  const parts = BODY_PARTS.map(([key, pattern]) => [key, name.search(pattern)]).filter(([, at]) => at >= 0).sort((a, b) => a[1] - b[1]);
  return NATURAL_NAMES.get(name) ?? parts[0]?.[0] ?? null;
}
/** Attaque naturelle montrée à part (Souffle, Toile…), déclarée par le MJ ou déduite du nom de l'action ; `null` sinon. */
function naturalKeyOf(resolution) {
  const { action, actor, v5 } = resolution?.input || {};
  if (!actor) return null;
  const declared = naturalPlanOf(actor, v5)?.key;
  return declared ? NATURAL_FAMILIES[declared] ?? null : naturalKeyByName(action);
}
/** Armes qui prennent ou frappent sans forcément blesser : 0 Blessure n'y veut pas dire que l'armure a tout arrêté. */
const HARMLESS_FAMILIES = ['net', 'whip', 'web', 'gaze', 'howl', 'breath', 'engulf'];
/**
 * Trait Engloutissement (Imperial Zoo, L11 p. 45) : une touche au corps à corps, sans arme, engloutit une cible pas plus grande que la créature. La Taille
 * de la créature doit être dite ; une cible sans Taille est Moyenne, comme partout dans l'outil.
 */
function engulfs(resolution) {
  const { action, actor, target, v5 } = resolution?.input || {};
  if (v5?.kind !== 'melee' || !(resolution.hit === true || resolution.critical) || action?.extensions?.fiche?.equipmentId || action?.extensions?.equipment) return false;
  if (!(actor?.traits || []).some(trait => /^(engulf|engloutissement)\b/.test(plain(typeof trait === 'string' ? trait : trait?.name)))) return false;
  const sizes = [actor, target].map(person => creatureSizeOf(person));
  return sizes.every(size => Number.isInteger(size?.rank)) && sizes[0].assumed !== true && sizes[1].rank <= sizes[0].rank;
}

/**
 * Famille d'arme montrée aux joueurs (`weapon`, contrat §9.3), lue sur le groupe de l'arme liée à l'attaque (`ARMES_WARHAMMER`) ; `null` quand
 * les données ne la donnent pas (attaque sans arme liée, arme de mêlée ordinaire) : la carte garde alors
 * son rendu de base. Une arme à deux usages (hallebarde-fusil) suit l'attaque choisie, tir ou mêlée.
 */
export function weaponFamilyOf(resolution) {
  const { action, actor, v5 } = resolution?.input || {};
  if (resolution?.grapple?.ready) return 'brawl';
  if (engulfs(resolution)) return 'engulf';
  const natural = naturalKeyOf(resolution);
  if (natural) return natural;
  const linkedId = action?.extensions?.fiche?.equipmentId;
  const item = (actor?.equipment || []).find(row => row.id === linkedId) || action?.extensions?.equipment || null;
  const specialty = item ? weaponSkillGroupInfo(item.category, item)?.specialty : null;
  if (v5?.kind === 'ranged') {
    const words = [...(action?.qualities || []), ...(item?.keywords || [])].map(row => typeof row === 'string' ? row : row?.id);
    return effetDuTir(specialty, words, item?.name);
  }
  if (v5?.kind !== 'melee') return null;
  if (item) return /^fouet\b/.test(plain(item.name)) ? 'whip' : effetDe(ARMES_WARHAMMER.melee, specialty) || (/^filet\b/.test(plain(item.name)) ? 'net' : null);
  const skill = (actor?.skills || []).find(row => row.id === action?.extensions?.fiche?.skillId);
  return /bagarre/.test(plain(skill?.name || skill?.nom || action?.skill)) ? 'brawl' : null;
}

/**
 * Charge de `fx.attack` pour une résolution appliquée : participants, issue, et `damage` = Blessures réellement perdues par la
 * cible principale (PV avant l'aperçu moins PV après l'application), seulement pour un coup qui porte et deux PV connus.
 * `null` sans attaque, sans attaquant ou sans cible. Précisions facultatives, omises quand rien ne les donne : famille d'arme
 * (`weapon`), charge ou Tourbillon (`move`), maladresse ou arme qui éclate (`mishap`), autres pions touchés (`others`).
 */
export function attackEffectOf(applied) {
  const outcome = attackOutcomeOf(applied);
  if (!outcome) return null;
  const { resolution, state } = applied;
  const attackerId = resolution.input?.actor?.id || resolution.input?.actorId || null;
  const targetId = resolution.targetId || resolution.input?.target?.id || null;
  if (!attackerId || !targetId) return null;
  const effect = { attackerId, targetId, outcome };
  if (outcome === 'hit' || outcome === 'critical') {
    const before = resolution.input?.target?.hp;
    const after = (state?.participants || []).find(row => row?.id === targetId)?.hp;
    if (Number.isFinite(before) && Number.isFinite(after)) effect.damage = Math.max(0, before - after);
  }
  const input = resolution.input || {};
  const weapon = weaponFamilyOf(resolution);
  if (weapon) effect.weapon = weapon;
  if (weapon === 'breath') { const element = breathElementOf(resolution.input.actor); if (element) effect.element = element; }
  if (effect.damage === 0 && HARMLESS_FAMILIES.includes(weapon)) delete effect.damage;
  if (input.combatPrelude?.whirlwind?.active) effect.move = 'sweep';
  else if (input.v5?.kind === 'melee' && (input.v5.charging === true || input.v5.context?.charged === true)) effect.move = 'charge';
  if ((resolution.combatFailure?.effects || []).some(row => row.type === 'weapon-explosion' && row.targetId === attackerId)) effect.mishap = 'explosion';
  else if (resolution.fumble) effect.mishap = 'fumble';
  const others = (resolution.secondaryTargets || []).map(row => {
    const lost = Number(row.before?.hp) - Number((state?.participants || []).find(person => person?.id === row.participantId)?.hp);
    return { id: row.participantId, ...(Number.isFinite(lost) ? { damage: Math.max(0, lost) } : {}) };
  });
  if (others.length) effect.others = others;
  return effect;
}

/**
 * `getParticipants()` rend la liste des participants de la scène (vide hors combat) ; `getActiveId()` l'identifiant du
 * participant actif ou `null` (`mj.turn`, §10) ; `getTurnOrder()` rend `{ ids: string[], round: number|null }`, l'ordre du
 * tour affiché au MJ pour le round courant, ou `null` (`order`/`round` de `mj.turn`, §10) ; `getAuras()` rend les auras en cours (`mj.aura`, §10.2 : `payloadsDesAuras`) ; `maxHpOf(participant)` résout
 * le maximum d'un PJ persistant ; `colorOf(participant)` rend la couleur du pion d'un PJ (`tokenColor` du profil, §4) ;
 * `formImageUrlOf(participant)` rend l'image de Forme bestiale (`formImageUrl`, §4) ou `null` ; `onStatus(status)` reçoit 'connected' | 'disconnected' | 'version-mismatch' ; `onRan(ref)` reçoit `map.ran` (palier Course
 * franchi sur la carte, L6) ; `onTurnReset(ref)` reçoit `map.turnReset` (mouvement du tour annulé sur la carte, version 2) ; `setTimer`/`clearTimer` servent aux délais de `mount.request` et `mj.distanceQuery`.
 * Retours de la carte (§10, L5) : `on('placement', fn)` reçoit `{ connected, placed, pending }` à chaque changement,
 * `on('adjacency', fn)` les paires de `map.adjacency` ; `queryDistance(de, vers)` interroge la carte.
 */
export function createMapLink({ channel, getParticipants, getActiveId = null, getTurnOrder = null, getAuras = null, maxHpOf = () => null, imageUrlOf = () => null, formImageUrlOf = () => null, colorOf = () => null, now = () => Date.now(), onStatus = () => {},
  onRan = () => {}, onTurnReset = () => {}, setTimer = (fn, ms) => setTimeout(fn, ms), clearTimer = id => clearTimeout(id) }) {
  const projection = { ...warhammerMapProjection({ maxHpOf, imageUrlOf, formImageUrlOf, colorOf }), engagementPairs: engagementPairsOf, formSignature: formSignatureOf };
  const link = createMapLinkProtocol({ channel, projection, getParticipants, getActiveId, getTurnOrder, getAuras, now, onStatus, onRan, onTurnReset, setTimer, clearTimer });
  /**
   * À brancher sur `Bus.on('resolution:applied')` : le Store l'émet une fois par résolution réellement appliquée, juste avant
   * `combat`, donc `fx.attack` part avant le `token.state` et le `fx.wound` du même coup (le trait, puis la blessure).
   */
  const onResolutionApplied = applied => { const effect = attackEffectOf(applied); if (effect) link.attack(effect); };
  /**
   * À brancher sur `Bus.on('command:applied')` (§9.4 à §9.7, §9.9) : sorts, prières, actions et scission partent aussitôt, avant le `token.state` de
   * leurs effets. Le reste (points, sang corrosif…) attend `refresh` : la carte joue les effets d'un pion l'un après l'autre, et la
   * blessure du coup ne doit pas attendre qu'un point ait fini de s'afficher.
   */
  let late = [];
  /** Point d'impact de chaque sort de zone joué, par commande : annuler le sort retire son cercle de la carte (§9.8). */
  const impacts = new Map();
  const onCommandApplied = applied => {
    if (applied?.id && applied.facts?.impactId) impacts.set(applied.id, applied.facts.impactId);
    for (const effect of commandEffectsOf(applied)) if (effect.late) late.push(effect); else link.power(effect);
  };
  const refresh = () => {
    link.refresh();
    const effects = late;
    late = [];
    effects.forEach(effect => link.power(effect));
  };
  /** À brancher sur `Bus.on('command:undone')` : le Store l'émet après chaque annulation, avant `reserve` et `combat`. */
  const onCommandUndone = ({ id = null } = {}) => link.undone({ impactId: impacts.get(id) ?? null });
  return { ...link, refresh, onResolutionApplied, onCommandApplied, onCommandUndone };
}
