/**
 * Rencontre de L'Ombre du Seigneur Démon (moteur pur).
 *
 * État sérialisable en JSON, fonctions pures `état → nouvel état` (l'état reçu n'est jamais
 * modifié) : `{ version, participants, round, actif, journal, derniereAttaque, dernierTest }`.
 * Le journal est en français : chaque ligne est `{ round, texte, type }` avec `type` parmi
 * 'info', 'action', 'degats', 'test', 'destinee', 'round', 'erreur', …
 *
 * Aucun hasard ici : tous les dés viennent du fournisseur injecté
 * `des = { d20(meta), d6(meta), d3(meta), lancer(expression, meta) }`, un appel par dé ; un dé
 * manquant (fonction absente ou file vide) lève un RangeError, ce qui permet à une interface de
 * sonder quels dés seront nécessaires. `lancer` renvoie le total d'une expression de dégâts
 * (« 1d6 + 2 », « 2d6 ») ; la partie « plus <effet> » d'une ligne de dégâts de créature n'est
 * pas lancée, elle est seulement notée au journal (p. 217).
 *
 * Toutes les règles sont câblées sur ./regles.js, ./tour.js et ./profils.js : aucune formule de
 * règle n'est réimplémentée ici.
 *
 * Source : L'Ombre du Seigneur Démon, livre de base (LDB), qui fait foi. Les commentaires citent
 * la page imprimée du livre (page du PDF = page imprimée + 2 pour les livres reliés).
 */
import {
  AFFLICTIONS, appliquerDegats, avantagesContre, declencheMarque, defenseEffective, demiDegats,
  desavantagesDesAfflictions, echecAutomatique, gagnerFolie, consulterDemence, jetDestinee,
  modificateur, netAvantages, resoudreJet
} from './regles.js';
import {
  nouveauRound, choisirTour as choisirTourDeRound, phaseSuivante, tirerActionsEpiques,
  finEffet, effetExpire, ROUNDS_PAR_MINUTE
} from './tour.js';
import {
  traditionDe, creerReserve, lancerSort, seuilDuSort, avantagesContreFolie, appliquerSortSurCible,
  rayonAura, debutConcentration, seConcentrer, perdreConcentration
} from './magie.js';
import { trouverProfil, valeursDerivees, normaliserProfil, idDepuisNom } from './profils.js';

export const VERSION_RENCONTRE = 1;

// ---------------------------------------------------------------------------
// Dés injectés : un appel par dé, RangeError si le dé manque
// ---------------------------------------------------------------------------

function d20(des, meta) {
  if (!des || typeof des.d20 !== 'function') throw new RangeError(`Dé d20 requis, fournisseur absent (${JSON.stringify(meta)}).`);
  return des.d20(meta);
}

function d6(des, meta) {
  if (!des || typeof des.d6 !== 'function') throw new RangeError(`Dé d6 requis, fournisseur absent (${JSON.stringify(meta)}).`);
  return des.d6(meta);
}

function d3(des, meta) {
  if (!des || typeof des.d3 !== 'function') throw new RangeError(`Dé d3 requis, fournisseur absent (${JSON.stringify(meta)}).`);
  return des.d3(meta);
}

function lancer(des, expression, meta) {
  if (!des || typeof des.lancer !== 'function') throw new RangeError(`Lancer de « ${expression} » requis, fournisseur absent (${JSON.stringify(meta)}).`);
  const v = des.lancer(expression, meta);
  if (!Number.isFinite(v)) throw new RangeError(`Lancer illisible pour « ${expression} » : ${v} (${JSON.stringify(meta)}).`);
  return v;
}

// ---------------------------------------------------------------------------
// Outils d'état (aucune mutation : helpers de copie)
// ---------------------------------------------------------------------------

/** Retrouve un participant par son id. */
export const participant = (state, id) => state.participants.find(p => p.id === id);

/** Copie de l'état avec un changement sur un participant. */
const maj = (state, id, changement) => ({
  ...state,
  participants: state.participants.map(p => (p.id === id ? { ...p, ...changement } : p))
});

/** Ajoute une ligne au journal : `{ round, texte, type }`. */
const noter = (state, texte, type = 'info') => ({
  ...state,
  journal: [...state.journal, { round: state.round ? state.round.numero : null, texte, type }]
});

// ---------------------------------------------------------------------------
// Composition de la rencontre depuis la réserve (p. 46)
// ---------------------------------------------------------------------------

/**
 * Réserve d'utilisations de sorts d'un profil doté de magie (p. 112) : `creerReserve` donne les
 * utilisations par Puissance et rang de chaque sort nommé par son id ; une entrée de créature
 * qui porte `utilisations` (valeur imprimée du livre, p. 217) est rangée sous
 * `<tradition>-<slug du nom>` (ex. « ombre-lame-du-crepuscule »).
 */
function reserveDeSorts(magie) {
  const reserve = creerReserve(magie.sorts, magie.puissance); // p. 112
  for (const s of Array.isArray(magie.sorts) ? magie.sorts : []) {
    if (s && s.utilisations !== undefined && s.utilisations !== null && s.tradition && s.nom) {
      reserve[`${s.tradition}-${idDepuisNom(s.nom, [])}`] = s.utilisations; // valeur du livre (p. 217)
    }
  }
  return reserve;
}

/**
 * Compose une rencontre à partir de la réserve de profils. `entrees` : `[{ profilId, nombre?, nom?, camp? }]`
 * (une chaîne est lue comme `{ profilId }`). Un même profil peut figurer plusieurs fois
 * (`nombre: 2` → « Gobelin 1 », « Gobelin 2 », ids `gobelin-1`, `gobelin-2`) ; sans `nombre`, le
 * participant garde l'id et le nom du profil, avec `nom`/`camp` surchargeables.
 *
 * Chaque participant est une copie normalisée de son profil, avec en plus :
 * `defense` (valeurs dérivées, p. 34), `degats: 0`, `afflictions: []`, `etat: 'actif'`,
 * `roundsHorsDeCombat: 0`, `effets: []` (effets à durée : sorts p. 113, afflictions temporaires
 * p. 35), `marques: []` (Marques des ténèbres, p. 36), `concentrationMenacee: false` (p. 49) et,
 * s'il a de la magie, `reserveSorts` (utilisations de sorts, p. 112). Aucun round n'est créé :
 * `round` vaut null avant `commencerCombat`.
 */
export function composerRencontre(reserve, entrees = []) {
  if (!Array.isArray(entrees) || entrees.length === 0) throw new RangeError('Une rencontre a besoin d’au moins un participant.');
  const participants = [];
  for (const entree of entrees) {
    const e = typeof entree === 'string' ? { profilId: entree } : entree;
    const profil = trouverProfil(reserve, e?.profilId);
    if (!profil) throw new RangeError(`Profil introuvable : ${e?.profilId}.`);
    const nombre = e.nombre ?? 1;
    if (!Number.isInteger(nombre) || nombre < 1) throw new RangeError(`Nombre de participants invalide : ${nombre}.`);
    const baseNom = e.nom ?? profil.nom;
    // suivi d'un PJ reporté depuis sa rencontre précédente (dégâts, afflictions, Folie, Corruption, marques)
    const suivi = profil.kind === 'PJ' && profil.suivi ? profil.suivi : null;
    for (let n = 1; n <= nombre; n++) {
      const multiple = nombre > 1;
      const id = multiple ? `${profil.id}-${n}` : profil.id;
      const nom = multiple ? `${baseNom} ${n}` : baseNom;
      const { suivi: _suivi, ...sansSuivi } = normaliserProfil({ ...profil, nom, camp: e.camp ?? profil.camp });
      participants.push({
        ...sansSuivi,
        id,
        profilId: profil.id,
        nom,
        defense: valeursDerivees(profil).defense, // p. 34, 101, 103
        degats: suivi?.degats ?? 0, // p. 34
        afflictions: [...(suivi?.afflictions ?? [])],
        etat: suivi?.etat ?? 'actif',
        folie: suivi?.folie ?? profil.folie ?? null,
        corruption: suivi?.corruption ?? profil.corruption ?? null,
        roundsHorsDeCombat: 0, // p. 40 : trois rounds hors de combat sans résultat
        effets: [], // effets à durée : sorts (p. 113) et afflictions temporaires (p. 35)
        marques: [...(suivi?.marques ?? [])], // Marques des ténèbres (p. 36)
        concentrationMenacee: false, // p. 49
        ...(profil.magie ? { reserveSorts: reserveDeSorts(profil.magie) } : {}) // p. 112
      });
    }
  }
  return {
    version: VERSION_RENCONTRE,
    participants,
    round: null,
    actif: null,
    journal: [],
    derniereAttaque: null,
    dernierTest: null
  };
}

