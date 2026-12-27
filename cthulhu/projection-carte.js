/**
 * Cthulhu sur la carte (multi-jeux, lot C4) : projection participant → pion de RPG Map Display, branchée sur le protocole
 * commun `js/core/map-link-protocol.js`. Aucun module de Warhammer : seuls `cthulhu/`, le protocole, le chemin d'image de la
 * bibliothèque et le camp (modules communs du chapeau, plan §2).
 *
 * Décisions du MJ (spec Q5, Q6) et ce qu'elles donnent :
 * - Q5 : blessure grave et folie ne sont pas des marques durables du pion. Depuis le lot 5 des effets communs (27/12/2026), elles se
 *   voient un instant, avec le coup ou la perte de SAN qui les cause ; un Mourant porte sa propre marque (`dying`), dessin validé par David.
 * - Q6 : le MVT n'est pas envoyé comme portée (`speedCells` et `runCells` à `null` : la carte garde la portée saisie à la main).
 * - Cthulhu ne modélise ni taille de pion ni vision : `sizeCells` et `visionDim` à `null` (la carte garde les siens, sans que
 *   l'outil écrase un pion agrandi à la main). Un PJ reste source de vision (`visionSource`).
 *
 * Réf. (contrat §3) : `pj:<id du profil>` pour un investigateur, liaison durable, même hors rencontre ; `p:<id>` pour un PNJ ou
 * une créature, liaison par rencontre (`goule`, `goule-2`…). Une créature « cachée » part aussi : le MJ prépare sa carte, la
 * visibilité d'un pion se règle sur la carte (`hidden`), que l'outil n'écrit jamais.
 *
 * Posture v3 du protocole (`js/core/map-link-protocol.js`) :
 * - `mj.turn` est servi via `getActiveId` (`acteurCourant(rencontre)?.id ?? null`) pour le halo du participant actif sur `gm.html`.
 * - `mj.turn` porte aussi `order` et `round` (révision du 06/12/2026) via `getTurnOrder` : l'ordre DEX affiché au MJ
 *   (`rencontre.ordre`, « Ordre du round » de l'interface), sans recalculer aucune règle, et le numéro du round.
 * - `map.turnReset` est toléré sans effet par défaut (Q6 = non : Cthulhu n'envoie ni portée ni Course, `onTurnReset` optionnel).
 * - `mj.impactQuery` / `map.impact` ne sont jamais émis (pas de magie de zone) et un `map.impact` reçu est toléré sans erreur.
 */
import { createMapLinkProtocol } from '../js/core/map-link-protocol.js';
import { payloadsDesAuras } from '../js/core/auras-carte.js';
import { normalizeLibraryImage } from '../js/core/token-library-path.js';
import { participantCamp } from '../js/core/participant-camp.js';
import { valeursDerivees } from './profils.js';
import { participant, acteurCourant } from './rencontre.js';
import { effetDe, precisionsDe } from '../js/core/rattachement-effets.js';
import { ACTIONS_CTHULHU, MARQUES_CTHULHU, MORT_PAR_ARME, dessinDeLArme, ligneMontrable } from './effets-carte.js';

/** `ref` stable d'un participant : `pj:<id du profil>` pour un investigateur, sinon `p:<id du participant>`. */
export const refCarteDe = participant => (participant?.kind === 'PJ' ? `pj:${participant.profilId ?? participant.id}` : `p:${participant?.id}`);

/** Santé affichée (contrat §4), même règle que Warhammer : PV max atteints, ≤ ¼ du max ou 0 PV, sinon blessé. */
function santeDe(courant, max) {
  if (!(max > 0) || courant >= max) return 'unharmed';
  return courant <= 0 || courant <= max / 4 ? 'critical' : 'wounded';
}

const MARQUE_DE_L_ETAT = Object.freeze({ inconscient: 'unconscious', mourant: 'dying' });
/** Marqueurs (contrat §5) : l'état tenu par le moteur, puis les marques posées par le MJ ; un mort ne porte que `dead`. */
const marqueursDe = participant => [
  ...(Object.hasOwn(MARQUE_DE_L_ETAT, participant.etat) ? [MARQUE_DE_L_ETAT[participant.etat]] : []),
  ...(participant.marques ?? []).filter(marque => Object.hasOwn(MARQUES_CTHULHU, marque)),
];

