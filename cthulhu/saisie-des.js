/**
 * Saisie des dés par le MJ (lot M7) : module pur, sans DOM, qui prédit quels dés une action va demander en
 * appelant les fonctions du moteur (`regles.js`, `rencontre.js`) sur l'état courant — jamais en ré-implémentant
 * une règle — puis valide les saisies et construit un `fournisseurStrict` qui LÈVE une erreur quand le moteur
 * demande un dé qui n'a pas été saisi (aucun repli vers le hasard).
 *
 * - `validerEntier(brut, { min, max, libelle })` : validation d'une saisie (entier dans ses bornes), message en français.
 * - `tirerCase(expression, random, net)` : valeur tirée au clic sur le bouton « Lancer » d'une case (lot M8) — `d100`
 *   rend un entier de 1 à 100 (avec `net` dés bonus ou malus : une unité et 1 + |net| dizaines, le meilleur ou le pire,
 *   `tirerD100`), toute autre expression de dés est tirée par `lancerExpression` en une seule valeur.
 * - `fournisseurStrict({ d100, lancers })` : fournisseur de dés pour `seance.agir` ; `d100()` rend `{ jet, candidats }`
 *   à partir de la file des d100 saisis, `lancer(expression)` rend la valeur saisie suivante pour une expression à
 *   dés (les expressions constantes passent sans consommer) ; file épuisée → `RangeError`.
 * - `planResolution(rencontre)` : prédit les dégâts d'une action en attente (tir ou mêlée) en sondant le moteur :
 *   `calculerDegats` est appelé avec un `lancer` qui enregistre chaque expression demandée (on lit `d.empale` pour
 *   nommer le champ de l'empalement), et quand aucun dé n'est demandé, la résolution est rejouée sur une copie par
 *   `resoudreEnAttente` pour lire le total tel que le moteur le calcule (réduction de la cible et armure comprises).
 * - `evaluerJetConBlessure(plan, valeursDegats)` : rejoue la résolution sur une copie avec les saisies rangées dans
 *   l'ordre des champs prédits (`fournisseurStrict`) : le total se lit dans le journal rendu par le moteur et le
 *   jet de CON est prévu exactement quand le moteur réclame un d100.
 * - `planJetSan(pj, cout, { jetSan, perte })` : prédit la perte de SAN en sondant `perteSan` (le `lancer` enregistre
 *   l'expression demandée), puis demande au moteur via `appliquerPerteSan(...).jetIntRequis` si le jet d'INT suivra.
 */
import {
  analyserExpression, lancerExpression, minExpression, analyserCoutSan, niveauDuJet,
  perteSan, appliquerPerteSan, lancerD100, DES_NETS_MAX, ballesDeLaSalve
} from './regles.js';
import {
  participant, resoudreEnAttente, coupEnAttente, zoneEnAttente, zoneDeLAttente, armeDeZone, niveauDeZone, trancheDeZone, DIVISEURS_ZONE,
  lancerSort, redoublerSort, passerTour, commencerRound
} from './rencontre.js';
import { bornesExpression } from '../js/core/saisie-commune.js';

// ---------------------------------------------------------------------------
// Validation d'une saisie
// ---------------------------------------------------------------------------

/** Validation commune aux trois jeux (js/core/saisie-commune.js), réexportée pour les imports existants. */
export { validerEntier } from '../js/core/saisie-commune.js';

// ---------------------------------------------------------------------------
// Tirage d'une case de dé (bouton « Lancer », lot M8)
// ---------------------------------------------------------------------------

/**
 * Valeur tirée au clic sur « Lancer » à côté d'une case de dé : `'d100'` tire un entier de 1 à 100 ; toute autre
 * expression (« 1D6+1D4 », « +2D6 »…) est tirée par `lancerExpression` du moteur et rend une seule valeur.
 * `random` est injectable (tests) ; rend l'entier tiré.
 */
