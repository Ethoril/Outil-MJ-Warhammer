/**
 * Réserve de profils de L'Appel de Cthulhu 7e : investigateurs persistants, PNJ, créatures et armes.
 * Module pur : un état sérialisable et des actions `réserve → nouvelle réserve`, aucun accès au DOM ni au hasard.
 * Une absence de champ facultatif (APP, ÉDU, image, notes…) se lit comme vide, sans réécrire les données.
 *
 * Réserve : `{ version: 1, profils: [profil], armes: { [id]: arme } }`.
 * Profil : `{ id, nom, kind: 'PJ' | 'PNJ' | 'CREATURE', camp, image, carac, chance, competences, armeMelee, armeTir,
 *   armeFeuPrete, attaquesParRound, armure, reductionFeu, degatsMinimaux, reductionPerforantes, immuniteSauf, regeneration,
 *   mortParArgent, coutSan, cachee, mvt, notes, suivi }` (dégâts propres à la cible : `modificateursCible`, regles.js).
 * `suivi` (investigateurs seulement) : ce qui reste d'une rencontre à l'autre, `null` tant qu'aucune n'a eu lieu.
 */
import { impactEtCarrure, pvMax, pmMax, recupererPm, analyserCoutSan, NATURES } from './regles.js';

/** Valeurs du champ `degatsMinimaux` d'un profil (`modificateursCible`, regles.js) et leur libellé. */
export const DEGATS_MINIMAUX = Object.freeze({
  physiques: 'armes physiques (sauf enchantées, feu, chaleur, électricité)',
  perforantes: 'armes perforantes (qui empalent), balles comprises'
});

export const VERSION_RESERVE = 1;
export const KINDS = Object.freeze(['PJ', 'PNJ', 'CREATURE']);
export const CAMPS = Object.freeze(['pj', 'ennemi', 'neutre']);
export const CARACS = Object.freeze(['FOR', 'CON', 'TAI', 'DEX', 'APP', 'INT', 'POU', 'EDU']);
/** Caractéristiques obligatoires : APP et ÉDU ne servent pas au combat, absentes elles valent 0. */
const CARACS_REQUISES = Object.freeze(['FOR', 'CON', 'TAI', 'DEX', 'INT', 'POU']);
export const TYPES_ARME = Object.freeze(['melee', 'feu']);

const nombreOuNull = v => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const copie = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const EXPRESSION_DES = /^\s*\d*[dD]\d+(\s*[+-]\s*(\d*[dD]\d+|\d+))*\s*$/;

export const creerReserve = () => ({ version: VERSION_RESERVE, profils: [], armes: {} });

