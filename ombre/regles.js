/**
 * Règles de L'Ombre du Seigneur Démon (moteur pur).
 * Module autonome et pur : aucun module externe requis, aucun accès au DOM, aucun hasard —
 * les dés (d20, d6) sont toujours passés en paramètre par l'appelant.
 *
 * Source : L'Ombre du Seigneur Démon, livre de base (LDB), qui fait foi. Les commentaires citent
 * la page imprimée du livre (page du PDF = page imprimée + 2 pour les livres reliés).
 */

// ---------------------------------------------------------------------------
// Attributs et jets (p. 31-33)
// ---------------------------------------------------------------------------

/** Les quatre attributs (p. 33). */
export const ATTRIBUTS = Object.freeze(['force', 'agilite', 'intellect', 'volonte']);

/** Modificateur d'attribut = valeur − 10 (p. 33). */
export function modificateur(valeur) {
  return (Number(valeur) || 0) - 10;
}

/**
 * Avantages et désavantages s'annulent un pour un (p. 32).
 * Retourne le solde net `{ avantages, desavantages }`.
 */
export function netAvantages(avantages = 0, desavantages = 0) {
  const a = Number(avantages) || 0;
  const d = Number(desavantages) || 0;
  if (a > d) return { avantages: a - d, desavantages: 0 };
  if (d > a) return { avantages: 0, desavantages: d - a };
  return { avantages: 0, desavantages: 0 };
}

/** Un d6 lisible : entier de 1 à 6 (une case vide ou illisible compte comme un dé manquant). */
function estD6(v) {
  if (v === null || v === undefined || v === '') return false;
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 6;
}

/**
 * Résout un jet de d20 (p. 31-33).
 * - test : `d20 + modificateur + bonus ≥ seuil` (seuil 10 par défaut, p. 31) ;
 * - attaque : même jet contre le `seuil` donné (Défense ou attribut de la cible, p. 31) ;
 * - avantages/désavantages : un d6 chacun, ils s'annulent un pour un, on ajoute (ou retranche)
 *   le meilleur d6 restant (p. 32) ;
 * - « Jet d'attaque 20+ » : total ≥ 20 ET total ≥ seuil + 5 (p. 114, p. 217) ;
 * - jet incomplet (d20 absent ou moins de d6 que de dés nets) : `complet` false, `total` et
 *   `reussi` null, `desManquants` compte les d6 manquants ;
 * - `echecAuto` : total calculé mais `reussi` et `jet20Plus` false.
 */
export function resoudreJet({ d20 = null, modificateur: mod = 0, bonus = 0, avantages = 0, desavantages = 0, d6 = [], seuil = 10, echecAuto = false } = {}) {
  const net = netAvantages(avantages, desavantages); // p. 32 : annulation un pour un
  const nbDes = Math.max(net.avantages, net.desavantages); // chaque dé net est un d6 (p. 32)
  const brut = Array.isArray(d6) ? d6 : (d6 === null || d6 === undefined ? [] : [d6]);
  // seuls les d6 lisibles (1 à 6) comptent, et pas plus que de dés nets (p. 32)
  const des = brut.filter(estD6).map(Number).slice(0, nbDes);
  const desManquants = Math.max(0, nbDes - des.length);
  const d20Valide = d20 !== null && d20 !== undefined && d20 !== '' && Number.isInteger(Number(d20)) && Number(d20) >= 1 && Number(d20) <= 20;
  const complet = d20Valide && desManquants === 0;
  const meilleurD6 = des.length > 0 ? Math.max(...des) : null; // on garde le meilleur d6 (p. 32)
  let total = null;
  if (complet) {
    const base = Number(d20) + (Number(mod) || 0) + (Number(bonus) || 0); // bonus fixes cumulés (p. 32)
    if (net.avantages > 0) total = base + meilleurD6;
    else if (net.desavantages > 0) total = base - meilleurD6;
    else total = base;
  }
  const s = Number(seuil) || 0;
  let reussi = null;
  let jet20Plus = null;
  if (complet) {
    reussi = echecAuto ? false : total >= s; // seuil atteint = succès (p. 31)
    jet20Plus = echecAuto ? false : (total >= 20 && total >= s + 5); // « Jet d'attaque 20+ » (p. 114, p. 217)
  }
  return {
    d20: d20Valide ? Number(d20) : null,
    seuil: s,
    net,
    meilleurD6,
    desManquants,
    complet,
    total,
    reussi,
    jet20Plus
  };
}

