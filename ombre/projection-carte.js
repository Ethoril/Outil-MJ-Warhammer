/**
 * L'Ombre du Seigneur Démon sur la carte (lot O7) : projection participant → pion de RPG Map Display, branchée sur le
 * protocole commun `js/core/map-link-protocol.js` (LIAISON_CARTE.version === 3), sur le modèle d'Imperium. Aucun module
 * hors du dossier `ombre/` et des modules communs du chapeau (plan §2) : le protocole, le chemin d'image de la
 * bibliothèque et le camp.
 *
 * Décisions du MJ (04/12/2026), câblées ci-dessous :
 * - 1 case = 1 m : `sizeCells` = `tailleEnCases(gabarit)` (p. 37), `speedCells`/`runCells`/`visionDim` en cases de 1 m ;
 * - Vitesse (p. 41-42, 100) : `speedCells` = `vitesseEffective(vitesse − malus d'armure, afflictions)` ;
 *   `runCells` = 2 × `speedCells` (Sprinter, p. 49) ; `null` quand la Vitesse est inconnue (la carte garde la portée
 *   saisie à la main, contrat §4) ;
 * - Vision (p. 217) : `visionDim` = 20 avec « vision des ténèbres », 100 avec « aveugle », sinon `null` (la carte garde
 *   la sienne) ;
 * - Santé (p. 34, 39-40) : `hp` = `{ current: sante − degats, max: sante }` ; `health` 'unharmed' sans dégât, 'critical'
 *   dès « blessé » (2 × dégâts ≥ Santé, p. 34) ou neutralisé, sinon 'wounded' ; `dead` = état 'mort' (p. 39-40),
 *   `deathCause: null` ;
 * - Afflictions (p. 41-42) : les 19 ids de `regles.AFFLICTIONS` projetés vers les marqueurs de la carte (contrat §5,
 *   révision du 04/12/2026), doublons fusionnés, `markerLevels` vide.
 *
 * Réf. (contrat §3) : `pj:<id du profil>` pour un PJ, liaison durable, même hors rencontre ; `p:<id>` pour une
 * créature ou un PNJ, liaison par rencontre.
 *
 * Posture v3 du protocole (`js/core/map-link-protocol.js`) :
 * - `mj.turn` est servi via `getActiveId` (`rencontre.actif`, p. 46) pour le halo du participant actif ;
 * - pas d'engagements dans ce jeu : `mj.engagements` part toujours avec des paires vides (contrat §10) ;
 * - `fx.attack` (contrat §9.3) : à chaque `refresh()`, l'issue d'une attaque finalisée depuis la lecture précédente
 *   (`nbAttaques` incrémenté) part avant le `token.state` du même coup.
 */
import { createMapLinkProtocol } from '../js/core/map-link-protocol.js';
import { payloadsDesAuras } from '../js/core/auras-carte.js';
import { normalizeLibraryImage } from '../js/core/token-library-path.js';
import { participantCamp } from '../js/core/participant-camp.js';
import { etatSante, penalitesArmure, vitesseEffective, peutSeDeplacer, ARMURES } from './regles.js';
import { tailleEnCases } from './profils.js';

/** `ref` stable d'un participant : `pj:<id du profil>` pour un PJ, sinon `p:<id du participant>`. */
export const refCarteDe = participant => (participant?.kind === 'PJ' ? `pj:${participant.profilId ?? participant.id}` : `p:${participant?.id}`);

/**
 * Les 19 afflictions (p. 41-42) vers les marqueurs connus de la carte (contrat §5, révision du 04/12/2026) :
 * `a-terre` → prone, `aveugle` → blinded, `assourdi` → deafened, `etourdi` → stunned, `inconscient`/`endormi` →
 * unconscious, `surpris` → surprised, `empoisonne` → poisoned, `fatigue` → fatigued, `immobilise`/`saisi` → entangled,
 * `effraye` → fear, `affaibli` → weakened, `charme` → charmed, `contraint` → compelled, `malade` → diseased,
 * `ralenti` → slowed, `stupefait` → dazed, `vulnerable` → defenseless.
 */
