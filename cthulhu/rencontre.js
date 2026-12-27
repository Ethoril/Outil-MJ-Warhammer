/**
 * Rencontre de Cthulhu 7e : état sérialisable et actions pures (état → nouvel état), d'après la maquette.
 * Les dés viennent d'un objet injecté `des = { d100(net) → { jet, candidats }, lancer(expression) → nombre }`, ce qui
 * permet des jets saisis par le MJ ou tirés au hasard. Aucune rencontre ni arme n'est codée ici : la rencontre se
 * compose depuis une réserve de profils (`profils.js`) dont elle copie les armes.
 *
 * Décisions du Manuel du Gardien reprises de `regles.js` : à 0 PV un PNJ ou une créature est inconscient ou mourant,
 * pas mort ; la mort immédiate exige des dégâts supérieurs aux PV max ; une égalité parfaite au test opposé n'a pas de
 * vainqueur et attend le choix du Gardien (voir `decisionEgalite`).
 */
import {
  NIVEAU, LIBELLE_NIVEAU, LIBELLE_DIFFICULTE, TYPE_TEST, DIFFICULTE, desNets, niveauDuJet, seuilDeDifficulte, estReussite,
  resoudreMelee, resoudreTestOppose, desBonusSurnombre, ordreDex, preparerTir, calculerDegats, appliquerBlessure,
  suiteJetConBlessure, suiteJetConMourant, perteSan, appliquerPerteSan, nouvelleJourneeSan, foliePassagere,
  depenseChance, peutRedoubler, MODES_SANS_DEFENSE, NATURES, modificateursCible, preparerTirParTranches, risqueFonte,
  preparerTirFusilDeChasse, LIBELLE_TRANCHES, DES_NETS_MAX, minExpression, estArmeAFeu, horsCarrure,
  pmMax, tauxRegenerationPm, recupererPm as recupererPmRegle, depensePm, ecartPouAutomatique, resoudreOppositionPou,
  ISSUES_EGALITE_POU, difficulteContreValeur, multiplierExpression, analyserExpression, lancerExpression, pvMax,
  plafondSalve, ballesDeLaSalve, difficulteMontee
} from './regles.js';
import { trouverProfil, valeursDerivees, modifierProfil, CARACS, idDepuisNom } from './profils.js';
import { ARMES_DEPART } from './donnees-depart.js';
import { trouverSort, effetCollateral, PALIERS_SUGGESTION } from './sorts.js';

export const VERSION_RENCONTRE = 1;

const clone = v => JSON.parse(JSON.stringify(v));

// ---------------------------------------------------------------------------
// Composition depuis la réserve, report sur la réserve
// ---------------------------------------------------------------------------

function participantDe(profil, id, nom, reserve) {
  const d = valeursDerivees(profil);
  const suivi = profil.kind === 'PJ' ? profil.suivi : null;
  const armeTir = profil.armeTir ? reserve.armes[profil.armeTir] : null;
  const p = {
    ...clone(profil), id, nom, profilId: profil.id, suivi: undefined,
    pv: suivi?.pv ?? d.pvMax, pvMax: d.pvMax, blessureGrave: suivi?.blessureGrave ?? false, etat: suivi?.etat ?? 'actif',
    pm: suivi?.pm ?? d.pm, pmMax: d.pm,
    armure: profil.armure, impact: d.impact, carrure: d.carrure, mvt: d.mvt, defensesRound: 0, attaquesRound: 0,
    munitions: armeTir ? armeTir.capacite : 0
  };
  delete p.suivi;
  const maitrises = [...new Set([...(profil.sortsMaitrises ?? []), ...(suivi?.sortsMaitrises ?? [])])];
  if (maitrises.length) p.sortsMaitrises = maitrises;
  if (profil.kind === 'PJ') {
    const san = suivi?.san ?? profil.carac.POU;
    Object.assign(p, { san, journeeSan: suivi?.journeeSan ?? nouvelleJourneeSan(san), folie: suivi?.folie ?? null,
      chance: suivi?.chance ?? profil.chance, aVu: {} });
  }
  return p;
}

/**
 * Compose une rencontre à partir de la réserve. `entrees` : ids de profils, ou `{ id, cachee }` pour surcharger le
 * départ caché. Un PNJ ou une créature peut figurer plusieurs fois (`goule`, `goule-2`, nom « Goule 2 ») ; un
 * investigateur une seule. Un investigateur reprend PV, SAN, Chance, folie et blessure grave de sa dernière rencontre.
 */
export function composerRencontre(reserve, entrees) {
  if (!entrees?.length) throw new RangeError('Une rencontre a besoin d’au moins un participant.');
  // Chaque profil sélectionné garde son id, même si une copie précédente aurait reçu ce suffixe.
  const idsPris = new Set(entrees.map(e => typeof e === 'string' ? e : e?.id));
  const vus = Object.create(null);
  const participants = entrees.map(entree => {
    const { id: profilId, ...surcharge } = typeof entree === 'string' ? { id: entree } : entree;
    const profil = trouverProfil(reserve, profilId);
    if (!profil) throw new RangeError(`Profil introuvable : ${profilId}.`);
    for (const a of [profil.armeMelee, profil.armeTir]) {
      if (a && !reserve.armes[a]) throw new RangeError(`L’arme « ${a} » de ${profil.nom} n’existe pas dans la réserve.`);
    }
    const n = (vus[profilId] = (vus[profilId] ?? 0) + 1);
    if (n > 1 && profil.kind === 'PJ') throw new RangeError(`${profil.nom} ne peut figurer qu’une fois dans la rencontre.`);
    let id = profilId;
    if (n > 1) {
      let suffixe = n;
      while (idsPris.has(`${profilId}-${suffixe}`)) suffixe++;
      id = `${profilId}-${suffixe}`;
      idsPris.add(id);
    }
    return participantDe({ ...profil, ...('cachee' in surcharge ? { cachee: surcharge.cachee === true } : {}) },
      id, n === 1 ? profil.nom : `${profil.nom} ${n}`, reserve);
  });
  const armes = {};
  for (const p of participants) for (const a of [p.armeMelee, p.armeTir]) if (a) armes[a] = clone(reserve.armes[a]);
  // Les engins posés (mines, charges, bombe tuyau) n'ont pas de porteur : ils sont à portée du Gardien pour « Faire exploser » (p. 404).
  for (const a of Object.values(reserve.armes)) if (a.surPlace === true && !armes[a.id]) armes[a.id] = clone(a);
  return { version: VERSION_RENCONTRE, round: 0, ordre: [], indexTour: 0, enAttente: null, dernierTest: null, dernierOppose: null,
    journal: [], participants, armes };
}

/** Chance d'avant le Mauvais Œil, s'il pèse encore : la moitié perdue revient au lever du soleil au plus tard (Gardien p. 259). */
const chanceHorsMauvaisOeil = p => (Number.isFinite(p.mauvaisOeil?.chanceAvant) ? p.mauvaisOeil.chanceAvant : p.chance);

/** Changement d'un participant dont une caractéristique baisse pour de bon : valeur, et total perdu dans `pertesCarac` pour le report sur la réserve. */
const baisseCarac = (p, nom, perte) => {
  const avant = p.carac[nom] || 0, apres = Math.max(0, avant - perte);
  return { carac: { ...p.carac, [nom]: apres }, pertesCarac: { ...p.pertesCarac, [nom]: (p.pertesCarac?.[nom] ?? 0) + avant - apres } };
};

/** Pertes de caractéristiques d'un investigateur pendant la rencontre (champ absent = aucune) : `[['CON', 4], …]`. */
export const pertesCaracDe = p => Object.entries(p?.pertesCarac ?? {}).filter(([, n]) => n > 0);

/**
 * Reporte sur la réserve ce qui reste aux investigateurs : PV, PM, blessure grave, état, SAN, journée de SAN, folie, Chance,
 * sorts maîtrisés, et les caractéristiques perdues (Atrophie d'un Membre p. 232, Chant d'Hastur p. 233, Malédiction d'Azathoth p. 265,
 * POU dépensé). La perte est retirée de la valeur de la réserve, qui garde donc une correction faite entre-temps par le Gardien.
 */
export function reporterSurReserve(reserve, rencontre) {
  let r = reserve;
  for (const p of rencontre.participants.filter(x => x.kind === 'PJ' && trouverProfil(r, x.profilId))) {
    const carac = Object.fromEntries(pertesCaracDe(p).map(([nom, n]) => [nom, Math.max(0, trouverProfil(r, p.profilId).carac[nom] - n)]));
    r = modifierProfil(r, p.profilId, { carac, suivi: {
      pv: p.pv, pm: pmDe(p), blessureGrave: p.blessureGrave, etat: p.etat, san: p.san, journeeSan: clone(p.journeeSan),
      folie: p.folie, chance: chanceHorsMauvaisOeil(p), ...(p.sortsMaitrises?.length ? { sortsMaitrises: [...p.sortsMaitrises] } : {})
    } });
  }
  return r;
}

/** PM courants d'un participant (champ absent dans une ancienne rencontre = maximum, Gardien p. 162). */
export const pmDe = p => (Number.isFinite(p?.pm) ? p.pm : pmMax(p?.carac?.POU));
/** Maximum de PM d'un participant (POU ÷ 5 arrondi vers le bas, Gardien p. 162). */
export const pmMaxDe = p => (Number.isFinite(p?.pmMax) ? p.pmMax : pmMax(p?.carac?.POU));
/** Ce participant maîtrise-t-il déjà ce sort (pas de test majeur de POU, Gardien p. 164) ? */
export const estSortMaitrise = (p, cleSort) => Boolean(p && cleSort && Array.isArray(p.sortsMaitrises) && p.sortsMaitrises.includes(cleSort));
/** Participants ayant une question « interrompu / continue » en attente sur leur incantation (Gardien p. 165). */
export const interruptionsEnAttente = state => (state?.participants ?? [])
  .filter(p => p.incantation?.interruptionEnAttente)
  .map(p => ({ id: p.id, nom: p.nom, sort: p.incantation.sort.nom, ...p.incantation.interruptionEnAttente }));
/** Sorts ratés au premier lancement par ce lanceur et encore redoublables (Gardien p. 164). */
export const sortsEnAttenteRedoublement = (state, lanceurId) => participant(state, lanceurId)?.sortsRates ?? [];
/** Effets de sorts en cours dans la rencontre, filtrés sur un participant (`id`) si donné. */
export const effetsSortsActifs = (state, id = null) => (state?.effetsSorts ?? [])
  .filter(e => !id || e.cibleId === id || e.lanceurId === id || (e.ciblesZone ?? []).some(z => z.id === id));

// ---------------------------------------------------------------------------
// Outils d'état
// ---------------------------------------------------------------------------

export const participant = (state, id) => state.participants.find(p => p.id === id);
const maj = (state, id, changement) => ({ ...state, participants: state.participants.map(p => (p.id === id ? { ...p, ...changement } : p)) });
const noter = (state, texte, type = 'info') => ({ ...state, journal: [...state.journal, { round: state.round, texte, type }] });
const armeDe = (state, id) => state.armes[id];

/** Faits gardés dans la rencontre : assez pour une action, jamais un historique. */
const FAITS_MAX = 24;
/**
 * Fait de jeu à montrer sur la carte (`projection-carte.js`), sans rien connaître de la carte : la liaison compare les faits d'avant
 * et d'après l'action et envoie les nouveaux. Une annulation ou un chargement n'en ajoute pas, donc n'envoie rien.
 */
const noterFait = (state, acte, id, precisions = {}) => ({ ...state, faits: [...(state.faits ?? []), { acte, id, ...precisions }].slice(-FAITS_MAX) });

/**
 * Seul un participant actif a un tour, et pas un participant étourdi (« Étourd. », p. 404 : il n'agit plus pendant ses rounds d'étourdissement). À 0 PV ou mourant, le personnage perd connaissance et ne fait plus que son test
 * de CON en fin de round (Manuel du Gardien p. 107-108) : comme un inconscient, il reste en jeu dans l'ordre de DEX
 * mais son tour est sauté.
 */
export const peutAgir = p => p && p.etat === 'actif' && !p.cachee && !p.etourdi && !p.paralyse;
export const enJeu = p => p && p.etat !== 'mort' && !p.cachee;

export const decisionEgalite = state => (state.enAttente?.type === 'egalite' || state.enAttente?.type === 'egalite-pou'
  ? { a: state.enAttente.a, b: state.enAttente.b, issues: state.enAttente.issues } : null);
const egaliteEnAttente = state => state.enAttente?.type === 'egalite' || state.enAttente?.type === 'egalite-pou';
const refuserSiEgalite = state => (egaliteEnAttente(state)
  ? noter(state, 'Une égalité attend la décision du Gardien.', 'erreur') : null);
const refuserSiAttente = state => refuserSiEgalite(state)
  ?? (state.enAttente ? noter(state, 'Terminez d’abord l’action en attente.', 'erreur') : null);

/** Dé malus imposé par Mauvais Œil sur tout test de caractéristique (Gardien p. 259). */
const malusMauvaisOeil = (p, comp) => (p?.mauvaisOeil && CARACS.includes(comp) ? 1 : 0);

/**
 * Nouveau round : le feu fait son dégât, les étourdissements et effets de sorts finis tombent, puis ordre DEX recalculé
 * parmi ceux qui sont en jeu, défenses et attaques remises à zéro, régénération et effets de sorts par round.
 * `des` : nécessaire si le feu cause une blessure grave ou si un sort actif demande des dés à ce round.
 */
export function commencerRound(state, des = null) {
  // Le passage de l’enquête au combat ne doit pas trancher une opposition en suspens.
  if (state.round === 0 && state.enAttente) return state;
  if (state.serieTir) state = finirSerie(state, 'fin du round');
  const round = state.round + 1;
  const avant = expirerEffetsSorts(finirEtourdissements(bruler({ ...state, round }, des)));
  const vivants = avant.participants.filter(enJeu);
  // Le +50 est celui des armes à feu prêtes à tirer (p. 100) ou d'un sort instantané prêt (p. 227) : ni l'arc ni l'arbalète, ni arme lancée, ni engin posé.
  const aFeuPrete = p => { const a = armeDe(avant, p.armeTir); return Boolean(p.armeFeuPrete && a && !SANS_CARTOUCHE.includes(a.competence) && !a.surPlace); };
  const ordre = ordreDex(vivants.map(p => ({ id: p.id, dex: p.carac.DEX, armeFeuPrete: aFeuPrete(p), sortInstantanePret: p.sortInstantanePret === true, combat: p.competences['Corps à corps'] })));
  let next = { ...avant, ordre, indexTour: 0, enAttente: null,
    participants: avant.participants.map(p => {
      const remis = { ...p, defensesRound: 0, attaquesRound: 0 };
      // Champs nés avec ce lot : remis à zéro seulement s'ils existent, une rencontre plus ancienne reste telle quelle.
      if (p.usagesRound) remis.usagesRound = {};
      if (p.degatsArgentRound) remis.degatsArgentRound = 0;
      return remis;
    }) };
  next = noter(next, `Round ${round} — ordre : ${ordre.map(o => `${participant(avant, o.id).nom} (${o.dex})`).join(', ')}`, 'round');
  next = regenerer(next);
  next = appliquerEffetsSortsRound(next, des);
  return sauterInactifs(next, true, des);
}

/**
 * Régénération au début du round (`regeneration` PV par round, loup-garou sous forme bestiale, Gardien p. 338) : jamais
 * au-dessus des PV max moins les dégâts d'argent, que le livre exclut. Un mort ou une créature cachée ne régénère pas.
 * L'état (inconscient, mourant) ne change pas : au Gardien d'en juger. Le dessin « Régénération » part sur la carte.
 */
function regenerer(state) {
  let s = state;
  for (const p of state.participants) {
    const par = Number(p.regeneration) || 0;
    if (par <= 0 || p.etat === 'mort' || p.cachee) continue;
    const plafond = p.pvMax - (p.degatsArgent ?? 0);
    if (p.pv >= plafond) continue;
    const pv = Math.min(plafond, p.pv + par);
    s = noterFait(maj(s, p.id, { pv }), 'montrerSurLaCarte', p.id, { nom: 'Régénération' });
    s = noter(s, `${p.nom} régénère : ${p.pv} → ${pv} PV${p.degatsArgent ? ` (les ${p.degatsArgent} PV perdus par l’argent ne reviennent pas)` : ''}`
      + `${p.etat !== 'actif' ? ` ; il reste ${p.etat}, au Gardien d’en juger` : ''} (Gardien p. 338).`);
  }
  return s;
}

/**
 * Passe les participants qui ne peuvent pas agir. Fin d'ordre : nouveau round. Garde : si le round vient d'être ouvert
 * (`neuf`) et que personne ne peut agir (tous inconscients, mourants ou morts), il s'arrête là avec une note au lieu
 * de rouvrir un round sans fin ; passer le tour ouvre alors le round suivant, un à la fois.
 */
function sauterInactifs(state, neuf = false, des = null) {
  let s = state;
  while (s.indexTour < s.ordre.length && !peutAgir(participant(s, s.ordre[s.indexTour].id))) {
    s = questionIncantationHorsEtat(s, s.ordre[s.indexTour].id);
    s = { ...s, indexTour: s.indexTour + 1 };
  }
  if (s.indexTour < s.ordre.length) return s.enAttente ? s : verifierIncantationTour(s);
  if (!s.ordre.length && !s.participants.some(enJeu)) return s;
  if (s.enAttente) return s;
  if (neuf && !s.ordre.some(o => peutAgir(participant(s, o.id)))) return noter(s, 'Aucun participant ne peut agir : le round est terminé.', 'round');
  return commencerRound(s, des);
}

export const acteurCourant = state => (state.ordre[state.indexTour] ? participant(state, state.ordre[state.indexTour].id) : null);

export function passerTour(state, des = null) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  // Fin du tour : la série de tirs en cours s'arrête (lot 6).
  if (state.serieTir) state = finirSerie({ ...state, enAttente: null }, 'fin du tour');
  if (!state.round) return commencerRound(state, des);
  return sauterInactifs({ ...state, indexTour: state.indexTour + 1, enAttente: null, dernierTest: null }, false, des);
}

/** Arme à feu dégainée ou rengainée : change l'ordre au prochain round (+50 DEX). */
export function basculerArmePrete(state, id) {
  const p = participant(state, id);
  const s = maj(state, id, { armeFeuPrete: !p.armeFeuPrete });
  return noter(s, `${p.nom} ${p.armeFeuPrete ? 'rengaine' : 'dégaine'} son arme (effet au prochain round).`);
}

function jetTest(des, { valeur, difficulte = 'ordinaire', bonus = 0, malus = 0, pour = null }) {
  const net = desNets(bonus, malus);
  const { jet, candidats } = pour ? des.d100(net, pour) : des.d100(net);
  const niveau = niveauDuJet(jet, valeur, { difficulte });
  // Au-delà de deux dés malus, le livre ne donne le cran de difficulté en plus que pour le tir automatique (p. 101 et 106) : le surplus est signalé.
  const surplus = Math.max(0, Math.floor(malus) - Math.max(0, Math.floor(bonus)) - DES_NETS_MAX);
  return { valeur, difficulte, net, jet, candidats, niveau, reussi: niveau >= DIFFICULTE[difficulte], ...(surplus ? { surplus } : {}) };
}

const decrireTest = (nom, competence, t) => `${nom} — ${competence} ${t.valeur} %${t.difficulte !== 'ordinaire' ? ` (difficulté ${LIBELLE_DIFFICULTE[t.difficulte]})` : ''}`
  + `${t.net ? ` [${t.net > 0 ? `${t.net} dé(s) bonus` : `${-t.net} dé(s) malus`} : ${t.candidats.join(' / ')}]` : ''} : ${String(t.jet).padStart(2, '0')} → ${LIBELLE_NIVEAU[t.niveau]}`
  + `${t.surplus ? ` — ${t.surplus} dé(s) malus de trop : le plafond est de deux dés, le surplus est laissé au Gardien (le livre n’écrit le cran de difficulté que pour le tir automatique, p. 101 et 106)` : ''}`;

/** Valeur d'une compétence ou d'une caractéristique du participant, `undefined` si elle n'existe pas. */
const valeurDe = (p, nom) => p.competences[nom] ?? p.carac[nom];

/** Interrompt un chargement de plusieurs rounds en cours : les rounds entiers repartent de zéro (Gardien p. 404). */
function interrompreChargement(state, id) {
  const p = participant(state, id);
  if (!p?.rechargement) return state;
  return noter(maj(state, id, { rechargement: null }), `${p.nom} interrompt le chargement de ${armeDe(state, p.rechargement.armeId)?.nom ?? 'son arme'} : les rounds entiers de chargement repartent de zéro (Gardien p. 404).`);
}

/**
 * Le participant fait autre chose que charger : il a agi ce round (`agiRound`, ce qui interdit de viser, p. 104, et de
 * charger une arme à cadence fractionnaire dans ce round, p. 404) et le chargement commencé repart de zéro.
 */
function agir(state, id) {
  return maj(interrompreChargement(state, id), id, { agiRound: state.round });
}

/** Alerte au journal quand un participant dépasse ses attaques par round (rien n'est refusé : le MJ décide). */
function compterAttaque(state, id) {
  const p = participant(state, id);
  const faites = (p.attaquesRound ?? 0) + 1;
  let s = maj(agir(state, id), id, { attaquesRound: faites });
  if (faites > (p.attaquesParRound ?? 1)) s = noter(s, `${p.nom} dépasse ses ${p.attaquesParRound ?? 1} attaque(s) par round.`, 'alerte');
  return s;
}

// ---------------------------------------------------------------------------
// Mêlée
// ---------------------------------------------------------------------------

/**
 * Attaque de mêlée : jette l'attaque et la défense, puis attend la résolution (fenêtre pour la Chance).
 * `mode` : 'rendre' | 'esquiver' | 'aucune' (surprise). Surnombre : 1 dé bonus si la cible a déjà défendu autant de fois
 * qu'elle a d'attaques par round (1 pour un humain, 3 pour une goule) ; Gardien p. 96.
 */
export function attaquerMelee(state, { attaquantId, cibleId, mode = 'esquiver', bonus = 0, malus = 0, natures = [], contre = null }, des) {
  const refus = refuserSiEgalite(state) ?? refuserSiCouvert(state, attaquantId);
  if (refus) return refus;
  const a = participant(state, attaquantId), c = participant(state, cibleId);
  const arme = armeDe(state, a.armeMelee);
  if (!arme) return noter(state, `${a.nom} n’a pas d’arme de mêlée.`, 'erreur');
  const compAttaque = arme.competence || 'Corps à corps';
  if (!Number.isFinite(a.competences[compAttaque])) return noter(state, `${a.nom} n’a pas de valeur pour « ${compAttaque} ».`, 'erreur');
  const sansDefense = MODES_SANS_DEFENSE.includes(mode);
  if (c.etourdi && !sansDefense) return noter(state, `${c.nom} est étourdi et ne peut plus agir : il ne peut ni esquiver, ni rendre les coups, ni répondre par une manœuvre ; choisissez « Ne réagit pas » (Gardien p. 95 et 404).`, 'erreur');
  const competenceDefense = mode === 'esquiver' ? 'Esquive' : 'Corps à corps';
  if (!sansDefense && !Number.isFinite(c.competences[competenceDefense])) return noter(state, `${c.nom} n’a pas de valeur pour « ${competenceDefense} ».`, 'erreur');
  // La riposte inflige les dégâts de l'arme de mêlée de la cible : sans arme, la résolution n'aurait rien à lancer.
  if (mode === 'rendre' && !contre && !armeDe(state, c.armeMelee)) return noter(state, `${c.nom} n’a pas d’arme de mêlée pour rendre les coups : choisir Esquiver ou une défense sans réaction.`, 'erreur');
  const reponse = preparerReponse(state, a, c, mode, contre);
  if (reponse.erreur) return noter(state, reponse.erreur, 'erreur');
  const naturesCoup = naturesDuChoix(natures);
  const surnombre = desBonusSurnombre({ defensesFaites: c.defensesRound, defensesParRound: c.attaquesParRound ?? 1 });
  const surprise = mode === 'surpriseBonus' ? 1 : 0; // Gardien p. 95 : surprise, un dé bonus au choix du Gardien
  const desav = desavantagesDeAttaque(state, a, c);
  const attaque = { ...jetTest(des, { valeur: a.competences[compAttaque], bonus: bonus + surnombre + surprise + desav.bonus, malus: malus + desav.malus }), competence: compAttaque };
  let defense = null;
  if (!sansDefense) defense = { ...jetTest(des, { valeur: c.competences[competenceDefense], malus: reponse.malus + malusDurable(c) }), competence: competenceDefense };
  // Panne en mêlée (Gardien p. 102 et 404 : « tout jet lié à l'attaque », riposte comprise) : le coup échoue, sans Chance possible (p. 87).
  const panne = Number.isInteger(arme.panne) && attaque.jet >= arme.panne;
  const armeDef = mode === 'rendre' && !reponse.contre ? armeDe(state, c.armeMelee) : null;
  const panneDefense = Boolean(defense && armeDef && Number.isInteger(armeDef.panne) && defense.jet >= armeDef.panne);
  let s = compterAttaque(perdreVisee(state, attaquantId), attaquantId);
  if (mode === 'rendre') s = perdreVisee(s, cibleId);
  s = maj(s, cibleId, { defensesRound: c.defensesRound + (sansDefense ? 0 : 1) });
  const precisions = [surnombre && 'surnombre : +1 dé bonus', REACTION[mode], naturesCoup.length && `coup ${libelleNatures(naturesCoup)}`, ...desav.details, !sansDefense && malusDurable(c) && TEXTE_DEFENSE_DURABLE, ...reponse.details].filter(Boolean);
  s = noter(s, `${a.nom} attaque ${c.nom} (${arme.nom})${precisions.length ? ` — ${precisions.join(' ; ')}` : ''}.`, 'action');
  s = noter(s, decrireTest(a.nom, compAttaque, attaque));
  if (panne) s = noter(s, `PANNE : ${String(attaque.jet).padStart(2, '0')} atteint le seuil ${arme.panne} de ${arme.nom} : le coup échoue, la Chance ne l’annule pas (Gardien p. 87, 102 et 404).`, 'alerte');
  if (arme.tronconneuse && attaque.niveau === NIVEAU.MALADRESSE) s = noter(s, RAPPEL_MALADRESSE_TRONCONNEUSE, 'alerte');
  if (defense) s = noter(s, decrireTest(c.nom, `${mode === 'rendre' ? 'Rendre les coups' : 'Esquiver'} (${competenceDefense})`, defense));
  if (panneDefense) s = noter(s, `PANNE : ${String(defense.jet).padStart(2, '0')} atteint le seuil ${armeDef.panne} de ${armeDef.nom} : la riposte échoue, la Chance ne l’annule pas (Gardien p. 87, 102 et 404).`, 'alerte');
  if (armeDef?.tronconneuse && defense.niveau === NIVEAU.MALADRESSE) s = noter(s, RAPPEL_MALADRESSE_TRONCONNEUSE, 'alerte');
  return { ...s, enAttente: { type: 'melee', attaquantId, cibleId, mode, attaque, defense, chance: [], ...(panne ? { panne: true } : {}), ...(panneDefense ? { panneDefense: true } : {}), ...(naturesCoup.length ? { natures: naturesCoup } : {}), ...(reponse.contre ? { contre: reponse.contre } : {}) } };
}

/** Ce que le journal dit d'une défense sans jet (Gardien p. 95). */
const REACTION = Object.freeze({
  sansReaction: 'la cible ne réagit pas : seule une maladresse échoue (Gardien p. 95)',
  surpriseAuto: 'surprise : réussite automatique sauf maladresse (Gardien p. 95)',
  surpriseBonus: 'surprise : +1 dé bonus (Gardien p. 95)'
});

/** Natures choisies par le MJ pour ce coup : connues seulement, sans doublon. */
const naturesDuChoix = natures => [...new Set((Array.isArray(natures) ? natures : []).filter(n => Object.hasOwn(NATURES, n)))];
const libelleNatures = natures => natures.map(n => NATURES[n]).join(', ');

// ---------------------------------------------------------------------------
// Plonger à couvert (Gardien p. 100)
// ---------------------------------------------------------------------------

const aAgiCeRound = (state, id) => { const i = state.ordre.findIndex(o => o.id === id); return i >= 0 && i < state.indexTour; };
/** Entré en cours de round (créature apparue), il n'est pas dans l'ordre : il n'agit pas avant le round suivant. */
const nAgitPasCeRound = (state, id) => aAgiCeRound(state, id) || !state.ordre.some(o => o.id === id);

/**
 * Le personnage qui s'est mis à couvert perd son attaque (celle de ce round s'il n'a pas encore agi, sinon celle du round suivant ;
 * toutes s'il en a plusieurs) et ne peut qu'esquiver d'ici là (p. 100). Vrai jusqu'à ce que son tour du round perdu soit passé.
 */
export const attaquePerdue = (state, id) => {
  const c = participant(state, id)?.aCouvert;
  return Boolean(c) && (state.round < c.round || (state.round === c.round && !aAgiCeRound(state, id)));
};

const refuserSiCouvertSeul = (state, id) => (attaquePerdue(state, id)
  ? noter(state, `${participant(state, id).nom} a plongé à couvert : il perd cette attaque et ne peut qu’esquiver (Gardien p. 100). Le Gardien peut lever cette restriction.`, 'erreur') : null);
/** Le tireur d'une série de tirs en cours ne fait rien d'autre tant qu'elle n'est ni finie ni arrêtée (lot 6). */
const refuserSiSerie = (state, id) => (state.serieTir && state.serieTir.tireurId === id
  ? noter(state, `${participant(state, id)?.nom ?? id} est en pleine série de tirs : finissez-la ou arrêtez-la (« Arrêter les tirs ») avant une autre action.`, 'erreur') : null);
/** Refus communs d'une action du participant : série de tirs en cours, puis attaque perdue par un plongeon à couvert. */
const refuserSiCouvert = (state, id) => refuserSiSerie(state, id) ?? refuserSiCouvertSeul(state, id);

/**
 * Se mettre à couvert (p. 100) : test d'Esquive de la cible d'un tir. Réussi : 1 dé malus au tireur (case « cible plongée » du tir,
 * `plonge`). Réussi ou non, la cible perd sa prochaine attaque. Le dessin « Se mettre à couvert » part sur la carte.
 */
export function plongerACouvert(state, { id } = {}, des) {
  const refus = refuserSiAttente(state) ?? refuserSiSerie(state, id);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (!state.round) return noter(state, 'Le combat n’a pas commencé : ouvrez d’abord le round.', 'erreur');
  if (!peutAgir(p)) return noter(state, `${p.nom} ne peut pas agir.`, 'erreur');
  if (attaquePerdue(state, id)) return noter(state, `${p.nom} est déjà à couvert : il perd son attaque.`, 'erreur');
  if (!Number.isFinite(p.competences.Esquive)) return noter(state, `${p.nom} n’a pas de valeur pour « Esquive ».`, 'erreur');
  const t = jetTest(des, { valeur: p.competences.Esquive, malus: malusDurable(p) });
  const round = nAgitPasCeRound(state, id) ? state.round + 1 : state.round;
  const quand = round === state.round ? 'de ce round' : 'du round suivant';
  let s = interrompreChargement(perdreVisee(state, id), id);
  s = noterFait(maj(s, id, { aCouvert: { round, reussi: t.reussi } }), 'montrerSurLaCarte', id, { nom: 'Se mettre à couvert' });
  s = noter(s, `${p.nom} se met à couvert (Gardien p. 100)${malusDurable(p) ? ` — ${TEXTE_DEFENSE_DURABLE}` : ''}.`, 'action');
  s = noter(s, decrireTest(p.nom, 'Esquive (se mettre à couvert)', t));
  // La Chance se dépense sur ce test comme sur toute compétence (p. 87) ; on ne redouble pas un test de combat (p. 92).
  s = { ...s, dernierTest: { id, competence: 'Esquive', ...t, redouble: false, chanceDepensee: false, typeTest: TYPE_TEST.COMBAT, plongeon: true } };
  return noter(s, t.reussi
    ? `Réussi : 1 dé malus au tireur (le livre ne dit pas combien de temps : le Gardien garde ou retire la case à chaque tir). ${p.nom} perd son attaque ${quand} et ne peut qu’esquiver d’ici là.`
    : `Raté : pas de dé malus au tireur, mais ${p.nom} perd son attaque ${quand} et ne peut qu’esquiver d’ici là.`, 'resultat');
}

/** Levée par le Gardien de la perte d'attaque d'un personnage à couvert (le livre n'en prévoit pas : choix du Gardien). */
export function leverCouvert(state, { id } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p?.aCouvert) return noter(state, `${p?.nom ?? id} n’est pas à couvert.`, 'erreur');
  return noter(maj(state, id, { aCouvert: null }), `${p.nom} peut de nouveau agir : le Gardien lève la perte d’attaque du plongeon.`, 'info');
}

// ---------------------------------------------------------------------------
// Manœuvres (Gardien p. 94-95, exemples p. 98-99)
// ---------------------------------------------------------------------------

export const BUTS_MANOEUVRE = Object.freeze({
  desarmer: 'Désarmer ou arracher un objet', saisir: 'Saisir, immobiliser', terre: 'Mettre à terre', pousser: 'Pousser',
  liberer: 'Se libérer d’une prise', autre: 'Autre (en texte libre)'
});
export const DESAVANTAGES = Object.freeze({ malus: '1 dé malus à ses actions', bonus: '1 dé bonus aux alliés contre lui' });
/** Défenses permises à une manœuvre : celles de la mêlée (p. 95 : surprise, un dé bonus pour arracher une arme). */
const REACTIONS_MANOEUVRE = Object.freeze(['esquiver', 'rendre', 'sansReaction', 'surpriseAuto', 'surpriseBonus']);

export const libelleBut = o => (o.but === 'autre' ? o.butTexte : BUTS_MANOEUVRE[o.but].toLowerCase());

