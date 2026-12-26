/**
 * Imperium Maledictum sur la carte (multi-jeux, lot I5) : projection participant → pion de RPG Map Display, branchée sur le
 * protocole commun `js/core/map-link-protocol.js` (LIAISON_CARTE.version === 3). Aucun module de Warhammer ni de Cthulhu :
 * seuls `imperium/`, le protocole, le chemin d'image de la bibliothèque et le camp (modules communs du chapeau, plan §2).
 *
 * Spécificités Imperium par rapport au contrat :
 * - Blessures : elles montent de 0 à `blessuresMax` (p. 88) ; la carte attend des PV qui descendent, d'où
 *   `hp = { current: max - blessures, max }`.
 * - Taille du pion (p. 201, 313) : `sizeCells` déduit de `taille` (minuscule/petite/moyenne → 1, grande → 2,
 *   enorme → 3, monstrueuse → 4).
 * - Mode Zones par défaut : la Vitesse (p. 202) n'est pas envoyée comme portée (`speedCells`, `runCells` et
 *   `visionDim` à null : la carte garde la portée saisie à la main).
 * - Marqueurs : projection stricte vers les `MARQUEURS_CARTE` du protocole, depuis les Conditions de l'annexe IV
 *   (p. 356-357), `desespere` (PNJ, p. 197) et `surpris` (p. 199). Un mort (`mort`, ou `vaincu` pour une Troupe/Élite hors combat, p. 216, 317)
 *   porte `dead: true` sans marqueur ; un participant qui a fui (`fui`) reste sur la carte, non marqué mort.
 *
 * Réf. (contrat §3) : `pj:<id du profil>` pour un PJ, liaison durable, même hors rencontre ; `p:<id>` pour un PNJ.
 *
 * Posture v3 du protocole (`js/core/map-link-protocol.js`) :
 * - `mj.turn` est servi via `getActiveId` (`acteurCourant(rencontre)?.id ?? null`) pour le halo du participant actif.
 * - `mj.turn` porte aussi `order` et `round` (révision du 06/12/2026) via `getTurnOrder` : l'ordre d'Initiative affiché
 *   au MJ (`rencontre.ordre`, la piste de l'interface), sans recalculer aucune règle, et le numéro du round.
 * - `mj.engagements` est servi via `engagementPairs(participants, rencontre)`, construit depuis `rencontre.engages`
 *   (p. 212) quand les deux participants sont présents ; comme le protocole n'appelle `engagementPairs` qu'avec les
 *   participants, la rencontre en cours est lue par `getEngages()` (closure de `creerLiaisonCarte` sur `getEtat()`).
 * - `map.turnReset` est toléré et relayé vers `onTurnReset` si fourni ; `map.impact` reçu est toléré sans erreur.
 * - Montures (contrat §8, lot I29) : un cavalier dont `montureId` désigne une monture en jeu porte `mounted: true`
 *   et un `rider` (RiderOverlay) qui décrit la monture ; image et `sizeCells` viennent de la monture. La liste des
 *   participants est passée à `etatPionDe` par `tokenStates`.
 */
import { createMapLinkProtocol, MOUNT_NOT_ADJACENT_MESSAGE } from '../js/core/map-link-protocol.js';
import { payloadsDesAuras } from '../js/core/auras-carte.js';
import { normalizeLibraryImage } from '../js/core/token-library-path.js';
import { participantCamp } from '../js/core/participant-camp.js';
import { valeursDerivees } from './profils.js';
import { acteurCourant } from './rencontre.js';
import { estDemon } from './regles.js';
import { effetDe } from '../js/core/rattachement-effets.js';
import { ACTIONS_IMPERIUM, POUVOIRS_IMPERIUM, PHENOMENES_IMPERIUM, PERILS_IMPERIUM, MORT_PAR_ARME, dessinDeLArme } from './effets-carte.js';

/** `ref` stable d'un participant : `pj:<id du profil>` pour un PJ, sinon `p:<id du participant>`. */
export const refCarteDe = participant => (participant?.kind === 'PJ' ? `pj:${participant.profilId ?? participant.id}` : `p:${participant?.id}`);

/** Taille de pion en cases (p. 201, 313) : défaut null, la carte garde la taille saisie à la main. */
const TAILLE_EN_CASES = Object.freeze({ minuscule: 1, petite: 1, moyenne: 1, grande: 2, enorme: 3, monstrueuse: 4 });