// ---------------------------------------------------------------------------
// Début du combat et gestion des tours (p. 46)
// ---------------------------------------------------------------------------

/**
 * Démarre le combat (p. 46). Avant le round 1, on résout ce qui se passe « à la fin d'un
 * round » : le tirage des actions de l'Adversaire épique (1d3 + 1, p. 247) pour chaque
 * participant `adversaireEpique`, via un d3 par participant. Puis le round 1 démarre
 * (`nouveauRound`) avec les créatures `surpris` qui ne joueront pas ce round (p. 46).
 */
export function commencerCombat(state, des, { surpris = [] } = {}) {
  let s = { ...state, actif: null };
  const actionsEpiques = {};
  for (const p of s.participants) {
    if (p.adversaireEpique !== true) continue;
    const valeur = d3(des, { id: p.id, nom: p.nom, etape: 'adversaire-epique', round: 1 });
    const n = tirerActionsEpiques(valeur); // 1d3 + 1 (p. 247)
    actionsEpiques[p.id] = n;
    s = noter(s, `Adversaire épique (p. 247) : ${p.nom} obtient ${n} action(s) épique(s) pour le round 1 (1d3 + 1 = ${n}).`, 'info');
  }
  const round = nouveauRound(s.participants, { numero: 1, surpris, actionsEpiques });
  s = noter(s, `Début du combat — round 1 (p. 46)${Array.isArray(surpris) && surpris.length ? ` ; surpris : ${surpris.join(', ')} (ils ne jouent pas ce round)` : ''}.`, 'round');
  return { ...s, round };
}

/**
 * Choisit un tour pour un participant (p. 46) : délègué au moteur de round (`tour.js`).
 * Retourne `{ ok: true, etat }` (le nouvel état a `actif = id`) ou
 * `{ ok: false, raison, etat }` avec l'état reçu inchangé (`raison` vient de `tour.js` :
 * 'adversaire-epique', 'pas-sa-phase', 'deja-joue', 'surpris', 'contraint', 'incapable', 'ralenti').
 */
export function choisirTour(state, { id, type } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  if (!state.round) return { ok: false, raison: 'pas-de-round', etat: state };
  const r = choisirTourDeRound(state.round, p, type);
  if (!r.ok) return { ok: false, raison: r.raison, etat: state };
  return { ok: true, etat: { ...state, round: r.etat, actif: id } };
}

/** Termine le tour du participant actif (p. 46) : `actif` repasse à null. */
export function finirTour(state, { id } = {}) {
  if (state.actif === null || state.actif === undefined || state.actif === id) return { ...state, actif: null };
  return state;
}

/**
 * Passe à la phase suivante du round (p. 46). Après 'fin-de-round', on y reste :
 * c'est `finirRound` qui ouvre le round suivant.
 */
export function passerPhase(state) {
  if (!state.round) return state;
  const suiv = phaseSuivante(state.round);
  return { ...state, round: suiv ?? state.round };
}

// ---------------------------------------------------------------------------
// Attaques (p. 31-32, 51-52, 114, 216-217)
// ---------------------------------------------------------------------------

/**
 * Avantages/désavantages nets d'une attaque (p. 32), par `netAvantages`. Sont sommés :
 * - les `avantages` propres à la ligne d'attaque du profil (p. 217 ; négative, elle compte
 *   comme des désavantages via l'annulation un pour un, p. 32) ;
 * - les désavantages des afflictions de l'attaquant (type 'attaque', p. 41-42) ;
 * - les avantages contre la cible affligée (`avantagesContre`, p. 41-42 ; `aPortee` dit si
 *   l'attaquant peut atteindre la cible à terre) ;
 * - l'abri contre la Défense ou l'Agilité : mineur 1, majeur 2 désavantages (p. 51) ;
 * - l'obscurcissement contre la Défense ou l'Agilité : partiel 1, fort 2, total 3 (p. 52) ;
 * - 1 désavantage quand la cible est 'terrifiant' et l'attaquant ni 'effrayant' ni
 *   'terrifiant' (p. 216) ;
 * - les `avantages`/`desavantages` passés en plus.
 * `attaque` est un index dans les `attaques` de l'attaquant ; `contre` vaut 'defense' ou un
 * attribut de la cible.
 */
export function desavantagesAttaque(state, { attaquantId, cibleId, attaque, contre = 'defense', aPortee = true, abri = 'aucun', obscurcissement = 'aucun', avantages = 0, desavantages = 0, sourceEffroiEnVue = false } = {}) {
  const a = participant(state, attaquantId);
  const c = participant(state, cibleId);
  if (!a) throw new RangeError(`Attaquant introuvable : ${attaquantId}.`);
  if (!c) throw new RangeError(`Cible introuvable : ${cibleId}.`);
  const ligne = (a.attaques ?? [])[attaque];
  if (!ligne) throw new RangeError(`Attaque inconnue : ${attaque} pour ${a.nom}.`);
  let av = Number(avantages) || 0;
  let des = Number(desavantages) || 0;
  av += Number(ligne.avantages) || 0; // avantages de la ligne d'attaque (p. 217)
  // effrayé : 3 désavantages quand la SOURCE de l'effroi est en vue (p. 41), indiqué par l'appelant
  des += desavantagesDesAfflictions(a.afflictions ?? [], { type: 'attaque', sourceEnVue: sourceEffroiEnVue === true }); // p. 41-42
  const contreCible = avantagesContre(c.afflictions ?? [], { aPortee, contre }); // p. 41-42
  av += contreCible.avantages;
  des += contreCible.desavantages;
  if (contre === 'defense' || contre === 'agilite') {
    if (abri === 'mineur') des += 1; // p. 51
    else if (abri === 'majeur') des += 2; // p. 51
    if (obscurcissement === 'partiel') des += 1; // p. 52
    else if (obscurcissement === 'fort') des += 2; // p. 52
    else if (obscurcissement === 'total') des += 3; // p. 52
  }
  if (c.effroi === 'terrifiant' && a.effroi !== 'effrayant' && a.effroi !== 'terrifiant') des += 1; // p. 216
  return netAvantages(av, des); // annulation un pour un (p. 32)
}

/** Conséquences d'un `appliquerDegats` sur le participant : état et afflictions (p. 39-40, 217). */
function appliquerConsequences(state, id, res) {
  const p = participant(state, id);
  const afflictions = [...(p.afflictions ?? [])];
  let etat = p.etat;
  if (res.aTerre) afflictions.push('a-terre'); // neutralisé : la créature tombe à terre (p. 40)
  if (res.horsDeCombat) { etat = 'hors-de-combat'; afflictions.push('vulnerable'); } // PJ hors de combat = vulnérable (p. 40)
  if (res.inconscient1d3h) { etat = 'inconscient'; afflictions.push('inconscient'); } // PNJ épargné par le MJ : inconscient (p. 40, p. 217)
  if (res.mort) etat = 'mort'; // p. 39-40
  return maj(state, id, { degats: res.degats, etat, afflictions });
}