// ---------------------------------------------------------------------------
// Afflictions (p. 41-42)
// ---------------------------------------------------------------------------

const A = (id, libelle, page) => Object.freeze({ id, libelle, page });

/** Les 19 afflictions (p. 41-42). */
export const AFFLICTIONS = Object.freeze({
  affaibli: A('affaibli', 'Affaibli', 41),
  assourdi: A('assourdi', 'Assourdi', 41),
  'a-terre': A('a-terre', 'À terre', 41),
  aveugle: A('aveugle', 'Aveuglé', 41),
  charme: A('charme', 'Charmé', 41),
  contraint: A('contraint', 'Contraint', 41),
  effraye: A('effraye', 'Effrayé', 41),
  etourdi: A('etourdi', 'Étourdi', 41),
  saisi: A('saisi', 'Saisi', 42),
  stupefait: A('stupefait', 'Stupéfait', 42),
  empoisonne: A('empoisonne', 'Empoisonné', 41),
  endormi: A('endormi', 'Endormi', 41),
  fatigue: A('fatigue', 'Fatigué', 41),
  immobilise: A('immobilise', 'Immobilisé', 41),
  inconscient: A('inconscient', 'Inconscient', 41),
  malade: A('malade', 'Malade', 42),
  ralenti: A('ralenti', 'Ralenti', 42),
  surpris: A('surpris', 'Surpris', 42),
  vulnerable: A('vulnerable', 'Vulnérable', 42)
});

/** Normalise une liste d'afflictions : absente = vide ; une même affliction ne se cumule pas (p. 41-42). */
function listeAfflictions(afflictions) {
  if (!Array.isArray(afflictions)) return [];
  const l = new Set(afflictions);
  if (l.has('endormi')) { l.add('a-terre'); l.add('inconscient'); } // endormi = à terre et inconscient (p. 41)
  return [...l];
}

/**
 * Nombre de désavantages imposés par les afflictions (p. 41-42).
 * `options` : `{ sourceEnVue, type, attribut }` — `type` 'test' ou 'attaque', `attribut` parmi
 * les quatre attributs (ou 'perception').
 */
export function desavantagesDesAfflictions(afflictions, { sourceEnVue = false, type = null, attribut = null } = {}) {
  let n = 0;
  for (const id of listeAfflictions(afflictions)) {
    if (id === 'affaibli' || id === 'empoisonne' || id === 'fatigue' || id === 'malade') n += 1; // 1 désavantage chacun (p. 41-42)
    else if (id === 'effraye') n += sourceEnVue ? 3 : 1; // 3 désavantages quand la source est en vue (p. 41)
    else if (id === 'a-terre' && type === 'test' && (attribut === 'force' || attribut === 'agilite')) n += 1; // à terre : tests de Force/Agilité seulement (p. 41)
  }
  return n;
}

/**
 * Échec automatique du test (p. 41-42) : inconscient, endormi, stupéfait, surpris ;
 * vulnérable sauf test de Perception ; aveuglé pour la Perception qui dépend de la vue,
 * assourdi pour la Perception qui sert à écouter (`sens` : 'vue' ou 'ouie').
 */
export function echecAutomatique(afflictions, { attribut = null, sens = null } = {}) {
  const l = listeAfflictions(afflictions);
  if (l.some(id => id === 'inconscient' || id === 'endormi' || id === 'stupefait' || id === 'surpris')) return true;
  if (l.includes('vulnerable') && attribut !== 'perception') return true;
  if (attribut === 'perception' && sens === 'vue' && l.includes('aveugle')) return true; // p. 41
  if (attribut === 'perception' && sens === 'ouie' && l.includes('assourdi')) return true; // p. 41
  return false;
}

/** Afflictions qui empêchent toute action (p. 41-42). */
const NE_PEUT_PAS_AGIR = Object.freeze(['etourdi', 'inconscient', 'endormi', 'stupefait', 'surpris', 'vulnerable', 'contraint']);

/** Afflictions qui empêchent le déplacement (p. 41-42). */
const NE_PEUT_PAS_SE_DEPLACER = Object.freeze(['inconscient', 'endormi', 'stupefait', 'surpris', 'contraint', 'immobilise']);

