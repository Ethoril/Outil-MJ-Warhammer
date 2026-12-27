/**
 * Règles de L'Appel de Cthulhu 7e.
 * Module pur : aucun accès au DOM, aucun hasard caché. Chaque fonction qui jette des dés reçoit soit les dés déjà
 * jetés, soit un générateur `rng` (() => [0, 1[) ou un `lancer(expression)` injecté.
 *
 * Source : Manuel du Gardien (USB_V7-GARDIEN.pdf), qui fait foi. Les commentaires citent la page imprimée du
 * Manuel (page du PDF − 2). Les points que le livre ne tranche pas sont marqués « À CONFIRMER » : leur choix par
 * défaut est réglable par une option, pour ne rien figer. Chaque arbitrage est couvert par
 * tests/unit/cthulhu/arbitrages.test.js.
 */

import { analyserExpression, lancerExpression } from '../js/core/saisie-commune.js';

// ---------------------------------------------------------------------------
// Niveaux de réussite
// ---------------------------------------------------------------------------

export const NIVEAU = Object.freeze({ MALADRESSE: 0, ECHEC: 1, ORDINAIRE: 2, MAJEURE: 3, EXTREME: 4, CRITIQUE: 5 });

export const LIBELLE_NIVEAU = Object.freeze({
  0: 'Maladresse', 1: 'Échec', 2: 'Réussite ordinaire', 3: 'Réussite majeure', 4: 'Réussite extrême', 5: 'Réussite critique'
});

/**
 * Difficulté demandée → niveau minimal pour réussir. `critique` (seul un 01 réussit) n'apparaît que lorsque des dés malus
 * au-delà de deux font monter la difficulté d'un cran (Manuel du Gardien p. 101).
 */
export const DIFFICULTE = Object.freeze({ ordinaire: NIVEAU.ORDINAIRE, majeure: NIVEAU.MAJEURE, extreme: NIVEAU.EXTREME, critique: NIVEAU.CRITIQUE });

export const LIBELLE_DIFFICULTE = Object.freeze({ ordinaire: 'ordinaire', majeure: 'majeure', extreme: 'extrême', critique: 'critique' });

/** Seuils d'une valeur : entière, moitié, cinquième (arrondis à l'inférieur). */
export function seuils(valeur) {
  const v = Math.max(0, Math.floor(Number(valeur) || 0));
  return { ordinaire: v, majeure: Math.floor(v / 2), extreme: Math.floor(v / 5) };
}

/** Seuil effectif d'une difficulté (valeur, moitié ou cinquième). */
export function seuilDeDifficulte(valeur, difficulte = 'ordinaire') {
  if (difficulte === 'critique') return 1;
  const s = seuils(valeur);
  if (!(difficulte in s)) throw new RangeError(`Difficulté inconnue : ${difficulte}`);
  return s[difficulte];
}

/**
 * Plancher de maladresse : 100 seul, ou 96 à 100 si le seuil de réussite est inférieur à 50 (Manuel du Gardien p. 79).
 * Le « seuil de réussite » est celui de la difficulté demandée (exemple p. 79 : 55 % en test majeur, seuil 27 : dès 96).
 * L'option `maladresseSurValeur: true` prend la valeur entière de la compétence à la place (non utilisée).
 */
export function plancherMaladresse(valeur, { difficulte = 'ordinaire', maladresseSurValeur = false } = {}) {
  const reference = maladresseSurValeur ? Math.floor(Number(valeur) || 0) : seuilDeDifficulte(valeur, difficulte);
  return reference < 50 ? 96 : 100;
}

/** Niveau atteint par un jet (1-100) contre une valeur, sans tenir compte de la difficulté sauf pour la maladresse. */
export function niveauDuJet(jet, valeur, options = {}) {
  if (!Number.isInteger(jet) || jet < 1 || jet > 100) throw new RangeError(`Jet hors de 1-100 : ${jet}`);
  if (jet === 1) return NIVEAU.CRITIQUE;
  if (jet >= plancherMaladresse(valeur, options)) return NIVEAU.MALADRESSE;
  const s = seuils(valeur);
  if (jet <= s.extreme) return NIVEAU.EXTREME;
  if (jet <= s.majeure) return NIVEAU.MAJEURE;
  if (jet <= s.ordinaire) return NIVEAU.ORDINAIRE;
  return NIVEAU.ECHEC;
}

export const estReussite = niveau => niveau >= NIVEAU.ORDINAIRE;

// ---------------------------------------------------------------------------
// Dés bonus et malus
// ---------------------------------------------------------------------------

export const DES_NETS_MAX = 2;

/** Bonus et malus s'annulent un pour un ; le net est borné à ±2. Positif = dés bonus, négatif = dés malus. */
export function desNets(bonus = 0, malus = 0) {
  const net = Math.max(0, Math.floor(bonus)) - Math.max(0, Math.floor(malus));
  return Math.max(-DES_NETS_MAX, Math.min(DES_NETS_MAX, net));
}

/** Un d100 à partir d'un chiffre des dizaines (0-9) et d'un chiffre des unités (0-9) : 00 + 0 = 100. */
export const valeurD100 = (dizaine, unite) => (dizaine === 0 && unite === 0 ? 100 : dizaine * 10 + unite);

/**
 * Combine les dés déjà jetés : `unite` (0-9) et `dizaines` (1 + |net| chiffres 0-9). Avec des dés bonus on garde le
 * plus petit résultat, avec des dés malus le plus grand. Les dizaines en trop sont ignorées.
 */
export function combinerD100({ unite, dizaines, net = 0 }) {
  const n = Math.max(-DES_NETS_MAX, Math.min(DES_NETS_MAX, net));
  const utiles = dizaines.slice(0, 1 + Math.abs(n));
  if (utiles.length < 1 + Math.abs(n)) throw new RangeError(`Il faut ${1 + Math.abs(n)} dés des dizaines`);
  const candidats = utiles.map(d => valeurD100(d, unite));
  const jet = n > 0 ? Math.min(...candidats) : n < 0 ? Math.max(...candidats) : candidats[0];
  return { jet, candidats, net: n };
}

const chiffre = rng => Math.floor(rng() * 10);

/** Jette les dés d'un d100 avec `net` dés bonus (positif) ou malus (négatif). */
export function lancerD100({ net = 0, rng = Math.random } = {}) {
  const n = Math.max(-DES_NETS_MAX, Math.min(DES_NETS_MAX, net));
  const unite = chiffre(rng);
  const dizaines = Array.from({ length: 1 + Math.abs(n) }, () => chiffre(rng));
  return { unite, dizaines, ...combinerD100({ unite, dizaines, net: n }) };
}