/**
 * Attaque (p. 31-32) : `attaque` est un index dans les `attaques` de l'attaquant.
 * - abri total : aucune attaque, aucun dé lancé, journal 'erreur' et `derniereAttaque: null` (p. 51) ;
 * - sinon, un d20 puis un d6 par avantage/désavantage net (`desavantagesAttaque`), résolu par
 *   `resoudreJet` avec `modificateur` = le `bonus` de la ligne d'attaque (la ligne de créature
 *   inclut déjà le modificateur d'attribut, p. 217) et `seuil` = la Défense effective de la
 *   cible (p. 41-42) ou l'attribut visé (`contre`) ;
 * - en cas de succès, les dégâts sont lancés (`lancer`) puis appliqués (`appliquerDegats`,
 *   `pj` = kind 'PJ') : dégâts cumulés, état et afflictions mis à jour (p. 39-40, 217) ;
 * - `derniereAttaque` = `{ attaquantId, cibleId, issue, degats }` avec issue 'hit', 'miss' ou
 *   'critical' (« jet d'attaque 20+ », total ≥ 20 et ≥ seuil + 5, p. 114, p. 217).
 * Le journal nomme toujours les deux participants.
 */
export function attaquer(state, params = {}, des) {
  const {
    attaquantId, cibleId, attaque, contre = 'defense', aPortee = true,
    abri = 'aucun', obscurcissement = 'aucun', avantages = 0, desavantages = 0, pnjSurvit = false, sourceEffroiEnVue = false
  } = params;
  const a = participant(state, attaquantId);
  const c = participant(state, cibleId);
  if (!a) throw new RangeError(`Attaquant introuvable : ${attaquantId}.`);
  if (!c) throw new RangeError(`Cible introuvable : ${cibleId}.`);
  const ligne = (a.attaques ?? [])[attaque];
  if (!ligne) throw new RangeError(`Attaque inconnue : ${attaque} pour ${a.nom}.`);
  if (abri === 'total') {
    // abri total : l'attaque est impossible, aucun dé lancé (p. 51)
    const s = noter(state, `${a.nom} ne peut pas attaquer ${c.nom} : abri total, aucune attaque possible (p. 51).`, 'erreur');
    return { ...s, derniereAttaque: null };
  }
  const net = desavantagesAttaque(state, { attaquantId, cibleId, attaque, contre, aPortee, abri, obscurcissement, avantages, desavantages, sourceEffroiEnVue });
  const nbDes = Math.max(net.avantages, net.desavantages); // un d6 par dé net (p. 32)
  const jet20 = d20(des, { attaquantId, cibleId, attaque, contre, abri, obscurcissement });
  const d6s = [];
  for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { attaquantId, cibleId, attaque, contre, numero: i + 1 }));
  let seuil;
  if (contre === 'defense') {
    seuil = defenseEffective(c.defense, c.afflictions); // Défense effective (p. 41-42)
  } else {
    const v = c.attributs?.[contre];
    if (v === null || v === undefined) throw new RangeError(`${c.nom} n’a pas d’attribut « ${contre} » (p. 217).`);
    seuil = v;
  }
  const jet = resoudreJet({
    d20: jet20,
    modificateur: Number(ligne.bonus) || 0, // le bonus de la ligne inclut le modificateur d'attribut (p. 217)
    bonus: 0,
    avantages: net.avantages,
    desavantages: net.desavantages,
    d6: d6s,
    seuil,
    echecAuto: false
  });
  const cibleTxt = contre === 'defense' ? `Défense ${seuil}` : `${contre} ${seuil}`;
  let s = noter(state, `${a.nom} attaque ${c.nom} (${ligne.nom}) : ${jet.total} contre ${cibleTxt} → ${jet.reussi ? 'touche' : 'manque'}${jet.jet20Plus ? ' — jet d’attaque 20+ (p. 114, p. 217)' : ''}.`, 'action');
  if (jet.reussi && jet.jet20Plus) {
    s = noter(s, `Jet d’attaque 20+ de ${a.nom} contre ${c.nom} : effet supplémentaire au choix du MJ (p. 114, p. 217).`, 'critique');
  }
  let degats = 0;
  if (jet.reussi) {
    const texte = String(ligne.degats ?? '');
    const parties = texte.split(/\s+plus\s+/i); // « 2d6 plus <effet> » : seule la partie dés est lancée (p. 217)
    if (parties.length > 1) {
      s = noter(s, `Dégâts de « ${ligne.nom} » : « ${parties[0]} » est lancé ; « ${parties.slice(1).join(' plus ')} » est un effet spécial noté au journal, non simulé (p. 217).`, 'info');
    }
    degats = lancer(des, parties[0], { attaquantId, cibleId, attaque, expression: texte });
    const res = appliquerDegats({ sante: c.sante, degats: c.degats, montant: degats, pj: c.kind === 'PJ', pnjSurvit, corruption: c.corruption ?? 0 }); // p. 39-40, 217
    s = appliquerConsequences(s, c.id, res);
    s = noter(s, `${c.nom} subit ${degats} dégât(s) : ${c.degats} → ${res.degats}/${c.sante}${res.mort ? ' — mort' : res.neutralise ? ' — neutralisé' : ''}.`, 'degats');
    if (degats > 0) s = menacerConcentration(s, c.id); // p. 49 : dégâts subis pendant une Concentration
  }
  const issue = !jet.reussi ? 'miss' : (jet.jet20Plus ? 'critical' : 'hit');
  return { ...s, derniereAttaque: { attaquantId, cibleId, issue, degats } };
}

/**
 * Dégâts directs (hors attaque) : `montant` de dégâts (moitié arrondie à l'inférieure si
 * `demi`, p. 39), appliqués par `appliquerDegats` avec les mêmes conséquences
 * (état, afflictions : p. 39-40, 217). `pnjSurvit` : PNJ neutralisé laissé inconscient
 * au lieu de mort (décision du MJ, p. 40, p. 217).
 */
export function appliquerDegatsDirects(state, { id, montant = 0, demi = false, pnjSurvit = false } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const m = demi ? demiDegats(montant) : montant; // p. 39
  const res = appliquerDegats({ sante: p.sante, degats: p.degats, montant: m, pj: p.kind === 'PJ', pnjSurvit, corruption: p.corruption ?? 0 }); // p. 39-40, 217
  let s = appliquerConsequences(state, id, res);
  s = noter(s, `${p.nom} subit ${m} dégât(s) direct(s)${demi ? ' (moitié, p. 39)' : ''} : ${p.degats} → ${res.degats}/${p.sante}${res.mort ? ' — mort' : res.neutralise ? ' — neutralisé' : ''}.`, 'degats');
  if (m > 0) s = menacerConcentration(s, id); // p. 49 : dégâts subis pendant une Concentration
  return s;
}

// ---------------------------------------------------------------------------
// Afflictions (p. 41-42)
// ---------------------------------------------------------------------------

/**
 * Pose une affliction (p. 41-42). Les doublons sont conservés : chaque occurrence devra être
 * retirée séparément (p. 42), l'effet ne se cumule pas. Une affliction inconnue lève un
 * RangeError ; une affliction dont le participant est immunisé (`immunites.afflictions`, p. 217)
 * n'est pas posée et le journal le signale (« immunisé »).
 */