/** La créature peut-elle agir (p. 41-42) ? */
export function peutAgir(afflictions = []) {
  const l = listeAfflictions(afflictions);
  return !l.some(id => NE_PEUT_PAS_AGIR.includes(id));
}

/** La créature peut-elle se déplacer (p. 41-42) ? Étourdi : aucune action, mais le déplacement reste. */
export function peutSeDeplacer(afflictions = []) {
  const l = listeAfflictions(afflictions);
  return !l.some(id => NE_PEUT_PAS_SE_DEPLACER.includes(id));
}

/** Défense effective (p. 41-42) : 5 si inconscient, endormi ou vulnérable, sinon la Défense. */
export function defenseEffective(defense, afflictions = []) {
  const l = listeAfflictions(afflictions);
  if (l.some(id => id === 'inconscient' || id === 'endormi' || id === 'vulnerable')) return 5;
  return Number(defense) || 0;
}

/**
 * Avantages/désavantages des attaques portées CONTRE une créature affligée (p. 41-42).
 * `options` : `{ aPortee, contre }` — `aPortee` true si l'attaquant peut atteindre la créature
 * (elle est à son allonge), `contre` vaut 'defense' ou l'attribut visé.
 */
export function avantagesContre(afflictions, { aPortee = false, contre = 'defense' } = {}) {
  const res = { avantages: 0, desavantages: 0 };
  for (const id of listeAfflictions(afflictions)) {
    if (id === 'a-terre') {
      // à terre (p. 41) : 1 avantage pour qui peut l'atteindre ; hors de portée, 1 désavantage
      // aux jets d'attaque contre sa Défense
      if (aPortee) res.avantages += 1;
      else if (contre === 'defense') res.desavantages += 1;
    } else if (id === 'aveugle' && (contre === 'agilite' || contre === 'defense')) {
      res.avantages += 1; // aveuglé : 1 avantage contre son Agilité ou sa Défense (p. 41)
    } else if (id === 'immobilise' || id === 'stupefait') {
      res.avantages += 1; // immobilisé, stupéfait : 1 avantage aux attaques contre (p. 41-42)
    }
  }
  return res;
}

/**
 * Vitesse effective (p. 41-42) : immobilisé 0 ; aveuglé 2 au plus (sauf vitesse normale
 * inférieure) ; ralenti moitié et sans bonus ; sinon vitesse + `options.bonus`.
 */
export function vitesseEffective(vitesse, afflictions = [], { bonus = 0 } = {}) {
  const l = listeAfflictions(afflictions);
  if (l.includes('immobilise')) return 0; // Vitesse 0 (p. 42)
  const v = Number(vitesse) || 0;
  let res = l.includes('ralenti') ? Math.floor(v / 2) : v + (Number(bonus) || 0); // ralenti : moitié, sans bonus (p. 42)
  if (l.includes('aveugle')) res = Math.min(res, Math.min(2, v)); // aveuglé : 2, sauf vitesse normale inférieure (p. 41)
  return Math.max(0, res);
}

/** Ralenti n'autorise que les tours lents (p. 42). */
export function toursLentsSeulement(afflictions = []) {
  return listeAfflictions(afflictions).includes('ralenti');
}

// ---------------------------------------------------------------------------
// Santé, dégâts, mort (p. 34, 39-40)
// ---------------------------------------------------------------------------

/**
 * État de santé (p. 34, 40) : blessé quand dégâts > 0 et 2 × dégâts ≥ Santé ;
 * neutralisé quand dégâts = Santé.
 */
export function etatSante({ sante = 0, degats = 0 } = {}) {
  const s = Number(sante) || 0;
  const d = Number(degats) || 0;
  return {
    blesse: d > 0 && 2 * d >= s,
    neutralise: s > 0 && d >= s
  };
}

/** Vitesse de guérison = quart de la Santé, minimum 1 (p. 34). */
export function vitesseGuerison(sante) {
  return Math.max(1, Math.floor((Number(sante) || 0) / 4));
}

/** Demi-dégâts arrondis à l'inférieur (p. 39, nuée p. 217). */
export function demiDegats(montant) {
  return Math.floor((Number(montant) || 0) / 2);
}