/** But, texte libre et désavantage choisis par le MJ, ou `{ erreur }` : une manœuvre sans but précis n'en est pas une (p. 95). */
function lireBut({ but, butTexte = '', desavantage = null, armeVisee = null } = {}) {
  if (!Object.hasOwn(BUTS_MANOEUVRE, but ?? '')) return { erreur: 'Une manœuvre a toujours un but précis (Gardien p. 95) : désarmer, saisir, mettre à terre, pousser, se libérer ou autre.' };
  const texte = String(butTexte ?? '').trim();
  if (but === 'autre' && !texte) return { erreur: 'But « autre » : décrivez-le en quelques mots, il n’y a pas de manœuvre sans but précis (Gardien p. 95).' };
  if (desavantage && !Object.hasOwn(DESAVANTAGES, desavantage)) return { erreur: `Désavantage inconnu : ${desavantage}.` };
  return { objectif: { but, ...(but === 'autre' ? { butTexte: texte } : {}), ...(desavantage ? { desavantage } : {}), ...(but === 'desarmer' && armeVisee ? { armeVisee } : {}) } };
}

/** Malus de carrure de celui qui manœuvre (1 dé par point en moins, 2 au plus) ; `null` à 3 points d'écart ou plus : impossible (p. 94). */
function malusDeCarrure(a, c) {
  const ecart = (Number(c.carrure) || 0) - (Number(a.carrure) || 0);
  return ecart >= 3 ? null : Math.min(2, Math.max(0, ecart));
}

/**
 * Réponse de la cible à une attaque de mêlée ou une manœuvre : refus si elle a plongé à couvert et veut rendre les coups, et
 * contre-manœuvre (la cible « peut utiliser une manœuvre de son côté », p. 94) avec la carrure qui lui vaut des dés malus.
 * Rend `{ erreur }` ou `{ contre, malus, details }`.
 */
function preparerReponse(state, a, c, mode, contre) {
  if (mode === 'rendre' && attaquePerdue(state, c.id)) return { erreur: `${c.nom} a plongé à couvert : il ne peut qu’esquiver (Gardien p. 100).` };
  if (!contre) return { contre: null, malus: 0, details: [] };
  if (mode !== 'rendre') return { erreur: 'La contre-manœuvre remplace « Rendre les coups ».' };
  const lu = lireBut(contre);
  if (lu.erreur) return { erreur: `Contre-manœuvre : ${lu.erreur}` };
  const malus = malusDeCarrure(c, a);
  if (malus === null) return { erreur: `${c.nom} ne peut pas répondre par une manœuvre : carrure inférieure de 3 points ou plus à celle de ${a.nom} (Gardien p. 94).` };
  // La contre-manœuvre vise l'attaquant : on ne se libère que de celui qui tient, on n'arrache que ce qu'il tient en main.
  if (lu.objectif.but === 'liberer') {
    const refus = refusLiberer(state, c, a.id);
    if (refus) return { erreur: `Contre-manœuvre : ${refus}` };
  }
  if (lu.objectif.but === 'desarmer') {
    const visee = viseeDeDesarmement(state, a, lu.objectif.armeVisee);
    if (visee.erreur) return { erreur: `Contre-manœuvre : ${visee.erreur}` };
    lu.objectif.armeVisee = visee.cle;
  }
  return { contre: lu.objectif, malus, details: [`contre-manœuvre : ${libelleBut(lu.objectif)}${malus ? ` (${malus} dé(s) malus de carrure)` : ''}`] };
}

const memeCote = (x, y) => (['pj', 'allie'].includes(x.camp) ? ['pj', 'allie'].includes(y.camp) : x.camp === y.camp);

// Désavantages durables : `desavantage` est `{ type, source }` quand une seule source en a posé un, la liste de ces objets quand
// plusieurs prises en ont posé chacune un (une rencontre enregistrée avant n'a que l'objet). Une source n'en pose qu'un par victime.
export const desavantagesDe = p => [].concat(p?.desavantage ?? []);
const ecrireDesavantages = (state, id, liste) => (liste.length ? maj(state, id, { desavantage: liste.length === 1 ? liste[0] : liste }) : sansCles(state, id, ['desavantage']));

/** Désavantages durables posés par des manœuvres : 1 dé malus aux actions de la victime par désavantage, ou 1 dé bonus aux alliés de celui qui l'a posé contre elle (p. 94). */
function desavantagesDeAttaque(state, a, c) {
  const r = { bonus: 0, malus: 0, details: [] };
  const malus = desavantagesDe(a).filter(d => d.type === 'malus').length;
  if (malus) { r.malus = malus; r.details.push(malus > 1 ? `${malus} désavantages durables : ${malus} dés malus` : 'désavantage durable : 1 dé malus'); }
  const bonus = desavantagesDe(c).filter(d => d.type === 'bonus' && participant(state, d.source) && memeCote(participant(state, d.source), a)).length;
  if (bonus) { r.bonus = bonus; r.details.push(bonus > 1 ? `${bonus} désavantages durables de la cible : ${bonus} dés bonus` : 'désavantage durable de la cible : 1 dé bonus'); }
  return r;
}

const sansCles = (state, id, cles) => ({ ...state, participants: state.participants.map(p => {
  if (p.id !== id) return p;
  const copie = { ...p };
  for (const cle of cles) delete copie[cle];
  return copie;
}) });

const malusDurable = p => desavantagesDe(p).filter(d => d.type === 'malus').length;
const TEXTE_DEFENSE_DURABLE = 'désavantage durable : 1 dé malus à sa défense (Gardien p. 94 et 99)';
const entierPositif = n => Math.max(0, Math.floor(Number(n) || 0));

// Prises : `saisiPar` est l'identifiant de celui qui tient, ou la liste des identifiants quand ils sont plusieurs (une rencontre
// enregistrée avant n'a que l'identifiant) ; la marque « Entravé ou saisi » reste tant que quelqu'un tient.
const tenants = p => [].concat(p?.saisiPar ?? []);
const ecrireTenants = (state, id, ids) => (ids.length ? maj(state, id, { saisiPar: ids.length === 1 ? ids[0] : ids }) : sansCles(state, id, ['saisiPar']));

const estDeLaPrise = (d, tenantId) => d.source === tenantId && d.prise !== false;

/** Une prise tombe : le lien, le désavantage né de cette prise et, quand plus personne ne tient, la marque (p. 94). */
function retirerPrise(state, victimeId, tenantId) {
  const v = participant(state, victimeId);
  const restants = tenants(v).filter(t => t !== tenantId);
  let s = ecrireTenants(state, victimeId, restants);
  if (desavantagesDe(v).some(d => estDeLaPrise(d, tenantId))) s = ecrireDesavantages(s, victimeId, desavantagesDe(v).filter(d => !estDeLaPrise(d, tenantId)));
  return restants.length ? s : maj(s, victimeId, { marques: (v.marques ?? []).filter(m => m !== 'entangled') });
}

/** Les prises de celui qui tenait tombent : il est hors d'état ou gravement blessé, ou renvoyé (p. 94). */
function lacherPrises(state, tenantId, raison) {
  let s = state;
  for (const p of state.participants.filter(x => tenants(x).includes(tenantId))) {
    s = retirerPrise(s, p.id, tenantId);
    const restants = tenants(p).filter(t => t !== tenantId).map(t => participant(state, t).nom);
    s = noter(s, `${participant(state, tenantId).nom} lâche sa prise sur ${p.nom} (${raison}) : ${restants.length ? `${p.nom} reste tenu par ${restants.join(' et ')}` : `${p.nom} est libre`} (Gardien p. 94).`, 'resultat');
  }
  return s;
}

/** On ne se libère que de celui qui tient. Une marque posée à la main, sans prise enregistrée, laisse le Gardien dire qui tient. */
function refusLiberer(state, p, tenantId) {
  const t = tenants(p), nom = id => participant(state, id)?.nom ?? id;
  if (t.length) return t.includes(tenantId) ? null : `${p.nom} est tenu par ${t.map(nom).join(' et ')}, pas par ${nom(tenantId)} : on ne se libère que de celui qui tient (Gardien p. 94).`;
  return (p.marques ?? []).includes('entangled') ? null : `${p.nom} n’est tenu par personne : il n’y a pas de prise dont se libérer (Gardien p. 94).`;
}

// Armes tenues en main : seules elles s'arrachent (p. 94). Poings, griffes, morsures et attaques naturelles ne se lâchent pas.
const estNaturelle = (arme, porteur) => Boolean(arme) && (arme.id === 'poing' || arme.categorie === 'Mains nues' || arme.categorie === 'Créatures'
  || (!arme.categorie && porteur?.kind === 'CREATURE')) && arme.type !== 'feu';
const armesTenues = (state, p) => [['melee', p.armeMelee], ['tir', p.armeTir]]
  .filter(([, id]) => armeDe(state, id) && !estNaturelle(armeDe(state, id), p)).map(([cle, armeId]) => ({ cle, armeId }));
const nomDeCle = cle => (cle === 'tir' ? 'd’arme à feu' : 'd’arme de mêlée');

/** L'arme qu'une manœuvre « désarmer » vise chez `v` : `{ cle: 'melee' | 'tir' }`, ou `{ erreur }` s'il n'y a rien à arracher ou un choix à faire. */
function viseeDeDesarmement(state, v, armeVisee = null) {
  const tenues = armesTenues(state, v);
  if (!tenues.length) return { erreur: `${v.nom} ne tient aucune arme en main : on n’arrache ni un poing, ni une griffe, ni une morsure (Gardien p. 94). Pour un autre objet, le but « autre ».` };
  if (armeVisee) {
    return tenues.some(t => t.cle === armeVisee) ? { cle: armeVisee } : { erreur: `${v.nom} ne tient pas ${nomDeCle(armeVisee)} : il tient ${tenues.map(t => armeDe(state, t.armeId).nom).join(' et ')}.` };
  }
  if (tenues.length > 1) return { erreur: `${v.nom} tient plusieurs armes (${tenues.map(t => armeDe(state, t.armeId).nom).join(', ')}) : choisissez celle que la manœuvre vise.` };
  return { cle: tenues[0].cle };
}

/** Ce qu'une manœuvre « désarmer » peut arracher à ce participant : `[{ cle: 'melee' | 'tir', nom }]`, vide s'il ne tient rien (p. 94). */
export const armesDesarmables = (state, id) => armesTenues(state, participant(state, id) ?? {}).map(t => ({ cle: t.cle, nom: armeDe(state, t.armeId).nom }));
/** Les identifiants de ceux qui tiennent ce participant (`saisiPar` : un identifiant, ou la liste). */
export const tenantsDe = (state, id) => tenants(participant(state, id));

/** Au poing : un désarmé retombe sur le coup de poing (1D3, Gardien p. 92), ajouté aux armes de la rencontre s'il n'y est pas. */
const avecMainsNues = state => (state.armes.poing ? state : { ...state, armes: { ...state.armes, poing: clone(ARMES_DEPART.poing) } });

/**
 * Le porteur lâche son arme `cle` ('melee' | 'tir') : elle tombe au sol avec ses munitions, sa panne (enrayée, fondue) ; il se bat
 * ensuite à mains nues, sans arme à feu prête (plus de +50 en DEX, p. 100). Sans effet sur une arme naturelle.
 */
function lacherArme(state, porteurId, cle) {
  const p = participant(state, porteurId);
  const armeId = cle === 'tir' ? p.armeTir : p.armeMelee;
  if (!armeDe(state, armeId) || estNaturelle(armeDe(state, armeId), p)) return state;
  const enrayee = (p.armesEnrayees ?? []).includes(armeId), fondue = (p.armesFondues ?? []).includes(armeId);
  const sans = liste => liste.filter(x => x !== armeId);
  const objet = { armeId, de: porteurId, ...(cle === 'tir' ? { munitions: p.munitions } : {}), ...(enrayee ? { enrayee: true } : {}), ...(fondue ? { fondue: true } : {}) };
  const changement = { ...(cle === 'tir' ? { armeTir: null, munitions: 0, armeFeuPrete: false, ...(p.vise ? { vise: null } : {}), ...(p.rechargement ? { rechargement: null } : {}), ...(p.rechargeFinie ? { rechargeFinie: null } : {}) } : { armeMelee: 'poing' }),
    ...(p.armesEnrayees ? { armesEnrayees: sans(p.armesEnrayees) } : {}), ...(p.armesFondues ? { armesFondues: sans(p.armesFondues) } : {}),
    ...(p.reparation?.armeId === armeId ? { reparation: null } : {}) };
  const s = { ...maj(state, porteurId, changement), auSol: [...(state.auSol ?? []), objet] };
  return cle === 'melee' ? avecMainsNues(s) : s;
}

/**
 * Manœuvre de mêlée (Gardien p. 94-95). `but` obligatoire (BUTS_MANOEUVRE ; `butTexte` pour « autre »), `competence` au choix du Gardien
 * (Corps à corps par défaut), `mode` : la réaction de la cible (esquiver, rendre, ou surprise p. 95). Carrure : 1 dé malus par point en
 * moins (2 au plus), impossible à 3 points. `desavantage` : 'malus' | 'bonus', durable, choisi par le Gardien. `contre` : manœuvre de la
 * cible qui gagne en rendant les coups, au lieu de dégâts. Les effets sont posés à la résolution (`resoudreEnAttente`).
 * `bonus`, `malus` : dés du Gardien pour l'attaquant (p. 99 en accorde un) ; `bonusCible`, `malusCible` : pour la défense de la cible.
 */
export function manoeuvrer(state, { attaquantId, cibleId, but, butTexte = '', competence = 'Corps à corps', mode = 'esquiver', contre = null,
  desavantage = null, armeVisee = null, bonus = 0, malus = 0, bonusCible = 0, malusCible = 0 }, des) {
  const refus = refuserSiEgalite(state) ?? refuserSiCouvert(state, attaquantId);
  if (refus) return refus;
  const a = participant(state, attaquantId), c = participant(state, cibleId);
  if (!a || !c || a.id === c.id) return noter(state, 'Une manœuvre a besoin de deux participants différents.', 'erreur');
  const lu = lireBut({ but, butTexte, desavantage, armeVisee });
  if (lu.erreur) return noter(state, lu.erreur, 'erreur');
  if (but === 'liberer') {
    const refusPrise = refusLiberer(state, a, c.id);
    if (refusPrise) return noter(state, refusPrise, 'erreur');
  }
  if (but === 'desarmer') {
    const visee = viseeDeDesarmement(state, c, armeVisee);
    if (visee.erreur) return noter(state, visee.erreur, 'erreur');
    lu.objectif.armeVisee = visee.cle;
  }
  if (!REACTIONS_MANOEUVRE.includes(mode)) return noter(state, `Réaction inconnue : ${mode}.`, 'erreur');
  if (!Number.isFinite(a.competences[competence])) return noter(state, `${a.nom} n’a pas de valeur pour « ${competence} ».`, 'erreur');
  const carrure = malusDeCarrure(a, c);
  if (carrure === null) return noter(state, `Manœuvre impossible : ${c.nom} a une carrure supérieure de 3 points ou plus à celle de ${a.nom} (Gardien p. 94).`, 'erreur');
  const sansDefense = MODES_SANS_DEFENSE.includes(mode);
  if (c.etourdi && !sansDefense) return noter(state, `${c.nom} est étourdi et ne peut plus agir : il ne peut ni esquiver, ni rendre les coups, ni répondre par une manœuvre ; choisissez « Ne réagit pas » (Gardien p. 95 et 404).`, 'erreur');
  const competenceDefense = mode === 'esquiver' ? 'Esquive' : 'Corps à corps';
  if (!sansDefense && !Number.isFinite(c.competences[competenceDefense])) return noter(state, `${c.nom} n’a pas de valeur pour « ${competenceDefense} ».`, 'erreur');
  if (mode === 'rendre' && !contre && !armeDe(state, c.armeMelee)) return noter(state, `${c.nom} n’a pas d’arme de mêlée pour rendre les coups : choisir Esquiver, la contre-manœuvre ou une défense sans réaction.`, 'erreur');
  const reponse = preparerReponse(state, a, c, mode, contre);
  if (reponse.erreur) return noter(state, reponse.erreur, 'erreur');
  const surnombre = desBonusSurnombre({ defensesFaites: c.defensesRound, defensesParRound: c.attaquesParRound ?? 1 });
  const surprise = mode === 'surpriseBonus' ? 1 : 0;
  const desav = desavantagesDeAttaque(state, a, c);
  const libres = { bonus: entierPositif(bonus), malus: entierPositif(malus), bonusCible: sansDefense ? 0 : entierPositif(bonusCible), malusCible: sansDefense ? 0 : entierPositif(malusCible) };
  const attaque = { ...jetTest(des, { valeur: a.competences[competence], bonus: libres.bonus + surnombre + surprise + desav.bonus, malus: libres.malus + carrure + desav.malus }), competence };
  let defense = null;
  if (!sansDefense) defense = { ...jetTest(des, { valeur: c.competences[competenceDefense], bonus: libres.bonusCible, malus: reponse.malus + malusDurable(c) + libres.malusCible }), competence: competenceDefense };
  const armeDef = mode === 'rendre' && !reponse.contre ? armeDe(state, c.armeMelee) : null;
  const panneDefense = Boolean(defense && armeDef && Number.isInteger(armeDef.panne) && defense.jet >= armeDef.panne);
  let s = compterAttaque(perdreVisee(state, attaquantId), attaquantId);
  if (mode === 'rendre') s = perdreVisee(s, cibleId);
  s = maj(s, cibleId, { defensesRound: c.defensesRound + (sansDefense ? 0 : 1) });
  const precisions = [surnombre && 'surnombre : +1 dé bonus', carrure && `carrure inférieure : ${carrure} dé(s) malus (p. 94)`, REACTION[mode],
    ...desav.details, !sansDefense && malusDurable(c) && TEXTE_DEFENSE_DURABLE, ...reponse.details,
    libres.bonus && `${libres.bonus} dé(s) bonus du Gardien`, libres.malus && `${libres.malus} dé(s) malus du Gardien`,
    libres.bonusCible && `${libres.bonusCible} dé(s) bonus du Gardien à la cible`, libres.malusCible && `${libres.malusCible} dé(s) malus du Gardien à la cible`].filter(Boolean);
  s = noter(s, `${a.nom} tente une manœuvre contre ${c.nom} : ${libelleBut(lu.objectif)} (${competence})${precisions.length ? ` — ${precisions.join(' ; ')}` : ''}.`, 'action');
  if (but === 'desarmer' && ['sansReaction', 'surpriseAuto'].includes(mode)) {
    s = noter(s, 'Arracher une arme des mains de son adversaire ne devrait recevoir qu’un dé bonus (Gardien p. 95) : le Gardien peut préférer « Surprise : 1 dé bonus ».', 'alerte');
  }
  s = noter(s, decrireTest(a.nom, competence, attaque));
  if (defense) s = noter(s, decrireTest(c.nom, `${mode === 'rendre' ? 'Rendre les coups' : 'Esquiver'} (${competenceDefense})`, defense));
  if (panneDefense) s = noter(s, `PANNE : ${String(defense.jet).padStart(2, '0')} atteint le seuil ${armeDef.panne} de ${armeDef.nom} : la riposte échoue, la Chance ne l’annule pas (Gardien p. 87, 102 et 404).`, 'alerte');
  if (armeDef?.tronconneuse && defense.niveau === NIVEAU.MALADRESSE) s = noter(s, RAPPEL_MALADRESSE_TRONCONNEUSE, 'alerte');
  return { ...s, enAttente: { type: 'manoeuvre', attaquantId, cibleId, mode, attaque, defense, chance: [], objectif: lu.objectif, ...(panneDefense ? { panneDefense: true } : {}), ...(reponse.contre ? { contre: reponse.contre } : {}) } };
}

/**
 * Se libérer d'une prise (p. 94) : manœuvre de la victime contre celui qui la tient (`cibleId` si le Gardien a posé la marque à la
 * main, sans prise enregistrée). Le livre : sans cela, elle reste prisonnière jusqu'à ce que l'autre lâche, soit hors d'état ou blessé grave.
 */
export function seLiberer(state, { id, cibleId = null, ...reste } = {}, des) {
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  const t = tenants(p);
  const tenant = cibleId ?? (t.length === 1 ? t[0] : null);
  if (!tenant) {
    return noter(state, t.length > 1 ? `${p.nom} est tenu par plusieurs personnes (${t.map(x => participant(state, x)?.nom ?? x).join(', ')}) : choisissez celle dont il se libère.`
      : `${p.nom} n’est tenu par personne dans la rencontre : choisissez qui le tient.`, 'erreur');
  }
  return manoeuvrer(state, { ...reste, attaquantId: id, cibleId: tenant, but: 'liberer' }, des);
}

/** Celui qui tient relâche sa prise sur `cibleId` quand il le veut (p. 94) ; les autres prises sur la même cible restent. */
export function lacher(state, { id, cibleId } = {}) {
  const refus = refuserSiAttente(state) ?? refuserSiSerie(state, id);
  if (refus) return refus;
  const p = participant(state, id), v = participant(state, cibleId);
  if (!p || !v) return noter(state, `Participant introuvable : ${!p ? id : cibleId}.`, 'erreur');
  if (!tenants(v).includes(id)) return noter(state, `${p.nom} ne tient pas ${v.nom}.`, 'erreur');
  const restants = tenants(v).filter(t => t !== id).map(t => participant(state, t)?.nom ?? t);
  return noter(retirerPrise(state, cibleId, id), `${p.nom} relâche ${v.nom} (Gardien p. 94)${restants.length ? ` : ${v.nom} reste tenu par ${restants.join(' et ')}` : ''}.`, 'action');
}

/** Issue d'une manœuvre en attente : réussie, ou la cible l'emporte en rendant les coups (dégâts, ou contre-manœuvre). */
export function issueManoeuvre(e) {
  const r = resoudreMelee({ attaque: e.attaque, defense: e.defense, mode: e.mode, panne: e.panne === true, panneDefense: e.panneDefense === true });
  const riposte = r.touche === 'attaquant';
  return { reussie: r.touche === 'defenseur', riposte, contre: riposte && Boolean(e.contre), niveauDegats: r.niveauDegats };
}

function resoudreManoeuvre(state, e, des) {
  const a = participant(state, e.attaquantId), c = participant(state, e.cibleId), i = issueManoeuvre(e);
  let s = state;
  if (e.panneDefense && armeDe(s, c.armeMelee)) {
    s = noter(s, textePanneMelee(armeDe(s, c.armeMelee)), 'resultat');
  }
  if (i.reussie) {
    s = noter(s, `${a.nom} réussit sa manœuvre (${libelleBut(e.objectif)}) contre ${c.nom}.`, 'resultat');
    return appliquerManoeuvre(s, { auteurId: a.id, cibleId: c.id, ...e.objectif });
  }
  if (i.contre) {
    s = noter(s, `${c.nom} fait échouer la manœuvre de ${a.nom} et répond par la sienne (${libelleBut(e.contre)}) : pas de dégâts.`, 'resultat');
    return appliquerManoeuvre(s, { auteurId: c.id, cibleId: a.id, ...e.contre });
  }
  if (i.riposte) {
    s = noter(s, `${c.nom} rend les coups, la manœuvre de ${a.nom} échoue et ${c.nom} le touche !`, 'resultat');
    return infligerDegats(s, { auteurId: c.id, cibleId: a.id, arme: armeDe(s, c.armeMelee), niveau: i.niveauDegats, issue: 'hit', choix: { dureeEtourd: e.dureeEtourd, sansEffet: e.sansEffet === true } }, des);
  }
  return noter(s, e.mode === 'esquiver' ? `${c.nom} esquive : la manœuvre de ${a.nom} échoue.` : `La manœuvre de ${a.nom} échoue (personne ne touche).`, 'resultat');
}

/**
 * Effets d'une manœuvre réussie : les marques que le MJ pose aussi à la main (À terre, Entravé ou saisi), l'arme lâchée posée au sol
 * (`auSol`, `ramasserArme`), le désavantage durable choisi. Aucun dégât ; pousser ne chiffre rien (une chute se juge à part).
 */
function appliquerManoeuvre(state, { auteurId, cibleId, but, butTexte = '', desavantage = null, armeVisee = null }) {
  const auteur = participant(state, auteurId), v = participant(state, cibleId);
  const marques = v.marques ?? [];
  const avec = m => (marques.includes(m) ? marques : [...marques, m]);
  let s = state;
  if (but === 'desarmer') {
    // Ce qui se tient en main au moment de la réussite : l'état a pu changer depuis le jet (Chance, ramassage).
    const visee = viseeDeDesarmement(s, v, armeVisee);
    if (visee.erreur) s = noter(s, `${visee.erreur} Rien ne tombe.`);
    else {
      const arme = armeDe(s, visee.cle === 'tir' ? v.armeTir : v.armeMelee);
      s = lacherArme(s, v.id, visee.cle);
      s = noter(s, `${v.nom} lâche ${arme.nom} : elle est au sol, n’importe qui peut la ramasser.${visee.cle === 'melee' ? ` Il se bat désormais à mains nues (coup de poing, 1D3, Gardien p. 92).` : ''}`);
    }
  } else if (but === 'saisir') {
    s = noter(ecrireTenants(maj(s, v.id, { marques: avec('entangled') }), v.id, [...new Set([...tenants(v), auteur.id])]), `${v.nom} est saisi par ${auteur.nom} (Entravé ou saisi) : il reste prisonnier tant que l’autre ne lâche pas, n’est pas hors d’état ou gravement blessé, ou qu’il ne se libère pas (Gardien p. 94).`);
  } else if (but === 'terre') {
    s = noter(maj(s, v.id, { marques: avec('prone') }), `${v.nom} est mis à terre.`);
  } else if (but === 'pousser') {
    s = noter(s, `${v.nom} est poussé : le Gardien juge les dégâts d’une chute selon la fiction (Gardien p. 94).`);
  } else if (but === 'liberer') {
    // La victime est l'auteur : il se dégage de celui qu'il visait ; les autres prises, s'il y en a, restent.
    s = retirerPrise(s, auteur.id, v.id);
    const restants = tenants(participant(s, auteur.id)).map(t => participant(s, t).nom);
    s = noter(s, `${auteur.nom} se libère de la prise de ${v.nom}${restants.length ? ` ; ${restants.join(' et ')} le tient encore` : ''}.`);
  } else {
    s = noter(s, `${auteur.nom} atteint son but : ${butTexte} (le Gardien applique la suite).`);
  }
  if (desavantage && but !== 'liberer') {
    const deLaPrise = but === 'saisir';
    const memeOrigine = d => d.source === auteur.id && (d.prise !== false) === deLaPrise;
    const entree = deLaPrise ? { type: desavantage, source: auteur.id } : { type: desavantage, source: auteur.id, prise: false };
    const cible = participant(s, v.id);
    s = noter(ecrireDesavantages(s, v.id, [...desavantagesDe(cible).filter(d => !memeOrigine(d)), entree]),
      `Désavantage durable sur ${v.nom} : ${DESAVANTAGES[desavantage]}. Le Gardien le retire quand la situation change.`);
  }
  return s;
}

/** Le Gardien retire un désavantage durable (le livre ne dit pas quand il prend fin). */
export function retirerDesavantage(state, { id } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p?.desavantage) return noter(state, `${p?.nom ?? id} n’a aucun désavantage durable.`, 'erreur');
  return noter(sansCles(state, id, ['desavantage']), `Le désavantage durable de ${p.nom} est retiré.`);
}

/**
 * Ramasse une arme lâchée (`auSol[rang]`) : elle prend la place de l'arme tenue (mêlée ou à feu selon son type) ; celle-ci tombe au
 * sol à son tour, avec ses munitions et sa panne, sauf un poing ou une griffe. Munitions, arme enrayée ou fondue suivent l'arme
 * ramassée. Refusé à celui qui a plongé à couvert (p. 100) ; pour quelqu'un de saisi, le livre ne dit rien : le Gardien est prévenu.
 */
export function ramasserArme(state, { id, rang = 0 } = {}) {
  const refus = refuserSiAttente(state) ?? refuserSiSerie(state, id);
  if (refus) return refus;
  const p = participant(state, id);
  const objet = (state.auSol ?? [])[rang];
  if (!p || !objet) return noter(state, 'Aucune arme à ramasser.', 'erreur');
  if (!peutAgir(p)) return noter(state, `${p.nom} ne peut pas agir.`, 'erreur');
  if (attaquePerdue(state, id)) return noter(state, `${p.nom} a plongé à couvert : il perd son attaque et ne peut qu’esquiver, il ne ramasse rien (Gardien p. 100).`, 'erreur');
  const arme = armeDe(state, objet.armeId);
  const feu = arme.type === 'feu';
  const cle = feu ? 'tir' : 'melee';
  const retiree = { ...state, auSol: state.auSol.filter((_, i) => i !== rang) };
  const apresLacher = lacherArme(retiree, id, cle);
  const tombee = apresLacher.auSol.length > retiree.auSol.length ? armeDe(state, apresLacher.auSol.at(-1).armeId) : null;
  const q = participant(apresLacher, id);
  const ajoute = (liste, drapeau) => (drapeau ? { [liste]: [...new Set([...(q[liste] ?? []), arme.id])] } : {});
  let s = maj(apresLacher, id, { ...(feu ? { armeTir: arme.id, munitions: objet.munitions ?? 0 } : { armeMelee: arme.id }),
    ...ajoute('armesEnrayees', objet.enrayee), ...ajoute('armesFondues', objet.fondue) });
  s = noter(s, `${p.nom} ramasse ${arme.nom}${tombee ? ` et lâche ${tombee.nom} qu’il tenait` : ''}.`, 'action');
  s = agir(perdreVisee(s, id), id);
  const tenus = tenants(p).map(t => participant(state, t)?.nom ?? t);
  return tenus.length ? noter(s, `${p.nom} est saisi par ${tenus.join(' et ')} : le livre ne dit pas qu’il puisse ramasser une arme, le Gardien juge (Gardien p. 94).`, 'alerte') : s;
}

// ---------------------------------------------------------------------------
// Tir
// ---------------------------------------------------------------------------

/** Nombre signé écrit avec le vrai signe moins (« −2 »). */
const signe = n => (n < 0 ? `−${-n}` : String(n));

/**
 * Modificateurs du tir que le livre tire de la situation (Gardien p. 100), en dés bonus ou malus, avec leur ligne de journal :
 * - visée : un dé bonus si le tireur a visé au round précédent (`viser`) sans se déplacer depuis (case `deplace` : l'outil ne
 *   suit pas les déplacements) ; les dégâts subis et toute autre action l'ont déjà effacée ;
 * - taille de la cible : carrure −2 ou moins, un dé malus ; 4 ou plus, un dé bonus (carrure déjà calculée) ;
 * - cible rapide : un dé malus si le MJ dit la cible lancée à pleine vitesse (`cibleRapide`) et que son MVT vaut au moins 8.
 */
function modificateursDuTir(state, t, c, { deplace = false, cibleRapide = false }) {
  const mods = { bonus: 0, malus: 0, details: [] };
  if (t.vise) {
    const aTemps = t.vise.round === state.round - 1;
    if (aTemps && !deplace) { mods.bonus++; mods.details.push('visée au round précédent : 1 dé bonus (Gardien p. 100)'); }
    else if (aTemps) mods.details.push('s’est déplacé depuis sa visée : avantage perdu (Gardien p. 100)');
  }
  const carrure = Number(c.carrure) || 0;
  if (carrure <= -2) { mods.malus++; mods.details.push(`cible de carrure ${signe(carrure)} : 1 dé malus`); }
  if (carrure >= 4) { mods.bonus++; mods.details.push(`cible de carrure ${carrure} : 1 dé bonus`); }
  if (cibleRapide) {
    const mvt = Number(c.mvt) || 0;
    if (mvt >= 8) { mods.malus++; mods.details.push(`cible à pleine vitesse (MVT ${mvt}) : 1 dé malus`); }
    else mods.details.push(`cible à pleine vitesse mais MVT ${mvt} : pas de dé malus (il faut 8 ou plus)`);
  }
  return mods;
}

/** Allié du tireur que touche une maladresse en tirant dans la mêlée : celui de plus basse Chance (Gardien p. 101), le MJ confirme. */
function allieDePlusBasseChance(state, t, c) {
  const chance = p => (Number.isFinite(p.chance) ? p.chance : Infinity);
  const allies = state.participants.filter(p => enJeu(p) && p.id !== t.id && p.id !== c.id && p.camp === t.camp);
  return allies.reduce((min, p) => (min === null || chance(p) < chance(min) ? p : min), null)?.id ?? null;
}

/**
 * Tir. Champs facultatifs de l'arme (absents, le tir est celui de toute arme à feu) : `parCharge` (le tireur choisit
 * `charges`, chacune retirée des munitions et comptant les dés de l'arme), `fonte` (risque de fonte au-delà de
 * `auDela` charges, un 1D100 jeté après le tir), `parTranche` (portée par tranches, `preparerTirParTranches`),
 * `usagesParRound` (arme à foudre : une fois par round, Gardien p. 295). Une arme fondue ne tire plus.
 * `natures` : ce que le MJ ajoute à ce coup (balles d'argent…). `bonus`, `malus` : dés libres du MJ ; `deplace`, `cibleRapide` :
 * voir `modificateursDuTir`. `foulee` : une balle placée dans la chambre et tirée dans le même round, pour un dé malus (p. 100) ;
 * elle est chargée puis tirée, les munitions ne bougent pas. Une maladresse en tirant dans la mêlée note l'allié touché (`allieTouche`, modifiable par
 * `choisirEnAttente`).
 * Pendant une série de tirs du même tireur (`annoncerTirs`, lot 6), joue le test suivant de la série (`tirerEnSerie`) : `balles` (salve du tir
 * automatique), `metres` (distance depuis la cible précédente, balles perdues). Sans série, une arme `autoSeul` ne tire pas.
 */
