/**
 * Rencontre de L'Ombre du Seigneur Démon (moteur pur).
 *
 * État sérialisable en JSON, fonctions pures `état → nouvel état` (l'état reçu n'est jamais
 * modifié) : `{ version, participants, round, actif, journal, derniereAttaque, dernierTest, nbAttaques }`
 * (`nbAttaques` = compteur d'attaques finalisées, incrémenté par chaque attaque, contrat §9.3).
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
  modificateur, netAvantages, peutAgir, resoudreJet
} from './regles.js';
import {
  nouveauRound, choisirTour as choisirTourDeRound, phaseSuivante, tirerActionsEpiques,
  finEffet, effetExpire, ROUNDS_PAR_MINUTE,
  participantsAttendus as participantsAttendusDeTour,
  utiliserDeclenchee as utiliserDeclencheeDeTour, utiliserActionEpique as utiliserActionEpiqueDeTour
} from './tour.js';
import {
  traditionDe, seuilDuSort, avantagesContreFolie, appliquerSortSurCible,
  rayonAura, debutConcentration, seConcentrer, perdreConcentration
} from './magie.js';
import { trouverProfil, valeursDerivees, normaliserProfil } from './profils.js';
import { armesARecharger } from './rechargement.js';
// Catalogue des effets de talents (voies du LDB, p. 55+) chargé dynamiquement : le contrat de
// pureté du module limite les imports statiques aux modules du jeu (regles, tour, magie, profils).
const { EFFETS_TALENTS_LDB } = await import('./donnees/effets-talents-ldb.js');
// Catalogue commun des sorts (livre de base et suppléments) : la tradition d'un sort appris se lit ici, l'id d'un sort
// de supplément commençant par le code du livre (« phi-demence-… »).
const { SORTS } = await import('./donnees/sorts.js');
const { reserveDeSorts, entreeSort, choixDuSort, depenserSort, identiteSort, nomSort } = await import('./references-sorts.js');
const traditionDuCatalogue = id => SORTS.find(x => x.id === id)?.tradition ?? null;

export const VERSION_RENCONTRE = 1;

/**
 * États qui empêchent d'attaquer ou de lancer un sort (p. 40) : 'mort', 'inconscient',
 * 'agonise' et 'hors-de-combat' ne peuvent ni porter une attaque ni lancer un sort.
 */
const ETATS_HORS_JEU = Object.freeze(['mort', 'inconscient', 'agonise', 'hors-de-combat']);

/**
 * Découpe une ligne de dégâts de créature (p. 217) en `{ expression, reste }` :
 * - `expression` : le terme de tête, normalisé — « NdM », « NdM + K », « NdM - K » (espaces
 *   autour du signe, « 2d6+3 » → « 2d6 + 3 ») ou une constante « K » ; chaîne vide si la ligne
 *   ne commence ni par un dé ni par un nombre ;
 * - `reste` : la suite de la ligne, débarrassée d'une virgule, d'un point-virgule et des
 *   espaces de tête, puis rognée — « ou 2d6 contre une cible surprise », « et Préjudice
 *   durable », « plus Poison »… : un effet spécial, noté au journal, jamais lancé (p. 217).
 */
export function expressionDeDegats(texte) {
  const t = String(texte ?? '');
  let m = t.match(/^\s*(\d+)\s*[dD]\s*(\d+)\s*(?:([+-])\s*(\d+))?/);
  let expression;
  if (m) {
    expression = `${Number(m[1])}d${Number(m[2])}`;
    if (m[3] !== undefined) expression += ` ${m[3]} ${Number(m[4])}`;
  } else {
    m = t.match(/^\s*(\d+)/);
    expression = m ? String(Number(m[1])) : '';
  }
  const reste = t.slice(m ? m[0].length : 0).replace(/^[\s,;]+/, '').trim();
  return { expression, reste };
}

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

/** Faits gardés dans la rencontre : assez pour une action, jamais un historique. */
const FAITS_MAX = 24;
/**
 * Fait de jeu à montrer sur la carte (`projection-carte.js`), sans rien connaître de la carte : la liaison compare les faits d'avant
 * et d'après l'action et envoie les nouveaux. Une annulation ou un chargement n'en ajoute pas, donc n'envoie rien.
 */
const noterFait = (state, acte, id, precisions = {}) => ({ ...state, faits: [...(state.faits ?? []), { acte, id, ...precisions }].slice(-FAITS_MAX) });

// ---------------------------------------------------------------------------
// Talents des PJ (voies du livre de base, p. 55+) : effets chiffrables de `donnees/effets-talents-ldb.js`
// ---------------------------------------------------------------------------
// Un profil de PJ porte `talents: [cle…]` (clés de EFFETS_TALENTS_LDB, ex. « guerrier/2/Prouesse
// martiale »). Le moteur applique seuls les effets SANS `condition` ; ceux qui en ont une sont
// cochés par le MJ via le paramètre `talents: [{ cle, index, rangSort?, puissance? }]` des actions
// de combat (`index` = rang de l'effet dans le talent). Deux effets cochés d'un même groupe
// `choix` (alternatives « soit… soit ») lèvent un RangeError.

/** Entrée de EFFETS_TALENTS_LDB pour une clé de talent, null si inconnue. */
const talentDepuisCle = (cle) => EFFETS_TALENTS_LDB.find(x => x.cle === cle) ?? null;

/** Vrai si la `source` de dégâts figure dans `sources` (comparaison normalisée, p. 217). */
const sourceDans = (sources, source) =>
  (Array.isArray(sources) ? sources : []).some(s => normaliserTypeDegats(s) === normaliserTypeDegats(source));

/** Ligne d'attaque d'un participant à l'index `attaque`, null si absente. */
const ligneAttaque = (p, attaque) =>
  (attaque !== null && attaque !== undefined ? (p.attaques ?? [])[attaque] : null) ?? null;

/** Types d'effets durables à condition, activables sur le participant (`basculerTalent`). */
const EFFETS_DURABLES = Object.freeze(['caracteristique', 'immunite', 'demi-degats']);

/** Clé d'un effet durable dans `participant.talentsActifs` : « <cle>#<index> ». */
const cleEtatTalent = (cle, index) => `${cle}#${index}`;

/**
 * Pertinence du `sur` d'un effet de talent pour un contexte d'action
 * `{ action: 'attaque'|'test'|'sort'|'degats'|'etat', ligne?, attribut?, sort?, source? }` :
 * - 'attaque' : 'attaque' (toute ligne d'attaque) et 'attaque-arme' (sauf une ligne marquée
 *   `arme: false`, ex. « au poing »), plus 'attaque-melee'/'attaque-distance' selon le type de
 *   la ligne d'attaque visée ;
 * - 'sort' : 'attaque-sort' et 'attaque' pour un sort d'attaque (« jet d'attaque », p. 55, 81, 82) ;
 * - 'test' : 'test', restreint à l'attribut visé quand l'effet en précise un ;
 * - 'degats' : les effets 'demi-degats' dont les `sources` correspondent à la source visée.
 */
function surApplicable(effet, { action, ligne = null, attribut = null, sort = null, source = null } = {}) {
  if (!effet) return false;
  if (action === 'degats') return effet.type === 'demi-degats' && sourceDans(effet.sources, source);
  if (!effet.sur) return false;
  if (action === 'attaque') {
    if (effet.sur === 'attaque') return true; // toute ligne d'attaque
    if (effet.sur === 'attaque-arme') return ligne ? ligne.arme !== false : true; // pas une ligne « arme: false »
    if (ligne && ligne.type === 'melee' && effet.sur === 'attaque-melee') return true;
    if (ligne && ligne.type === 'distance' && effet.sur === 'attaque-distance') return true;
    return false;
  }
  if (action === 'sort') return (effet.sur === 'attaque-sort' || effet.sur === 'attaque') && (!sort || sort.type === undefined || sort.type === 'attaque');
  if (action === 'test') {
    if (effet.sur !== 'test') return false;
    if (effet.attribut != null && attribut != null && effet.attribut !== attribut) return false;
    return true;
  }
  return false;
}

/**
 * Effets des talents d'un participant applicables à une action :
 * `talentsApplicables(state, { id, action: 'attaque'|'test'|'sort'|'degats'|'etat', attaque?, attribut?, sort?, source? })`
 * → `[{ cle, nom, index, effet, condition, choix, coche, page }]` (`index` = rang de l'effet dans le
 * talent ; `coche` = vrai quand l'effet n'a pas de `condition`, donc appliqué sans coche du MJ).
 * - action 'etat' : les effets DURABLES À CONDITION ('caracteristique', 'immunite', 'demi-degats'
 *   avec une `condition`) du participant, activables par le MJ (`basculerTalent`) ; `coche` = l'effet
 *   est actuellement actif (`participant.talentsActifs` contient « <cle>#<index> »).
 */
export function talentsApplicables(state, { id, action, attaque = null, attribut = null, sort = null, source = null } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const liste = [];
  if (action === 'etat') {
    const actifs = new Set(p.talentsActifs ?? []);
    for (const cle of p.talents ?? []) {
      const entry = talentDepuisCle(cle);
      if (!entry) continue;
      (entry.effets ?? []).forEach((effet, index) => {
        if (!EFFETS_DURABLES.includes(effet.type)) return;
        if (effet.condition === undefined || effet.condition === null) return; // sans condition : fusionné à la composition
        liste.push({
          cle: entry.cle, nom: entry.nom, index, effet,
          condition: effet.condition ?? null, choix: effet.choix ?? null,
          coche: actifs.has(cleEtatTalent(entry.cle, index)),
          page: entry.page
        });
      });
    }
    return liste;
  }
  const ligne = ligneAttaque(p, attaque);
  const contexte = { action, ligne, attribut, sort, source };
  for (const cle of p.talents ?? []) {
    const entry = talentDepuisCle(cle);
    if (!entry) continue;
    (entry.effets ?? []).forEach((effet, index) => {
      if (!surApplicable(effet, contexte)) return;
      liste.push({
        cle: entry.cle, nom: entry.nom, index, effet,
        condition: effet.condition ?? null, choix: effet.choix ?? null,
        coche: effet.condition === undefined || effet.condition === null,
        page: entry.page
      });
    });
  }
  return liste;
}

/**
 * Effets de talents actifs pour une action de combat. `talents` absent → les effets SANS
 * condition applicables (cochés d'office) ; sinon la liste cochée par le MJ
 * `[{ cle, index, rangSort?, puissance? }]`. La liste est contrôlée : un talent que le
 * participant n'a pas, ou le même effet `{ cle, index }` coché deux fois, lève un RangeError.
 * Deux effets cochés d'un même groupe `choix` (alternatives exclusives) lèvent un RangeError.
 */
function effetsTalentsActifs(state, id, contexte, talents) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  if (talents === undefined || talents === null) {
    return talentsApplicables(state, {
      id, action: contexte.action, attaque: contexte.attaque ?? null,
      attribut: contexte.attribut ?? null, sort: contexte.sort ?? null, source: contexte.source ?? null
    }).filter(e => e.coche).map(e => ({ ...e, rangSort: undefined, puissance: undefined }));
  }
  if (!Array.isArray(talents)) throw new RangeError(`talents doit être une liste d’effets cochés : ${JSON.stringify(talents)}.`);
  const groupes = new Map();
  const vus = new Set();
  const liste = [];
  for (const t of talents) {
    const entry = talentDepuisCle(t?.cle);
    if (!entry) throw new RangeError(`Talent inconnu : ${t?.cle}.`);
    if (!(p.talents ?? []).includes(t.cle)) throw new RangeError(`${p.nom} n’a pas le talent « ${entry.nom} » (${t.cle}) : coche refusée.`);
    const effet = (entry.effets ?? [])[t?.index];
    if (!effet) throw new RangeError(`Effet n° ${t?.index} introuvable pour le talent « ${entry.nom} » (${entry.cle}).`);
    const cleEtat = cleEtatTalent(t.cle, t.index);
    if (vus.has(cleEtat)) throw new RangeError(`L’effet n° ${t.index} du talent « ${entry.nom} » (${t.cle}) est coché deux fois : une seule coche par effet.`);
    vus.add(cleEtat);
    if (effet.choix !== undefined && effet.choix !== null) groupes.set(effet.choix, (groupes.get(effet.choix) ?? 0) + 1);
    liste.push({
      cle: entry.cle, nom: entry.nom, index: t.index, effet,
      condition: effet.condition ?? null, choix: effet.choix ?? null, coche: true, page: entry.page,
      rangSort: t.rangSort, puissance: t.puissance
    });
  }
  for (const [groupe, n] of groupes) {
    if (n > 1) throw new RangeError(`Deux effets du groupe exclusif « ${groupe} » sont cochés ensemble : un seul choix est possible (talents).`);
  }
  return liste;
}

/**
 * Bascule un effet durable à condition d'un talent sur le participant (décision du MJ) :
 * `basculerTalent(state, { id, cle, index, actif, rangSort?, puissance? })`.
 * - l'état « <cle>#<index> » est enregistré dans `participant.talentsActifs` (absent = vide) ;
 * - l'effet est appliqué (`actif: true`) ou retiré (`actif: false`) : 'caracteristique' ajuste
 *   defense/sante/vitesse/perception, 'immunite' ajoute ou retire ses immunités — retirées
 *   seulement si elles ne viennent ni du profil (`immunitesProfil`) ni d'un autre effet actif ou
 *   sans condition du participant —, 'demi-degats' n'est que enregistré (il s'applique dans
 *   `lancerDegats` et `attaquer` quand il est actif) ;
 * - une ligne de journal nomme le talent et sa page ;
 * - RangeError si le participant n'a pas le talent ou si l'effet n'est pas de ces trois types.
 */