/**
 * Test de compétence ou de caractéristique. `des` : un jet déjà connu (nombre 1-100) ou `{ unite, dizaines }`.
 * Sans `des`, jette avec `rng`. Rend le jet, le niveau atteint et la réussite selon la difficulté.
 */
export function testCompetence({ valeur, difficulte = 'ordinaire', bonus = 0, malus = 0, des = null, rng = Math.random, ...options }) {
  const net = desNets(bonus, malus);
  const tirage = typeof des === 'number' ? { jet: des, candidats: [des], net }
    : des ? combinerD100({ ...des, net }) : lancerD100({ net, rng });
  const niveau = niveauDuJet(tirage.jet, valeur, { difficulte, ...options });
  return {
    valeur, difficulte, net, jet: tirage.jet, candidats: tirage.candidats, niveau,
    seuil: seuilDeDifficulte(valeur, difficulte),
    reussi: niveau >= DIFFICULTE[difficulte]
  };
}

// ---------------------------------------------------------------------------
// Tests opposés et mêlée
// ---------------------------------------------------------------------------

/**
 * Test opposé : le meilleur niveau l'emporte ; à égalité de niveau (réussites), la valeur la plus haute
 * (Manuel du Gardien p. 80). Rend 'a', 'b', 'aucun' (deux échecs) ou 'egalite' (même niveau et même valeur).
 */
export function testOppose(a, b) {
  const ra = estReussite(a.niveau), rb = estReussite(b.niveau);
  if (!ra && !rb) return 'aucun';
  if (a.niveau !== b.niveau) return a.niveau > b.niveau ? 'a' : 'b';
  if (a.valeur !== b.valeur) return a.valeur > b.valeur ? 'a' : 'b';
  return 'egalite';
}

/**
 * Issues possibles d'une égalité parfaite au test opposé (Manuel du Gardien p. 80 : match nul, ou les deux camps
 * relancent les dés). Le livre laisse le choix au Gardien : l'outil le lui propose, il ne tranche pas.
 */
export const ISSUES_EGALITE = Object.freeze([
  Object.freeze({ id: 'nul', libelle: 'Match nul', relance: false }),
  Object.freeze({ id: 'relance', libelle: 'Les deux camps relancent les dés', relance: true })
]);

/**
 * Test opposé sous forme d'objet : `{ vainqueur: 'a' | 'b' | null, egalite, aucun, issues }`. Une égalité parfaite
 * n'a jamais de vainqueur implicite : `egalite: true`, `vainqueur: null`, et `issues` liste le choix du Gardien.
 */
export function resoudreTestOppose(a, b) {
  const r = testOppose(a, b);
  return {
    vainqueur: r === 'a' || r === 'b' ? r : null,
    egalite: r === 'egalite',
    aucun: r === 'aucun',
    issues: r === 'egalite' ? ISSUES_EGALITE : []
  };
}

/**
 * Défenses de la mêlée proposées au Gardien (Manuel du Gardien p. 91 et p. 95). Les trois dernières ne jettent pas de
 * défense ; `aucune` est l'ancien mode « Aucune (surprise) », gardé pour relire une attaque en attente enregistrée avant.
 */
export const MODES_MELEE = Object.freeze([
  Object.freeze({ id: 'esquiver', libelle: 'Esquiver' }),
  Object.freeze({ id: 'rendre', libelle: 'Rendre les coups' }),
  Object.freeze({ id: 'sansReaction', libelle: 'Ne réagit pas (touche sauf maladresse)' }),
  Object.freeze({ id: 'surpriseAuto', libelle: 'Surprise : touche sauf maladresse' }),
  Object.freeze({ id: 'surpriseBonus', libelle: 'Surprise : 1 dé bonus' })
]);
export const MODES_SANS_DEFENSE = Object.freeze(['sansReaction', 'surpriseAuto', 'surpriseBonus', 'aucune']);
const TOUCHE_SAUF_MALADRESSE = Object.freeze(['sansReaction', 'surpriseAuto']);

/**
 * Mêlée : l'attaquant doit réussir et battre la défense (Manuel du Gardien p. 91-92).
 * - `rendre` (Rendre les coups) : égalité de niveau → l'attaquant gagne ; défense meilleure → le défenseur inflige ses
 *   dégâts, toujours au niveau ordinaire : les dégâts extrêmes et l'empalement n'existent qu'au tour d'initiative
 *   normal, jamais en rendant les coups (p. 92).
 * - `esquiver` : égalité de niveau → le défenseur esquive ; il n'inflige jamais de dégâts.
 * - Sans défense (p. 95) : `sansReaction` (cible incapable d'éviter ou de rendre les coups, ou qui choisit de ne pas
 *   réagir) et `surpriseAuto` (surprise, réussite automatique) : le test se fait, seule une maladresse échoue. Un jet raté
 *   qui n'est pas une maladresse touche au niveau ordinaire (dégâts normaux) ; une vraie réussite garde son niveau.
 *   `surpriseBonus` (surprise, un dé bonus, ajouté par `attaquerMelee`) et l'ancien `aucune` : l'attaque touche si elle réussit.
 * Rend `{ vainqueur: 'attaquant' | 'defenseur' | 'aucun', touche: 'defenseur' | 'attaquant' | null, niveauDegats }`
 * où `touche` est celui qui subit les dégâts et `niveauDegats` le niveau du coup porté (empalement si Extrême ou mieux,
 * ce que seule l'attaque du tour normal peut produire).
 */