export function tirer(state, { tireurId, cibleId, distance, couvert = false, dansMelee = false, bonus = 0, malus = 0, charges = 1, natures = [],
  deplace = false, cibleRapide = false, munition = null, difficulteTranche = null, plonge = false, foulee = false, portee: porteeDonnee = null,
  balles = null, metres = null }, des) {
  const refus = refuserSiEgalite(state) ?? refuserSiCouvertSeul(state, tireurId);
  if (refus) return refus;
  const t = participant(state, tireurId), c = participant(state, cibleId);
  const arme = armeDe(state, t.armeTir);
  if (!arme) return noter(state, `${t.nom} n’a pas d’arme à feu.`, 'erreur');
  const serie = state.serieTir?.tireurId === tireurId ? state.serieTir : null;
  if (serie) {
    if (serie.armeId !== arme.id) return noter(state, `${t.nom} n’a plus en main l’arme de sa série de tirs : arrêtez d’abord la série.`, 'erreur');
    if (foulee) return noter(state, 'Pas de balle chargée et tirée dans la foulée pendant une série de tirs : la série tire ce qui est au chargeur.', 'erreur');
    if (!c) return noter(state, `Cible introuvable : ${cibleId}.`, 'erreur');
  } else if (arme.autoSeul) {
    return noter(state, `${arme.nom} ne tire qu’en automatique (Gardien p. 101) : annoncez d’abord le nombre de balles (« Annoncer des tirs »).`, 'erreur');
  }
  // Compétence du test : celle de l'arme au coup par coup, celle de la rafale et de l'automatique sinon (fusil d'assaut : Mitraillettes, note 8 p. 408).
  const competence = serie && serie.mode !== 'multiple' ? (arme.competenceAuto || arme.competence) : arme.competence;
  if ((t.armesFondues ?? []).includes(arme.id)) return noter(state, `${arme.nom} de ${t.nom} a fondu : elle est inutilisable.`, 'erreur');
  if ((t.armesEnrayees ?? []).includes(arme.id)) return noter(state, `${arme.nom} de ${t.nom} est enrayée : il faut d’abord la réparer (Gardien p. 102).`, 'erreur');
  if (arme.surPlace) return noter(state, `${arme.nom} est un engin posé : pas de jet d’attaque, utilisez « Faire exploser » (Gardien p. 59 et 404).`, 'erreur');
  // Portée de base : celle de l'arme, ou celle que le Gardien donne quand le livre l'écrit « FOR/3 m » sans l'expliquer (p. 405).
  const porteeBase = Number(porteeDonnee) > 0 ? Number(porteeDonnee) : arme.portee;
  if (!(porteeBase > 0)) return noter(state, `${arme.nom} : portée « ${arme.porteeTexte ?? '?'} » au livre, qu’il n’explique pas (le Lancer vaut FOR mètres, p. 60) : donnez la portée de base en mètres.`, 'erreur');
  const mods = modificateursDuTir(state, t, c, { deplace, cibleRapide });
  // Cible plongée à couvert (Gardien p. 100) : 1 dé malus ; le livre ne dit pas combien de temps, le MJ garde ou retire la case à chaque tir.
  if (plonge) { mods.malus += 1; mods.details.push('cible plongée à couvert : 1 dé malus (Gardien p. 100)'); }
  const desav = desavantagesDeAttaque(state, t, c);
  mods.bonus += desav.bonus; mods.malus += desav.malus; mods.details.push(...desav.details);
  const libres = { bonus: Math.max(0, Math.floor(Number(bonus) || 0)), malus: Math.max(0, Math.floor(Number(malus) || 0)) };
  bonus = libres.bonus + mods.bonus;
  malus = libres.malus + mods.malus;
  const usages = t.usagesRound?.[arme.id] ?? 0;
  if (arme.usagesParRound && usages >= arme.usagesParRound) {
    return noter(state, `${t.nom} ne peut se servir de ${arme.nom} qu’${arme.usagesParRound === 1 ? 'une fois' : `${arme.usagesParRound} fois`} par round.`, 'erreur');
  }
  const n = arme.parCharge ? Number(charges) : 1;
  if (!Number.isInteger(n) || n < 1) return noter(state, 'Le nombre de charges est un entier d’au moins 1.', 'erreur');
  if (t.vise?.round === state.round) return noter(state, `${t.nom} a passé son round à viser : le tir a lieu au round suivant (Gardien p. 100 et 104).`, 'erreur');
  if (state.round > 0 && t.rechargeFinie?.armeId === arme.id && t.rechargeFinie.round === state.round) {
    return noter(state, `${t.nom} a passé ce round entier à charger ${arme.nom} : le tir aura lieu au round suivant (${arme.rechargeRounds >= 1 ? `cadence 1/${arme.rechargeRounds + 1}, Gardien p. 404` : 'Gardien p. 100'}).`, 'erreur');
  }
  // Une balle chargée et tirée dans la foulée (p. 100) : réservée à l'arme qui a de la place et ne veut pas des rounds entiers de sa cadence (p. 404).
  if (foulee) {
    if (arme.tirSansRecharge || arme.rechargeRounds >= 1) return noter(state, `${arme.nom} a une cadence fractionnaire : il faut des rounds entiers pour la charger (Gardien p. 404).`, 'erreur');
    if (arme.parCharge || arme.rechargeComplete) return noter(state, `${arme.nom} fonctionne par batterie de charges, pas par balle dans une chambre : « une balle et tir dans la foulée » ne s’y applique pas (Gardien p. 100 et 295).`, 'erreur');
    if (t.munitions >= arme.capacite) return noter(state, `${arme.nom} a déjà le chargeur plein (${t.munitions}/${arme.capacite}) : tirez simplement.`, 'erreur');
    if (n > 1) return noter(state, 'Une seule charge peut être placée et tirée dans la foulée (Gardien p. 100).', 'erreur');
    malus += 1; mods.details.push('une balle chargée et tirée dans la foulée : 1 dé malus (Gardien p. 100)');
  }
  const dispo = t.munitions + (foulee ? 1 : 0);
  if (!arme.tirSansRecharge && dispo <= 0) return noter(state, `${t.nom} n’a plus de munitions.`, 'erreur');
  if (!arme.tirSansRecharge && n > dispo) return noter(state, `${t.nom} n’a que ${dispo} charge(s) (${n} demandées).`, 'erreur');
  const enSerie = serie ? preparerTestDeSerie(state, { serie, t, arme, cibleId, balles, metres, deplace, valeur: t.competences[competence] }) : null;
  if (enSerie?.erreur) return noter(state, enSerie.erreur, 'erreur');
  // Balles retirées du chargeur : la salve et les balles perdues entre deux cibles (Gardien p. 102), sinon les charges du tir.
  const consommees = enSerie ? enSerie.salve + enSerie.perdues : n;
  if (enSerie) {
    bonus += enSerie.bonus; malus += enSerie.malus; mods.details.push(...enSerie.details);
  }
  if (munition === 'balle' && !arme.ballePleine) return noter(state, `${arme.nom} ne tire pas de balles pleines.`, 'erreur');
  // Le coup tel qu'il part : balles pleines d'un fusil de chasse, ou tranche de portée de ses plombs (`armeDuCoup`).
  const coupArme = armeDuCoup({ ...arme, portee: porteeBase }, { munition });
  const plombs = Array.isArray(coupArme.tranches) && coupArme.tranches.length > 0;
  const avecLibres = p => ({ ...p, bonus: bonus + p.bonus, malus: malus + p.malus, malusDegats: 0 });
  const prep = arme.parTranche
    ? preparerTirParTranches({ distance, porteeBase, parTranche: arme.parTranche, dexTireur: t.carac.DEX, dansMelee, couvert, bonus, malus })
    : plombs ? avecLibres(preparerTirFusilDeChasse({ distance, tranches: coupArme.tranches, dexTireur: t.carac.DEX, dansMelee, couvert, difficulte: difficulteTranche }))
      : avecLibres(preparerTir({ distance, porteeBase: coupArme.portee, dexTireur: t.carac.DEX, dansMelee, couvert }));
  if (prep.horsPortee) {
    return noter(state, arme.parTranche ? `${c.nom} est hors de portée (${distance} m : trop de dés malus, même au plus difficile — Gardien p. 101).`
      : plombs ? `${c.nom} est hors de portée (${distance} m) : le livre ne donne les dégâts de ${arme.nom} que jusqu’à ${coupArme.tranches.at(-1).portee} m (Gardien p. 406).`
        : `${c.nom} est hors de portée (${distance} m, portée ${coupArme.portee} m ×4).`, 'erreur');
  }
  // Tir automatique (Gardien p. 101, exemple p. 106) : au-delà de deux dés malus nets, on reste à deux et la difficulté monte d'un cran par
  // dé en trop, depuis celle de la portée ; au-delà de critique, le tir est impossible.
  let difficulte = prep.difficulte, malusTest = prep.malus, tresLonguePortee = prep.tresLonguePortee;
  if (enSerie?.mode === 'auto') {
    const crans = Math.max(0, prep.malus - prep.bonus - DES_NETS_MAX);
    if (crans) {
      difficulte = difficulteMontee(prep.difficulte, crans);
      if (difficulte === null) return noter(state, `Tir impossible : ${crans} dé(s) malus au-delà de deux, la difficulté dépasserait « critique » (Gardien p. 101).`, 'erreur');
      malusTest = prep.malus - crans;
      mods.details.push(`${crans} dé(s) malus au-delà de deux : difficulté montée de ${crans} cran(s) (Gardien p. 101 et 106)`);
    }
  }
  // Une série jugée à difficulté extrême ou plus : dégâts extrêmes et empalement sur un critique seulement (p. 102 et 404).
  if (enSerie) tresLonguePortee = tresLonguePortee || DIFFICULTE[difficulte] >= NIVEAU.EXTREME;
  const tranche = plombs ? coupArme.tranches[prep.tranche] : null;
  const detailFusil = tranche && `portée ${LIBELLE_TRANCHES[prep.tranche] ?? prep.tranche + 1} (jusqu’à ${tranche.portee} m) : ${tranche.des}, plombs sans empalement`
    + (prep.choisie ? ', difficulté choisie par le Gardien (le livre ne la donne pas)' : ', difficulté proposée par défaut : le livre ne la donne pas, le Gardien peut la changer');
  if (!Number.isFinite(t.competences[competence])) return noter(state, `${t.nom} n’a pas de valeur pour « ${competence} ».`, 'erreur');
  const naturesCoup = naturesDuChoix(natures);
  const attaque = { ...jetTest(des, { valeur: t.competences[competence], difficulte, bonus: prep.bonus, malus: malusTest }),
    competence };
  const details = [`${distance} m`, `difficulté ${LIBELLE_DIFFICULTE[difficulte]}`, prep.boutPortant && 'bout portant',
    prep.tranches && `${prep.tranches} tranche(s) au-delà de ${porteeBase} m : −${prep.malusDegats} aux dégâts`, detailFusil,
    munition === 'balle' && `balles pleines : ${coupArme.des}, portée de base ${coupArme.portee} m (note 7 p. 408)`,
    dansMelee && 'tir dans la mêlée', couvert && 'cible à couvert', arme.parCharge && `${n} charge(s)`,
    naturesCoup.length && `coup ${libelleNatures(naturesCoup)}`, ...mods.details,
    libres.bonus && `${libres.bonus} dé(s) bonus du Gardien`, libres.malus && `${libres.malus} dé(s) malus du Gardien`].filter(Boolean).join(', ');
  // Une série compte UNE attaque, à l'annonce (`annoncerTirs`) ; ses tests n'en comptent pas d'autre.
  let s = enSerie ? state : compterAttaque(state, tireurId);
  s = maj(s, tireurId, { munitions: arme.tirSansRecharge ? t.munitions : dispo - consommees, armeFeuPrete: true, ...(t.vise ? { vise: null } : {}),
    ...(arme.usagesParRound ? { usagesRound: { ...(t.usagesRound ?? {}), [arme.id]: usages + 1 } } : {}) });
  if (enSerie) {
    s = { ...s, serieTir: { ...serie, tirees: serie.tirees + enSerie.salve, tests: serie.tests + 1, derniereCible: cibleId, vise: enSerie.viseApres } };
  }
  s = noter(s, `${t.nom} tire sur ${c.nom} (${arme.nom} ; ${details}).`, 'action');
  s = noter(s, decrireTest(t.nom, competence, attaque));
  // Test d'une série (lot 6) : l'attente le dit, et porte la salve d'une rafale ou d'un tir automatique.
  const champsSerie = enSerie ? { serie: true, ...(enSerie.mode !== 'multiple' ? { salve: { balles: enSerie.salve } } : {}) } : {};
  // Panne (Gardien p. 102 et 404) : jet retenu au seuil ou plus, le tir ne part pas, quel que soit le niveau ; la Chance n'y peut rien (p. 87).
  // Mauvais Œil (Gardien p. 259) : les armes à feu s'enrayent sur un jet de 75 et plus.
  const seuilPanne = t.mauvaisOeil && estArmeAFeu(arme) ? Math.min(arme.panne ?? 100, 75) : arme.panne;
  const panne = Number.isInteger(seuilPanne) && attaque.jet >= seuilPanne;
  if (panne) {
    const parMauvaisOeil = t.mauvaisOeil && estArmeAFeu(arme) && attaque.jet < (arme.panne ?? 101);
    s = noter(s, `PANNE : ${String(attaque.jet).padStart(2, '0')} atteint le seuil ${seuilPanne} de ${arme.nom}${parMauvaisOeil ? ' (Mauvais Œil, p. 259)' : ''} : le tir ne part pas (Gardien p. 102). La Chance ne l’annule pas (p. 87).`, 'alerte');
    // Le coup garde ce qui fait ses dégâts (charges, tranche, balle, natures) : « pire » peut encore toucher un allié (p. 102).
    return { ...s, enAttente: { type: 'tir', attaquantId: tireurId, cibleId, attaque, defense: null, chance: [], tresLonguePortee, couvert, panne: true, ...champsSerie,
      ...(arme.parCharge ? { charges: n } : {}), ...(prep.malusDegats ? { malusDegats: prep.malusDegats } : {}), ...(naturesCoup.length ? { natures: naturesCoup } : {}),
      ...(tranche ? { tranche: prep.tranche } : {}), ...(munition === 'balle' ? { munition } : {}),
      ...(dansMelee ? { dansMelee: true, ...(!(arme.rayon > 0) && attaque.niveau === NIVEAU.MALADRESSE ? { allieTouche: allieDePlusBasseChance(state, t, c) } : {}) } : {}) } };
  }
  // Fonte (Gardien p. 272 et 295) : le livre ne dit pas si le tir part avant ; il part, puis l'arme fond.
  const risque = risqueFonte({ fonte: arme.fonte, charges: n });
  let fonte = false;
  if (risque > 0) {
    const { jet } = des.d100(0);
    fonte = jet <= risque;
    s = noter(s, `Risque de fonte (${n} charges : ${risque} %) : ${String(jet).padStart(2, '0')} → ${fonte
      ? `${arme.nom} FOND. Le tir part (le livre ne dit pas l’inverse), puis l’arme est inutilisable.` : 'l’arme tient.'}`, fonte ? 'alerte' : 'info');
    if (fonte) s = maj(s, tireurId, { armesFondues: [...(t.armesFondues ?? []), arme.id] });
  }
  // Maladresse en tirant dans la mêlée (Gardien p. 101) : un allié est touché, celui de plus basse Chance ; le MJ confirme avant de résoudre (hors arme de zone, où le Gardien choisit les cibles dans le rayon).
  const allie = dansMelee && !(arme.rayon > 0) && attaque.niveau === NIVEAU.MALADRESSE ? { allieTouche: allieDePlusBasseChance(state, t, c) } : {};
  if (allie.allieTouche) s = noter(s, `Maladresse dans la mêlée : ${participant(s, allie.allieTouche).nom} (plus basse Chance) serait touché ; le Gardien confirme qui (Gardien p. 101).`, 'alerte');
  return { ...s, enAttente: { type: 'tir', attaquantId: tireurId, cibleId, attaque, defense: null, chance: [], tresLonguePortee, couvert, ...champsSerie,
    ...(arme.parCharge ? { charges: n } : {}), ...(prep.malusDegats ? { malusDegats: prep.malusDegats } : {}),
    ...(naturesCoup.length ? { natures: naturesCoup } : {}), ...(fonte ? { fonte: true } : {}), ...(dansMelee ? { dansMelee: true, ...allie } : {}),
    ...(tranche ? { tranche: prep.tranche } : {}), ...(munition === 'balle' ? { munition } : {}) } };
}

// ---------------------------------------------------------------------------
// Tirs multiples, rafale et tir automatique (lot 6 ; Gardien p. 100-102, 404, 408, 410)
// ---------------------------------------------------------------------------

/** Modes d'une série de tirs et leur libellé. */
export const MODES_SERIE = Object.freeze({ multiple: 'tirs multiples au coup par coup', rafale: 'rafale', auto: 'tir automatique' });

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

/** Modes de série qu'une arme permet (champs `tirsMax`, `rafale`, `auto` ; absents : aucun). */
export const modesDeSerie = arme => (!arme || arme.parCharge || arme.rayon > 0 || arme.surPlace ? []
  : [arme.tirsMax >= 2 && !arme.autoSeul && 'multiple', arme.rafale && !arme.autoSeul && 'rafale', arme.auto && 'auto'].filter(Boolean));

/**
 * Annonce d'une série de tirs, sans dé (Gardien p. 100-101) : `mode` 'multiple' (2 à `tirsMax` tirs au coup par coup), 'rafale' (une salve de
 * `rafale` balles) ou 'auto' (`balles` annoncées avant le jet, au plus le contenu du chargeur). Refus du tir simple (arme, enrayée, fondue, visée
 * ou recharge de ce round…), balles au-delà des munitions ou hors des bornes du mode. Compte UNE attaque ; aucune munition n'est encore retirée.
 * Pose `state.serieTir = { tireurId, armeId, mode, round, annoncees, tirees, tests, derniereCible, vise }` ; les tests se jouent par `tirer`.
 */
export function annoncerTirs(state, { tireurId, mode, balles = null } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const t = participant(state, tireurId);
  if (!t) return noter(state, `Participant introuvable : ${tireurId}.`, 'erreur');
  if (state.serieTir) return noter(state, `Une série de tirs est déjà en cours (${participant(state, state.serieTir.tireurId)?.nom ?? state.serieTir.tireurId}) : finissez-la ou arrêtez-la.`, 'erreur');
  const couvert = refuserSiCouvertSeul(state, tireurId);
  if (couvert) return couvert;
  if (!peutAgir(t)) return noter(state, `${t.nom} ne peut pas agir.`, 'erreur');
  const arme = armeDe(state, t.armeTir);
  if (!arme) return noter(state, `${t.nom} n’a pas d’arme à feu.`, 'erreur');
  if ((t.armesFondues ?? []).includes(arme.id)) return noter(state, `${arme.nom} de ${t.nom} a fondu : elle est inutilisable.`, 'erreur');
  if ((t.armesEnrayees ?? []).includes(arme.id)) return noter(state, `${arme.nom} de ${t.nom} est enrayée : il faut d’abord la réparer (Gardien p. 102).`, 'erreur');
  if (arme.parCharge || arme.rayon > 0 || arme.surPlace) return noter(state, `${arme.nom} ne tire pas en série : un tir à la fois.`, 'erreur');
  if (t.vise?.round === state.round) return noter(state, `${t.nom} a passé son round à viser : le tir a lieu au round suivant (Gardien p. 100 et 104).`, 'erreur');
  if (state.round > 0 && t.rechargeFinie?.armeId === arme.id && t.rechargeFinie.round === state.round) {
    return noter(state, `${t.nom} a passé ce round entier à charger ${arme.nom} : le tir aura lieu au round suivant (Gardien p. 100 et 404).`, 'erreur');
  }
  if (!Object.hasOwn(MODES_SERIE, mode)) return noter(state, `Mode de tir inconnu : ${mode} (attendu : ${Object.keys(MODES_SERIE).join(', ')}).`, 'erreur');
  const munitions = arme.tirSansRecharge ? Infinity : t.munitions;
  const voulu = balles === null || balles === undefined || balles === '' ? null : Number(balles);
  let n;
  if (mode === 'multiple') {
    if (!modesDeSerie(arme).includes('multiple')) return noter(state, `${arme.nom} ne tire pas plusieurs coups par round au coup par coup (cadence de la Table XVII, p. 404).`, 'erreur');
    n = voulu;
    if (!Number.isInteger(n) || n < 2 || n > arme.tirsMax) return noter(state, `Tirs multiples avec ${arme.nom} : de 2 à ${arme.tirsMax} tirs annoncés (un seul tir : tirez simplement, sans dé malus).`, 'erreur');
  } else if (mode === 'rafale') {
    if (!modesDeSerie(arme).includes('rafale')) return noter(state, `${arme.nom} ne tire pas en rafale (cadence de la Table XVII, p. 101).`, 'erreur');
    n = voulu ?? Math.min(arme.rafale, munitions);
    if (!(n === arme.rafale || (munitions < arme.rafale && n === munitions && n >= 1))) return noter(state, `Une rafale de ${arme.nom} est de ${arme.rafale} balles, moins seulement s’il n’en reste pas assez (Gardien p. 101).`, 'erreur');
  } else {
    if (!arme.auto) return noter(state, `${arme.nom} ne tire pas en automatique (cadence de la Table XVII, p. 101).`, 'erreur');
    n = voulu;
    if (!Number.isInteger(n) || n < 1) return noter(state, 'Tir automatique : annoncez le nombre de balles avant le jet (Gardien p. 101).', 'erreur');
    if (n < 3 && munitions >= 3) return noter(state, 'Tir automatique : une salve compte au moins 3 balles, annoncez-en 3 ou plus (Gardien p. 101 et 410).', 'erreur');
  }
  if (n > munitions) return noter(state, `${t.nom} n’a que ${t.munitions} balle(s) au chargeur (${n} annoncées ; Gardien p. 101).`, 'erreur');
  const competence = mode === 'multiple' ? arme.competence : (arme.competenceAuto || arme.competence);
  if (!Number.isFinite(t.competences[competence])) return noter(state, `${t.nom} n’a pas de valeur pour « ${competence} ».`, 'erreur');
  // Visée du round précédent (p. 100) : gardée par la série ; en automatique tant que la cible ne change pas, au coup par coup pour la première balle.
  const vise = t.vise?.round === state.round - 1;
  let s = compterAttaque(state, tireurId);
  if (t.vise) s = maj(s, tireurId, { vise: null });
  s = { ...s, serieTir: { tireurId, armeId: arme.id, mode, round: state.round, annoncees: n, tirees: 0, tests: 0, derniereCible: null, vise } };
  const plafond = plafondSalve(t.competences[competence]);
  const quoi = mode === 'multiple'
    ? `${n} tirs au coup par coup, un test par tir${arme.tirsSansMalus ? ', sans dé malus (cadence 2, Gardien p. 404)' : ' avec un dé malus chacun (Gardien p. 100-101)'}`
    : mode === 'rafale' ? `une rafale de ${pluriel(n, 'balle')} : une salve, un seul test (Gardien p. 101 et 410)`
      : `${pluriel(n, 'balle')} en tir automatique : salves de 3 à ${plafond} balles (${competence} ${t.competences[competence]} ÷ 10), un test par salve ou par nouvelle cible, un dé malus de plus à chaque test (Gardien p. 101-102)`;
  s = noter(s, `${t.nom} annonce ${quoi}, avec ${arme.nom} (${competence}).`, 'action');
  // Minigun (note 9, p. 408) : sans support, une carrure de 2 au moins ; le Gardien juge (support, appui), l'outil ne refuse pas.
  if (Number.isFinite(arme.carrureMinSansSupport) && (Number(t.carrure) || 0) < arme.carrureMinSansSupport) {
    s = noter(s, `${arme.nom} : sans support, il faut une carrure de ${arme.carrureMinSansSupport} au moins pour la manier (note 9, p. 408) ; ${t.nom} a une carrure de ${signe(Number(t.carrure) || 0)}. Au Gardien de juger.`, 'alerte');
  }
  return s;
}

/**
 * Test suivant d'une série (appelé par `tirer`) : taille de la salve, balles perdues, dés de la série. Au coup par coup, une balle et un dé
 * malus par test (sauf `tirsSansMalus`) ; en rafale, la salve entière en un test ; en automatique, une salve de 3 balles au moins (moins pour
 * les dernières balles annoncées ou du chargeur) jusqu'au plafond, un dé malus par test déjà fait, et `metres` exigés quand la cible change
 * (une balle perdue par mètre, retirée du chargeur, hors salve et hors malus ; p. 102). Rend `{ erreur }` ou
 * `{ mode, salve, perdues, bonus, malus, details, viseApres }`.
 */
function preparerTestDeSerie(state, { serie, t, arme, cibleId, balles, metres, deplace, valeur }) {
  const mode = serie.mode;
  const restant = serie.annoncees - serie.tirees;
  if (restant <= 0) return { erreur: 'Toutes les balles annoncées sont tirées : la série est finie.' };
  const changeCible = serie.derniereCible !== null && serie.derniereCible !== undefined && serie.derniereCible !== cibleId;
  const munitions = arme.tirSansRecharge ? Infinity : t.munitions;
  const details = [`test ${serie.tests + 1} de la série (${MODES_SERIE[mode]})`];
  let salve = 1, perdues = 0;
  if (mode === 'rafale') salve = restant;
  if (mode === 'auto') {
    const plafond = plafondSalve(valeur);
    if (changeCible) {
      const m = metres === null || metres === undefined || metres === '' ? NaN : Number(metres);
      if (!Number.isInteger(m) || m < 0) return { erreur: 'Nouvelle cible : donnez les mètres qui la séparent de la précédente (une balle perdue par mètre, Gardien p. 102).' };
      perdues = m;
      if (perdues >= munitions) return { erreur: `${pluriel(munitions, 'balle')} au chargeur, ${perdues} m jusqu’à cette cible : toutes perdues avant la nouvelle cible (une par mètre, Gardien p. 102).` };
    }
    const voulu = balles === null || balles === undefined || balles === '' ? null : Number(balles);
    salve = voulu ?? Math.min(plafond, restant, munitions - perdues);
    if (!Number.isInteger(salve) || salve < 1) return { erreur: 'Une salve compte au moins une balle.' };
    if (salve > plafond) return { erreur: `Salve de ${salve} balles : ${plafond} balles au plus (${valeur} ÷ 10, jamais moins de 3 ; Gardien p. 101).` };
    if (salve > restant) return { erreur: `Il ne reste que ${pluriel(restant, 'balle')} annoncée${restant > 1 ? 's' : ''} dans la série.` };
    if (salve < 3 && salve !== restant && salve !== munitions - perdues) return { erreur: 'Une salve compte au moins 3 balles, sauf les dernières balles annoncées ou du chargeur (Gardien p. 101).' };
  }
  if (salve + perdues > munitions) {
    return { erreur: `${t.nom} n’a que ${pluriel(t.munitions, 'balle')} au chargeur : salve de ${salve}${perdues ? ` et ${perdues} perdue(s) entre les cibles` : ''} (Gardien p. 102).` };
  }
  if (mode !== 'multiple') details.push(`salve de ${pluriel(salve, 'balle')}`);
  if (perdues) details.push(`${pluriel(perdues, 'balle')} perdue${perdues > 1 ? 's' : ''} en passant à cette cible (${perdues} m ; Gardien p. 102)`);
  const malus = mode === 'multiple' ? (arme.tirsSansMalus ? 0 : 1) : mode === 'auto' ? serie.tests : 0;
  if (mode === 'multiple') details.push(arme.tirsSansMalus ? 'cadence 2 : sans dé malus (Gardien p. 404)' : 'tirs multiples : 1 dé malus (Gardien p. 100-101)');
  else if (malus) details.push(`${pluriel(malus, 'test')} déjà fait${malus > 1 ? 's' : ''} : ${malus} dé(s) malus (Gardien p. 101)`);
  let vise = serie.vise === true;
  if (vise && deplace) { vise = false; details.push('s’est déplacé depuis sa visée : avantage perdu (Gardien p. 100)'); }
  if (vise && mode === 'auto' && changeCible) { vise = false; details.push('nouvelle cible : le dé bonus de la visée est perdu (Gardien p. 101)'); }
  const bonus = vise && (mode !== 'multiple' || serie.tests === 0) ? 1 : 0;
  if (bonus) details.push('visée au round précédent : 1 dé bonus (Gardien p. 100)');
  return { mode, salve, perdues, bonus, malus, details, viseApres: mode === 'multiple' ? false : vise };
}

/** Fin d'une série de tirs : le journal dit les balles annoncées non tirées (elles restent au chargeur ; le livre est muet, p. 101-102). */
function finirSerie(state, raison) {
  const serie = state.serieTir;
  if (!serie) return state;
  const { serieTir: _finie, ...s } = state;
  const nom = participant(state, serie.tireurId)?.nom ?? serie.tireurId;
  const reste = serie.annoncees - serie.tirees;
  const texte = `Série de tirs de ${nom} terminée (${raison}) : ${serie.tirees} sur ${serie.annoncees} annoncée${serie.annoncees > 1 ? 's' : ''}.`
    + (reste > 0 ? ` ${pluriel(reste, 'balle')} annoncée${reste > 1 ? 's' : ''} non tirée${reste > 1 ? 's' : ''} : ${reste > 1 ? 'elles restent' : 'elle reste'} au chargeur ; le livre ne dit pas ce qu’elles deviennent (Gardien p. 101-102), au Gardien d’en juger.` : '');
  return noter(s, texte, reste > 0 ? 'alerte' : 'info');
}

/** Après chaque test résolu : la série finit quand tout est tiré, le chargeur vide, l'arme enrayée ou fondue, ou le tireur hors d'état d'agir. */
function verifierFinSerie(state) {
  const serie = state.serieTir;
  if (!serie || state.enAttente) return state;
  const t = participant(state, serie.tireurId), arme = armeDe(state, serie.armeId);
  if (serie.tirees >= serie.annoncees) return finirSerie(state, 'toutes les balles annoncées sont parties');
  if (!t || !arme || t.armeTir !== arme.id) return finirSerie(state, 'arme changée');
  if ((t.armesEnrayees ?? []).includes(arme.id)) return finirSerie(state, `${arme.nom} est enrayée`);
  if ((t.armesFondues ?? []).includes(arme.id)) return finirSerie(state, `${arme.nom} a fondu`);
  if (!arme.tirSansRecharge && !(t.munitions > 0)) return finirSerie(state, 'chargeur vide');
  if (!peutAgir(t)) return finirSerie(state, `${t.nom} ne peut plus agir`);
  return state;
}

/** Le Gardien arrête la série en cours (bouton « Arrêter les tirs ») ; refusé tant qu'un test attend sa résolution. */
export function arreterTirs(state) {
  if (!state.serieTir) return noter(state, 'Aucune série de tirs en cours.', 'erreur');
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  return finirSerie(state, 'arrêtée par le Gardien');
}

/**
 * L'arme telle que le coup part (`e` : le tir en attente, ou `{ munition }` au moment de tirer) : balles pleines d'un fusil de chasse
 * (dégâts du calibre, empalante, portée de base de la note 7 p. 408), ou tranche de portée de ses plombs (dés de la tranche, sans
 * empalement, et `degatsExtremes` d'une réussite extrême à courte portée). Toute autre arme est rendue telle quelle.
 */
export function armeDuCoup(arme, e = {}) {
  if (!arme) return arme;
  if (e.munition === 'balle' && arme.ballePleine) return { ...arme, des: arme.ballePleine.des, portee: arme.ballePleine.portee, empalante: true, tranches: null };
  const t = Number.isInteger(e.tranche) ? arme.tranches?.[e.tranche] : null;
  return t ? { ...arme, des: t.des, empalante: false, ...(Number.isFinite(t.extreme) ? { degatsExtremes: t.extreme } : {}) } : arme;
}

/**
 * Choix du MJ sur le tir en attente, avant de le résoudre : `allieTouche` (id d'un participant, ou `null` : personne) après une
 * maladresse dans la mêlée. Seules les clés données changent.
 */
export function choisirEnAttente(state, choix = {}) {
  const e = state.enAttente;
  if (!e || !['tir', 'melee', 'manoeuvre', 'explosion', 'sort', 'sort-redoublement-rate'].includes(e.type)) return noter(state, 'Aucun tir en attente.', 'erreur');
  const changes = {};
  if (e.type === 'sort-redoublement-rate') {
    if ('table' in choix) {
      const t = choix.table === 2 || choix.table === 'table2' ? 2 : choix.table === 1 || choix.table === 'table1' ? 1 : null;
      if (!t) return noter(state, `Table d’effets collatéraux inconnue : ${choix.table} (attendu : 1 ou 2).`, 'erreur');
      changes.table = t;
    }
    if ('ligne' in choix) {
      const l = choix.ligne === null || choix.ligne === undefined || choix.ligne === '' ? null : Number(choix.ligne);
      if (l !== null && (!Number.isInteger(l) || l < 1 || l > 8)) return noter(state, `Ligne d’effet collatéral invalide : ${choix.ligne} (attendu : 1 à 8 ou rien).`, 'erreur');
      changes.ligne = l;
    }
    return { ...state, enAttente: { ...e, ...changes } };
  }
  if (e.type === 'sort') {
    if ('armureCompte' in choix) changes.options = { ...(e.options ?? {}), armureCompte: choix.armureCompte === true };
    return { ...state, enAttente: { ...e, ...changes } };
  }
  if ('allieTouche' in choix) {
    const id = choix.allieTouche || null;
    if (id !== null && (!participant(state, id) || id === e.attaquantId)) return noter(state, `Allié inconnu : ${id}.`, 'erreur');
    changes.allieTouche = id;
  }
  for (const [cle, permis] of [['choixPanne', CHOIX_PANNE], ['choixMecanisme', CHOIX_MECANISME]]) {
    if (!(cle in choix)) continue;
    const v = choix[cle] || null;
    if (v !== null && !Object.hasOwn(permis, v)) return noter(state, `Choix inconnu : ${v} (attendu : ${Object.keys(permis).join(' ou ')}).`, 'erreur');
    changes[cle] = v;
  }
  // Explosion (p. 404) : cibles cochées, chacune avec sa tranche (0 à 2) ou sa distance au point d'explosion ; réussite extrême : dégâts extrêmes ou non.
  if ('zone' in choix) {
    if (!zoneEnAttente(state, e)) return noter(state, 'Cette action n’a pas de rayon d’explosion.', 'erreur');
    const liste = Array.isArray(choix.zone) ? choix.zone : [];
    const inconnu = liste.find(x => !participant(state, x?.id));
    if (inconnu) return noter(state, `Cible inconnue : ${inconnu?.id}.`, 'erreur');
    changes.zone = liste.map(x => ({ id: x.id, ...(Number.isFinite(Number(x.distance)) && x.distance !== null && x.distance !== '' ? { distance: Number(x.distance) } : { tranche: Number.isInteger(x.tranche) ? x.tranche : 0 }) }));
  }
  if ('zoneExtreme' in choix) changes.zoneExtreme = choix.zoneExtreme !== false;
  // « Étourd. » : durée choisie par le Gardien (rounds).
  if ('dureeEtourd' in choix) {
    const d = choix.dureeEtourd;
    if (d !== null && d !== undefined && !(Number.isInteger(d) && d >= 1)) return noter(state, 'La durée d’un étourdissement est un nombre entier de rounds, au moins 1.', 'erreur');
    changes.dureeEtourd = d ?? null;
  }
  // Spray lacrymogène (note 3, p. 408) : le Gardien tranche si l'arme est sans effet sur cette cible.
  if ('sansEffet' in choix) changes.sansEffet = choix.sansEffet === true;
  return { ...state, enAttente: { ...e, ...changes } };
}

