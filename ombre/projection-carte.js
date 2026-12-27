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
 *   `deathCause` : cause relevée par `causesDesMorts` pendant la séance, sinon `null` ;
 * - Afflictions (p. 41-42) : les 19 ids de `regles.AFFLICTIONS` projetés vers les marqueurs de la carte (contrat §5,
 *   révision du 04/12/2026), doublons fusionnés, `markerLevels` vide ; un participant qui agonise (p. 40) porte `dying`,
 *   jamais `unconscious`.
 *
 * Réf. (contrat §3) : `pj:<id du profil>` pour un PJ, liaison durable, même hors rencontre ; `p:<id>` pour une
 * créature ou un PNJ, liaison par rencontre.
 *
 * Posture v3 du protocole (`js/core/map-link-protocol.js`) :
 * - `mj.turn` est servi via `getActiveId` (`rencontre.actif`, p. 46) pour le halo du participant actif ;
 * - pas d'engagements dans ce jeu : `mj.engagements` part toujours avec des paires vides (contrat §10) ;
 * - effets (contrat §9.3 à §9.9) : `apresAction(avant, apres)` compare la rencontre avant et après l'action du MJ (`noterFait` du
 *   moteur) et envoie coup, sort, point, Trait et action avant le `token.state` du même coup. `refresh()` n'en envoie aucun : une
 *   annulation, un rétablissement ou un chargement ne rejoue rien.
 */
import { createMapLinkProtocol } from '../js/core/map-link-protocol.js';
import { payloadsDesAuras } from '../js/core/auras-carte.js';
import { normalizeLibraryImage } from '../js/core/token-library-path.js';
import { participantCamp } from '../js/core/participant-camp.js';
import { etatSante, penalitesArmure, vitesseEffective, peutSeDeplacer, ARMURES } from './regles.js';
import { tailleEnCases } from './profils.js';
import { precisionsDe, effetDe } from '../js/core/rattachement-effets.js';
import { nomDArme } from './rechargement.js';
import { DEMENCES_OMBRE, MORT_PAR_TRAIT, TRADITIONS_OMBRE, dessinDeLAttaque, ligneMontrable, pouvoirsImprimes } from './effets-carte.js';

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
  if (participant?.etat !== 'agonise') return [...new Set(markers)];
  return [...new Set([...markers.filter(m => m !== 'unconscious'), 'dying'])]; // p. 40
}

/**
 * `token.state` d'un participant (rencontre) ou d'un pseudo-participant (PJ hors rencontre, suivi de la réserve).
 * 1 case = 1 m (décision du MJ) : `sizeCells` = `tailleEnCases(gabarit)` (p. 37), portées et vision en cases de 1 m.
 */
export function etatPionDe(participant, { imageUrlOf = p => p.image, causeOf = () => null } = {}) {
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
    deathCause: participant?.etat === 'mort' ? causeOf(participant) ?? null : null
  };
}

/**
 * Projection d'Ombre pour le protocole commun. `imageUrlOf(participant)` rend le chemin d'image (le champ `image`
 * du profil par défaut) ; un chemin hors de `maps/tokens/` n'est pas envoyé. Pas d'engagements dans ce jeu :
 * `mj.engagements` part avec des paires vides (contrat §10).
 */