/** `token.state` d'un participant (rencontre) ou d'un pseudo-participant (investigateur hors rencontre). */
export function etatPionDe(participant, { imageUrlOf = p => p.image, causeOf = () => null } = {}) {
  const pj = participant.kind === 'PJ';
  const pv = Number(participant.pv) || 0;
  const max = Number(participant.pvMax) > 0 ? Number(participant.pvMax) : Math.max(pv, 1);
  const mort = participant.etat === 'mort';
  return {
    ref: refCarteDe(participant),
    label: participant.nom || '',
    // Le camp du profil est un choix explicite du MJ : un investigateur « neutre » reste neutre.
    camp: participantCamp({ camp: participant.camp, kind: participant.kind, extensions: { campExplicit: true } }),
    kind: pj ? 'pc' : 'npc',
    visionSource: pj,
    imageUrl: normalizeLibraryImage(imageUrlOf(participant)) ?? null,
    formImageUrl: null,
    color: null,
    sizeCells: null,
    speedCells: null,
    runCells: null,
    visionDim: null,
    hp: { current: Math.max(0, Math.min(pv, max)), max },
    health: santeDe(pv, max),
    markers: mort ? [] : marqueursDe(participant),
    markerLevels: {},
    mounted: false,
    rider: null,
    dead: mort,
    deathCause: mort ? causeOf(participant) : null
  };
}

/**
 * Projection de Cthulhu pour le protocole commun. `imageUrlOf(participant)` rend le chemin d'image (le champ `image` du profil
 * par défaut), `causeOf(participant)` la cause de sa mort ; un chemin hors de `maps/tokens/` n'est pas envoyé. Ni engagements ni forme : valeurs par défaut du protocole.
 */
export function cthulhuMapProjection({ imageUrlOf, causeOf } = {}) {
  return {
    tokenStates: participants => Object.fromEntries(participants.map(participant => {
      const state = etatPionDe(participant, { ...(imageUrlOf ? { imageUrlOf } : {}), ...(causeOf ? { causeOf } : {}) });
      return [state.ref, state];
    })),
    refOf: refCarteDe
  };
}

/**
 * Participants vus par la carte pour un état de séance `{ reserve, rencontre }` : ceux de la rencontre, puis les investigateurs
 * de la réserve qui n'y figurent pas (leur pion reste piloté hors combat, contrat §3), avec les PV et l'état de leur suivi.
 */
export function participantsPourLaCarte({ reserve, rencontre } = {}) {
  const enScene = rencontre?.participants ?? [];
  const presents = new Set(enScene.filter(p => p.kind === 'PJ').map(p => p.profilId ?? p.id));
  const horsScene = (reserve?.profils ?? []).filter(profil => profil.kind === 'PJ' && !presents.has(profil.id)).map(profil => {
    const { pvMax } = valeursDerivees(profil);
    return { ...profil, profilId: profil.id, nom: profil.nom, pvMax, pv: profil.suivi?.pv ?? pvMax, etat: profil.suivi?.etat ?? 'actif' };
  });
  return [...enScene, ...horsScene];
}

/**
 * Issue d'une attaque résolue entre deux états de la rencontre (`fx.attack`, contrat §9.3) : `null` si `apres` ne porte pas
 * de `derniereAttaque`, ou si c'est le même objet que celle de `avant` (même attaque, pas rejouée). Sinon
 * `{ attackerId, targetId, outcome }`, le dessin de l'arme, l'abri, la maladresse, l'empalement et la blessure grave quand il y en a, plus
 * `damage` = PV perdus par la cible (avant − après, min 0) pour un coup qui porte ('hit' / 'critical') quand les deux PV sont connus.
 */