/** Panne doublée d'une maladresse : le Gardien choisit (Gardien p. 102). */
export const CHOIX_PANNE = Object.freeze({ panne: 'la panne', pire: 'pire (toucher un allié, se blesser…)' });
/** Panne d'une arme dont le livre ne range pas le mécanisme : le Gardien choisit (Gardien p. 102). */
export const CHOIX_MECANISME = Object.freeze({ cartouche: 'cartouche défectueuse : le tir ne part pas', levier: 'enrayement : l’arme est à réparer' });
/** Panne d'une arme à feu (p. 102) : faut-il proposer « cartouche défectueuse / enrayement » ? Faux si le mécanisme est rangé ou ignoré (explosif, feu, arc, arbalète, arme lancée : la p. 102 ne parle que des armes à feu). */
export const panneDemandeMecanisme = arme => Boolean(arme) && !arme.mecanisme && !(arme.rayon > 0) && arme.enflamme !== true && !SANS_CARTOUCHE.includes(arme.competence);
/** Compétences des armes « à distance » qui ne sont pas des armes à feu : arc, arbalète, armes lancées. */
const SANS_CARTOUCHE = ['Arcs', 'Lancer'];

/**
 * Résolution d'un tir tombé en panne (Gardien p. 102) : aucun dégât. Maladresse en même temps : le Gardien choisit la panne ou
 * pire (`choixPanne`) ; pire touche l'allié désigné dans une mêlée, sinon le Gardien l'applique. Panne : cartouche défectueuse
 * (rien de plus) ou enrayement (l'arme est à réparer, `reparer`), selon `arme.mecanisme` ou, s'il manque, `choixMecanisme`. Le
 * dessin « Arme enrayée » part sur la carte. Un choix qui manque laisse le tir en attente avec une ligne d'erreur.
 */
function resoudrePanne(state, e, des) {
  let s = { ...state, enAttente: null };
  const a = participant(s, e.attaquantId), c = participant(s, e.cibleId);
  const arme = armeDuCoup(armeDe(s, a.armeTir), e);
  if (e.attaque.niveau === NIVEAU.MALADRESSE) {
    if (!e.choixPanne) return noter(state, 'Maladresse et panne à la fois : au Gardien de choisir la panne ou pire (Gardien p. 102).', 'erreur');
    if (e.choixPanne === 'pire') {
      s = noter(s, `Maladresse et panne : le Gardien choisit pire que la panne pour ${a.nom} (Gardien p. 102).`, 'resultat');
      const allie = maladresseSurAllie(s, e);
      if (allie) {
        s = noter(s, `Le tir de ${a.nom} touche son allié ${allie.nom} (Gardien p. 101).${uneBalleSurAllie(e)}`, 'resultat');
        return infligerDegats(s, { auteurId: a.id, cibleId: allie.id, arme, niveau: NIVEAU.ORDINAIRE, issue: 'hit', precisions: { maladresse: true },
          natures: Array.isArray(e.natures) ? e.natures : [], charges: e.charges ?? 1, malusDegats: e.malusDegats ?? 0, choix: { dureeEtourd: e.dureeEtourd, sansEffet: e.sansEffet === true } }, des);
      }
      s = { ...s, derniereAttaque: { attaquantId: a.id, cibleId: c.id, issue: 'miss', armeId: arme.id, maladresse: true } };
      return noter(s, 'Pire : au Gardien de décider et d’appliquer ce qui arrive (toucher un allié, se blesser…).', 'alerte');
    }
  }
  // Explosif ou lance-flammes : rien à réparer, l'engin ne part pas ; le livre n'en dit pas plus (p. 404), le Gardien juge.
  if (!arme.mecanisme && !panneDemandeMecanisme(arme) && !(arme.rayon > 0) && arme.enflamme !== true) {
    return noter(s, `Le tir de ${a.nom} ne part pas : panne de ${arme.nom} (Gardien p. 102). Le livre ne détaille la suite que pour les armes à feu : le Gardien la décide.`, 'resultat');
  }
  if (!arme.mecanisme && !panneDemandeMecanisme(arme)) return noter(s, `Le tir de ${a.nom} ne part pas : ${arme.nom} fait long feu (Gardien p. 102 et 404). Le livre n’en dit pas plus : le Gardien juge ce que devient l’engin.`, 'resultat');
  const mecanisme = arme.mecanisme ?? e.choixMecanisme ?? null;
  if (!mecanisme) return noter(state, `Panne de ${arme.nom} : le livre ne range pas son mécanisme ; au Gardien de choisir cartouche défectueuse ou enrayement (Gardien p. 102).`, 'erreur');
  s = noterFait(s, 'montrerSurLaCarte', a.id, { nom: 'Arme enrayée', cibleId: c.id });
  if (mecanisme === 'cartouche') {
    return noter(s, `Le tir de ${a.nom} ne part pas : cartouche défectueuse (Gardien p. 102). La munition reste décomptée : le livre ne dit pas si elle est perdue.`, 'resultat');
  }
  s = maj(s, a.id, { armesEnrayees: [...new Set([...(a.armesEnrayees ?? []), arme.id])] });
  return noter(s, `${arme.nom} de ${a.nom} s’enraye. Réparer : 1D6 rounds, puis un test de Mécanique ou de ${arme.competence} par round jusqu’à la réussite (Gardien p. 102).`, 'alerte');
}

// ---------------------------------------------------------------------------
// Réparer une arme enrayée
// ---------------------------------------------------------------------------

/** Compétences qui réparent un enrayement (Gardien p. 102) : Mécanique ou la compétence de l'arme, celles que le participant a. */
export const competencesDeReparation = (p, arme) => [...new Set(['Mécanique', arme.competence])].filter(n => Number.isFinite(p?.competences?.[n]));

/** La compétence de réparation la plus haute (celle que `reparer` prend quand le MJ n'en choisit pas), `null` si aucune. */
export const competenceDeReparation = (p, arme) => competencesDeReparation(p, arme)
  .reduce((m, n) => (m === null || p.competences[n] > p.competences[m] ? n : m), null);

/**
 * Réparer un enrayement (Gardien p. 102) : 1D6 rounds de travail (dé jeté à la première tentative), puis un test de Mécanique ou
 * de la compétence de l'arme (`competence`, la plus haute par défaut) ; une tentative par round jusqu'à la réussite. Le MJ appelle
 * l'action une fois par round ; une seconde dans le même round est refusée.
 */
export function reparer(state, { id, competence = null } = {}, des) {
  const refus = refuserSiEgalite(state) ?? refuserSiCouvert(state, id);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  const arme = armeDe(state, p.armeTir);
  if (!arme || !(p.armesEnrayees ?? []).includes(arme.id)) return noter(state, `${p.nom} n’a pas d’arme enrayée.`, 'erreur');
  if (state.enAttente) return noter(state, 'Terminez d’abord l’action en attente.', 'erreur');
  const rep = p.reparation?.armeId === arme.id ? p.reparation : null;
  if (rep && rep.dernierRound === state.round) return noter(state, `${p.nom} a déjà travaillé sur ${arme.nom} ce round : une tentative par round (Gardien p. 102).`, 'erreur');
  let s = agir(perdreVisee(state, id), id);
  if (!rep) {
    const rounds = des.lancer('1D6');
    s = maj(s, id, { reparation: { armeId: arme.id, rounds, faits: 1, dernierRound: state.round } });
    return noter(s, `${p.nom} commence à réparer ${arme.nom} : ${rounds} round(s) de travail (1D6), puis un test par round (Gardien p. 102). Round 1 sur ${rounds}.`, 'action');
  }
  if (rep.faits < rep.rounds) {
    s = maj(s, id, { reparation: { ...rep, faits: rep.faits + 1, dernierRound: state.round } });
    return noter(s, `${p.nom} répare ${arme.nom} : round ${rep.faits + 1} sur ${rep.rounds}.`, 'action');
  }
  const possibles = competencesDeReparation(p, arme);
  const comp = competence ?? competenceDeReparation(p, arme);
  if (!possibles.includes(comp)) return noter(state, `${p.nom} n’a pas de valeur pour « ${comp ?? 'Mécanique'} » (Mécanique ou ${arme.competence}).`, 'erreur');
  const t = jetTest(des, { valeur: p.competences[comp] });
  s = noter(s, decrireTest(p.nom, `${comp} (réparer ${arme.nom})`, t));
  if (t.reussi) {
    s = maj(s, id, { armesEnrayees: (p.armesEnrayees ?? []).filter(x => x !== arme.id), reparation: null });
    return noter(s, `${arme.nom} de ${p.nom} est réparée.`, 'resultat');
  }
  s = maj(s, id, { reparation: { ...rep, dernierRound: state.round } });
  return noter(s, `${arme.nom} reste enrayée : nouvel essai au round suivant.`, 'resultat');
}

// ---------------------------------------------------------------------------
// Viser
// ---------------------------------------------------------------------------

/**
 * Viser (Gardien p. 100, exemple p. 104) : le tireur passe son tour à viser ; son tir du round suivant a un dé bonus, un seul,
 * s'il ne fait rien d'autre, ne se déplace pas et ne subit aucun dégât entre-temps. Le dessin « Viser » part sur la carte.
 */
export function viser(state, { id } = {}, des = null) {
  const refus = refuserSiEgalite(state) ?? refuserSiCouvert(state, id);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (state.enAttente) return noter(state, 'Terminez d’abord l’action en attente.', 'erreur');
  if (!peutAgir(p)) return noter(state, `${p.nom} ne peut pas agir.`, 'erreur');
  const arme = armeDe(state, p.armeTir);
  if (!arme) return noter(state, `${p.nom} n’a pas d’arme à distance.`, 'erreur');
  if (p.agiRound === state.round) return noter(state, `${p.nom} a déjà agi ce round : viser prend tout le round (Gardien p. 104).`, 'erreur');
  let s = noterFait(maj(agir(state, id), id, { vise: { round: state.round } }), 'montrerSurLaCarte', id, { nom: 'Viser' });
  s = noter(s, `${p.nom} vise avec ${arme.nom} : 1 dé bonus à son tir du round suivant, s’il ne fait rien d’autre, ne se déplace pas et ne subit aucun dégât (Gardien p. 100).`, 'action');
  return acteurCourant(state)?.id === id ? passerTour(s, des) : s;
}

/** Toute autre action que tirer fait perdre la visée (Gardien p. 100). */
const perdreVisee = (state, id) => (participant(state, id)?.vise ? maj(state, id, { vise: null }) : state);

// ---------------------------------------------------------------------------
// Recharger
// ---------------------------------------------------------------------------

/**
 * Recharge une arme à feu (Manuel du Gardien p. 100) : au plus deux munitions par appel (1 round pour deux balles),
 * sans dépasser la capacité de l'arme ; le MJ appelle l'action une fois par round. `chargeur: true` : changement de
 * chargeur (1 round, p. 100), qui remet l'arme à pleine capacité.
 */
export function recharger(state, { id, chargeur = false } = {}) {
  const refus = refuserSiAttente(state) ?? refuserSiCouvert(state, id);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (p.etat === 'mort') return noter(state, `${p.nom} est mort.`, 'erreur');
  const arme = armeDe(state, p.armeTir);
  if (!arme) return noter(state, `${p.nom} n’a pas d’arme à feu.`, 'erreur');
  if ((p.armesFondues ?? []).includes(arme.id)) return noter(state, `${arme.nom} de ${p.nom} a fondu : elle est inutilisable.`, 'erreur');
  if (p.munitions >= arme.capacite) return noter(state, `${p.nom} a déjà le chargeur plein (${p.munitions}/${arme.capacite}).`, 'erreur');
  // Recharges de plusieurs rounds : cadence 1/N (`rechargeRounds` = N − 1 rounds entiers, Gardien p. 404) et bande de munitions
  // (2 rounds, p. 100). Chaque appel compte un round entier ; l'arme est pleine au dernier et ne tire qu'au round suivant.
  const marqueRecharge = { agiRound: state.round };
  const bande = chargeur && arme.alimentation === 'bande';
  const fractionnaire = !chargeur && arme.rechargeRounds >= 1;
  const requis = bande ? 2 : fractionnaire ? arme.rechargeRounds : 1;
  if (requis > 1) {
    const mode = bande ? 'bande' : 'chargement';
    const precedent = p.rechargement?.armeId === arme.id && p.rechargement.mode === mode ? p.rechargement : null;
    // Un round de chargement par round (comme `reparer`) : le livre compte des rounds entiers (p. 404).
    if (precedent?.dernierRound === state.round) return noter(state, `${p.nom} a déjà chargé ${arme.nom} ce round : un round entier de chargement par round (Gardien p. 404).`, 'erreur');
    if (state.round > 0 && p.agiRound === state.round) {
      return noter(state, `${p.nom} a déjà agi ce round : ${bande ? `changer la bande de ${arme.nom} prend ${requis} rounds entiers (Gardien p. 100)` : `charger et préparer ${arme.nom} prend ${requis} rounds entiers (cadence 1/${requis + 1}, Gardien p. 404)`}.`, 'erreur');
    }
    const faits = (precedent?.faits ?? 0) + 1;
    const pret = faits >= requis;
    const s = noterFait(maj(perdreVisee(state, id), id, { ...marqueRecharge, ...(pret ? { munitions: arme.capacite, rechargement: null, rechargeFinie: { armeId: arme.id, round: state.round } } : { rechargement: { armeId: arme.id, mode, faits, dernierRound: state.round } }) }), 'recharger', id);
    const quoi = bande ? `change la bande de ${arme.nom}, ${requis} rounds (Gardien p. 100)` : `charge et prépare ${arme.nom}, ${requis} rounds entiers (cadence 1/${requis + 1}, Gardien p. 404)`;
    return noter(s, `${p.nom} ${quoi} : round ${faits} sur ${requis}${pret ? ` — prête (${arme.capacite}/${arme.capacite})` : ''}.`, 'action');
  }
  if (fractionnaire && state.round > 0 && p.agiRound === state.round) {
    return noter(state, `${p.nom} a déjà agi ce round : charger et préparer ${arme.nom} prend un round entier (cadence 1/2, Gardien p. 404).`, 'erreur');
  }
  // `rechargeComplete` : la batterie de l'arme à foudre se change en un round (Gardien p. 272 et 295).
  const entier = chargeur || arme.rechargeComplete === true;
  const nouveau = entier ? arme.capacite : Math.min(arme.capacite, p.munitions + 2);
  const s = noterFait(maj(perdreVisee(state, id), id, { ...marqueRecharge, munitions: nouveau, ...(fractionnaire ? { rechargeFinie: { armeId: arme.id, round: state.round } } : {}) }), 'recharger', id);
  if (arme.rechargeComplete === true) return noter(s, `${p.nom} change la batterie de ${arme.nom} (${nouveau}/${arme.capacite}) — 1 round (Gardien p. 295).`, 'action');
  // Cadence 1/2 (arbalète) : un round entier pour charger et préparer (p. 404), pas les deux balles de la règle générale.
  if (!chargeur && arme.rechargeRounds === 1) return noter(s, `${p.nom} charge et prépare ${arme.nom} (${nouveau}/${arme.capacite}) — 1 round entier (cadence 1/2, Gardien p. 404).`, 'action');
  const maniere = chargeur ? 'changement de chargeur' : 'deux balles';
  return noter(s, `${p.nom} recharge ${arme.nom} (${nouveau}/${arme.capacite}) — ${maniere}, 1 round (Gardien p. 100).`, 'action');
}

// ---------------------------------------------------------------------------
// Chance pendant la fenêtre de résolution
// ---------------------------------------------------------------------------

/**
 * Ce que le coup en attente a de décisif : qui frappe qui, et si les dégâts sont extrêmes (seule la réussite extrême ou mieux
 * change le jet de dégâts, Gardien p. 404). Sert à repérer une dépense de Chance qui ne change rien.
 */
const empreinteCoup = (state, e) => {
  if (zoneEnAttente(state, e) && !e.panne) {
    const cibles = zoneDeLAttente(state, e).map(x => x.id).join(',');
    if (!cibles) return 'z:';
    const niv = niveauDeZone(e);
    const extreme = niv >= NIVEAU.EXTREME && !(e.tresLonguePortee && niv === NIVEAU.EXTREME);
    return `z:${cibles}:${extreme ? 1 : 0}`;
  }
  const coup = coupEnAttente({ ...state, enAttente: e });
  // Une manœuvre ou une contre-manœuvre se joue sans dégâts : ce qui compte est qui l'emporte.
  const issue = e.type === 'manoeuvre' ? (i => `m${i.reussie}${i.contre}`)(issueManoeuvre(e))
    : e.contre ? `c${resoudreMelee({ attaque: e.attaque, defense: e.defense, mode: e.mode, panne: e.panne === true, panneDefense: e.panneDefense === true }).touche}` : '';
  return coup ? `${coup.auteurId}>${coup.cibleId}:${coup.arme.des && coup.niveau >= NIVEAU.EXTREME ? coup.niveau : 0}${issue}` : (issue || null);
};

/**
 * Prépare une dépense de Chance sur le jet en attente : `{ erreur }` si elle est interdite ou inutile (le coup serait le même),
 * `{ p, r, nouveau, test }` sinon.
 */
function preparerChance(state, role, niveauVise) {
  const e = state.enAttente;
  if (e?.type === 'sort-redoublement-rate') return { erreur: 'Chance refusée : interdite sur un test redoublé (Gardien p. 87).' };
  if (e?.type === 'sort') {
    if (role === 'incantation') {
      if (e.phase !== 'premier-lancement' || !e.test) return { erreur: 'Aucun test de premier lancement en attente.' };
      if (e.redouble) return { erreur: 'Chance refusée : interdite sur un test redoublé (Gardien p. 87).' };
      const p = participant(state, e.lanceurId);
      if (!p || p.kind !== 'PJ') return { erreur: 'Seul un investigateur dépense de la Chance.' };
      if (p.mauvaisOeil) return { erreur: `Chance refusée (${p.nom}) : sous l’effet du Mauvais Œil, il ne peut plus dépenser de Chance (Gardien p. 259).` };
      const difficulte = DIFFICULTE[niveauVise] > DIFFICULTE[e.test.difficulte] ? niveauVise : e.test.difficulte;
      const r = depenseChance({ jet: e.test.jet, valeur: e.test.valeur, difficulte, niveau: e.test.niveau, chance: p.chance, typeTest: TYPE_TEST.CARACTERISTIQUE });
      if (!r.autorise) return { erreur: `Chance refusée (${p.nom}) : ${r.raison}` };
      const nouveau = { ...e.test, jet: r.nouveauJet, niveau: niveauDuJet(r.nouveauJet, e.test.valeur, { difficulte: e.test.difficulte }), chanceDepensee: r.cout };
      nouveau.reussi = nouveau.niveau >= DIFFICULTE[e.test.difficulte];
      if (e.test.reussi === nouveau.reussi) return { erreur: `Chance refusée (${p.nom}) : cela ne changerait pas l’issue du lancement.` };
      return { p, r, nouveau, test: e.test, cibleChamp: 'test' };
    }
    if ((role === 'lanceur' || role === 'cible') && e.opposition && !e.opposition.auto) {
      const test = e.opposition[role];
      const p = test && participant(state, role === 'lanceur' ? e.lanceurId : e.cibleId);
      if (!test || p.kind !== 'PJ') return { erreur: 'Seul un investigateur dépense de la Chance.' };
      if (p.mauvaisOeil) return { erreur: `Chance refusée (${p.nom}) : sous l’effet du Mauvais Œil, il ne peut plus dépenser de Chance (Gardien p. 259).` };
      const difficulte = DIFFICULTE[niveauVise] > DIFFICULTE[test.difficulte] ? niveauVise : test.difficulte;
      const r = depenseChance({ jet: test.jet, valeur: test.valeur, difficulte, niveau: test.niveau, chance: p.chance, typeTest: TYPE_TEST.OPPOSE });
      if (!r.autorise) return { erreur: `Chance refusée (${p.nom}) : ${r.raison}` };
      const nouveau = { ...test, jet: r.nouveauJet, niveau: niveauDuJet(r.nouveauJet, test.valeur, { difficulte: test.difficulte }), chanceDepensee: r.cout };
      nouveau.reussi = nouveau.niveau >= DIFFICULTE[test.difficulte];
      const oppApres = { ...e.opposition, [role]: nouveau };
      const avantRes = resoudreOppositionPou(e.opposition.lanceur, e.opposition.cible);
      const apresRes = resoudreOppositionPou(oppApres.lanceur, oppApres.cible);
      if (avantRes.vainqueur === apresRes.vainqueur && avantRes.egalite === apresRes.egalite) {
        return { erreur: `Chance refusée (${p.nom}) : cela ne changerait pas l’opposition de POU.` };
      }
      return { p, r, nouveau, test, cibleChamp: `opp:${role}`, oppApres, apresRes };
    }
    return { erreur: 'Aucune dépense de Chance possible sur ce sort en attente.' };
  }
  const test = e?.[role];
  const p = test && participant(state, role === 'attaque' ? e.attaquantId : e.cibleId);
  if (!test || p.kind !== 'PJ') return { erreur: 'Seul un investigateur dépense de la Chance.' };
  if (p.mauvaisOeil) return { erreur: `Chance refusée (${p.nom}) : sous l’effet du Mauvais Œil, il ne peut plus dépenser de Chance (Gardien p. 259).` };
  if (e.panne && role === 'attaque') return { erreur: `Chance refusée (${p.nom}) : une panne d’arme s’applique toujours (Gardien p. 87).` };
  if (e.panneDefense && role === 'defense') return { erreur: `Chance refusée (${p.nom}) : une panne d’arme s’applique toujours (Gardien p. 87).` };
  const difficulte = DIFFICULTE[niveauVise] > DIFFICULTE[test.difficulte] ? niveauVise : test.difficulte;
  const r = depenseChance({ jet: test.jet, valeur: test.valeur, difficulte, niveau: test.niveau, chance: p.chance, typeTest: TYPE_TEST.COMBAT });
  if (!r.autorise) return { erreur: `Chance refusée (${p.nom}) : ${r.raison}` };
  const nouveau = { ...test, jet: r.nouveauJet, niveau: niveauDuJet(r.nouveauJet, test.valeur, { difficulte: test.difficulte }), chanceDepensee: r.cout };
  nouveau.reussi = nouveau.niveau >= DIFFICULTE[test.difficulte];
  if ((e.type === 'tir' || e.type === 'melee' || e.type === 'manoeuvre') && empreinteCoup(state, e) === empreinteCoup(state, { ...e, [role]: nouveau })) {
    return { erreur: `Chance refusée (${p.nom}) : cela ne changerait pas le coup.` };
  }
  return { p, r, nouveau, test };
}

/**
 * Dépense de Chance sur le jet d'attaque, de défense ou de sort en attente, pour un PJ, jusqu'au niveau visé.
 * Rend l'état inchangé avec une ligne de journal si c'est interdit.
 */
export function depenserChanceEnAttente(state, { role, niveauVise = 'ordinaire' }) {
  const e = state.enAttente;
  if (!e || egaliteEnAttente(state)) return state;
  const { erreur, p, r, nouveau, test, cibleChamp, oppApres, apresRes } = preparerChance(state, role, niveauVise);
  if (erreur) return noter(state, erreur, 'erreur');
  let s = noterFait(maj(state, p.id, { chance: r.chanceRestante }), 'chance', p.id);
  s = noter(s, `${p.nom} dépense ${r.cout} point(s) de Chance : ${String(test.jet).padStart(2, '0')} devient ${String(r.nouveauJet).padStart(2, '0')} → ${LIBELLE_NIVEAU[nouveau.niveau]} (Chance ${r.chanceRestante}).`, 'chance');
  if (cibleChamp === 'test') return { ...s, enAttente: { ...e, test: nouveau } };
  if (cibleChamp?.startsWith('opp:')) {
    if (apresRes.egalite) {
      s = noter(s, 'Égalité parfaite de POU après dépense de Chance : au Gardien de trancher (Gardien p. 227).', 'alerte');
      return { ...s, enAttente: { ...e, type: 'egalite-pou', a: { id: e.lanceurId, ...oppApres.lanceur }, b: { id: e.cibleId, ...oppApres.cible }, issues: ISSUES_EGALITE_POU, opposition: { ...oppApres, resultat: apresRes } } };
    }
    const ciblesEffet = apresRes.vainqueur === 'a' ? [e.cibleId] : [];
    return { ...s, enAttente: { ...e, opposition: { ...oppApres, resultat: apresRes }, ciblesEffet } };
  }
  return { ...s, enAttente: { ...e, [role]: nouveau } };
}

/** Coût en Chance pour atteindre un niveau (affichage), ou null si interdit / inutile. */
export function coutChance(state, role, niveauVise = 'ordinaire') {
  const e = state.enAttente;
  if (!e || egaliteEnAttente(state)) return null;
  if (e.type !== 'sort' && !e[role]) return null;
  const { erreur, r } = preparerChance(state, role, niveauVise);
  return erreur ? null : r.cout;
}

/**
 * Dépenses de Chance à proposer pour le jet en attente : `[{ niveau, cout }]`, une par difficulté atteignable, sans doublon ni
 * libellé trompeur. Un test à difficulté critique (arme à foudre très loin) n'a qu'un achat, le 01 : la p. 87 ne rend
 * intouchables que les critiques et maladresses déjà obtenus par le jet.
 */
export function offresChance(state, role) {
  const e = state.enAttente;
  if (!e) return [];
  if (e.type === 'sort') {
    const test = role === 'incantation' ? e.test : e.opposition?.[role];
    if (!test) return [];
    const niveaux = ['ordinaire', 'majeure', 'extreme'].filter(n => DIFFICULTE[n] >= DIFFICULTE[test.difficulte]);
    return niveaux.map(niveau => ({ niveau, cout: coutChance(state, role, niveau) })).filter(o => o.cout);
  }
  const test = e[role];
  if (!test) return [];
  const niveaux = test.difficulte === 'critique' ? ['critique'] : ['ordinaire', 'majeure', 'extreme'].filter(n => DIFFICULTE[n] >= DIFFICULTE[test.difficulte]);
  return niveaux.map(niveau => ({ niveau, cout: coutChance(state, role, niveau) })).filter(o => o.cout);
}

// ---------------------------------------------------------------------------
// Résolution : dégâts, blessure grave, jet de CON
// ---------------------------------------------------------------------------

/**
 * Paramètres de `calculerDegats` pour un coup : l'arme et ses natures, plus celles que le MJ a ajoutées au coup, l'Impact de
 * l'auteur, et ce que la cible change aux dégâts (`modificateursCible`). Partagé avec la prédiction des dés (`saisie-des.js`).
 */
export function parametresDegats(state, { auteurId, cibleId, arme, niveau, natures = [], charges = 1, malusDegats = 0, diviseur = 1, tresLonguePortee = false }) {
  const auteur = participant(state, auteurId), cible = participant(state, cibleId);
  const toutes = [...new Set([...(Array.isArray(arme.natures) ? arme.natures : []), ...natures])];
  return { arme, impact: auteur.impact, niveau, tresLonguePortee, charges, malusDegats, diviseur, natures: toutes, ...modificateursCible({ cible, arme, natures: toutes }) };
}

/**
 * Le coup que porterait la résolution de l'action en attente, ou `null` s'il ne touche personne : auteur, cible, arme,
 * niveau, natures, charges, malus de dégâts, très longue portée. La riposte (Rendre les coups) part de l'arme de la cible,
 * sans les natures choisies pour l'attaque.
 */
export function coupEnAttente(state) {
  const e = state.enAttente;
  if (!e || (e.type !== 'tir' && e.type !== 'melee' && e.type !== 'manoeuvre')) return null;
  const a = participant(state, e.attaquantId), c = participant(state, e.cibleId);
  const natures = Array.isArray(e.natures) ? e.natures : [];
  // Manœuvre (p. 94) : aucun dégât, sauf si la cible gagne en rendant les coups (sans contre-manœuvre).
  if (e.type === 'manoeuvre') {
    const i = issueManoeuvre(e);
    return i.riposte && !e.contre ? { auteurId: c.id, cibleId: a.id, arme: armeDe(state, c.armeMelee), niveau: i.niveauDegats, natures: [], riposte: true } : null;
  }
  if (e.type === 'tir') {
    // Panne (Gardien p. 102) : le tir ne part pas ; seul « pire » après une maladresse dans la mêlée touche l'allié.
    if (e.panne && !(e.attaque.niveau === NIVEAU.MALADRESSE && e.choixPanne === 'pire')) return null;
    if (!e.attaque.reussi) {
      const allie = maladresseSurAllie(state, e);
      return allie ? { auteurId: a.id, cibleId: allie.id, arme: armeDuCoup(armeDe(state, a.armeTir), e), niveau: NIVEAU.ORDINAIRE, natures,
        charges: e.charges ?? 1, malusDegats: e.malusDegats ?? 0, tresLonguePortee: false, allie: true } : null;
    }
    return { auteurId: a.id, cibleId: c.id, arme: armeDuCoup(armeDe(state, a.armeTir), e), niveau: e.attaque.niveau, natures,
      charges: e.charges ?? 1, malusDegats: e.malusDegats ?? 0, tresLonguePortee: e.tresLonguePortee === true };
  }
  const r = resoudreMelee({ attaque: e.attaque, defense: e.defense, mode: e.mode, panne: e.panne === true, panneDefense: e.panneDefense === true });
  if (!r.touche) return null;
  if (r.touche === 'attaquant' && e.contre) return null; // la cible répond par une manœuvre : pas de dégâts
  if (r.touche === 'defenseur') return { auteurId: a.id, cibleId: c.id, arme: armeDe(state, a.armeMelee), niveau: r.niveauDegats, natures };
  return { auteurId: c.id, cibleId: a.id, arme: armeDe(state, c.armeMelee), niveau: r.niveauDegats, natures: [], riposte: true };
}

/** Allié touché par une maladresse en tirant dans la mêlée (Gardien p. 101), tel que le MJ l'a confirmé ; `null` sinon. */
function maladresseSurAllie(state, e) {
  if (!e.dansMelee || e.attaque.niveau !== NIVEAU.MALADRESSE || !e.allieTouche) return null;
  const allie = participant(state, e.allieTouche);
  return allie && allie.etat !== 'mort' ? allie : null;
}

/** Suite de la ligne « touche son allié » quand le tir est une salve : ce que l'outil compte, et ce que le livre ne dit pas. */
const uneBalleSurAllie = e => (e.salve?.balles > 1 ? ' L’outil lui compte une seule balle de la salve, aux dégâts ordinaires : le livre ne dit pas combien le touchent, au Gardien d’en juger.' : '');

/** Texte du calcul des dégâts pour le journal. */
function formeDesDegats(d) {
  if (d.immunise) return '';
  if (d.minimaux) return ` dégâts minimaux de l’arme : ${d.arme}${d.impact ? ` + Impact min ${d.impact}` : ''}`;
  return d.extreme ? (d.empale ? ` empalement : ${d.arme} max + ${d.empalement}${d.impact ? ` + Impact max ${d.impact}` : ''}`
    : ` maximum : ${d.arme}${d.impact ? ` + Impact max ${d.impact}` : ''}`) : ` ${d.arme}${d.impact ? ` + Impact ${d.impact}` : ''}`;
}

/** Note au passage l'attaque résolue (`derniereAttaque`, contrat §9.3) : son `issue`, l'arme, et si elle empale ou cause une blessure grave. */
function appliquerDegats(state, { auteurId, cibleId, arme, niveau, issue, precisions = {}, tresLonguePortee = false, natures = [], charges = 1, malusDegats = 0, diviseur = 1 }, des) {
  const cible = participant(state, cibleId);
  const params = parametresDegats(state, { auteurId, cibleId, arme, niveau, natures, charges, malusDegats, diviseur, tresLonguePortee });
  const d = calculerDegats({ ...params, lancer: des.lancer });
  const desArme = charges > 1 ? `${charges} charges, ` : '';
  let s = state;
  let totalFinal = d.total;
  let texteImm = '';
  // Immunisation (Gardien p. 240) : réserve d'armure qui s'use uniquement contre les attaques non magiques (pas les armes enchantées).
  if (!d.immunise && !params.natures.includes('enchantee') && cible.immunisation?.points > 0 && totalFinal > 0) {
    const absorbe = Math.min(cible.immunisation.points, totalFinal);
    const restant = cible.immunisation.points - absorbe;
    totalFinal -= absorbe;
    s = restant > 0 ? maj(s, cibleId, { immunisation: { ...cible.immunisation, points: restant } }) : sansCles(s, cibleId, ['immunisation']);
    texteImm = ` − Immunisation ${absorbe} (${restant > 0 ? `reste ${restant}` : 'épuisée'})`;
  }
  if (d.immunise) {
    s = noter(s, `Dégâts (${arme.nom}) : ${cible.nom} est immunisé contre cette arme (seuls ${libelleNatures(cible.immuniteSauf)} le blessent) = 0.`, 'degats');
  } else {
    const reduction = params.reduction ? ` ÷ 2 (${estArmeAFeu(arme) && cible.reductionFeu ? 'armes à feu' : 'armes perforantes'})` : '';
    const zone = d.diviseur > 1 ? ` ÷ ${d.diviseur} (${LIBELLE_TRANCHES_ZONE[d.diviseur === 2 ? 1 : 2]})` : '';
    s = noter(s, `Dégâts (${desArme}${arme.nom},${formeDesDegats(d)})${d.malusDegats ? ` − ${d.malusDegats} (portée)` : ''}${zone}${reduction}`
      + `${params.armure ? ` − armure ${params.armure}` : arme.ignoreProtection && cible.armure ? ' (ignore la protection)' : ''}${texteImm} = ${totalFinal}.`, 'degats');
  }
  return subirDegats(s, { auteurId, cibleId, armeId: arme.id, issue, precisions, natures: params.natures, d: { ...d, total: totalFinal } }, des);
}