/** Niveau de marqueur : 1 = Mineur, 2 = Majeur (p. 356-357). */
const niveauDe = etat => (etat?.niveau === 'majeur' ? 2 : 1);

/**
 * Marqueurs (contrat §5) : projection stricte des Conditions vers les `MARQUEURS_CARTE`. Un Mourant (p. 215) porte
 * `dying` et jamais `unconscious` ; Désespéré (PNJ, p. 197) part comme `broken`.
 * `markerLevels` ne porte un niveau que dès 2 (contrat §4) : une condition Mineure part comme simple marqueur, sans
 * niveau ; la carte refuse tout l'état d'un pion dont un niveau vaut 1 (constaté par les tests de contrat, 02/12/2026).
 */
function marqueursDe(participant) {
  const markers = [];
  const markerLevels = {};
  for (const etat of Array.isArray(participant.etats) ? participant.etats : []) {
    switch (etat?.id) {
      case 'enflamme': markers.push('ablaze'); markerLevels.ablaze = niveauDe(etat); break; // p. 356
      case 'hemorragique': markers.push('bleeding'); markerLevels.bleeding = niveauDe(etat); break; // p. 356
      case 'aveugle': markers.push('blinded'); break; // p. 356
      case 'assourdi': markers.push('deafened'); break; // p. 356
      case 'extenue': markers.push('fatigued'); markerLevels.fatigued = niveauDe(etat); break; // p. 356
      case 'effraye': markers.push(etat?.niveau === 'majeur' ? 'terror' : 'fear'); break; // p. 357
      case 'empoisonne': markers.push('poisoned'); markerLevels.poisoned = niveauDe(etat); break; // p. 357
      case 'a-terre': markers.push('prone'); break; // p. 357
      case 'entrave': markers.push('entangled'); markerLevels.entangled = niveauDe(etat); break; // p. 357
      case 'sonne': markers.push('stunned'); markerLevels.stunned = niveauDe(etat); break; // p. 357
      case 'inconscient': markers.push('unconscious'); break; // p. 357
      case 'surpris': markers.push('surprised'); break; // p. 199
      case 'desespere': markers.push('broken'); break; // p. 197
      case 'neutralise': markers.push('incapacitated'); break; // p. 357
      case 'surcharge': markers.push('overloaded'); break; // p. 357
      default: break;
    }
  }
  const mourant = participant.etat === 'mourant';
  if (mourant) markers.push('dying'); // p. 215
  else if (participant.etat === 'inconscient') markers.push('unconscious'); // p. 357
  return { markers: [...new Set(markers)].filter(m => !(mourant && m === 'unconscious')), markerLevels: Object.fromEntries(Object.entries(markerLevels).filter(([, niveau]) => niveau >= 2)) };
}

/**
 * PV d'un participant : blessures montantes converties en PV descendants (p. 88) ;
 * `max = max(1, blessuresMax)`, `current = max(0, max - blessures)`.
 */
function pvDe(participant) {
  const max = Math.max(1, Number(participant.blessuresMax) || 1);
  const blessures = Number(participant.blessures) || 0;
  return { courant: Math.max(0, max - blessures), max };
}

/** Santé (p. 214-215) : aucune blessure -> indemne ; Mourant, 0 PV ou <= 1/4 des PV -> critique ; sinon blessé. */
function santeDe(participant, courant, max) {
  if ((Number(participant.blessures) || 0) === 0) return 'unharmed';
  return (courant <= 0 || courant <= max / 4 || participant.etat === 'mourant') ? 'critical' : 'wounded';
}

/** `rider` (RiderOverlay, contrat §8.1) décrivant la monture : sa ref, son nom, son image, ses PV et ses marqueurs. */
function riderOverlayDe(monture, imageUrlOf) {
  const { courant, max } = pvDe(monture);
  const mort = monture.etat === 'mort' || monture.etat === 'vaincu';
  const { markers, markerLevels } = mort ? { markers: [], markerLevels: {} } : marqueursDe(monture);
  return {
    ref: refCarteDe(monture),
    label: monture.nom || '',
    imageUrl: normalizeLibraryImage(imageUrlOf(monture)) ?? null,
    hp: { current: courant, max },
    health: santeDe(monture, courant, max),
    markers,
    markerLevels
  };
}