export const MARQUEUR_DE_L_AFFLICTION = Object.freeze({
  'a-terre': 'prone', // p. 41
  aveugle: 'blinded', // p. 41
  assourdi: 'deafened', // p. 41
  etourdi: 'stunned', // p. 41
  inconscient: 'unconscious', // p. 41
  endormi: 'unconscious', // p. 41
  surpris: 'surprised', // p. 42
  empoisonne: 'poisoned', // p. 41
  fatigue: 'fatigued', // p. 41
  immobilise: 'entangled', // p. 41
  saisi: 'entangled', // p. 42
  effraye: 'fear', // p. 41
  affaibli: 'weakened', // p. 41
  charme: 'charmed', // p. 41
  contraint: 'compelled', // p. 41
  malade: 'diseased', // p. 42
  ralenti: 'slowed', // p. 42
  stupefait: 'dazed', // p. 42
  vulnerable: 'defenseless' // p. 42
});

/**
 * Vitesse en cases de 1 m (p. 41-42, 100) :
 * - 0 quand la créature ne peut pas se déplacer (`peutSeDeplacer` faux : inconscient, endormi,
 *   stupéfait, surpris, contraint, immobilisé, p. 41-42) — la Course vaut 0 aussi ;
 * - `null` quand la Vitesse est inconnue (`vitesse` null) : la carte garde la portée saisie à
 *   la main (contrat §4) ;
 * - sinon `vitesseEffective(vitesse − malus d'armure, afflictions)` (p. 41-42). Le malus
 *   d'armure (p. 100) ne s'applique qu'aux PJ (kind 'PJ') : la Vitesse imprimée d'une créature
 *   est déjà nette ; une armure d'id inconnu ne donne aucun malus et ne lève rien.
 */
function vitesseEnCasesDe(participant) {
  const afflictions = Array.isArray(participant?.afflictions) ? participant.afflictions : [];
  if (!peutSeDeplacer(afflictions)) return 0; // ne peut pas se déplacer : Vitesse 0, Course 0 (p. 41-42)
  if (participant?.vitesse === null || participant?.vitesse === undefined) return null; // Vitesse inconnue (contrat §4)
  const vitesse = Number(participant?.vitesse);
  if (!Number.isFinite(vitesse)) return null;
  // malus d'armure (p. 100) : PJ seulement, et seulement pour un id d'armure connu (p. 101)
  let malusVitesse = 0;
  if (participant?.kind === 'PJ' && ARMURES.some(a => a.id === participant?.armure)) {
    malusVitesse = penalitesArmure({ force: participant?.attributs?.force ?? 10, armure: participant?.armure ?? null }).malusVitesse;
  }
  return vitesseEffective(vitesse - malusVitesse, afflictions); // p. 41-42
}

/** `visionDim` en cases de 1 m (p. 217) : 20 avec « vision des ténèbres », 100 avec « aveugle », sinon `null`. */
function visionDimDe(participant) {
  const sens = Array.isArray(participant?.sens) ? participant.sens : [];
  if (sens.includes('vision des ténèbres')) return 20; // vision des ténèbres : 20 m = 20 cases (1 case = 1 m)
  if (sens.includes('aveugle')) return 100; // aveugle : 100 m = 100 cases (décision du MJ, 04/12/2026)
  return null; // la carte garde sa propre vision (contrat §4)
}

/** PV du pion (contrat §4) : `hp = { current: sante − degats, max: sante }` (p. 34), `current` borné à [0, max]. */
function pvDe(participant) {
  const sante = Number(participant?.sante);
  const max = Number.isFinite(sante) && sante >= 1 ? Math.round(sante) : 1;
  const degats = Math.max(0, Number(participant?.degats) || 0);
  return { current: Math.max(0, Math.min(max, max - degats)), max };
}

/**
 * Santé affichée (contrat §4, p. 34, 40) : 'unharmed' sans dégât ; 'critical' dès « blessé » (2 × dégâts ≥ Santé,
 * p. 34) ou neutralisé (dégâts ≥ Santé, p. 40) ; sinon 'wounded'.
 */