/**
 * Applique des dégâts à une cible (p. 34, 39-40, 217).
 * - les dégâts s'additionnent, plafonnés à la Santé (excès ignoré, p. 39) ;
 * - une seule source ≥ Santé tue (`causeMort: 'source-unique'`, p. 39) ;
 * - dégâts reçus alors que déjà neutralisé : mort (`'deja-neutralise'`, p. 40) ;
 * - neutralisé (dégâts = Santé) : à terre ; PNJ mort par défaut (`'pnj-neutralise'`), sauf
 *   `pnjSurvit` (inconscient 1d3 h, décision du MJ p. 217) ; PJ « hors de combat » ;
 * - Corruption ≥ 9 : mort dès la neutralisation (`'corruption'`, p. 36).
 */
export function appliquerDegats({ sante = 0, degats = 0, montant = 0, pj = false, pnjSurvit = false, corruption = 0 } = {}) {
  const s = Number(sante) || 0;
  if (!(s > 0)) throw new RangeError(`Santé absente ou nulle : ${sante}`);
  const avant = Math.max(0, Number(degats) || 0);
  const m = Math.max(0, Number(montant) || 0); // un soin n'est pas un montant de dégâts négatif
  const nouveau = Math.min(s, avant + m); // dégâts cumulés, plafonnés à la Santé (p. 39)
  let mort = false;
  let causeMort = null;
  if (m > 0 && m >= s) {
    mort = true;
    causeMort = 'source-unique'; // une seule source ≥ Santé tue (p. 39)
  } else if (s > 0 && avant >= s && m > 0) {
    mort = true;
    causeMort = 'deja-neutralise'; // dégâts reçus déjà neutralisé : mort (p. 40)
  }
  const neutralise = s > 0 && nouveau >= s;
  let aTerre = false;
  let horsDeCombat = false;
  let inconscient1d3h = false;
  if (neutralise && avant < s) {
    // la neutralisation se produit maintenant (un appel sans nouveaux dégâts ne la rejoue pas)
    aTerre = true; // la créature tombe à terre (p. 40)
    if (!mort && Number(corruption) >= 9) {
      mort = true;
      causeMort = 'corruption'; // Corruption 9+ : mort dès la neutralisation (p. 36)
    } else if (!mort) {
      if (pj) horsDeCombat = true; // PJ : hors de combat (p. 40, p. 217)
      else if (pnjSurvit) inconscient1d3h = true; // PNJ épargné : inconscient 1d3 h (p. 40)
      else {
        mort = true;
        causeMort = 'pnj-neutralise'; // PNJ neutralisé : mort par défaut (p. 40, p. 217)
      }
    }
  }
  const etat = etatSante({ sante: s, degats: nouveau });
  return {
    degats: nouveau,
    blesse: etat.blesse,
    neutralise,
    aTerre,
    mort,
    causeMort,
    horsDeCombat,
    inconscient1d3h
  };
}

/**
 * Jet de destinée (1d6) en fin de round (p. 40), avec −1 au d6 pour une Corruption de 7 ou plus,
 * lu à la lettre (p. 36, arbitrage du MJ du 04/12).
 * - hors de combat : 1 agonise ; 6 soigne 1 et affaibli 1 min ; sinon rien, et après trois
 *   rounds sans résultat : inconscient 1d3 h, soigne 1 et affaibli 1 min ;
 * - agonise : 1 mort ; 6 retour hors de combat ; sinon toujours agonise.
 */
export function jetDestinee({ etat = 'hors-de-combat', d6 = null, roundsHorsDeCombat = 0, corruption = 0 } = {}) {
  if (etat !== 'hors-de-combat' && etat !== 'agonise') throw new RangeError(`Jet de destinée sans objet pour l'état « ${etat} »`);
  if (!estD6(d6)) return { etat, incomplet: true, soin: 0, affaibli1min: false, inconscient1d3h: false, roundsHorsDeCombat: Number(roundsHorsDeCombat) || 0 };
  const eff = Number(d6) - effetsCorruption(corruption).malusDestinee;
  const base = { soin: 0, affaibli1min: false, inconscient1d3h: false, roundsHorsDeCombat: 0 };
  if (etat === 'agonise') {
    if (eff <= 1) return { etat: 'mort', ...base }; // 1 : mort (p. 40) ; 0 avec le malus de Corruption
    if (eff === 6) return { etat: 'hors-de-combat', ...base }; // 6 : retour hors de combat (p. 40)
    return { etat: 'agonise', ...base };
  }
  // hors de combat (p. 40)
  if (eff <= 1) return { etat: 'agonise', ...base }; // 1 : agonise ; 0 avec le malus de Corruption
  if (eff === 6) return { etat: 'retabli', soin: 1, affaibli1min: true, inconscient1d3h: false, roundsHorsDeCombat: 0 }; // 6 : soigne 1, affaibli 1 min
  if ((Number(roundsHorsDeCombat) || 0) >= 2) {
    // trois rounds hors de combat sans résultat : inconscient 1d3 h, puis soigne 1 et affaibli 1 min (p. 40)
    return { etat: 'inconscient', soin: 1, affaibli1min: true, inconscient1d3h: true, roundsHorsDeCombat: 0 };
  }
  return { etat: 'hors-de-combat', soin: 0, affaibli1min: false, inconscient1d3h: false, roundsHorsDeCombat: (Number(roundsHorsDeCombat) || 0) + 1 };
}