export function resoudreMelee({ attaque, defense = null, mode = 'esquiver', panne = false, panneDefense = false }) {
  const attPanne = panne || attaque?.panne === true;
  const defPanne = panneDefense || defense?.panne === true;
  const attaqueReussie = !attPanne && estReussite(attaque.niveau);
  if (TOUCHE_SAUF_MALADRESSE.includes(mode)) {
    return attPanne || attaque.niveau === NIVEAU.MALADRESSE ? { vainqueur: 'aucun', touche: null, niveauDegats: null }
      : { vainqueur: 'attaquant', touche: 'defenseur', niveauDegats: Math.max(attaque.niveau, NIVEAU.ORDINAIRE) };
  }
  if (MODES_SANS_DEFENSE.includes(mode) || !defense) {
    return attaqueReussie ? { vainqueur: 'attaquant', touche: 'defenseur', niveauDegats: attaque.niveau }
      : { vainqueur: 'aucun', touche: null, niveauDegats: null };
  }
  const defenseReussie = !defPanne && estReussite(defense.niveau);
  if (!attaqueReussie && !defenseReussie) return { vainqueur: 'aucun', touche: null, niveauDegats: null };
  if (mode === 'rendre') {
    if (attaqueReussie && (!defenseReussie || attaque.niveau >= defense.niveau)) return { vainqueur: 'attaquant', touche: 'defenseur', niveauDegats: attaque.niveau };
    return { vainqueur: 'defenseur', touche: 'attaquant', niveauDegats: NIVEAU.ORDINAIRE };
  }
  if (mode === 'esquiver') {
    if (attaqueReussie && (!defenseReussie || attaque.niveau > defense.niveau)) return { vainqueur: 'attaquant', touche: 'defenseur', niveauDegats: attaque.niveau };
    return { vainqueur: 'defenseur', touche: null, niveauDegats: null };
  }
  throw new RangeError(`Mode de défense inconnu : ${mode}`);
}

/**
 * Surnombre : une cible qui a déjà esquivé ou rendu les coups ce round (autant de fois que ses défenses gratuites,
 * 1 par défaut) donne 1 dé bonus aux attaques suivantes de mêlée contre elle (Manuel du Gardien p. 96). Une créature
 * à plusieurs attaques par round se défend autant de fois que d'attaques : `defensesParRound` = son nombre d'attaques
 * (une goule : 3). Ne s'applique pas aux attaques à distance.
 */
export function desBonusSurnombre({ defensesFaites = 0, defensesParRound = 1 } = {}) {
  return defensesFaites >= defensesParRound ? 1 : 0;
}

// ---------------------------------------------------------------------------
// Ordre d'action
// ---------------------------------------------------------------------------

export const BONUS_DEX_ARME_PRETE = 50;

/** DEX d'initiative : +50 avec une arme à feu dégainée et prête (p. 100) ou un sort instantané prêt (p. 227). */
export const dexInitiative = ({ dex, armeFeuPrete = false, sortInstantanePret = false }) =>
  (Number(dex) || 0) + (armeFeuPrete || sortInstantanePret ? BONUS_DEX_ARME_PRETE : 0);

/**
 * Ordre du round par DEX décroissante (+50 arme à feu prête). Égalité : la plus haute compétence de combat (`combat`)
 * passe d'abord (Manuel du Gardien p. 90), puis l'ordre d'entrée.
 */
export function ordreDex(participants) {
  return participants.map((p, i) => ({ p, i, dex: dexInitiative(p) }))
    .sort((x, y) => y.dex - x.dex || (Number(y.p.combat) || 0) - (Number(x.p.combat) || 0) || x.i - y.i)
    .map(({ p, dex }) => ({ id: p.id, dex }));
}

// ---------------------------------------------------------------------------
// Tir
// ---------------------------------------------------------------------------

/** Portée : base (ordinaire), jusqu'à ×2 (majeure), jusqu'à ×4 (extrême), au-delà hors de portée (null). */
export function difficulteDePortee(distance, porteeBase) {
  if (!(porteeBase > 0)) return 'ordinaire';
  if (distance <= porteeBase) return 'ordinaire';
  if (distance <= 2 * porteeBase) return 'majeure';
  if (distance <= 4 * porteeBase) return 'extreme';
  return null;
}

/**
 * Bout portant : à un dixième de la DEX du tireur, en mètres (Manuel du Gardien p. 100) : DEX 60 → 6 m, DEX 55 → 5,5 m
 * (l'exemple de la p. 104 place une cible à 6 m hors du bout portant pour DEX 55). Yards = mètres : aucune conversion.
 */
export const distanceBoutPortant = dex => (Number(dex) || 0) / 10;

/**
 * Défenses ouvertes à la cible d'une attaque (Manuel du Gardien p. 91, 96 et 100). Mêlée : Rendre les coups ou Esquiver.
 * Arme à feu ou de trait (`distance`) : ni l'un ni l'autre, seulement se mettre à couvert (test d'Esquive, dé malus pour
 * l'attaquant ; non modélisé ici). Arme de jet : Esquiver, et Rendre les coups seulement au corps à corps avec le lanceur.
 */
export function defensesPossibles({ type, auCorpsACorps = false }) {
  if (type === 'melee') return ['rendre', 'esquiver'];
  if (type === 'distance') return ['couvert'];
  if (type === 'jet') return auCorpsACorps ? ['rendre', 'esquiver'] : ['esquiver'];
  throw new RangeError(`Type d'attaque inconnu : ${type}`);
}

/**
 * Modificateurs d'un tir : bout portant +1 dé bonus ; tir dans une mêlée ou cible à couvert 1 dé malus chacun.
 * Rend `{ difficulte, bonus, malus, horsPortee }`.
 */
export function preparerTir({ distance, porteeBase, dexTireur, dansMelee = false, couvert = false }) {
  const difficulte = difficulteDePortee(distance, porteeBase);
  const boutPortant = distance <= distanceBoutPortant(dexTireur);
  return {
    difficulte: difficulte ?? 'extreme',
    horsPortee: difficulte === null,
    tresLonguePortee: difficulte === 'extreme',
    boutPortant,
    bonus: boutPortant ? 1 : 0,
    malus: (dansMelee ? 1 : 0) + (couvert ? 1 : 0)
  };
}

/** Crans de difficulté d'un tir, du plus facile au plus dur ; au-delà de `critique`, le tir est impossible. */
const CRANS_DIFFICULTE = Object.freeze(['ordinaire', 'majeure', 'extreme', 'critique']);

/**
 * Tir d'une arme à portée par tranches (`arme.parTranche = { malus, degats }`, arme à foudre de Yith, Manuel du Gardien
 * p. 272 et 295), à la place des paliers généraux : jusqu'à la portée de base, difficulté ordinaire ; chaque tranche de
 * `porteeBase` mètres en plus, entamée, donne `malus` dé(s) malus et retire `degats` points aux dégâts. Bout portant,
 * couvert et tir dans la mêlée comme pour toute arme (p. 100). Bonus et malus s'annulent ; au-delà de deux dés malus nets,
 * on reste à deux et la difficulté monte d'un cran par dé en trop, jusqu'à critique, puis le tir est impossible (règle du
 * tir automatique, p. 101 : le livre ne donne pas de limite de portée à cette arme). Rend
 * `{ difficulte, horsPortee, tresLonguePortee, boutPortant, bonus, malus, tranches, malusDegats }`.
 */