export function basculerTalent(state, { id, cle, index, actif, rangSort, puissance } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const entry = talentDepuisCle(cle);
  if (!entry || !(p.talents ?? []).includes(cle)) {
    throw new RangeError(`${p.nom} n’a pas le talent « ${cle} » : bascule refusée.`);
  }
  const effet = (entry.effets ?? [])[index];
  if (!effet || !EFFETS_DURABLES.includes(effet.type)) {
    throw new RangeError(`L’effet n° ${index} du talent « ${entry.nom} » (${cle}) n’est pas un effet durable activable (caractéristique, immunité ou demi-dégâts à condition).`);
  }
  const cleEtat = cleEtatTalent(cle, index);
  const actifs = [...(p.talentsActifs ?? [])];
  const veut = actif === true;
  if (actifs.includes(cleEtat) === veut) return state; // déjà dans l’état demandé : rien à changer
  let s = maj(state, id, { talentsActifs: veut ? [...actifs, cleEtat] : actifs.filter(x => x !== cleEtat) });
  const tick = { rangSort, puissance };
  if (effet.type === 'caracteristique') {
    const v = (Number(effet.valeur) || 0) * facteurPar(p, effet, tick) + (Number(effet.plus) || 0);
    const champ = effet.carac;
    if (['defense', 'sante', 'vitesse', 'perception'].includes(champ) && p[champ] !== null && p[champ] !== undefined) {
      s = maj(s, id, { [champ]: Number(p[champ]) + (veut ? v : -v) });
    }
  } else if (effet.type === 'immunite') {
    const immunites = {
      degats: [...(p.immunites?.degats ?? [])],
      afflictions: [...(p.immunites?.afflictions ?? [])]
    };
    if (veut) {
      for (const a of effet.afflictions ?? []) if (!immunites.afflictions.includes(a)) immunites.afflictions.push(a);
      for (const d of effet.degats ?? []) if (!immunites.degats.includes(d)) immunites.degats.push(d);
    } else {
      // retirées seulement si ni le profil ni un autre effet actif ou sans condition ne les donne
      const gardes = {
        degats: new Set(p.immunitesProfil?.degats ?? p.immunites?.degats ?? []),
        afflictions: new Set(p.immunitesProfil?.afflictions ?? p.immunites?.afflictions ?? [])
      };
      const actifsApres = new Set(s ? (participant(s, id).talentsActifs ?? []) : []);
      for (const cle2 of p.talents ?? []) {
        const e2 = talentDepuisCle(cle2);
        (e2?.effets ?? []).forEach((f2, i2) => {
          if (f2.type !== 'immunite' || (cle2 === cle && i2 === index)) return;
          const sansCondition = f2.condition === undefined || f2.condition === null;
          if (!sansCondition && !actifsApres.has(cleEtatTalent(cle2, i2))) return;
          for (const a of f2.afflictions ?? []) gardes.afflictions.add(a);
          for (const d of f2.degats ?? []) gardes.degats.add(d);
        });
      }
      immunites.afflictions = immunites.afflictions.filter(a => gardes.afflictions.has(a));
      immunites.degats = immunites.degats.filter(d => gardes.degats.has(d));
    }
    s = maj(s, id, { immunites });
  }
  // 'demi-degats' : rien sur le participant, lu depuis `talentsActifs` au moment des dégâts
  return noter(s, `${p.nom} — ${entry.nom} (p. ${entry.page}) : effet ${veut ? 'activé' : 'retiré'}${effet.condition ? ` (${effet.condition})` : ''}.`, 'action');
}

/** Rang d'un sort pour `par: 'rang-sort'` : celui de l'entrée du lanceur, sinon celui du catalogue. */
function rangDuSort(lanceur, sort) {
  if (!sort) return null;
  const entry = entreeSort(lanceur, sort.id);
  return entry?.rang ?? sort.rang ?? null;
}

/**
 * Facteur `par` d'un effet de talent : 'rang-sort' → le `rangSort` coché (ou le rang du sort) ;
 * rang 0 → 0 (Présages, p. 81) ; `min` de l'effet appliqué (Cause divine, Châtiment divin :
 * « minimum 1 », p. 72) ; rang inconnu → RangeError en français. 'puissance' → la Puissance du
 * participant (ou celle cochée) ; 'mod-force' → modificateur de Force (Force − 10, p. 33).
 */
function facteurPar(p, effet, tick = null, sort = null) {
  if (!effet?.par) return 1;
  if (effet.par === 'rang-sort') {
    const brut = tick?.rangSort ?? rangDuSort(p, sort);
    const k = Number(brut);
    if (brut === null || brut === undefined || brut === '' || !Number.isFinite(k)) {
      throw new RangeError(`Rang du sort inconnu pour un effet « par rang-sort »${effet.condition ? ` (${effet.condition})` : ''} : cochez le rang du sort dépensé ou lancez le sort (p. 112).`);
    }
    return effet.min !== undefined && effet.min !== null ? Math.max(Number(effet.min) || 0, k) : k;
  }
  if (effet.par === 'puissance') return Math.max(0, Number(tick?.puissance ?? p?.magie?.puissance ?? 0) || 0);
  if (effet.par === 'mod-force') return modificateur(Number(p?.attributs?.force ?? 10));
  return 1;
}

/** Bonus d'un effet 'avantage' : `n × par + plus` (`n` peut être négatif). */
function valeurAvantage(p, effet, tick = null, sort = null) {
  return (Number(effet.n) || 0) * facteurPar(p, effet, tick, sort) + (Number(effet.plus) || 0);
}

/**
 * Expression de dégâts d'un effet de talent, multipliée par `k` (`par`) puis augmentée de
 * `plus` : « NdM » × k → « (N·k)dM », une constante × k ; chaque terme est multiplié.
 */
function expressionAvecFacteur(expression, k, plus = 0) {
  const texte = String(expression ?? '').trim();
  const termes = [];
  let consomme = '';
  const re = /([+-]?)\s*(?:(\d+)\s*[dD]\s*(\d+)|(\d+))/g;
  let m;
  while ((m = re.exec(texte)) !== null) {
    consomme += m[0];
    const signe = m[1] === '-' ? -1 : 1;
    if (m[3]) termes.push(`${signe * Number(m[2]) * k}d${m[3]}`);
    else termes.push(String(signe * Number(m[4]) * k));
  }
  if (!termes.length || consomme !== texte) throw new RangeError(`Expression de dégâts invalide : « ${expression} ».`);
  let expr = termes.join(' + ');
  if (plus > 0) expr += ` + ${plus}`;
  else if (plus < 0) expr += ` - ${-plus}`;
  return expr;
}

/**
 * Répartit les effets de talents actifs d'une action en modificateurs de jet et dégâts :
 * `{ av, des, reduction, degats, degats20, lignes }` — `av` = avantages des talents, `des` =
 * désavantages des talents, comptés SÉPARÉMENT (jamais nets avant la réduction) ; `reduction` =
 * désavantages retirés AVANT l'annulation un pour un (p. 32, ne crée jamais d'avantage) ;
 * `degats`/`degats20` = effets à lancer après un succès (20+ pour 'degats-20') ; `lignes` =
 * lignes de journal nommant chaque talent appliqué au jet.
 */
function repartirEffetsTalents(p, effets, contexte, sort = null) {
  const ligne = ligneAttaque(p, contexte.attaque);
  let av = 0;
  let des = 0;
  let reduction = 0;
  const degats = [];
  const degats20 = [];
  const lignes = [];
  for (const e of effets) {
    if (!surApplicable(e.effet, { action: contexte.action, ligne, attribut: contexte.attribut ?? null, sort: contexte.sort ?? sort, source: contexte.source ?? null })) continue;
    const f = e.effet;
    if (f.type === 'avantage') {
      const n = valeurAvantage(p, f, e, sort);
      if (n > 0) {
        av += n;
        lignes.push(`${p.nom} — ${e.nom} (p. ${e.page}) : +${n} avantage(s) sur le jet${e.condition ? ` (${e.condition})` : ''}.`);
      } else if (n < 0) {
        des += -n;
        lignes.push(`${p.nom} — ${e.nom} (p. ${e.page}) : ${n} désavantage(s) sur le jet${e.condition ? ` (${e.condition})` : ''}.`);
      }
    } else if (f.type === 'reduction-desavantages') {
      reduction += Number(f.n) || 0;
      lignes.push(`${p.nom} — ${e.nom} (p. ${e.page}) : retire jusqu’à ${f.n} désavantage(s) avant l’annulation (p. 32)${e.condition ? ` (${e.condition})` : ''}.`);
    } else if (f.type === 'degats') degats.push(e);
    else if (f.type === 'degats-20') degats20.push(e);
  }
  return { av, des, reduction, degats, degats20, lignes };
}

/**
 * Effets 'demi-degats' applicables à une cible pour une `source` de dégâts, actifs : sans
 * condition (cochés d'office) ou activés par le MJ (`talentsActifs`), ou cochés dans `talents`
 * quand la liste est donnée (contrôlée par `effetsTalentsActifs`).
 */
function demiDegatsCible(state, cible, source, talents) {
  const tous = talentsApplicables(state, { id: cible.id, action: 'degats', source });
  const actifs = new Set(cible.talentsActifs ?? []);
  const estActif = e => actifs.has(cleEtatTalent(e.cle, e.index));
  if (talents === undefined || talents === null) return tous.filter(e => e.coche || estActif(e));
  const coches = effetsTalentsActifs(state, cible.id, { action: 'degats', source }, talents)
    .filter(e => surApplicable(e.effet, { action: 'degats', source }));
  const cles = new Set(coches.map(e => cleEtatTalent(e.cle, e.index)));
  return [...coches, ...tous.filter(e => estActif(e) && !cles.has(cleEtatTalent(e.cle, e.index)))];
}

/** Lance les dégâts supplémentaires d'un effet de talent (après un succès) et les ajoute. */
function lancerDegatsTalent(s, des, p, e, meta, sort = null) {
  const expr = expressionAvecFacteur(e.effet.expression, facteurPar(p, e.effet, e, sort), Number(e.effet.plus) || 0);
  const val = lancer(des, expr, { ...meta, expression: expr, talent: e.nom, cle: e.cle, index: e.index });
  const s2 = noter(s, `${p.nom} — ${e.nom} (p. ${e.page}) : « ${expr} » = ${val} dégât(s) supplémentaire(s)${e.condition ? ` (${e.condition})` : ''}.`, 'degats');
  return { total: val, etat: s2, expression: expr };
}

/**
 * Actions et effets spéciaux des talents d'un participant, exposés pour l'interface (leur usage
 * n'est PAS automatisé) : effets 'action', 'attaque-propre' et 'relance' de ses talents →
 * `[{ cle, index, page, ...effet, condition, choix }]`.
 */
export function actionsDeTalents(state, { id } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const liste = [];
  for (const cle of p.talents ?? []) {
    const entry = talentDepuisCle(cle);
    if (!entry) continue;
    (entry.effets ?? []).forEach((effet, index) => {
      if (effet.type === 'action' || effet.type === 'attaque-propre' || effet.type === 'relance') {
        liste.push({ cle: entry.cle, index, page: entry.page, ...effet, condition: effet.condition ?? null, choix: effet.choix ?? null });
      }
    });
  }
  return liste;
}

/**
 * Ajustements de composition d'un PJ par ses talents (voies, p. 55+) : les effets SANS condition
 * sont fusionnés au profil — 'immunite' rejoint `immunites` (afflictions et sources de dégâts,
 * p. 217), 'caracteristique' ajuste defense, sante, vitesse et perception. Retourne null sans
 * talent à fusionner.
 */
function ajustementsTalentsComposition(profil) {
  const talents = Array.isArray(profil.talents) ? profil.talents : [];
  if (profil.kind !== 'PJ' || !talents.length) return null;
  let defense = valeursDerivees(profil).defense; // p. 34, 101, 103
  let sante = profil.sante ?? null;
  let vitesse = profil.vitesse ?? null;
  let perception = profil.perception ?? null;
  const immunites = {
    degats: [...(profil.immunites?.degats ?? [])],
    afflictions: [...(profil.immunites?.afflictions ?? [])]
  };
  let change = false;
  for (const cle of talents) {
    const entry = talentDepuisCle(cle);
    if (!entry) continue;
    for (const effet of entry.effets ?? []) {
      if (effet.condition !== undefined && effet.condition !== null) continue; // sans condition seulement
      if (effet.type === 'immunite') {
        change = true;
        for (const a of effet.afflictions ?? []) if (!immunites.afflictions.includes(a)) immunites.afflictions.push(a);
        for (const d of effet.degats ?? []) if (!immunites.degats.includes(d)) immunites.degats.push(d);
      } else if (effet.type === 'caracteristique') {
        const v = (Number(effet.valeur) || 0) * facteurPar(profil, effet) + (Number(effet.plus) || 0);
        if (effet.carac === 'defense' && defense !== null && defense !== undefined) { defense = Number(defense) + v; change = true; }
        else if (effet.carac === 'sante' && sante !== null) { sante = Number(sante) + v; change = true; }
        else if (effet.carac === 'vitesse' && vitesse !== null) { vitesse = Number(vitesse) + v; change = true; }
        else if (effet.carac === 'perception' && perception !== null) { perception = Number(perception) + v; change = true; }
      }
    }
  }
  if (!change) return null;
  return { defense, sante, vitesse, perception, immunites };
}

// ---------------------------------------------------------------------------
// Composition de la rencontre depuis la réserve (p. 46)
// ---------------------------------------------------------------------------

/**
 * Compose une rencontre à partir de la réserve de profils. `entrees` : `[{ profilId, nombre?, nom?, camp? }]`
 * (une chaîne est lue comme `{ profilId }`). Un même profil peut figurer plusieurs fois
 * (`nombre: 2` → « Gobelin 1 », « Gobelin 2 », ids `gobelin-1`, `gobelin-2`) ; sans `nombre`, le
 * premier participant garde l'id et le nom du profil, avec `nom`/`camp` surchargeables.
 *
 * Une répétition d’un non-PJ garde le même profilId avec un identifiant de participant distinct.
 * Chaque participant est une copie normalisée de son profil, avec en plus :
 * `defense` (valeurs dérivées, p. 34), `degats: 0`, `afflictions: []`, `etat: 'actif'`,
 * `roundsHorsDeCombat: 0`, `effets: []` (effets à durée : sorts p. 113, afflictions temporaires
 * p. 35), `marques: []` (Marques des ténèbres, p. 36), `concentrationMenacee: false` (p. 49) et,
 * s'il a de la magie, `reserveSorts` (utilisations de sorts, p. 112). Pour un PJ, les effets SANS
 * condition de ses `talents` (voies, p. 55+) sont fusionnés à la composition : `immunite` rejoint
 * `immunites` (afflictions et sources de dégâts, p. 217) et `caracteristique` ajuste defense,
 * sante, vitesse et perception. Aucun round n'est créé :
 * `round` vaut null avant `commencerCombat`.
 */