export function poserAffliction(state, { id, affliction } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const ref = AFFLICTIONS[affliction];
  if (!ref) throw new RangeError(`Affliction inconnue : ${affliction} (p. 41-42).`);
  if ((p.immunites?.afflictions ?? []).includes(affliction)) {
    return noter(state, `${p.nom} est immunisé contre « ${ref.libelle} » (p. 217) : l’affliction n’est pas posée.`, 'info');
  }
  const s = maj(state, id, { afflictions: [...(p.afflictions ?? []), affliction] });
  return noter(s, `${p.nom} subit l’affliction « ${ref.libelle} » (p. ${ref.page}).`, 'affliction');
}

/** Retire UNE occurrence de l'affliction (p. 42) ; sans occurrence, rien ne change. */
export function retirerAffliction(state, { id, affliction } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const ref = AFFLICTIONS[affliction];
  if (!ref) throw new RangeError(`Affliction inconnue : ${affliction} (p. 41-42).`);
  const i = (p.afflictions ?? []).indexOf(affliction);
  if (i === -1) return noter(state, `${p.nom} n’a pas l’affliction « ${ref.libelle} » : rien à retirer.`, 'info');
  const afflictions = [...(p.afflictions ?? [])];
  afflictions.splice(i, 1);
  return noter(maj(state, id, { afflictions }), `${p.nom} perd l’affliction « ${ref.libelle} » (p. ${ref.page}).`, 'info');
}

// ---------------------------------------------------------------------------
// Test d'attribut (p. 31-33, 41-42)
// ---------------------------------------------------------------------------

/**
 * Test d'attribut (p. 31) : d20 + modificateur d'attribut (valeur − 10, p. 33) + `bonus`,
 * seuil 10, un d6 par avantage/désavantage net. Les afflictions ajoutent des désavantages
 * (type 'test' avec l'attribut, p. 41-42) et peuvent causer un échec automatique (p. 41-42).
 * Le résultat est noté dans `dernierTest` (`{ id, attribut, total, reussi, … }`) et au journal.
 */
export function testAttribut(state, { id, attribut, avantages = 0, desavantages = 0, bonus = 0, sens = null, sourceEffroiEnVue = false } = {}, des) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const valeur = attribut === 'perception' ? (p.perception ?? p.attributs?.intellect) : p.attributs?.[attribut];
  if (valeur === null || valeur === undefined) throw new RangeError(`${p.nom} n’a pas d’attribut « ${attribut} » (p. 217).`);
  const mod = modificateur(valeur); // p. 33
  const desAff = desavantagesDesAfflictions(p.afflictions ?? [], { type: 'test', attribut, sourceEnVue: sourceEffroiEnVue === true }); // p. 41-42
  const auto = echecAutomatique(p.afflictions ?? [], { attribut, sens }); // p. 41-42 (Perception : 'vue' ou 'ouie')
  const net = netAvantages(Number(avantages) || 0, (Number(desavantages) || 0) + desAff); // p. 32
  const nbDes = Math.max(net.avantages, net.desavantages);
  const jet20 = d20(des, { id, attribut });
  const d6s = [];
  for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { id, attribut, numero: i + 1 }));
  const jet = resoudreJet({
    d20: jet20,
    modificateur: mod,
    bonus: Number(bonus) || 0,
    avantages: net.avantages,
    desavantages: net.desavantages,
    d6: d6s,
    seuil: 10, // p. 31
    echecAuto: auto
  });
  const s = noter(state, `${p.nom} — test de ${attribut} (${valeur}) : ${jet.total ?? '—'} contre seuil 10 → ${jet.reussi ? 'réussi' : 'échoué'}${auto ? ' (échec automatique, p. 41-42)' : ''}.`, 'test');
  return {
    ...s,
    dernierTest: {
      id, attribut, valeur, modificateur: mod, bonus: Number(bonus) || 0,
      d20: jet.d20, d6: d6s, seuil: 10, net, total: jet.total, reussi: jet.reussi, echecAutomatique: auto
    }
  };
}

// ---------------------------------------------------------------------------
// Fin de round (p. 40, 46, 247)
// ---------------------------------------------------------------------------

/**
 * Fin de round (p. 46), réservée à la phase 'fin-de-round' (sinon l'état est renvoyé tel quel) :
 * - jets de destinée (1d6, p. 40) de chaque PJ 'hors-de-combat' ou 'agonise', avec la Corruption
 *   du participant : état mis à jour (agonise → 'agonise' + 'inconscient' ; retabli → 'actif',
 *   'vulnerable' retiré et 'affaibli' ajouté ; mort → 'mort'), soins appliqués aux dégâts et
 *   `roundsHorsDeCombat` suivi (p. 40) ;
 * - après les jets de destinée, retrait de chaque effet (sort ou affliction à durée) dont le
 *   `finRound` est non null et inférieur ou égal au round qui s’achève (`effetExpire`, p. 46,
 *   p. 113), avec une ligne de journal « prend fin » ; un effet d’affliction retire une occurrence
 *   de son affliction (p. 42) ;
 * - tirage des actions épiques (1d3 + 1, p. 247) des Adversaires épiques pour le round suivant ;
 * - nouveau round (numéro + 1, tours remis à zéro, p. 46).
 */
export function finirRound(state, des) {
  if (!state.round || state.round.phase !== 'fin-de-round') return state;
  let s = state;
  // jets de destinée des PJ hors de combat ou agonisés (p. 40)
  for (const p of s.participants) {
    if (p.kind !== 'PJ') continue;
    if (p.etat !== 'hors-de-combat' && p.etat !== 'agonise') continue;
    const valeur = d6(des, { id: p.id, nom: p.nom, etape: 'jet-de-destinee', round: s.round.numero });
    const res = jetDestinee({ etat: p.etat, d6: valeur, roundsHorsDeCombat: p.roundsHorsDeCombat, corruption: p.corruption ?? 0 }); // p. 40
    const afflictions = [...(p.afflictions ?? [])];
    let etat = res.etat === 'retabli' ? 'actif' : res.etat;
    let roundsHorsDeCombat = p.roundsHorsDeCombat;
    if (res.etat === 'agonise') { afflictions.push('inconscient'); roundsHorsDeCombat = 0; } // agonise (p. 40)
    if (res.etat === 'retabli') { // se rétablit : vulnérable retiré, affaibli 1 min (p. 40)
      const i = afflictions.indexOf('vulnerable');
      if (i !== -1) afflictions.splice(i, 1);
      afflictions.push('affaibli');
      roundsHorsDeCombat = 0;
    }
    if (res.etat === 'inconscient') { afflictions.push('inconscient'); roundsHorsDeCombat = 0; } // trois rounds sans résultat (p. 40)
    if (res.etat === 'hors-de-combat') {
      roundsHorsDeCombat = res.roundsHorsDeCombat;
      if (p.etat === 'agonise') { // revient de l'agonie : n'est plus inconscient (p. 40)
        const i = afflictions.indexOf('inconscient');
        if (i !== -1) afflictions.splice(i, 1);
      }
    }
    const degats = res.soin > 0 ? Math.max(0, (p.degats ?? 0) - res.soin) : p.degats;
    s = maj(s, p.id, { etat, afflictions, degats, roundsHorsDeCombat });
    s = noter(s, `Jet de destinée de ${p.nom} (p. 40) : d6 = ${valeur} → ${res.etat}${res.soin ? `, soigne ${res.soin} dégât(s)` : ''}.`, 'destinee');
  }
  // effets à durée dont la fin est atteinte à la fin de ce round (p. 46, p. 113)
  const numeroTermine = s.round.numero;
  for (const p of s.participants) {
    const effets = p.effets ?? [];
    if (!effets.some(e => effetExpire(e, numeroTermine))) continue;
    const restants = [];
    for (const e of effets) {
      if (effetExpire(e, numeroTermine)) { // finRound non null et ≤ le round qui s’achève (p. 46, p. 113)
        s = noter(s, `« ${e.nom ?? e.sortId ?? e.affliction} » prend fin (p. 113).`, 'info');
        if (e.affliction) {
          // un effet d’affliction à durée retire UNE occurrence de son affliction (p. 42)
          const afflictions = [...(participant(s, p.id).afflictions ?? [])];
          const i = afflictions.indexOf(e.affliction);
          if (i !== -1) afflictions.splice(i, 1);
          s = maj(s, p.id, { afflictions });
        }
      } else {
        restants.push(e);
      }
    }
    s = maj(s, p.id, { effets: restants });
  }
  // tirage des actions épiques pour le round suivant (p. 247)
  const actionsEpiques = {};
  for (const p of s.participants) {
    if (p.adversaireEpique !== true) continue;
    const valeur = d3(des, { id: p.id, nom: p.nom, etape: 'adversaire-epique', round: s.round.numero + 1 });
    const n = tirerActionsEpiques(valeur); // 1d3 + 1 (p. 247)
    actionsEpiques[p.id] = n;
    s = noter(s, `Adversaire épique (p. 247) : ${p.nom} obtient ${n} action(s) épique(s) pour le round ${s.round.numero + 1} (1d3 + 1 = ${n}).`, 'info');
  }
  const numero = s.round.numero + 1;
  const round = nouveauRound(s.participants, { numero, actionsEpiques });
  s = noter(s, `Fin du round ${s.round.numero} — début du round ${numero}, tours remis à zéro (p. 46).`, 'round');
  return { ...s, round, actif: null };
}