/** Identifiant tiré du nom : minuscules sans accents, tirets ; un suffixe `-2`, `-3`… évite les doublons. */
export function idDepuisNom(nom, existants = []) {
  const base = String(nom ?? '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'profil';
  if (!existants.includes(base)) return base;
  let n = 2;
  while (existants.includes(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// ---------------------------------------------------------------------------
// Profils
// ---------------------------------------------------------------------------

/** Profil complet à partir de données saisies : champs facultatifs absents remplacés par leur valeur vide. */
export function normaliserProfil(donnees = {}) {
  const kind = donnees.kind ?? 'PNJ';
  const carac = {};
  for (const c of CARACS) carac[c] = nombreOuNull(donnees.carac?.[c]) ?? (CARACS_REQUISES.includes(c) ? null : 0);
  const competences = {};
  for (const [nom, valeur] of Object.entries(donnees.competences ?? {})) competences[nom] = nombreOuNull(valeur);
  const profil = {
    id: donnees.id ?? null,
    nom: String(donnees.nom ?? '').trim(),
    kind,
    camp: donnees.camp ?? (kind === 'PJ' ? 'pj' : 'ennemi'),
    image: donnees.image ?? null,
    carac,
    chance: kind === 'PJ' ? nombreOuNull(donnees.chance) ?? 0 : null,
    competences,
    armeMelee: donnees.armeMelee === undefined ? 'poing' : donnees.armeMelee,
    armeTir: donnees.armeTir ?? null,
    armeFeuPrete: donnees.armeFeuPrete === true,
    attaquesParRound: nombreOuNull(donnees.attaquesParRound) ?? 1,
    armure: nombreOuNull(donnees.armure) ?? 0,
    reductionFeu: donnees.reductionFeu ?? null,
    // Dégâts propres à la cible (lot 1, 27/12/2026 ; voir `modificateursCible`, regles.js). Toujours écrits, vides par défaut.
    degatsMinimaux: donnees.degatsMinimaux ?? null,
    reductionPerforantes: donnees.reductionPerforantes ?? null,
    immuniteSauf: Array.isArray(donnees.immuniteSauf) ? [...new Set(donnees.immuniteSauf)] : null,
    regeneration: nombreOuNull(donnees.regeneration) ?? 0,
    mortParArgent: donnees.mortParArgent === true,
    coutSan: donnees.coutSan ?? null,
    cachee: donnees.cachee === true,
    mvt: nombreOuNull(donnees.mvt),
    notes: String(donnees.notes ?? ''),
    suivi: copie(donnees.suivi) ?? null
  };
  // Lot 5a : champs magie facultatifs ; absents ils ne sont pas écrits (absent = tout le catalogue / aucun sort maîtrisé).
  if (Array.isArray(donnees.sorts)) profil.sorts = [...new Set(donnees.sorts.map(s => String(s ?? '').trim()).filter(Boolean))];
  if (Array.isArray(donnees.sortsMaitrises) && donnees.sortsMaitrises.length) {
    profil.sortsMaitrises = [...new Set(donnees.sortsMaitrises.map(s => String(s ?? '').trim()).filter(Boolean))];
  }
  return profil;
}

/** Liste des erreurs d'un profil normalisé (vide si valide), en français. */
export function validerProfil(profil) {
  const erreurs = [];
  if (!String(profil.nom ?? '').trim()) erreurs.push('Le nom est obligatoire.');
  if (!KINDS.includes(profil.kind)) erreurs.push(`Type de profil inconnu : ${profil.kind}.`);
  if (!CAMPS.includes(profil.camp)) erreurs.push(`Camp inconnu : ${profil.camp}.`);
  for (const c of CARACS_REQUISES) {
    const v = profil.carac?.[c];
    if (!Number.isFinite(v) || v < 0 || v > 999) erreurs.push(`La caractéristique ${c} est obligatoire (nombre de 0 à 999).`);
  }
  for (const [nom, valeur] of Object.entries(profil.competences ?? {})) {
    if (!Number.isFinite(valeur) || valeur < 0 || valeur > 999) erreurs.push(`La compétence ${nom} doit être un nombre de 0 à 999.`);
  }
  if (profil.kind === 'PJ' && !(profil.chance >= 0)) erreurs.push('La Chance d’un investigateur est un nombre positif.');
  if (!Number.isInteger(profil.attaquesParRound) || profil.attaquesParRound < 1) erreurs.push('Le nombre d’attaques par round est un entier d’au moins 1.');
  if (!(profil.armure >= 0)) erreurs.push('L’armure est un nombre positif ou nul.');
  if (profil.reductionFeu !== null && profil.reductionFeu !== 'moitie') erreurs.push('La réduction des armes à feu ne peut être que « moitié ».');
  if ((profil.reductionPerforantes ?? null) !== null && profil.reductionPerforantes !== 'moitie') erreurs.push('La réduction des armes perforantes ne peut être que « moitié ».');
  if ((profil.degatsMinimaux ?? null) !== null && !Object.hasOwn(DEGATS_MINIMAUX, profil.degatsMinimaux)) {
    erreurs.push(`Dégâts minimaux : « ${profil.degatsMinimaux} » inconnu (attendu : ${Object.keys(DEGATS_MINIMAUX).join(' ou ')}).`);
  }
  const inconnues = (profil.immuniteSauf ?? []).filter(n => !Object.hasOwn(NATURES, n));
  if (inconnues.length) erreurs.push(`Immunité : nature inconnue ${inconnues.join(', ')}.`);
  if (!(Number.isInteger(profil.regeneration ?? 0) && (profil.regeneration ?? 0) >= 0)) erreurs.push('La régénération est un nombre entier de PV par round, positif ou nul.');
  if (profil.coutSan !== null) {
    try { analyserCoutSan(profil.coutSan); } catch { erreurs.push(`Le coût de SAN « ${profil.coutSan} » est invalide (forme attendue : 1/1D6).`); }
  }
  if ('sorts' in profil && profil.sorts !== undefined && (!Array.isArray(profil.sorts) || profil.sorts.some(s => typeof s !== 'string' || !s.trim()))) {
    erreurs.push('Les sorts connus doivent être une liste d’identifiants.');
  }
  if ('sortsMaitrises' in profil && profil.sortsMaitrises !== undefined && (!Array.isArray(profil.sortsMaitrises) || profil.sortsMaitrises.some(s => typeof s !== 'string' || !s.trim()))) {
    erreurs.push('Les sorts maîtrisés doivent être une liste d’identifiants.');
  }
  return erreurs;
}

function verifierArmes(reserve, profil) {
  for (const id of [profil.armeMelee, profil.armeTir]) {
    if (id && !reserve.armes[id]) throw new RangeError(`L’arme « ${id} » de ${profil.nom} n’existe pas dans la réserve.`);
  }
}

export const trouverProfil = (reserve, id) => reserve.profils.find(p => p.id === id) ?? null;

export function ajouterProfil(reserve, donnees) {
  const profil = normaliserProfil(donnees);
  const erreurs = validerProfil(profil);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  const ids = reserve.profils.map(p => p.id);
  if (profil.id !== null && ids.includes(profil.id)) throw new RangeError(`Un profil porte déjà l’id « ${profil.id} ».`);
  profil.id = profil.id ?? idDepuisNom(profil.nom, ids);
  verifierArmes(reserve, profil);
  return { ...reserve, profils: [...reserve.profils, profil] };
}

/** Fusionne `changements` (les caractéristiques et les compétences se fusionnent une à une). L'id ne change pas. */
export function modifierProfil(reserve, id, changements) {
  const ancien = trouverProfil(reserve, id);
  if (!ancien) throw new RangeError(`Profil introuvable : ${id}.`);
  if (changements.id !== undefined && changements.id !== id) throw new RangeError('L’id d’un profil ne se modifie pas.');
  const profil = normaliserProfil({
    ...ancien, ...changements, id,
    carac: { ...ancien.carac, ...changements.carac },
    competences: { ...ancien.competences, ...changements.competences }
  });
  const erreurs = validerProfil(profil);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  verifierArmes(reserve, profil);
  return { ...reserve, profils: reserve.profils.map(p => (p.id === id ? profil : p)) };
}

export function supprimerProfil(reserve, id) {
  if (!trouverProfil(reserve, id)) throw new RangeError(`Profil introuvable : ${id}.`);
  return { ...reserve, profils: reserve.profils.filter(p => p.id !== id) };
}

// ---------------------------------------------------------------------------
// Valeurs dérivées
// ---------------------------------------------------------------------------

/**
 * Mouvement (Manuel du Gardien p. 30) : 7 si la FOR et la DEX sont strictement inférieures à la TAI, 9 si elles la
 * dépassent toutes les deux, 8 sinon (l'une l'égale ou la dépasse, ou les trois sont égales).
 */
export function mouvementDe({ FOR, DEX, TAI }) {
  if (FOR < TAI && DEX < TAI) return 7;
  if (FOR > TAI && DEX > TAI) return 9;
  return 8;
}

/** Impact, Carrure, PV max, MVT, PM et SAN de départ. Un `mvt` saisi (valeur du livre pour une créature) prime. */
export function valeursDerivees(profil) {
  const { FOR, CON, TAI, DEX, POU } = profil.carac;
  const { impact, carrure } = impactEtCarrure(FOR, TAI);
  return {
    impact, carrure, pvMax: pvMax(CON, TAI), mvt: profil.mvt ?? mouvementDe({ FOR, DEX, TAI }),
    pm: Math.floor((Number(POU) || 0) / 5), sanDepart: POU
  };
}

// ---------------------------------------------------------------------------
// Armes
// ---------------------------------------------------------------------------

/**
 * Arme : `{ id, nom, competence, des, empalante, aImpact, type: 'melee' | 'feu', portee, capacite }`.
 * `des` ne contient pas l'Impact : `aImpact` dit s'il s'ajoute (mêlée et lancer).
 * `effet`, facultatif : dessin que le MJ a choisi pour la carte (`EFFETS_AU_CHOIX`, `effets-carte.js`) ; absent, il se déduit de l'arme.
 * Règles particulières, vides par défaut : `natures` (`NATURES`, regles.js), `ignoreProtection`, `usagesParRound` ; pour une
 * arme à feu, `parCharge`, `fonte: { auDela, risque }`, `parTranche: { malus, degats }`, `rechargeComplete` (voir `tirer`, rencontre.js).
 */
export function normaliserArme(donnees = {}) {
  const arme = {
    id: donnees.id ?? null, nom: String(donnees.nom ?? '').trim(), competence: String(donnees.competence ?? '').trim(),
    des: String(donnees.des ?? '').trim(), empalante: donnees.empalante === true, aImpact: donnees.aImpact === true,
    type: donnees.type ?? 'melee',
    // Règles particulières (lot 1, 27/12/2026), toujours écrites : une valeur vide se distingue ainsi d'un champ absent,
    // que `completerDepuisDepart` (donnees-depart.js) remplit pour une copie d'une arme de départ.
    natures: Array.isArray(donnees.natures) ? [...new Set(donnees.natures)] : [],
    ignoreProtection: donnees.ignoreProtection === true,
    usagesParRound: nombreOuNull(donnees.usagesParRound),
    // Lot 2 (27/12/2026), toujours écrits : seuil de panne de la Table XVII (Gardien p. 404), `null` = aucune panne ; « Imp/2 »
    // (`impactMoitie`, avec `aImpact`) ; catégorie de la Table XVII pour ranger le choix ; notes sur ce que l'outil ne joue pas.
    panne: nombreOuNull(donnees.panne),
    impactMoitie: donnees.impactMoitie === true,
    categorie: typeof donnees.categorie === 'string' && donnees.categorie.trim() ? donnees.categorie.trim() : null,
    notes: String(donnees.notes ?? '')
  };
  // Lot 4 (27/12/2026) : rayon nominal d'une explosion en mètres (Gardien p. 404), arme qui met le feu (« Feu »), arme qui
  // étourdit (« Étourd. »), carrure maximale (note 2, p. 408), engin posé sans jet d'attaque — vides, ils ne sont pas écrits.
  const rayon = nombreOuNull(donnees.rayon);
  if (rayon !== null) arme.rayon = rayon;
  if (donnees.enflamme === true) arme.enflamme = true;
  if (donnees.etourdit === true) arme.etourdit = true;
  const carrureMax = nombreOuNull(donnees.carrureMax);
  if (carrureMax !== null) arme.carrureMax = carrureMax;
  if (donnees.surPlace === true) arme.surPlace = true;
  if (donnees.testDexEtourd === true) arme.testDexEtourd = true;
  if (donnees.tronconneuse === true) arme.tronconneuse = true;
  if (arme.type === 'feu') {
    const portee = nombreOuNull(donnees.portee);
    // Portée imprimée que l'outil ne sait pas calculer (« FOR/3 m », « Sur place ») : affichée telle quelle, le Gardien donne la portée de base au tir.
    const porteeTexte = portee > 0 ? null
      : typeof donnees.porteeTexte === 'string' && donnees.porteeTexte.trim() ? donnees.porteeTexte.trim()
      : arme.surPlace ? 'Sur place' : null;
    Object.assign(arme, { portee, capacite: nombreOuNull(donnees.capacite), porteeTexte,
      parCharge: donnees.parCharge === true, fonte: paire(donnees.fonte, 'auDela', 'risque'), parTranche: paire(donnees.parTranche, 'malus', 'degats'),
      rechargeComplete: donnees.rechargeComplete === true,
      // Arc (cadence 1, Gardien p. 404-405) : une attaque par round, les munitions ne se décomptent pas.
      tirSansRecharge: donnees.tirSansRecharge === true,
      // Panne (Gardien p. 102) : 'cartouche' (revolver, fusil de chasse à bascule, fusil à verrou), 'levier' (enrayement), `null` :
      // mécanisme que le livre ne range pas, le MJ choisit quand la panne arrive.
      mecanisme: donnees.mecanisme || null,
      // Fusil de chasse (Gardien p. 406, note 7 p. 408) : `tranches` [{ portee, des, extreme? }] de la plus courte à la plus longue,
      // `ballePleine` { des, portee } ; recharge (p. 100 et 404) : `rechargeRounds` (cadence 1/N : N − 1 rounds), `alimentation` 'bande'.
      tranches: Array.isArray(donnees.tranches) && donnees.tranches.length
        ? donnees.tranches.map(t => ({ portee: nombreOuNull(t?.portee), des: String(t?.des ?? '').trim(), ...(nombreOuNull(t?.extreme) !== null ? { extreme: nombreOuNull(t.extreme) } : {}) }))
        : null,
      ballePleine: donnees.ballePleine && String(donnees.ballePleine.des ?? '').trim()
        ? { des: String(donnees.ballePleine.des).trim(), portee: nombreOuNull(donnees.ballePleine.portee) } : null,
      rechargeRounds: nombreOuNull(donnees.rechargeRounds),
      alimentation: donnees.alimentation || null });
    // Lot 6 (27/12/2026), toujours écrits pour une arme à feu (une valeur vidée par le MJ se distingue d'un champ absent) ; une
    // valeur hors bornes se lit vide. `tirsMax` : balles du round au coup par coup (cadence « 1 (N) », entier ≥ 2) ; `tirsSansMalus` :
    // cadence « 2 », sans dé malus (p. 404) ; `rafale` : 2 ou 3 balles (p. 101) ; `auto`, `autoSeul` (pas de coup par coup) ;
    // `competenceAuto` : compétence de la rafale et de l'automatique si elle diffère (fusil d'assaut : Mitraillettes, note 8 p. 408) ;
    // `carrureMinSansSupport` : Minigun (note 9, p. 408).
    const tirsMax = nombreOuNull(donnees.tirsMax);
    const rafale = nombreOuNull(donnees.rafale);
    const auto = donnees.auto === true;
    Object.assign(arme, {
      tirsMax: Number.isInteger(tirsMax) && tirsMax >= 2 ? tirsMax : null,
      tirsSansMalus: donnees.tirsSansMalus === true,
      rafale: rafale === 2 || rafale === 3 ? rafale : null,
      auto, autoSeul: auto && donnees.autoSeul === true,
      competenceAuto: typeof donnees.competenceAuto === 'string' && donnees.competenceAuto.trim() ? donnees.competenceAuto.trim() : null,
      carrureMinSansSupport: Number.isFinite(nombreOuNull(donnees.carrureMinSansSupport)) ? nombreOuNull(donnees.carrureMinSansSupport) : null
    });
  }
  if (typeof donnees.effet === 'string' && donnees.effet) arme.effet = donnees.effet;
  return arme;
}

/** `{ a, b }` de deux nombres, ou `null` si l'un manque. */
function paire(v, a, b) {
  const x = nombreOuNull(v?.[a]), y = nombreOuNull(v?.[b]);
  return x === null || y === null ? null : { [a]: x, [b]: y };
}

/** Mécanismes d'une arme à feu en cas de panne (Gardien p. 102) et leur libellé. */
export const MECANISMES = Object.freeze({
  cartouche: 'revolver, fusil de chasse à bascule ou fusil à verrou : cartouche défectueuse',
  levier: 'mécanisme à levier : enrayement'
});

export function validerArme(arme) {
  const erreurs = [];
  if (arme.panne !== null && arme.panne !== undefined && !(Number.isInteger(arme.panne) && arme.panne >= 1 && arme.panne <= 100)) {
    erreurs.push('Le seuil de panne est un entier de 1 à 100, ou rien.');
  }
  if ((arme.mecanisme ?? null) !== null && !Object.hasOwn(MECANISMES, arme.mecanisme)) erreurs.push(`Mécanisme inconnu : ${arme.mecanisme} (attendu : ${Object.keys(MECANISMES).join(' ou ')}).`);
  if (!arme.nom) erreurs.push('Le nom de l’arme est obligatoire.');
  if (!arme.competence) erreurs.push('La compétence de l’arme est obligatoire.');
  if (!(arme.des === '' && arme.etourdit) && !EXPRESSION_DES.test(arme.des)) erreurs.push(`Les dés de dégâts « ${arme.des} » sont invalides (forme attendue : 1D6+2).`);
  if (!TYPES_ARME.includes(arme.type)) erreurs.push(`Type d’arme inconnu : ${arme.type}.`);
  if (arme.rayon !== null && arme.rayon !== undefined && !(arme.rayon > 0)) erreurs.push('Le rayon d’une explosion est un nombre de mètres supérieur à 0, ou rien.');
  if (arme.carrureMax !== null && arme.carrureMax !== undefined && !Number.isFinite(arme.carrureMax)) erreurs.push('La carrure maximale est un nombre, ou rien.');
  const inconnues = (arme.natures ?? []).filter(n => !Object.hasOwn(NATURES, n));
  if (inconnues.length) erreurs.push(`Nature inconnue : ${inconnues.join(', ')} (connues : ${Object.values(NATURES).join(', ')}).`);
  if (arme.usagesParRound !== null && arme.usagesParRound !== undefined && !(Number.isInteger(arme.usagesParRound) && arme.usagesParRound >= 1)) {
    erreurs.push('Les usages par round sont un entier d’au moins 1, ou rien.');
  }
  if (arme.type === 'feu') {
    if (!(arme.portee > 0) && !arme.porteeTexte) erreurs.push('Une arme à feu a une portée de base en mètres, supérieure à 0.');
    if (!Number.isInteger(arme.capacite) || arme.capacite < 1) erreurs.push('Une arme à feu a une capacité d’au moins 1 coup.');
    if (arme.fonte && !(Number.isInteger(arme.fonte.auDela) && arme.fonte.auDela >= 0 && arme.fonte.risque > 0 && arme.fonte.risque <= 100)) {
      erreurs.push('Fonte : un nombre de charges sans risque (0 ou plus) et un risque par charge en plus, de 1 à 100 %.');
    }
    if (arme.parTranche && !(arme.parTranche.malus >= 0 && arme.parTranche.degats >= 0)) erreurs.push('Portée par tranches : dés malus et dégâts retirés positifs ou nuls.');
    if (arme.tranches) {
      const croissantes = arme.tranches.every((t, i) => t.portee > 0 && (i === 0 || t.portee > arme.tranches[i - 1].portee));
      if (!croissantes || arme.tranches.some(t => !EXPRESSION_DES.test(t.des) || ('extreme' in t && !(t.extreme >= 0)))) {
        erreurs.push('Tranches de portée : des portées croissantes en mètres, chacune ses dés (forme « 10:4D6:24 / 20:2D6 / 50:1D6 »).');
      }
    }
    if (arme.ballePleine && !(EXPRESSION_DES.test(arme.ballePleine.des) && arme.ballePleine.portee > 0)) erreurs.push('Balles pleines : des dés de dégâts et une portée de base en mètres.');
    if (arme.rechargeRounds !== null && arme.rechargeRounds !== undefined && !(Number.isInteger(arme.rechargeRounds) && arme.rechargeRounds >= 1)) {
      erreurs.push('Rounds pour recharger : un entier d’au moins 1, ou rien.');
    }
    if ((arme.alimentation ?? null) !== null && !Object.hasOwn(ALIMENTATIONS, arme.alimentation)) erreurs.push(`Alimentation inconnue : ${arme.alimentation}.`);
  }
  return erreurs;
}

/** Alimentations d'une arme à feu qui changent la recharge (Gardien p. 100) : une bande se change en deux rounds. */
export const ALIMENTATIONS = Object.freeze({ bande: 'bande de munitions (2 rounds pour la changer)' });

/** « 10:4D6:24 / 20:2D6 / 50:1D6 » ↔ tranches d'un fusil de chasse (`portee:dés[:dégâts d'une réussite extrême]`). Vide → `null`. */
export function lireTranches(texte) {
  const morceaux = String(texte ?? '').split('/').map(m => m.trim()).filter(Boolean);
  if (!morceaux.length) return null;
  return morceaux.map(m => {
    const [portee, des, extreme] = m.split(':').map(x => x.trim());
    return { portee: nombreOuNull(portee), des: des ?? '', ...(extreme ? { extreme: nombreOuNull(extreme) } : {}) };
  });
}
export const ecrireTranches = tranches => (tranches ?? []).map(t => [t.portee, t.des, ...('extreme' in t ? [t.extreme] : [])].join(':')).join(' / ');

export function ajouterArme(reserve, donnees) {
  const arme = normaliserArme(donnees);
  if (!arme.id) throw new RangeError('L’id de l’arme est obligatoire.');
  if (reserve.armes[arme.id]) throw new RangeError(`Une arme porte déjà l’id « ${arme.id} ».`);
  const erreurs = validerArme(arme);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  return { ...reserve, armes: { ...reserve.armes, [arme.id]: arme } };
}

export function modifierArme(reserve, id, changements) {
  const ancienne = reserve.armes[id];
  if (!ancienne) throw new RangeError(`Arme introuvable : ${id}.`);
  if (changements.id !== undefined && changements.id !== id) throw new RangeError('L’id d’une arme ne se modifie pas.');
  const arme = normaliserArme({ ...ancienne, ...changements, id });
  const erreurs = validerArme(arme);
  if (erreurs.length) throw new RangeError(erreurs.join(' '));
  return { ...reserve, armes: { ...reserve.armes, [id]: arme } };
}

export function supprimerArme(reserve, id) {
  if (!reserve.armes[id]) throw new RangeError(`Arme introuvable : ${id}.`);
  const utilisateurs = reserve.profils.filter(p => p.armeMelee === id || p.armeTir === id).map(p => p.nom);
  if (utilisateurs.length) throw new RangeError(`L’arme « ${id} » sert encore à ${utilisateurs.join(', ')}.`);
  const { [id]: _retiree, ...reste } = reserve.armes;
  return { ...reserve, armes: reste };
}

// ---------------------------------------------------------------------------
// Journée de jeu
// ---------------------------------------------------------------------------

/** Nouvelle journée : le cumul des pertes de SAN repart de la SAN actuelle de chaque investigateur ; le reste demeure. */
export function nouvelleJournee(reserve) {
  return {
    ...reserve,
    profils: reserve.profils.map(p => (p.suivi
      ? { ...p, suivi: { ...p.suivi, journeeSan: { sanDebut: p.suivi.san, perteJour: 0, persistanteDeclenchee: false } } }
      : p))
  };
}

/**
 * Récupération de PM sur la réserve après `heures` écoulées (Gardien p. 162-163) : pour un investigateur (`id`) ou tous.
 * Ne dépasse jamais le maximum (`POU ÷ 5`) et ne rogne jamais un surplus déjà au-dessus du maximum.
 */
export function recupererPmReserve(reserve, { id = null, heures } = {}) {
  const h = Number(heures);
  if (!Number.isFinite(h) || h < 0) throw new RangeError('Le nombre d’heures écoulées doit être positif ou nul.');
  if (id !== null && !trouverProfil(reserve, id)) throw new RangeError(`Profil introuvable : ${id}.`);
  return {
    ...reserve,
    profils: reserve.profils.map(p => {
      if (p.kind !== 'PJ' || (id !== null && p.id !== id) || !p.suivi) return p;
      const max = pmMax(p.carac.POU);
      const courant = Number.isFinite(p.suivi.pm) ? p.suivi.pm : max;
      const nouveau = recupererPm({ pm: courant, pmMax: max, pou: p.carac.POU, heures: h });
      return nouveau === courant ? p : { ...p, suivi: { ...p.suivi, pm: nouveau } };
    })
  };
}

/** Fixe les PM d'un investigateur dans la réserve (valeur ≥ 0, surplus au-dessus du maximum permis, Gardien p. 163). */
export function fixerPmReserve(reserve, { id, pm } = {}) {
  const p = trouverProfil(reserve, id);
  if (!p) throw new RangeError(`Profil introuvable : ${id}.`);
  const n = Number(pm);
  if (!Number.isInteger(n) || n < 0) throw new RangeError('Les points de magie doivent être un entier positif ou nul.');
  const d = valeursDerivees(p);
  const suivi = p.suivi ? { ...p.suivi, pm: n } : {
    pv: d.pvMax, blessureGrave: false, etat: 'actif', san: d.sanDepart,
    journeeSan: { sanDebut: d.sanDepart, perteJour: 0, persistanteDeclenchee: false }, folie: null, chance: p.chance, pm: n
  };
  return modifierProfil(reserve, id, { suivi });
}