export function composerRencontre(reserve, entrees = []) {
  if (!Array.isArray(entrees) || entrees.length === 0) throw new RangeError('Une rencontre a besoin d’au moins un participant.');
  const participants = [];
  // Un profil homonyme peut déjà porter le suffixe numérique du second exemplaire.
  const idsReserves = new Set(entrees.map(e => typeof e === 'string' ? e : e?.profilId));
  const idsAttribues = new Set();
  for (const entree of entrees) {
    const e = typeof entree === 'string' ? { profilId: entree } : entree;
    const profil = trouverProfil(reserve, e?.profilId);
    if (!profil) throw new RangeError(`Profil introuvable : ${e?.profilId}.`);
    const nombre = e.nombre ?? 1;
    if (!Number.isInteger(nombre) || nombre < 1) throw new RangeError(`Nombre de participants invalide : ${nombre}.`);
    if (profil.kind === 'PJ' && nombre > 1) throw new RangeError(`Un PJ ne figure qu'en un seul exemplaire dans une rencontre (nombre demandé : ${nombre}).`);
    const baseNom = e.nom ?? profil.nom;
    // suivi d'un PJ reporté depuis sa rencontre précédente (dégâts, afflictions, Folie, Corruption, marques)
    const suivi = profil.kind === 'PJ' && profil.suivi ? profil.suivi : null;
    for (let n = 1; n <= nombre; n++) {
      const multiple = nombre > 1;
      let id;
      if (!multiple) {
        if (!idsAttribues.has(profil.id)) {
          id = profil.id;
        } else if (profil.kind === 'PJ') {
          throw new RangeError('Identifiant de participant déjà attribué pour un PJ : ' + profil.id);
        } else {
          let k = 2;
          while (idsReserves.has(profil.id + '-' + k) || idsAttribues.has(profil.id + '-' + k)) k++;
          id = profil.id + '-' + k;
        }
      } else {
        const base = profil.id + '-' + n;
        if (!idsReserves.has(base) && !idsAttribues.has(base)) {
          id = base;
        } else {
          let k = 2;
          while (idsReserves.has(base + '-' + k) || idsAttribues.has(base + '-' + k)) k++;
          id = base + '-' + k;
        }
      }
      idsAttribues.add(id);
      const nom = multiple ? `${baseNom} ${n}` : baseNom;
      const { suivi: _suivi, ...sansSuivi } = normaliserProfil({ ...profil, nom, camp: e.camp ?? profil.camp });
      // talents du PJ (p. 55+) : immunités et caractéristiques SANS condition fusionnées à la composition
      const ajustements = ajustementsTalentsComposition(profil);
      const nouveau = {
        ...sansSuivi,
        id,
        profilId: profil.id,
        nom,
        defense: valeursDerivees(profil).defense, // p. 34, 101, 103
        degats: suivi?.degats ?? 0, // p. 34
        afflictions: [...(suivi?.afflictions ?? [])],
        etat: suivi?.etat ?? 'actif',
        // « absent = vide » : une Folie/Corruption null du suivi reste null (p. 35-36)
        folie: suivi && suivi.folie !== undefined ? suivi.folie : (profil.folie ?? null),
        corruption: suivi && suivi.corruption !== undefined ? suivi.corruption : (profil.corruption ?? null),
        roundsHorsDeCombat: 0, // p. 40 : trois rounds hors de combat sans résultat
        effets: [], // effets à durée : sorts (p. 113) et afflictions temporaires (p. 35)
        marques: [...(suivi?.marques ?? [])], // Marques des ténèbres (p. 36)
        concentrationMenacee: false, // p. 49
        // immunités propres au profil (avant fusion des talents sans condition) : sert à `basculerTalent`
        immunitesProfil: {
          degats: [...(sansSuivi.immunites?.degats ?? [])],
          afflictions: [...(sansSuivi.immunites?.afflictions ?? [])]
        },
        // p. 112 : utilisations de sorts ; sans repos, celles du suivi restent dépensées (report de fin de rencontre)
        ...(profil.magie ? { reserveSorts: suivi && suivi.reserveSorts ? { ...suivi.reserveSorts } : reserveDeSorts(profil) } : {})
      };
      if (ajustements) Object.assign(nouveau, ajustements); // immunites / defense / sante / vitesse / perception des talents (p. 55+)
      participants.push(nouveau);
    }
  }
  return {
    version: VERSION_RENCONTRE,
    participants,
    round: null,
    actif: null,
    journal: [],
    derniereAttaque: null,
    dernierTest: null,
    nbAttaques: 0 // compteur d'attaques de la rencontre : chaque attaque finalisée l'incrémente (contrat §9.3)
  };
}

// ---------------------------------------------------------------------------
// Début du combat et gestion des tours (p. 46)
// ---------------------------------------------------------------------------

/**
 * Applique le résultat d'un jet de destinée (1d6, p. 40) d'un PJ 'hors-de-combat' ou 'agonise'
 * (avec sa Corruption) : état, afflictions, dégâts, `roundsHorsDeCombat` et effets mis à jour.
 * - 1 hors de combat → 'agonise' + 'inconscient' ; 6 agonise → 'hors-de-combat' (plus 'inconscient') ;
 * - 6 hors de combat → 'retabli' : 'actif', 'vulnerable' retiré, soigne 1 dégât et 'affaibli'
 *   posé avec un effet à durée d'1 min (6 rounds, p. 31, p. 46) à partir du round qui s'achève
 *   (`numeroRound`), ce qui retirera l'affliction à l'expiration de l'effet (p. 42) ;
 * - trois rounds hors de combat sans résultat → 'inconscient' + 'inconscient', SANS soin pendant
 *   la rencontre : le soin de 1 et l'affaibli 1 min viendront au réveil, après 1d3 h (p. 40).
 */
function appliquerJetDestinee(s, p, valeur, numeroRound) {
  const res = jetDestinee({ etat: p.etat, d6: valeur, roundsHorsDeCombat: p.roundsHorsDeCombat, corruption: p.corruption ?? 0 }); // p. 40
  const afflictions = [...(p.afflictions ?? [])];
  const effets = [...(p.effets ?? [])];
  let etat = res.etat === 'retabli' ? 'actif' : res.etat;
  let roundsHorsDeCombat = p.roundsHorsDeCombat;
  if (res.etat === 'agonise') { afflictions.push('inconscient'); roundsHorsDeCombat = 0; } // agonise (p. 40)
  if (res.etat === 'retabli') {
    // se rétablit : vulnérable retiré, soigne 1, affaibli 1 min = 6 rounds (p. 40, p. 31, p. 46)
    const i = afflictions.indexOf('vulnerable');
    if (i !== -1) afflictions.splice(i, 1);
    afflictions.push('affaibli');
    roundsHorsDeCombat = 0;
    effets.push({
      affliction: 'affaibli', source: 'destinee', nom: 'Affaibli', debutRound: numeroRound,
      finRound: numeroRound + ROUNDS_PAR_MINUTE, duree: { type: 'minutes', n: 1 } // 1 min = 6 rounds (p. 31, p. 46)
    });
  }
  if (res.etat === 'inconscient') { afflictions.push('inconscient'); roundsHorsDeCombat = 0; } // trois rounds sans résultat (p. 40)
  if (res.etat === 'hors-de-combat') {
    roundsHorsDeCombat = res.roundsHorsDeCombat;
    if (p.etat === 'agonise') { // revient de l'agonie : n'est plus inconscient (p. 40)
      const i = afflictions.indexOf('inconscient');
      if (i !== -1) afflictions.splice(i, 1);
    }
  }
  // pas de soin pendant la rencontre quand le PJ tombe inconscient 1d3 h (p. 40)
  const soin = res.inconscient1d3h ? 0 : (res.soin > 0 ? res.soin : 0);
  const degats = soin > 0 ? Math.max(0, (p.degats ?? 0) - soin) : p.degats;
  if (res.etat !== p.etat) s = noterFait(s, 'destinee', p.id, { issue: res.etat });
  s = maj(s, p.id, { etat, afflictions, degats, roundsHorsDeCombat, effets });
  s = noter(s, `Jet de destinée de ${p.nom} (p. 40) : d6 = ${valeur} → ${res.etat}${res.soin > 0 && !res.inconscient1d3h ? `, soigne ${res.soin} dégât(s)` : ''}${res.affaibli1min ? ', affaibli 1 min' : ''}${res.inconscient1d3h ? ', inconscient 1d3 h' : ''}.`, 'destinee');
  if (res.inconscient1d3h) {
    s = noter(s, `${p.nom} : trois rounds hors de combat sans résultat — inconscient pendant 1d3 h ; au réveil, il soignera 1 dégât et sera affaibli 1 min après 1d3 h (p. 40).`, 'destinee');
  }
  return s;
}

/**
 * Démarre le combat (p. 46). Avant le round 1, on résout ce qui se passe « à la fin d'un
 * round » : le jet de destinée (1d6, p. 40) de chaque PJ déjà 'hors-de-combat' ou 'agonise'
 * (reporté de sa rencontre précédente), puis le tirage des actions de l'Adversaire épique
 * (1d3 + 1, p. 247) pour chaque participant `adversaireEpique` vivant, via un d3 par
 * participant. Puis le round 1 démarre (`nouveauRound`) avec les créatures `surpris` qui ne
 * joueront pas ce round (p. 46).
 */