/** Un mort n'est plus ni en feu, ni étourdi, ni paralysé, ni sous Immunisation/Mauvais Œil (leurs marques partent avec). */
function nettoyerMort(state, id) {
  const p = participant(state, id);
  if (!p || p.etat !== 'mort') return state;
  // La Chance divisée par le Mauvais Œil est rendue avant que la marque ne parte (Gardien p. 259).
  let s = sansCles(leverMauvaisOeil(state, id, `${p.nom} est mort`), id, ['enFeu', 'etourdi', 'paralyse', 'immunisation', 'incantation']);
  if (p.marques) s = maj(s, id, { marques: p.marques.filter(m => m !== 'ablaze' && m !== 'stunned' && m !== 'blinded') });
  return nettoyerEffetsMortOuDepart(s, id, 'est mort');
}

/**
 * Ce que `total` points de dégâts font à la cible : PV, blessure grave et jet de CON, mort ou mourant, dégâts d'argent du loup-garou.
 * `issue` absente : des dégâts sans attaque (le feu, la magie, le débordement de PM), aucune `derniereAttaque`.
 */
function subirDegats(s, { auteurId = null, cibleId, armeId = null, issue = null, precisions = {}, natures = [], d }, des) {
  const cible = participant(s, cibleId);
  const apres = appliquerBlessure(cible, d.total);
  const { grave, mortImmediate, jetCON, ...reste } = apres;
  // Loup-garou (Gardien p. 338) : les dégâts d'argent ne se régénèrent pas ; s'ils atteignent la moitié de ses PV totaux en un round, il meurt.
  const argent = cible.mortParArgent === true && natures.includes('argent') && d.total > 0;
  const argentRound = (cible.degatsArgentRound ?? 0) + (argent ? d.total : 0);
  const tueParArgent = argent && reste.etat !== 'mort' && 2 * argentRound >= cible.pvMax;
  const suiviArgent = argent ? { degatsArgentRound: argentRound, degatsArgent: (cible.degatsArgent ?? 0) + d.total } : {};
  // Des dégâts subis font perdre la visée (Gardien p. 100).
  s = maj(s, cibleId, { ...reste, ...suiviArgent, ...(tueParArgent ? { etat: 'mort' } : {}), ...(d.total > 0 && cible.vise ? { vise: null } : {}) });
  if (tueParArgent || mortImmediate) s = nettoyerMort(s, cibleId);
  if (issue) s = { ...s, derniereAttaque: { attaquantId: auteurId, cibleId, issue, armeId, ...precisions,
    ...(d.empale && d.total > 0 ? { empale: true } : {}), ...(grave ? { grave: true } : {}) } };
  const lacherSiHorsEtat = etat => {
    const q = participant(etat, cibleId);
    let r = q.etat !== 'actif' || grave ? lacherPrises(etat, q.id, q.etat !== 'actif' ? 'il est hors d’état' : 'il est gravement blessé') : etat;
    return suiteMagieSurDegats(r, cibleId, d.total);
  };
  s = noter(s, `${cible.nom} : ${cible.pv} → ${apres.pv} PV${grave ? ' — BLESSURE GRAVE' : ''}.`, grave ? 'alerte' : 'info');
  if (grave && armeId && armeDe(s, armeId)?.tronconneuse) {
    s = noter(s, `${armeDe(s, armeId).nom} inflige une blessure grave à ${cible.nom} : un membre est tranché (note 4, p. 408).`, 'alerte');
  }
  if (tueParArgent) return lacherSiHorsEtat(noter(s, `${cible.nom} meurt sur-le-champ : l’argent lui a retiré ${argentRound} PV ce round, au moins la moitié de ses ${cible.pvMax} PV (Gardien p. 338).`, 'alerte'));
  if (argent) s = noter(s, `${cible.nom} ne régénérera pas ces ${d.total} PV d’argent (${argentRound} ce round sur ${Math.ceil(cible.pvMax / 2)} qui le tueraient).`);
  if (mortImmediate) return lacherSiHorsEtat(noter(s, `${cible.nom} est tué sur le coup (dégâts supérieurs aux PV max).`, 'alerte'));
  if (jetCON) {
    const con = jetTest(des, { valeur: cible.carac.CON, malus: malusMauvaisOeil(cible, 'CON'), pour: 'con' });
    s = noter(s, decrireTest(cible.nom, 'CON (blessure grave)', con));
    const suite = suiteJetConBlessure(participant(s, cibleId), con.niveau);
    s = maj(s, cibleId, { etat: suite.etat });
    if (suite.etat === 'inconscient') s = noter(s, `${cible.nom} perd connaissance.`, 'alerte');
  }
  if (apres.etat === 'mourant') s = noter(s, `${cible.nom} est MOURANT : jet de CON à chaque round jusqu’aux premiers soins.`, 'alerte');
  if (apres.etat === 'inconscient' && !jetCON) s = noter(s, `${cible.nom} tombe inconscient (0 PV).`, 'alerte');
  return lacherSiHorsEtat(s);
}

/** Note 4 (p. 408) : rappel sur maladresse et panne de la tronçonneuse (rien d'automatique : le livre ne chiffre pas le doublement). */
const RAPPEL_MALADRESSE_TRONCONNEUSE = 'Maladresse à la tronçonneuse : 2D8 au porteur (note 4, p. 408) ; les risques de maladresse sont doublés, le livre ne donne pas le seuil : au Gardien.';
const textePanneMelee = arme => (arme.tronconneuse
  ? `${arme.nom} tombe en panne : le moteur cale ou la chaîne se bloque, au Gardien de dire la suite (p. 102 et note 4, p. 408).`
  : `${arme.nom} tombe en panne, au Gardien de dire la suite (p. 102).`);

/**
 * Dégâts, puis les effets de l'arme qui touche (« Étourd. », « Feu », p. 404) ; la prise tombe dans `subirDegats` dès que celui
 * qui tient est hors d'état ou gravement blessé (Gardien p. 94). `choix` : ce que le Gardien a réglé sur le coup en attente (`dureeEtourd`, `sansEffet`).
 */
function infligerDegats(state, params, des) {
  const cible = participant(state, params.cibleId);
  if (horsCarrure(params.arme, cible)) {
    let s = noter(state, `${cible.nom} (carrure ${Number(cible.carrure) || 0}) est trop massif pour ${params.arme.nom} : aucun effet au-delà de la carrure ${params.arme.carrureMax} (Gardien p. 408, note 2).`);
    if (params.issue) s = { ...s, derniereAttaque: { attaquantId: params.auteurId, cibleId: params.cibleId, issue: params.issue, armeId: params.arme.id, ...(params.precisions ?? {}) } };
    return s;
  }
  if (params.arme.testDexEtourd && params.choix?.sansEffet === true) {
    let s = noter(state, `${params.arme.nom} est sans effet sur ${cible.nom} (choix du Gardien — Gardien p. 408, note 3).`);
    if (params.issue) s = { ...s, derniereAttaque: { attaquantId: params.auteurId, cibleId: params.cibleId, issue: params.issue, armeId: params.arme.id, ...(params.precisions ?? {}) } };
    return s;
  }
  const immunise = parametresDegats(state, params).immunise;
  const sansDegats = !String(params.arme.des ?? '').trim();
  let s = state;
  if (sansDegats) {
    if (params.issue) s = { ...s, derniereAttaque: { attaquantId: params.auteurId, cibleId: params.cibleId, issue: params.issue, armeId: params.arme.id, ...(params.precisions ?? {}) } };
    if (immunise) return noter(s, `${cible.nom} est immunisé contre ${params.arme.nom} (seuls ${libelleNatures(cible.immuniteSauf)} l’affectent).`);
  } else {
    s = appliquerDegats(s, params, des);
    if (immunise) return s;
  }
  if (params.arme.etourdit) s = etourdir(s, params, des);
  if (params.arme.enflamme) s = enflammer(s, params, des);
  return s;
}

/**
 * Une salve ou une rafale qui touche (Gardien p. 102) : `ballesDeLaSalve` dit combien de balles touchent et combien empalent. Chaque balle a
 * ses dégâts (`calculerDegats`) : une balle qui empale au niveau du jet (extrême ou critique), une autre au niveau ordinaire, jamais au
 * maximum ; réduction de la cible, armure et Immunisation à chaque balle. Puis UN SEUL `subirDegats` avec le total : une salve est une seule
 * attaque, la blessure grave et la mort sur le coup se jugent sur le total, un seul jet de CON (p. 119 ; lecture de l'outil). Journal : une
 * ligne par balle, puis le total. « Étourd. » et « Feu » une fois par salve. Chaque `des.lancer` reçoit en quatrième argument le numéro de la
 * balle (prédiction des cases, `saisie-des.js`).
 */
function infligerSalve(state, { auteurId, cibleId, arme, niveau, difficulte, balles, issue, precisions = {}, tresLonguePortee = false, natures = [], choix = {} }, des) {
  const cible = participant(state, cibleId);
  const { touchent, empalent } = ballesDeLaSalve({ balles, niveau, difficulte });
  let s = noter(state, `${pluriel(touchent, 'balle')} sur ${balles} touche${touchent > 1 ? 'nt' : ''} ${cible.nom}${empalent ? `, dont ${empalent} qui empale${empalent > 1 ? 'nt' : ''}` : ''} (Gardien p. 102).`, 'resultat');
  const derniere = etat => ({ ...etat, derniereAttaque: { attaquantId: auteurId, cibleId, issue, armeId: arme.id, ...precisions } });
  if (horsCarrure(arme, cible)) return derniere(noter(s, `${cible.nom} (carrure ${Number(cible.carrure) || 0}) est trop massif pour ${arme.nom} : aucun effet au-delà de la carrure ${arme.carrureMax} (Gardien p. 408, note 2).`));
  if (arme.testDexEtourd && choix.sansEffet === true) return derniere(noter(s, `${arme.nom} est sans effet sur ${cible.nom} (choix du Gardien — Gardien p. 408, note 3).`));
  const base = parametresDegats(s, { auteurId, cibleId, arme, niveau: NIVEAU.ORDINAIRE, natures, tresLonguePortee });
  if (base.immunise) return derniere(noter(s, `Dégâts (${arme.nom}) : ${cible.nom} est immunisé contre cette arme (seuls ${libelleNatures(cible.immuniteSauf)} le blessent) = 0.`, 'degats'));
  if (String(arme.des ?? '').trim()) {
    let total = 0, empale = false;
    for (let i = 1; i <= touchent; i++) {
      const params = parametresDegats(s, { auteurId, cibleId, arme, niveau: i <= empalent ? niveau : NIVEAU.ORDINAIRE, natures, tresLonguePortee });
      const d = calculerDegats({ ...params, lancer: (e, motif) => des.lancer(e, motif, null, i) });
      let points = d.total, texteImm = '';
      // Immunisation (Gardien p. 240) : réserve d'armure qui s'use à chaque balle non magique.
      const imm = participant(s, cibleId).immunisation;
      if (!params.natures.includes('enchantee') && imm?.points > 0 && points > 0) {
        const absorbe = Math.min(imm.points, points), restant = imm.points - absorbe;
        points -= absorbe;
        s = restant > 0 ? maj(s, cibleId, { immunisation: { ...imm, points: restant } }) : sansCles(s, cibleId, ['immunisation']);
        texteImm = ` − Immunisation ${absorbe} (${restant > 0 ? `reste ${restant}` : 'épuisée'})`;
      }
      const reduction = params.reduction ? ` ÷ 2 (${estArmeAFeu(arme) && cible.reductionFeu ? 'armes à feu' : 'armes perforantes'})` : '';
      s = noter(s, `Balle ${i} (${arme.nom},${formeDesDegats(d)})${reduction}${params.armure ? ` − armure ${params.armure}` : ''}${texteImm} = ${points}.`, 'degats');
      total += points;
      empale = empale || (d.empale && points > 0);
    }
    s = noter(s, `Dégâts de la salve (${pluriel(touchent, 'balle')}, une seule attaque : blessure grave jugée sur le total) = ${total}.`, 'degats');
    s = subirDegats(s, { auteurId, cibleId, armeId: arme.id, issue, precisions, natures: base.natures, d: { total, empale } }, des);
  } else s = derniere(s);
  if (arme.etourdit) s = etourdir(s, { cibleId, arme, choix }, des);
  if (arme.enflamme) s = enflammer(s, { cibleId, arme }, des);
  return s;
}

// ---------------------------------------------------------------------------
// Explosions (rayon), feu et « Étourd. » (Gardien p. 404)
// ---------------------------------------------------------------------------

/** Diviseur des dégâts d'une explosion selon la tranche : rayon nominal, doublé, triplé (p. 404). */
export const DIVISEURS_ZONE = Object.freeze([1, 2, 4]);
export const LIBELLE_TRANCHES_ZONE = Object.freeze(['rayon nominal : dégâts complets', 'rayon doublé : ÷ 2', 'rayon triplé : ÷ 4']);

/**
 * Tranche d'une cible dans la zone : 0 (rayon nominal), 1 (rayon doublé), 2 (rayon triplé), ou `null` au-delà. `distance` au point
 * d'explosion, si le Gardien la donne, l'emporte sur `tranche` ; sans l'un ni l'autre, la cible est dans le rayon nominal.
 */
export function trancheDeZone(rayon, entree = {}) {
  const d = entree.distance;
  if (d !== null && d !== undefined && d !== '' && Number.isFinite(Number(d))) return Number(d) <= rayon ? 0 : Number(d) <= 2 * rayon ? 1 : Number(d) <= 3 * rayon ? 2 : null;
  return Number.isInteger(entree.tranche) && entree.tranche >= 0 && entree.tranche <= 2 ? entree.tranche : 0;
}

/** Une explosion est en attente : tir d'une arme à rayon, ou engin que le Gardien fait exploser. */
export const zoneEnAttente = (state, e = state.enAttente) => Boolean(e) && (e.type === 'explosion' || (e.type === 'tir' && armeDe(state, participant(state, e.attaquantId)?.armeTir)?.rayon > 0));
/** L'arme de l'explosion en attente, telle qu'elle part. */
export const armeDeZone = (state, e) => armeDuCoup(e.type === 'explosion' ? armeDe(state, e.armeId) : armeDe(state, participant(state, e.attaquantId).armeTir), e);

/** Cibles de la zone : celles du Gardien, sinon la cible visée si le jet a réussi (la grenade tombe sur elle) ; sinon personne (elle est tombée à côté). */
export function zoneDeLAttente(state, e = state.enAttente) {
  const choisies = Array.isArray(e.zone) ? e.zone : (e.type === 'tir' && e.attaque?.reussi ? [{ id: e.cibleId, tranche: 0 }] : []);
  const vues = new Set();
  return choisies.filter(x => participant(state, x.id) && !vues.has(x.id) && vues.add(x.id));
}

/** Niveau des dégâts de la zone : la réussite extrême du jet d'attaque donne les dégâts extrêmes de l'arme, sauf refus du Gardien (`zoneExtreme: false`). */
export const niveauDeZone = e => (e.attaque?.reussi && e.zoneExtreme !== false ? e.attaque.niveau : NIVEAU.ORDINAIRE);

/** Dés d'une cible : le d100 dit pour qui il est jeté (case de saisie) et son motif (CON ou Chance), le reste passe tel quel. */
const pourCible = (des, id) => ({ d100: (net, motif) => des.d100(net, id, motif), lancer: (e, motif) => des.lancer(e, motif) });

/**
 * Explosion en attente (Gardien p. 404) : UN SEUL jet de dégâts pour tous ; pour chaque cible cochée, ces dégâts sont divisés selon
 * sa tranche (÷ 1, ÷ 2, ÷ 4), puis sa protection, sa blessure grave et son jet de CON lui sont propres. Au-delà du rayon triplé : rien.
 */
function resoudreZone(state, e, des) {
  let s = { ...state, enAttente: null };
  const a = participant(s, e.attaquantId);
  const arme = armeDeZone(state, e);
  const niveau = niveauDeZone(e);
  const jets = [];
  const ders = [];
  if (e.type === 'tir') {
    s = noter(s, e.attaque.reussi ? `${arme.nom} de ${a.nom} atteint ${participant(s, e.cibleId).nom} et explose.`
      : `${arme.nom} de ${a.nom} tombe à côté de sa cible (Gardien p. 60)${Array.isArray(e.zone) ? ' ; le Gardien la fait exploser où il décide' : ' : personne n’est touché'}.`, 'resultat');
  } else s = noter(s, `${arme.nom} explose.`, 'resultat');
  for (const entree of zoneDeLAttente(state, e)) {
    const cible = participant(s, entree.id);
    const tranche = trancheDeZone(arme.rayon, entree);
    if (tranche === null) { s = noter(s, `${cible.nom} est au-delà du rayon triplé (${3 * arme.rayon} m) : aucun dégât (Gardien p. 404).`); continue; }
    if (cible.etat === 'mort') { s = noter(s, `${cible.nom} est déjà mort.`); continue; }
    s = noter(s, `${cible.nom} : ${LIBELLE_TRANCHES_ZONE[tranche]}.`);
    let i = 0;
    const desCible = {
      d100: (net, motif) => des.d100(net, cible.id, motif),
      lancer: (expression, motif) => {
        if (motif === 'etourdissement') return des.lancer(expression, motif, cible.id);
        if (i < jets.length) return jets[i++];
        const v = des.lancer(expression, motif);
        jets.push(v); i++;
        return v;
      }
    };
    const issue = e.type === 'tir' && cible.id === e.cibleId && e.attaque.niveau === NIVEAU.CRITIQUE ? 'critical' : 'hit';
    s = infligerDegats(s, { auteurId: a.id, cibleId: cible.id, arme, niveau, issue, diviseur: DIVISEURS_ZONE[tranche], tresLonguePortee: e.tresLonguePortee === true,
      natures: Array.isArray(e.natures) ? e.natures : [], charges: e.charges ?? 1, malusDegats: e.malusDegats ?? 0, choix: { dureeEtourd: e.dureeEtourd, sansEffet: e.sansEffet === true },
      precisions: e.couvert ? { couvert: true } : {} }, desCible);
    ders.push(s.derniereAttaque);
  }
  // Le contrat de la carte (v3) n'a qu'une cible par `fx.attack` : la première cible garde `derniereAttaque`, les autres partent chacune en `fx.attack` (fait « attaqueZone »).
  if (ders.length) {
    for (const d of ders.slice(1)) s = noterFait(s, 'attaqueZone', a.id, { cibleId: d.cibleId, issue: d.issue, armeId: d.armeId, ...(d.empale ? { empale: true } : {}), ...(d.grave ? { grave: true } : {}) });
    s = { ...s, derniereAttaque: ders[0] };
  } else if (e.type === 'tir') s = { ...s, derniereAttaque: { attaquantId: a.id, cibleId: e.cibleId, issue: 'miss', armeId: arme.id } };
  return s;
}

/**
 * Engin posé ou charge que le Gardien fait exploser sans jet d'attaque (mine, bombe tuyau, C-4 : compétence Explosifs, p. 59, aucun test n'est
 * nécessaire pour les poser). Il choisit ensuite les cibles et leur tranche (`choisirEnAttente`), puis résout.
 */
export function declencher(state, { auteurId, armeId } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const a = participant(state, auteurId), arme = armeDe(state, armeId);
  if (!a) return noter(state, `Participant introuvable : ${auteurId}.`, 'erreur');
  if (!peutAgir(a)) return noter(state, `${a.nom} ne peut pas agir.`, 'erreur');
  const couvert = refuserSiCouvert(state, auteurId);
  if (couvert) return couvert;
  if (!(arme?.rayon > 0)) return noter(state, `« ${arme?.nom ?? armeId} » n’a pas de rayon d’explosion.`, 'erreur');
  let s = compterAttaque(perdreVisee(state, auteurId), auteurId);
  s = noter(s, `${a.nom} fait exploser ${arme.nom} (rayon nominal ${arme.rayon} m, Gardien p. 404).`, 'action');
  return { ...s, enAttente: { type: 'explosion', attaquantId: auteurId, cibleId: null, armeId, attaque: null, chance: [] } };
}

/**
 * « Étourd. » (p. 404) : la cible n'agit plus pendant 1D6 rounds, ou la durée choisie par le Gardien (`choix.dureeEtourd`). Rien
 * au-delà de la carrure maximale de l'arme (note 2, p. 408). Les rounds comptent à partir du suivant ; le reste du round est perdu aussi.
 * Un second étourdissement ne raccourcit jamais un étourdissement en cours.
 */
function etourdir(state, { cibleId, arme, choix = {} }, des) {
  const c = participant(state, cibleId);
  if (!c || c.etat === 'mort') return state;
  if (horsCarrure(arme, c)) {
    return noter(state, `${c.nom} (carrure ${Number(c.carrure) || 0}) est trop massif pour ${arme.nom} : aucun effet au-delà de la carrure ${arme.carrureMax} (Gardien p. 408, note 2).`);
  }
  let s = state;
  if (arme.testDexEtourd) {
    if (Number.isFinite(c.carac?.DEX) && c.carac.DEX > 0) {
      const t = jetTest(des, { valeur: c.carac.DEX, difficulte: 'extreme', malus: malusMauvaisOeil(c, 'DEX'), pour: 'dex' });
      s = noter(s, decrireTest(c.nom, 'DEX extrême (spray lacrymogène)', t));
      if (t.reussi) return noter(s, `${c.nom} réussit son test extrême de DEX et évite ${arme.nom} : aucun effet (Gardien p. 408, note 3).`);
    }
  }
  const choisie = Number.isInteger(choix.dureeEtourd) && choix.dureeEtourd >= 1;
  const duree = choisie ? choix.dureeEtourd : des.lancer('1D6', 'etourdissement');
  const fin = Math.max(c.etourdi?.jusqua ?? 0, s.round + duree);
  const garde = Boolean(c.etourdi) && fin === c.etourdi.jusqua && s.round + duree < c.etourdi.jusqua;
  const marques = c.marques ?? [];
  // La cécité et l'impuissance de Tourmenter (p. 265) ne s'arrêtent pas avec un étourdissement ordinaire.
  const tourment = { ...(c.etourdi?.aveugle ? { aveugle: true } : {}), ...(c.etourdi?.impuissant ? { impuissant: true } : {}) };
  s = maj(s, cibleId, { etourdi: { ...tourment, jusqua: fin, duree: garde ? c.etourdi.duree : duree }, marques: marques.includes('stunned') ? marques : [...marques, 'stunned'] });
  if (arme.testDexEtourd) {
    const sansDex = !(Number.isFinite(c.carac?.DEX) && c.carac.DEX > 0) ? ' (cible sans DEX)' : '';
    return noter(s, garde
      ? `${c.nom}${sansDex} est temporairement aveuglé par ${arme.nom} et reste étourdi jusqu’au round ${fin} (${duree} round${duree > 1 ? 's' : ''} ne raccourcit pas l’étourdissement en cours, Gardien p. 404 et note 3 p. 408).`
      : `${c.nom}${sansDex} est temporairement aveuglé et étourdi par ${arme.nom} : il n’agit plus pendant ${duree} round${duree > 1 ? 's' : ''} (${choisie ? 'durée choisie par le Gardien' : '1D6'}, Gardien p. 404 et note 3 p. 408).`, 'alerte');
  }
  return noter(s, garde
    ? `${c.nom} reste étourdi jusqu’au round ${fin} (${duree} round${duree > 1 ? 's' : ''} de ${arme.nom} ne raccourcit pas l’étourdissement en cours, Gardien p. 404).`
    : `${c.nom} est étourdi par ${arme.nom} : il n’agit plus pendant ${duree} round${duree > 1 ? 's' : ''} (${choisie ? 'durée choisie par le Gardien' : '1D6'}, Gardien p. 404).`, 'alerte');
}

/**
 * Les étourdissements dont le dernier round est passé tombent, avec la marque « Sonné ». Tourmenter (p. 265) : seule la cécité cesse ;
 * l'impuissance dure 3D10 minutes, bien plus qu'un combat, et reste jusqu'à `leverImpuissance`.
 */
function finirEtourdissements(state) {
  let s = state;
  for (const p of state.participants) {
    if (!p.etourdi || state.round <= p.etourdi.jusqua) continue;
    if (p.etourdi.impuissant && !p.etourdi.aveugle) continue;
    if (p.etourdi.aveugle) {
      const { aveugle: _fini, ...reste } = p.etourdi;
      s = maj(s, p.id, { marques: (p.marques ?? []).filter(m => m !== 'blinded'), etourdi: { ...reste, impuissant: true } });
      if (p.etat !== 'mort') s = noter(s, `${p.nom} retrouve la vue mais reste réduit à l’impuissance : récupération complète en 3D10 minutes, à lever par le Gardien (Tourmenter, Gardien p. 265).`);
      continue;
    }
    s = sansCles(maj(s, p.id, { marques: (p.marques ?? []).filter(m => m !== 'stunned') }), p.id, ['etourdi']);
    if (p.etat !== 'mort') s = noter(s, `${p.nom} n’est plus étourdi.`);
  }
  return s;
}

/** Le Gardien dit les 3D10 minutes de Tourmenter écoulées : la cible peut agir à nouveau (p. 265). */
export function leverImpuissance(state, { id } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p?.etourdi?.impuissant && !p?.etourdi?.aveugle) return noter(state, `${p?.nom ?? id} n’est pas réduit à l’impuissance par Tourmenter.`, 'erreur');
  const s = sansCles(maj(state, id, { marques: (p.marques ?? []).filter(m => m !== 'stunned' && m !== 'blinded') }), id, ['etourdi']);
  return noter(s, `${p.nom} a entièrement récupéré de Tourmenter et peut agir à nouveau (3D10 minutes, Gardien p. 265).`);
}

/**
 * « Feu » (p. 404) : la cible réussit un test de Chance ou prend feu ; sans Chance (créature, PNJ), elle prend feu d'office.
 * Elle brûle au round suivant (`bruler`). Une cible qui brûle déjà ou qui est morte n'est pas concernée.
 */
function enflammer(state, { cibleId, arme }, des) {
  const c = participant(state, cibleId);
  if (!c || c.etat === 'mort' || c.enFeu) return state;
  let prend = true;
  let s = state;
  if (Number.isFinite(c.chance)) {
    const t = jetTest(des, { valeur: c.chance, pour: 'chance' });
    s = noter(s, decrireTest(c.nom, 'Chance (ne pas prendre feu)', t));
    prend = !t.reussi;
  }
  if (!prend) return noter(s, `${c.nom} ne prend pas feu.`);
  const marques = c.marques ?? [];
  s = maj(s, cibleId, { enFeu: { depuis: s.round, armeId: arme.id, base: minExpression(arme.des) }, marques: marques.includes('ablaze') ? marques : [...marques, 'ablaze'] });
  return noter(s, `${c.nom} prend feu${Number.isFinite(c.chance) ? '' : ' (sans Chance)'} : dégâts minimaux de ${arme.nom} (${minExpression(arme.des)}) au round suivant, doublés chaque round jusqu’à extinction (Gardien p. 404).`, 'alerte');
}

/**
 * Début de round : chaque participant qui brûle (`enFeu`, posé par la règle ; la marque « En feu » seule n'a aucun effet) subit les dégâts
 * minimaux de l'arme, doublés à chaque round depuis le round suivant. Immunité, demi-dégâts et protection comme tout coup « feu ».
 * `des` ne sert qu'au jet de CON d'une blessure grave ; sans lui, ce jet lève.
 */
function bruler(state, des) {
  let s = state;
  for (const p of state.participants) {
    const q = participant(s, p.id);
    if (!q.enFeu || q.etat === 'mort' || !(q.marques ?? []).includes('ablaze')) continue;
    const n = s.round - q.enFeu.depuis;
    if (n < 1) continue;
    const brut = q.enFeu.base * 2 ** (n - 1);
    const m = modificateursCible({ cible: q, arme: { type: 'melee', empalante: false }, natures: ['feu'] });
    const reduit = m.reduction === 'moitie' ? Math.floor(brut / 2) : brut;
    let total = m.immunise ? 0 : Math.max(0, reduit - m.armure);
    let texteImm = '';
    if (q.immunisation?.points > 0 && total > 0) {
      const absorbe = Math.min(q.immunisation.points, total);
      const restant = q.immunisation.points - absorbe;
      total -= absorbe;
      s = restant > 0 ? maj(s, q.id, { immunisation: { ...q.immunisation, points: restant } }) : sansCles(s, q.id, ['immunisation']);
      texteImm = ` − Immunisation ${absorbe} (${restant > 0 ? `reste ${restant}` : 'épuisée'})`;
    }
    s = noter(s, `${q.nom} brûle : dégâts minimaux ${q.enFeu.base}${n > 1 ? ` × ${2 ** (n - 1)} (doublés chaque round)` : ''}${m.immunise ? ` : immunisé contre le feu` : m.armure ? ` − armure ${m.armure}` : ''}${texteImm} = ${total}.`, 'degats');
    s = subirDegats(s, { cibleId: q.id, natures: ['feu'], d: { total, empale: false } },
      pourCible(des ?? { d100() { throw new RangeError('Jet de d100 manquant (blessure grave par le feu : saisie requise).'); }, lancer: e => lancerExpressionConst(e) }, q.id));
  }
  return s;
}
const lancerExpressionConst = e => { throw new RangeError(`Jet manquant pour ${e}.`); };

/** Le Gardien éteint un participant qui brûle (le livre : « jusqu'à ce qu'il éteigne les flammes »). */
export function eteindre(state, { id } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (p.etat === 'mort') return noter(state, `${p.nom} est mort.`, 'erreur');
  if (!p.enFeu) return noter(state, `${p.nom} ne brûle pas par la règle du feu.`, 'erreur');
  return noter(sansCles(maj(state, id, { marques: (p.marques ?? []).filter(m => m !== 'ablaze') }), id, ['enFeu']), `${p.nom} éteint les flammes.`, 'action');
}

/** Résout l'action en attente ; après un test de série résolu, la série finit si elle doit finir (`verifierFinSerie`). */
export function resoudreEnAttente(state, des) {
  const e = state.enAttente;
  const s = resoudreAttente(state, des);
  return e?.serie && !s.enAttente ? verifierFinSerie(s) : s;
}

function resoudreAttente(state, des) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const e = state.enAttente;
  if (!e) return state;
  if (e.type === 'sort') return resoudreSortEnAttente(state, e, des);
  if (e.type === 'sort-redoublement-rate') return resoudreRedoublementRate(state, e, des);
  if (e.type === 'tir' && e.panne) return resoudrePanne(state, e, des);
  if (zoneEnAttente(state, e)) return resoudreZone(state, e, des);
  let s = { ...state, enAttente: null };
  const a = participant(s, e.attaquantId), c = participant(s, e.cibleId);
  if (e.type === 'manoeuvre') return resoudreManoeuvre(s, e, des);
  // §9.3 : l'issue de l'attaque résolue est notée dans l'état (`derniereAttaque`) pour partir en `fx.attack` sur la carte.
  // La maladresse (Gardien p. 89) est celle de l'attaquant : une riposte qui porte part de l'autre pion, elle ne la montre pas.
  const maladresse = e.attaque.niveau === NIVEAU.MALADRESSE ? { maladresse: true } : {};
  const arme = e.type === 'tir' ? armeDuCoup(armeDe(s, a.armeTir), e) : armeDe(s, a.armeMelee);
  const precisions = e.couvert ? { couvert: true } : {};
  const sansToucher = (etat, issue) => ({ ...etat, derniereAttaque: { attaquantId: e.attaquantId, cibleId: e.cibleId, issue, armeId: arme.id, ...precisions, ...maladresse } });
  const coup = { natures: Array.isArray(e.natures) ? e.natures : [], charges: e.charges ?? 1, malusDegats: e.malusDegats ?? 0, choix: { dureeEtourd: e.dureeEtourd, sansEffet: e.sansEffet === true } };
  if (e.type === 'tir') {
    // L'arme à foudre qui a fondu au tir (`tirer`) se montre après le trait du tir : le dessin « Arme de Yith qui fond » part seul.
    const fondue = etat => (e.fonte ? noterFait(etat, 'montrerSurLaCarte', a.id, { nom: 'Arme de Yith qui fond', cibleId: c.id }) : etat);
    const allie = maladresseSurAllie(s, e);
    if (allie) {
      s = noter(s, `Maladresse en tirant dans la mêlée : le tir de ${a.nom} touche son allié ${allie.nom} (Gardien p. 101).${uneBalleSurAllie(e)}`, 'resultat');
      return fondue(infligerDegats(s, { auteurId: a.id, cibleId: allie.id, arme, niveau: NIVEAU.ORDINAIRE, issue: 'hit', precisions: { ...precisions, ...maladresse }, ...coup }, des));
    }
    if (!e.attaque.reussi) return fondue(sansToucher(noter(s, `Le tir de ${a.nom} manque ${c.nom}.`, 'resultat'), 'miss'));
    s = noter(s, `Le tir de ${a.nom} touche ${c.nom}.`, 'resultat');
    const issue = e.attaque.niveau === NIVEAU.CRITIQUE ? 'critical' : 'hit'; // 01 = réussite critique (Gardien p. 89)
    if (e.salve) {
      return infligerSalve(s, { auteurId: a.id, cibleId: c.id, arme, niveau: e.attaque.niveau, difficulte: e.attaque.difficulte, balles: e.salve.balles,
        issue, precisions, tresLonguePortee: e.tresLonguePortee === true, natures: coup.natures, choix: coup.choix }, des);
    }
    return fondue(infligerDegats(s, { auteurId: a.id, cibleId: c.id, arme, niveau: e.attaque.niveau, issue, precisions, tresLonguePortee: e.tresLonguePortee, ...coup }, des));
  }
  if (e.panne) s = noter(s, textePanneMelee(arme), 'resultat');
  if (e.panneDefense && armeDe(s, c.armeMelee)) s = noter(s, textePanneMelee(armeDe(s, c.armeMelee)), 'resultat');
  const r = resoudreMelee({ attaque: e.attaque, defense: e.defense, mode: e.mode, panne: e.panne === true, panneDefense: e.panneDefense === true });
  if (!r.touche) {
    const esquive = r.vainqueur === 'defenseur';
    return sansToucher(noter(s, esquive ? `${c.nom} esquive l’attaque de ${a.nom}.` : `Personne ne touche (${a.nom} contre ${c.nom}).`, 'resultat'), esquive ? 'dodged' : 'miss');
  }
  if (r.touche === 'attaquant' && e.contre) {
    s = noter(s, `${c.nom} répond par une manœuvre (${libelleBut(e.contre)}) et l’emporte sur ${a.nom} : pas de dégâts.`, 'resultat');
    return appliquerManoeuvre(s, { auteurId: c.id, cibleId: a.id, ...e.contre });
  }
  if (r.touche === 'defenseur') {
    const sansReussite = !estReussite(e.attaque.niveau);
    s = noter(s, sansReussite ? `${a.nom} touche ${c.nom} : sans défense, un jet raté qui n’est pas une maladresse porte (dégâts ordinaires, Gardien p. 95).`
      : `${a.nom} touche ${c.nom}.`, 'resultat');
    return infligerDegats(s, { auteurId: a.id, cibleId: c.id, arme, niveau: r.niveauDegats, issue: e.attaque.niveau === NIVEAU.CRITIQUE ? 'critical' : 'hit', natures: coup.natures, choix: coup.choix }, des);
  }
  // « Rendre les coups » gagné par la cible : le trait part de la cible vers l'attaquant qu'elle touche (§9.3). La riposte inflige des
  // dégâts ordinaires (resoudreMelee), jamais un critique.
  s = noter(s, `${c.nom} rend les coups et touche ${a.nom} !`, 'resultat');
  return infligerDegats(s, { auteurId: c.id, cibleId: a.id, arme: armeDe(s, c.armeMelee), niveau: r.niveauDegats, issue: 'hit', choix: coup.choix }, des);
}