function santeDe(participant) {
  const degats = Math.max(0, Number(participant?.degats) || 0);
  const { blesse, neutralise } = etatSante({ sante: participant?.sante, degats }); // p. 34, 40
  if (blesse || neutralise) return 'critical';
  return degats > 0 ? 'wounded' : 'unharmed';
}

/** Marqueurs (contrat §5) : les afflictions (p. 41-42) projetées via `MARQUEUR_DE_L_AFFLICTION`, doublons fusionnés. */
function marqueursDe(participant) {
  const afflictions = Array.isArray(participant?.afflictions) ? participant.afflictions : [];
  const markers = afflictions.map(a => MARQUEUR_DE_L_AFFLICTION[a]).filter(m => m !== undefined);
  return [...new Set(markers)];
}

/**
 * `token.state` d'un participant (rencontre) ou d'un pseudo-participant (PJ hors rencontre, suivi de la réserve).
 * 1 case = 1 m (décision du MJ) : `sizeCells` = `tailleEnCases(gabarit)` (p. 37), portées et vision en cases de 1 m.
 */
export function etatPionDe(participant, { imageUrlOf = p => p.image } = {}) {
  const pj = participant?.kind === 'PJ';
  const speedCells = vitesseEnCasesDe(participant);
  return {
    ref: refCarteDe(participant),
    label: participant?.nom || '',
    // Le camp du profil est un choix explicite du MJ : un PJ « neutre » reste neutre.
    camp: participantCamp({ camp: participant?.camp, kind: participant?.kind, extensions: { campExplicit: true } }),
    kind: pj ? 'pc' : 'npc',
    visionSource: pj,
    imageUrl: normalizeLibraryImage(imageUrlOf(participant)) ?? null,
    formImageUrl: null,
    color: null,
    sizeCells: tailleEnCases(participant?.gabarit), // p. 37 : côté du carré occupé, en cases de 1 m
    speedCells,
    runCells: speedCells === null ? null : 2 * speedCells, // Sprinter : Course = 2 × Vitesse (p. 49)
    visionDim: visionDimDe(participant),
    hp: pvDe(participant),
    health: santeDe(participant),
    markers: marqueursDe(participant),
    markerLevels: {},
    mounted: false,
    rider: null,
    dead: participant?.etat === 'mort', // p. 39-40
    deathCause: null
  };
}

/**
 * Projection d'Ombre pour le protocole commun. `imageUrlOf(participant)` rend le chemin d'image (le champ `image`
 * du profil par défaut) ; un chemin hors de `maps/tokens/` n'est pas envoyé. Pas d'engagements dans ce jeu :
 * `mj.engagements` part avec des paires vides (contrat §10).
 */
export function ombreMapProjection({ imageUrlOf } = {}) {
  return {
    tokenStates: participants => Object.fromEntries((participants ?? []).map(participant => {
      const state = etatPionDe(participant, imageUrlOf ? { imageUrlOf } : undefined);
      return [state.ref, state];
    })),
    refOf: refCarteDe,
    engagementPairs: () => [] // aucun engagement modélisé dans L'Ombre du Seigneur Démon
  };
}

/**
 * Participants vus par la carte pour un état de séance `{ reserve, rencontre }` : ceux de la rencontre, puis les PJ
 * de la réserve qui n'y figurent pas (leur pion reste piloté hors combat, contrat §3), avec les dégâts, afflictions
 * et état de leur suivi (report de la rencontre précédente, p. 34-42).
 */
export function participantsPourLaCarte({ reserve, rencontre } = {}) {
  const enScene = rencontre?.participants ?? [];
  const presents = new Set(enScene.filter(p => p?.kind === 'PJ').map(p => p.profilId ?? p.id));
  const horsScene = (reserve?.profils ?? []).filter(profil => profil?.kind === 'PJ' && !presents.has(profil.id)).map(profil => ({
    ...profil,
    profilId: profil.id,
    degats: profil.suivi?.degats ?? 0, // p. 34
    afflictions: [...(profil.suivi?.afflictions ?? [])], // p. 41-42
    etat: profil.suivi?.etat ?? 'actif'
  }));
  return [...enScene, ...horsScene];
}