export function preparerTirParTranches({ distance, porteeBase, parTranche, dexTireur, dansMelee = false, couvert = false, bonus = 0, malus = 0 }) {
  const tranches = porteeBase > 0 && distance > porteeBase ? Math.ceil((distance - porteeBase) / porteeBase) : 0;
  const boutPortant = distance <= distanceBoutPortant(dexTireur);
  const totalBonus = Math.max(0, bonus) + (boutPortant ? 1 : 0);
  const totalMalus = Math.max(0, malus) + (dansMelee ? 1 : 0) + (couvert ? 1 : 0) + tranches * (Number(parTranche?.malus) || 0);
  const enTrop = Math.max(0, totalMalus - totalBonus - DES_NETS_MAX);
  const difficulte = CRANS_DIFFICULTE[enTrop] ?? null;
  return {
    difficulte: difficulte ?? 'critique', horsPortee: difficulte === null,
    tresLonguePortee: difficulte === 'extreme' || difficulte === 'critique',
    boutPortant, tranches, malusDegats: tranches * (Number(parTranche?.degats) || 0),
    bonus: totalBonus, malus: totalMalus - enTrop
  };
}

/**
 * Difficulté montée de `crans` crans (dés malus au-delà de deux, tir automatique, Gardien p. 101 et exemple p. 106), `null` au-delà
 * de `critique` : le tir est impossible.
 */
export function difficulteMontee(difficulte, crans = 0) {
  const i = CRANS_DIFFICULTE.indexOf(difficulte);
  if (i < 0) throw new RangeError(`Difficulté inconnue : ${difficulte}`);
  return CRANS_DIFFICULTE[i + Math.max(0, Math.floor(crans))] ?? null;
}

/**
 * Plafond d'une salve en tir automatique (Gardien p. 101 et 410) : compétence (mitraillettes ou mitrailleuses) ÷ 10, arrondi à
 * l'inférieur, jamais moins de 3.
 */
export const plafondSalve = competence => Math.max(3, Math.floor((Number(competence) || 0) / 10));

/**
 * Balles d'une salve ou d'une rafale qui touchent et qui empalent (Gardien p. 102). Test raté : aucune. Réussite : la moitié des
 * balles, arrondie à l'inférieur, une au moins. Réussite extrême : toutes, et la moitié empale (une au moins). Difficulté extrême ou
 * plus : la réussite (déjà extrême) fait toucher toutes les balles, l'empalement n'a lieu que sur un critique. Rend `{ touchent, empalent }`.
 */
export function ballesDeLaSalve({ balles, niveau, difficulte = 'ordinaire' }) {
  const n = Math.max(0, Math.floor(Number(balles) || 0));
  const moitie = Math.max(1, Math.floor(n / 2));
  if (!n || niveau < (DIFFICULTE[difficulte] ?? NIVEAU.ORDINAIRE)) return { touchent: 0, empalent: 0 };
  const difficileExtreme = DIFFICULTE[difficulte] >= NIVEAU.EXTREME;
  if (difficileExtreme) return { touchent: n, empalent: niveau === NIVEAU.CRITIQUE ? moitie : 0 };
  if (niveau >= NIVEAU.EXTREME) return { touchent: n, empalent: moitie };
  return { touchent: moitie, empalent: 0 };
}

/** Difficultés proposées par défaut pour les tranches d'un fusil de chasse : le livre ne les donne pas (p. 406, note 7 p. 408). */
export const DIFFICULTES_TRANCHES = Object.freeze(['ordinaire', 'majeure', 'extreme']);
export const LIBELLE_TRANCHES = Object.freeze(['courte', 'moyenne', 'longue']);

/**
 * Tir d'un fusil de chasse à plombs (`tranches` : [{ portee, des, extreme? }], Gardien p. 406, note 7 p. 408) : la tranche est la
 * première dont la portée couvre la distance ; au-delà de la dernière, le livre ne donne pas de dégâts (hors de portée). La
 * difficulté de chaque tranche n'est pas dans le livre : `difficulte` choisie par le MJ, sinon ordinaire, majeure, extrême dans
 * l'ordre des tranches. Bout portant, mêlée et couvert comme tout tir (p. 100). Difficulté extrême : très longue portée au sens de
 * la p. 404 (dégâts extrêmes sur 01 seulement). Rend `{ difficulte, horsPortee, tresLonguePortee, boutPortant, bonus, malus, tranche, choisie }`.
 */
export function preparerTirFusilDeChasse({ distance, tranches, dexTireur, dansMelee = false, couvert = false, difficulte = null }) {
  const tranche = tranches.findIndex(t => distance <= t.portee);
  const boutPortant = distance <= distanceBoutPortant(dexTireur);
  const choisie = Object.hasOwn(DIFFICULTE, difficulte ?? '') && difficulte !== 'critique';
  const d = choisie ? difficulte : DIFFICULTES_TRANCHES[Math.max(0, tranche)] ?? 'extreme';
  return {
    difficulte: d, horsPortee: tranche < 0, tresLonguePortee: d === 'extreme', boutPortant, tranche, choisie,
    bonus: boutPortant ? 1 : 0, malus: (dansMelee ? 1 : 0) + (couvert ? 1 : 0)
  };
}

/**
 * Risque de fonte d'une arme à charges (`arme.fonte = { auDela, risque }`, arme à foudre : au-delà de 4 charges, 5 % par
 * charge en plus, cumulés ; Manuel du Gardien p. 272 et 295, exemple : 7 charges → 15 %). 0 si l'arme ne fond pas.
 */
export const risqueFonte = ({ fonte, charges }) => (fonte && charges > fonte.auDela ? (charges - fonte.auDela) * fonte.risque : 0);

// ---------------------------------------------------------------------------
// Nature d'un coup et dégâts propres à la cible
// ---------------------------------------------------------------------------

/** Natures d'un coup : celles de l'arme (`arme.natures`) et celles que le MJ ajoute au coup (balles d'argent, torche…). */
export const NATURES = Object.freeze({ feu: 'feu', argent: 'argent', enchantee: 'enchantée', chaleur: 'chaleur', electricite: 'électricité' });