export function tirerCase(expression, random = Math.random, net = 0) {
  const e = String(expression ?? '').trim();
  if (e.toLowerCase() === 'd100') return net ? tirerD100(net, random).jet : 1 + Math.floor(random() * 100);
  return lancerExpression(e, random);
}

/**
 * d100 avec des dés bonus (`net` > 0) ou malus (`net` < 0) tels que le moteur les attend (Gardien p. 87-89) : un dé des unités et
 * 1 + |net| dés des dizaines, on garde le meilleur (le plus bas) avec un dé bonus, le pire (le plus haut) avec un dé malus ; 00 et 0
 * font 100. Rend `{ jet, detail }`, `detail` disant les dés tirés (unités, dizaines, valeur gardée) pour l'afficher à côté de la case.
 */
export function tirerD100(net, random = Math.random) {
  const t = lancerD100({ net: Math.max(-DES_NETS_MAX, Math.min(DES_NETS_MAX, Math.trunc(net) || 0)), rng: random });
  const dizaines = t.dizaines.map(d => `${d}0`).join(' et ');
  const detail = t.net ? `unités ${t.unite}, dizaines ${dizaines} → ${t.candidats.join(' ou ')}, on garde ${t.jet}`
    : `unités ${t.unite}, dizaines ${dizaines} → ${t.jet}`;
  return { jet: t.jet, detail };
}

// ---------------------------------------------------------------------------
// Fournisseur strict : aucun repli vers le hasard
// ---------------------------------------------------------------------------

/**
 * Fournisseur de dés alimenté par les saisies du MJ. `d100()` consomme la valeur suivante de `d100` et rend
 * `{ jet: v, candidats: [v] }` (le MJ a saisi le résultat final, dés bonus/malus déjà combinés) ; file épuisée →
 * `RangeError`. `lancer(expression)` : expression sans dé (constante, ex. `0`, `1`, `-2`) rendue telle quelle sans
 * rien consommer ; sinon consomme la valeur suivante de `lancers`, file épuisée → `RangeError`.
 */
export function fournisseurStrict({ d100 = [], lancers = [] } = {}) {
  const jets = [...d100];
  const valeurs = [...lancers];
  return {
    d100() {
      if (!jets.length) throw new RangeError('Jet de d100 manquant (saisie requise).');
      const v = jets.shift();
      return { jet: v, candidats: [v] };
    },
    lancer(expression) {
      if (!analyserExpression(expression).some(t => t.faces)) return lancerExpression(expression);
      if (!valeurs.length) throw new RangeError(`Jet manquant pour ${expression} (saisie requise).`);
      const v = valeurs.shift();
      const bornes = bornesExpression(expression); // K5 : un dé saisi reste dans les bornes du dé, comme un d100
      if (!Number.isInteger(v) || v < bornes.min || v > bornes.max) throw new RangeError(`Jet hors de ${bornes.min}-${bornes.max} : ${v} (${expression})`);
      return v;
    }
  };
}

// ---------------------------------------------------------------------------
// Prédiction de la résolution (dégâts, blessure grave, jet de CON)
// ---------------------------------------------------------------------------

/** Total lu dans la dernière ligne « degats » du journal rendu par le moteur (« … = 12. »). */
function totalDeDegats(journal) {
  for (let i = journal.length - 1; i >= 0; i--) {
    if (journal[i].type !== 'degats') continue;
    const m = /= (\d+)\.$/.exec(journal[i].texte);
    return m ? Number(m[1]) : null;
  }
  return null;
}

/**
 * Sonde du moteur : rejoue la résolution de l'action en attente sur une COPIE de `etat` en enregistrant chaque dé
 * demandé (`{ type: 'lancer' | 'const' | 'd100', expression? }`). `lancer` est le fournisseur de dés du sondage :
 * avec les saisies du MJ (`fournisseurStrict`), tout dé non prévu lève ; avec `e => lancerExpression(e)`, les dés
 * reçoivent une valeur quelconque (prédiction seule). Rend `{ demandes, apres }` ; l'état transmis n'est pas muté.
 */
