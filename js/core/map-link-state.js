/**
 * Liaison RPG Map Display (contrat v1, docs/CONTRAT_LIAISON_MAP_DISPLAY.md §4-§5). Module pur : construit l'état
 * `token.state` d'un participant et le diff entre deux instantanés. Montures (§8) : un cavalier monté porte `rider`.
 */
import { projectFollowedCharacter } from './aftermath-subjects.js';
import { creatureSizeOf } from './creature-size.js';
import { carriesSense } from './creature-senses.js';
import { hasV5Talent } from './v5-talent-registry.js';
import { participantCamp } from './encounters.js';
import { carriesMovement, planMovement } from './creature-movement.js';
import { normalizeTokenColor } from './models.js';
import { LIAISON_CARTE } from '../data/donnees-communes.js';

export const MAP_LINK_VERSION = LIAISON_CARTE.version;

const fold = value => String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const v5Of = participant => participant?.extensions?.v5 || {};

/** Cases du pion par taille (§4) : Petite et Moyenne 1, puis +1 par cran. */
const SIZE_CELLS = { small: 1, average: 1, large: 2, enormous: 3, monstrous: 4 };

/** États de l'outil MJ (clé repliée) → marqueur Map Display (§5). Le reste ne part pas vers la carte. */
const MARKER_BY_STATE = {
  'a terre': 'prone', sonne: 'stunned', inconscient: 'unconscious', aveugle: 'blinded', assourdi: 'deafened',
  hemorragique: 'bleeding', surpris: 'surprised', enchevetre: 'entangled', empetre: 'entangled', enflamme: 'ablaze',
  brise: 'broken', empoisonne: 'poisoned', extenue: 'fatigued', souille: 'tainted', peur: 'fear', terreur: 'terror',
  frenesie: 'frenzy'
};
const stateKey = state => fold(state?.name || state?.key).replace(/[-_]+/g, ' ');

/**
 * `ref` stable : `pj:<id persistant>` pour un PJ avec personnage persistant (liaison durable) ; sinon, si
 * `extensions.mapRef` est une chaîne non vide commençant par `p:`, ce `ref` repris (participant recréé par un
 * « Recommencer » qui garde le pion de celui qu'il remplace, contrat §7, décision du MJ du 24/11/2026) ; à défaut `p:<participantId>`.
 */
export const mapRefOf = participant => {
  if (participant?.kind === 'PJ' && participant?.persistentCharacterId) return `pj:${participant.persistentCharacterId}`;
  const carried = participant?.extensions?.mapRef;
  return typeof carried === 'string' && carried.length > 0 && carried.startsWith('p:') ? carried : `p:${participant?.id}`;
};

/**
 * « Recommencer » une rencontre recrée les participants avec des `id` neufs ; pour que la carte garde chaque pion
 * à sa case, le participant recréé reprend le `ref` de celui qu'il remplace (contrat §7, décision du MJ du 24/11/2026).
 * Appariement : même ligne de rencontre (`source.encounterEntryId` non vide) et même rang dans cette ligne (ordre des
 * tableaux). Un participant apparié reçoit `extensions.mapRef = mapRefOf(précédent)` — un `ref` déjà repris est ainsi
 * transmis de recommencement en recommencement. Les PJ avec personnage persistant et les participants sans
 * prédécesseur sont laissés tels quels. Retourne un nouveau tableau, sans jamais deux participants de même `ref`.
 */
export function carryMapRefs(previousParticipants = [], nextParticipants = []) {
  const previous = Array.isArray(previousParticipants) ? previousParticipants : [];
  const next = Array.isArray(nextParticipants) ? nextParticipants : [];
  const entryIdOf = participant => {
    const entryId = participant?.source?.encounterEntryId;
    return typeof entryId === 'string' && entryId ? entryId : null;
  };
  const previousByEntry = new Map();
  for (const participant of previous) {
    const entryId = entryIdOf(participant);
    if (!entryId) continue;
    const group = previousByEntry.get(entryId) || [];
    group.push(participant);
    previousByEntry.set(entryId, group);
  }
  // Rang de chaque participant recréé parmi ceux de sa ligne de rencontre.
  const rankByParticipant = new Map(), counters = new Map();
  for (const participant of next) {
    const entryId = entryIdOf(participant);
    if (!entryId) continue;
    const rank = counters.get(entryId) || 0;
    counters.set(entryId, rank + 1);
    rankByParticipant.set(participant, rank);
  }
  const used = new Set(next.map(participant => mapRefOf(participant)));
  const carriedByIndex = new Map();
  next.forEach((participant, index) => {
    if (participant?.kind === 'PJ' && participant?.persistentCharacterId) return;
    const entryId = entryIdOf(participant);
    if (!entryId) return;
    const previousOfEntry = previousByEntry.get(entryId);
    const previousParticipant = previousOfEntry?.[rankByParticipant.get(participant)];
    if (!previousParticipant) return;
    const ref = mapRefOf(previousParticipant);
    if (typeof ref !== 'string' || !ref.startsWith('p:') || used.has(ref)) return;
    used.add(ref);
    carriedByIndex.set(index, ref);
  });
  return next.map((participant, index) => {
    const ref = carriedByIndex.get(index);
    return ref ? { ...participant, extensions: { ...(participant.extensions || {}), mapRef: ref } } : participant;
  });
}