/**
 * Arme à feu au sens des créatures à demi-dégâts (goule, p. 293) et du +50 en DEX (p. 100) : ni arme lancée (compétence Lancer),
 * ni explosion, ni flammes, ni décharge électrique, même quand l'outil les range avec les armes à feu (munitions, portée).
 */
export const estArmeAFeu = arme => arme?.type === 'feu' && arme.competence !== 'Lancer' && !(arme.rayon > 0) && arme.enflamme !== true && arme.etourdit !== true;

/**
 * Natures qui ne font pas d'une arme une arme « physique » pour le polype volant (Manuel du Gardien p. 305 : armes
 * enchantées, attaques de chaleur ou d'électricité). Le feu est compté avec la chaleur : c'est une attaque de chaleur.
 */
export const NATURES_NON_PHYSIQUES = Object.freeze(['enchantee', 'chaleur', 'feu', 'electricite']);

/**
 * Ce que la cible change aux dégâts d'un coup (champs facultatifs du profil ; absents, rien ne change) :
 * - `immuniteSauf` (liste de natures) : immunisée contre toute arme qui n'a aucune de ces natures (loup-garou : feu et
 *   argent, p. 338) ;
 * - `degatsMinimaux` : 'physiques' (polype volant, p. 305 : toute arme sans nature de `NATURES_NON_PHYSIQUES`) ou
 *   'perforantes' (mi-go, p. 303 : toute arme qui empale, balles comprises ; le livre appelle perforantes les armes qui
 *   empalent, p. 92) ;
 * - `reductionFeu` (armes à feu, goule p. 293) ou `reductionPerforantes` (armes qui empalent, momie p. 339) : 'moitie' ;
 * - la protection de la cible, sauf si l'arme l'ignore (`arme.ignoreProtection`, tentacules du polype, p. 305).
 * Rend `{ immunise, minimaux, reduction, armure }` pour `calculerDegats`.
 */
/** Note 2, Table XVII (Gardien p. 408) : arme sans effet du tout au-delà de sa carrure maximale (dégâts compris). */
export const horsCarrure = (arme, cible) =>
  Boolean(arme && cible) && Number.isFinite(arme.carrureMax) && (Number(cible.carrure) || 0) > arme.carrureMax;

export function modificateursCible({ cible, arme, natures = [] }) {
  const immunise = Array.isArray(cible.immuniteSauf) && !cible.immuniteSauf.some(n => natures.includes(n));
  // Une arme qui met le feu (`enflamme`) n'est pas perforante contre la momie (p. 339) ni le mi-go (p. 303), malgré son (E) ;
  // son (E) garde son rôle pour la réussite extrême, et une balle cochée « feu » par le MJ reste perforante.
  const perforante = arme.empalante === true && arme.enflamme !== true;
  const minimaux = cible.degatsMinimaux === 'physiques' ? !natures.some(n => NATURES_NON_PHYSIQUES.includes(n))
    : cible.degatsMinimaux === 'perforantes' ? perforante : false;
  const reduction = (estArmeAFeu(arme) ? cible.reductionFeu ?? null : null) ?? (perforante ? cible.reductionPerforantes ?? null : null);
  return { immunise, minimaux, reduction, armure: arme.ignoreProtection === true ? 0 : Number(cible.armure) || 0 };
}

/**
 * Natures qui changent quelque chose contre cette cible (`modificateursCible`), hors celles que l'arme a déjà : ce que
 * l'écran d'attaque propose au MJ pour ce coup. Vide pour une cible ordinaire : l'écran n'en montre aucune.
 */
export function naturesQuiComptent(cible, arme = null) {
  const utiles = new Set();
  if (cible?.degatsMinimaux === 'physiques') for (const n of NATURES_NON_PHYSIQUES) utiles.add(n);
  for (const n of Array.isArray(cible?.immuniteSauf) ? cible.immuniteSauf : []) utiles.add(n);
  if (cible?.mortParArgent === true) utiles.add('argent');
  for (const n of Array.isArray(arme?.natures) ? arme.natures : []) utiles.delete(n);
  return Object.keys(NATURES).filter(n => utiles.has(n));
}

// ---------------------------------------------------------------------------
// Dés de dégâts
// ---------------------------------------------------------------------------

// « 1D10+2 », « +1D4 », « -1 », « 0 » → termes `{ signe, n, faces }` (faces 0 = constante n), et leur tirage avec `rng` :
// analyse tolérante du module commun (js/core/saisie-commune.js), réexportée pour les imports existants.
export { analyserExpression, lancerExpression };

/** Maximum d'une expression (les dés négatifs comptent à leur minimum). */
export function maxExpression(expression) {
  return analyserExpression(expression).reduce((s, t) => s + t.signe * (t.faces ? (t.signe > 0 ? t.n * t.faces : t.n) : t.n), 0);
}

/** Impact (bonus aux dégâts) et Carrure selon FOR + TAI. */
export function impactEtCarrure(force, taille) {
  const total = (Number(force) || 0) + (Number(taille) || 0);
  if (total <= 64) return { impact: '-2', carrure: -2 };
  if (total <= 84) return { impact: '-1', carrure: -1 };
  if (total <= 124) return { impact: '0', carrure: 0 };
  if (total <= 164) return { impact: '+1D4', carrure: 1 };
  if (total <= 204) return { impact: '+1D6', carrure: 2 };
  const paliers = Math.floor((total - 205) / 80); // 205-284 : +2D6 / +3, puis +1D6 / +1 par tranche de 80
  return { impact: `+${2 + paliers}D6`, carrure: 3 + paliers };
}

/** PV max : (CON + TAI) ÷ 10, arrondi à l'inférieur. */
export const pvMax = (con, taille) => Math.floor(((Number(con) || 0) + (Number(taille) || 0)) / 10);

/**
 * Empalement possible ? Arme empalante ; à très longue portée (seule une réussite Extrême touche), uniquement sur un
 * 01 critique (Manuel du Gardien p. 100). Dans `calculerDegats` (p. 404) : hors très longue portée, une réussite
 * Extrême sur une arme non empalante inflige les dégâts maximaux (+ Impact maximal si applicable) ; à très longue
 * portée, une réussite Extrême hors 01 n'inflige que les dégâts ordinaires.
 */
export const empalementPossible = ({ arme, niveau, tresLonguePortee = false }) =>
  arme.empalante === true && (!tresLonguePortee || niveau === NIVEAU.CRITIQUE);