export function annulerEnAttente(state) {
  const e = state.enAttente;
  if (!e) return state;
  // Une arme fondue au tir reste fondue : le dessin part quand même.
  const s = e.fonte ? noterFait(state, 'montrerSurLaCarte', e.attaquantId, { nom: 'Arme de Yith qui fond', cibleId: e.cibleId }) : state;
  // Un test de série abandonné reste compté (balles parties) : la série finit si elle doit finir.
  const apres = noter({ ...s, enAttente: null }, 'Action en attente abandonnée.');
  return e.serie ? verifierFinSerie(apres) : apres;
}

// ---------------------------------------------------------------------------
// Mourant
// ---------------------------------------------------------------------------

export function jetMourant(state, { id }, des) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (p.etat !== 'mourant') return noter(state, `${p.nom} n’est pas mourant.`, 'erreur');
  const con = jetTest(des, { valeur: p.carac.CON, malus: malusMauvaisOeil(p, 'CON') });
  let s = noter(state, decrireTest(p.nom, 'CON (mourant)', con));
  const suite = suiteJetConMourant(p, con.niveau);
  s = maj(s, id, { etat: suite.etat });
  if (suite.etat === 'mort') s = nettoyerMort(s, id);
  return noter(s, suite.etat === 'mort' ? `${p.nom} succombe à ses blessures.` : `${p.nom} s’accroche à la vie.`, 'alerte');
}

/** Premiers soins réussis : un mourant est stabilisé (inconscient), sinon +1 PV. */
export function premiersSoins(state, { id }) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (p.etat === 'mort') return noter(state, `${p.nom} est mort : plus rien à soigner.`, 'erreur');
  state = noterFait(state, 'premiersSoins', id);
  if (p.etat === 'mourant') return noter(maj(state, id, { etat: 'inconscient', pv: 1 }), `${p.nom} est stabilisé (1 PV, inconscient).`, 'info');
  return noter(maj(state, id, { pv: Math.min(p.pvMax, p.pv + 1) }), `${p.nom} récupère 1 PV.`, 'info');
}

// ---------------------------------------------------------------------------
// Santé mentale
// ---------------------------------------------------------------------------

/**
 * La créature se révèle : elle entre dans l'ordre au prochain round et chaque investigateur conscient fait son jet de
 * SAN. Un inconscient ou un mourant (inconscient, Gardien p. 107-108) ne voit rien : il ne jette pas. Sans coût de SAN
 * renseigné, la créature apparaît sans jet.
 */
export function revelerCreature(state, { id }, des) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const monstre = participant(state, id);
  let s = noterFait(maj(state, id, { cachee: false }), 'revelerCreature', id);
  if (!monstre.coutSan) return noter(s, `Apparition : ${monstre.nom} !`, 'alerte');
  s = noter(s, `Apparition : ${monstre.nom} ! Jets de SAN (${monstre.coutSan}).`, 'alerte');
  for (const pj of s.participants.filter(p => p.kind === 'PJ' && p.etat === 'actif')) {
    if (pj.aVu[id]) continue;
    s = jetSan(s, { id: pj.id, cout: monstre.coutSan, source: id }, des);
  }
  return s;
}

export function jetSan(state, { id, cout, source = null }, des) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const pj = participant(state, id);
  const test = jetTest(des, { valeur: pj.san, pour: 'san' });
  let s = noter(state, decrireTest(pj.nom, 'SAN', test));
  const perte = perteSan({ cout, niveau: test.niveau, lancer: des.lancer });
  const r = appliquerPerteSan({ san: pj.san, journee: pj.journeeSan }, perte);
  let folie = pj.folie, crise = null;
  s = noter(s, `${pj.nom} perd ${perte} SAN (${pj.san} → ${r.san} ; ${r.journee.perteJour} perdus aujourd’hui sur un seuil de ${Math.max(1, Math.floor(pj.san / 5))}).`, perte ? 'san' : 'info');
  if (r.jetIntRequis) {
    const int = jetTest(des, { valeur: pj.carac.INT, malus: malusMauvaisOeil(pj, 'INT'), pour: 'int' });
    s = noter(s, decrireTest(pj.nom, 'INT (comprendre l’horreur)', int));
    if (foliePassagere({ perte, niveauINT: int.niveau })) { folie = crise = 'temporaire'; s = noter(s, `${pj.nom} comprend ce que ses yeux ont vu : FOLIE TEMPORAIRE de 1D10 heures (crise passagère de 1D10 rounds).`, 'alerte'); }
    else s = noter(s, `${pj.nom} refoule l’horreur (jet d’INT raté) : pas de folie temporaire.`);
  }
  if (r.persistante) { folie = crise = 'persistante'; s = noter(s, `${pj.nom} a perdu 1/5 de sa SAN aujourd’hui : FOLIE PERSISTANTE.`, 'alerte'); }
  if (r.permanente) { folie = crise = 'permanente'; s = noter(s, `${pj.nom} sombre dans la folie permanente.`, 'alerte'); }
  if (perte > 0) s = noterFait(s, 'jetSan', id, { perte, ...(crise ? { folie: crise } : {}) });
  return maj(s, id, { san: r.san, journeeSan: r.journee, folie, aVu: source ? { ...pj.aVu, [source]: true } : pj.aVu });
}

// ---------------------------------------------------------------------------
// Test de compétence libre, Chance et redoublement
// ---------------------------------------------------------------------------

export function testLibre(state, { id, competence, difficulte = 'ordinaire', bonus = 0, malus = 0 }, des, { redouble = false } = {}) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const p = participant(state, id);
  const valeur = valeurDe(p, competence);
  if (!Number.isFinite(valeur)) return noter(state, `${p.nom} n’a pas de valeur pour « ${competence} ».`, 'erreur');
  const t = jetTest(des, { valeur, difficulte, bonus, malus: malus + malusMauvaisOeil(p, competence) });
  let s = noter(state, `${redouble ? 'Test redoublé — ' : ''}${decrireTest(p.nom, competence, t)}`, redouble ? 'action' : 'info');
  // Le livre ne dit pas qu'un test libre soit une « autre action » qui fait perdre la visée (p. 100) : elle est gardée, au Gardien d'en juger.
  if (p.vise) s = noter(s, `${p.nom} garde sa visée : le livre ne dit pas si ce test est une action (Gardien p. 100). Le Gardien la retire s’il le juge.`, 'alerte');
  return { ...s, dernierTest: { id, competence, ...t, redouble, chanceDepensee: false, typeTest: TYPE_TEST.COMPETENCE } };
}

export function redoublerDernierTest(state, des) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const d = state.dernierTest;
  if (!d) return state;
  const ok = peutRedoubler({ niveau: d.niveau, typeTest: d.typeTest, dejaRedouble: d.redouble, chanceDepensee: d.chanceDepensee });
  if (!ok.autorise) return noter(state, `Redoublement refusé : ${ok.raison}`, 'erreur');
  return testLibre(state, { id: d.id, competence: d.competence, difficulte: d.difficulte,
    bonus: Math.max(0, d.net ?? 0), malus: Math.max(0, -(d.net ?? 0)) }, des, { redouble: true });
}

export function chanceSurDernierTest(state) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const d = state.dernierTest;
  if (!d) return state;
  const p = participant(state, d.id);
  if (p.mauvaisOeil) return noter(state, `Chance refusée (${p.nom}) : sous l’effet du Mauvais Œil, il ne peut plus dépenser de Chance (Gardien p. 259).`, 'erreur');
  if (d.plongeon && !p.aCouvert) return noter(state, 'Chance refusée : le plongeon a été levé.', 'erreur');
  const r = depenseChance({ jet: d.jet, valeur: d.valeur, difficulte: d.difficulte, niveau: d.niveau, chance: p.chance, typeTest: d.typeTest, redouble: d.redouble });
  if (!r.autorise) return noter(state, `Chance refusée : ${r.raison}`, 'erreur');
  const niveau = niveauDuJet(r.nouveauJet, d.valeur, { difficulte: d.difficulte });
  let s = noter(noterFait(maj(state, d.id, { chance: r.chanceRestante }), 'chance', d.id),
    `${p.nom} dépense ${r.cout} point(s) de Chance : ${d.competence} réussi (${LIBELLE_NIVEAU[niveau]}, Chance ${r.chanceRestante}).`, 'chance');
  // L'Esquive d'un plongeon (p. 100) : la Chance la fait réussir, le dé malus du tireur suit.
  if (d.plongeon && p.aCouvert) {
    s = noter(maj(s, d.id, { aCouvert: { ...p.aCouvert, reussi: true } }), `Le plongeon réussit : 1 dé malus au tireur (Gardien p. 100).`, 'resultat');
  }
  return { ...s, dernierTest: { ...d, jet: r.nouveauJet, niveau, reussi: true, chanceDepensee: true } };
}

export const etatsDernierTest = state => {
  const d = state.dernierTest;
  if (!d) return null;
  const p = participant(state, d.id);
  return {
    redoubler: peutRedoubler({ niveau: d.niveau, typeTest: d.typeTest, dejaRedouble: d.redouble, chanceDepensee: d.chanceDepensee }),
    chance: p.mauvaisOeil ? { autorise: false, raison: 'Sous l’effet du Mauvais Œil (Gardien p. 259).' }
      : d.plongeon && !p.aCouvert ? { autorise: false, raison: 'Le plongeon a été levé : la Chance ne changerait plus rien.' }
      : p.kind === 'PJ' ? depenseChance({ jet: d.jet, valeur: d.valeur, difficulte: d.difficulte, niveau: d.niveau, chance: p.chance, typeTest: d.typeTest, redouble: d.redouble })
        : { autorise: false, raison: 'PNJ' }
  };
};

// ---------------------------------------------------------------------------
// Test opposé libre et égalité parfaite
// ---------------------------------------------------------------------------

/**
 * Test opposé entre deux participants, chacun avec sa compétence ou sa caractéristique (par exemple FOR contre FOR pour
 * se dégager d'une prise). Une égalité parfaite (même niveau, même valeur) n'a pas de vainqueur : l'état reste en
 * attente (`enAttente.type === 'egalite'`, lisible par `decisionEgalite`) jusqu'au choix du Gardien, voir
 * `trancherEgalite`. Les autres actions de la rencontre sont refusées tant que ce choix n'est pas fait.
 */
export function testOppose(state, params, des, { relance = false } = {}) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const { aId, aCompetence, bId, bCompetence, bonusA = 0, malusA = 0, bonusB = 0, malusB = 0 } = params;
  const a = participant(state, aId), b = participant(state, bId);
  const valeurA = valeurDe(a, aCompetence), valeurB = valeurDe(b, bCompetence);
  if (!Number.isFinite(valeurA)) return noter(state, `${a.nom} n’a pas de valeur pour « ${aCompetence} ».`, 'erreur');
  if (!Number.isFinite(valeurB)) return noter(state, `${b.nom} n’a pas de valeur pour « ${bCompetence} ».`, 'erreur');
  // Opposition de POU (Gardien p. 227) : un écart de 100 ou plus fait gagner le plus fort sans jet.
  if (aCompetence === 'POU' && bCompetence === 'POU') {
    const auto = ecartPouAutomatique(valeurA, valeurB);
    if (auto) {
      const gagnant = auto === 'a' ? a : b;
      let s = noter(state, `Test opposé : ${a.nom} (POU ${valeurA}) contre ${b.nom} (POU ${valeurB}).`, 'action');
      s = noter(s, `${gagnant.nom} l’emporte automatiquement sans jet (écart de POU ≥ 100, Gardien p. 227).`, 'resultat');
      return { ...s, enAttente: null, dernierOppose: { aId, bId, vainqueur: gagnant.id, egalite: false, aucun: false, auto: true } };
    }
  }
  const ta = { ...jetTest(des, { valeur: valeurA, bonus: bonusA, malus: malusA + malusMauvaisOeil(a, aCompetence) }), competence: aCompetence };
  const tb = { ...jetTest(des, { valeur: valeurB, bonus: bonusB, malus: malusB + malusMauvaisOeil(b, bCompetence) }), competence: bCompetence };
  let s = noter(state, `${relance ? 'Relance — ' : ''}Test opposé : ${a.nom} (${aCompetence}) contre ${b.nom} (${bCompetence}).`, 'action');
  s = noter(s, decrireTest(a.nom, aCompetence, ta));
  s = noter(s, decrireTest(b.nom, bCompetence, tb));
  const r = resoudreTestOppose(ta, tb);
  if (r.egalite) {
    s = noter(s, 'Égalité parfaite : aucun vainqueur. Au Gardien de choisir : match nul, ou les deux camps relancent les dés.', 'alerte');
    return { ...s, dernierOppose: { aId, bId, vainqueur: null, egalite: true, aucun: false },
      enAttente: { type: 'egalite', ...params, a: { id: aId, ...ta }, b: { id: bId, ...tb }, issues: r.issues } };
  }
  const gagnant = r.vainqueur === 'a' ? a : r.vainqueur === 'b' ? b : null;
  s = noter(s, gagnant ? `${gagnant.nom} l’emporte.` : 'Les deux échouent : personne ne l’emporte.', 'resultat');
  return { ...s, enAttente: null, dernierOppose: { aId, bId, vainqueur: gagnant ? gagnant.id : null, egalite: false, aucun: r.aucun } };
}

/** Choix du Gardien devant une égalité parfaite : `'nul'` / `'relance'` pour un test opposé libre ; `'a'` / `'b'` / `'deux'` / `'rien'` pour une opposition magique de POU (p. 227). */
export function trancherEgalite(state, { issue }, des) {
  const e = state.enAttente;
  if (!egaliteEnAttente(state)) return noter(state, 'Aucune égalité n’attend de décision.', 'erreur');
  if (e.type === 'egalite-pou') return trancherEgalitePou(state, e, issue, des);
  const choix = e.issues.find(i => i.id === issue);
  if (!choix) return noter(state, `Issue inconnue : ${issue} (attendu : ${e.issues.map(i => i.id).join(' ou ')}).`, 'erreur');
  const sans = { ...state, enAttente: null };
  if (!choix.relance) return noter({ ...sans, dernierOppose: { ...state.dernierOppose, issue: choix.id } }, `Égalité parfaite : ${choix.libelle.toLowerCase()} (décision du Gardien).`, 'resultat');
  const { type: _type, a: _a, b: _b, issues: _issues, ...params } = e;
  return testOppose(noter(sans, `Égalité parfaite : ${choix.libelle.toLowerCase()} (décision du Gardien).`, 'resultat'), params, des, { relance: true });
}

export { NIVEAU, LIBELLE_NIVEAU, estReussite, seuilDeDifficulte };

// ---------------------------------------------------------------------------
// Montré par le MJ : pouvoirs, gestes, marques et renvoi, sans règle appliquée
// ---------------------------------------------------------------------------

/**
 * Montre sur la carte un pouvoir ou un geste (`montrablesDe`, `effets-carte.js`) que l'outil ne résout pas : le MJ applique la règle,
 * rien ne change ici hors du journal.
 */
export function montrerSurLaCarte(state, { id, nom, cibleId = null } = {}) {
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  const cible = cibleId ? participant(state, cibleId) : null;
  if (cibleId && !cible) return noter(state, `Cible introuvable : ${cibleId}.`, 'erreur');
  if (p.etat === 'mort') return noter(state, `${p.nom} est mort : rien à montrer.`, 'erreur');
  return noter(noterFait(state, 'montrerSurLaCarte', id, { nom, ...(cible ? { cibleId: cible.id } : {}) }),
    `${p.nom} : « ${nom} »${cible ? ` sur ${cible.nom}` : ''}, montré sur la carte. La règle reste à appliquer par le Gardien.`);
}

/** Pose ou retire une marque du pion (`marque` : identifiant du contrat §5, `libelle` pour le journal). Aucune règle n'en découle. */
export function basculerMarque(state, { id, marque, libelle = marque } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  if (p.etat === 'mort') return noter(state, `${p.nom} est mort.`, 'erreur');
  const marques = p.marques ?? [];
  const posee = marques.includes(marque);
  let s = maj(state, id, { marques: posee ? marques.filter(m => m !== marque) : [...marques, marque] });
  // Retirer « Entravé ou saisi » à la main défait aussi les prises enregistrées et le désavantage qui venait d'elles.
  if (posee && marque === 'entangled') for (const t of tenants(p)) s = retirerPrise(s, id, t);
  // Retirer « En feu » ou « Sonné » à la main arrête aussi le feu ou l'étourdissement que la règle suivait.
  if (posee && marque === 'ablaze') s = sansCles(s, id, ['enFeu']);
  if (posee && marque === 'stunned') {
    if (p.etourdi?.aveugle) s = maj(s, id, { marques: participant(s, id).marques.filter(m => m !== 'blinded') });
    s = sansCles(s, id, ['etourdi']);
  }
  return noter(s, posee ? `${p.nom} n’est plus « ${libelle} ».` : `${p.nom} : « ${libelle} ». La règle reste à appliquer par le Gardien.`);
}

/** Une créature est renvoyée d'où elle vient : elle quitte le jeu comme un mort, avec sa propre fin sur la carte. */
export function renvoyerCreature(state, { id } = {}, des = null) {
  const p = participant(state, id);
  if (!p || p.kind !== 'CREATURE') return noter(state, 'Seule une créature peut être renvoyée.', 'erreur');
  if (p.etat === 'mort') return noter(state, `${p.nom} n’est plus en jeu.`, 'erreur');
  if (state.enAttente) return noter(state, 'Terminez d’abord l’action en attente.', 'erreur');
  let s = lacherPrises(noter(noterFait(nettoyerMort(maj(state, id, { etat: 'mort' }), id), 'renvoyerCreature', id), `${p.nom} est renvoyée par une faille.`, 'alerte'), id, 'elle est renvoyée');
  // Sa série de tirs part avec elle : restée ouverte, elle empêcherait les autres d'annoncer la leur.
  if (s.serieTir?.tireurId === id) s = finirSerie(s, 'elle est renvoyée');
  return s.round ? sauterInactifs(s, false, des) : s;
}


// ---------------------------------------------------------------------------
// Magie : Points de magie, incantation, premier lancement, redoublement,
// opposition de POU et effets des 20 sortilèges (Manuel du Gardien p. 162-166, 227, 232-265)
// ---------------------------------------------------------------------------

/** Fixe les PM d'un participant (entier ≥ 0 ; surplus au-dessus du maximum permis, Gardien p. 162-163). */
export function fixerPm(state, { id, pm } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  const n = Number(pm);
  if (!Number.isInteger(n) || n < 0) return noter(state, 'Les points de magie doivent être un entier positif ou nul.', 'erreur');
  const avant = pmDe(p), max = pmMaxDe(p);
  const s = maj(state, id, { pm: n, pmMax: max });
  return noter(s, `${p.nom} : PM fixés à ${n}/${max} (avant : ${avant})${n > max ? ' — surplus conservé, non régénéré (Gardien p. 163)' : ''}.`);
}

/**
 * Récupération de PM par heures écoulées (1/h, 2/h si POU > 100, 3/h si POU > 200…, Gardien p. 162-163).
 * `id` : un participant ou `null` pour tous les participants vivants. Ne dépasse jamais le max et ne rogne aucun surplus.
 */
export function recupererPm(state, { id = null, heures } = {}) {
  const refus = refuserSiAttente(state);
  if (refus) return refus;
  const h = Number(heures);
  if (!Number.isFinite(h) || h < 0) return noter(state, 'Le nombre d’heures écoulées doit être positif ou nul.', 'erreur');
  if (id !== null && !participant(state, id)) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  let s = state;
  for (const p of state.participants) {
    if (p.etat === 'mort' || (id !== null && p.id !== id)) continue;
    const avant = pmDe(p), max = pmMaxDe(p);
    const apres = recupererPmRegle({ pm: avant, pmMax: max, pou: p.carac.POU, heures: h });
    if (apres !== avant) {
      s = maj(s, p.id, { pm: apres, pmMax: max });
      s = noter(s, `${p.nom} récupère ${apres - avant} PM en ${h} h (${tauxRegenerationPm(p.carac.POU)}/h) : ${avant} → ${apres}/${max} (Gardien p. 162).`);
    } else if (avant > max) {
      s = noter(s, `${p.nom} conserve son surplus de PM (${avant}/${max}, non régénéré, Gardien p. 163).`);
    }
  }
  return s;
}

/**
 * Prépare un sort instantané pour le prochain round : +50 au rang de DEX (réutilise le mécanisme `dexInitiative` de
 * l'arme prête, sans cumul +100 ; Gardien p. 227).
 */
export function basculerSortPret(state, id) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p) return noter(state, `Participant introuvable : ${id}.`, 'erreur');
  const actif = p.sortInstantanePret !== true;
  const s = actif ? maj(state, id, { sortInstantanePret: true }) : sansCles(state, id, ['sortInstantanePret']);
  return noter(s, `${p.nom} ${actif ? 'prépare un sort instantané (+50 DEX au prochain round, Gardien p. 227)' : 'n’est plus en attente de sort instantané'}.`);
}

const desStrictsSiAbsent = des => des ?? {
  d100(net, pour) { throw new RangeError(`Jet de d100 manquant (${pour ?? 'magie'} : saisie requise).`); },
  lancer(e) {
    if (!analyserExpression(String(e)).some(t => t.faces)) return lancerExpression(String(e));
    throw new RangeError(`Jet manquant pour ${e} (saisie requise).`);
  }
};

function evaluerExpr(des, expr, pour = null, qui = null) {
  if (expr === null || expr === undefined || expr === '') return 0;
  const s = String(expr).trim();
  if (!s || s === '0') return 0;
  if (!analyserExpression(s).some(t => t.faces)) return Math.max(0, lancerExpression(s));
  return Math.max(0, desStrictsSiAbsent(des).lancer(s, pour, qui));
}

function ajouterMaitrise(state, id, cleSort) {
  const p = participant(state, id);
  if (!p || !cleSort) return state;
  const liste = [...new Set([...(p.sortsMaitrises ?? []), cleSort])];
  const rates = (p.sortsRates ?? []).filter(r => r.cleSort !== cleSort);
  let s = maj(state, id, { sortsMaitrises: liste });
  return rates.length ? maj(s, id, { sortsRates: rates }) : sansCles(s, id, ['sortsRates']);
}

function enregistrerSortRate(state, id, entree) {
  const p = participant(state, id);
  if (!p) return state;
  const autres = (p.sortsRates ?? []).filter(r => r.cleSort !== entree.cleSort);
  return maj(state, id, { sortsRates: [...autres, entree] });
}

function payerPmParticipant(state, id, exprPm, motif, des) {
  const cout = evaluerExpr(des, exprPm, 'coutPM', id);
  if (cout <= 0) return state;
  const p = participant(state, id);
  const avant = pmDe(p), max = pmMaxDe(p);
  const r = depensePm({ pm: avant, cout });
  let s = maj(state, id, { pm: r.pm, pmMax: max });
  s = noter(s, `${p.nom} dépense ${cout} PM (${motif}) : ${avant} → ${r.pm}/${max} PM${r.debordementPV ? ` ; ${r.debordementPV} point(s) retiré(s) des PV (1 pour 1, sans armure, Gardien p. 162-163)` : ''}.`);
  if (r.debordementPV > 0) {
    s = subirDegats(s, { cibleId: id, d: { total: r.debordementPV, empale: false } }, pourCible(desStrictsSiAbsent(des), id));
  }
  return s;
}

function payerSanParticipant(state, id, exprSan, motif, des) {
  if (!exprSan || String(exprSan).trim() === '' || String(exprSan).trim() === '0') return state;
  const p = participant(state, id);
  if (!p || p.kind !== 'PJ' || !Number.isFinite(p.san)) return state;
  if (p.san === 0) return noter(state, `${p.nom} est à 0 SAN : cela n’empêche pas d’utiliser la magie (Gardien p. 164).`);
  const perte = evaluerExpr(des, exprSan, 'coutSAN', id);
  const r = appliquerPerteSan({ san: p.san, journee: p.journeeSan }, perte);
  let folie = p.folie, crise = null;
  let s = noter(state, `${p.nom} perd ${perte} SAN (${motif} : ${p.san} → ${r.san} ; ${r.journee.perteJour} perdus aujourd’hui sur un seuil de ${Math.max(1, Math.floor(p.san / 5))}).`, perte ? 'san' : 'info');
  if (r.jetIntRequis) {
    const int = jetTest(desStrictsSiAbsent(des), { valeur: p.carac.INT, malus: malusMauvaisOeil(p, 'INT'), pour: 'int' });
    s = noter(s, decrireTest(p.nom, 'INT (comprendre l’horreur)', int));
    if (foliePassagere({ perte, niveauINT: int.niveau })) {
      folie = crise = 'temporaire';
      s = noter(s, `${p.nom} comprend l’horreur de la magie : FOLIE TEMPORAIRE de 1D10 heures (crise passagère de 1D10 rounds, Gardien p. 140 et 165).`, 'alerte');
    } else s = noter(s, `${p.nom} refoule l’horreur (jet d’INT raté) : pas de folie temporaire.`);
  }
  if (r.persistante) { folie = crise = 'persistante'; s = noter(s, `${p.nom} a perdu 1/5 de sa SAN aujourd’hui : FOLIE PERSISTANTE.`, 'alerte'); }
  if (r.permanente) { folie = crise = 'permanente'; s = noter(s, `${p.nom} sombre dans la folie permanente.`, 'alerte'); }
  if (perte > 0) s = noterFait(s, 'jetSan', id, { perte, ...(crise ? { folie: crise } : {}) });
  return maj(s, id, { san: r.san, journeeSan: r.journee, folie });
}

function payerPouParticipant(state, id, exprPou, motif, des) {
  const perte = evaluerExpr(des, exprPou, 'coutPOU', id);
  if (perte <= 0) return state;
  const p = participant(state, id);
  const avant = p.carac.POU ?? 0;
  const apres = Math.max(0, avant - perte);
  const nouveauMax = pmMax(apres);
  const s = maj(state, id, { ...baisseCarac(p, 'POU', perte), pmMax: nouveauMax });
  return noter(s, `${p.nom} sacrifie ${perte} POU (${motif}) : ${avant} → ${apres} POU (PM max ${nouveauMax}).`, 'alerte');
}

function payerCoutSort(state, id, cout, motif, des) {
  let s = payerPmParticipant(state, id, cout.pm, motif, des);
  if (participant(s, id)?.etat === 'mort') return s;
  s = payerSanParticipant(s, id, cout.san, motif, des);
  if (participant(s, id)?.etat === 'mort') return s;
  return payerPouParticipant(s, id, cout.pou, motif, des);
}

/**
 * Poussière de Suleiman sans choix du Gardien (p. 262, « extraterrestres et entités d’autres plans » seulement) : le mi-go est touché,
 * le Profond non, tous deux nommés au livre ; un investigateur ou un PNJ est humain, donc épargné. `null` : créature que le livre ne nomme pas.
 */
export const suleimanAuto = cible => (cible?.kind !== 'CREATURE' || cible.profilId === 'profond' ? false : cible.profilId === 'mi-go' ? true : null);

/** Normalise un sort du catalogue ou un sort libre du MJ et calcule son coût effectif. */
function preparerSort(state, params) {
  const { lanceurId, sortId = null, sortLibre = null, cibleId = null, pmInvestis = null, chairVivante = true,
    tranchesTai = null, palier = null, doses = 1, dosePrete = false, distance = 0, ciblesZone = null,
    armureCompte = false, bonusLanceur = 0, malusLanceur = 0, bonusCible = 0, malusCible = 0, cibleValide = null } = params;
  const lanceur = participant(state, lanceurId);
  if (!lanceur) return { erreur: `Lanceur introuvable : ${lanceurId}.` };
  if (!peutAgir(lanceur)) return { erreur: `${lanceur.nom} ne peut pas agir.` };
  if (lanceur.incantation) return { erreur: `${lanceur.nom} est déjà en train d’incanter ${lanceur.incantation.sort.nom}.` };

  let sort, cleSort;
  if (sortId) {
    sort = trouverSort(sortId);
    if (!sort) return { erreur: `Sort inconnu dans le catalogue : ${sortId}.` };
    cleSort = sort.id;
  } else if (sortLibre && String(sortLibre.nom ?? '').trim()) {
    const nom = String(sortLibre.nom).trim();
    const id = String(sortLibre.id ?? '').trim() || idDepuisNom(nom);
    const coutPOU = sortLibre.coutPOU && String(sortLibre.coutPOU).trim() !== '0' ? String(sortLibre.coutPOU).trim() : null;
    sort = {
      id, nom, libre: true, page: sortLibre.page ?? null,
      coutPM: sortLibre.coutPM !== undefined && sortLibre.coutPM !== null && String(sortLibre.coutPM).trim() !== '' ? String(sortLibre.coutPM).trim() : '0',
      coutSAN: sortLibre.coutSAN && String(sortLibre.coutSAN).trim() !== '' ? String(sortLibre.coutSAN).trim() : null,
      coutPOU, modeCout: 'fixe',
      tempsRounds: sortLibre.tempsRounds ?? 0,
      opposition: sortLibre.opposition === true ? 'POU' : (sortLibre.opposition || null),
      degats: sortLibre.degats && String(sortLibre.degats).trim() !== '' ? String(sortLibre.degats).trim() : null,
      duree: sortLibre.duree ?? null,
      effet: String(sortLibre.effet ?? '').trim(),
      puissant: sortLibre.puissant !== undefined ? Boolean(sortLibre.puissant) : Boolean(coutPOU),
      cibleRequise: Boolean(sortLibre.opposition || sortLibre.degats || cibleId)
    };
    cleSort = id;
  } else {
    return { erreur: 'Choisissez un sort du catalogue (`sortId`) ou décrivez un sort libre (`sortLibre.nom`).' };
  }

  const cibleEffId = sort.id === 'immunisation' ? (cibleId ?? lanceurId) : cibleId;
  const cible = cibleEffId ? participant(state, cibleEffId) : null;
  if (sort.cibleRequise && !cible) return { erreur: `Le sort ${sort.nom} exige une cible.` };
  if (cibleEffId && !cible) return { erreur: `Cible introuvable : ${cibleEffId}.` };
  if (cible && cible.etat === 'mort') return { erreur: `${cible.nom} est déjà mort.` };
  if (sort.id === 'immunisation' && cible.immunisation?.points > 0) {
    return { erreur: `${cible.nom} bénéficie déjà d’une Immunisation (${cible.immunisation.points} points restants) : ni renforcement ni relance avant épuisement (Gardien p. 240).` };
  }

  const options = {
    armureCompte: armureCompte === true || sortLibre?.armureCompte === true,
    bonusLanceur: entierPositif(bonusLanceur), malusLanceur: entierPositif(malusLanceur),
    bonusCible: entierPositif(bonusCible), malusCible: entierPositif(malusCible)
  };
  let coutBase;
  if (sort.modeCout === 'variable_fletrissement') {
    const n = Number(pmInvestis);
    if (!Number.isInteger(n) || n < 1) return { erreur: 'Flétrissement : saisissez un nombre entier de PM investis (au moins 1).' };
    options.pmInvestis = n;
    coutBase = { pm: String(n), san: String(Math.floor(n / 2)), pou: null };
  } else if (sort.modeCout === 'variable_immunisation') {
    const n = Number(pmInvestis);
    if (!Number.isInteger(n) || n < 1) return { erreur: 'Immunisation : saisissez un nombre entier de PM investis (au moins 1).' };
    options.pmInvestis = n;
    coutBase = { pm: String(n), san: '1D4', pou: null };
  } else if (sort.modeCout === 'variable_poing') {
    const n = Number(pmInvestis);
    const dist = Math.max(0, Number(distance) || 0);
    const coutPortee = dist > 10 ? Math.ceil((dist - 10) / 10) : 0;
    if (!Number.isInteger(n) || n < 1) return { erreur: 'Poing de Yog-Sothoth : saisissez les PM investis (au moins 1).' };
    const pmForce = n - coutPortee;
    if (pmForce < 1) return { erreur: `Poing de Yog-Sothoth à ${dist} m : il faut au moins ${coutPortee + 1} PM (${coutPortee} pour la portée + au moins 1 pour la FOR, Gardien p. 260).` };
    Object.assign(options, { pmInvestis: n, distance: dist, coutPortee, pmForce });
    coutBase = { pm: String(n), san: '1D6', pou: null };
  } else if (sort.modeCout === 'tranches_tai') {
    const vivante = chairVivante !== false;
    const coutParTranche = vivante ? 5 : 1;
    let tranches = tranchesTai !== null && tranchesTai !== undefined ? Number(tranchesTai)
      : pmInvestis !== null && pmInvestis !== undefined ? Math.floor(Number(pmInvestis) / coutParTranche)
        : Math.max(1, Math.floor((cible?.carac?.TAI ?? 15) / 15));
    if (!Number.isInteger(tranches) || tranches < 1) return { erreur: 'Fusion de la Chair : au moins 1 tranche de 15 TAI est requise.' };
    Object.assign(options, { chairVivante: vivante, tranchesTai: tranches });
    coutBase = { pm: String(tranches * coutParTranche), san: vivante ? '1D6' : '1D4', pou: null };
  } else if (sort.modeCout === 'palier_suggestion') {
    const clef = palier && Object.hasOwn(PALIERS_SUGGESTION, palier) ? palier
      : Number(pmInvestis) >= 15 ? 'dangereux' : Number(pmInvestis) >= 10 ? 'risque' : 'sansDanger';
    const p = PALIERS_SUGGESTION[clef];
    options.palier = clef;
    coutBase = { pm: String(p.pm), san: p.san, pou: null };
  } else if (sort.modeCout === 'dose_suleiman') {
    if (cibleValide === null && suleimanAuto(cible) === null) {
      return { erreur: `Poussière de Suleiman sur ${cible.nom} : le livre ne nomme pas cette créature (Gardien p. 262). Choisissez « entité non terrestre valide » ou « sans effet sur cette cible ». Rien n’est dépensé.` };
    }
    const d = Number(doses);
    if (!Number.isInteger(d) || d < 1) return { erreur: 'Poussière de Suleiman : le nombre de doses est un entier d’au moins 1.' };
    Object.assign(options, { doses: d, dosePrete: dosePrete === true, ...(cibleValide !== null ? { cibleValide: cibleValide === true } : {}) });
    coutBase = { pm: dosePrete === true ? '0' : String(10 * Math.ceil(d / 3)), san: null, pou: null };
  } else {
    if (sort.id === 'signe-rouge-shudde-mell') {
      options.ciblesZone = Array.isArray(ciblesZone)
        ? ciblesZone.filter(z => participant(state, z?.id)).map(z => ({ id: z.id, zone: z.zone === 'loin' ? 'loin' : 'proche' }))
        : (cible ? [{ id: cible.id, zone: 'proche' }] : []);
    }
    coutBase = { pm: sort.coutPM ?? '0', san: sort.coutSAN ?? null, pou: sort.coutPOU ?? null };
  }
  return { lanceur, cible, cibleEffId, sort, cleSort, options, coutBase };
}