/** Mouvement M du participant (champ `movement`, sinon caractéristique M). */
const movementOf = participant => {
  const raw = participant?.movement ?? participant?.caracs?.M;
  return raw !== null && raw !== undefined && raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : null;
};

/** Mouvement après séquelles (moteur `v5-sequela-effects`, projeté dans `extensions.v5.sequelaEffects`), sinon M. */
const baseMovementOf = participant => {
  const effective = v5Of(participant).sequelaEffects?.movement?.effective;
  return Number.isFinite(effective) ? effective : movementOf(participant);
};
const hasState = (participant, marker) => (participant?.states || [])
  .some(state => MARKER_BY_STATE[stateKey(state)] === marker && Number(state?.level ?? 1) > 0);
/** Livre de base V5 p.186-187 : Enchevêtré « may not Move », Surpris « no Action or Move », Inconscient « do nothing ». */
const NO_MOVE = ['entangled', 'surprised', 'unconscious'];

/**
 * Marche et Course effectives en cases de 2 m (§4) : Marche M cases, Course 2M (table de Mouvement, V5 p.163).
 * Ordre : séquelles (M effectif), Sonné (M ÷ 2 arrondi au supérieur, p.186), Traits via `planMovement`
 * (Foulée : Course ×1,5, p.361 ; Vol : Move jusqu'à l'indice en mètres, p.358), puis À terre (ramper à la moitié
 * de la Marche, Move seulement, p.186) et les états sans Move. Bond, Grimpant et les Traits aquatiques ne changent
 * pas la Marche ni la Course au sol.
 */
export function rangeCellsOf(participant) {
  const base = baseMovementOf(participant);
  if (base === null) return { speedCells: null, runCells: null };
  if (NO_MOVE.some(marker => hasState(participant, marker))) return { speedCells: 0, runCells: 0 };
  // À terre : le Move ne sert qu'à se relever ou ramper (M mètres, soit M/2 cases) ; pas de Course. États différents :
  // la pénalité la plus forte (p.185), et ramper reste sous la Marche de Sonné.
  if (hasState(participant, 'prone')) { const crawl = Math.floor(base / 2); return { speedCells: crawl, runCells: crawl }; }
  const m = hasState(participant, 'stunned') ? Math.ceil(base / 2) : base;
  let speedCells = m;
  let runCells = 2 * m;
  if (carriesMovement(participant, 'sprinter')) runCells = planMovement(participant, 'sprinter', { baseRun: runCells }).movement.run;
  const fly = carriesMovement(participant, 'fly') ? planMovement(participant, 'fly').movement : null;
  if (fly) { const cells = Math.floor(fly.rating / 2); speedCells = Math.max(speedCells, cells); runCells = Math.max(runCells, cells); }
  return { speedCells, runCells };
}

/**
 * Portée de Bond en cases (D16) : le double de la Course effective, pour Charge, Saut et Sprint seulement (V5 p.357). `null` sans le Trait
 * ou sans Mouvement connu. Champ optionnel `bondCells` du `token.state` ; `speedCells` et `runCells` ne changent pas.
 */
export function bondCellsOf(participant) {
  if (!carriesMovement(participant, 'bounce')) return null;
  const { runCells } = rangeCellsOf(participant);
  return Number.isFinite(runCells) ? 2 * runCells : null;
}

/** PV max d'un PJ persistant : maximum de Blessures de la fiche importée, sinon `maxHp` du profil (import JSON : null). */
export const persistentMaxHpOf = profile => profile?.ficheSnapshot?.woundsMax ?? profile?.maxHp ?? null;