export function commencerCombat(state, des, { surpris = [] } = {}) {
  let s = { ...state, actif: null };
  // avant le round 1 : jet de destinée des PJ déjà hors de combat ou agonisants (p. 40, p. 46)
  for (const p of s.participants) {
    if (p.kind !== 'PJ') continue;
    if (p.etat !== 'hors-de-combat' && p.etat !== 'agonise') continue;
    const valeur = d6(des, { id: p.id, nom: p.nom, etape: 'jet-de-destinee', round: 1 });
    s = appliquerJetDestinee(s, p, valeur, 1);
  }
  const actionsEpiques = {};
  for (const p of s.participants) {
    if (p.adversaireEpique !== true || p.etat === 'mort') continue; // un Adversaire épique mort ne tire plus ses actions (p. 247)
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
 * 'adversaire-epique', 'pas-sa-phase', 'deja-joue', 'surpris', 'contraint', 'incapable', 'ralenti',
 * ou 'mort' pour un participant d’état 'mort', qui ne joue plus (p. 40).
 */
export function choisirTour(state, { id, type } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  if (!state.round) return { ok: false, raison: 'pas-de-round', etat: state };
  if (p.etat === 'mort') return { ok: false, raison: 'mort', etat: state }; // un mort ne joue plus (p. 40)
  const r = choisirTourDeRound(state.round, p, type);
  if (!r.ok) return { ok: false, raison: r.raison, etat: state };
  return { ok: true, etat: { ...state, round: r.etat, actif: id } };
}

/**
 * Ids des participants dont on attend un tour dans la phase courante (p. 46) : comme
 * `tour.participantsAttendus`, mais sans les morts — un participant d'état 'mort' ne joue
 * plus (p. 40).
 */
export function participantsAttendus(state, participants = state.participants) {
  if (!state || !state.round) return [];
  return participantsAttendusDeTour(state.round, (participants ?? []).filter(p => p && p.etat !== 'mort'));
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
// Actions déclenchées et actions épiques (p. 49, p. 247)
// ---------------------------------------------------------------------------

/**
 * Utilise une action déclenchée (p. 49) : enveloppe `tour.utiliserDeclenchee` avec le
 * participant. Retourne `{ ok: true, etat }` (le nouveau round est dans `etat.round`) ou
 * `{ ok: false, raison, etat }` — 'mort' pour un participant d'état 'mort' (p. 40), sinon
 * la raison de `tour.js` ('surpris', 'incapable', 'deja-utilisee'). Journal dans les deux cas.
 */
export function utiliserActionDeclenchee(state, { id } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  if (!state.round) return { ok: false, raison: 'pas-de-round', etat: state };
  if (p.etat === 'mort') {
    return { ok: false, raison: 'mort', etat: noter(state, `${p.nom} ne peut pas utiliser d’action déclenchée : il est mort (p. 40).`, 'erreur') };
  }
  const r = utiliserDeclencheeDeTour(state.round, p); // p. 49
  if (!r.ok) {
    return { ok: false, raison: r.raison, etat: noter(state, `${p.nom} ne peut pas utiliser d’action déclenchée : ${r.raison} (p. 49).`, 'erreur') };
  }
  return { ok: true, etat: noter({ ...state, round: r.etat }, `${p.nom} utilise une action déclenchée (p. 49).`, 'action') };
}

/**
 * Dépense une action épique (p. 247) : enveloppe `tour.utiliserActionEpique` avec le
 * participant. Retourne `{ ok: true, etat }` (actions restantes dans `etat.round.actionsEpiques`)
 * ou `{ ok: false, raison, etat }` — 'mort' pour un participant d'état 'mort' (p. 40), sinon
 * la raison de `tour.js` ('surpris', 'pas-sa-phase', 'incapable', 'plus-d-action'). Journal
 * dans les deux cas.
 */
export function utiliserActionEpique(state, { id } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  if (!state.round) return { ok: false, raison: 'pas-de-round', etat: state };
  if (p.etat === 'mort') {
    return { ok: false, raison: 'mort', etat: noter(state, `${p.nom} ne peut pas dépenser d’action épique : il est mort (p. 40, p. 247).`, 'erreur') };
  }
  const r = utiliserActionEpiqueDeTour(state.round, p); // p. 247
  if (!r.ok) {
    return { ok: false, raison: r.raison, etat: noter(state, `${p.nom} ne peut pas dépenser d’action épique : ${r.raison} (p. 247).`, 'erreur') };
  }
  return { ok: true, etat: noter(noterFait({ ...state, round: r.etat }, 'utiliserActionEpique', id), `${p.nom} dépense une action épique (p. 247) : il lui en reste ${r.restantes}.`, 'action') };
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
 * attribut de la cible. `reductionDesavantages` (talents, p. 55+) retire jusqu'à ce nombre de
 * désavantages AVANT l'annulation un pour un — jamais de création d'avantage.
 */
export function desavantagesAttaque(state, { attaquantId, cibleId, attaque, contre = 'defense', aPortee = true, abri = 'aucun', obscurcissement = 'aucun', avantages = 0, desavantages = 0, sourceEffroiEnVue = false, reductionDesavantages = 0 } = {}) {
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
  // réduction de désavantages (talents) avant l'annulation : jamais de création d'avantage
  return netAvantages(av, Math.max(0, des - (Number(reductionDesavantages) || 0))); // annulation un pour un (p. 32)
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
 * - un attaquant d'état 'mort', 'inconscient', 'agonise' ou 'hors-de-combat' ne peut pas
 *   attaquer : journal 'erreur', aucun dé lancé, `derniereAttaque: null` (p. 40) ;
 * - abri total : aucune attaque, aucun dé lancé, journal 'erreur' et `derniereAttaque: null` (p. 51) ;
 * - sinon, un d20 puis un d6 par avantage/désavantage net (`desavantagesAttaque`), résolu par
 *   `resoudreJet` avec `modificateur` = le `bonus` de la ligne d'attaque (la ligne de créature
 *   inclut déjà le modificateur d'attribut, p. 217) et `seuil` = la Défense effective de la
 *   cible (p. 41-42) ou l'attribut visé (`contre`) ;
 * - en cas de succès, les dégâts sont lancés (`lancer`) puis appliqués (`appliquerDegats`,
 *   `pj` = kind 'PJ') : dégâts cumulés, état et afflictions mis à jour (p. 39-40, 217). Seule
 *   l'expression de dés de tête de la ligne est lancée (`expressionDeDegats`) ; le reste de la
 *   ligne (« ou 2d6 contre une cible surprise », « et Préjudice durable »…) est un effet spécial
 *   noté au journal, non simulé (p. 217). Une cible au descripteur « (nuée) » subit la moitié
 *   des dégâts (p. 217) ;
 * - `derniereAttaque` = `{ attaquantId, cibleId, issue, degats }` avec issue 'hit', 'miss' ou
 *   'critical' (« jet d'attaque 20+ », total ≥ 20 et ≥ seuil + 5, p. 114, p. 217) ;
 * - `talents` (effets cochés par le MJ, `[{ cle, index, rangSort?, puissance? }]`) : sans le
 *   paramètre, les effets SANS condition des talents de l'attaquant s'appliquent seuls (voies,
 *   p. 55+). 'avantage' → bonus au jet (n × `par` + `plus`, négatif = désavantage) ;
 *   'reduction-desavantages' → retire des désavantages avant l'annulation, jamais d'avantage ;
 *   'degats' → lancés à part après un succès et ajoutés aux dégâts ; 'degats-20' → idem, seulement
 *   sur un jet d'attaque 20+ (p. 114). Le journal nomme chaque talent appliqué.
 * - arme à recharger (`rechargement.js`, p. 94, p. 102) : non chargée ou en panne, refus sans dé ; sinon le coup part, et une
 *   arme « Enrayé » dont le total du jet est de 0 ou moins demande 1d6 (`etape: 'enrayement'`), puis 2d6 au tireur sur un impair.
 * Le journal nomme toujours les deux participants.
 */
export function attaquer(state, params = {}, des) {
  const {
    attaquantId, cibleId, attaque, contre = 'defense', aPortee = true,
    abri = 'aucun', obscurcissement = 'aucun', avantages = 0, desavantages = 0, pnjSurvit = false, sourceEffroiEnVue = false, talents
  } = params;
  const a = participant(state, attaquantId);
  const c = participant(state, cibleId);
  if (!a) throw new RangeError(`Attaquant introuvable : ${attaquantId}.`);
  if (!c) throw new RangeError(`Cible introuvable : ${cibleId}.`);
  const ligne = (a.attaques ?? [])[attaque];
  if (!ligne) throw new RangeError(`Attaque inconnue : ${attaque} pour ${a.nom}.`);
  if (ETATS_HORS_JEU.includes(a.etat)) {
    // mort, inconscient, agonise ou hors de combat : aucune attaque, aucun dé lancé (p. 40)
    const s = noter(state, `${a.nom} ne peut pas attaquer ${c.nom} : état « ${a.etat} » (p. 40).`, 'erreur');
    return { ...s, derniereAttaque: null };
  }
  if (abri === 'total') {
    // abri total : l'attaque est impossible, aucun dé lancé (p. 51)
    const s = noter(state, `${a.nom} ne peut pas attaquer ${c.nom} : abri total, aucune attaque possible (p. 51).`, 'erreur');
    return { ...s, derniereAttaque: null };
  }
  const arme = armesARecharger(a).find(x => x.attaque === attaque) ?? null;
  if (arme && (arme.panne || !arme.coups)) {
    // arme en panne ou non chargée : aucune attaque, aucun dé lancé (p. 102)
    const s = noter(state, `${a.nom} ne peut pas attaquer avec « ${ligne.nom} » : ${arme.panne ? PANNES[arme.panne] : 'arme non chargée'} (p. 102).`, 'erreur');
    return { ...s, derniereAttaque: null };
  }
  // talents de l'attaquant (voies, p. 55+) : cochés par le MJ, ou sans condition appliqués seuls
  const effets = effetsTalentsActifs(state, attaquantId, { action: 'attaque', attaque }, talents);
  const repart = repartirEffetsTalents(a, effets, { action: 'attaque', attaque });
  // avantages et désavantages des talents comptés séparément, jamais nets avant la réduction (p. 32)
  const avParam = (Number(avantages) || 0) + repart.av;
  const desParam = (Number(desavantages) || 0) + repart.des;
  const net = desavantagesAttaque(state, { attaquantId, cibleId, attaque, contre, aPortee, abri, obscurcissement, avantages: avParam, desavantages: desParam, sourceEffroiEnVue, reductionDesavantages: repart.reduction });
  const nbDes = Math.max(net.avantages, net.desavantages); // un d6 par dé net (p. 32)
  const jet20 = d20(des, { attaquantId, cibleId, attaque, contre, abri, obscurcissement });
  const d6s = [];
  const signe = net.avantages > 0 ? 'avantage' : 'désavantage'; // lu par la sonde pour libeller chaque d6
  for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { attaquantId, cibleId, attaque, contre, numero: i + 1, signe }));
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
  for (const ligneTalent of repart.lignes) s = noter(s, ligneTalent, 'info'); // chaque talent appliqué au jet est nommé
  let degats = 0;
  if (jet.reussi) {
    const texte = String(ligne.degats ?? '');
    const { expression, reste } = expressionDeDegats(texte); // p. 217 : seule l’expression de tête est lancée
    if (reste) {
      s = noter(s, `Dégâts de « ${ligne.nom} » : « ${expression} » est lancé ; « ${reste} » est un effet spécial noté au journal, non simulé (p. 217).`, 'info');
    }
    degats = expression ? lancer(des, expression, { attaquantId, cibleId, attaque, expression: texte }) : 0;
    // dégâts supplémentaires des talents (p. 55+) : chaque expression est lancée à part, puis ajoutée
    const metaDegats = { attaquantId, cibleId, attaque };
    for (const e of repart.degats) {
      const r = lancerDegatsTalent(s, des, a, e, metaDegats);
      degats += r.total;
      s = r.etat;
    }
    if (jet.jet20Plus) {
      for (const e of repart.degats20) { // 'degats-20' : seulement sur un jet d’attaque 20+ (p. 114, p. 217)
        const r = lancerDegatsTalent(s, des, a, e, metaDegats);
        degats += r.total;
        s = r.etat;
      }
    }
    if (/\(nuée\)/i.test(String(c.descripteur ?? ''))) {
      // une nuée subit la moitié des dégâts d’une attaque (p. 217)
      degats = demiDegats(degats);
      s = noter(s, `${c.nom} est une nuée : dégâts divisés par deux (p. 217).`, 'info');
    }
    // demi-dégâts « armes » de la cible (sans condition ou activés par le MJ, p. 55+, 83) : attaque d’arme seulement
    if (ligne.arme !== false) {
      for (const e of demiDegatsCible(state, c, 'armes', undefined)) {
        degats = demiDegats(degats);
        s = noter(s, `${c.nom} — ${e.nom} (p. ${e.page}) : moitié des dégâts des armes${e.condition ? ` (${e.condition})` : ''}.`, 'info');
      }
    }
    degats = Math.max(0, degats); // les dégâts subis ne sont jamais négatifs (p. 39)
    const res = appliquerDegats({ sante: c.sante, degats: c.degats, montant: degats, pj: c.kind === 'PJ', pnjSurvit, corruption: c.corruption ?? 0 }); // p. 39-40, 217
    s = appliquerConsequences(s, c.id, res);
    s = noter(s, `${c.nom} subit ${degats} dégât(s) : ${c.degats} → ${res.degats}/${c.sante}${res.mort ? ' — mort' : res.neutralise ? ' — neutralisé' : ''}.`, 'degats');
    if (degats > 0) s = menacerConcentration(s, c.id); // p. 49 : dégâts subis pendant une Concentration
  }
  let panne = null;
  if (arme) {
    s = majArme(s, attaquantId, attaque, { tirs: arme.capacite - arme.coups + 1 }); // le coup est parti (p. 102)
    if (arme.enraye && jet.total <= 0) {
      // Enrayé (p. 102) : total de 0 ou moins, puis 1d6, pair enrayée, impair elle explose
      const de = d6(des, { attaquantId, attaque, etape: 'enrayement' });
      panne = de % 2 === 0 ? 'enrayee' : 'explosee';
      s = noter(majArme(s, attaquantId, attaque, { panne }), panne === 'enrayee'
        ? `« ${ligne.nom} » de ${a.nom} s’enraye (1d6 : ${de}) : inutilisable tant que l’arme n’est pas réparée avec des outils (p. 102), 1 min de travail (Écran du MJ).`
        : `« ${ligne.nom} » de ${a.nom} explose (1d6 : ${de}) : 2d6 dégâts au tireur (p. 102).`, 'critique');
      if (panne === 'explosee') s = appliquerDegatsDirects(s, { id: attaquantId, montant: lancer(des, '2d6', { attaquantId, attaque, etape: 'explosion-arme' }) });
    }
  }
  const issue = !jet.reussi ? 'miss' : (jet.jet20Plus ? 'critical' : 'hit');
  s = noterFait(s, 'attaquer', attaquantId, { cibles: [cibleId], nom: ligne.nom, type: ligne.type, ...(abri !== 'aucun' ? { abri } : {}), ...(panne ? { panne } : {}) });
  // `nbAttaques` est incrémenté à chaque attaque finalisée : la liaison carte détecte une attaque
  // nouvelle à ce compteur (et non à l'identité de l'objet), pour ne pas la rejouer sur une copie (contrat §9.3)
  return { ...s, derniereAttaque: { attaquantId, cibleId, issue, degats }, nbAttaques: (Number(state.nbAttaques) || 0) + 1 };
}

/** Clés des deux talents qui changent le coût d'un rechargement (p. 63, p. 94). */
export const RECHARGEMENT_RAPIDE = 'combattant/liste/Rechargement rapide';
const CHARGEMENT_RAPIDE = 'pistolero/10/Chargement rapide';

/** Pannes d'une arme « Enrayé » (p. 102), telles que le MJ les lit. */
const PANNES = Object.freeze({ enrayee: 'arme enrayée, à réparer', explosee: 'l’arme a explosé' });

/** Copie de l'état avec un changement sur l'arme `attaque` du participant (`rechargement.js`). */
const majArme = (state, id, attaque, changement) => {
  const armes = participant(state, id).armes ?? {};
  return maj(state, id, { armes: { ...armes, [attaque]: { ...armes[attaque], ...changement } } });
};

/** Participant et arme à recharger d'une action du MJ ; RangeError quand l'un des deux n'existe pas. */
function tireurEtArme(state, id, attaque) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const arme = armesARecharger(p).find(x => x.attaque === attaque);
  if (!arme) throw new RangeError(`${p.nom} n’a pas d’arme à recharger à la ligne d’attaque ${attaque}.`);
  return { p, arme };
}

/**
 * Recharge une arme (p. 49) : une action et une munition, que l'outil ne compte pas ; un six-coups reprend ses six balles (p. 94).
 * `declenchee` : « Rechargement rapide » (p. 63), l'action déclenchée du round, pendant son propre tour. « Chargement rapide » (p. 94)
 * en fait une activité mineure, dite au journal. Refus (journal 'erreur') : tireur hors d'état d'agir, arme en panne ou déjà pleine.
 */
export function rechargerArme(state, { id, attaque, declenchee = false } = {}) {
  const { p, arme } = tireurEtArme(state, id, attaque);
  const refus = raison => noter(state, `${p.nom} ne peut pas recharger « ${arme.nom} » : ${raison}.`, 'erreur');
  if (ETATS_HORS_JEU.includes(p.etat) || !peutAgir(p.afflictions ?? [])) return refus('il ne peut pas agir (p. 40-42)');
  if (arme.panne) return refus(`${PANNES[arme.panne]} (p. 102)`);
  if (arme.coups === arme.capacite) return refus('l’arme est déjà chargée');
  let s = state;
  let cout = (p.talents ?? []).includes(CHARGEMENT_RAPIDE) ? 'activité mineure, Chargement rapide, p. 94' : 'une action, p. 49';
  if (declenchee) {
    if (!(p.talents ?? []).includes(RECHARGEMENT_RAPIDE)) return refus('il n’a pas le talent Rechargement rapide (p. 63)');
    if (state.actif !== id) return refus('Rechargement rapide ne sert que pendant son propre tour (p. 63)');
    const r = utiliserActionDeclenchee(state, { id });
    if (!r.ok) return r.etat;
    s = r.etat;
    cout = 'action déclenchée, Rechargement rapide, p. 63';
  }
  s = noterFait(majArme(s, id, attaque, { tirs: 0 }), 'rechargerArme', id, { nom: arme.nom });
  return noter(s, `${p.nom} recharge « ${arme.nom} » (${cout}).`, 'action');
}

/** Correction du MJ : l'arme n'est pas chargée (le livre ne dit pas si elle l'est au début du combat). */
export function viderArme(state, { id, attaque } = {}) {
  const { p, arme } = tireurEtArme(state, id, attaque);
  return noter(majArme(state, id, attaque, { tirs: arme.capacite }), `« ${arme.nom} » de ${p.nom} n’est pas chargée.`, 'info');
}

/**
 * Arme enrayée réparée avec des outils (p. 102), 1 min de travail (Écran du MJ) : le MJ décide que ce temps est passé. Le livre ne dit pas ce
 * que devient une arme qui a explosé : l'outil la tient pour perdue jusqu'à ce que le MJ la dise remplacée. Dans les deux cas, elle reste à recharger.
 */
export function reparerArme(state, { id, attaque } = {}) {
  const { p, arme } = tireurEtArme(state, id, attaque);
  if (!arme.panne) return noter(state, `« ${arme.nom} » de ${p.nom} n’est pas enrayée : rien à réparer (p. 102).`, 'erreur');
  if (arme.panne === 'explosee') return noter(majArme(state, id, attaque, { panne: null }), `« ${arme.nom} » de ${p.nom} est remplacée par décision du MJ ; elle reste à recharger.`, 'info');
  return noter(majArme(state, id, attaque, { panne: null }), `« ${arme.nom} » de ${p.nom} est réparée (outils, p. 102 ; 1 min, Écran du MJ) ; elle reste à recharger.`, 'action');
}

/**
 * Normalise un type de dégâts pour la comparaison d'immunité (p. 217) : minuscules, espaces
 * retirés, « -s »/« -x » final retiré — « Poisons » → « poison », « Maladies » → « maladie »,
 * « Froid » → « froid » (singulier/pluriel tolérants, insensible à la casse).
 */
const normaliserTypeDegats = (v) => String(v ?? '').trim().toLowerCase().replace(/[sx]$/, '');

/** Vrai si `immunites.degats` du participant contient la `source` (p. 217). */
const estImmuniseContreDegats = (p, source) =>
  (p.immunites?.degats ?? []).some(i => normaliserTypeDegats(i) === normaliserTypeDegats(source));

/**
 * Dégâts directs (hors attaque) : `montant` de dégâts (moitié arrondie à l'inférieure si
 * `demi`, p. 39), appliqués par `appliquerDegats` avec les mêmes conséquences
 * (état, afflictions : p. 39-40, 217). `pnjSurvit` : PNJ neutralisé laissé inconscient
 * au lieu de mort (décision du MJ, p. 40, p. 217).
 * `source` (p. 217) : type des dégâts (« poison », « maladie », « froid »…) ; si la cible y
 * est immunisée (`immunites.degats`, p. 217), aucun dégât n'est appliqué et le journal le
 * signale (« immunisé »).
 */
export function appliquerDegatsDirects(state, { id, montant = 0, demi = false, pnjSurvit = false, source = null } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const m = demi ? demiDegats(montant) : montant; // p. 39
  if (source !== null && source !== undefined && source !== '' && estImmuniseContreDegats(p, source)) {
    // immunité aux dégâts de cette source (p. 217) : aucun dégât, signalé au journal
    return noter(state, `${p.nom} est immunisé contre les dégâts de « ${source} » (p. 217) : aucun dégât.`, 'info');
  }
  const res = appliquerDegats({ sante: p.sante, degats: p.degats, montant: m, pj: p.kind === 'PJ', pnjSurvit, corruption: p.corruption ?? 0 }); // p. 39-40, 217
  let s = appliquerConsequences(source ? noterFait(state, 'degats', id, { source: normaliserTypeDegats(source) }) : state, id, res);
  s = noter(s, `${p.nom} subit ${m} dégât(s) direct(s)${demi ? ' (moitié, p. 39)' : ''} : ${p.degats} → ${res.degats}/${p.sante}${res.mort ? ' — mort' : res.neutralise ? ' — neutralisé' : ''}.`, 'degats');
  if (m > 0) s = menacerConcentration(s, id); // p. 49 : dégâts subis pendant une Concentration
  return s;
}

/**
 * Dégâts d'un sort ou d'un effet (p. 39, 217) : `expression` (« 2d6 + 3 ») est lancée avec
 * `lancer`, réduite de moitié si `demi` (`demiDegats`, p. 39), puis appliquée à la cible par
 * le même chemin que `appliquerDegatsDirects` (`source` = type de dégâts pour l'immunité,
 * p. 217 ; `pnjSurvit` = PNJ épargné par le MJ, p. 40, p. 217).
 * `talents` (effets cochés par le MJ, `[{ cle, index, … }]`) : sans le paramètre, les effets
 * 'demi-degats' SANS condition dont les sources correspondent à `source` s'appliquent seuls,
 * ainsi que ceux ACTIVÉS par le MJ (`basculerTalent`, p. 55+, ex. Résistance aux éléments, p. 64,
 * Bénédiction des flammes, p. 94) : la moitié des dégâts de ces sources est retirée
 * (`demiDegats`). Le journal nomme chaque talent appliqué.
 */
export function lancerDegats(state, { cibleId, expression, demi = false, pnjSurvit = false, source = null, talents } = {}, des) {
  const cible = participant(state, cibleId);
  if (!cible) throw new RangeError(`Participant introuvable : ${cibleId}.`);
  if (typeof expression !== 'string' || !expression.trim()) throw new RangeError(`Expression de dégâts requise : « ${expression} » (p. 217).`);
  // talents de la cible (p. 55+) : 'demi-degats' cochés par le MJ, sans condition, ou activés (talentsActifs)
  const demiTalents = demiDegatsCible(state, cible, source, talents);
  const valeur = lancer(des, expression, { cibleId, expression, source }); // p. 217
  let s = noter(state, `Dégâts lancés « ${expression} » = ${valeur} sur ${cible.nom}${demi ? ' (moitié, p. 39)' : ''}${source ? `, source « ${source} »` : ''}.`, 'degats');
  let demiFinal = demi === true;
  for (const e of demiTalents) {
    demiFinal = true; // moitié des dégâts de cette source (p. 39)
    s = noter(s, `${cible.nom} — ${e.nom} (p. ${e.page}) : moitié des dégâts de « ${source} »${e.condition ? ` (${e.condition})` : ''}.`, 'info');
  }
  return appliquerDegatsDirects(s, { id: cibleId, montant: valeur, demi: demiFinal, pnjSurvit, source });
}

// ---------------------------------------------------------------------------
// Soins, Stabiliser, révocation d'un effet (p. 40, 49)
// ---------------------------------------------------------------------------

/**
 * Soigne `montant` de dégâts (p. 40) : les dégâts diminuent, sans passer sous 0. Un
 * participant mort n'est pas soigné (journal 'erreur', aucun changement, p. 39-40). Le compteur
 * `roundsHorsDeCombat` repart à zéro (p. 40). Un participant qui n'est plus neutralisé
 * (dégâts < Santé) alors qu'il était 'hors-de-combat' ou 'agonise' redevient 'actif' et perd UNE
 * occurrence de 'vulnerable' (celle du hors de combat) et, seulement s'il agonisait, UNE
 * occurrence d'« inconscient » (celle de l'agonie, la dernière posée) — jamais plus d'une (p. 42) ;
 * « à terre » est conservé (p. 40-41). Un participant 'inconscient' (1d3 h, p. 40) perd lui aussi
 * la 'vulnerable' du hors de combat, mais le soin ne le réveille pas (choix du MJ, 28/12/2026) :
 * seul `reveiller` le fait.
 */
export function soigner(state, { id, montant = 0 } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  if (p.etat === 'mort') {
    // un mort ne se soigne pas (p. 39-40)
    return noter(state, `${p.nom} ne peut pas être soigné : il est mort (p. 39-40).`, 'erreur');
  }
  const m = Math.max(0, Number(montant) || 0);
  const degats = Math.max(0, (p.degats ?? 0) - m);
  let s = maj(state, id, { degats, roundsHorsDeCombat: 0 }); // p. 40 : le compteur hors de combat repart à zéro
  s = noter(s, `${p.nom} soigne ${m} dégât(s) : ${p.degats ?? 0} → ${degats}/${p.sante} (p. 40).`, 'info');
  if (degats < p.sante && (p.etat === 'hors-de-combat' || p.etat === 'agonise')) {
    // plus neutralisé : retour à l'état actif (p. 40) ; une seule occurrence de chaque affliction
    // de la neutralisation est retirée (p. 42) : la dernière 'vulnerable' (hors de combat) et,
    // si elle agonisait, la dernière 'inconscient' (ajoutée par l'agonie)
    const afflictions = [...(participant(s, id).afflictions ?? [])];
    const iv = afflictions.lastIndexOf('vulnerable');
    if (iv !== -1) afflictions.splice(iv, 1);
    if (p.etat === 'agonise') {
      const ii = afflictions.lastIndexOf('inconscient');
      if (ii !== -1) afflictions.splice(ii, 1);
    }
    s = maj(s, id, { etat: 'actif', afflictions });
    s = noter(s, `${p.nom} n’est plus neutralisé : il redevient « actif » (p. 40).`, 'info');
  } else if (p.etat === 'inconscient') {
    if (degats < p.sante) s = maj(s, id, { afflictions: sansVulnerableDuHorsDeCombat(p) });
    s = noter(s, `${p.nom} reste inconscient jusqu’à la fin des 1d3 h : utilisez « Réveiller » quand elles sont écoulées (p. 40).`, 'info');
  }
  return s;
}

/** Afflictions d'un inconscient sans la 'vulnerable' du hors de combat (PJ encore neutralisé seulement, p. 40). */
function sansVulnerableDuHorsDeCombat({ kind, sante, degats, afflictions }) {
  const restantes = [...(afflictions ?? [])];
  const i = restantes.lastIndexOf('vulnerable');
  if (kind === 'PJ' && (Number(degats) || 0) >= sante && i !== -1) restantes.splice(i, 1);
  return restantes;
}

/**
 * Ce que change la fin des 1d3 h d'inconscience (p. 40) : 'actif', UNE occurrence d'« inconscient »
 * retirée (p. 42), 1 dégât soigné. « À terre » est conservé. L'affaibli d'1 min est posé par `reveiller`.
 */
function finInconscience(p) {
  const afflictions = sansVulnerableDuHorsDeCombat(p);
  const i = afflictions.lastIndexOf('inconscient');
  if (i !== -1) afflictions.splice(i, 1);
  return { etat: 'actif', afflictions, degats: Math.max(0, (Number(p.degats) || 0) - 1) };
}

/**
 * Réveille un participant d'état 'inconscient', une fois ses 1d3 h écoulées (décision du MJ : la
 * rencontre ne compte pas les heures) : il « soigne 1 dégât » et est « affaibli pendant 1 min » (p. 40).
 * Un PNJ épargné suit la même règle. Tout autre état : journal 'erreur', aucun changement.
 */
export function reveiller(state, { id } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  if (p.etat !== 'inconscient') {
    return noter(state, `${p.nom} n’est pas inconscient depuis sa neutralisation : aucun réveil à jouer (p. 40).`, 'erreur');
  }
  let s = maj(state, id, { ...finInconscience(p), roundsHorsDeCombat: 0 });
  s = noter(s, `${p.nom} se réveille après 1d3 h : il soigne 1 dégât et est affaibli 1 min (p. 40).`, 'info');
  return poserAffliction(s, { id, affliction: 'affaibli', duree: { type: 'minutes', n: 1 } });
}

/**
 * Même réveil pour un PJ de la réserve, entre deux rencontres (p. 40). L'affaibli d'1 min n'est pas
 * gardé : une affliction à durée ne passe pas d'une rencontre à l'autre (`reporterSurReserve`).
 */
export function reveillerProfil(reserve, profilId) {
  const profil = reserve.profils.find(p => p.id === profilId);
  if (profil?.suivi?.etat !== 'inconscient') throw new RangeError('Ce personnage n’est pas inconscient : aucun réveil à jouer (p. 40).');
  const suivi = { ...profil.suivi, ...finInconscience({ ...profil.suivi, kind: profil.kind, sante: profil.sante }) };
  return { ...reserve, profils: reserve.profils.map(p => (p === profil ? { ...p, suivi } : p)) };
}

/**
 * Action « Stabiliser » (p. 49) : la cible doit être neutralisée (dégâts ≥ Santé, p. 40) et
 * vivante ; le soigneur fait un test d'Intellect (d20 + modificateur, seuil 10, comme
 * `testAttribut`) avec 1 désavantage si la cible 'agonise' (p. 49). Succès : la cible
 * soigne 1 dégât (`soigner`). Échec : rien. Refus (journal 'erreur', aucun dé) quand le
 * soigneur est mort ou ne peut pas agir (`peutAgir`, p. 40-42), ou quand la cible n'est pas
 * neutralisée. Le résultat du test est dans `dernierTest`.
 */
export function stabiliser(state, { id, cibleId } = {}, des) {
  const soigneur = participant(state, id);
  if (!soigneur) throw new RangeError(`Participant introuvable : ${id}.`);
  const cible = participant(state, cibleId);
  if (!cible) throw new RangeError(`Participant introuvable : ${cibleId}.`);
  if (soigneur.etat === 'mort' || !peutAgir(soigneur.afflictions ?? [])) {
    // un soigneur mort ou incapable d'agir ne stabilise pas : refus, aucun dé (p. 40, p. 49)
    return noter(state, `${soigneur.nom} ne peut pas stabiliser ${cible.nom} : il ne peut pas agir (état « ${soigneur.etat} », p. 40, p. 49).`, 'erreur');
  }
  const neutralisee = (Number(cible.sante) || 0) > 0 && (cible.degats ?? 0) >= cible.sante; // p. 40
  if (cible.etat === 'mort' || !neutralisee) {
    return noter(state, `${soigneur.nom} ne peut pas stabiliser ${cible.nom} : elle n’est pas neutralisée (p. 49).`, 'erreur');
  }
  let s = testAttribut(state, { id, attribut: 'intellect', desavantages: cible.etat === 'agonise' ? 1 : 0 }, des); // p. 49 : 1 désavantage si elle agonise
  if (s.dernierTest.reussi === true) {
    s = noterFait(soigner(s, { id: cibleId, montant: 1 }), 'stabiliser', id, { cibles: [cibleId] }); // p. 49 : succès → soigne 1 dégât
    s = noter(s, `${soigneur.nom} stabilise ${cible.nom} : 1 dégât soigné (p. 49).`, 'action');
  } else {
    s = noter(s, `${soigneur.nom} échoue à stabiliser ${cible.nom} (p. 49).`, 'test');
  }
  return s;
}

/**
 * Révoque un effet (p. 49) : retire les effets du sort `sortId` lancés par `lanceurId`. `sortId`
 * est requis (« choisissez un effet », p. 49) : sans lui, refus (journal 'erreur', rien n'est
 * retiré). Avec `cibleId`, seul l'effet posé sur ce participant est retiré ; sans `cibleId`,
 * l'effet est retiré partout (tous les participants). Les effets des autres lanceurs et des
 * autres sorts restent.
 */
export function revoquerEffet(state, { lanceurId, sortId, cibleId = null } = {}) {
  const lanceur = participant(state, lanceurId);
  if (!lanceur) throw new RangeError(`Lanceur introuvable : ${lanceurId}.`);
  if (sortId === null || sortId === undefined || sortId === '') {
    // p. 49 : on révoque UN effet choisi — le sort à révoquer doit être précisé
    return noter(state, `${lanceur.nom} ne peut révoquer aucun effet : le sort à révoquer n’est pas précisé (p. 49).`, 'erreur');
  }
  if (cibleId !== null && cibleId !== undefined && !participant(state, cibleId)) {
    throw new RangeError(`Cible introuvable : ${cibleId}.`);
  }
  const cibles = cibleId !== null && cibleId !== undefined
    ? state.participants.filter(p => p.id === cibleId)
    : state.participants;
  let s = state;
  let retires = 0;
  for (const p of cibles) {
    const effets = p.effets ?? [];
    const gardes = effets.filter(e => !(e?.lanceurId === lanceurId && e.sortId &&
      identiteSort(lanceur, e.sortId) === identiteSort(lanceur, sortId)));
    if (gardes.length !== effets.length) {
      retires += effets.length - gardes.length;
      s = maj(s, p.id, { effets: gardes });
    }
  }
  const ou = cibleId !== null && cibleId !== undefined ? ` sur ${participant(state, cibleId).nom}` : ' partout';
  if (retires > 0) {
    return noter(s, `L’effet du sort « ${nomSort(lanceur, sortId)} » lancé par ${lanceur.nom}${ou} est révoqué (${retires} effet(s) retiré(s), p. 49).`, 'action');
  }
  return noter(s, `${lanceur.nom} n’a aucun effet du sort « ${nomSort(lanceur, sortId)} » à révoquer${ou} (p. 49).`, 'info');
}

// ---------------------------------------------------------------------------
// Afflictions (p. 41-42)
// ---------------------------------------------------------------------------

/**
 * Pose une affliction (p. 41-42). Les doublons sont conservés : chaque occurrence devra être
 * retirée séparément (p. 42), l'effet ne se cumule pas. Une affliction inconnue lève un
 * RangeError ; une affliction dont le participant est immunisé (`immunites.afflictions`, p. 217)
 * n'est pas posée et le journal le signale (« immunisé »).
 * `duree` optionnelle (`{ type: 'rounds'|'minutes', n }`, p. 41, p. 113) : l'affliction est alors
 * aussi posée comme effet à durée `{ affliction, source: 'duree', debutRound, finRound }`
 * (`finEffet`, p. 113), retiré à la fin de sa durée par `finirRound` — une seule occurrence de
 * l'affliction est retirée avec lui (p. 42).
 */
export function poserAffliction(state, { id, affliction, duree = null } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const ref = AFFLICTIONS[affliction];
  if (!ref) throw new RangeError(`Affliction inconnue : ${affliction} (p. 41-42).`);
  if ((p.immunites?.afflictions ?? []).includes(affliction)) {
    return noter(state, `${p.nom} est immunisé contre « ${ref.libelle} » (p. 217) : l’affliction n’est pas posée.`, 'info');
  }
  let s = maj(state, id, { afflictions: [...(p.afflictions ?? []), affliction] });
  s = noter(s, `${p.nom} subit l’affliction « ${ref.libelle} » (p. ${ref.page}).`, 'affliction');
  if (duree !== null && duree !== undefined && typeof duree === 'object') {
    // affliction à durée (p. 41, p. 113) : effet à durée, retiré par `finirRound` à sa fin (p. 42, p. 46)
    const debutRound = state.round ? state.round.numero : 0;
    const finRound = finEffet({ debutRound, duree }); // p. 113
    const effet = { affliction, source: 'duree', nom: ref.libelle, debutRound, finRound, duree };
    s = maj(s, id, { effets: [...(participant(s, id).effets ?? []), effet] });
    s = noter(s, `« ${ref.libelle} » dure jusqu’à la fin du round ${finRound} (p. 41, p. 113).`, 'info');
  }
  return s;
}

/**
 * Retire UNE occurrence de l'affliction (p. 42) ; sans occurrence, rien ne change. Retirer le dernier
 * « inconscient » d'un participant d'état 'inconscient' le réveille (`reveiller`, p. 40).
 */
export function retirerAffliction(state, { id, affliction } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const ref = AFFLICTIONS[affliction];
  if (!ref) throw new RangeError(`Affliction inconnue : ${affliction} (p. 41-42).`);
  const i = (p.afflictions ?? []).indexOf(affliction);
  if (i === -1) return noter(state, `${p.nom} n’a pas l’affliction « ${ref.libelle} » : rien à retirer.`, 'info');
  const afflictions = [...(p.afflictions ?? [])];
  afflictions.splice(i, 1);
  if (affliction === 'inconscient' && p.etat === 'inconscient' && !afflictions.includes('inconscient')) return reveiller(state, { id });
  return noter(maj(state, id, { afflictions }), `${p.nom} perd l’affliction « ${ref.libelle} » (p. ${ref.page}).`, 'info');
}

// ---------------------------------------------------------------------------
// Test d'attribut (p. 31-33, 41-42)
// ---------------------------------------------------------------------------

/**
 * Test d'attribut (p. 31) : d20 + modificateur d'attribut (valeur − 10, p. 33) + `bonus`,
 * seuil 10, un d6 par avantage/désavantage net. Les afflictions ajoutent des désavantages
 * (type 'test' avec l'attribut, p. 41-42) et peuvent causer un échec automatique (p. 41-42).
 * `talents` (effets cochés par le MJ, `[{ cle, index, rangSort?, puissance? }]`) : sans le
 * paramètre, les effets 'avantage'/'reduction-desavantages' SANS condition des talents du PJ
 * s'appliquent seuls (voies, p. 55+) ; le journal nomme chaque talent appliqué.
 * Le résultat est noté dans `dernierTest` (`{ id, attribut, total, reussi, … }`) et au journal.
 */
export function testAttribut(state, { id, attribut, avantages = 0, desavantages = 0, bonus = 0, sens = null, sourceEffroiEnVue = false, talents } = {}, des) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const valeur = attribut === 'perception' ? (p.perception ?? p.attributs?.intellect) : p.attributs?.[attribut];
  if (valeur === null || valeur === undefined) throw new RangeError(`${p.nom} n’a pas d’attribut « ${attribut} » (p. 217).`);
  const mod = modificateur(valeur); // p. 33
  const desAff = desavantagesDesAfflictions(p.afflictions ?? [], { type: 'test', attribut, sourceEnVue: sourceEffroiEnVue === true }); // p. 41-42
  // p. 46 : une créature surprise échoue automatiquement ses tests au round 1 (p. 42)
  const surprisAuRound1 = !!(state.round && Number(state.round.numero) <= 1 && (state.round.surpris ?? []).includes(id));
  const auto = echecAutomatique(p.afflictions ?? [], { attribut, sens }) || surprisAuRound1; // p. 41-42
  // talents du PJ (voies, p. 55+) : cochés par le MJ, ou sans condition appliqués seuls
  const effets = effetsTalentsActifs(state, id, { action: 'test', attribut }, talents);
  const repart = repartirEffetsTalents(p, effets, { action: 'test', attribut });
  // avantages et désavantages comptés séparément ; réduction de désavantages avant l'annulation un pour un (p. 32), jamais de création d'avantage
  const net = netAvantages((Number(avantages) || 0) + repart.av, Math.max(0, (Number(desavantages) || 0) + desAff + repart.des - repart.reduction)); // p. 32
  const nbDes = Math.max(net.avantages, net.desavantages);
  const jet20 = d20(des, { id, attribut });
  const d6s = [];
  const signe = net.avantages > 0 ? 'avantage' : 'désavantage'; // lu par la sonde pour libeller chaque d6
  for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { id, attribut, numero: i + 1, signe }));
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
  let s = noter(state, `${p.nom} — test de ${attribut} (${valeur}) : ${jet.total ?? '—'} contre seuil 10 → ${jet.reussi ? 'réussi' : 'échoué'}${auto ? ` (échec automatique${surprisAuRound1 ? ', surpris au round 1 (p. 42, p. 46)' : ', p. 41-42'})` : ''}.`, 'test');
  for (const ligneTalent of repart.lignes) s = noter(s, ligneTalent, 'info'); // chaque talent appliqué au jet est nommé
  return {
    ...s,
    dernierTest: {
      id, attribut, valeur, modificateur: mod, bonus: Number(bonus) || 0,
      d20: jet.d20, d6: d6s, seuil: 10, net, total: jet.total, reussi: jet.reussi, echecAutomatique: auto
    }
  };
}