// ---------------------------------------------------------------------------
// Corruption (p. 36)
// ---------------------------------------------------------------------------

/**
 * Effets de la Corruption par palier (p. 36) : 4-6 désavantage social ; 7-8 −1 aux jets de
 * destinée ; 9+ mort définitive dès la neutralisation.
 */
export function effetsCorruption(corruption = 0) {
  const c = Number(corruption) || 0;
  if (c >= 9) return { desavantageSocial: true, malusDestinee: 1, mortSiNeutralise: true };
  if (c >= 7) return { desavantageSocial: true, malusDestinee: 1, mortSiNeutralise: false };
  if (c >= 4) return { desavantageSocial: true, malusDestinee: 0, mortSiNeutralise: false };
  return { desavantageSocial: false, malusDestinee: 0, mortSiNeutralise: false };
}

/** Marque des ténèbres quand le d20 est inférieur à la nouvelle Corruption (p. 36). */
export function declencheMarque(d20, nouvelleCorruption) {
  return (Number(d20) || 0) < (Number(nouvelleCorruption) || 0);
}

// ---------------------------------------------------------------------------
// Folie (p. 35)
// ---------------------------------------------------------------------------

/**
 * Gain de Folie (p. 35) : la Folie est plafonnée à la Volonté ; un gain rend effrayé autant de
 * rounds que la nouvelle Folie — déjà effrayé, test de Volonté ou stupéfait 1 round ; au
 * plafond (Folie = Volonté), le personnage devient fou (`fou`) et l'effroi du gain est perdu :
 * lancer 1d20 sur la table des Démences (`consulterDemence`).
 */
export function gagnerFolie({ folie = 0, volonte = 10, gain = 0, effraye = false } = {}) {
  const f = Number(folie) || 0;
  const v = Number(volonte) || 0;
  const g = Number(gain) || 0;
  if (!(g > 0)) return { folie: f, effrayeRounds: 0, testVolonteSinonStupefait: false, fou: false, retirerEffroiFolie: false };
  const nouvelle = Math.min(v, f + g); // Folie plafonnée à la Volonté (p. 35)
  const fou = g > 0 && f + g >= v;
  // au plafond : « vous perdez l'affliction effrayé due au cumul de Folie » (p. 35)
  if (fou) return { folie: nouvelle, effrayeRounds: 0, testVolonteSinonStupefait: false, fou: true, retirerEffroiFolie: true };
  if (effraye) return { folie: nouvelle, effrayeRounds: nouvelle, testVolonteSinonStupefait: true, fou: false, retirerEffroiFolie: false }; // effrayé de nouveau, et « également » stupéfait 1 round sans succès au test de Volonté (p. 35)
  return { folie: nouvelle, effrayeRounds: nouvelle, testVolonteSinonStupefait: false, fou: false, retirerEffroiFolie: false }; // effrayé autant de rounds que la nouvelle Folie (p. 35)
}

const D = (id, libelle) => Object.freeze({ id, libelle, page: 35 });

/** Les 12 démences de la table 1d20 (p. 35). */
export const DEMENCES = Object.freeze([
  D('mort', 'Mort'),
  D('catatonie', 'Catatonie'),
  D('automutilation', 'Automutilation'),
  D('horrifie', 'Horrifié'),
  D('ecoeure', 'Écœuré'),
  D('hallucinations', 'Hallucinations'),
  D('violence', 'Violence'),
  D('panique', 'Panique'),
  D('confusion', 'Confusion'),
  D('rage', 'Rage'),
  D('resolu', 'Résolu'),
  D('revelation', 'Révélation')
]);