function sondeResolution(etat, lancer, d100 = null) {
  const demandes = [];
  const des = {
    d100(net, pour, motif) {
      demandes.push({ type: 'd100', ...(pour ? { pour } : {}), ...(motif ? { motif } : {}) });
      return d100 ? d100(net, pour, motif) : { jet: 50, candidats: [50] };
    },
    // `balle` : numéro de la balle d'une salve (lot 6), pour nommer sa case.
    lancer(expression, pour, qui, balle) {
      const e = String(expression);
      demandes.push({ type: analyserExpression(e).some(t => t.faces) ? 'lancer' : 'const', expression: e, ...(pour ? { pour } : {}), ...(qui ? { qui } : {}), ...(balle ? { balle } : {}) });
      return lancer(e, pour);
    }
  };
  const apres = resoudreEnAttente(JSON.parse(JSON.stringify(etat)), des);
  return { demandes, apres };
}

/**
 * Dés d'une action du moteur avant de la jouer (attaque de mêlée, tir) : l'action est rejouée sur une COPIE de `etat` avec
 * `params`, et chaque d100 demandé est compté. Rend `{ d100, lancers, nets }` (`nets` : les dés bonus ou malus de chaque d100, dans l'ordre) : l'interface affiche autant de cases (attaque, défense,
 * jet de fonte de l'arme à foudre…), ni plus ni moins que ce que le moteur demandera.
 */
export function planAction(etat, action, params) {
  let d100 = 0;
  const lancers = [], nets = [], pour = [];
  const des = {
    // `nets` : les dés bonus (+) ou malus (−) de chaque d100 demandé, dans l'ordre, tels que le moteur les emploie ; `pour` : pour qui il est jeté (le feu, l'explosion).
    d100(net, qui) { d100++; nets.push(net ?? 0); pour.push(qui ?? null); return { jet: 50, candidats: [50] }; },
    // Une expression à dés demandée (les 1D6 rounds d'une réparation…) devient une case ; une constante passe sans case.
    lancer(expression) {
      if (analyserExpression(expression).some(t => t.faces)) lancers.push(String(expression));
      return minExpression(expression);
    }
  };
  const copie = JSON.parse(JSON.stringify(etat));
  if (params === undefined && action.length <= 2) action(copie, des);
  else action(copie, params, des);
  return { d100, lancers, nets, ...(pour.some(Boolean) ? { pour } : {}) };
}

const LIBELLE_ROLE = { arme: 'Arme', impact: 'Impact', empalement: 'Empalement' };

/**
 * Champs de dés de dégâts prédits pour un coup qui touche, en sondant le moteur : `calculerDegats` est appelé avec
 * un `lancer` qui enregistre chaque expression demandée, et seules celles qui contiennent des dés deviennent des
 * champs (une expression constante est rendue telle quelle par le moteur, sans saisie). On ne lit de cet appel que
 * les demandes et `d.empale` (indépendants de l'armure et de la réduction de la cible) : `d.empale` nomme le champ
 * de l'empalement, sinon les demandes sont « arme » puis « impact », dans l'ordre. Quand aucun dé n'est demandé,
 * le total est lu en rejouant la résolution sur une copie (`resoudreEnAttente`) : le moteur y applique lui-même la
 * réduction de la cible et l'armure.
 */
