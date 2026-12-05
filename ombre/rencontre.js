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
  AFFLICTIONS, appliquerDegats, avantagesContre, defenseEffective, demiDegats,
  desavantagesDesAfflictions, echecAutomatique, jetDestinee, modificateur, netAvantages,
  resoudreJet
} from './regles.js';
import { nouveauRound, choisirTour as choisirTourDeRound, phaseSuivante, tirerActionsEpiques } from './tour.js';
import { trouverProfil, valeursDerivees, normaliserProfil } from './profils.js';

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
 * Compose une rencontre à partir de la réserve de profils. `entrees` : `[{ profilId, nombre?, nom?, camp? }]`
 * (une chaîne est lue comme `{ profilId }`). Un même profil peut figurer plusieurs fois
 * (`nombre: 2` → « Gobelin 1 », « Gobelin 2 », ids `gobelin-1`, `gobelin-2`) ; sans `nombre`, le
 * participant garde l'id et le nom du profil, avec `nom`/`camp` surchargeables.
 *
 * Chaque participant est une copie normalisée de son profil, avec en plus :
 * `defense` (valeurs dérivées, p. 34), `degats: 0`, `afflictions: []`, `etat: 'actif'`,
 * `roundsHorsDeCombat: 0`. Aucun round n'est créé : `round` vaut null avant `commencerCombat`.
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
    for (let n = 1; n <= nombre; n++) {
      const multiple = nombre > 1;
      const id = multiple ? `${profil.id}-${n}` : profil.id;
      const nom = multiple ? `${baseNom} ${n}` : baseNom;
      participants.push({
        ...normaliserProfil({ ...profil, nom, camp: e.camp ?? profil.camp }),
        id,
        profilId: profil.id,
        nom,
        defense: valeursDerivees(profil).defense, // p. 34, 101, 103
        degats: 0, // p. 34
        afflictions: [],
        etat: 'actif',
        roundsHorsDeCombat: 0 // p. 40 : trois rounds hors de combat sans résultat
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