export function attaqueDeLaRencontre(avant, apres) {
  const attaque = apres?.derniereAttaque;
  if (!attaque || attaque === avant?.derniereAttaque) return null;
  const effet = {
    attackerId: attaque.attaquantId, targetId: attaque.cibleId, outcome: attaque.issue, ...dessinDeLArme(apres.armes?.[attaque.armeId]),
    ...(attaque.couvert ? { defence: 'cover' } : {}), ...(attaque.maladresse ? { mishap: 'fumble' } : {}),
    ...(attaque.empale ? { impale: true } : {}), ...(attaque.grave ? { grave: true } : {}),
  };
  if (effet.outcome === 'hit' || effet.outcome === 'critical') {
    const pvAvant = avant ? participant(avant, effet.targetId)?.pv : null;
    const pvApres = participant(apres, effet.targetId)?.pv;
    if (Number.isFinite(pvAvant) && Number.isFinite(pvApres)) effet.damage = Math.max(0, pvAvant - pvApres);
  }
  return effet;
}

/** `fx.attack` d'une cible d'explosion autre que la première : même forme que `attaqueDeLaRencontre`, lue sur le fait « attaqueZone ». */
function effetDeZone(avant, apres, fait) {
  const effet = { type: 'fx.attack', attackerId: fait.id, targetId: fait.cibleId, outcome: fait.issue, ...dessinDeLArme(apres.armes?.[fait.armeId]),
    ...(fait.empale ? { impale: true } : {}), ...(fait.grave ? { grave: true } : {}) };
  const pvAvant = participant(avant, fait.cibleId)?.pv, pvApres = participant(apres, fait.cibleId)?.pv;
  if (Number.isFinite(pvAvant) && Number.isFinite(pvApres)) effet.damage = Math.max(0, pvAvant - pvApres);
  return effet;
}

/** Faits inscrits par l'action (`noterFait`), comparés par référence : ceux d'avant n'en sont pas. */
function faitsNouveaux(avant, apres) {
  const connus = new Set(avant?.faits ?? []);
  return (apres?.faits ?? []).filter(fait => !connus.has(fait));
}

/** 5 points de SAN ou plus d'un coup (Gardien p. 140) : la perte lourde a son dessin. */
const PERTE_LOURDE = 5;
const POINT_DE_LA_FOLIE = Object.freeze({ temporaire: 'insanity-temporary', persistante: 'insanity-indefinite', permanente: 'insanity-permanent' });

/**
 * Traits, points, actions et sorts (contrat §9.4 à §9.9) que l'action vient de produire, et coups montrés à la main : `{ type, authorId, … }`,
 * prêts pour `power`, ou pour `attack` quand `type` vaut `fx.attack`. Une folie remplace la perte de SAN qui la cause.
 */
export function pouvoirsDeLaRencontre(avant, apres) {
  return faitsNouveaux(avant, apres).flatMap(fait => {
    const { acte, id } = fait;
    const targets = fait.cibleId ? [{ id: fait.cibleId }] : [];
    switch (acte) {
      // Explosion (Gardien p. 404) : le contrat v3 n'a qu'une cible par `fx.attack` ; la première part comme toute attaque, chaque autre cible a son envoi.
      case 'attaqueZone': return [effetDeZone(avant, apres, fait)];
      case 'recharger': return [{ type: 'fx.action', authorId: id, action: 'reload' }];
      // Le moteur ne sait pas qui soigne : les bandages se montrent sur le blessé.
      case 'premiersSoins': return [{ type: 'fx.action', authorId: id, action: 'first-aid' }];
      case 'chance': return [{ type: 'fx.point', authorId: id, point: 'fortune' }];
      case 'revelerCreature': return [{ type: 'fx.trait', authorId: id, trait: effetDe(ACTIONS_CTHULHU, acte) }];
      case 'jetSan': return [{ type: 'fx.point', authorId: id, point: POINT_DE_LA_FOLIE[fait.folie] ?? (fait.perte >= PERTE_LOURDE ? 'sanity-major' : 'sanity') }];
      case 'montrerSurLaCarte': {
        const ligne = ligneMontrable(fait.nom);
        if (!ligne) return [];
        if (ligne.message === 'fx.attack') return targets.length ? [{ type: 'fx.attack', attackerId: id, targetId: targets[0].id, outcome: 'miss', ...precisionsDe(ligne) }] : [];
        return [{ type: ligne.message, authorId: id, ...precisionsDe(ligne), ...(targets.length ? { targets } : {}) }];
      }
      default: return [];
    }
  });
}