function planDegats(etat, coup) {
  const { arme, niveau, tresLonguePortee } = coup;
  const auteur = participant(etat, coup.auteurId), victime = participant(etat, coup.cibleId);
  // Sonde déterministe au minimum de chaque expression (et jet 100 sur test extrême DEX pour couvrir la branche échec).
  const sonde = sondeResolution(etat, e => minExpression(e), (net, pour) => {
    const j = pour === 'dex' ? 100 : 50;
    return { jet: j, candidats: [j] };
  });
  const jetDex = sonde.demandes.some(x => x.type === 'd100' && x.pour === 'dex');
  const champsDegats = sonde.demandes
    .filter(x => x.type === 'lancer')
    .map(x => {
      if (x.pour === 'etourdissement') return { cle: 'etourdissement', libelle: 'Rounds sans agir (1D6)', expression: x.expression };
      const role = x.pour || 'arme';
      // Salve (lot 6) : une case par balle qui touche, « Balle 2, empale (1D10+2) ».
      if (x.balle) {
        const quoi = role === 'empalement' ? ', empale' : role === 'impact' ? ', Impact' : '';
        return { cle: `${role}-${x.balle}`, libelle: `Balle ${x.balle}${quoi} (${x.expression}${role === 'impact' && arme.impactMoitie ? ', ÷ 2' : ''})`, expression: x.expression, balle: x.balle };
      }
      return { cle: role, libelle: `${LIBELLE_ROLE[role]} (${x.expression}${role === 'impact' && arme.impactMoitie ? ', ÷ 2' : ''})`, expression: x.expression };
    });
  const degatsFixes = champsDegats.length || jetDex || !arme.des ? null : totalDeDegats(sonde.apres.journal);
  return { touche: true, auteur, victime, arme, niveau, tresLonguePortee, champsDegats, ...(jetDex ? { jetDex: true } : {}), degatsFixes, etat };
}

/**
 * Prédit la résolution de l'action en attente (`rencontre.enAttente`, type `'tir'` ou `'melee'`), sans muter l'état :
 * `{ touche: false }` si le tir manque ou si `resoudreMelee` ne touche personne ; sinon
 * `{ touche: true, auteur, victime, arme, niveau, tresLonguePortee, champsDegats: [{ cle, libelle, expression }], degatsFixes, etat }`
 * (`etat` : la rencontre sondée, conservée pour `evaluerJetConBlessure`). En coup normal `champsDegats` vaut `arme`
 * puis `impact` si le moteur demande l'Impact ; en Extrême empalant, `empalement` ; en Extrême non empalant, `[]`
 * avec `degatsFixes` lu sur la copie rejouée par le moteur.
 */
export function planResolution(rencontre) {
  if (rencontre.enAttente?.type === 'sort' || rencontre.enAttente?.type === 'sort-redoublement-rate') return planSortResolution(rencontre);
  if (rencontre.enAttente && !rencontre.enAttente.panne && zoneEnAttente(rencontre)) return planZone(rencontre);
  const coup = coupEnAttente(rencontre);
  if (!coup) return { touche: false };
  const plan = planDegats(rencontre, { tresLonguePortee: false, ...coup });
  // Salve ou rafale qui touche (lot 6) : combien de balles touchent et empalent, selon le moteur (`ballesDeLaSalve`).
  const e = rencontre.enAttente;
  if (e?.salve && !coup.allie) plan.salve = { balles: e.salve.balles, ...ballesDeLaSalve({ balles: e.salve.balles, niveau: e.attaque.niveau, difficulte: e.attaque.difficulte }) };
  return plan;
}

/**
 * Prédit le total de dégâts d'un plan qui touche et si un jet de CON (blessure grave) sera demandé : la résolution
 * est rejouée sur une copie de l'état du plan avec les saisies (`fournisseurStrict`, consommées dans l'ordre des
 * champs prédits — tout dé non prévu lève). Le total se lit dans le journal rendu par le moteur (réduction de la
 * cible et armure appliquées par lui) et le jet de CON est prévu exactement quand le moteur réclame un d100.
 * `valeursDegats` : `{ [cle]: entier au moins nul }` saisi par le MJ. Rend `{ pret, total, jetCON, victime }` ;
 * `pret: false` tant qu'un champ de dégâts manque ou est invalide.
 */