/**
 * PV max envoyés à la carte (audit A3) : celui du participant d'abord, car il suit la fiche (`planHealthSync`) et les
 * effets du jeu ; à défaut, celui du profil persistant. `null` laisse `tokenStateOf` lire `participant.maxHp`.
 */
export const mapMaxHpOf = (participant, profile) => (Number(participant?.maxHp) > 0 ? null : persistentMaxHpOf(profile));

/** Vision dans le noir en cases (§4) : 1 par défaut, 10 Vision nocturne (Trait p. 360 ou talent p. 123), 20 Vision dans le noir (Trait). */
export const visionDimOf = participant => (carriesSense(participant, 'darkVision') ? 20 : carriesSense(participant, 'nightVision') || hasV5Talent(participant, 'talent-night-vision') ? 10 : 1);

/** Santé affichée d'un PNJ (§4). */
export function healthOf(current, max) {
  if (!(max > 0) || current >= max) return 'unharmed';
  return current <= 0 || current <= max / 4 ? 'critical' : 'wounded';
}

/** Marqueurs et niveaux (≥ 2 seulement) ; un même marqueur garde le niveau le plus haut. */
export function markersOf(participant) {
  const levels = {};
  for (const state of participant?.states || []) {
    const marker = MARKER_BY_STATE[stateKey(state)];
    const level = Number(state?.level ?? 1);
    if (!marker || !(level > 0)) continue;
    levels[marker] = Math.max(levels[marker] || 0, level);
  }
  const markers = Object.keys(levels);
  const markerLevels = Object.fromEntries(markers.filter(marker => levels[marker] >= 2).map(marker => [marker, levels[marker]]));
  return { markers, markerLevels };
}

/** La monture d'un PJ est `pc` sur la carte (PV visibles), sans être source de vision. */
const isPjMount = (participant, participants) => {
  const riderId = v5Of(participant).mountOf;
  return Boolean(riderId) && participants.some(row => row.id === riderId && row.kind === 'PJ');
};

/**
 * Payload `token.state` d'un participant (§4). `maxHp` doit être résolu par l'appelant pour un PJ persistant
 * (option `maxHp`) ; à défaut, le maximum retombe sur les PV courants. `color` (`#rrggbb`, `tokenColor` du profil, ou
 * du cavalier pour une monture, voir `tokenStatesOf`) n'est renseigné que pour un PJ ou la monture d'un PJ : la teinte de
 * son cerclage sur la carte. Il part toujours, `null` sinon, pour que la carte efface la teinte d'une monture démontée.
 * `formImageUrl` (image de Forme bestiale, PJ compris) part toujours aussi : chemin, ou `null` pour retrouver l'image d'avant.
 */
export function tokenStateOf(participant, participants = [], { maxHp = null, imageUrl = null, color = null, formImageUrl = null } = {}) {
  const pj = participant.kind === 'PJ';
  const current = Number(participant.hp) || 0;
  const max = Number(maxHp ?? participant.maxHp) > 0 ? Number(maxHp ?? participant.maxHp) : Math.max(current, 1);
  return {
    ref: mapRefOf(participant),
    label: participant.name || '',
    camp: participantCamp(participant),
    kind: pj || isPjMount(participant, participants) ? 'pc' : 'npc',
    visionSource: pj,
    imageUrl: imageUrl ?? null,
    formImageUrl: formImageUrl ?? null,
    color: pj || isPjMount(participant, participants) ? normalizeTokenColor(color) ?? null : null,
    sizeCells: SIZE_CELLS[creatureSizeOf(participant).key] ?? 1,
    ...rangeCellsOf(participant),
    ...(bondCellsOf(participant) === null ? {} : { bondCells: bondCellsOf(participant) }),
    visionDim: visionDimOf(participant),
    hp: { current: Math.max(0, Math.min(current, max)), max },
    health: healthOf(current, max),
    ...markersOf(participant),
    mounted: false,
    rider: null,
    dead: v5Of(participant).dead === true,
    // `unstable` (Trait Instable) se dit `banished` sur la carte (contrat §9.2).
    deathCause: v5Of(participant).dead !== true ? null : v5Of(participant).deathCause === 'unstable' ? 'banished' : v5Of(participant).deathCause ?? null
  };
}

/** RiderOverlay (§8.1) : l'état de la monture porté par le pion du cavalier. */
export const riderOverlayOf = mountState => ({
  ref: mountState.ref, label: mountState.label, imageUrl: mountState.imageUrl, hp: mountState.hp, health: mountState.health,
  markers: mountState.markers, markerLevels: mountState.markerLevels
});