/** Table des démences : 1d20 → id de démence (p. 35). */
const TABLE_DEMENCES = Object.freeze({
  1: 'mort', 2: 'catatonie', 3: 'automutilation', 4: 'horrifie', 5: 'horrifie',
  6: 'ecoeure', 7: 'ecoeure', 8: 'hallucinations', 9: 'hallucinations',
  10: 'violence', 11: 'violence', 12: 'panique', 13: 'panique',
  14: 'confusion', 15: 'confusion', 16: 'rage', 17: 'rage',
  18: 'resolu', 19: 'resolu', 20: 'revelation'
});

/** Consulte la table des démences (1d20, p. 35) et retourne l'entrée `{ id, libelle, page }`. */
export function consulterDemence(d20) {
  const n = Number(d20);
  if (!Number.isInteger(n) || n < 1 || n > 20) throw new RangeError(`Jet de démence hors de 1-20 : ${d20}`);
  const id = TABLE_DEMENCES[n];
  return DEMENCES.find(d => d.id === id);
}

/** Fin de démence : la Folie est réduite de 1d6 + modificateur de Volonté, minimum 1 (p. 35). */
export function reductionFolie(d6, modVolonte) {
  return Math.max(1, (Number(d6) || 0) + (Number(modVolonte) || 0));
}

// ---------------------------------------------------------------------------
// Défense et armures (p. 34, 100-101, 103)
// ---------------------------------------------------------------------------

const AR = (id, libelle, defense, forceMin, categorie) => Object.freeze({ id, libelle, defense, forceMin, categorie, page: 101 });

/**
 * Les 7 armures (p. 101). `defense` : valeur fixe (l'armure remplace l'Agilité), ou
 * `{ agilitePlus }` quand l'armure s'ajoute à l'Agilité. `forceMin` : null si aucun requis.
 */
export const ARMURES = Object.freeze([
  AR('cuir-souple', 'Cuir souple', Object.freeze({ agilitePlus: 1 }), null, 'vetement'),
  AR('cuir-bouilli', 'Cuir bouilli', Object.freeze({ agilitePlus: 2 }), 11, 'legere'),
  AR('brigandine', 'Brigandine', 13, 11, 'legere'),
  AR('mailles', 'Mailles', 15, 13, 'moyenne'),
  AR('ecailles', 'Écailles', 16, 13, 'moyenne'),
  AR('plate-et-mailles', 'Plate et mailles', 17, 15, 'lourde'),
  AR('harnois', 'Harnois', 18, 15, 'lourde')
]);

/** Retrouve une armure par son id ; lève une RangeError si l'id est inconnu. */
function armureDe(id) {
  const entree = ARMURES.find(a => a.id === id);
  if (!entree) throw new RangeError(`Armure inconnue : ${id}`);
  return entree;
}

/**
 * Défense (p. 34, 101, 103) : Agilité sans armure ; l'armure remplace l'Agilité (valeur fixe)
 * ou s'y ajoute (`agilitePlus`) ; + bonus de bouclier ; plafond 25.
 */
export function defenseAvecArmure({ agilite = 10, armure = null, bouclier = 0 } = {}) {
  const agi = Number(agilite) || 0;
  let base = agi; // sans armure, Défense = Agilité (p. 34)
  if (armure !== null && armure !== undefined && armure !== '') {
    const a = armureDe(armure);
    base = typeof a.defense === 'number' ? a.defense : agi + (a.defense.agilitePlus || 0); // l'armure « augmente ou remplace » (p. 34)
  }
  return Math.min(25, base + (Number(bouclier) || 0)); // bouclier +1/+2, plafond 25 (p. 103)
}

/**
 * Pénalités d'armure (p. 100) : armure lourde −2 Vitesse ; Force sous le minimum requis :
 * 1 désavantage aux tests de Force et d'Agilité et −2 Vitesse de plus.
 */
export function penalitesArmure({ force = 10, armure = null } = {}) {
  if (armure === null || armure === undefined || armure === '') {
    return { malusVitesse: 0, desavantagesForceAgilite: 0 };
  }
  const a = armureDe(armure);
  const f = Number(force) || 0;
  const forceInsuffisante = a.forceMin !== null && f < a.forceMin;
  return {
    malusVitesse: (a.categorie === 'lourde' ? 2 : 0) + (forceInsuffisante ? 2 : 0),
    desavantagesForceAgilite: forceInsuffisante ? 1 : 0
  };
}
