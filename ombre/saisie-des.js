/**
 * Saisie des dés par le MJ pour L'Ombre du Seigneur Démon (lot O6c) : module pur, sans DOM, qui
 * prédit les dés demandés par une action en sondant directement les fonctions du moteur
 * (`rencontre.js`) sur une copie JSON de l'état — jamais en ré-implémentant une règle ni un
 * seuil — puis valide les saisies et fournit un `fournisseurStrict` qui lève `RangeError` si
 * un dé manque.
 *
 * - `validerEntier(brut, { min, max, libelle })` : validation d'une saisie entière dans [min, max].
 * - `tirerCase(expression, random)` : tirage d'une case au bouton « Lancer » (`'d20'` -> [1, 20],
 *   `'d6'`, `'d3'`, expressions « NdM », « NdM + K », « NdM - K », constante « K » ; le reste
 *   lève `RangeError`).
 * - `fournisseurStrict({ d20, d6, d3, lancers })` : fournisseur de dés strict, sans repli vers
 *   le hasard ; une expression constante ne consomme rien.
 * - `sondeAction(rencontre, { action, params }, saisies)` : sonde le moteur sur copie avec un
 *   fournisseur enregistreur (valeurs saisies consommées dans l'ordre ; dé manquant -> valeur
 *   purement technique : d20 10, d6 1, d3 1, lancer = minimum de l'expression) et retourne
 *   `{ champs: [{ cle, type, des, libelle, valeurSaisie? }], pret, erreur? }`. `pret` est vrai
 *   seulement si aucun dé ne manque et si le moteur n'a pas refusé l'action (ligne de journal
 *   'erreur' ou exception -> `pret: false` et `erreur` = son texte). Action inconnue ->
 *   `RangeError`. Ne mute jamais `rencontre`.
 *
 * Les libellés français sont construits depuis les meta envoyées par le moteur ; le signe
 * (avantage/désavantage) des d6 est lu dans la meta `signe` que le moteur envoie pour chaque d6
 * de l’action sondée — jamais dans un `dernierTest` d’une action précédente —, ou à défaut par
 * comparaison de deux exécutions du moteur sur copie (d6 = 6 puis d6 = 1). Aucune règle n'est
 * relue ici.
 */
import {
  participant,
  attaquer, testAttribut, lancerSortEnCombat, gagnerFolieEnCombat, gagnerCorruptionEnCombat,
  testerConcentration, finirRound, commencerCombat,
  lancerDegats, premiereVue, stabiliser
} from './rencontre.js';

// ---------------------------------------------------------------------------
// Expressions de dés (« 1d6 + 2 », « 2d6 », « 4 »…) : analyse locale, sans règle de jeu
// ---------------------------------------------------------------------------

const TERME = /([+-]?)\s*(?:(\d*)\s*[dD]\s*(\d+)|(\d+))/g;

/**
 * Découpe une expression de dés en termes `{ signe, n, faces }` (`faces` 0 = constante).
 * Lève `RangeError` si l'expression n'est pas entièrement couverte par des termes valides.
 */
function analyserExpression(expr) {
  const texte = String(expr ?? '').replace(/\s+/g, '');
  const termes = [];
  let consomme = '';
  for (const m of texte.matchAll(TERME)) {
    consomme += m[0];
    const signe = m[1] === '-' ? -1 : 1;
    if (m[3]) termes.push({ signe, n: m[2] ? Number(m[2]) : 1, faces: Number(m[3]) });
    else termes.push({ signe, n: Number(m[4]), faces: 0 });
  }
  if (!texte || consomme !== texte || termes.length === 0) {
    throw new RangeError(`Expression de dés invalide : « ${expr} ».`);
  }
  return termes;
}

/** Tirage d'une expression de dés (bouton « Lancer »). */
function lancerExpression(expr, rng = Math.random) {
  return analyserExpression(expr).reduce((s, t) => {
    if (!t.faces) return s + t.signe * t.n;
    let total = 0;
    for (let i = 0; i < t.n; i++) total += 1 + Math.floor(rng() * t.faces);
    return s + t.signe * total;
  }, 0);
}

/** Minimum d'une expression de dés (chaque dé vaut 1) : valeur purement technique. */
function minimumExpression(expr) {
  return analyserExpression(expr).reduce((s, t) => s + t.signe * t.n, 0);
}

/** Vrai si l'expression ne contient aucun dé (constante pure). */
function estConstante(expr) {
  return !analyserExpression(expr).some(t => t.faces);
}

// ---------------------------------------------------------------------------
// Validation d'une saisie
// ---------------------------------------------------------------------------

/**
 * Valide une saisie d'entier. Rejette la chaîne vide, les espaces seuls, les décimaux, NaN et le
 * hors-bornes. Retourne `{ ok: true, valeur }` ou `{ ok: false, message }` en français avec le
 * libellé du champ.
 */