/**
 * Dégâts d'un coup qui touche. `arme` : `{ des, empalante, aImpact }` (`aImpact` : l'Impact s'ajoute, mêlée et lancer).
 * `charges`, `malusDegats`, `minimaux`, `immunise` : voir l'arme à foudre et `modificateursCible` ; absents, rien ne change.
 * Réussite Extrême (ou Critique) : arme empalante → maximum de l'arme + un jet de l'arme en plus (+ Impact maximal si
 * `aImpact`) ; arme non empalante → maximum de l'arme + Impact maximal. Puis réduction propre à la cible
 * (`reduction` : 'moitie' pour une créature à demi-dégâts, appliquée avant l'armure, arrondi à l'inférieur), puis armure.
 * `tresLonguePortee` : le tir est à très longue portée (voir `empalementPossible`) : une réussite Extrême qui n'y est
 * pas un critique (01) n'est pas extrême, elle inflige les dégâts ordinaires (Manuel du Gardien p. 404 et p. 100).
 * `lancer(expression)` est injecté (tests) ; par défaut `lancerExpression` avec `rng`.
 */
export function calculerDegats({ arme, impact = '0', niveau, armure = 0, reduction = null, tresLonguePortee = false,
  charges = 1, malusDegats = 0, diviseur = 1, minimaux = false, immunise = false, lancer = null, rng = Math.random }) {
  const jette = lancer || (e => lancerExpression(e, rng));
  const avecImpact = arme.aImpact === true && impact && impact !== '0';
  // « Imp/2 » (Table XVII, p. 405) : le livre ne dit pas comment diviser ; le jet d'Impact (ou son maximum, son minimum) est divisé par
  // deux, arrondi vers zéro (choix de l'outil, signalé au MJ).
  const partImpact = v => (arme.impactMoitie === true ? Math.trunc(v / 2) : v);
  // Arme à charges (arme à foudre, p. 295) : les dés de l'arme comptent une fois par charge (trois charges : 3D10).
  const desArme = charges > 1 ? multiplierExpression(arme.des, charges) : arme.des;
  // Gardien p. 404 : à très longue portée, seuls les dégâts d'un critique (01) sont extrêmes.
  const extreme = niveau >= NIVEAU.EXTREME && !(tresLonguePortee && niveau === NIVEAU.EXTREME);
  // Cible immunisée (loup-garou, p. 338) : aucun dégât, aucun dé. Dégâts minimaux (polype p. 305, mi-go p. 303) : le livre ne dit
  // rien de la réussite extrême ; la limite vaut pour le coup entier : minimum de l'arme (et de l'Impact), sans empalement.
  if (immunise) return { total: 0, brut: 0, reduit: 0, extreme, empale: false, immunise: true, minimaux: false, arme: 0, impact: 0, empalement: 0, malusDegats: 0 };
  let brut, detail;
  if (minimaux) {
    const armeMin = minExpression(desArme);
    const impactMin = avecImpact ? partImpact(minExpression(impact)) : 0;
    brut = armeMin + impactMin;
    detail = { arme: armeMin, impact: impactMin, empalement: 0 };
  } else if (!extreme) {
    const armeJet = jette(desArme, 'arme');
    const impactJet = avecImpact ? partImpact(jette(impact, 'impact')) : 0;
    brut = armeJet + impactJet;
    detail = { arme: armeJet, impact: impactJet, empalement: 0 };
  } else {
    // Fusil de chasse à courte portée (note 7, p. 408) : une réussite extrême inflige un nombre fixe de points (`arme.degatsExtremes`).
    const armeMax = Number.isFinite(arme.degatsExtremes) ? arme.degatsExtremes : maxExpression(desArme);
    const impactMax = avecImpact ? partImpact(maxExpression(impact)) : 0;
    const empale = empalementPossible({ arme, niveau, tresLonguePortee });
    const empalement = empale ? jette(desArme, 'empalement') : 0;
    brut = armeMax + impactMax + empalement;
    detail = { arme: armeMax, impact: impactMax, empalement };
  }
  // Arme à foudre au-delà de sa portée de base : −3 par tranche (p. 272), avant la réduction et la protection.
  brut = Math.max(0, brut - (Number(malusDegats) || 0));
  // Explosion (p. 404) : les dégâts du rayon nominal, divisés par 2 dans un rayon doublé, par 4 dans un rayon triplé (arrondi à l'inférieur : choix de l'outil).
  if (diviseur > 1) brut = Math.floor(brut / diviseur);
  const reduit = reduction === 'moitie' ? Math.floor(brut / 2) : brut;
  const total = Math.max(0, reduit - (Number(armure) || 0));
  const empale = !minimaux && extreme && empalementPossible({ arme, niveau, tresLonguePortee });
  return { total, brut, reduit, extreme, empale, immunise: false, minimaux, malusDegats: Number(malusDegats) || 0, diviseur: diviseur > 1 ? diviseur : 1, ...detail };
}

/** Minimum d'une expression (les dés négatifs comptent à leur maximum). */
export function minExpression(expression) {
  return analyserExpression(expression).reduce((s, t) => s + t.signe * (t.faces ? (t.signe > 0 ? t.n : t.n * t.faces) : t.n), 0);
}

/** Expression répétée `fois` fois : « 1D10 » × 3 → « 3D10 », « 1D6+2 » × 2 → « 2D6+4 ». */
export function multiplierExpression(expression, fois) {
  return analyserExpression(expression).map((t, i) => `${t.signe < 0 ? '-' : i ? '+' : ''}${t.faces ? `${t.n * fois}D${t.faces}` : t.n * fois}`).join('') || '0';
}

// ---------------------------------------------------------------------------
// Blessures, état Mourant, mort
// ---------------------------------------------------------------------------

/** Blessure grave : un seul coup qui retire au moins la moitié des PV max. */
export const estBlessureGrave = (degats, max) => degats > 0 && 2 * degats >= max;

/**
 * Applique un coup à `{ pv, pvMax, blessureGrave, etat }` (`etat` : 'actif' | 'inconscient' | 'mourant' | 'mort').
 * - Coup strictement supérieur aux PV max → mort immédiate ; égal aux PV max : blessure grave et 0 PV, donc mourant
 *   (Manuel du Gardien p. 107).
 * - Blessure grave → `jetCON` requis (échec : inconscient), mais seulement tant que le personnage est encore actif :
 *   à 0 PV il sombre déjà dans l'inconscience, et un déjà-inconscient ne repasse pas ce test (p. 107-108).
 * - 0 PV avec blessure grave (celle-ci ou une précédente) → mourant ; 0 PV sans → inconscient
 *   (Manuel du Gardien p. 107-108).
 * - PNJ et créatures suivent la même règle : à 0 PV, inconscients ou mourants, pas morts (le livre ne prévoit aucune
 *   exception, p. 107 ; p. 284 : seul un test de Premiers soins ou de Médecine fixe l'état d'une créature).
 * Rend le nouvel état et les jets à faire.
 */