// ---------------------------------------------------------------------------
// Première vue d'une créature effrayante ou terrifiante (p. 216)
// ---------------------------------------------------------------------------

/**
 * Première vue (p. 216) : `sourceIds` sont des participants (les créatures vues) ; si l'une
 * d'elles est 'terrifiant', le groupe compte comme terrifiant (groupe mixte, p. 216), sinon
 * 'effrayant' si l'une d'elles est 'effrayant'.
 * - le témoin (`id`) teste une fois par source jusqu'à un repos : `vusPremiereVue: [sourceId…]`
 *   est gardé sur le participant et, quand toutes les sources ont déjà été vues, l'état est
 *   renvoyé inchangé (aucun dé, `dernierTest` inchangé) ; une source déjà vue ne compte plus,
 *   ni pour le test ni pour le niveau d'effroi du groupe (p. 216) ;
 * - un témoin hors de combat (mort, inconscient, agonise, hors de combat) ne teste pas :
 *   aucun dé, `dernierTest` inchangé (p. 40) ;
 * - un témoin qui a le trait lui-même ne teste pas (pour 'effrayant' : effrayant ou terrifiant ;
 *   pour 'terrifiant' : terrifiant, p. 216) — avant tout dé, `dernierTest` inchangé ;
 * - sinon test de Volonté (d20 + modificateur de Volonté, seuil 10) avec 1 désavantage quand
 *   `nombreVu` ≥ 4 (p. 216 ; par défaut `nombreVu` = nombre de sources vues à l'instant) et les
 *   désavantages des afflictions comme dans `testAttribut` (l'affliction 'effraye' elle-même ne
 *   compte pas : la source de l'effroi est l'objet du test), avec l'échec automatique de
 *   `testAttribut` (afflictions p. 41-42, surpris au round 1 p. 42, p. 46) ; le résultat est dans
 *   `dernierTest` ;
 * - échec : 'effrayant' → si le témoin est déjà effrayé, 1 point de Folie
 *   (`gagnerFolieEnCombat`), sinon affliction 'effraye' pour 1d3 + sa Folie totale actuelle
 *   en rounds (effet à durée `source: 'duree'`) ; 'terrifiant' → 1 point de Folie, ou 1d3
 *   points de Folie s'il est déjà effrayé (via `gagnerFolieEnCombat`, p. 216).
 */