export function validerEntier(brut, { min, max, libelle }) {
  const borne = max === Infinity ? `un entier d’au moins ${min}` : `un entier de ${min} à ${max}`;
  const t = String(brut ?? '').trim();
  if (!t) return { ok: false, message: `${libelle} : aucune valeur saisie (${borne} attendu).` };
  if (!/^[+-]?\d+$/.test(t)) return { ok: false, message: `${libelle} : « ${t} » n’est pas un entier (${borne} attendu).` };
  const valeur = Number(t);
  if (valeur < min || valeur > max) return { ok: false, message: `${libelle} : ${valeur} est hors limites (${borne} attendu).` };
  return { ok: true, valeur };
}

// ---------------------------------------------------------------------------
// Tirage d'une case de dé (bouton « Lancer »)
// ---------------------------------------------------------------------------

/**
 * Valeur tirée au clic sur « Lancer » à côté d'une case de dé : `'d20'` tire un entier de 1 à 20,
 * idem `'d6'` et `'d3'` ; toute autre expression valide (`'2d6 + 1'`, `'4'`…) est lancée terme
 * par terme ; anything else lève `RangeError`.
 */
export function tirerCase(expression, random = Math.random) {
  const e = String(expression ?? '').trim();
  const faces = { d20: 20, d6: 6, d3: 3 }[e.toLowerCase()];
  if (faces) return 1 + Math.floor(random() * faces);
  return lancerExpression(e, random);
}

// ---------------------------------------------------------------------------
// Fournisseur strict : aucun repli vers le hasard
// ---------------------------------------------------------------------------

/**
 * Fournisseur de dés alimenté par les saisies du MJ, conforme au contrat du moteur
 * `{ d20(meta), d6(meta), d3(meta), lancer(expression, meta) }`.
 * - `d20()`/`d6()`/`d3()` consomment la valeur suivante de leur file (file épuisée -> `RangeError`) ;
 * - `lancer(expression)` rend une constante sans rien consommer, sinon consomme la valeur
 *   suivante de `lancers` (file épuisée -> `RangeError`). Aucun repli vers le hasard.
 */
export function fournisseurStrict({ d20 = [], d6 = [], d3 = [], lancers = [] } = {}) {
  const jets20 = [...d20];
  const jets6 = [...d6];
  const jets3 = [...d3];
  const valeurs = [...lancers];
  return {
    d20() {
      if (!jets20.length) throw new RangeError('Jet de d20 manquant (saisie requise).');
      return jets20.shift();
    },
    d6() {
      if (!jets6.length) throw new RangeError('Jet de d6 manquant (saisie requise).');
      return jets6.shift();
    },
    d3() {
      if (!jets3.length) throw new RangeError('Jet de d3 manquant (saisie requise).');
      return jets3.shift();
    },
    lancer(expression) {
      if (estConstante(expression)) return minimumExpression(expression);
      if (!valeurs.length) throw new RangeError(`Jet manquant pour ${expression} (saisie requise).`);
      return valeurs.shift();
    }
  };
}

// ---------------------------------------------------------------------------
// Sondage du moteur sur copie
// ---------------------------------------------------------------------------

/** Actions du moteur de rencontre couvertes par la sonde. */
const ACTIONS_SONDE = new Set([
  'attaquer', 'testAttribut', 'lancerSortEnCombat', 'gagnerFolieEnCombat', 'gagnerCorruptionEnCombat',
  'testerConcentration', 'finirRound', 'commencerCombat',
  'lancerDegats', 'premiereVue', 'stabiliser'
]);

/** Plafond de champs listés (borne anti-boucle) ; au-delà, le dé est compté manquant sans être listé. */
const PLAFOND_CHAMPS = 50;

/** Exécute l'action du moteur sur la copie, avec les signatures exactes du moteur. */
function executerActionSurCopie(copie, requete, des) {
  const { action, params = {} } = requete ?? {};
  switch (action) {
    case 'attaquer': return attaquer(copie, params, des);
    case 'testAttribut': return testAttribut(copie, params, des);
    case 'lancerSortEnCombat': return lancerSortEnCombat(copie, params, des);
    case 'gagnerFolieEnCombat': return gagnerFolieEnCombat(copie, params, des);
    case 'gagnerCorruptionEnCombat': return gagnerCorruptionEnCombat(copie, params, des);
    case 'testerConcentration': return testerConcentration(copie, params, des);
    case 'finirRound': return finirRound(copie, des);
    case 'commencerCombat': return commencerCombat(copie, des);
    case 'lancerDegats': return lancerDegats(copie, params, des);
    case 'premiereVue': return premiereVue(copie, params, des);
    case 'stabiliser': return stabiliser(copie, params, des);
    default: throw new RangeError(`Action inconnue pour le sondage : ${action}.`);
  }
}