/**
 * `token.state` d'un participant (rencontre) ou d'un pseudo-participant (PJ hors rencontre).
 * `participants` (liste complète de la scène) sert aux montures (contrat §8) : si le participant
 * a `montureId` vers une monture en jeu (ni `mort` ni `vaincu`), son pion porte `mounted: true`
 * et son `rider` décrit la monture ; l'image et `sizeCells` viennent alors de la monture
 * (le pion de la monture sort du plateau tant que la paire est fusionnée, côté carte).
 * Sinon `mounted: false, rider: null` (comportement v1 préservé à l'identique).
 */
export function etatPionDe(participant, { imageUrlOf = p => p.image, participants = [], causeOf = () => null } = {}) {
  const pj = participant.kind === 'PJ';
  const monture = participant.montureId ? (participants ?? []).find(p => p.id === participant.montureId) ?? null : null;
  const montee = monture !== null && monture.etat !== 'mort' && monture.etat !== 'vaincu';
  const apparent = montee ? monture : participant;
  const { courant, max } = pvDe(participant);
  const health = santeDe(participant, courant, max);
  // p. 216, 317 : mort ou vaincu (Troupe/Élite hors combat) -> dead ; un enfui reste sur la carte, non mort
  const dead = participant.etat === 'mort' || participant.etat === 'vaincu';
  const { markers, markerLevels } = dead ? { markers: [], markerLevels: {} } : marqueursDe(participant);
  return {
    ref: refCarteDe(participant),
    label: participant.nom || '',
    // Le camp du profil est un choix explicite du MJ : un PJ « neutre » reste neutre.
    camp: participantCamp({ camp: participant.camp, kind: participant.kind, extensions: { campExplicit: true } }),
    kind: pj ? 'pc' : 'npc',
    visionSource: pj,
    // contrat §6 et §8.1 : le pion garde toujours l'image (portrait) du cavalier, affichée en médaillon ;
    // l'image de la monture passe seulement par `rider.imageUrl`
    imageUrl: normalizeLibraryImage(imageUrlOf(participant)) ?? null,
    formImageUrl: null,
    color: null,
    sizeCells: TAILLE_EN_CASES[apparent.taille] ?? null,
    // Mode Zones par défaut : la Vitesse (p. 202) n'est pas envoyée comme portée.
    speedCells: null,
    runCells: null,
    visionDim: null,
    hp: { current: courant, max },
    health,
    markers,
    markerLevels,
    mounted: montee,
    rider: montee ? riderOverlayDe(monture, imageUrlOf) : null,
    dead,
    deathCause: dead ? causeOf(participant) ?? null : null
  };
}

/**
 * Paires d'engagement (contrat §10, `mj.engagements`) : depuis `rencontre.engages` (p. 212), en `[[refA, refB]]`,
 * uniquement quand les deux participants sont présents dans la liste fournie.
 */
export function engagementPairs(participants, rencontre = null) {
  const presents = new Map((participants ?? []).map(p => [p.id, p]));
  return (rencontre?.engages ?? [])
    .filter(([a, b]) => presents.has(a) && presents.has(b))
    .map(([a, b]) => [refCarteDe(presents.get(a)), refCarteDe(presents.get(b))]);
}

/**
 * Projection d'Imperium pour le protocole commun. `imageUrlOf(participant)` rend le chemin d'image (le champ `image`
 * du profil par défaut) ; un chemin hors de `maps/tokens/` n'est pas envoyé. `getEngages()` rend la rencontre en cours
 * (ou null) pour les engagements : le protocole n'appelle `engagementPairs` qu'avec les participants.
 */
export function imperiumMapProjection({ imageUrlOf, getEngages = null, causeOf } = {}) {
  return {
    tokenStates: participants => Object.fromEntries(participants.map(participant => {
      // `participants` est passé à `etatPionDe` pour résoudre les montures (contrat §8).
      const state = etatPionDe(participant, { imageUrlOf, participants, ...(causeOf ? { causeOf } : {}) });
      return [state.ref, state];
    })),
    refOf: refCarteDe,
    engagementPairs: participants => engagementPairs(participants, getEngages ? getEngages() : null)
  };
}