/**
 * Effet `fx.attack` (contrat §9.3) d'une attaque finalisée entre deux états de la rencontre : `null` sans attaque
 * nouvelle — `apres.derniereAttaque` absent ou même attaque que `avant.derniereAttaque`. Une attaque nouvelle est
 * détectée par le compteur d'attaques de la rencontre (`nbAttaques`, incrémenté à chaque attaque finalisée) et non
 * par l'identité de l'objet : une copie JSON du même état ne la fait pas rejouer. Sinon
 * `{ attackerId, targetId, outcome }`, plus `damage` = dégâts subis par la cible (avant → après, min 0,
 * p. 39-40) pour un coup qui porte ('hit'/'critical') quand les deux dégâts sont des nombres finis.
 */
export function attaqueDeLaRencontre(avant, apres) {
  const attaque = apres?.derniereAttaque;
  if (!attaque) return null;
  // même compteur d'attaques : rien de nouveau (même attaque, ou copie JSON de la rencontre)
  if ((Number(apres?.nbAttaques) || 0) === (Number(avant?.nbAttaques) || 0)) return null;
  const effet = { attackerId: attaque.attaquantId, targetId: attaque.cibleId, outcome: attaque.issue };
  if (attaque.issue === 'hit' || attaque.issue === 'critical') {
    const cibleAvant = (avant?.participants ?? []).find(p => p?.id === attaque.cibleId);
    const cibleApres = (apres?.participants ?? []).find(p => p?.id === attaque.cibleId);
    const dAvant = cibleAvant?.degats, dApres = cibleApres?.degats;
    if (Number.isFinite(dAvant) && Number.isFinite(dApres)) effet.damage = Math.max(0, dApres - dAvant); // dégâts subis (p. 39-40)
  }
  return effet;
}

/**
 * Liaison d'Ombre avec la carte : le protocole commun, la projection ci-dessus et la lecture de la séance.
 * `getEtat()` rend `{ reserve, rencontre }` ; le reste est celui de `createMapLinkProtocol` (`tick`,
 * `on('placement')`, `status`…). `refresh()` détecte une attaque finalisée depuis la lecture précédente
 * (`nbAttaques` incrémenté, `derniereAttaque` changée) et envoie son issue en `fx.attack` (contrat §9.3) avant le
 * `token.state` du même coup.
 * `apresAction(avant, apres)` envoie la même issue quand l'appelant compare lui-même deux états (avant le `refresh`
 * qui suit) ; rend vrai si un effet est parti, faux sinon.
 */
export function creerLiaisonCarte({ channel, getEtat, imageUrlOf, now, onStatus, onRan, onTurnReset, setTimer, clearTimer }) {
  let rencontrePrecedente = getEtat()?.rencontre ?? null;
  const link = createMapLinkProtocol({
    channel,
    projection: ombreMapProjection({ imageUrlOf }),
    getParticipants: () => participantsPourLaCarte(getEtat() ?? {}),
    getActiveId: () => getEtat()?.rencontre?.actif ?? null, // mj.turn : participant actif (p. 46)
    // mj.aura (contrat §10.2) : auras en cours des participants, au round courant (`null` avant le combat : round 1)
    getAuras: () => payloadsDesAuras(participantsPourLaCarte(getEtat() ?? {}), getEtat()?.rencontre?.round?.numero),
    ...(now ? { now } : {}), ...(onStatus ? { onStatus } : {}), ...(onRan ? { onRan } : {}), ...(onTurnReset ? { onTurnReset } : {}),
    ...(setTimer ? { setTimer } : {}), ...(clearTimer ? { clearTimer } : {})
  });
  return {
    ...link,
    refresh() {
      // contrat §9.3 : l'issue d'une attaque finalisée part en fx.attack avant le token.state du même coup
      const apres = getEtat()?.rencontre ?? null;
      const effet = attaqueDeLaRencontre(rencontrePrecedente, apres);
      rencontrePrecedente = apres;
      if (effet) link.attack(effet);
      link.refresh();
    },
    snapshot() {
      rencontrePrecedente = getEtat()?.rencontre ?? null;
      link.snapshot();
    },
    apresAction(avant, apres) {
      const effet = attaqueDeLaRencontre(avant, apres);
      return effet ? link.attack(effet) : false;
    }
  };
}