export function appliquerBlessure(cible, degats) {
  const max = cible.pvMax;
  if (cible.etat === 'mort') return { ...cible, grave: false, mortImmediate: false, jetCON: false };
  if (degats > max) return { ...cible, pv: 0, etat: 'mort', grave: true, mortImmediate: true, jetCON: false };
  const grave = estBlessureGrave(degats, max);
  const pv = Math.max(0, cible.pv - degats);
  const blessureGrave = cible.blessureGrave || grave;
  let etat = cible.etat || 'actif';
  if (pv === 0) etat = blessureGrave ? 'mourant' : 'inconscient';
  return { ...cible, pv, blessureGrave, etat, grave, mortImmediate: false, jetCON: grave && etat === 'actif' };
}

/** Jet de CON après une blessure grave : échec → inconscient (un mourant reste mourant). */
export function suiteJetConBlessure(cible, niveauCON) {
  if (estReussite(niveauCON) || cible.etat === 'mourant' || cible.etat === 'mort') return { ...cible };
  return { ...cible, etat: 'inconscient' };
}

/** Mourant : jet de CON à chaque round jusqu'à stabilisation ; échec → mort. */
export function suiteJetConMourant(cible, niveauCON) {
  if (cible.etat !== 'mourant') return { ...cible };
  return estReussite(niveauCON) ? { ...cible } : { ...cible, etat: 'mort' };
}

// ---------------------------------------------------------------------------
// Santé mentale
// ---------------------------------------------------------------------------

/** « 1/1D6 » → `{ reussite: '1', echec: '1D6' }`. */
export function analyserCoutSan(cout) {
  const [reussite, echec] = String(cout).split('/').map(s => s.trim());
  if (!echec) throw new RangeError(`Coût de SAN invalide : ${cout}`);
  return { reussite, echec };
}

/**
 * Perte de SAN d'un jet de SAN : réussite → partie gauche, échec → partie droite, maladresse → maximum de la partie
 * droite (Manuel du Gardien p. 79 et p. 138).
 */
export function perteSan({ cout, niveau, lancer = null, rng = Math.random }) {
  const jette = lancer || (e => lancerExpression(e, rng));
  const { reussite, echec } = analyserCoutSan(cout);
  if (estReussite(niveau)) return Math.max(0, jette(reussite));
  if (niveau === NIVEAU.MALADRESSE) return Math.max(0, maxExpression(echec));
  return Math.max(0, jette(echec));
}

/** Journée de SAN : SAN au début de la journée et cumul des pertes. */
export const nouvelleJourneeSan = san => ({ sanDebut: san, perteJour: 0, persistanteDeclenchee: false });

/**
 * Applique une perte de SAN. Folie temporaire possible si ≥ 5 points d'un coup (il reste le jet d'INT : une réussite
 * rend fou, voir `foliePassagere` ; la phase passagère n'est que la première phase commune aux folies temporaire et
 * persistante, p. 140-141). Folie persistante (Manuel du Gardien p. 140) : le cumul des pertes de la journée,
 * perte en cours comprise, atteint 1/5 de la SAN « actuelle », celle d'avant cette perte (décision du MJ : le livre
 * ne dit pas à quel moment la mesurer). Le livre n'arrondit pas ce cinquième ; on prend l'arrondi à l'inférieur, au
 * moins 1 point. Une seule fois par journée. Folie permanente à 0.
 */
export function appliquerPerteSan({ san, journee }, perte) {
  const j = journee || nouvelleJourneeSan(san);
  const sanApres = Math.max(0, san - perte);
  const perteJour = j.perteJour + perte;
  const atteint = perte > 0 && perteJour >= Math.max(1, Math.floor(san / 5));
  const persistante = atteint && !j.persistanteDeclenchee;
  return {
    san: sanApres,
    journee: { ...j, perteJour, persistanteDeclenchee: j.persistanteDeclenchee || atteint },
    jetIntRequis: perte >= 5,
    persistante,
    permanente: sanApres === 0
  };
}

/**
 * Folie temporaire (Manuel du Gardien p. 140-141) : ≥ 5 points perdus d'un coup ET réussite au jet d'INT
 * (l'investigateur comprend ce qu'il a vu). Le guide se contredit sur le sens du jet d'INT ; on suit le livre de base.
 */
export const foliePassagere = ({ perte, niveauINT }) => perte >= 5 && estReussite(niveauINT);

// ---------------------------------------------------------------------------
// Chance et test redoublé
// ---------------------------------------------------------------------------

/** Types de test pour les interdits. */
export const TYPE_TEST = Object.freeze({
  COMPETENCE: 'competence', CARACTERISTIQUE: 'caracteristique', COMBAT: 'combat', SAN: 'san', CHANCE: 'chance',
  DEGATS: 'degats', PERTE_SAN: 'perte-san', POURSUITE: 'poursuite', OPPOSE: 'oppose'
});

/** Dépense de Chance interdite (guide) : maladresse, SAN, Chance, dégâts ; plus la perte de SAN (livre). */
export const CHANCE_INTERDITE = Object.freeze([TYPE_TEST.SAN, TYPE_TEST.CHANCE, TYPE_TEST.DEGATS, TYPE_TEST.PERTE_SAN]);

/**
 * Peut-on dépenser de la Chance pour réussir ? 1 point par point manquant pour atteindre le seuil visé
 * (`difficulte`, ordinaire par défaut). Interdit sur maladresse, sur les types interdits et, par défaut, sur un test
 * redoublé (Manuel du Gardien p. 87 ; option `chanceSurRedouble`, non utilisée).
 */