export function premiereVue(state, { id, sourceIds = [], nombreVu = null } = {}, des) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const liste = Array.isArray(sourceIds) ? sourceIds : [sourceIds];
  const sources = liste.map(sid => {
    const q = participant(state, sid);
    if (!q) throw new RangeError(`Source introuvable : ${sid}.`);
    return q;
  });
  const vus = [...(p.vusPremiereVue ?? [])];
  // une créature déjà vue ne compte plus, ni pour le test ni pour le groupe (p. 216)
  const nouvelles = sources.filter(q => !vus.includes(q.id));
  if (!nouvelles.length) return state; // déjà vues : pas de second test (une fois par repos, p. 216)
  // un témoin mort, inconscient, agonisant ou hors de combat ne teste pas : aucun dé (p. 40)
  if (ETATS_HORS_JEU.includes(p.etat)) {
    return noter(state, `${p.nom} ne teste pas la première vue de ${nouvelles.map(q => q.nom).join(', ')} : état « ${p.etat} » (p. 40).`, 'info');
  }
  // niveau d'effroi du groupe vu (p. 216) : 'terrifiant' prime sur 'effrayant' (groupe mixte)
  const effroiGroupe = nouvelles.some(q => q.effroi === 'terrifiant') ? 'terrifiant'
    : nouvelles.some(q => q.effroi === 'effrayant') ? 'effrayant' : null;
  const nomsSources = nouvelles.map(q => q.nom).join(', ');
  let s = maj(state, id, { vusPremiereVue: [...vus, ...nouvelles.map(q => q.id)] });
  // la créature ne se dévoile à la table qu'une fois : personne d'autre ne l'avait encore vue
  for (const q of nouvelles) if (q.effroi && !state.participants.some(t => (t.vusPremiereVue ?? []).includes(q.id))) s = noterFait(s, 'premiereVue', q.id);
  if (!effroiGroupe) {
    return noter(s, `${p.nom} voit pour la première fois ${nomsSources} : aucun effroi (p. 216).`, 'info');
  }
  // un témoin qui a le trait lui-même ne teste pas (p. 216)
  const aLeTrait = effroiGroupe === 'terrifiant'
    ? p.effroi === 'terrifiant'
    : (p.effroi === 'effrayant' || p.effroi === 'terrifiant');
  if (aLeTrait) {
    return noter(s, `${p.nom} voit pour la première fois ${nomsSources} (${effroiGroupe}) : il a lui-même ce trait, pas de test (p. 216).`, 'info');
  }
  // test de Volonté (p. 216) : d20 + modificateur de Volonté, seuil 10, 1 désavantage dès 4 créatures vues
  const valeur = p.attributs?.volonte;
  if (valeur === null || valeur === undefined) throw new RangeError(`${p.nom} n’a pas d’attribut « volonte » (p. 217).`);
  const mod = modificateur(valeur); // p. 33
  const desAff = desavantagesDesAfflictions(p.afflictions ?? [], { type: 'test', attribut: 'volonte' }); // p. 41-42
  // p. 216 : 1 désavantage dès quatre créatures vues ; par défaut, les sources vues à l'instant
  const nbVu = (nombreVu === null || nombreVu === undefined) ? nouvelles.length : Number(nombreVu);
  const desTotal = desAff + (nbVu >= 4 ? 1 : 0); // p. 216 : 1 désavantage dès quatre créatures vues
  const net = netAvantages(0, desTotal); // p. 32
  const nbDes = Math.max(net.avantages, net.desavantages);
  // échec automatique comme dans testAttribut : afflictions (p. 41-42) et surpris au round 1 (p. 42, p. 46)
  const surprisAuRound1 = !!(state.round && Number(state.round.numero) <= 1 && (state.round.surpris ?? []).includes(id));
  const auto = echecAutomatique(p.afflictions ?? [], { attribut: 'volonte' }) || surprisAuRound1; // p. 41-42, 46
  const meta = { id, attribut: 'volonte', etape: 'premiere-vue', sourceIds: nouvelles.map(q => q.id), nombreVu: nbVu, effroi: effroiGroupe };
  const jet20 = d20(des, meta);
  const d6s = [];
  const signe = net.avantages > 0 ? 'avantage' : 'désavantage'; // lu par la sonde pour libeller chaque d6
  for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { ...meta, numero: i + 1, signe }));
  const jet = resoudreJet({
    d20: jet20, modificateur: mod, bonus: 0,
    avantages: net.avantages, desavantages: net.desavantages, d6: d6s,
    seuil: 10, // p. 31
    echecAuto: auto
  });
  s = noter(s, `${p.nom} voit pour la première fois ${nomsSources} (${effroiGroupe}, p. 216) — test de Volonté (${valeur}) : ${jet.total} contre seuil 10 → ${jet.reussi ? 'réussi' : 'échoué'}${auto ? ` (échec automatique${surprisAuRound1 ? ', surpris au round 1 (p. 42, p. 46)' : ', p. 41-42'})` : ''}${net.desavantages > 0 ? `, ${net.desavantages} désavantage(s)` : ''}.`, 'test');
  s = {
    ...s,
    dernierTest: {
      id, attribut: 'volonte', valeur, modificateur: mod, bonus: 0,
      d20: jet.d20, d6: d6s, seuil: 10, net, total: jet.total, reussi: jet.reussi, echecAutomatique: auto,
      etape: 'premiere-vue', sourceIds: nouvelles.map(q => q.id), effroi: effroiGroupe
    }
  };
  if (jet.reussi === true) {
    return noter(s, `${p.nom} résiste à l’effroi de ${nomsSources} (p. 216).`, 'info');
  }
  // échec (p. 216)
  const dejaEffraye = (p.afflictions ?? []).includes('effraye');
  if (effroiGroupe === 'terrifiant') {
    // terrifiant : 1 Folie, ou 1d3 Folie si déjà effrayé (p. 216)
    const gain = dejaEffraye ? d3(des, { id, etape: 'effroi-terrifiant' }) : 1;
    return gagnerFolieEnCombat(s, { id, gain }, des); // p. 35, p. 216
  }
  if (dejaEffraye) {
    // effrayant et déjà effrayé : 1 Folie (p. 216)
    return gagnerFolieEnCombat(s, { id, gain: 1 }, des); // p. 35, p. 216
  }
  // effrayant : 'effraye' pour 1d3 + la Folie totale actuelle en rounds (p. 216), effet à durée
  const valeur3 = d3(des, { id, etape: 'duree-effroi' });
  const folieTotale = participant(s, id).folie ?? 0;
  const n = valeur3 + folieTotale;
  const ref = AFFLICTIONS.effraye;
  if ((p.immunites?.afflictions ?? []).includes('effraye')) {
    return noter(s, `${p.nom} est immunisé contre « ${ref.libelle} » (p. 217) : l’effroi n’est pas posée.`, 'info');
  }
  const debutRound = s.round ? s.round.numero : 0;
  const finRound = finEffet({ debutRound, duree: { type: 'rounds', n } }); // p. 113
  const effet = { affliction: 'effraye', source: 'duree', nom: ref.libelle, debutRound, finRound, duree: { type: 'rounds', n } };
  s = maj(s, id, {
    afflictions: [...(participant(s, id).afflictions ?? []), 'effraye'],
    effets: [...(participant(s, id).effets ?? []), effet]
  });
  return noter(s, `${p.nom} est effrayé pendant ${n} round(s) (1d3 + Folie, p. 216).`, 'affliction');
}