/**
 * Participants vus par la carte pour un état de séance `{ reserve, rencontre }` : ceux de la rencontre, puis les PJ
 * de la réserve qui n'y figurent pas (leur pion reste piloté hors combat, contrat §3), avec les blessures et les
 * conditions de leur suivi.
 */
export function participantsPourLaCarte({ reserve, rencontre } = {}) {
  const enScene = rencontre?.participants ?? [];
  const presents = new Set(enScene.filter(p => p.kind === 'PJ').map(p => p.profilId ?? p.id));
  const horsScene = (reserve?.profils ?? []).filter(profil => profil.kind === 'PJ' && !presents.has(profil.id)).map(profil => {
    const { blessuresMax } = valeursDerivees(profil);
    return {
      ...profil, profilId: profil.id,
      blessures: profil.suivi?.blessures ?? 0, blessuresMax,
      etats: profil.suivi?.etats ?? [], etat: profil.suivi?.etat ?? 'actif' // l'état de la dernière rencontre (absent = actif)
    };
  });
  return [...enScene, ...horsScene];
}

/** Faits ajoutés par l'action qui vient de se jouer (`noterFait` du moteur), dans l'ordre. */
function faitsNouveaux(avant, apres) {
  const connus = new Set(avant?.faits ?? []);
  return (apres?.faits ?? []).filter(fait => !connus.has(fait));
}

const DEFENSE_DU_CHAMP = Object.freeze({ tient: 'field', surcharge: 'field-overload', flash: 'field-flash' });

/** Ce que `id` a opposé au coup (p. 142) : `{ defence }`, ou rien. */
function defenseDe(faits, id) {
  if (faits.some(f => f.acte === 'bouclierDetruit' && f.id === id)) return { defence: 'shield-broken' };
  const champ = faits.find(f => f.acte === 'champForce' && f.id === id);
  return champ ? { defence: DEFENSE_DU_CHAMP[champ.resultat] } : {};
}

/**
 * Effet `fx.attack` (contrat §9.3) d'une action de rencontre : `null` sans attaque finalisée entre les deux états —
 * `apres.derniereAttaque` absent (rien, ou attaque encore en attente) ou le même objet que `avant.derniereAttaque`
 * (la même attaque ne repart pas). Sinon `{ attackerId, targetId, outcome }` lu sur `apres.derniereAttaque`, plus
 * `damage` = Blessures gagnées par la cible (p. 88, avant → après, min 0) pour un coup qui porte ('hit'/'critical')
 * quand les deux blessures sont des nombres finis, le dessin de l'arme (`weapon`, `element`), la Charge, la maladresse, la défense
 * de la cible, et `others` : tous les autres pions touchés par une attaque de zone, avec leurs Blessures et leur défense.
 */
export function attaqueDeLaRencontre(avant, apres) {
  const attaque = apres?.derniereAttaque;
  if (!attaque || attaque === avant?.derniereAttaque) return null;
  const faits = faitsNouveaux(avant, apres);
  const dans = (etat, id) => (etat?.participants ?? []).find(p => p?.id === id);
  const subies = id => {
    const bAvant = dans(avant, id)?.blessures, bApres = dans(apres, id)?.blessures;
    return Number.isFinite(bAvant) && Number.isFinite(bApres) ? { damage: Math.max(0, bApres - bAvant) } : {};
  };
  const { attaquantId, cibleId, issue, armeId, mode, charge, autres } = attaque;
  const detruite = Boolean(armeId) && dans(avant, attaquantId)?.armes?.includes(armeId) && !dans(apres, attaquantId)?.armes?.includes(armeId); // p. 125 : Instable
  const mishap = detruite ? 'explosion' : faits.some(f => f.acte === 'maladresse' && f.id === attaquantId) ? 'fumble' : null; // p. 213, 355
  return {
    attackerId: attaquantId, targetId: cibleId, outcome: issue, ...(issue === 'hit' || issue === 'critical' ? subies(cibleId) : {}),
    ...dessinDeLArme(apres.armes?.[armeId], mode), ...(charge ? { move: 'charge' } : {}), ...(mishap ? { mishap } : {}), ...defenseDe(faits, cibleId),
    ...(autres?.length ? { others: autres.map(id => ({ id, ...subies(id), ...defenseDe(faits, id) })) } : {})
  };
}

const ISSUE_DU_POUVOIR = Object.freeze({ reussi: 'cast', rate: 'failed', nie: 'dispelled' });