/**
 * Causes des morts de cette action (contrat §9.2), `[id, cause]` : créature renvoyée, arme qui tue sur le coup, ou marque « En feu » ou
 * « Empoisonné » de celui qui succombe à son jet de CON. Rien : effondrement ordinaire.
 */
export function causesDesMorts(avant, apres) {
  const attaque = attaqueDeLaRencontre(avant, apres);
  const faits = faitsNouveaux(avant, apres);
  return (apres?.participants ?? []).flatMap(p => {
    const q = (avant?.participants ?? []).find(x => x.id === p.id);
    if (!q || p.etat !== 'mort' || q.etat === 'mort') return [];
    if (faits.some(f => f.acte === 'renvoyerCreature' && f.id === p.id)) return [[p.id, 'banished']];
    const marques = [...(q.marques ?? []), ...(p.marques ?? [])];
    const zone = faits.find(f => f.acte === 'attaqueZone' && f.cibleId === p.id);
    const cause = attaque?.targetId === p.id ? MORT_PAR_ARME[attaque.weapon] : zone ? MORT_PAR_ARME[dessinDeLArme(apres.armes?.[zone.armeId]).weapon] : marques.includes('ablaze') ? 'fire' : marques.includes('poisoned') ? 'poison' : null;
    return cause ? [[p.id, cause]] : [];
  });
}

/**
 * Liaison de Cthulhu avec la carte : le protocole commun, la projection ci-dessus et la lecture de la séance. `getEtat()` rend
 * `{ reserve, rencontre }` ; le reste est celui de `createMapLinkProtocol` (`refresh`, `snapshot`, `tick`, `on('placement')`, `status`…).
 *
 * `apresAction(avant, apres)` compare la rencontre avant/après une action du moteur et envoie l'issue d'une attaque résolue
 * en `fx.attack` (contrat §9.3), puis les autres effets, à appeler avant le `refresh()` du même coup : le trait part avant le
 * `token.state`. Rend vrai si un effet est parti, faux sinon.
 */
export function creerLiaisonCarte({ channel, getEtat, imageUrlOf, now, onStatus, onRan, onTurnReset, setTimer, clearTimer }) {
  const causes = new Map(); // id → cause de la mort vue pendant cette séance ; après un rechargement, la carte garde son rendu durable
  const link = createMapLinkProtocol({ channel, projection: cthulhuMapProjection({ imageUrlOf, causeOf: p => causes.get(p.id) ?? null }), getParticipants: () => participantsPourLaCarte(getEtat() ?? {}),
    getActiveId: () => { const r = getEtat()?.rencontre; return r ? (acteurCourant(r)?.id ?? null) : null; },
    // Ordre du tour affiché au MJ (révision du 06/12/2026) : `rencontre.ordre` tel quel, `null` sans ordre (round 0).
    getTurnOrder: () => {
      const r = getEtat()?.rencontre;
      if (!r || !Array.isArray(r.ordre) || !r.ordre.length) return null;
      return { ids: r.ordre.map(o => o?.id).filter(id => typeof id === 'string' && id), round: Number.isInteger(r.round) && r.round >= 1 ? r.round : null };
    },
    // mj.aura (contrat §10.2) : auras en cours des participants, au round courant (0 avant le premier round : round 1)
    getAuras: () => payloadsDesAuras(participantsPourLaCarte(getEtat() ?? {}), getEtat()?.rencontre?.round),
    ...(now ? { now } : {}), ...(onStatus ? { onStatus } : {}), ...(onRan ? { onRan } : {}), ...(onTurnReset ? { onTurnReset } : {}),
    ...(setTimer ? { setTimer } : {}), ...(clearTimer ? { clearTimer } : {}) });
  // §9.3 : le moteur a noté l'issue dans `derniereAttaque` ; la liaison la lit et la montre sur la carte.
  const apresAction = (avant, apres) => {
    for (const [id, cause] of causesDesMorts(avant, apres)) causes.set(id, cause);
    const effet = attaqueDeLaRencontre(avant, apres);
    const attaque = effet ? link.attack(effet) : false;
    return pouvoirsDeLaRencontre(avant, apres).map(({ type, ...envoi }) => (type === 'fx.attack' ? link.attack(envoi) : link.power({ type, ...envoi }))).some(Boolean) || attaque;
  };
  return { ...link, apresAction };
}