// ---------------------------------------------------------------------------
// Fin de round (p. 40, 46, 247)
// ---------------------------------------------------------------------------

/**
 * Fin de round (p. 46), réservée à la phase 'fin-de-round' (sinon l'état est renvoyé tel quel) :
 * - jets de destinée (1d6, p. 40) de chaque PJ 'hors-de-combat' ou 'agonise', avec la Corruption
 *   du participant : état mis à jour (agonise → 'agonise' + 'inconscient' ; retabli → 'actif',
 *   'vulnerable' retiré, 'affaibli' ajouté avec un effet à durée d’1 min = 6 rounds ; mort →
 *   'mort' ; trois rounds sans résultat → 'inconscient' + 'inconscient', sans soin pendant la
 *   rencontre), soins appliqués aux dégâts et `roundsHorsDeCombat` suivi (p. 40) ;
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
    s = appliquerJetDestinee(s, p, valeur, s.round.numero); // p. 40
  }
  // effets à durée dont la fin est atteinte à la fin de ce round (p. 46, p. 113)
  const numeroTermine = s.round.numero;
  for (const p of s.participants) {
    const effets = p.effets ?? [];
    if (!effets.some(e => effetExpire(e, numeroTermine))) continue;
    const restants = [];
    for (const e of effets) {
      if (effetExpire(e, numeroTermine)) { // finRound non null et ≤ le round qui s’achève (p. 46, p. 113)
        s = noter(s, `« ${nomEffet(s, e)} » prend fin (p. 113).`, 'info');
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
    if (p.adversaireEpique !== true || p.etat === 'mort') continue; // un Adversaire épique mort ne tire plus ses actions (p. 247)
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
 * (`tradition` absent) ou une tradition sans attribut fixe (Sang, ARC p. 132 : Intellect ou
 * Volonté au choix), le plus élevé d’Intellect et de Volonté.
 */
function attributDeLancement(lanceur, sort) {
  const trad = traditionDe(sort?.tradition ?? null);
  if (trad?.attribut) return trad.attribut; // p. 111
  const i = lanceur.attributs?.intellect;
  const v = lanceur.attributs?.volonte;
  if ((i === null || i === undefined) && (v === null || v === undefined)) {
    throw new RangeError(`${lanceur.nom} n’a ni Intellect ni Volonté pour lancer « ${sort?.nom} » (p. 217).`);
  }
  return (Number(v ?? -Infinity) > Number(i ?? -Infinity)) ? 'volonte' : 'intellect'; // sort de voie ou Sang (ARC p. 132) : max(Intellect, Volonté)
}

/**
 * Traditions des sorts connus d’un participant (p. 111) : UNE entrée par sort appris, doublons
 * conservés — 1 avantage par sort de magie noire appris, pas par tradition (p. 111). Le champ
 * `tradition` de l’entrée de `magie.sorts`, sinon celle du catalogue commun (`donnees/sorts.js`), sinon le
 * préfixe de l’id du sort (« <tradition>-<slug> » du livre de base).
 */
function traditionsConnues(p) {
  const liste = [];
  for (const s of p.magie?.sorts ?? []) {
    if (!s) continue;
    const t = s.tradition ?? (s.id !== undefined && s.id !== null ? (traditionDuCatalogue(String(s.id)) ?? String(s.id).split('-')[0]) : null);
    if (t && traditionDe(t)) liste.push(t);
  }
  return liste;
}