/** Nom d'un participant de la copie, lisible depuis la meta envoyée par le moteur. */
function nomDe(copie, id) {
  return id ? participant(copie, id)?.nom ?? null : null;
}

/**
 * Libellé français d'un champ de dé, construit uniquement depuis la meta envoyée par le moteur.
 * `signe` vaut 'avantage' ou 'désavantage' quand les d6 ont été lus comme tels, sinon null.
 */
function libelleDeChamp(copie, type, expr, meta = {}, signe = null) {
  const nom = nomDe(copie, meta.id) ?? nomDe(copie, meta.attaquantId) ?? nomDe(copie, meta.lanceurId);
  const cible = nomDe(copie, meta.cibleId);
  switch (meta.etape) {
    case 'adversaire-epique': return `Adversaire épique${nom ? ` de ${nom}` : ''} (${expr})`;
    case 'jet-de-destinee': return `Jet de destinée${nom ? ` de ${nom}` : ''} (${expr})`;
    case 'concentration': return `Test de Volonté pour garder sa Concentration${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'resister-a-la-folie': return `Test de Volonté contre la Folie${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'table-des-demences': return `Table des démences${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'marque-des-tenebres': return `Test de Marque des ténèbres${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'numero-marque': return `Numéro de la Marque des ténèbres${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'marque-en-double': return `Folie de la marque en double${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'premiere-vue': return `Première vue d’un effroi (p. 216)${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'duree-effroi': return `Durée de l’effroi (1d3 + Folie, p. 216)${nom ? ` — ${nom}` : ''} (${expr})`;
    case 'effroi-terrifiant': return `Folie de l’effroi terrifiant (1d3, p. 216)${nom ? ` — ${nom}` : ''} (${expr})`;
    default: break;
  }
  if (type === 'd20' && meta.attaquantId) {
    const contre = meta.contre && meta.contre !== 'defense' ? ` (contre ${meta.contre})` : '';
    return `Jet d’attaque de ${nom ?? 'l’attaquant'} contre ${cible ?? 'la cible'}${contre}`;
  }
  if (type === 'd20' && meta.lanceurId) {
    return `Jet d’attaque du sort${meta.sort ? ` « ${meta.nomSort ?? meta.sort} »` : ''} de ${nom ?? 'le lanceur'}${cible ? ` contre ${cible}` : ''}`;
  }
  if (type === 'd20') return `Test de ${meta.attribut ?? 'attribut'}${nom ? ` — ${nom}` : ''} (${expr})`;
  if (type === 'd6' && meta.numero !== undefined) {
    const mot = signe === 'avantage' ? 'Avantage' : 'Désavantage';
    return `${mot} n° ${meta.numero}${nom ? ` — ${nom}` : ''} (${expr})`;
  }
  if (type === 'lancer') {
    // dégâts supplémentaires d'un talent (meta `talent` envoyée par le moteur, p. 55+) : le libellé nomme le talent
    if (meta.talent) return `Dégâts de « ${meta.talent} » (${expr})`;
    return `Dégâts (${expr})`;
  }
  return `${expr}${nom ? ` — ${nom}` : ''}`;
}

/**
 * Signe ('avantage'/'désavantage') des d6 à numéro de l’action sondée : lu dans la meta `signe`
 * envoyée par le moteur pour chaque d6 de CET appel (jamais dans un `dernierTest` d’avant) ;
 * à défaut, comparaison de deux exécutions du moteur sur copie avec d6 = 6 puis d6 = 1 (le
 * total du jet, lu au journal de l’action rejouée, monte avec un avantage, descend avec un
 * désavantage). Aucune règle n'est recalculée ici.
 */
function detecterSigne(copie, requete, apres, saisies) {
  const d6Numérotés = saisies.filter(s => s.type === 'd6' && s.meta?.numero !== undefined);
  if (!d6Numérotés.length) return null;
  const depuisMeta = [...new Set(d6Numérotés.map(s => s.meta?.signe).filter(v => v === 'avantage' || v === 'désavantage'))];
  if (depuisMeta.length === 1) return depuisMeta[0];
  const totalPour = (valeurD6) => {
    const c = JSON.parse(JSON.stringify(copie));
    try {
      const r = executerActionSurCopie(c, requete, {
        d20: () => 10, d6: () => valeurD6, d3: () => 1,
        lancer: (e) => minimumExpression(e)
      });
      const ajoutes = (r?.journal ?? []).slice(copie.journal.length); // lignes de l’action rejouée seule
      for (let i = ajoutes.length - 1; i >= 0; i--) {
        const m = String(ajoutes[i].texte ?? '').match(/: (\d+) contre /);
        if (m) return Number(m[1]);
      }
      return null;
    } catch {
      return null;
    }
  };
  const avec6 = totalPour(6);
  const avec1 = totalPour(1);
  if (avec6 === null || avec1 === null || avec6 === avec1) return null;
  return avec6 > avec1 ? 'avantage' : 'désavantage';
}

/**
 * Sonde le moteur sur une copie de `rencontre` pour déterminer exactement les dés demandés par
 * `requete` (`{ action, params }`), en injectant d'abord les valeurs déjà saisies
 * (`{ d20, d6, d3, lancers }`). Ne mute jamais `rencontre`.
 *
 * Le fournisseur enregistreur liste chaque dé appelé dans `saisies` avec sa meta ; une valeur
 * saisie est consommée et remise telle quelle, un dé manquant reçoit une valeur purement
 * technique (d20 -> 10, d6 -> 1, d3 -> 1, lancer -> minimum de l'expression) pour laisser la
 * sonde continuer. Retourne `{ champs: [{ cle, type, des, libelle, valeurSaisie? }], pret, erreur? }` :
 * `pret` est vrai seulement si aucun dé ne manque et si le moteur n'a pas refusé l'action.
 */
export function sondeAction(rencontre, requete, { d20 = [], d6 = [], d3 = [], lancers = [] } = {}) {
  const action = requete?.action;
  if (!ACTIONS_SONDE.has(action)) throw new RangeError(`Action inconnue pour le sondage : ${action}.`);
  const copie = JSON.parse(JSON.stringify(rencontre));
  const files = { d20: [...d20], d6: [...d6], d3: [...d3], lancers: [...lancers] };
  const saisies = [];
  const clesVues = new Map();
  let manquants = 0;

  const nouvelleCle = (type, meta = {}) => {
    const base = [
      type, meta.etape ?? '',
      meta.id ?? meta.attaquantId ?? meta.lanceurId ?? '',
      meta.cibleId ?? '', meta.sort ?? '', meta.numero ?? '',
      // dé de dégâts d'un talent : la clé contient le talent et le rang de l'effet (meta.cle/meta.index
      // envoyés par le moteur), pour qu'une valeur saisie reste sur son dé quand une autre coche change
      meta.cle ?? '', meta.index ?? ''
    ].filter(Boolean).join(':');
    const n = (clesVues.get(base) ?? 0) + 1;
    clesVues.set(base, n);
    return n === 1 ? base : `${base}#${n}`;
  };

  const enregistrer = (type, expr, meta, file, placeholder) => {
    if (saisies.length >= PLAFOND_CHAMPS) {
      manquants += 1;
      return typeof placeholder === 'function' ? placeholder() : placeholder;
    }
    const cle = nouvelleCle(type, meta);
    if (file.length) {
      const valeurSaisie = file.shift();
      saisies.push({ cle, type, expr, meta, valeurSaisie });
      return valeurSaisie;
    }
    manquants += 1;
    saisies.push({ cle, type, expr, meta });
    return typeof placeholder === 'function' ? placeholder() : placeholder;
  };

  const des = {
    d20(meta = {}) { return enregistrer('d20', 'd20', meta, files.d20, 10); },
    d6(meta = {}) { return enregistrer('d6', 'd6', meta, files.d6, 1); },
    d3(meta = {}) { return enregistrer('d3', 'd3', meta, files.d3, 1); },
    lancer(expression, meta = {}) {
      const expr = String(expression);
      if (estConstante(expr)) return minimumExpression(expr); // constante : rien à saisir
      return enregistrer('lancer', expr, meta, files.lancers, () => minimumExpression(expr));
    }
  };

  const construireChamps = (signeGlobal) => saisies.map(s => {
    // le signe d'un d6 vient de la meta de CET appel (signe envoyé par le moteur), pas d'avant
    const signe = s.type === 'd6' && (s.meta?.signe === 'avantage' || s.meta?.signe === 'désavantage')
      ? s.meta.signe
      : signeGlobal;
    return {
      cle: s.cle,
      type: s.type,
      des: s.expr,
      libelle: libelleDeChamp(copie, s.type, s.expr, s.meta, signe),
      ...(s.valeurSaisie !== undefined ? { valeurSaisie: s.valeurSaisie } : {})
    };
  });

  let apres;
  try {
    apres = executerActionSurCopie(copie, requete, des);
  } catch (err) {
    return { champs: construireChamps(null), pret: false, erreur: err.message };
  }

  const ajoutes = apres.journal.slice(copie.journal.length);
  const refus = ajoutes.find(j => j.type === 'erreur');
  if (refus) return { champs: construireChamps(null), pret: false, erreur: refus.texte };

  const signe = detecterSigne(copie, requete, apres, saisies);
  return { champs: construireChamps(signe), pret: manquants === 0 };
}