// ---------------------------------------------------------------------------
// Magie en combat (p. 111-115)
// ---------------------------------------------------------------------------

/** Attributs lisibles dans le texte d’un sort après « jet d’attaque … contre … » (p. 114). */
const ATTRS_DU_TEXTE = {
  'défense': 'defense', 'force': 'force', 'agilité': 'agilite',
  'intellect': 'intellect', 'volonté': 'volonte', 'perception': 'perception'
};

/**
 * Attribut visé par le jet d’attaque d’un sort (p. 114) : le paramètre `contre`, sinon le premier
 * « contre (la|l’|sa|son) <Défense|Force|Agilité|Intellect|Volonté|Perception> » du texte de
 * l’effet après « jet d’attaque » ; null quand le texte ne le dit pas (Défense par défaut).
 */
function contreDuSort(sort, contre) {
  if (contre) return contre;
  const effet = String(sort?.effet ?? '');
  const i = effet.search(/jet d['’]attaque/i);
  if (i === -1) return null;
  const m = effet.slice(i).match(/contre\s+(?:la\s+|l’|sa\s+|son\s+)?(Défense|Force|Agilité|Intellect|Volonté|Perception)/i);
  return m ? (ATTRS_DU_TEXTE[m[1].toLowerCase()] ?? null) : null;
}

/**
 * Attribut de lancement d’un sort (p. 111) : celui de sa tradition ; pour un sort de voie
 * (`tradition` absent), le plus élevé d’Intellect et de Volonté — choix du moteur à confirmer.
 */
function attributDeLancement(lanceur, sort) {
  const trad = traditionDe(sort?.tradition ?? null);
  if (trad) return trad.attribut; // p. 111
  const i = lanceur.attributs?.intellect;
  const v = lanceur.attributs?.volonte;
  if ((i === null || i === undefined) && (v === null || v === undefined)) {
    throw new RangeError(`${lanceur.nom} n’a ni Intellect ni Volonté pour lancer « ${sort?.nom} » (p. 217).`);
  }
  return (Number(v ?? -Infinity) > Number(i ?? -Infinity)) ? 'volonte' : 'intellect'; // sort de voie : max(Intellect, Volonté)
}

/**
 * Traditions des sorts connus d’un participant (p. 111) : le champ `tradition` de l’entrée de
 * `magie.sorts`, sinon le préfixe de l’id du sort (« <tradition>-<slug> » dans les catalogues).
 */
function traditionsConnues(p) {
  const liste = [];
  for (const s of p.magie?.sorts ?? []) {
    if (!s) continue;
    const t = s.tradition ?? (s.id !== undefined && s.id !== null ? String(s.id).split('-')[0] : null);
    if (t && traditionDe(t) && !liste.includes(t)) liste.push(t);
  }
  return liste;
}

/** Aura d’un sort en combat : rayon calculé par `rayonAura`, familles et « suit » repris du sort. */
function auraDuSort(sort, lanceur) {
  if (!sort.aura) return null;
  const puissance = Number(lanceur.magie?.puissance) || 0;
  const rang = ((lanceur.magie?.sorts ?? []).find(x => x && x.id === sort.id)?.rang) ?? sort.rang ?? 0;
  return {
    rayonM: rayonAura(sort.aura, { puissance, rang }),
    familles: [...(sort.aura.familles ?? [])],
    suit: sort.aura.suit === true
  };
}

/**
 * Durée maximale d’une Concentration en rounds (p. 113) : « jusqu’à N min » → 6N rounds
 * (1 min = 6 rounds, p. 31, p. 46), « jusqu’à N round(s) » → N, sinon null (pas de plafond).
 */
function maxRoundsDeConcentration(texte) {
  if (typeof texte !== 'string') return null;
  let m = texte.match(/jusqu’à\s*(\d+)\s*min\b/);
  if (m) return ROUNDS_PAR_MINUTE * Number(m[1]);
  m = texte.match(/jusqu’à\s*(\d+)\s*round/);
  if (m) return Number(m[1]);
  return null;
}

/**
 * p. 49 : un participant qui concentre au moins un effet et qui subit des dégâts ou gagne de
 * la Folie voit sa Concentration menacée (`concentrationMenacee: true`) : un test de Volonté
 * devra être fait (`testerConcentration`).
 */
function menacerConcentration(state, id) {
  const concentre = state.participants.some(p => (p.effets ?? []).some(e => e && e.concentration === true && e.lanceurId === id && e.finie !== true));
  if (!concentre) return state;
  const p = participant(state, id);
  if (p.concentrationMenacee === true) return state;
  const s = maj(state, id, { concentrationMenacee: true });
  return noter(s, `La Concentration de ${p.nom} est menacée (p. 49) : test de Volonté à effectuer.`, 'test');
}

/**
 * Lance un sort en combat (p. 112-115). `sort` est l’objet du catalogue (le moteur ne l’importe
 * pas). Paramètres : `{ lanceurId, sort, cibleId = null, contre = null, consentante = true,
 * avantages = 0, desavantages = 0, abri, obscurcissement }`.
 * - aucune utilisation restante : journal 'erreur' mentionnant l’utilisation et le sort n’est
 *   pas lancé (p. 112) ;
 * - sinon UNE utilisation est dépensée, même si l’attaque rate ensuite (arbitrage du MJ) ;
 * - sort d’attaque, ou sort utilitaire sur une cible non consentante : jet d’attaque avec le
 *   modificateur de l’attribut de la tradition (p. 111 ; sort de voie : max(Intellect, Volonté),
 *   choix du moteur à confirmer) contre la valeur donnée par `seuilDuSort` — attribut `contre`,
 *   ou lu dans le texte de l’effet après « jet d’attaque … contre … » (p. 114). Cible immunisée
 *   (« — », p. 217) : notée au journal, aucun jet. Avantages/désavantages comme une attaque
 *   d’arme (p. 32, 41-42, 51-52 ; abri et obscurcissement seulement contre Défense/Agilité).
 *   `derniereAttaque` = `{ attaquantId, cibleId, issue, degats: 0 }` pour les sorts à jet ;
 * - les dégâts NE sont PAS lancés automatiquement : le texte de l’effet et celui du 20+ sont
 *   écrits au journal pour le MJ (p. 112-114) ;
 * - si le sort a une durée (p. 113) et n’a pas raté : effet `{ sortId, nom, lanceurId,
 *   debutRound, finRound, concentration, aura }` posé sur la cible (ou sur le lanceur sans
 *   cible) via `appliquerSortSurCible` (le même sort remplace l’ancien, p. 115). `finRound`
 *   vient de `finEffet` ('minutes' → 6 rounds par minute, 'fin-du-round' → round courant,
 *   'rounds' n ; 'heures'/'autre' → null, ne cesse pas en combat) ; Concentration (p. 48) :
 *   `debutConcentration` (finRound = round + 1, plafond `maxRounds` lu dans « jusqu’à N min /
 *   round(s) »). `aura` : rayon `rayonAura(sort.aura, { puissance, rang })`, familles et suit.
 */
export function lancerSortEnCombat(state, params = {}, des) {
  const {
    lanceurId, sort, cibleId = null, contre = null, consentante = true,
    avantages = 0, desavantages = 0, abri = 'aucun', obscurcissement = 'aucun'
  } = params;
  const lanceur = participant(state, lanceurId);
  if (!lanceur) throw new RangeError(`Lanceur introuvable : ${lanceurId}.`);
  if (!sort || sort.id === undefined || sort.id === null) throw new RangeError('Sort requis : objet du catalogue attendu.');
  const cible = cibleId !== null && cibleId !== undefined ? participant(state, cibleId) : null;
  if (cibleId !== null && cibleId !== undefined && !cible) throw new RangeError(`Cible introuvable : ${cibleId}.`);
  // p. 112 : une utilisation est dépensée, même si l’attaque rate ensuite (arbitrage du MJ)
  const dep = lancerSort(lanceur.reserveSorts ?? {}, sort.id);
  if (!dep.ok) {
    const raison = dep.raison === 'sort-inconnu'
      ? `${lanceur.nom} ne connaît pas « ${sort.nom} » : aucune utilisation (p. 112).`
      : `${lanceur.nom} n’a plus d’utilisation de « ${sort.nom} » : le sort n’est pas lancé (p. 112).`;
    return noter(state, raison, 'erreur');
  }
  let s = maj(state, lanceurId, { reserveSorts: dep.reserve });
  s = noter(s, `${lanceur.nom} lance « ${sort.nom} »${cible ? ` sur ${cible.nom}` : ''} (p. 112).`, 'action');
  // jet d’attaque ?
  const contreAttr = contreDuSort(sort, contre);
  // `seuilDuSort` lit les valeurs de la cible en direct (attributs à plat + défense) (p. 112, p. 114)
  const valeursCible = cible ? { defense: cible.defense === null || cible.defense === undefined ? null : defenseEffective(cible.defense, cible.afflictions ?? []), perception: cible.perception ?? null, ...(cible.attributs ?? {}) } : {};
  const sd = seuilDuSort({ ...sort, contre: contreAttr ?? undefined }, valeursCible, { consentante }); // p. 112, p. 114
  let issue = null;
  if (sd.immunise === true) {
    s = noter(s, `${cible.nom} est immunisé contre « ${sort.nom} » (« — », p. 217) : aucun jet d’attaque.`, 'info');
  } else if (sd.jet === true && cible) {
    const attribut = attributDeLancement(lanceur, sort);
    const contreEffectif = sort.type === 'attaque' ? (contreAttr ?? 'defense') : 'agilite'; // p. 112 : utilitaire non consentant → Agilité
    let av = Number(avantages) || 0;
    let dz = Number(desavantages) || 0;
    dz += desavantagesDesAfflictions(lanceur.afflictions ?? [], { type: 'attaque' }); // p. 41-42
    const cc = avantagesContre(cible.afflictions ?? [], { aPortee: true, contre: contreEffectif }); // p. 41-42
    av += cc.avantages;
    dz += cc.desavantages;
    if (contreEffectif === 'defense' || contreEffectif === 'agilite') {
      if (abri === 'mineur') dz += 1; // p. 51
      else if (abri === 'majeur') dz += 2; // p. 51
      if (obscurcissement === 'partiel') dz += 1; // p. 52
      else if (obscurcissement === 'fort') dz += 2; // p. 52
      else if (obscurcissement === 'total') dz += 3; // p. 52
    }
    if (cible.effroi === 'terrifiant' && lanceur.effroi !== 'effrayant' && lanceur.effroi !== 'terrifiant') dz += 1; // p. 216
    const net = netAvantages(av, dz); // p. 32
    const nbDes = Math.max(net.avantages, net.desavantages);
    const jet20 = d20(des, { lanceurId, cibleId: cible.id, sort: sort.id, contre: contreEffectif, abri, obscurcissement });
    const d6s = [];
    for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { lanceurId, cibleId: cible.id, sort: sort.id, numero: i + 1 }));
    const mod = modificateur(lanceur.attributs?.[attribut]); // p. 33
    const jet = resoudreJet({
      d20: jet20, modificateur: mod, bonus: 0,
      avantages: net.avantages, desavantages: net.desavantages, d6: d6s,
      seuil: sd.seuil, echecAuto: false
    });
    issue = !jet.reussi ? 'miss' : (jet.jet20Plus ? 'critical' : 'hit');
    const cibleTxt = contreEffectif === 'defense' ? `Défense ${sd.seuil}` : `${contreEffectif} ${sd.seuil}`;
    s = noter(s, `${lanceur.nom} — jet d’attaque de ${attribut} (« ${sort.nom} ») contre ${cible.nom} : ${jet.total} contre ${cibleTxt} → ${jet.reussi ? 'touche' : 'manque'}${jet.jet20Plus ? ' — jet d’attaque 20+ (p. 114)' : ''}.`, 'action');
    if (jet.reussi) {
      // dégâts non lancés automatiquement : le MJ lit l’effet et lance les dégâts (p. 112-114)
      s = noter(s, `Effet de « ${sort.nom} » sur ${cible.nom} (dégâts à lancer par le MJ) : ${sort.effet}`, 'info');
      if (sort.jet20) s = noter(s, `« ${sort.nom} », jet d’attaque 20+ : ${sort.jet20}`, 'info');
    }
    s = { ...s, derniereAttaque: { attaquantId: lanceurId, cibleId: cible.id, issue, degats: 0 } };
  }
  // effet à durée (p. 113), sauf si l’attaque a raté
  if (sort.dureeNorm && issue !== 'miss') {
    const debutRound = state.round ? state.round.numero : 0;
    const porteurId = cible ? cible.id : lanceurId;
    const porteur = participant(s, porteurId);
    const aura = auraDuSort(sort, lanceur);
    let effet;
    if (sort.dureeNorm.type === 'concentration') {
      // p. 48, p. 113 : Concentration, finRound = round + 1, plafond lu dans le texte « max »
      const maxRounds = maxRoundsDeConcentration(sort.dureeNorm.max);
      const conc = debutConcentration({ debutRound, maxRounds }); // p. 48, p. 113
      effet = {
        sortId: sort.id, nom: sort.nom, lanceurId, debutRound,
        finRound: conc.finRound, maxRounds: conc.maxRounds, concentration: true, finie: false,
        duree: { type: 'rounds', n: Math.max(0, conc.finRound - debutRound) }, // pour effetExpire en fin de round
        aura
      };
    } else {
      const finRound = finEffet({ debutRound, duree: sort.dureeNorm }); // p. 113 ('heures'/'autre' → null)
      effet = {
        sortId: sort.id, nom: sort.nom, lanceurId, debutRound, finRound,
        concentration: false, duree: sort.dureeNorm, aura
      };
    }
    s = maj(s, porteurId, { effets: appliquerSortSurCible(porteur.effets ?? [], effet) }); // p. 115 : le même sort remplace l’ancien
    s = noter(s, `« ${sort.nom} » affecte ${porteur.nom}${effet.finRound !== null && effet.finRound !== undefined ? ` jusqu’à la fin du round ${effet.finRound}` : ' sans fin en combat'}${effet.concentration ? ' (Concentration, p. 48)' : ''} (p. 113).`, 'action');
  }
  return s;
}