/**
 * Pouvoirs, Traits, points et actions (contrat §9.4 à §9.9) que l'action vient de produire, prêts pour `power` du protocole.
 * Le premier phénomène ou péril part avec le pouvoir ou la purge qui le cause ; un autre se joue seul. La Corruption gagnée
 * ne se montre que pour un PJ (choix de David).
 */
export function pouvoirsDeLaRencontre(avant, apres) {
  const envois = [];
  for (const fait of faitsNouveaux(avant, apres)) {
    const cibles = fait.cibles?.length ? { targets: fait.cibles.map(id => ({ id })) } : {};
    const domaine = effetDe(POUVOIRS_IMPERIUM, fait.discipline);
    const sort = { type: 'fx.spell', authorId: fait.id, outcome: 'cast', ...(domaine ? { domain: domaine } : {}), ...cibles };
    if (fait.acte === 'manifesterPouvoir') envois.push({ ...sort, outcome: ISSUE_DU_POUVOIR[fait.issue], ...(fait.poussee ? { push: true } : {}) });
    else if (fait.acte === 'soutenirPouvoir') envois.push({ ...sort, form: 'sustain' });
    else if (fait.acte === 'purgerWarp') {
      const [premier, ...suivants] = (fait.phenomenes ?? []).map(id => effetDe(PHENOMENES_IMPERIUM, id)).filter(Boolean);
      envois.push({ ...sort, form: 'purge', ...(premier ? { phenomenon: premier } : {}) }, ...suivants.map(phenomenon => ({ ...sort, phenomenon })));
    } else if (fait.acte === 'perilsWarp') {
      const peril = effetDe(PERILS_IMPERIUM, fait.peril);
      const cause = envois.findLast(e => e.type === 'fx.spell' && e.authorId === fait.id && e.form !== 'sustain' && !e.phenomenon && !e.peril);
      if (!peril) continue;
      if (cause) cause.peril = peril; else envois.push({ ...sort, peril });
    } else {
      const ligne = Object.hasOwn(ACTIONS_IMPERIUM, fait.acte) ? ACTIONS_IMPERIUM[fait.acte] : null;
      if (ligne?.effet) envois.push({ type: ligne.message, authorId: fait.id, [ligne.precision]: ligne.effet, ...cibles });
    }
  }
  for (const p of apres?.participants ?? []) {
    const q = (avant?.participants ?? []).find(x => x.id === p.id);
    if (!q || p === q) continue;
    if (p.kind === 'PJ' && (Number(p.corruption) || 0) > (Number(q.corruption) || 0)) envois.push({ type: 'fx.point', authorId: p.id, point: 'corruption' }); // p. 221
    if ((p.mutations ?? []).some(id => !(q.mutations ?? []).includes(id))) envois.push({ type: 'fx.trait', authorId: p.id, trait: 'mutation' }); // p. 222
  }
  return envois;
}

const horsDeVie = p => p?.etat === 'mort' || p?.etat === 'vaincu';
const porteEtat = (p, id) => (p?.etats ?? []).some(e => e.id === id);

/**
 * Causes des morts de cette action (contrat §9.2), `[id, cause]` : un démon est renvoyé dans le Warp ; un péril dissipe ; un critique de
 * démembrement ou le coup d'une arme disent la leur ; sans attaque, le feu puis le poison. Rien : effondrement ordinaire.
 */
export function causesDesMorts(avant, apres) {
  const attaque = attaqueDeLaRencontre(avant, apres);
  const touches = attaque ? [attaque.targetId, ...(attaque.others ?? []).map(o => o.id)] : [];
  const faits = faitsNouveaux(avant, apres);
  return (apres?.participants ?? []).flatMap(p => {
    const q = (avant?.participants ?? []).find(x => x.id === p.id);
    if (!q || !horsDeVie(p) || horsDeVie(q)) return [];
    const nouveaux = (p.critiques ?? []).slice((q.critiques ?? []).length);
    const cause = estDemon(p) ? 'banished'
      : faits.some(f => f.acte === 'perilsWarp' && f.id === p.id) ? 'magic'
      : nouveaux.some(c => c.id === 'demembrement') ? 'dismemberment' // p. 359, 361
      : touches.includes(p.id) ? MORT_PAR_ARME[attaque.weapon]
      : attaque ? null
      : porteEtat(q, 'enflamme') ? 'fire' : porteEtat(q, 'empoisonne') ? 'poison' : null;
    return cause ? [[p.id, cause]] : [];
  });
}