function effectuerOppositionPou(state, { lanceurId, cibleId, bonusLanceur = 0, malusLanceur = 0, bonusCible = 0, malusCible = 0 }, des) {
  const l = participant(state, lanceurId), c = participant(state, cibleId);
  const auto = ecartPouAutomatique(l.carac.POU, c.carac.POU);
  if (auto) {
    const gagnant = auto === 'a' ? l : c;
    const s = noter(state, `Opposition de POU (${l.nom} ${l.carac.POU} contre ${c.nom} ${c.carac.POU}) : ${gagnant.nom} l’emporte automatiquement sans jet (écart ≥ 100, Gardien p. 227).`, 'resultat');
    return { state: s, opposition: { auto: true, resultat: { vainqueur: auto, auto: true, egalite: false, aucun: false, issues: [] } } };
  }
  const tl = { ...jetTest(desStrictsSiAbsent(des), { valeur: l.carac.POU, bonus: bonusLanceur, malus: malusLanceur + malusMauvaisOeil(l, 'POU'), pour: 'pou-lanceur' }), competence: 'POU' };
  const tc = { ...jetTest(desStrictsSiAbsent(des), { valeur: c.carac.POU, bonus: bonusCible, malus: malusCible + malusMauvaisOeil(c, 'POU'), pour: 'pou-cible' }), competence: 'POU' };
  let s = noter(state, decrireTest(l.nom, 'POU (opposition)', tl));
  s = noter(s, decrireTest(c.nom, 'POU (opposition)', tc));
  const resultat = resoudreOppositionPou(tl, tc);
  return { state: s, opposition: { auto: false, lanceur: tl, cible: tc, resultat } };
}

/** Pose l'incantation longue et l'écrit au journal. Un lanceur que le coût du sort vient d'abattre ouvre aussitôt la question au Gardien (p. 165). */
function poserIncantation(state, id, incantation, texte, type) {
  const s = noter(maj(state, id, { incantation }), texte, type);
  return participant(s, id).etat === 'actif' ? s : suiteMagieSurDegats(s, id, 0);
}

/**
 * Fait avancer le sort après la maîtrise (ou directement pour un sort maîtrisé / PNJ) : lance l'incantation longue
 * si plusieurs rounds en combat, ou jette l'opposition / prépare l'effet.
 */
function avancerApresMaitrise(state, { lanceurId, cibleId, sort, cleSort, options, coutBase, dejaEnCours = false }, des) {
  let s = state;
  const lanceur = participant(s, lanceurId);
  const duree = dejaEnCours ? 1
    : sort.tempsRounds === '1D3' ? evaluerExpr(des, '1D3', 'temps', lanceurId)
      : sort.id === 'poussiere-suleiman' ? (options.doses ?? 1)
        : (Number(sort.tempsRounds) || 0);

  if (!dejaEnCours && duree === 0 && !lanceur.sortInstantanePret) {
    s = noter(s, `Sort instantané : rang de DEX + 50 (Gardien p. 227 ; activez « sort prêt » avant le round pour l’ordre DEX).`);
  }

  // Sort de plusieurs rounds en combat : incantation en cours jusqu'au tour du lanceur du bon round (p. 227).
  if (!dejaEnCours && s.round > 0 && duree >= 2) {
    const roundFin = s.round + duree - 1;
    if (sort.id === 'sortilege-mort') {
      const opp = effectuerOppositionPou(s, { lanceurId, cibleId, ...options }, des);
      s = opp.state;
      if (opp.opposition.resultat.egalite) {
        s = noter(s, 'Égalité parfaite de POU (concentration round 1 de Sortilège de Mort) : au Gardien de trancher (Gardien p. 227).', 'alerte');
        return { ...s, enAttente: { type: 'egalite-pou', suite: 'concentration', lanceurId, cibleId, sort, cleSort, options, coutBase, duree, roundDebut: s.round, roundFin,
          opposition: opp.opposition, a: { id: lanceurId, ...opp.opposition.lanceur }, b: { id: cibleId, ...opp.opposition.cible }, issues: ISSUES_EGALITE_POU } };
      }
      return { ...s, enAttente: { type: 'sort', phase: 'concentration', lanceurId, cibleId, sort, cleSort, options, coutBase, duree, roundDebut: s.round, roundFin,
        opposition: opp.opposition, ciblesEffet: opp.opposition.resultat.vainqueur === 'a' ? [cibleId] : [] } };
    }
    return poserIncantation({ ...s, enAttente: null }, lanceurId, { sort, cleSort, cibleId, options, coutBase, roundDebut: s.round, roundFin, roundsTotal: duree, oppositionParRound: false, interruptionEnAttente: null },
      `${lanceur.nom} commence l’incantation de ${sort.nom} (${duree} rounds : aboutira à son tour du round ${roundFin}, Gardien p. 227).`, 'action');
  }

  // Sort instantané, 1 round, hors combat (round 0), ou incantation qui vient d'aboutir : opposition ou effet.
  if (sort.opposition === 'POU' || sort.opposition === 'POU_PAR_ROUND') {
    const opp = effectuerOppositionPou(s, { lanceurId, cibleId, ...options }, des);
    s = opp.state;
    if (opp.opposition.resultat.egalite) {
      s = noter(s, `Égalité parfaite de POU sur ${sort.nom} : au Gardien de choisir l’issue (Gardien p. 227).`, 'alerte');
      return { ...s, enAttente: { type: 'egalite-pou', suite: 'effet', lanceurId, cibleId, sort, cleSort, options, coutBase,
        opposition: opp.opposition, a: { id: lanceurId, ...opp.opposition.lanceur }, b: { id: cibleId, ...opp.opposition.cible }, issues: ISSUES_EGALITE_POU } };
    }
    const ciblesEffet = opp.opposition.resultat.vainqueur === 'a' ? [cibleId] : [];
    return { ...s, enAttente: { type: 'sort', phase: 'effet', lanceurId, cibleId, sort, cleSort, options, coutBase, opposition: opp.opposition, ciblesEffet } };
  }
  if (sort.opposition === 'JET_POU') {
    const t = jetTest(desStrictsSiAbsent(des), { valeur: lanceur.carac.POU, bonus: options.bonusLanceur ?? 0, malus: (options.malusLanceur ?? 0) + malusMauvaisOeil(lanceur, 'POU'), pour: 'pou-lanceur' });
    s = noter(s, decrireTest(lanceur.nom, `POU (${sort.nom})`, t));
    return { ...s, enAttente: { type: 'sort', phase: 'effet', lanceurId, cibleId, sort, cleSort, options, coutBase, testPou: t, ciblesEffet: t.reussi ? [cibleId] : [] } };
  }
  return { ...s, enAttente: { type: 'sort', phase: 'effet', lanceurId, cibleId, sort, cleSort, options, coutBase, ciblesEffet: cibleId ? [cibleId] : [] } };
}

/**
 * Lance un sortilège du catalogue (`sortId`) ou un sort libre du MJ (`sortLibre`).
 * Paie les coûts (PM avec débordement PV 1:1, SAN par le chemin normal, POU permanent), consomme l'action du tour,
 * fait le test majeur de POU pour le premier lancement d'un PJ (jamais pour PNJ/créature), gère le temps d'incantation
 * (instantané, 1 round, n rounds) et prépare l'opposition / la résolution (`resoudreEnAttente`).
 */
export function lancerSort(state, params = {}, des = null) {
  const refus = refuserSiAttente(state) ?? refuserSiCouvert(state, params.lanceurId);
  if (refus) return refus;
  const prep = preparerSort(state, params);
  if (prep.erreur) return noter(state, prep.erreur, 'erreur');
  const { lanceur, cible, cibleEffId, sort, cleSort, options, coutBase } = prep;

  let s = compterAttaque(perdreVisee(state, lanceur.id), lanceur.id);
  const pageTxt = sort.page ? ` (Gardien p. ${sort.page})` : '';
  s = noter(s, `${lanceur.nom} lance ${sort.nom}${cible && cible.id !== lanceur.id ? ` sur ${cible.nom}` : ''}${pageTxt}.`, 'action');
  if (sort.id === 'fletrissement' && (options.pmInvestis % 2 === 1)) {
    s = noter(s, `Flétrissement : ${options.pmInvestis} PM → ${Math.floor(options.pmInvestis / 2)} SAN (arrondi à l’inférieur, le livre ne précise pas l’arrondi).`);
  }

  s = payerCoutSort(s, lanceur.id, coutBase, sort.nom, des);
  if (participant(s, lanceur.id).etat === 'mort') {
    return noter(noterFait(s, 'montrerSurLaCarte', lanceur.id, { nom: 'Rater un sort', ...(cibleEffId ? { cibleId: cibleEffId } : {}) }),
      `${lanceur.nom} succombe au coût du sort avant son achèvement.`, 'alerte');
  }

  // Premier lancement (Gardien p. 164) : PJ seulement, test majeur de POU. PNJ et créatures : jamais de test.
  const besoinPremierTest = lanceur.kind === 'PJ' && !estSortMaitrise(participant(s, lanceur.id), cleSort) && params.maitrise !== true;
  if (besoinPremierTest) {
    const l = participant(s, lanceur.id);
    const test = { ...jetTest(desStrictsSiAbsent(des), { valeur: l.carac.POU, difficulte: 'majeure', malus: malusMauvaisOeil(l, 'POU'), pour: 'incantation' }), competence: 'POU' };
    s = noter(s, decrireTest(l.nom, `POU majeur (premier lancement : ${sort.nom})`, test));
    if (test.niveau === NIVEAU.MALADRESSE) {
      s = noterFait(s, 'montrerSurLaCarte', lanceur.id, { nom: 'Rater un sort', ...(cibleEffId ? { cibleId: cibleEffId } : {}) });
      return noter({ ...s, enAttente: null }, `Maladresse au premier lancement de ${sort.nom} : rien ne se passe, ni Chance ni redoublement possibles (Gardien p. 79, 87 et 164). Il faudra réapprendre le sort (2D6 semaines, test majeur d’INT).`, 'alerte');
    }
    return { ...s, enAttente: { type: 'sort', phase: 'premier-lancement', lanceurId: lanceur.id, cibleId: cibleEffId, sort, cleSort, options, coutBase, test, redouble: false } };
  }

  return avancerApresMaitrise(s, { lanceurId: lanceur.id, cibleId: cibleEffId, sort, cleSort, options, coutBase }, des);
}

/**
 * Redouble le premier lancement raté d'un sort par un PJ (immédiatement depuis l'attente ou plus tard depuis `sortsRates`,
 * Gardien p. 164-165). Repaie tout le coût, jette un nouveau test majeur de POU (sans Chance possible, p. 87) ;
 * réussi : sort normal + maîtrisé ; raté : attente `sort-redoublement-rate` (coût × 1D6 + table 1D8, puis sort part + maîtrisé).
 */
export function redoublerSort(state, { lanceurId, sortId = null, cleSort = null, cibleId = null, table = null, ligne = null } = {}, des = null) {
  const refus = refuserSiEgalite(state) ?? refuserSiCouvert(state, lanceurId);
  if (refus) return refus;
  const e = state.enAttente;
  let source = null, depuisAttente = false;
  if (e?.type === 'sort' && e.phase === 'premier-lancement' && e.lanceurId === lanceurId && !e.test.reussi) {
    source = e;
    depuisAttente = true;
  } else if (e) {
    return noter(state, 'Terminez d’abord l’action en attente.', 'erreur');
  } else {
    const l = participant(state, lanceurId);
    if (!l) return noter(state, `Lanceur introuvable : ${lanceurId}.`, 'erreur');
    const cle = cleSort ?? sortId;
    source = cle ? (l.sortsRates ?? []).find(r => r.cleSort === cle) : (l.sortsRates ?? []).at(-1);
    if (!source) return noter(state, `${l.nom} n’a aucun sort raté à redoubler.`, 'erreur');
  }

  const l = participant(state, lanceurId);
  if (l.kind !== 'PJ') return noter(state, 'Seul un investigateur redouble un premier lancement.', 'erreur');
  if (!peutAgir(l)) return noter(state, `${l.nom} ne peut pas agir.`, 'erreur');
  if (estSortMaitrise(l, source.cleSort)) return noter(state, `${l.nom} maîtrise déjà ${source.sort.nom}.`, 'erreur');

  const cibleEffId = cibleId ?? source.cibleId;
  let s = depuisAttente ? { ...state, enAttente: null } : compterAttaque(perdreVisee(state, lanceurId), lanceurId);
  s = noter(s, `${l.nom} redouble son premier lancement de ${source.sort.nom} en repayant le coût (Gardien p. 164).`, 'action');
  s = payerCoutSort(s, lanceurId, source.coutBase, `${source.sort.nom} (redoublement)`, des);
  if (participant(s, lanceurId).etat === 'mort') {
    return noter(noterFait(s, 'montrerSurLaCarte', lanceurId, { nom: 'Rater un sort', ...(cibleEffId ? { cibleId: cibleEffId } : {}) }),
      `${l.nom} succombe en repayant le coût du redoublement.`, 'alerte');
  }

  const lApres = participant(s, lanceurId);
  const test = { ...jetTest(desStrictsSiAbsent(des), { valeur: lApres.carac.POU, difficulte: 'majeure', malus: malusMauvaisOeil(lApres, 'POU'), pour: 'incantation' }), competence: 'POU' };
  s = noter(s, decrireTest(lApres.nom, `POU majeur redoublé (${source.sort.nom})`, test));
  if (test.reussi) {
    s = ajouterMaitrise(s, lanceurId, source.cleSort);
    s = noter(s, `Redoublement réussi : ${source.sort.nom} fonctionne sans conséquence négative et est désormais maîtrisé (Gardien p. 164).`, 'resultat');
    return avancerApresMaitrise(s, { lanceurId, cibleId: cibleEffId, sort: source.sort, cleSort: source.cleSort, options: source.options, coutBase: source.coutBase }, des);
  }
  const tableDefaut = table === 2 || table === 'table2' ? 2 : table === 1 || table === 'table1' ? 1 : (source.sort.puissant ? 2 : 1);
  s = noter(s, `Redoublement raté ! Le sort fonctionne quand même, mais le coût habituel est multiplié par 1D6 + effet collatéral (Table ${tableDefaut}, 1D8 ou choix du Gardien, p. 164-165).`, 'alerte');
  return { ...s, enAttente: { type: 'sort-redoublement-rate', lanceurId, cibleId: cibleEffId, sort: source.sort, cleSort: source.cleSort,
    options: source.options, coutBase: source.coutBase, test, redouble: true, table: tableDefaut, ligne: Number.isInteger(ligne) ? ligne : null } };
}

function resoudreRedoublementRate(state, e, des) {
  let s = { ...state, enAttente: null };
  const l = participant(s, e.lanceurId);
  const mult = evaluerExpr(des, '1D6', 'multiplicateur', e.lanceurId);
  const pmMult = e.coutBase.pm && String(e.coutBase.pm).trim() !== '0' ? multiplierExpression(String(e.coutBase.pm), mult) : null;
  const sanMult = e.coutBase.san ? multiplierExpression(String(e.coutBase.san), mult) : null;
  const pouMult = e.coutBase.pou && String(e.coutBase.pou).trim() !== '0' ? multiplierExpression(String(e.coutBase.pou), mult) : null;
  s = noter(s, `Conséquences du redoublement raté (1D6 = ${mult}) : surcoût ${[pmMult && `${pmMult} PM`, sanMult && `${sanMult} SAN`, pouMult && `${pouMult} POU`].filter(Boolean).join(', ')} (Gardien p. 164-165).`, 'alerte');
  s = payerCoutSort(s, e.lanceurId, { pm: pmMult, san: sanMult, pou: pouMult }, `${e.sort.nom} (× ${mult})`, des);
  const ligne = Number.isInteger(e.ligne) ? e.ligne : evaluerExpr(des, '1D8', 'table-collaterale', e.lanceurId);
  const eff = effetCollateral(e.table, ligne);
  s = noter(s, `Effet collatéral (Table ${eff.table}, ligne ${eff.ligne}) : ${eff.texte} — non appliqué automatiquement, au Gardien (Gardien p. 164).`, 'alerte');
  s = ajouterMaitrise(s, e.lanceurId, e.cleSort);
  s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Rater un sort', ...(e.cibleId ? { cibleId: e.cibleId } : {}) });
  if (participant(s, e.lanceurId).etat === 'mort') {
    return noter(s, `${l.nom} succombe aux conséquences du redoublement.`, 'alerte');
  }
  s = noter(s, `${e.sort.nom} fonctionne quand même et est désormais maîtrisé par ${l.nom} (Gardien p. 164-165).`, 'resultat');
  return avancerApresMaitrise(s, { lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort, options: e.options, coutBase: e.coutBase }, des);
}

/** Décision du Gardien quand un lanceur est blessé ou abattu pendant son incantation (Gardien p. 165). */
export function deciderInterruption(state, { id, interrompre } = {}) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const p = participant(state, id);
  if (!p?.incantation?.interruptionEnAttente) return noter(state, `${p?.nom ?? id} n’a aucune question d’interruption en attente.`, 'erreur');
  if (interrompre === true) {
    const nomSort = p.incantation.sort.nom;
    let s = sansCles(state, id, ['incantation']);
    s = noterFait(s, 'montrerSurLaCarte', id, { nom: 'Rater un sort', ...(p.incantation.cibleId ? { cibleId: p.incantation.cibleId } : {}) });
    return noter(s, `Incantation de ${nomSort} par ${p.nom} INTERROMPUE : le coût reste payé ; les tables d’effets collatéraux peuvent inspirer le Gardien (Gardien p. 165).`, 'alerte');
  }
  let s = maj(state, id, { incantation: { ...p.incantation, interruptionEnAttente: null } });
  s = noter(s, `${p.nom} garde sa concentration et continue l’incantation de ${p.incantation.sort.nom} (décision du Gardien, p. 165).`);
  if (s.enAttente) return s;
  if (acteurCourant(s)?.id === id) return verifierIncantationTour(s);
  // Lanceur hors d'état dont le rang est passé ce round : son tour ne viendra pas, le sort suit son cours tout de suite.
  const rang = s.ordre.findIndex(o => o.id === id);
  return !peutAgir(p) && rang >= 0 && rang < s.indexTour ? verifierIncantationTour(s, participant(s, id)) : s;
}

/** Arrête un effet de sort actif sur décision du Gardien (ou par identifiant de participant + sort). */
export function arreterEffetSort(state, { effetId = null, id = null, sortId = null } = {}) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const liste = state.effetsSorts ?? [];
  const cibleEff = effetId ? liste.find(x => x.id === effetId)
    : liste.find(x => (!id || x.cibleId === id || x.lanceurId === id) && (!sortId || x.sortId === sortId));
  if (!cibleEff) {
    // Cas Mauvais Œil / Immunisation arrêtés directement par id+sortId
    const p = id ? participant(state, id) : null;
    if (p && sortId === 'mauvais-oeil' && p.mauvaisOeil) return leverMauvaisOeil(state, id, 'levé par le Gardien');
    if (p && sortId === 'immunisation' && p.immunisation) return noter(sansCles(state, id, ['immunisation']), `Immunisation de ${p.nom} retirée par le Gardien.`);
    return noter(state, 'Aucun effet de sort correspondant à arrêter.', 'erreur');
  }
  return retirerEffetSort(state, cibleEff.id, 'arrêté par le Gardien');
}

/** Met à jour les cibles dans la zone d'un effet actif (Signe Rouge de Shudde M'ell : proche ≤ 10 m, loin 10-30 m). */
export function configurerEffetSort(state, { effetId, ciblesZone = [] } = {}) {
  const refus = refuserSiEgalite(state);
  if (refus) return refus;
  const liste = state.effetsSorts ?? [];
  const eff = liste.find(x => x.id === effetId);
  if (!eff) return noter(state, `Effet de sort introuvable : ${effetId}.`, 'erreur');
  const propres = ciblesZone.filter(z => participant(state, z?.id)).map(z => ({ id: z.id, zone: z.zone === 'loin' ? 'loin' : 'proche' }));
  const majListe = liste.map(x => (x.id === effetId ? { ...x, ciblesZone: propres } : x));
  return noter({ ...state, effetsSorts: majListe }, `${eff.nom} : cibles en zone mises à jour (${propres.length}).`);
}

function nouvelIdEffet(state, sortId) {
  const n = (state.effetsSorts ?? []).length + 1;
  let id = `${sortId}-${state.round}-${n}`;
  const pris = new Set((state.effetsSorts ?? []).map(x => x.id));
  for (let i = n; pris.has(id); i++) id = `${sortId}-${state.round}-${i}`;
  return id;
}

function ajouterEffetSort(state, entree) {
  return { ...state, effetsSorts: [...(state.effetsSorts ?? []), entree] };
}

function leverMauvaisOeil(state, cibleId, raison) {
  const p = participant(state, cibleId);
  if (!p?.mauvaisOeil) return state;
  const restore = Number.isFinite(p.mauvaisOeil.chanceAvant) ? { chance: p.mauvaisOeil.chanceAvant } : {};
  let s = sansCles(maj(state, cibleId, restore), cibleId, ['mauvaisOeil']);
  const restants = (s.effetsSorts ?? []).filter(x => !(x.sortId === 'mauvais-oeil' && x.cibleId === cibleId));
  s = restants.length ? { ...s, effetsSorts: restants } : (s.effetsSorts ? { ...s, effetsSorts: [] } : s);
  return noter(s, `Mauvais Œil sur ${p.nom} terminé (${raison})${Number.isFinite(restore.chance) ? ` : Chance restaurée à ${restore.chance}` : ''} (Gardien p. 259).`);
}

function retirerEffetSort(state, effetId, raison) {
  const liste = state.effetsSorts ?? [];
  const eff = liste.find(x => x.id === effetId);
  if (!eff) return state;
  let s = { ...state, effetsSorts: liste.filter(x => x.id !== effetId) };
  if (eff.sortId === 'mauvais-oeil' && eff.cibleId) return leverMauvaisOeil(s, eff.cibleId, raison);
  if (eff.sortId === 'poigne-nyogtha' && eff.cibleId && participant(s, eff.cibleId)?.paralyse) {
    s = sansCles(s, eff.cibleId, ['paralyse']);
  }
  return noter(s, `${eff.nom}${eff.cibleId && participant(s, eff.cibleId) ? ` sur ${participant(s, eff.cibleId).nom}` : ''} prend fin (${raison}).`);
}

function infligerDegatsMagiques(state, { cibleId, brut, nomSort, armureCompte = false, mortAZero = false }, des) {
  const cible = participant(state, cibleId);
  const armure = armureCompte ? (Number(cible.armure) || 0) : 0;
  const total = Math.max(0, brut - armure);
  let s = noter(state, `Dégâts (${nomSort}, ${brut})${armureCompte && armure ? ` − armure ${armure} (choix du Gardien)` : cible.armure ? ' (armure ignorée, Gardien p. 96)' : ''} = ${total}.`, 'degats');
  s = subirDegats(s, { cibleId, d: { total, empale: false } }, pourCible(desStrictsSiAbsent(des), cibleId));
  if (mortAZero && participant(s, cibleId).pv === 0 && participant(s, cibleId).etat !== 'mort') {
    s = nettoyerMort(maj(s, cibleId, { etat: 'mort' }), cibleId);
    s = noter(s, `${cible.nom} atteint 0 PV sous ${nomSort} : son corps éclate (mort immédiate) !`, 'alerte');
  }
  return s;
}