export function depenseChance({ jet, valeur, difficulte = 'ordinaire', niveau, chance, typeTest = TYPE_TEST.COMPETENCE,
  redouble = false, chanceSurRedouble = false }) {
  if (niveau === NIVEAU.MALADRESSE) return { autorise: false, raison: 'Impossible après une maladresse.' };
  if (CHANCE_INTERDITE.includes(typeTest)) return { autorise: false, raison: `Chance interdite sur un test de ${typeTest}.` };
  if (redouble && !chanceSurRedouble) return { autorise: false, raison: 'Chance interdite sur un test redoublé.' };
  const seuil = seuilDeDifficulte(valeur, difficulte);
  if (jet <= seuil) return { autorise: false, raison: 'Le test est déjà réussi.' };
  const cout = jet - seuil;
  if (cout > chance) return { autorise: false, raison: `Il faudrait ${cout} points de Chance (${chance} disponibles).`, cout };
  return { autorise: true, cout, nouveauJet: seuil, chanceRestante: chance - cout };
}

/** Test redoublé interdit (guide) : combat, SAN, Chance, poursuite, test opposé ; plus les dégâts et la perte de SAN. */
export const REDOUBLEMENT_INTERDIT = Object.freeze([TYPE_TEST.COMBAT, TYPE_TEST.SAN, TYPE_TEST.CHANCE, TYPE_TEST.POURSUITE,
  TYPE_TEST.OPPOSE, TYPE_TEST.DEGATS, TYPE_TEST.PERTE_SAN]);

/**
 * Peut-on redoubler ? Seulement après un échec (pas une maladresse), une seule fois, hors types interdits, et pas si de
 * la Chance a été dépensée sur ce test.
 */
export function peutRedoubler({ niveau, typeTest = TYPE_TEST.COMPETENCE, dejaRedouble = false, chanceDepensee = false }) {
  if (REDOUBLEMENT_INTERDIT.includes(typeTest)) return { autorise: false, raison: `Redoublement interdit sur un test de ${typeTest}.` };
  if (dejaRedouble) return { autorise: false, raison: 'Un test ne se redouble qu’une fois.' };
  if (chanceDepensee) return { autorise: false, raison: 'De la Chance a été dépensée sur ce test.' };
  if (niveau === NIVEAU.MALADRESSE) return { autorise: false, raison: 'Impossible après une maladresse.' };
  if (niveau !== NIVEAU.ECHEC) return { autorise: false, raison: 'Seul un échec se redouble.' };
  return { autorise: true };
}

// ---------------------------------------------------------------------------
// Magie : Points de magie et opposition de POU (Manuel du Gardien p. 162-163, 227)
// ---------------------------------------------------------------------------

/** Maximum de points de magie : POU ÷ 5, arrondi à l'inférieur (Gardien p. 162). */
export const pmMax = pou => Math.floor(Math.max(0, Number(pou) || 0) / 5);

/** Régénération horaire de PM : 1 par heure, 2 si POU > 100, 3 si POU > 200, et ainsi de suite (Gardien p. 162). */
export function tauxRegenerationPm(pou) {
  const v = Math.max(0, Math.floor(Number(pou) || 0));
  return v > 100 ? 1 + Math.floor((v - 1) / 100) : 1;
}

/**
 * Récupération de PM après `heures` écoulées (Gardien p. 162-163) : jamais au-delà du maximum (`pmMax`), sans jamais
 * rogner un surplus déjà au-dessus du maximum.
 */
export function recupererPm({ pm, pmMax: max, pou, heures }) {
  const courant = Math.max(0, Math.floor(Number(pm) || 0));
  const plafond = Math.max(0, Math.floor(Number(max) || 0));
  const h = Number(heures);
  if (!(h > 0) || courant >= plafond) return courant;
  return Math.min(plafond, courant + Math.floor(h * tauxRegenerationPm(pou)));
}

/**
 * Dépense de `cout` PM depuis `pm` disponibles (Gardien p. 162-163) : à 0 PM, tout excédent est retiré des PV,
 * 1 pour 1. Rend `{ pm, prisSurPm, debordementPV }`.
 */
export function depensePm({ pm, cout }) {
  const dispo = Math.max(0, Math.floor(Number(pm) || 0));
  const c = Math.max(0, Math.floor(Number(cout) || 0));
  const prisSurPm = Math.min(dispo, c);
  return { pm: dispo - prisSurPm, prisSurPm, debordementPV: c - prisSurPm };
}

/** Écart de POU à partir duquel la valeur la plus élevée l'emporte automatiquement sans jet (Gardien p. 227). */
export const ECART_POU_AUTO = 100;

/** Issues au choix du Gardien en cas d'égalité parfaite sur une opposition magique de POU (Gardien p. 227). */
export const ISSUES_EGALITE_POU = Object.freeze([
  Object.freeze({ id: 'a', libelle: 'La cible est affectée (le lanceur l’emporte)', relance: false }),
  Object.freeze({ id: 'b', libelle: 'Le lanceur est affecté (la cible l’emporte)', relance: false }),
  Object.freeze({ id: 'deux', libelle: 'Les deux sont affectés (Gardien p. 227)', relance: false }),
  Object.freeze({ id: 'rien', libelle: 'Rien ne se passe', relance: false })
]);

/** Écart de POU ≥ 100 : rend `'a'` si A domine, `'b'` si B domine, `null` s'il faut jeter les dés (Gardien p. 227). */
export function ecartPouAutomatique(pouA, pouB) {
  const a = Number(pouA) || 0, b = Number(pouB) || 0;
  if (a - b >= ECART_POU_AUTO) return 'a';
  if (b - a >= ECART_POU_AUTO) return 'b';
  return null;
}

/**
 * Résolution d'une opposition magique de POU (Gardien p. 227) : écart ≥ 100 → victoire automatique ; sinon meilleur
 * niveau, égalité → POU le plus haut, encore égal → choix du Gardien (`ISSUES_EGALITE_POU`).
 */
export function resoudreOppositionPou(a, b) {
  const auto = ecartPouAutomatique(a.valeur, b.valeur);
  if (auto) return { vainqueur: auto, auto: true, egalite: false, aucun: false, issues: [] };
  const r = testOppose(a, b);
  return {
    vainqueur: r === 'a' || r === 'b' ? r : null,
    auto: false,
    egalite: r === 'egalite',
    aucun: r === 'aucun',
    issues: r === 'egalite' ? ISSUES_EGALITE_POU : []
  };
}

/** Difficulté contre une valeur adverse passive (Gardien p. 75 ; exemple Poing de Yog-Sothoth p. 260). */
export function difficulteContreValeur(valeur) {
  const v = Number(valeur) || 0;
  if (v >= 90) return 'extreme';
  if (v >= 50) return 'majeure';
  return 'ordinaire';
}