/** Aura d’un sort en combat : rayon calculé par `rayonAura`, familles et « suit » repris du sort. */
function auraDuSort(sort, lanceur) {
  if (!sort.aura) return null;
  const puissance = Number(lanceur.magie?.puissance) || 0;
  const rang = rangDuSort(lanceur, sort) ?? 0;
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
 * Libellé d’un effet v1 : sa clé appartient au lanceur, qui peut différer du porteur.
 */
export function nomEffet(state, effet) {
  if (!effet.sortId) return effet.nom ?? effet.affliction ?? '';
  if (effet.nom && effet.nom !== effet.sortId) return effet.nom;
  return nomSort(participant(state, effet.lanceurId), effet.sortId);
}

export function motifCibleSort(sort, { cibleId = null, cibleManuelle = false, consentante = true } = {}) {
  // Même motif dans le panneau et dans le moteur, avant tout coût.
  const aCible = !!(sort && typeof sort.cible === 'string' && sort.cible.trim() !== '');
  const enTableau = cibleId !== null && cibleId !== undefined && cibleId !== '';
  if (consentante === false) {
    if (!enTableau) return `« ${sort.nom} » sur cible réticente : une cible du tableau est requise.`;
    if (!sort || sort.type !== 'utilitaire') return `« ${sort.nom} » sur cible réticente : seuls les sorts utilitaires sont permis.`;
  }
  if (enTableau && cibleManuelle === true) return `« ${sort.nom} » : choisir soit un participant du tableau, soit une cible manuelle résolue par le MJ, pas les deux.`;
  if (!aCible) return ''; // zone, personnel, etc. : pas de cible requise
  if (!enTableau && cibleManuelle !== true) return `« ${sort.nom} » exige une cible : sélectionner un participant (le lanceur inclus) ou valider une cible manuelle résolue par le MJ.`;
  return '';
}

/**
 * Lance un sort en combat (p. 112-115). L’identité est relue sur le lanceur.
 * Paramètres : `{ lanceurId, sort, cibleId = null, cibleManuelle = false, contre = null, consentante = true,
 * avantages = 0, desavantages = 0, abri, obscurcissement }`.
 * - un lanceur d’état 'mort', 'inconscient', 'agonise' ou 'hors-de-combat' ne peut pas lancer
 *   de sort : journal 'erreur', aucune utilisation dépensée, aucun jet (p. 40) ;
 * - une cible sous abri 'total' n'est pas affectée : le sort est refusé, journal 'erreur',
 *   aucune utilisation dépensée, aucun jet (p. 115) ;
 * - aucune utilisation restante : journal 'erreur' mentionnant l’utilisation et le sort n’est
 *   pas lancé (p. 112) ;
 * - avec cibleManuelle, le MJ résout la cible hors tableau. Seul le coût est appliqué.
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
 * - `talents` (effets cochés par le MJ, `[{ cle, index, rangSort?, puissance? }]`) : sans le
 *   paramètre, les effets SANS condition des talents du lanceur sur 'attaque-sort' s’appliquent
 *   seuls (voies, p. 55+) : 'avantage'/'reduction-desavantages' sur le jet d'attaque du sort,
 *   'degats'/'degats-20' lancés à part après un succès (20+ pour 'degats-20') et appliqués à la
 *   cible ; `rangSort` coché = rang du sort dépensé pour `par: 'rang-sort'`. Le journal nomme
 *   chaque talent appliqué ;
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
    lanceurId, sort: demande, cibleId = null, contre = null, consentante = true,
    avantages = 0, desavantages = 0, abri = 'aucun', obscurcissement = 'aucun', talents,
    cibleManuelle = false
  } = params;
  const lanceur = participant(state, lanceurId);
  if (!lanceur) throw new RangeError(`Lanceur introuvable : ${lanceurId}.`);
  if (demande?.id == null) throw new RangeError('Sort requis : objet du catalogue attendu.');
  const choix = choixDuSort(lanceur, demande.id);
  if (!choix) return noter(state, `${lanceur.nom} ne connaît pas « ${nomSort(lanceur, demande.id)} » : aucune utilisation (p. 112).`, 'erreur');
  if (choix.motif) return noter(state, `${lanceur.nom} ne lance pas « ${choix.nom} ». ${choix.motif}`, 'erreur');
  const { sort } = choix;
  const cible = cibleId !== null && cibleId !== undefined ? participant(state, cibleId) : null;
  if (cibleId !== null && cibleId !== undefined && !cible) throw new RangeError(`Cible introuvable : ${cibleId}.`);
  if (ETATS_HORS_JEU.includes(lanceur.etat)) {
    // mort, inconscient, agonise ou hors de combat : aucun sort, aucune utilisation dépensée, aucun dé (p. 40)
    return noter(state, `${lanceur.nom} ne peut pas lancer « ${sort.nom} » : état « ${lanceur.etat} » (p. 40).`, 'erreur');
  }
  if (cible && abri === 'total') {
    // abri total : la cible n'est pas affectée par le sort — refusé, aucune utilisation dépensée, aucun jet (p. 115)
    return noter(state, `${lanceur.nom} ne peut pas lancer « ${sort.nom} » sur ${cible.nom} : abri total, le sort est refusé (p. 115).`, 'erreur');
  }
  // Garde cible et seuil évalués sur le sort résolu AVANT toute dépense, action épique, effet ou dé.
  const motifCible = motifCibleSort(sort, { cibleId, cibleManuelle, consentante });
  if (motifCible) return noter(state, motifCible, 'erreur');
  const contreAttr = contreDuSort(sort, contre);
  // `seuilDuSort` lit les valeurs de la cible en direct (attributs à plat + défense) (p. 112, p. 114)
  const valeursCible = cible ? { defense: cible.defense === null || cible.defense === undefined ? null : defenseEffective(cible.defense, cible.afflictions ?? []), perception: cible.perception ?? null, ...(cible.attributs ?? {}) } : {};
  const sd = seuilDuSort({ ...sort, contre: contreAttr ?? undefined }, valeursCible, { consentante }); // p. 112, p. 114
  if (sd.jet === true && cible && (sd.seuil === null || sd.seuil === undefined)) {
    return noter(state, `${lanceur.nom} ne peut pas lancer « ${sort.nom} » sur ${cible.nom} : seuil du jet non renseigné.`, 'erreur');
  }
  // Les deux coûts sont engagés ensemble. Un refus ou un dé manquant ne change pas l’état reçu.
  let s = state;
  if (params.actionEpique) {
    const action = utiliserActionEpique(state, { id: lanceurId });
    if (!action.ok) return action.etat;
    s = action.etat;
  }
  const reserveSorts = depenserSort(lanceur, choix); // p. 112, même si l’attaque rate
  s = maj(s, lanceurId, { reserveSorts });
  s = noter(s, `${lanceur.nom} lance « ${sort.nom} »${cible ? ` sur ${cible.nom}` : ''} (p. 112). Une utilisation dépensée, reste ${choix.solde - 1}.`, 'action');
  if (choix.rappel) s = noter(s, `Résolution manuelle. ${choix.rappel}`, 'info');
  const faitDuSort = (etat, issue, cibles) => noterFait(etat, 'lancerSortEnCombat', lanceurId, { tradition: sort.tradition ?? null, issue, cibles });
  if (cibleManuelle === true) {
    s = faitDuSort(s, 'lance', []);
    // cible hors tableau résolue à la main par le MJ : aucun dé, aucun effet posé automatiquement
    return noter(s, `Résolution entièrement manuelle par le MJ de « ${sort.nom} »${sort.effet ? ` — effet (dégâts éventuels à lancer par le MJ) : ${sort.effet}` : ''}${sort.duree ? ` — durée : ${sort.duree}` : ''}${sort.jet20 ? ` — jet d’attaque 20+ : ${sort.jet20}` : ''}.`, 'info');
  }
  // jet d’attaque ?
  let issue = null;
  if (sd.immunise === true && cible) {
    // cible immunisée (« — », p. 217) : aucun jet d’attaque (sans cible, rien à immuniser)
    s = noter(s, `${cible.nom} est immunisé contre « ${sort.nom} » (« — », p. 217) : aucun jet d’attaque.`, 'info');
  } else if (sd.jet === true && cible) {
    const attribut = attributDeLancement(lanceur, sort);
    const contreEffectif = sort.type === 'attaque' ? (contreAttr ?? 'defense') : 'agilite'; // p. 112 : utilitaire non consentant → Agilité
    // talents du lanceur (voies, p. 55+) : cochés par le MJ, ou sans condition appliqués seuls
    const effets = effetsTalentsActifs(state, lanceurId, { action: 'sort', sort }, talents);
    const repart = repartirEffetsTalents(lanceur, effets, { action: 'sort', sort }, sort);
    // avantages et désavantages des talents comptés séparément, jamais nets avant la réduction (p. 32)
    let av = (Number(avantages) || 0) + repart.av;
    let dz = (Number(desavantages) || 0) + repart.des;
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
    dz = Math.max(0, dz - repart.reduction); // réduction de désavantages (talents) avant l'annulation, jamais d'avantage créé
    const net = netAvantages(av, dz); // p. 32
    const nbDes = Math.max(net.avantages, net.desavantages);
    const jet20 = d20(des, { lanceurId, cibleId: cible.id, sort: sort.id, nomSort: sort.nom, contre: contreEffectif, abri, obscurcissement });
    const d6s = [];
    const signe = net.avantages > 0 ? 'avantage' : 'désavantage'; // lu par la sonde pour libeller chaque d6
    for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { lanceurId, cibleId: cible.id, sort: sort.id, numero: i + 1, signe }));
    const mod = modificateur(lanceur.attributs?.[attribut]); // p. 33
    const jet = resoudreJet({
      d20: jet20, modificateur: mod, bonus: 0,
      avantages: net.avantages, desavantages: net.desavantages, d6: d6s,
      seuil: sd.seuil, echecAuto: false
    });
    issue = !jet.reussi ? 'miss' : (jet.jet20Plus ? 'critical' : 'hit');
    const cibleTxt = contreEffectif === 'defense' ? `Défense ${sd.seuil}` : `${contreEffectif} ${sd.seuil}`;
    s = noter(s, `${lanceur.nom} — jet d’attaque de ${attribut} (« ${sort.nom} ») contre ${cible.nom} : ${jet.total} contre ${cibleTxt} → ${jet.reussi ? 'touche' : 'manque'}${jet.jet20Plus ? ' — jet d’attaque 20+ (p. 114)' : ''}.`, 'action');
    for (const ligneTalent of repart.lignes) s = noter(s, ligneTalent, 'info'); // chaque talent appliqué au jet est nommé
    if (jet.reussi) {
      // dégâts non lancés automatiquement : le MJ lit l’effet et lance les dégâts (p. 112-114)
      s = noter(s, `Effet de « ${sort.nom} » sur ${cible.nom} (dégâts à lancer par le MJ) : ${sort.effet}`, 'info');
      if (sort.jet20) s = noter(s, `« ${sort.nom} », jet d’attaque 20+ : ${sort.jet20}`, 'info');
      // dégâts supplémentaires des talents sur 'attaque-sort' (p. 55+) : lancés à part après un succès, puis appliqués
      const metaDegats = { lanceurId, cibleId: cible.id, sort: sort.id };
      for (const e of repart.degats) {
        const r = lancerDegatsTalent(s, des, lanceur, e, metaDegats, sort);
        s = r.etat;
        s = appliquerDegatsDirects(s, { id: cible.id, montant: r.total });
      }
      if (jet.jet20Plus) {
        for (const e of repart.degats20) { // 'degats-20' : seulement sur un jet d’attaque 20+ (p. 114)
          const r = lancerDegatsTalent(s, des, lanceur, e, metaDegats, sort);
          s = r.etat;
          s = appliquerDegatsDirects(s, { id: cible.id, montant: r.total });
        }
      }
    }
    s = { ...s, derniereAttaque: { attaquantId: lanceurId, cibleId: cible.id, issue, degats: 0 }, nbAttaques: (Number(state.nbAttaques) || 0) + 1 }; // compteur d'attaques (contrat §9.3)
  }
  const immunise = sd.immunise === true && cible;
  // utilitaire sans jet ou zone sans cible : effet à résoudre manuellement, sans jet inventé
  if (sort.effet && !immunise && !(sd.jet === true && cible)) {
    s = noter(s, `Effet de « ${sort.nom} » à résoudre manuellement par le MJ : ${sort.effet}`, 'info');
  }
  // effet à durée (p. 113), sauf si l’attaque a raté ou si la cible est immunisée (aucun effet à durée sur « — », p. 217)
  if (sort.dureeNorm && issue !== 'miss' && !immunise) {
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
    // p. 115. Écarter les anciennes graphies de ce seul sort, sans migrer les autres effets.
    const distincts = (porteur.effets ?? []).filter(e => !e?.sortId || e.sortId === sort.id ||
      identiteSort(participant(s, e.lanceurId), e.sortId) !== sort.id);
    s = maj(s, porteurId, { effets: appliquerSortSurCible(distincts, effet) });
    const auraTxt = aura ? `, aura${aura.rayonM !== null && aura.rayonM !== undefined ? ` de ${aura.rayonM} m` : ' (rayon non renseigné)'}` : '';
    s = noter(s, `« ${sort.nom} » affecte ${porteur.nom}${effet.finRound !== null && effet.finRound !== undefined ? ` jusqu’à la fin du round ${effet.finRound}` : ' sans fin en combat'}${effet.concentration ? ' (Concentration, p. 48)' : ''}${auraTxt} (p. 113).`, 'action');
  }
  return faitDuSort(s, issue === 'miss' ? 'rate' : 'lance', cible && !immunise ? [cible.id] : []);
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
  const id = identiteSort(lanceur, sortId);
  const correspond = e => e?.concentration === true && e.lanceurId === lanceurId && e.sortId &&
    identiteSort(lanceur, e.sortId) === id && !e.finie;
  let trouve = false;
  const s = {
    ...state,
    participants: state.participants.map(p => {
      const effets = p.effets ?? [];
      if (!effets.some(correspond)) return p;
      trouve = true;
      return {
        ...p,
        effets: effets.map(e => {
          if (!correspond(e)) return e;
          const majEffet = seConcentrer(e, round); // p. 48, p. 113
          // on garde `duree` cohérent avec finRound pour l’expiration en fin de round (effetExpire)
          return e.concentration === true
            ? { ...majEffet, duree: { type: 'rounds', n: Math.max(0, Number(majEffet.finRound) - (Number(majEffet.debutRound) || 0)) } }
            : majEffet;
        })
      };
    })
  };
  if (!trouve) return noter(s, `${lanceur.nom} n’a aucun effet du sort « ${nomSort(lanceur, id)} » à concentrer.`, 'info');
  return noter(noterFait(s, 'seConcentrerSur', lanceurId, { tradition: choixDuSort(lanceur, id)?.sort?.tradition ?? null }), `${lanceur.nom} se concentre sur « ${nomSort(lanceur, id)} » : la Concentration dure jusqu’à la fin du round ${round + 1} (p. 48, p. 113).`, 'action');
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
  const tenu = state.participants.flatMap(q => q.effets ?? []).find(e => e?.concentration === true && e.lanceurId === id && !e.finie);
  const tradition = tenu ? choixDuSort(p, identiteSort(p, tenu.sortId))?.sort?.tradition : null;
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
  if (tenu) s = noterFait(s, 'testerConcentration', id, { tenue: jet.reussi === true, tradition: tradition ?? null });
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
 * la Volonté). Le participant devient effrayé N rounds (N = nouvelle Folie) : sa PROPRE occurrence
 * d’affliction 'effraye' plus un effet à durée `{ affliction: 'effraye', source: 'folie',
 * debutRound, finRound: debutRound + N }` — un nouveau gain renouvelle la durée de ce même effet
 * (un seul effet d’effroi de Folie au plus) ; à l’expiration de l’effet, seule son occurrence est
 * retirée (p. 42). Déjà effrayé : test de Volonté (d20 + modificateur, seuil 10)
 * avec `avantagesContreFolie` des traditions des sorts connus (1 avantage par sort de magie
 * noire appris, p. 111 — les d6 des avantages sont lancés, p. 32), résultat dans `dernierTest`
 * comme `testAttribut` ; échec → 'stupefait' avec un effet à durée d’un round. Au plafond
 * (Folie = Volonté, `fou`) : pas de test de Volonté, seulement 1d20 sur la table des Démences
 * (`consulterDemence`) — seules les occurrences et les effets de l’effroi de Folie sont retirés,
 * un effroi venu d’une autre source est conservé ; `demence: { id, libelle }` est noté et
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
  if (g > 0 && res.fou !== true) s = noterFait(s, 'gagnerFolieEnCombat', id);
  if (res.effrayeRounds > 0) {
    // effrayé autant de rounds que la nouvelle Folie (p. 35) : occurrence PROPRE de « effraye »,
    // avec son effet à durée `source: 'folie'` — à son expiration, seule cette occurrence est
    // retirée (p. 42) ; un nouveau gain renouvelle la durée du même effet (un seul effet au plus)
    const q0 = participant(s, id);
    const afflictions = [...(q0.afflictions ?? [])];
    const effets = [...(q0.effets ?? [])];
    const iFolie = effets.findIndex(e => e && e.affliction === 'effraye' && e.source === 'folie');
    if (iFolie === -1) {
      afflictions.push('effraye'); // occurrence à lui, retirée séparément des autres (p. 42)
      effets.push({ affliction: 'effraye', source: 'folie', nom: 'Effrayé (Folie)', debutRound, finRound: debutRound + res.effrayeRounds, duree: { type: 'rounds', n: res.effrayeRounds } });
    } else {
      effets[iFolie] = { ...effets[iFolie], debutRound, finRound: debutRound + res.effrayeRounds, duree: { type: 'rounds', n: res.effrayeRounds } };
    }
    s = maj(s, id, { afflictions, effets });
    s = noter(s, `${p.nom} est effrayé pendant ${res.effrayeRounds} round(s) (p. 35).`, 'affliction');
  }
  // p. 111 : 1 avantage par sort de magie noire appris pour résister au gain de Folie
  const av = avantagesContreFolie(traditionsConnues(p)); // 1 avantage par sort de magie noire appris (p. 111)
  // p. 35 : déjà effrayé → test de Volonté ou stupéfait 1 round ; au plafond (fou), pas de test de
  // Volonté, seulement la table des Démences (regles.gagnerFolie : testVolonteSinonStupefait faux)
  if (res.testVolonteSinonStupefait === true) {
    const valeur = p.attributs?.volonte;
    if (valeur === null || valeur === undefined) throw new RangeError(`${p.nom} n’a pas d’attribut « volonte » (p. 217).`);
    const mod = modificateur(valeur); // p. 33
    const net = netAvantages(av, 0); // p. 32
    const nbDes = Math.max(net.avantages, net.desavantages);
    const jet20 = d20(des, { id, attribut: 'volonte', etape: 'resister-a-la-folie' });
    const d6s = [];
    const signe = net.avantages > 0 ? 'avantage' : 'désavantage'; // lu par la sonde pour libeller chaque d6
    for (let i = 0; i < nbDes; i++) d6s.push(d6(des, { id, attribut: 'volonte', numero: i + 1, signe })); // un d6 par avantage (p. 32)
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
    // seules les occurrences de l’effroi de Folie (celles de ses effets `source: 'folie'`) sont
    // retirées — un effroi venu d’une autre source est conservé (p. 35, p. 42)
    let aRetirer = avant.length - gardes.length;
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
    s = noterFait(maj(s, id, { demence: { id: dem.id, libelle: dem.libelle } }), 'demence', id, { demence: dem.id });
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
    s = noterFait(s, 'gagnerCorruptionEnCombat', id);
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
        s = noterFait(maj(s, id, { marques }), 'marqueDesTenebres', id);
        s = noter(s, `Marque des ténèbres n° ${numero} (p. 36) : ${p.nom} est marqué par les ténèbres.`, 'test');
      }
    }
  }
  return s;
}

// ---------------------------------------------------------------------------
// Pouvoirs et gestes montrés sur la carte
// ---------------------------------------------------------------------------

/**
 * Montre sur la carte un pouvoir du bestiaire ou un geste (`montrablesDe`, `effets-carte.js`) que l'outil ne résout pas : le MJ
 * applique lui-même la règle imprimée. Rien ne change que le journal ; un auteur mort est refusé.
 */
export function montrerSurLaCarte(state, { id, nom, cibleId = null } = {}) {
  const p = participant(state, id);
  if (!p) throw new RangeError(`Participant introuvable : ${id}.`);
  const cible = cibleId ? participant(state, cibleId) : null;
  if (cibleId && !cible) throw new RangeError(`Cible introuvable : ${cibleId}.`);
  if (p.etat === 'mort') return noter(state, `${p.nom} est mort : rien à montrer.`, 'erreur');
  return noter(noterFait(state, 'montrerSurLaCarte', id, { nom, ...(cible ? { cibles: [cible.id] } : {}) }),
    `${p.nom} : « ${nom} »${cible ? ` sur ${cible.nom}` : ''}, montré sur la carte. La règle reste à appliquer par le MJ.`, 'info');
}

// ---------------------------------------------------------------------------
// Report de fin de rencontre sur la réserve
// ---------------------------------------------------------------------------

/**
 * Reporte une rencontre terminée sur la réserve (fin de séance) : chaque participant de
 * kind 'PJ' retrouve son profil (retrouvé par `profilId`) avec un `suivi` de ce qu'il a subi
 * pendant la rencontre — `{ degats, afflictions, folie, corruption, marques, etat, reserveSorts }`
 * (dégâts p. 34, afflictions p. 41-42, Folie p. 35, Corruption et marques p. 36, état p. 40,
 * utilisations de sorts p. 112) — et le profil garde tout le reste. Les profils des autres
 * kinds (PNJ, créatures) sont inchangés. Plusieurs participants issus du même profil
 * (`nombre > 1`) sont cumulés sur ce profil (dégâts, Folie et Corruption sommés, afflictions
 * et marques concaténées).
 *
 * Report : seules les afflictions qui ne sont pas liées à un effet à durée en cours sont
 * reportées — une affliction à durée (ex. l’effroi de Folie) tombe à la fin de son effet et ne
 * survit pas à la rencontre (p. 42, p. 113). `reserveSorts` est reporté tel quel : sans repos,
 * les utilisations restent dépensées (p. 112). « Absent = vide » : une Folie ou une Corruption
 * null reste null (p. 35-36).
 */
export function reporterSurReserve(reserve, rencontre) {
  if (!rencontre || !Array.isArray(rencontre.participants)) return reserve;
  const suivis = new Map();
  for (const p of rencontre.participants) {
    if (p?.kind !== 'PJ' || !p.profilId) continue;
    const cumul = suivis.get(p.profilId) ?? { degats: 0, afflictions: [], folie: null, corruption: null, marques: [], etat: 'actif', reserveSorts: null };
    // afflictions à durée (couvertes par un effet en cours) non reportées (p. 42, p. 113)
    const aRapporter = [...(p.afflictions ?? [])];
    for (const e of p.effets ?? []) {
      if (!e || !e.affliction) continue;
      const i = aRapporter.indexOf(e.affliction);
      if (i !== -1) aRapporter.splice(i, 1);
    }
    // « absent = vide » : Folie/Corruption null restent null (p. 35-36)
    const folie = p.folie === null || p.folie === undefined ? null : Number(p.folie) + (typeof cumul.folie === 'number' ? cumul.folie : 0);
    const corruption = p.corruption === null || p.corruption === undefined ? null : Number(p.corruption) + (typeof cumul.corruption === 'number' ? cumul.corruption : 0);
    suivis.set(p.profilId, {
      degats: cumul.degats + (Number(p.degats) || 0),
      afflictions: [...cumul.afflictions, ...aRapporter],
      folie,
      corruption,
      marques: [...cumul.marques, ...(p.marques ?? [])],
      etat: p.etat ?? cumul.etat,
      // utilisations de sorts gardées : dépensées jusqu’au repos (p. 112)
      reserveSorts: p.reserveSorts ? { ...(cumul.reserveSorts ?? {}), ...p.reserveSorts } : cumul.reserveSorts
    });
  }
  if (!suivis.size) return reserve;
  return {
    ...reserve,
    profils: reserve.profils.map(profil => {
      const suivi = suivis.get(profil.id);
      if (!suivi) return profil;
      const ancien = profil.suivi ?? {};
      // Les champs du suivi non gérés ici (ex. sortsRetires) sont conservés, et les soldes
      // aussi si le participant n'avait pas de reserveSorts (fiche sans magie comprise).
      return {
        ...profil,
        suivi: {
          ...ancien,
          ...suivi,
          reserveSorts: suivi.reserveSorts ?? (ancien.reserveSorts ? { ...ancien.reserveSorts } : null)
        }
      };
    })
  };
}