export function evaluerJetConBlessure(plan, valeursDegats = {}) {
  if (!plan || plan.touche !== true) return { pret: false, total: null, jetCON: false, victime: plan?.victime ?? null };
  const champsBase = plan.champsDegats.filter(c => c.cle !== 'etourdissement');
  const horsDe = c => { const b = bornesExpression(c.expression); return b && (valeursDegats[c.cle] < b.min || valeursDegats[c.cle] > b.max); };
  if (champsBase.some(c => !Number.isInteger(valeursDegats[c.cle]) || valeursDegats[c.cle] < 0 || horsDe(c))) {
    return { pret: false, total: null, jetCON: false, victime: plan.victime };
  }
  const strict = fournisseurStrict({ lancers: champsBase.map(c => valeursDegats[c.cle]) }).lancer;
  const lancer = (expression, pour) => (pour === 'etourdissement' ? minExpression(expression) : strict(expression));
  const dexValide = Number.isInteger(valeursDegats.dex) && valeursDegats.dex >= 1 && valeursDegats.dex <= 100;
  const d100 = (net, pour) => {
    const j = pour === 'dex' ? (dexValide ? valeursDegats.dex : 100) : 50;
    return { jet: j, candidats: [j] };
  };
  const { demandes, apres } = sondeResolution(plan.etat, lancer, d100);
  const jetCON = demandes.some(x => x.type === 'd100' && x.pour === 'con');
  const jetChance = demandes.some(x => x.type === 'd100' && x.pour === 'chance');
  const jetDex = demandes.some(x => x.type === 'd100' && x.pour === 'dex');
  const etourdissement = demandes.some(x => x.type === 'lancer' && x.pour === 'etourdissement');
  return {
    pret: true,
    total: totalDeDegats(apres.journal),
    jetCON,
    ...(jetChance ? { jetChance: true } : {}),
    ...(jetDex ? { jetDex: true } : {}),
    ...(etourdissement ? { etourdissement: true } : {}),
    ...(jetCON && jetDex ? { ordreD100: demandes.filter(x => x.type === 'd100').map(x => x.pour) } : {}), // deux d100 à la suite : leur ordre
    victime: plan.victime
  };
}

/**
 * Plan d'une explosion en attente (Gardien p. 404) : un seul jet de dégâts pour toutes les cibles cochées (`champsDegats`, lus sur le moteur
 * sondé), la liste des cibles avec leur tranche. `{ touche: true, zone: true, auteur, arme, niveau, champsDegats, cibles: [{ id, nom, tranche, diviseur }], etat }`.
 */
export function planZone(etat) {
  const e = etat.enAttente;
  const arme = armeDeZone(etat, e);
  const niveau = niveauDeZone(e);
  const cibles = zoneDeLAttente(etat, e).map(x => ({ id: x.id, nom: participant(etat, x.id).nom, tranche: trancheDeZone(arme.rayon, x) }))
    .map(c => ({ ...c, diviseur: c.tranche === null ? null : DIVISEURS_ZONE[c.tranche] }));
  const demandes = sondeResolution(etat, e2 => minExpression(e2)).demandes.filter(x => x.type === 'lancer' && x.pour !== 'etourdissement');
  const champsDegats = demandes.slice(0, 1).map(d => {
    const role = d.pour || 'arme';
    return { cle: role, libelle: `${LIBELLE_ROLE[role]} (${d.expression}) — un seul jet pour toutes les cibles`, expression: d.expression };
  });
  return { touche: true, zone: true, auteur: participant(etat, e.attaquantId), arme, niveau, champsDegats, degatsFixes: null, cibles, etat, victime: null };
}

/**
 * Jets des cibles de la zone d'après les dégâts saisis (CON, Chance, DEX du spray, 1D6 d'étourdissement) : rejoue la résolution sur une copie.
 * `{ pret, jetsCON: [{ id, nom }], jetsChance: [{ id, nom }], jets: [{ id, nom, type, expression? }] }`, dans l'ordre où le moteur les demande ;
 * `type` : 'con', 'chance', 'dex' ou 'etourdissement'. `valeursDegats['dex-<id>']` : la DEX saisie (absente : ratée, le 1D6 est proposé).
 */