/**
 * Pion monté (§8.1) : le cavalier garde son `ref`, prend la taille et les portées de sa monture et porte `rider`.
 * La carte fusionne les pions ; l'état de la monture part toujours, pour son pion conservé hors plateau.
 */
export function mountedTokenState(riderState, mountState) {
  const { bondCells: _own, ...rider } = riderState;
  return { ...rider, sizeCells: mountState.sizeCells, speedCells: mountState.speedCells, runCells: mountState.runCells,
    ...(mountState.bondCells === undefined ? {} : { bondCells: mountState.bondCells }),
    mounted: true, rider: riderOverlayOf(mountState) };
}

/** Instantané `{ ref: state }` des participants d'une scène. */
export function tokenStatesOf(participants = [], options = {}) {
  const byId = new Map(participants.map(participant => [participant.id, participant]));
  // Couleur (§4) : celle du profil, sinon, pour la monture d'un PJ, celle de son cavalier (décision du MJ du 06/11).
  const colorOf = participant => normalizeTokenColor(options.colorOf?.(participant))
    ?? (v5Of(participant).mountOf ? normalizeTokenColor(options.colorOf?.(byId.get(v5Of(participant).mountOf) ?? {})) : undefined) ?? null;
  const stateOf = participant => tokenStateOf(participant, participants, { maxHp: options.maxHpOf?.(participant) ?? null, imageUrl: options.imageUrlOf?.(participant) ?? null,
    formImageUrl: options.formImageUrlOf?.(participant) ?? null, color: colorOf(participant) });
  return Object.fromEntries(participants.map(participant => {
    const state = stateOf(participant);
    const mount = v5Of(participant).mounted === true ? byId.get(v5Of(participant).mountId) : null;
    return [state.ref, mount && mount !== participant ? mountedTokenState(state, stateOf(mount)) : state];
  }));
}

/**
 * Projection Warhammer participant → pion pour le protocole commun (`map-link-protocol.js`, multi-jeux L1) : états
 * `token.state` (taille, sens, Mouvement en cases de 2 m, montures, `extensions.v5`) et `ref` stable. Les options sont
 * celles de `tokenStatesOf`. Engagements et forme sont ajoutés par l'adaptateur `map-link.js`.
 */
export function warhammerMapProjection({ maxHpOf = () => null, imageUrlOf = () => null, formImageUrlOf = () => null, colorOf = () => null } = {}) {
  return {
    tokenStates: participants => tokenStatesOf(participants, { maxHpOf, imageUrlOf, formImageUrlOf, colorOf }),
    refOf: mapRefOf
  };
}

/** `ref` dont l'état a changé, apparu ou disparu entre deux instantanés. */
export function diffTokenStates(prev = {}, next = {}) {
  const refs = new Set([...Object.keys(prev), ...Object.keys(next)]);
  return [...refs].filter(ref => JSON.stringify(prev[ref] ?? null) !== JSON.stringify(next[ref] ?? null));
}

/**
 * PJ hors scène (contrat §3) : la liaison d'un PJ est durable, son pion reste piloté en exploration. Chaque personnage
 * persistant absent de la scène devient un pseudo-participant PJ, fait de son profil (caractéristiques, Mouvement,
 * Traits) et de son état persistant (PV, états, extensions). `profileOf(id)` rend le profil ou `null`.
 */
export function offScenePjParticipants(characters = [], sceneParticipants = [], profileOf = () => null) {
  const inScene = new Set(sceneParticipants.filter(row => row?.kind === 'PJ' && row.persistentCharacterId).map(row => row.persistentCharacterId));
  // Même projection que les personnages suivis de Campagne ; un PNJ gardé à la fin d'un combat (`kind` posé) n'est pas un PJ.
  return characters.filter(character => character?.id && !inScene.has(character.id) && (!character.kind || character.kind === 'PJ')).map(character => ({
    ...projectFollowedCharacter(character, (character.profileId && profileOf(character.profileId)) || null),
    id: character.id,
    kind: 'PJ',
    camp: 'pj'
  }));
}

/** Liste des PJ pour la liaison durable (`mj.roster`, §3) : `[{ ref, label }]`, triée par nom. */
export const pjRosterOf = (states = {}) => Object.values(states).filter(state => state.ref.startsWith('pj:'))
  .map(state => ({ ref: state.ref, label: state.label })).sort((a, b) => a.label.localeCompare(b.label, 'fr'));