export function ombreMapProjection({ imageUrlOf, causeOf } = {}) {
  return {
    tokenStates: participants => Object.fromEntries((participants ?? []).map(participant => {
      const state = etatPionDe(participant, { ...(imageUrlOf ? { imageUrlOf } : {}), ...(causeOf ? { causeOf } : {}) });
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

/** Faits ajoutés par l'action qui vient de se jouer (`noterFait` du moteur), dans l'ordre. */
function faitsNouveaux(avant, apres) {
  const connus = new Set(avant?.faits ?? []);
  return (apres?.faits ?? []).filter(fait => !connus.has(fait));
}

/** Dégâts subis par `id` pendant l'action (p. 39-40) : `{ damage }`, ou rien quand un des deux états les ignore. */
function subis(avant, apres, id) {
  const [dAvant, dApres] = [avant, apres].map(etat => (etat?.participants ?? []).find(p => p?.id === id)?.degats);
  return Number.isFinite(dAvant) && Number.isFinite(dApres) ? { damage: Math.max(0, dApres - dAvant) } : {};
}

/**
 * Effet `fx.attack` (contrat §9.3) de l'attaque que l'action vient de résoudre, `null` sinon : `{ attackerId, targetId, outcome }`, le dessin
 * de l'arme, l'abri de la cible (p. 51), et `damage` pour un coup qui porte. Un sort part en `fx.spell`, pas ici.
 */
export function attaqueDeLaRencontre(avant, apres) {
  const fait = faitsNouveaux(avant, apres).findLast(f => f.acte === 'attaquer');
  const attaque = apres?.derniereAttaque;
  if (!fait || !attaque) return null;
  const { attaquantId, cibleId, issue } = attaque;
  return {
    attackerId: attaquantId, targetId: cibleId, outcome: issue, ...(issue === 'miss' ? {} : subis(avant, apres, cibleId)),
    ...dessinDeLAttaque(fait), ...(fait.abri ? { defence: 'cover' } : {}),
    ...(fait.panne ? { mishap: fait.panne === 'explosee' ? 'explosion' : 'jam' } : {}), // p. 102
  };
}

/** Issue d'un jet de destinée (p. 40) qui change l'état du PJ ; les autres ne se montrent pas. */
const POINT_DE_DESTINEE = Object.freeze({ agonise: 'doom-dying', mort: 'doom-death', retabli: 'doom-recovered' });

/**
 * Sorts, Traits, points et actions (contrat §9.4 à §9.9) que l'action vient de produire, et coups montrés à la main : `{ type, authorId, … }`,
 * prêts pour `power`, ou pour `attack` quand `type` vaut `fx.attack`. Corruption et Marque des ténèbres : PJ seulement (choix de David).
 */
export function pouvoirsDeLaRencontre(avant, apres) {
  const estPJ = id => (apres?.participants ?? []).find(p => p?.id === id)?.kind === 'PJ';
  return faitsNouveaux(avant, apres).flatMap(fait => {
    const { acte, id } = fait;
    const targets = (fait.cibles ?? []).map(cible => ({ id: cible }));
    const vers = targets.length ? { targets } : {};
    const domaine = effetDe(TRADITIONS_OMBRE, fait.tradition ?? 'sans-tradition');
    const sort = { type: 'fx.spell', authorId: id, outcome: 'cast', ...(domaine ? { domain: domaine } : {}) };
    const point = nom => (nom ? [{ type: 'fx.point', authorId: id, point: nom }] : []);
    switch (acte) {
      case 'lancerSortEnCombat': {
        if (fait.issue === 'rate') return [{ ...sort, outcome: 'failed', ...vers }];
        const blesses = targets.map(cible => { const { damage } = subis(avant, apres, cible.id); return damage ? { ...cible, damage } : cible; });
        return [{ ...sort, ...(blesses.length ? { targets: blesses } : {}) }];
      }
      case 'seConcentrerSur': return [{ ...sort, form: 'concentrate' }];
      case 'testerConcentration': return [{ ...sort, form: fait.tenue ? 'concentrate' : 'concentrate-broken' }];
      case 'utiliserActionEpique': return [{ type: 'fx.action', authorId: id, action: 'epic' }];
      case 'stabiliser': return [{ type: 'fx.action', authorId: id, action: 'first-aid', ...vers }];
      case 'rechargerArme': return [{ type: 'fx.action', authorId: id, action: nomDArme(fait.nom).startsWith('arbalète') ? 'reload-bolt' : 'reload' }];
      case 'premiereVue': return [{ type: 'fx.trait', authorId: id, trait: 'reveal' }];
      case 'gagnerFolieEnCombat': return point('madness');
      case 'demence': return point(effetDe(DEMENCES_OMBRE, fait.demence));
      case 'gagnerCorruptionEnCombat': return estPJ(id) ? point('blight') : [];
      case 'marqueDesTenebres': return estPJ(id) ? point('dark-mark') : [];
      case 'destinee': return point(POINT_DE_DESTINEE[fait.issue]);
      case 'montrerSurLaCarte': {
        const ligne = ligneMontrable(fait.nom);
        if (!ligne || ligne.message === 'fx.death') return [];
        const precisions = precisionsDe(ligne);
        if (ligne.message === 'fx.attack') return targets.length ? [{ type: 'fx.attack', attackerId: id, targetId: targets[0].id, outcome: precisions.mishap ? 'miss' : 'hit', ...precisions }] : [];
        // Contrat §9.6 : la possession se dessine sur le possédé.
        if (precisions.trait === 'possession' && targets.length) return [{ type: ligne.message, authorId: targets[0].id, ...precisions }];
        return [{ type: ligne.message, authorId: id, ...precisions, ...vers }];
      }
      default: return [];
    }
  });
}

/** Vrai si le dernier pouvoir montré par `auteurId` promet une décapitation à `cibleId` (ARC p. 90). */
const decapite = (avant, auteurId, cibleId) => {
  const dernier = (avant?.faits ?? []).findLast(f => f.id === auteurId && ['attaquer', 'montrerSurLaCarte'].includes(f.acte));
  return dernier?.acte === 'montrerSurLaCarte' && ligneMontrable(dernier.nom)?.message === 'fx.death' && dernier.cibles?.includes(cibleId);
};
const CAUSE_DE_L_ELEMENT = Object.freeze({ fire: 'fire', poison: 'poison' });
/** Types de dégâts (p. 217), au singulier et sans accent superflu, comme le moteur les range. */
const CAUSE_DE_LA_SOURCE = Object.freeze({ feu: 'fire', poison: 'poison' });

/**
 * Vrai si `id` meurt d'un sort : touché à l'instant, ou par des dégâts que le MJ lance à part (p. 112) juste après un sort réussi, sur sa
 * cible ou sur une zone. Une démence ou un jet de destinée tue autrement.
 */
function parUnSort(avant, faits, id) {
  if (faits.some(f => ['demence', 'destinee'].includes(f.acte) && f.id === id)) return false;
  const dernier = [...(avant?.faits ?? []), ...faits].findLast(f => ['attaquer', 'lancerSortEnCombat'].includes(f.acte));
  return dernier?.acte === 'lancerSortEnCombat' && dernier.issue !== 'rate' && (!dernier.cibles.length || dernier.cibles.includes(id));
}

/**
 * Causes des morts de cette action (contrat §9.2), `[id, cause]` : la fiche de la créature d'abord, puis le coup, le sort et le type des dégâts.
 * Rien : effondrement ordinaire.
 */
export function causesDesMorts(avant, apres) {
  const attaque = attaqueDeLaRencontre(avant, apres);
  const faits = faitsNouveaux(avant, apres);
  return (apres?.participants ?? []).flatMap(p => {
    const q = (avant?.participants ?? []).find(x => x.id === p.id);
    if (!q || p.etat !== 'mort' || q.etat === 'mort') return [];
    const frappe = attaque?.targetId === p.id ? attaque : null;
    const source = faits.findLast(f => f.acte === 'degats' && f.id === p.id)?.source;
    const cause = pouvoirsImprimes(p).map(nom => (Object.hasOwn(MORT_PAR_TRAIT, nom) ? MORT_PAR_TRAIT[nom] : null)).find(Boolean)
      ?? (attaque?.mishap === 'explosion' && attaque.attackerId === p.id ? 'explosion' : null)
      ?? (frappe && decapite(avant, frappe.attackerId, p.id) ? 'decapitation' : null)
      ?? CAUSE_DE_L_ELEMENT[frappe?.element]
      ?? CAUSE_DE_LA_SOURCE[source]
      ?? (!frappe && parUnSort(avant, faits, p.id) ? 'magic' : null);
    return cause ? [[p.id, cause]] : [];
  });
}

/**
 * Liaison d'Ombre avec la carte : le protocole commun, la projection ci-dessus et la lecture de la séance.
 * `getEtat()` rend `{ reserve, rencontre }` ; le reste est celui de `createMapLinkProtocol` (`refresh`, `snapshot`, `tick`,
 * `on('placement')`, `status`…). `apresAction(avant, apres)` envoie les effets de l'action, à appeler avant le `refresh` qui suit ;
 * rend vrai si un effet est parti, faux sinon.
 */
export function creerLiaisonCarte({ channel, getEtat, imageUrlOf, now, onStatus, onRan, onTurnReset, setTimer, clearTimer }) {
  const causes = new Map(); // id → cause de la mort vue pendant cette séance ; après un rechargement, la carte garde son rendu durable
  const link = createMapLinkProtocol({
    channel,
    projection: ombreMapProjection({ imageUrlOf, causeOf: p => causes.get(p.id) ?? null }),
    getParticipants: () => participantsPourLaCarte(getEtat() ?? {}),
    getActiveId: () => getEtat()?.rencontre?.actif ?? null, // mj.turn : participant actif (p. 46)
    // mj.aura (contrat §10.2) : auras en cours des participants, au round courant (`null` avant le combat : round 1)
    getAuras: () => payloadsDesAuras(participantsPourLaCarte(getEtat() ?? {}), getEtat()?.rencontre?.round?.numero),
    ...(now ? { now } : {}), ...(onStatus ? { onStatus } : {}), ...(onRan ? { onRan } : {}), ...(onTurnReset ? { onTurnReset } : {}),
    ...(setTimer ? { setTimer } : {}), ...(clearTimer ? { clearTimer } : {})
  });
  return {
    ...link,
    apresAction(avant, apres) {
      for (const [id, cause] of causesDesMorts(avant, apres)) causes.set(id, cause);
      const effet = attaqueDeLaRencontre(avant, apres);
      const attaque = effet ? link.attack(effet) : false;
      return pouvoirsDeLaRencontre(avant, apres).map(({ type, ...envoi }) => (type === 'fx.attack' ? link.attack(envoi) : link.power({ type, ...envoi }))).some(Boolean) || attaque;
    }
  };
}