export function evaluerZone(plan, valeursDegats = {}) {
  if (!plan?.zone) return { pret: false, jetsCON: [], jetsChance: [], jets: [] };
  const horsDe = c => { const b = bornesExpression(c.expression); return b && (valeursDegats[c.cle] < b.min || valeursDegats[c.cle] > b.max); };
  if (plan.champsDegats.some(c => !Number.isInteger(valeursDegats[c.cle]) || valeursDegats[c.cle] < 0 || horsDe(c))) {
    return { pret: false, jetsCON: [], jetsChance: [], jets: [] };
  }
  const strict = fournisseurStrict({ lancers: plan.champsDegats.map(c => valeursDegats[c.cle]) }).lancer;
  const lancer = (expression, pour) => (pour === 'etourdissement' ? minExpression(expression) : strict(expression));
  const { demandes } = sondeResolution(plan.etat, lancer, (net, id, motif) => {
    const dex = valeursDegats[`dex-${id}`];
    const jet = motif !== 'dex' ? 50 : Number.isInteger(dex) && dex >= 1 && dex <= 100 ? dex : 100;
    return { jet, candidats: [jet] };
  });
  const nom = id => participant(plan.etat, id)?.nom ?? id;
  const jets = demandes.filter(x => x.type === 'd100' || (x.type === 'lancer' && x.pour === 'etourdissement')).map(x => (x.type === 'lancer'
    ? { id: x.qui, nom: nom(x.qui), type: 'etourdissement', expression: x.expression }
    : { id: x.pour, nom: nom(x.pour), type: ['chance', 'dex'].includes(x.motif) ? x.motif : 'con' }));
  const jetsCON = jets.filter(j => j.type === 'con').map(({ id, nom }) => ({ id, nom }));
  const jetsChance = jets.filter(j => j.type === 'chance').map(({ id, nom }) => ({ id, nom }));
  return { pret: true, jetsCON, jetsChance, jets };
}

// ---------------------------------------------------------------------------
// Prédiction d'un jet de SAN (perte, jet d'INT)
// ---------------------------------------------------------------------------

/**
 * Prédit le déroulement d'un jet de SAN : `analyserCoutSan(cout)` est vérifié (lève si le coût est invalide) ;
 * si `jetSan` est un entier de 1 à 100, `niveau = niveauDuJet(jetSan, pj.san)` et le moteur est sondé par
 * `perteSan({ cout, niveau, lancer })` avec un `lancer` qui enregistre l'expression demandée (aucune en cas de
 * maladresse : le moteur prend lui-même le maximum de la branche échec) :
 * - `champPerte` : `{ expression }` si la branche demandée contient des dés, sinon `null` avec `perteFixe` ;
 * - `jetIntRequis` : lu dans `appliquerPerteSan({ san, journee }, perteEffective).jetIntRequis` (seuil du moteur,
 *   pas une constante recopiée ici), où `perteEffective` vaut `perteFixe` si la perte est fixe, ou `perte` si elle
 *   a été saisie (entier au moins nul).
 * Sans `jetSan` valide, rend `{ jetValide: false, … }` (aucune prédiction de branche).
 */
export function planJetSan(pj, cout, { jetSan = null, perte = null } = {}) {
  const { reussite, echec } = analyserCoutSan(cout);
  const jetValide = Number.isInteger(jetSan) && jetSan >= 1 && jetSan <= 100;
  if (!jetValide) return { jetValide: false, niveau: null, champPerte: null, perteFixe: null, perteEffective: null, jetIntRequis: false, cout: { reussite, echec } };
  const niveau = niveauDuJet(jetSan, pj.san);
  const demandes = [];
  const perteSonde = perteSan({ cout, niveau, lancer: expression => { demandes.push(String(expression)); return minExpression(expression); } });
  const demande = demandes[0] ?? null;
  const champPerte = demande !== null && analyserExpression(demande).some(t => t.faces) ? { expression: demande } : null;
  const perteFixe = champPerte ? null : perteSonde;
  const perteSaisie = Number.isInteger(perte) && perte >= 0 ? perte : null;
  const perteEffective = perteFixe !== null ? perteFixe : perteSaisie;
  const jetIntRequis = perteEffective !== null
    ? appliquerPerteSan({ san: pj.san, journee: pj.journeeSan }, perteEffective).jetIntRequis
    : false;
  return {
    jetValide: true, niveau, champPerte, perteFixe, perteEffective,
    jetIntRequis,
    cout: { reussite, echec }
  };
}