/**
 * Action « Concentrer » (p. 48, p. 113) : prolonge chaque effet du sort `sortId` lancé par
 * `lanceurId` jusqu’à la fin du round suivant, sans dépasser la durée maximale de la
 * Concentration (`magie.seConcentrer`).
 */
export function seConcentrerSur(state, { lanceurId, sortId } = {}) {
  const lanceur = participant(state, lanceurId);
  if (!lanceur) throw new RangeError(`Lanceur introuvable : ${lanceurId}.`);
  const round = state.round ? state.round.numero : 0;
  let trouve = false;
  const s = {
    ...state,
    participants: state.participants.map(p => {
      const effets = p.effets ?? [];
      if (!effets.some(e => e && e.lanceurId === lanceurId && e.sortId === sortId)) return p;
      trouve = true;
      return {
        ...p,
        effets: effets.map(e => {
          if (!(e && e.lanceurId === lanceurId && e.sortId === sortId)) return e;
          const majEffet = seConcentrer(e, round); // p. 48, p. 113
          // on garde `duree` cohérent avec finRound pour l’expiration en fin de round (effetExpire)
          return e.concentration === true
            ? { ...majEffet, duree: { type: 'rounds', n: Math.max(0, Number(majEffet.finRound) - (Number(majEffet.debutRound) || 0)) } }
            : majEffet;
        })
      };
    })
  };
  if (!trouve) return noter(s, `${lanceur.nom} n’a aucun effet du sort « ${sortId} » à concentrer.`, 'info');
  return noter(s, `${lanceur.nom} se concentre sur « ${sortId} » : la Concentration dure jusqu’à la fin du round ${round + 1} (p. 48, p. 113).`, 'action');
}