/**
 * Liaison d'Imperium avec la carte : le protocole commun, la projection ci-dessus et la lecture de la séance.
 * `getEtat()` rend `{ reserve, rencontre }` ; le reste est celui de `createMapLinkProtocol` (`refresh`, `snapshot`,
 * `tick`, `on('placement')`, `status`…). `apresAction(avant, apres)` envoie en `fx.attack` (contrat §9.3) l'issue de
 * l'attaque finalisée par l'action, puis ses pouvoirs, Traits, points et actions (§9.4 à §9.9), à appeler avant le `refresh` qui
 * suit : l'effet part ainsi avant le `token.state` du même coup. Rend vrai si un effet a été envoyé, false sinon.
 */
export function creerLiaisonCarte({ channel, getEtat, imageUrlOf, now, onStatus, onRan, onTurnReset, setTimer, clearTimer }) {
  const causes = new Map(); // id → cause de la mort vue pendant cette séance ; après un rechargement, la carte garde son rendu durable
  const link = createMapLinkProtocol({
    channel,
    projection: imperiumMapProjection({ imageUrlOf, getEngages: () => getEtat()?.rencontre ?? null, causeOf: p => causes.get(p.id) ?? null }),
    getParticipants: () => participantsPourLaCarte(getEtat() ?? {}),
    getActiveId: () => { const r = getEtat()?.rencontre; return r ? (acteurCourant(r)?.id ?? null) : null; },
    // Ordre du tour affiché au MJ (révision du 06/12/2026) : `rencontre.ordre` tel quel, `null` sans ordre (round 0).
    getTurnOrder: () => {
      const r = getEtat()?.rencontre;
      if (!r || !Array.isArray(r.ordre) || !r.ordre.length) return null;
      return { ids: r.ordre.filter(id => typeof id === 'string' && id), round: Number.isInteger(r.round) && r.round >= 1 ? r.round : null };
    },
    // mj.aura (contrat §10.2) : auras en cours des participants, au round courant (0 avant le premier round : round 1)
    getAuras: () => payloadsDesAuras(participantsPourLaCarte(getEtat() ?? {}), getEtat()?.rencontre?.round),
    ...(now ? { now } : {}), ...(onStatus ? { onStatus } : {}), ...(onRan ? { onRan } : {}), ...(onTurnReset ? { onTurnReset } : {}),
    ...(setTimer ? { setTimer } : {}), ...(clearTimer ? { clearTimer } : {})
  });
  return {
    ...link,
    // contrat §9.3 : l'issue d'une attaque finalisée part en fx.attack avant le token.state du même coup
    apresAction(avant, apres) {
      for (const [id, cause] of causesDesMorts(avant, apres)) causes.set(id, cause);
      const effet = attaqueDeLaRencontre(avant, apres);
      const attaque = effet ? link.attack(effet) : false;
      return pouvoirsDeLaRencontre(avant, apres).map(envoi => link.power(envoi)).some(Boolean) || attaque;
    }
  };
}

/**
 * Remonte vérifiée par la carte (contrat §8.2, comme `Store.setMountGate` de Warhammer) : interroge `requestMount`
 * de la liaison avant la mise en selle. Résolu `{ ok: true }` quand la carte valide ou ne peut pas vérifier (liaison
 * absente, carte déconnectée, pion non posé : le protocole répond alors ok) ; `{ ok: false, message }` sinon, et
 * l'appelant n'applique rien.
 */
export async function verifierRemonte(liaison, rencontre, { id, montureId } = {}) {
  if (typeof liaison?.requestMount !== 'function') return { ok: true };
  const rider = (rencontre?.participants ?? []).find(p => p.id === id);
  const mount = (rencontre?.participants ?? []).find(p => p.id === montureId);
  if (!rider || !mount) return { ok: true }; // le moteur refuse lui-même un participant introuvable
  const reponse = await liaison.requestMount({ rider, mount });
  if (reponse?.ok === false) return { ok: false, message: reponse.message || MOUNT_NOT_ADJACENT_MESSAGE };
  return { ok: true };
}