// ---------------------------------------------------------------------------
// Prédiction des dés de magie et du passage de tour (lot 5a)
// ---------------------------------------------------------------------------

const LIBELLE_POUR_MAGIE = Object.freeze({
  coutPM: 'Coût en PM', coutSAN: 'Coût en SAN', coutPOU: 'Coût en POU', temps: 'Temps d’incantation',
  incantation: 'POU majeur (premier lancement)', 'pou-lanceur': 'POU du lanceur', 'pou-cible': 'POU de la cible',
  multiplicateur: 'Multiplicateur de redoublement raté (1D6)', 'table-collaterale': 'Effet collatéral (1D8)',
  degats: 'Dégâts du sort', perteCON: 'Perte permanente de CON', perteAPP: 'Perte d’APP', pertePOU: 'Perte de POU',
  immunisation: 'Points d’armure (Immunisation)', forSort: 'FOR du sort', duree: 'Durée (rounds)',
  'con-sort': 'Test de CON (sort)', con: 'Test de CON (blessure grave)', int: 'Test d’INT (folie)',
  san: 'Test de SAN', dex: 'Test de DEX', chance: 'Test de Chance'
});

function libelleDemande(etat, { type, expression, pour, qui }) {
  const nom = qui ? participant(etat, qui)?.nom : null;
  const base = LIBELLE_POUR_MAGIE[pour] ?? (type === 'd100' ? 'Test d100' : 'Jet de dés');
  const expr = type === 'd100' ? 'd100' : expression;
  return `${base}${nom ? ` (${nom})` : ''} [${expr}]`;
}

/**
 * Sonde générique d'une action du moteur sur une copie de `etat`, alimentée par les `saisies` déjà entrées
 * (`{ d100: [entiers], lancers: [entiers] }`). Tout dé non encore saisi reçoit une valeur déterministe (50 pour un d100,
 * minimum pour un lancer) afin de découvrir la suite des demandes sans hasard. `pret` est vrai ssi tous les dés demandés
 * ont une saisie valide dans `saisies`.
 */
function sonderMagie(etat, executer, saisies = {}) {
  const d100Saisis = Array.isArray(saisies?.d100) ? saisies.d100 : [];
  const lancersSaisis = Array.isArray(saisies?.lancers) ? saisies.lancers : [];
  let iD100 = 0, iLancer = 0, pret = true;
  const demandes = [], lancers = [], nets = [], pourListe = [];
  const des = {
    d100(net, pour, motif) {
      const brut = d100Saisis[iD100++];
      const valide = Number.isInteger(brut) && brut >= 1 && brut <= 100;
      if (!valide) pret = false;
      const clePour = motif ?? pour ?? null;
      const jet = valide ? brut : (clePour === 'dex' ? 100 : 50);
      const qui = motif && pour && participant(etat, pour) ? pour : null;
      nets.push(net ?? 0);
      pourListe.push(clePour);
      demandes.push({ type: 'd100', net: net ?? 0, pour: clePour, ...(qui ? { qui } : {}), saisi: valide,
        libelle: libelleDemande(etat, { type: 'd100', pour: clePour, qui }) });
      return { jet, candidats: [jet] };
    },
    lancer(expression, pour, qui) {
      const e = String(expression);
      if (!analyserExpression(e).some(t => t.faces)) return lancerExpression(e);
      const bornes = bornesExpression(e);
      const brut = lancersSaisis[iLancer++];
      const valide = Number.isInteger(brut) && (!bornes || (brut >= bornes.min && brut <= bornes.max));
      if (!valide) pret = false;
      const v = valide ? brut : minExpression(e);
      lancers.push(e);
      demandes.push({ type: 'lancer', expression: e, pour: pour ?? null, ...(qui ? { qui } : {}),
        min: bornes?.min ?? 0, max: bornes?.max ?? null, saisi: valide,
        libelle: libelleDemande(etat, { type: 'lancer', expression: e, pour, qui }) });
      return v;
    }
  };
  const apres = executer(JSON.parse(JSON.stringify(etat)), des);
  return {
    demandes, d100: nets.length, lancers, nets,
    ...(pourListe.some(Boolean) ? { pour: pourListe } : {}),
    pret, apres
  };
}