/**
 * Test de Volonté pour garder sa Concentration (p. 49) : d20 + modificateur de Volonté,
 * seuil 10. En cas d’échec, tous les effets de Concentration de ce lanceur cessent
 * (`magie.perdreConcentration`) ; dans les deux cas `concentrationMenacee` repasse à false.
 * Le résultat est noté dans `dernierTest` (comme `testAttribut`) et au journal.
 */
export function testerConcentration(state, { id } = {}, des) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const valeur = p.attributs?.volonte;
  if (valeur === null || valeur === undefined) throw new RangeError(`${p.nom} n’a pas d’attribut « volonte » (p. 217).`);
  const mod = modificateur(valeur); // p. 33
  const jet20 = d20(des, { id, attribut: 'volonte', etape: 'concentration' });
  const jet = resoudreJet({ d20: jet20, modificateur: mod, bonus: 0, avantages: 0, desavantages: 0, d6: [], seuil: 10, echecAuto: false }); // p. 49
  let s = noter(state, `${p.nom} — test de Volonté pour conserver sa Concentration (p. 49) : ${jet.total} contre seuil 10 → ${jet.reussi ? 'réussi' : 'échoué'}.`, 'test');
  s = {
    ...s,
    participants: s.participants.map(q => {
      const effets = q.effets ?? [];
      if (!effets.some(e => e && e.concentration === true && e.lanceurId === id)) return q;
      const restants = effets
        .map(e => (e.concentration === true && e.lanceurId === id ? perdreConcentration(e, { volonteReussie: jet.reussi === true }) : e)) // p. 49
        .filter(e => !(e && e.concentration === true && e.lanceurId === id && e.finie === true));
      return { ...q, effets: restants };
    })
  };
  if (jet.reussi !== true) s = noter(s, `La Concentration de ${p.nom} cesse (p. 49).`, 'test');
  s = maj(s, id, { concentrationMenacee: false });
  return {
    ...s,
    dernierTest: { id, attribut: 'volonte', valeur, modificateur: mod, d20: jet.d20, d6: [], seuil: 10, net: jet.net, total: jet.total, reussi: jet.reussi }
  };
}

// ---------------------------------------------------------------------------
// Folie et Corruption en combat (p. 35-36)
// ---------------------------------------------------------------------------

/**
 * Gain de Folie en combat (p. 35) : `regles.gagnerFolie` calcule la nouvelle Folie (plafonnée à
 * la Volonté). Le participant devient effrayé N rounds (N = nouvelle Folie) : affliction
 * 'effraye' plus effet à durée `{ affliction: 'effraye', source: 'folie', debutRound,
 * finRound: debutRound + N }`. Déjà effrayé : test de Volonté (d20 + modificateur, seuil 10)
 * avec `avantagesContreFolie` des traditions des sorts connus (1 avantage par sort de magie
 * noire appris, p. 111 — les d6 des avantages sont lancés, p. 32), résultat dans `dernierTest`
 * comme `testAttribut` ; échec → 'stupefait' avec un effet à durée d’un round. Au plafond
 * (Folie = Volonté) : les effets et l’affliction 'effraye' dus à la Folie sont retirés, puis
 * 1d20 sur la table des Démences (`consulterDemence`) ; `demence: { id, libelle }` est noté et
 * la démence appliquée (mort → etat 'mort' ; catatonie → 'a-terre' + 'vulnerable' ; horrifie →
 * 'stupefait' ; ecoeure/confusion → 'etourdi' ; panique → 'effraye' ; autres : journal seul).
 * Un gain de Folie menace aussi la Concentration du participant (p. 49).
 */