/** Applique les effets d'un sort résolu sur une cible donnée (ou sans cible pour Brume / Signe Rouge). */
function appliquerEffetSurCible(state, e, cibleId, des) {
  const { sort, lanceurId, options } = e;
  const lanceur = participant(state, lanceurId);
  const cible = cibleId ? participant(state, cibleId) : null;
  const armureCompte = options.armureCompte === true;
  let s = state;

  if (sort.libre) {
    if (sort.degats && cible) {
      const brut = evaluerExpr(des, sort.degats, 'degats', cibleId);
      s = infligerDegatsMagiques(s, { cibleId, brut, nomSort: sort.nom, armureCompte }, des);
    }
    if (sort.effet || sort.duree) {
      const roundFin = Number.isInteger(sort.duree) && s.round > 0 ? s.round + sort.duree - 1 : null;
      if (cible || roundFin !== null) {
        s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: sort.page, lanceurId, cibleId: cible?.id ?? null,
          lieAuLanceur: false, depuisRound: s.round, roundFin, note: sort.effet || `${sort.nom}` });
      }
      s = noter(s, `${sort.nom}${cible ? ` sur ${cible.nom}` : ''} : ${sort.effet || 'effet actif'}${sort.duree ? ` (durée : ${sort.duree})` : ''}.`, 'resultat');
    }
    return s;
  }

  switch (sort.id) {
    case 'atrophie-membre': {
      const deg = evaluerExpr(des, '1D8', 'degats', cibleId);
      s = infligerDegatsMagiques(s, { cibleId, brut: deg, nomSort: sort.nom, armureCompte }, des);
      const perteCon = evaluerExpr(des, '2D10', 'perteCON', cibleId);
      const c1 = participant(s, cibleId);
      const newCon = Math.max(0, (c1.carac.CON || 0) - perteCon);
      const newPvMax = pvMax(newCon, c1.carac.TAI);
      s = maj(s, cibleId, { ...baisseCarac(c1, 'CON', perteCon), pvMax: newPvMax, pv: Math.min(c1.pv, newPvMax) });
      s = noter(s, `${c1.nom} perd ${perteCon} CON de façon permanente (${c1.carac.CON} → ${newCon}, PV max ${newPvMax}) ; un membre dépérit (Gardien p. 232).`, 'alerte');
      if (participant(s, cibleId).kind === 'PJ' && participant(s, cibleId).etat !== 'mort') {
        s = jetSan(s, { id: cibleId, cout: '1D4/1D8' }, desStrictsSiAbsent(des));
      } else if (participant(s, cibleId).etat !== 'mort') {
        s = noter(s, `${c1.nom} (hors PJ) : perte de 1D4/1D8 SAN au Gardien si applicable (p. 232).`);
      }
      return s;
    }
    case 'chant-hastur': {
      const deg = evaluerExpr(des, '1D6', 'degats', cibleId);
      s = infligerDegatsMagiques(s, { cibleId, brut: deg, nomSort: sort.nom, armureCompte, mortAZero: true }, des);
      if (participant(s, cibleId).etat !== 'mort') {
        s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 233, lanceurId, cibleId,
          lieAuLanceur: true, depuisRound: s.round, roundFin: null, toursActifs: 1, armureCompte,
          note: '1D6 PV/round ; APP −3D10 tous les 2 rounds ; CON −3D10 tous les 4 rounds ; 1D4 PM + 1D4 SAN/round.' });
      }
      return noter(s, `Rappel Chant d’Hastur : nuit et Aldébaran visible ; un chant défensif en opposition neutralise les deux (Gardien p. 233).`);
    }
    case 'fletrissement': {
      return infligerDegatsMagiques(s, { cibleId, brut: options.pmInvestis, nomSort: sort.nom, armureCompte }, des);
    }
    case 'fusion-chair': {
      const expr = `${options.tranchesTai}D4`;
      const deg = evaluerExpr(des, expr, 'degats', cibleId);
      s = infligerDegatsMagiques(s, { cibleId, brut: deg, nomSort: sort.nom, armureCompte }, des);
      return noter(s, `Rappel Fusion de la Chair (p. 240) : déformations (visage → cécité/surdité/étouffement au Gardien) ; témoins : test de SAN 1/1D6.`);
    }
    case 'poigne-nyogtha': {
      const deg = evaluerExpr(des, '1D3', 'degats', cibleId);
      s = infligerDegatsMagiques(s, { cibleId, brut: deg, nomSort: sort.nom, armureCompte, mortAZero: true }, des);
      s = payerPmParticipant(s, lanceurId, String(2 * deg), `${sort.nom} (2 × ${deg} dégâts)`, des);
      const cApres = participant(s, cibleId), lApres = participant(s, lanceurId);
      if (cApres.etat !== 'mort' && lApres.etat === 'actif') {
        s = maj(s, cibleId, { paralyse: true });
        s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 260, lanceurId, cibleId,
          lieAuLanceur: true, depuisRound: s.round, roundFin: null, armureCompte,
          note: 'Paralysé ; POU opposé chaque round ; 1D3 PV/round ; 2 × dégâts en PM au lanceur.' });
        s = noter(s, `${cApres.nom} est temporairement paralysé sous l’étreinte de ${sort.nom} (Gardien p. 260).`, 'alerte');
      }
      return s;
    }
    case 'poussiere-suleiman': {
      const valide = options.cibleValide ?? suleimanAuto(cible) ?? false;
      if (!valide) return noter(s, `Poussière de Suleiman sans effet sur ${cible.nom} (extraterrestres et entités d’autres plans seulement, sans effet sur Profond ou shoggoth, Gardien p. 262).`, 'resultat');
      const deg = evaluerExpr(des, `${options.doses ?? 1}D20`, 'degats', cibleId);
      return infligerDegatsMagiques(s, { cibleId, brut: deg, nomSort: sort.nom, armureCompte }, des);
    }
    case 'signe-rouge-shudde-mell': {
      const zones = options.ciblesZone ?? [];
      s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 264, lanceurId, cibleId: null,
        ciblesZone: zones, lieAuLanceur: true, depuisRound: s.round, roundFin: null, armureCompte,
        note: 'Actif dès le round suivant : 3 PM + 1 PV/round au sorcier ; ≤ 10 m : 1D3 PV ; 10-30 m : 1 PV ; barrière opaque protège.' });
      return noter(s, `Signe Rouge de Shudde M’ell formé : ses effets se manifestent dès le round suivant (3 PM + 1 PV/round au sorcier, Gardien p. 264).`, 'resultat');
    }
    case 'sortilege-mort': {
      const deg = evaluerExpr(des, '1D3', 'degats', cibleId);
      s = infligerDegatsMagiques(s, { cibleId, brut: deg, nomSort: `${sort.nom} (phase 1 : cloques)`, armureCompte }, des);
      if (participant(s, cibleId).etat !== 'mort') {
        s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 265, lanceurId, cibleId,
          lieAuLanceur: false, depuisRound: s.round, roundFin: null, phase: 1, armureCompte,
          note: 'Phase 1 (1D3) faite → round suivant 1D6, puis 1D10/round + feu (brûle de l’intérieur).' });
      }
      return s;
    }
    case 'souffle-profondeurs': {
      const marques = cible.marques ?? [];
      s = maj(s, cibleId, { marques: marques.includes('prone') ? marques : [...marques, 'prone'] });
      s = noter(s, `${cible.nom} tombe au sol, les poumons emplis d’eau de mer (Gardien p. 265).`, 'alerte');
      const deg = evaluerExpr(des, '1D8', 'degats', cibleId);
      s = infligerDegatsMagiques(s, { cibleId, brut: deg, nomSort: sort.nom, armureCompte }, des);
      if (participant(s, cibleId).etat !== 'mort') {
        const cNow = participant(s, cibleId);
        const con = jetTest(desStrictsSiAbsent(des), { valeur: cNow.carac.CON, difficulte: 'extreme', malus: malusMauvaisOeil(cNow, 'CON'), pour: 'con-sort' });
        s = noter(s, decrireTest(cNow.nom, 'CON extrême (Souffle des Profondeurs)', con));
        if (con.reussi) s = noter(s, `${cNow.nom} recrache l’eau de mer : Souffle des Profondeurs cesse immédiatement (Gardien p. 265).`, 'resultat');
        else {
          s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 265, lanceurId, cibleId,
            lieAuLanceur: false, depuisRound: s.round, roundFin: null, armureCompte,
            note: '1D8 PV/round jusqu’à réussite d’un test extrême de CON.' });
        }
      }
      return s;
    }
    case 'immunisation': {
      const points = evaluerExpr(des, `${options.pmInvestis}D6`, 'immunisation', cibleId);
      s = maj(s, cibleId, { immunisation: { points, max: points, lanceurId, depuisRound: s.round } });
      return noter(s, `${cible.nom} reçoit ${points} points d’armure d’Immunisation contre les attaques non magiques (24 h ou jusqu’à usure, Gardien p. 240).`, 'resultat');
    }
    case 'deflagration-mentale': {
      if (cible.kind !== 'PJ' || !Number.isFinite(cible.san)) {
        return noter(s, `${cible.nom} subit Déflagration Mentale : −5 SAN et folie temporaire (hors PJ, au Gardien, p. 238-239).`, 'resultat');
      }
      const r = appliquerPerteSan({ san: cible.san, journee: cible.journeeSan }, 5);
      let folie = 'temporaire', crise = 'temporaire';
      if (r.persistante) { folie = crise = 'persistante'; }
      if (r.permanente) { folie = crise = 'permanente'; }
      s = noter(s, `${cible.nom} perd 5 SAN (${cible.san} → ${r.san}) et tombe sous le coup d’une FOLIE ${folie.toUpperCase()} (crise passagère puis flashbacks/cauchemars, Gardien p. 238-239).`, 'alerte');
      s = noterFait(s, 'jetSan', cibleId, { perte: 5, folie: crise });
      return maj(s, cibleId, { san: r.san, journeeSan: r.journee, folie });
    }
    case 'domination': {
      const roundFin = s.round > 0 ? s.round + 1 : null;
      s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 239, lanceurId, cibleId,
        lieAuLanceur: false, depuisRound: s.round, roundFin, note: 'Obéit sans exception jusqu’à la fin du round suivant.' });
      return noter(s, `${cible.nom} est sous Domination jusqu’à la fin du round ${roundFin ?? 'suivant'} (ordre intelligible, brisé s’il contredit sa nature, Gardien p. 239).`, 'resultat');
    }
    case 'fascination': {
      s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 240, lanceurId, cibleId,
        lieAuLanceur: false, depuisRound: s.round, roundFin: null, note: 'Figé jusqu’à un assaut physique ou un événement choquant.' });
      return noter(s, `${cible.nom} est figé par Fascination jusqu’à un assaut physique ou un événement choquant (Gardien p. 240).`, 'resultat');
    }
    case 'instiller-peur': {
      if (cible.vise) s = maj(s, cibleId, { vise: null });
      s = interrompreChargement(s, cibleId);
      if (participant(s, cibleId).incantation) {
        const nomInc = participant(s, cibleId).incantation.sort.nom;
        s = sansCles(s, cibleId, ['incantation']);
        s = noterFait(s, 'montrerSurLaCarte', cibleId, { nom: 'Rater un sort' });
        s = noter(s, `Instiller la Peur brise la concentration de ${cible.nom} : incantation de ${nomInc} interrompue (Gardien p. 240).`, 'alerte');
      }
      for (const eff of (s.effetsSorts ?? []).filter(x => x.lieAuLanceur && x.lanceurId === cibleId)) {
        s = retirerEffetSort(s, eff.id, `Instiller la Peur brise la concentration de ${cible.nom}, Gardien p. 240`);
      }
      if (participant(s, cibleId).kind === 'PJ' && participant(s, cibleId).etat !== 'mort') {
        s = jetSan(s, { id: cibleId, cout: '0/1D6' }, desStrictsSiAbsent(des));
      } else {
        s = noter(s, `${cible.nom} subit Instiller la Peur (0/1D6 SAN au Gardien si applicable, p. 240).`);
      }
      return noter(s, `${cible.nom} ressent le besoin impérieux de trouver un endroit sûr, au calme (Gardien p. 240).`, 'resultat');
    }
    case 'brume-rlyeh': {
      const duree = evaluerExpr(des, '1D6+4', 'duree', lanceurId);
      const roundFin = s.round > 0 ? s.round + duree - 1 : null;
      s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 257, lanceurId, cibleId: null,
        lieAuLanceur: false, depuisRound: s.round, roundFin, duree, note: `Brume épaisse 3 × 3 × 5 m devant ${lanceur.nom}, obscurcit la vision (${duree} rounds).` });
      return noter(s, `Brume de R’lyeh (3 × 3 × 5 m perpendiculaire au regard de ${lanceur.nom}) : dure ${duree} rounds${roundFin ? ` (jusqu’au round ${roundFin})` : ''} (Gardien p. 257).`, 'resultat');
    }
    case 'mauvais-oeil': {
      const chanceAvant = Number.isFinite(cible.chance) ? cible.chance : null;
      const nouvelleChance = chanceAvant !== null ? Math.floor(chanceAvant / 2) : null;
      s = maj(s, cibleId, { ...(nouvelleChance !== null ? { chance: nouvelleChance } : {}),
        mauvaisOeil: { lanceurId, chanceAvant, depuisRound: s.round } });
      s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 259, lanceurId, cibleId,
        lieAuLanceur: false, depuisRound: s.round, roundFin: null,
        note: 'Chance ÷ 2 (dépense/gain interdits), 1 dé malus aux caractéristiques, panne d’arme à feu dès 75+, Invoquer/Contrôler ÷ 2.' });
      return noter(s, `${cible.nom} subit le Mauvais Œil${nouvelleChance !== null ? ` (Chance ${chanceAvant} → ${nouvelleChance}, dépense interdite)` : ''}, 1 dé malus aux tests de caractéristiques, panne d’arme à feu à 75+ (Gardien p. 259).`, 'alerte');
    }
    case 'poing-yog-sothoth': {
      const forSort = evaluerExpr(des, `${2 * options.pmForce}D10`, 'forSort', lanceurId);
      const recul = Math.max(0, Math.floor((forSort - (cible.carac.TAI || 0)) / 3));
      s = noter(s, `Poing de Yog-Sothoth : FOR ${forSort} (${2 * options.pmForce}D10) contre ${cible.nom} (CON ${cible.carac.CON}, TAI ${cible.carac.TAI}) — recul de ${recul} m (Gardien p. 260).`, 'resultat');
      let assomme = false;
      if (forSort >= (cible.carac.CON || 0) + 100) {
        assomme = true;
        s = noter(s, `FOR ${forSort} dépasse CON + 100 : impossible de résister (limites humaines, Gardien p. 79) — ${cible.nom} est assommé !`, 'alerte');
      } else {
        const diff = difficulteContreValeur(forSort);
        const con = jetTest(desStrictsSiAbsent(des), { valeur: cible.carac.CON, difficulte: diff, malus: malusMauvaisOeil(cible, 'CON'), pour: 'con-sort' });
        s = noter(s, decrireTest(cible.nom, `CON ${LIBELLE_DIFFICULTE[diff]} (Poing de Yog-Sothoth, exemple p. 260 / règle p. 75)`, con));
        assomme = !con.reussi;
      }
      if (assomme && cible.etat === 'actif') {
        s = maj(s, cibleId, { etat: 'inconscient' });
        s = lacherPrises(s, cibleId, 'il est assommé');
        s = suiteMagieSurDegats(s, cibleId, 0);
        s = noter(s, `${cible.nom} est assommé par le choc (inconscient) et repoussé de ${recul} m.`, 'alerte');
      } else {
        s = noter(s, `${cible.nom} garde ses esprits mais est repoussé de ${recul} m.`);
      }
      return s;
    }
    case 'suggestion-mentale': {
      const dureeRounds = cible.kind === 'PJ' ? (lanceur.carac.INT || 1) : null;
      const roundFin = dureeRounds && s.round > 0 ? s.round + dureeRounds - 1 : null;
      s = ajouterEffetSort(s, { id: nouvelIdEffet(s, sort.id), sortId: sort.id, nom: sort.nom, page: 265, lanceurId, cibleId,
        lieAuLanceur: false, depuisRound: s.round, roundFin, note: `Suggestion Mentale (${PALIERS_SUGGESTION[options.palier]?.libelle ?? options.palier}).` });
      const rappels = [
        dureeRounds ? `durée ${dureeRounds} round(s) (INT du sorcier${roundFin ? `, jusqu’au round ${roundFin}` : ''})` : 'durée selon le Gardien (PNJ)',
        options.palier === 'dangereux' && 'ordre extrême : un 2e test opposé de POU est requis au livre (p. 265)',
        (cible.carac.INT || 0) > (lanceur.carac.INT || 0) && `INT de ${cible.nom} > INT de ${lanceur.nom} : nouveau test de POU tous les 10 rounds (p. 265)`
      ].filter(Boolean).join(' ; ');
      return noter(s, `${cible.nom} est soumis à Suggestion Mentale — ${rappels} (Gardien p. 265).`, 'resultat');
    }
    case 'malediction-azathoth': {
      const pertePou = evaluerExpr(des, '3D6', 'pertePOU', cibleId);
      const avant = cible.carac.POU || 0;
      const apres = Math.max(0, avant - pertePou);
      const newPmMax = pmMax(apres);
      s = maj(s, cibleId, { ...baisseCarac(cible, 'POU', pertePou), pmMax: newPmMax });
      return noter(s, `Terrible Malédiction d’Azathoth : ${cible.nom} perd ${pertePou} POU (${avant} → ${apres} POU, PM max ${newPmMax}, Gardien p. 265).`, 'alerte');
    }
    case 'tourmenter': {
      const duree = evaluerExpr(des, '1D6', 'duree', cibleId);
      const fin = Math.max(cible.etourdi?.jusqua ?? 0, s.round + duree);
      const marques = [...new Set([...(cible.marques ?? []), 'stunned', 'blinded'])];
      s = maj(s, cibleId, { etourdi: { jusqua: fin, duree, aveugle: true, impuissant: true }, marques });
      s = noter(s, `${cible.nom} est tourmenté : aveuglé pendant ${duree} round(s) et réduit à l’impuissance pendant 3D10 minutes, jusqu’à ce que le Gardien la lève (Gardien p. 265).`, 'alerte');
      if (participant(s, cibleId).kind === 'PJ' && participant(s, cibleId).etat !== 'mort') {
        s = jetSan(s, { id: cibleId, cout: '1/1D6+1' }, desStrictsSiAbsent(des));
      } else {
        s = noter(s, `${cible.nom} (hors PJ) : 1/1D6+1 SAN au Gardien si applicable (p. 265).`);
      }
      return s;
    }
    default:
      return s;
  }
}

function resoudreSortEnAttente(state, e, des) {
  let s = { ...state, enAttente: null };
  const l = participant(s, e.lanceurId);
  if (e.phase === 'premier-lancement') {
    if (!e.test.reussi) {
      s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Rater un sort', ...(e.cibleId ? { cibleId: e.cibleId } : {}) });
      s = enregistrerSortRate(s, e.lanceurId, { cleSort: e.cleSort, sort: e.sort, cibleId: e.cibleId, options: e.options, coutBase: e.coutBase });
      return noter(s, `Premier lancement de ${e.sort.nom} raté par ${l.nom} : rien ne se passe (Gardien p. 164). Redoublement possible en repayant le coût, ou réapprentissage (2D6 semaines + INT majeur).`, 'resultat');
    }
    s = ajouterMaitrise(s, e.lanceurId, e.cleSort);
    s = noter(s, `${l.nom} réussit son premier lancement et maîtrise désormais ${e.sort.nom} (Gardien p. 164).`, 'resultat');
    return avancerApresMaitrise(s, { lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort, options: e.options, coutBase: e.coutBase }, des);
  }
  if (e.phase === 'abouti') {
    return avancerApresMaitrise(s, { lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort, options: e.options, coutBase: e.coutBase, dejaEnCours: true }, des);
  }
  if (e.phase === 'concentration-a-jeter') {
    const opp = effectuerOppositionPou(s, { lanceurId: e.lanceurId, cibleId: e.cibleId, ...e.options }, des);
    s = opp.state;
    if (opp.opposition.resultat.egalite) {
      s = noter(s, `Égalité parfaite de POU (concentration de ${e.sort.nom}) : au Gardien de trancher (Gardien p. 227).`, 'alerte');
      return { ...s, enAttente: { type: 'egalite-pou', suite: 'concentration', lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort,
        options: e.options, coutBase: e.coutBase, roundDebut: e.roundDebut, roundFin: e.roundFin, duree: e.duree,
        opposition: opp.opposition, a: { id: e.lanceurId, ...opp.opposition.lanceur }, b: { id: e.cibleId, ...opp.opposition.cible }, issues: ISSUES_EGALITE_POU } };
    }
    if (opp.opposition.resultat.vainqueur === 'a') {
      s = noter(s, `Gain de POU possible pour ${l.nom} : si 1D100 > ${l.carac.POU} ou ≥ 96, POU +1D10 permanent (Gardien p. 166).`);
      if (s.round >= e.roundFin) {
        return { ...s, enAttente: { type: 'sort', phase: 'effet', lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort,
          options: e.options, coutBase: e.coutBase, opposition: opp.opposition, ciblesEffet: [e.cibleId] } };
      }
      return poserIncantation(s, e.lanceurId, { sort: e.sort, cleSort: e.cleSort, cibleId: e.cibleId, options: e.options, coutBase: e.coutBase,
        roundDebut: e.roundDebut, roundFin: e.roundFin, roundsTotal: e.duree, oppositionParRound: true, roundOppositionFait: s.round, interruptionEnAttente: null },
      `${l.nom} maintient sa concentration sur ${e.sort.nom} (round ${s.round}/${e.roundFin}).`, 'resultat');
    }
    s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Rater un sort', ...(e.cibleId ? { cibleId: e.cibleId } : {}) });
    return noter(sansCles(s, e.lanceurId, ['incantation']), `${participant(s, e.cibleId).nom} résiste à ${e.sort.nom} : l’incantation échoue.`, 'resultat');
  }
  if (e.phase === 'concentration') {
    if (e.ciblesEffet?.length) {
      s = noter(s, `Gain de POU possible pour ${l.nom} : si 1D100 > ${l.carac.POU} ou ≥ 96, POU +1D10 permanent (Gardien p. 166).`);
      if (s.round >= e.roundFin) {
        return { ...s, enAttente: { type: 'sort', phase: 'effet', lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort,
          options: e.options, coutBase: e.coutBase, opposition: e.opposition, ciblesEffet: e.ciblesEffet } };
      }
      return poserIncantation(s, e.lanceurId, { sort: e.sort, cleSort: e.cleSort, cibleId: e.cibleId, options: e.options, coutBase: e.coutBase,
        roundDebut: e.roundDebut, roundFin: e.roundFin, roundsTotal: e.duree, oppositionParRound: true, roundOppositionFait: s.round, interruptionEnAttente: null },
      `${l.nom} entame sa concentration sur ${e.sort.nom} (${e.duree} rounds : aboutira au round ${e.roundFin}, Gardien p. 265).`, 'action');
    }
    s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Rater un sort', ...(e.cibleId ? { cibleId: e.cibleId } : {}) });
    return noter(s, `${participant(s, e.cibleId).nom} résiste à ${e.sort.nom} : le sort échoue.`, 'resultat');
  }
  // phase === 'effet'
  const sansCibleReussie = !e.sort.cibleRequise && !e.opposition && !e.testPou;
  const echecOpp = (e.opposition && !e.ciblesEffet?.length) || (e.testPou && !e.testPou.reussi);
  if (echecOpp) {
    s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Rater un sort', ...(e.cibleId ? { cibleId: e.cibleId } : {}) });
    return noter(s, `${e.sort.nom} lancé par ${l.nom} échoue (${e.cibleId ? `${participant(s, e.cibleId).nom} résiste` : 'test raté'}).`, 'resultat');
  }
  if (e.opposition && (e.opposition.resultat?.vainqueur === 'a' || e.ciblesEffet?.includes(e.cibleId))) {
    s = noter(s, `Gain de POU possible pour ${l.nom} : si 1D100 > ${l.carac.POU} ou ≥ 96, POU +1D10 permanent (Gardien p. 166).`);
  }
  const cibleCarte = e.ciblesEffet?.[0] ?? e.cibleId ?? null;
  s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Lancer un sort', ...(cibleCarte && cibleCarte !== e.lanceurId ? { cibleId: cibleCarte } : {}) });
  if (sansCibleReussie) return appliquerEffetSurCible(s, e, e.cibleId, des);
  for (const cid of e.ciblesEffet) {
    if (!participant(s, cid) || participant(s, cid).etat === 'mort') continue;
    s = appliquerEffetSurCible(s, e, cid, des);
  }
  return s;
}

function trancherEgalitePou(state, e, issue, des) {
  const choix = e.issues.find(i => i.id === issue);
  if (!choix) return noter(state, `Issue inconnue : ${issue} (attendu : ${e.issues.map(i => i.id).join(', ')}).`, 'erreur');
  let s = noter({ ...state, enAttente: null }, `Égalité parfaite de POU : ${choix.libelle} (décision du Gardien, p. 227).`, 'resultat');
  // Cas d'une égalité survenue au maintien par round de Poigne de Nyogtha
  if (e.suite === 'poigne-round') {
    if (issue === 'rien' || issue === 'b') {
      s = retirerEffetSort(s, e.effetId, issue === 'b' ? 'la cible l’emporte sur égalité' : 'match nul sur égalité');
      return e.effetsRestants?.length ? appliquerEffetsSortsRound(s, des, e.effetsRestants) : s;
    }
    const cibles = issue === 'deux' ? [e.cibleId, e.lanceurId] : [e.cibleId];
    for (const cid of cibles) {
      const deg = evaluerExpr(des, '1D3', 'degats', cid);
      s = infligerDegatsMagiques(s, { cibleId: cid, brut: deg, nomSort: 'Poigne de Nyogtha', armureCompte: e.armureCompte, mortAZero: true }, des);
      if (cid === e.cibleId) s = payerPmParticipant(s, e.lanceurId, String(2 * deg), `Poigne de Nyogtha (2 × ${deg} dégâts)`, des);
    }
    return e.effetsRestants?.length ? appliquerEffetsSortsRound(s, des, e.effetsRestants) : s;
  }
  if (issue === 'rien') {
    s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Rater un sort', ...(e.cibleId ? { cibleId: e.cibleId } : {}) });
    return s;
  }
  const ciblesEffet = issue === 'a' ? [e.cibleId] : issue === 'b' ? [e.lanceurId] : [e.cibleId, e.lanceurId];
  if (e.suite === 'concentration') {
    if (issue === 'b') {
      s = noterFait(s, 'montrerSurLaCarte', e.lanceurId, { nom: 'Rater un sort', ...(e.cibleId ? { cibleId: e.cibleId } : {}) });
      return sansCles(s, e.lanceurId, ['incantation']);
    }
    return { ...s, enAttente: { type: 'sort', phase: 'concentration', lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort,
      options: e.options, coutBase: e.coutBase, duree: e.duree, roundDebut: e.roundDebut, roundFin: e.roundFin, opposition: e.opposition, ciblesEffet } };
  }
  return { ...s, enAttente: { type: 'sort', phase: 'effet', lanceurId: e.lanceurId, cibleId: e.cibleId, sort: e.sort, cleSort: e.cleSort,
    options: e.options, coutBase: e.coutBase, opposition: e.opposition, ciblesEffet } };
}

/**
 * Au rang d'un lanceur qui ne peut pas agir, si son incantation doit aboutir ou demande sa concentration ce round : la question
 * « interrompu / continue » est (re)posée au Gardien (p. 165), même s'il a déjà répondu « continue » plus tôt.
 */
function questionIncantationHorsEtat(state, id) {
  const p = participant(state, id), inc = p?.incantation;
  if (!inc || inc.interruptionEnAttente || p.etat === 'mort') return state;
  const echeance = state.round >= inc.roundFin || (inc.oppositionParRound && (inc.roundOppositionFait ?? 0) < state.round);
  if (!echeance) return state;
  const motif = p.etat !== 'actif' ? 'abattu' : 'hors d’état d’agir';
  return noter(maj(state, id, { incantation: { ...inc, interruptionEnAttente: { motif, round: state.round } } }),
    `${p.nom} est toujours ${motif} alors que son incantation de ${inc.sort.nom} arrive à échéance (round ${state.round}) : question au Gardien « interrompu / continue » (Gardien p. 165).`, 'alerte');
}

/** À l'arrivée du tour d'un participant ayant une incantation en cours, la fait aboutir ou demande la concentration du round. */
function verifierIncantationTour(state, acteur = acteurCourant(state)) {
  const inc = acteur?.incantation;
  if (!inc || state.round <= 0) return state;
  if (inc.interruptionEnAttente) {
    return noter(state, `Incantation de ${inc.sort.nom} par ${acteur.nom} suspendue : le Gardien doit décider « interrompu / continue » (Gardien p. 165).`, 'alerte');
  }
  if (inc.oppositionParRound && (inc.roundOppositionFait ?? 0) < state.round) {
    const s = state.round >= inc.roundFin ? sansCles(state, acteur.id, ['incantation']) : state;
    return { ...noter(s, `${acteur.nom} poursuit sa concentration sur ${inc.sort.nom} (round ${state.round}/${inc.roundFin}) : opposition de POU requise (Gardien p. 265).`, 'action'),
      enAttente: { type: 'sort', phase: 'concentration-a-jeter', lanceurId: acteur.id, cibleId: inc.cibleId, sort: inc.sort, cleSort: inc.cleSort,
        options: inc.options, coutBase: inc.coutBase, roundDebut: inc.roundDebut, roundFin: inc.roundFin, duree: inc.roundsTotal } };
  }
  if (state.round < inc.roundFin) return state;
  let s = sansCles(state, acteur.id, ['incantation']);
  s = noter(s, `L’incantation de ${inc.sort.nom} par ${acteur.nom} aboutit (round ${state.round}, Gardien p. 227) !`, 'action');
  const aOpposition = Boolean(inc.sort.opposition && inc.sort.opposition !== 'CON_CONTRE_FOR');
  return { ...s, enAttente: { type: 'sort', phase: aOpposition ? 'abouti' : 'effet', lanceurId: acteur.id, cibleId: inc.cibleId, sort: inc.sort,
    cleSort: inc.cleSort, options: inc.options, coutBase: inc.coutBase, ciblesEffet: inc.cibleId ? [inc.cibleId] : [] } };
}

/** Expire en début de round les effets de sorts à durée chiffrée dépassée (Domination, Brume, Suggestion…). */
function expirerEffetsSorts(state) {
  const liste = state.effetsSorts ?? [];
  if (!liste.length) return state;
  let s = state;
  for (const eff of liste) {
    if (Number.isInteger(eff.roundFin) && state.round > eff.roundFin) {
      s = retirerEffetSort(s, eff.id, 'durée écoulée');
    }
  }
  return s;
}

/** Applique en début de round les dégâts et entretiens des sorts par round actifs (Souffle, Sortilège de Mort, Poigne, Chant d'Hastur, Signe Rouge). */
function appliquerEffetsSortsRound(state, des, sousListe = null) {
  const liste = sousListe ?? [...(state.effetsSorts ?? [])];
  if (!liste.length) return state;
  let s = state;
  for (let i = 0; i < liste.length; i++) {
    const eff = (s.effetsSorts ?? []).find(x => x.id === liste[i].id);
    if (!eff || eff.depuisRound >= s.round) continue;
    const lanceur = participant(s, eff.lanceurId);
    const cible = eff.cibleId ? participant(s, eff.cibleId) : null;
    if (eff.lieAuLanceur && (!lanceur || !peutAgir(lanceur))) {
      s = retirerEffetSort(s, eff.id, `${lanceur?.nom ?? 'le lanceur'} ne peut plus se concentrer`);
      continue;
    }
    if (eff.cibleId && (!cible || cible.etat === 'mort')) {
      s = retirerEffetSort(s, eff.id, 'cible morte');
      continue;
    }

    if (eff.sortId === 'souffle-profondeurs') {
      const deg = evaluerExpr(des, '1D8', 'degats', eff.cibleId);
      s = infligerDegatsMagiques(s, { cibleId: eff.cibleId, brut: deg, nomSort: eff.nom, armureCompte: eff.armureCompte }, des);
      const cNow = participant(s, eff.cibleId);
      if (cNow.etat === 'mort') { s = retirerEffetSort(s, eff.id, 'cible morte'); continue; }
      const con = jetTest(desStrictsSiAbsent(des), { valeur: cNow.carac.CON, difficulte: 'extreme', malus: malusMauvaisOeil(cNow, 'CON'), pour: 'con-sort' });
      s = noter(s, decrireTest(cNow.nom, 'CON extrême (Souffle des Profondeurs)', con));
      if (con.reussi) s = retirerEffetSort(s, eff.id, `${cNow.nom} recrache l’eau de mer`);
    } else if (eff.sortId === 'sortilege-mort') {
      const phase = (eff.phase ?? 1) + 1;
      const expr = phase === 2 ? '1D6' : '1D10';
      const deg = evaluerExpr(des, expr, 'degats', eff.cibleId);
      s = infligerDegatsMagiques(s, { cibleId: eff.cibleId, brut: deg, nomSort: `${eff.nom} (phase ${phase})`, armureCompte: eff.armureCompte }, des);
      if (phase === 3 && participant(s, eff.cibleId).etat !== 'mort') {
        const m = participant(s, eff.cibleId).marques ?? [];
        s = maj(s, eff.cibleId, { marques: m.includes('ablaze') ? m : [...m, 'ablaze'] });
        s = noter(s, `${cible.nom} prend soudain feu de l’intérieur (1D10 PV/round ; témoins : test de SAN 1/1D6, Gardien p. 265).`, 'alerte');
      }
      if (participant(s, eff.cibleId).etat === 'mort') s = retirerEffetSort(s, eff.id, 'cible morte');
      else s = { ...s, effetsSorts: (s.effetsSorts ?? []).map(x => (x.id === eff.id ? { ...x, phase } : x)) };
    } else if (eff.sortId === 'poigne-nyogtha') {
      const opp = effectuerOppositionPou(s, { lanceurId: eff.lanceurId, cibleId: eff.cibleId }, des);
      s = opp.state;
      if (opp.opposition.resultat.egalite) {
        s = noter(s, `Égalité parfaite de POU (maintien de Poigne de Nyogtha) : au Gardien de trancher (Gardien p. 227).`, 'alerte');
        return { ...s, enAttente: { type: 'egalite-pou', suite: 'poigne-round', effetId: eff.id, lanceurId: eff.lanceurId, cibleId: eff.cibleId,
          armureCompte: eff.armureCompte, effetsRestants: liste.slice(i + 1), a: { id: eff.lanceurId, ...opp.opposition.lanceur }, b: { id: eff.cibleId, ...opp.opposition.cible }, issues: ISSUES_EGALITE_POU } };
      }
      if (opp.opposition.resultat.vainqueur !== 'a') {
        s = retirerEffetSort(s, eff.id, `${cible.nom} résiste à l’étreinte`);
        continue;
      }
      const deg = evaluerExpr(des, '1D3', 'degats', eff.cibleId);
      s = infligerDegatsMagiques(s, { cibleId: eff.cibleId, brut: deg, nomSort: eff.nom, armureCompte: eff.armureCompte, mortAZero: true }, des);
      s = payerPmParticipant(s, eff.lanceurId, String(2 * deg), `${eff.nom} (2 × ${deg} dégâts)`, des);
      if (participant(s, eff.cibleId).etat === 'mort') s = retirerEffetSort(s, eff.id, 'cible morte');
      else if (!peutAgir(participant(s, eff.lanceurId))) s = retirerEffetSort(s, eff.id, 'lanceur hors d’état');
    } else if (eff.sortId === 'chant-hastur') {
      s = payerCoutSort(s, eff.lanceurId, { pm: '1D4', san: '1D4', pou: null }, `${eff.nom} (maintien)`, des);
      if (!peutAgir(participant(s, eff.lanceurId))) { s = retirerEffetSort(s, eff.id, 'lanceur hors d’état'); continue; }
      const tours = (eff.toursActifs ?? 1) + 1;
      const deg = evaluerExpr(des, '1D6', 'degats', eff.cibleId);
      s = infligerDegatsMagiques(s, { cibleId: eff.cibleId, brut: deg, nomSort: eff.nom, armureCompte: eff.armureCompte, mortAZero: true }, des);
      if (participant(s, eff.cibleId).etat !== 'mort' && tours % 2 === 0) {
        const perteApp = evaluerExpr(des, '3D10', 'perteAPP', eff.cibleId);
        const c1 = participant(s, eff.cibleId);
        const newApp = Math.max(0, (c1.carac.APP || 0) - perteApp);
        s = maj(s, eff.cibleId, baisseCarac(c1, 'APP', perteApp));
        s = noter(s, `${eff.nom} (round ${tours}) : ${c1.nom} perd ${perteApp} APP (${c1.carac.APP} → ${newApp}, Gardien p. 233).`, 'alerte');
      }
      if (participant(s, eff.cibleId).etat !== 'mort' && tours % 4 === 0) {
        const perteCon = evaluerExpr(des, '3D10', 'perteCON', eff.cibleId);
        const c1 = participant(s, eff.cibleId);
        const newCon = Math.max(0, (c1.carac.CON || 0) - perteCon);
        const newPvMax = pvMax(newCon, c1.carac.TAI);
        s = maj(s, eff.cibleId, { ...baisseCarac(c1, 'CON', perteCon), pvMax: newPvMax, pv: Math.min(c1.pv, newPvMax) });
        s = noter(s, `${eff.nom} (round ${tours}) : ${c1.nom} perd ${perteCon} CON (${c1.carac.CON} → ${newCon}, Gardien p. 233).`, 'alerte');
        if (newCon === 0) {
          s = nettoyerMort(maj(s, eff.cibleId, { etat: 'mort', pv: 0 }), eff.cibleId);
          s = noter(s, `${c1.nom} atteint 0 CON sous ${eff.nom} : son corps éclate (mort immédiate, Gardien p. 233) !`, 'alerte');
        }
      }
      if (participant(s, eff.cibleId).etat === 'mort') s = retirerEffetSort(s, eff.id, 'cible morte');
      else s = { ...s, effetsSorts: (s.effetsSorts ?? []).map(x => (x.id === eff.id ? { ...x, toursActifs: tours } : x)) };
    } else if (eff.sortId === 'signe-rouge-shudde-mell') {
      s = payerPmParticipant(s, eff.lanceurId, '3', `${eff.nom} (maintien)`, des);
      if (participant(s, eff.lanceurId).etat !== 'mort') {
        s = infligerDegatsMagiques(s, { cibleId: eff.lanceurId, brut: 1, nomSort: `${eff.nom} (proximité du sorcier)`, armureCompte: false }, des);
      }
      if (!peutAgir(participant(s, eff.lanceurId))) { s = retirerEffetSort(s, eff.id, 'lanceur hors d’état'); continue; }
      for (const z of eff.ciblesZone ?? []) {
        const cz = participant(s, z.id);
        if (!cz || cz.etat === 'mort') continue;
        const brut = z.zone === 'loin' ? 1 : evaluerExpr(des, '1D3', 'degats', z.id);
        s = infligerDegatsMagiques(s, { cibleId: z.id, brut, nomSort: `${eff.nom} (${z.zone === 'loin' ? '10-30 m' : '≤ 10 m'})`, armureCompte: eff.armureCompte }, des);
      }
    }
  }
  return s;
}

/** Conséquences magiques quand un participant subit des dégâts ou perd connaissance (Fascination, Mauvais Œil, interruption, concentration). */
function suiteMagieSurDegats(state, id, degats) {
  let s = state;
  const p = participant(s, id);
  if (!p) return s;
  if (degats > 0) {
    // Assaut physique brise Fascination (Gardien p. 240)
    for (const eff of (s.effetsSorts ?? []).filter(x => x.sortId === 'fascination' && x.cibleId === id)) {
      s = retirerEffetSort(s, eff.id, 'assaut physique');
    }
    // Sorcier saigné lève Mauvais Œil (Gardien p. 259)
    for (const victime of s.participants.filter(v => v.mauvaisOeil?.lanceurId === id)) {
      s = leverMauvaisOeil(s, victime.id, `${p.nom} a été saigné`);
    }
  }
  const q = participant(s, id);
  if (q.incantation) {
    if (q.etat === 'mort') {
      const nomSort = q.incantation.sort.nom;
      s = sansCles(s, id, ['incantation']);
      s = noterFait(s, 'montrerSurLaCarte', id, { nom: 'Rater un sort' });
      s = noter(s, `Incantation de ${nomSort} interrompue : ${q.nom} est mort (le coût reste payé, Gardien p. 165).`, 'alerte');
    } else if (degats > 0 || q.etat !== 'actif') {
      const motif = q.etat !== 'actif' ? 'abattu' : 'blessé';
      s = maj(s, id, { incantation: { ...q.incantation, interruptionEnAttente: { motif, round: s.round } } });
      s = noter(s, `${q.nom} est ${motif} pendant l’incantation de ${q.incantation.sort.nom} : question au Gardien « interrompu / continue » (Gardien p. 165).`, 'alerte');
    }
  }
  if (q.etat !== 'actif') {
    for (const eff of (s.effetsSorts ?? []).filter(x => x.lieAuLanceur && x.lanceurId === id)) {
      s = retirerEffetSort(s, eff.id, `${q.nom} est hors d’état`);
    }
  }
  return s;
}

/** Nettoyage complet des effets de sorts quand un participant meurt ou est renvoyé. */
function nettoyerEffetsMortOuDepart(state, id, raison) {
  let s = state;
  for (const eff of [...(s.effetsSorts ?? [])]) {
    if (eff.cibleId === id || (eff.lieAuLanceur && eff.lanceurId === id)) {
      s = retirerEffetSort(s, eff.id, `${participant(s, id)?.nom ?? id} ${raison}`);
    } else if (eff.ciblesZone?.some(z => z.id === id)) {
      s = { ...s, effetsSorts: (s.effetsSorts ?? []).map(x => (x.id === eff.id ? { ...x, ciblesZone: x.ciblesZone.filter(z => z.id !== id) } : x)) };
    }
  }
  return s;
}