/** Prédit tous les dés que `lancerSort(etat, params, des)` va demander (coûts en dés, INT/CON conditionnels, 1er lancement ou opposition). */
export function planLancerSort(etat, params, saisies = {}) {
  const { apres: _a, ...plan } = sonderMagie(etat, (s, d) => lancerSort(s, params, d), saisies);
  return plan;
}

/** Prédit tous les dés que `redoublerSort(etat, params, des)` va demander (coût repayé + test majeur redoublé). */
export function planRedoublerSort(etat, params, saisies = {}) {
  const { apres: _a, ...plan } = sonderMagie(etat, (s, d) => redoublerSort(s, params, d), saisies);
  return plan;
}

/** Plan de résolution d'un sort ou d'un redoublement raté en attente (`planResolution`). */
function planSortResolution(rencontre, saisies = {}) {
  const e = rencontre.enAttente;
  const { apres: _a, ...sonde } = sonderMagie(rencontre, (s, d) => resoudreEnAttente(s, d), saisies);
  const touche = e.type === 'sort-redoublement-rate'
    || e.phase === 'premier-lancement' || e.phase === 'abouti' || e.phase === 'concentration' || e.phase === 'concentration-a-jeter'
    || !e.sort?.cibleRequise || (e.ciblesEffet?.length ?? 0) > 0;
  return { sort: true, touche, type: e.type, phase: e.phase ?? null, ...sonde, etat: rencontre };
}

/**
 * Ré-évalue les dés d'une résolution de sort en attente (`plan` rendu par `planResolution`) avec les `saisies` déjà
 * entrées (`{ d100, lancers }`) : révèle les dés conditionnels (SAN multipliée par le 1D6, CON de blessure grave,
 * difficulté de Poing de Yog-Sothoth, SAN/INT de la cible…).
 */
export function evaluerResolutionSort(plan, saisies = {}) {
  if (!plan?.sort || !plan.etat) return { pret: false, demandes: [], d100: 0, lancers: [], nets: [] };
  const { apres: _a, ...sonde } = sonderMagie(plan.etat, (s, d) => resoudreEnAttente(s, d), saisies);
  return sonde;
}

/** Prédit tous les dés demandés au passage de tour (`passerTour`, y compris les dégâts par round à l'ouverture du round suivant). */
export function planPassageTour(etat, saisies = {}) {
  const { apres: _a, ...plan } = sonderMagie(etat, (s, d) => passerTour(s, d), saisies);
  return plan;
}

/** Prédit tous les dés demandés à l'ouverture d'un round (`commencerRound` : feu, sorts par round, CON/INT conditionnels). */
export function planDebutRound(etat, saisies = {}) {
  const { apres: _a, ...plan } = sonderMagie(etat, (s, d) => commencerRound(s, d), saisies);
  return plan;
}

/** Prédit tous les dés demandés par une action arbitraire du moteur (`viser`, `renvoyerCreature`, `trancherEgalite`…). */
export function planActionMagie(etat, executer, saisies = {}) {
  const { apres: _a, ...plan } = sonderMagie(etat, executer, saisies);
  return plan;
}