export function gagnerFolieEnCombat(state, { id, gain } = {}, des) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const g = Number(gain) || 0;
  const dejaEffraye = (p.afflictions ?? []).includes('effraye');
  const res = gagnerFolie({ folie: p.folie ?? 0, volonte: p.attributs?.volonte ?? 10, gain: g, effraye: dejaEffraye }); // p. 35
  let s = maj(state, id, { folie: res.folie });
  const debutRound = s.round ? s.round.numero : 0;
  s = noter(s, `${p.nom} gagne ${g} point(s) de Folie : ${p.folie ?? 0} → ${res.folie} (p. 35).`, 'test');
  if (res.effrayeRounds > 0) {
    // effrayé autant de rounds que la nouvelle Folie (p. 35)
    const afflictions = [...(participant(s, id).afflictions ?? [])];
    if (!dejaEffraye) afflictions.push('effraye');
    const effet = { affliction: 'effraye', source: 'folie', nom: 'Effrayé (Folie)', debutRound, finRound: debutRound + res.effrayeRounds, duree: { type: 'rounds', n: res.effrayeRounds } };
    s = maj(s, id, { afflictions, effets: [...(participant(s, id).effets ?? []), effet] });
    s = noter(s, `${p.nom} est effrayé pendant ${res.effrayeRounds} round(s) (p. 35).`, 'affliction');
  }
  if (dejaEffraye && g > 0) {
    // déjà effrayé : test de Volonté ou stupéfait 1 round (p. 35)
    const valeur = p.attributs?.volonte;
    if (valeur === null || valeur === undefined) throw new RangeError(`${p.nom} n’a pas d’attribut « volonte » (p. 217).`);
    const mod = modificateur(valeur); // p. 33
    // p. 111 : 1 avantage par sort de magie noire appris pour résister au gain de Folie ;
    const av = avantagesContreFolie(traditionsConnues(p)); // 1 avantage par sort de magie noire appris (p. 111)
    const net = netAvantages(av, 0); // p. 32
    const nbDes = Math.max(net.avantages, net.desavantages);
    const jet20 = d20(des, { id, attribut: 'volonte', etape: 'resister-a-la-folie' });
    const d6s = [];
    for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { id, attribut: 'volonte', numero: i + 1 })); // un d6 par avantage (p. 32)
    const jet = resoudreJet({ d20: jet20, modificateur: mod, bonus: 0, avantages: net.avantages, desavantages: net.desavantages, d6: d6s, seuil: 10, echecAuto: false });
    s = noter(s, `${p.nom} — test de Volonté contre la Folie (p. 35) : ${jet.total} contre seuil 10 → ${jet.reussi ? 'réussi' : 'échoué'}${net.avantages > 0 ? `, avec ${net.avantages} avantage(s) de magie noire (p. 111)` : ''}.`, 'test');
    s = { ...s, dernierTest: { id, attribut: 'volonte', valeur, modificateur: mod, d20: jet.d20, d6: d6s, seuil: 10, net, total: jet.total, reussi: jet.reussi } };
    if (jet.reussi !== true) {
      const effet = { affliction: 'stupefait', source: 'folie', nom: 'Stupéfait (Folie)', debutRound, finRound: debutRound + 1, duree: { type: 'rounds', n: 1 } };
      s = maj(s, id, { afflictions: [...(participant(s, id).afflictions ?? []), 'stupefait'], effets: [...(participant(s, id).effets ?? []), effet] });
      s = noter(s, `${p.nom} est stupéfait pendant 1 round (p. 35).`, 'affliction');
    }
  }
  if (res.fou === true) {
    // au plafond de Folie : l’effroi dû au cumul de Folie est perdu, puis 1d20 sur la table des Démences (p. 35)
    const q = participant(s, id);
    const avant = q.effets ?? [];
    const gardes = avant.filter(e => !(e && e.affliction === 'effraye' && e.source === 'folie'));
    const afflictions = [...(q.afflictions ?? [])];
    let aRetirer = Math.max(avant.length - gardes.length, 1);
    while (aRetirer > 0) {
      const i = afflictions.indexOf('effraye');
      if (i === -1) break;
      afflictions.splice(i, 1);
      aRetirer--;
    }
    s = maj(s, id, { effets: gardes, afflictions });
    s = noter(s, `${p.nom} perd l’affliction effrayé due au cumul de Folie (p. 35).`, 'info');
    const jetDemence = d20(des, { id, etape: 'table-des-demences' });
    const dem = consulterDemence(jetDemence); // p. 35
    s = maj(s, id, { demence: { id: dem.id, libelle: dem.libelle } });
    s = noter(s, `${p.nom} atteint le plafond de Folie et devient fou : 1d20 = ${jetDemence} → démence « ${dem.libelle} » (table p. 35).`, 'test');
    let etat = participant(s, id).etat;
    const ajouts = [];
    if (dem.id === 'mort') etat = 'mort';
    else if (dem.id === 'catatonie') ajouts.push('a-terre', 'vulnerable');
    else if (dem.id === 'horrifie') ajouts.push('stupefait');
    else if (dem.id === 'ecoeure' || dem.id === 'confusion') ajouts.push('etourdi');
    else if (dem.id === 'panique') ajouts.push('effraye');
    if (ajouts.length > 0 || etat !== participant(s, id).etat) {
      s = maj(s, id, { afflictions: [...(participant(s, id).afflictions ?? []), ...ajouts], etat });
      const detalle = [...ajouts, ...(etat === 'mort' ? ['mort'] : [])].join(', ');
      s = noter(s, `Démence « ${dem.libelle} » appliquée à ${p.nom} : ${detalle} (p. 35).`, 'affliction');
    } else {
      s = noter(s, `Démence « ${dem.libelle} » : notée au journal seulement (p. 35).`, 'info');
    }
  }
  if (g > 0) s = menacerConcentration(s, id); // p. 49 : Folie reçue pendant une Concentration
  return s;
}

/**
 * Gain de Corruption en combat (p. 36) : la Corruption augmente de `gain`, puis 1d20 — si le
 * dé est strictement inférieur à la nouvelle Corruption (`declencheMarque`), une Marque des
 * ténèbres est tirée : second 1d20 = numéro de la Marque, noté dans `marques` et au journal
 * (« Marque des ténèbres n° X ») ; si la marque est déjà dans `marques`, on lance « 2d6 »
 * (`lancer`) et la Folie gagnée est appliquée via `gagnerFolieEnCombat` (p. 36).
 */
export function gagnerCorruptionEnCombat(state, { id, gain } = {}, des) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const g = Number(gain) || 0;
  const nouvelle = (p.corruption ?? 0) + g;
  let s = maj(state, id, { corruption: nouvelle });
  s = noter(s, `${p.nom} gagne ${g} point(s) de Corruption : ${p.corruption ?? 0} → ${nouvelle} (p. 36).`, 'test');
  if (g > 0) {
    const jet20 = d20(des, { id, etape: 'marque-des-tenebres' });
    if (declencheMarque(jet20, nouvelle)) { // p. 36 : d20 < nouvelle Corruption
      const numero = d20(des, { id, etape: 'numero-marque' }); // p. 36 : 1d20 = n° de la Marque des ténèbres
      const marques = [...(participant(s, id).marques ?? [])];
      if (marques.includes(numero)) {
        // marque en double : 2d6 de Folie (p. 36)
        const folie = lancer(des, '2d6', { id, etape: 'marque-en-double' });
        s = noter(s, `Marque des ténèbres n° ${numero} déjà acquise : ${p.nom} gagne ${folie} point(s) de Folie (2d6, p. 36).`, 'test');
        s = gagnerFolieEnCombat(s, { id, gain: folie }, des);
      } else {
        marques.push(numero);
        s = maj(s, id, { marques });
        s = noter(s, `Marque des ténèbres n° ${numero} (p. 36) : ${p.nom} est marqué par les ténèbres.`, 'test');
      }
    }
  }
  return s;
}

// ---------------------------------------------------------------------------
// Report de fin de rencontre sur la réserve
// ---------------------------------------------------------------------------

/**
 * Reporte une rencontre terminée sur la réserve (fin de séance) : chaque participant de
 * kind 'PJ' retrouve son profil (retrouvé par `profilId`) avec un `suivi` de ce qu'il a subi
 * pendant la rencontre — `{ degats, afflictions, folie, corruption, marques, etat }`
 * (dégâts p. 34, afflictions p. 41-42, Folie p. 35, Corruption et marques p. 36, état p. 40) —
 * et le profil garde tout le reste. Les profils des autres kinds (PNJ, créatures) sont
 * inchangés. Plusieurs participants issus du même profil (`nombre > 1`) sont cumulés sur ce
 * profil (dégâts, Folie et Corruption sommés, afflictions et marques concaténées).
 */
export function reporterSurReserve(reserve, rencontre) {
  if (!rencontre || !Array.isArray(rencontre.participants)) return reserve;
  const suivis = new Map();
  for (const p of rencontre.participants) {
    if (p?.kind !== 'PJ' || !p.profilId) continue;
    const cumul = suivis.get(p.profilId) ?? { degats: 0, afflictions: [], folie: 0, corruption: 0, marques: [], etat: 'actif' };
    suivis.set(p.profilId, {
      degats: cumul.degats + (Number(p.degats) || 0),
      afflictions: [...cumul.afflictions, ...(p.afflictions ?? [])],
      folie: cumul.folie + (Number(p.folie) || 0),
      corruption: cumul.corruption + (Number(p.corruption) || 0),
      marques: [...cumul.marques, ...(p.marques ?? [])],
      etat: p.etat ?? cumul.etat
    });
  }
  if (!suivis.size) return reserve;
  return {
    ...reserve,
    profils: reserve.profils.map(profil => {
      const suivi = suivis.get(profil.id);
      return suivi ? { ...profil, suivi } : profil;
    })
  };
}
