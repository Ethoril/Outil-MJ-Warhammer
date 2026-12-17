/**
 * Réserve de profils de L'Ombre du Seigneur Démon : PJ saisis, PNJ et créatures du bestiaire.
 * Module pur : un état sérialisable et des actions `réserve → nouvelle réserve`, aucun accès au DOM,
 * aucun hasard. Une absence de champ facultatif se lit comme vide, sans jamais réécrire les données reçues.
 *
 * Réserve : `{ version: 1, profils: [profil] }` (pas de table d'armes : les armures sont des ids du
 * livre, p. 101, voir `ARMURES` dans ./regles.js).
 * Profil : `{ id, nom, kind: 'PJ' | 'PNJ' | 'CREATURE', camp, difficulte, descripteur, effroi, gabarit,
 *   perception, sens, defense, armure, bouclier, sante, folie, corruption, attributs, vitesse,
 *   deplacements, immunites: { degats, afflictions }, traits, attaques, attaquesSpeciales,
 *   actionsSpeciales, magie, finDuRound, talents, ascendance, ascendanceSort, ascendanceSortId, afflictions, adversaireEpique, deuxTetes, aura,
 *   image, notes, source }`.
 * Fiche de créature : livre de base (LDB) p. 215-218 ; « — » = attribut absent (p. 217).
 *
 * Source : L'Ombre du Seigneur Démon, livre de base (LDB), qui fait foi. Les commentaires citent la
 * page imprimée du livre (page du PDF = page imprimée + 2 pour les livres reliés).
 * Seul import autorisé : ./regles.js.
 */
import { ATTRIBUTS, ARMURES, modificateur, vitesseGuerison, defenseAvecArmure } from './regles.js';

export const VERSION_RESERVE = 1;
export const KINDS = Object.freeze(['PJ', 'PNJ', 'CREATURE']);
export const CAMPS = Object.freeze(['pj', 'allie', 'ennemi', 'neutre']);

/**
 * Gabarits fractionnaires relevés dans les fiches (1/8, 1/4, 1/2) ; tout entier ≥ 1 est aussi admis
 * (le Gabarit est le côté en mètres du carré occupé, p. 37). Sur la carte, 1 case = 1 m (décision du MJ).
 */
export const GABARITS = Object.freeze(['1/8', '1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
const gabaritValide = g => GABARITS.includes(g) || /^[1-9]\d*$/.test(String(g));

/** Niveaux d'effroi d'une créature (p. 215-218). */
const EFFROIS = Object.freeze(['effrayant', 'terrifiant']);

/** Types d'attaque (p. 215-218). */
const TYPES_ATTAQUE = Object.freeze(['melee', 'distance']);

const nombreOuNull = v => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const entierOuNull = v => (v === null || v === undefined || v === '' ? null : (Number.isInteger(Number(v)) ? Number(v) : NaN));
const copie = v => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

export const creerReserve = () => ({ version: VERSION_RESERVE, profils: [] });

/** Identifiant tiré du nom : minuscules sans accents, tirets ; un suffixe `-2`, `-3`… évite les doublons. */
export function idDepuisNom(nom, existants = []) {
  existants = Array.isArray(existants) ? existants : [];
  const base = String(nom ?? '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'profil';
  if (!existants.includes(base)) return base;
  let n = 2;
  while (existants.includes(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// ---------------------------------------------------------------------------
// Gabarit, taille sur la carte et allonge (p. 37)
// ---------------------------------------------------------------------------

/**
 * Valeur en mètres d'un Gabarit du livre (p. 37) : « 1/2 » → 0,5, « 3 » → 3.
 * Absent → 1, le Gabarit d'un humain.
 */
export function gabaritNombre(gabarit) {
  if (gabarit === null || gabarit === undefined || gabarit === '') return 1;
  const s = String(gabarit);
  const m = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (m) return Number(m[1]) / Number(m[2]);
  const n = Number(s);
  return Number.isFinite(n) ? n : 1;
}

/**
 * Taille en cases sur la carte (p. 37) : la créature occupe un carré dont le côté vaut son Gabarit
 * en mètres ; 1 case = 1 m (décision du MJ), et toujours au moins 1 case.
 */
export function tailleEnCases(gabarit) {
  return Math.max(1, Math.ceil(gabaritNombre(gabarit)));
}

/**
 * Allonge d'une créature (p. 37) : son Gabarit arrondi à l'entier supérieur, minimum 1.
 */
export function allonge(gabarit) {
  return Math.max(1, Math.ceil(gabaritNombre(gabarit)));
}

// ---------------------------------------------------------------------------
// Profils
// ---------------------------------------------------------------------------

/**
 * Profil complet à partir de données saisies : champs facultatifs absents remplacés par leur valeur
 * vide. Retourne un objet neuf : les données reçues ne sont jamais modifiées ni partagées.
 */
export function normaliserProfil(donnees = {}) {
  donnees = donnees ?? {};
  const kind = donnees.kind ?? 'PNJ';
  const attributsBruts = donnees.attributs ?? {};
  const attributs = {};
  for (const a of ATTRIBUTS) attributs[a] = entierOuNull(attributsBruts[a]); // « — » = absent (p. 217)
  const im = donnees.immunites ?? {};
  const liste = v => copie(Array.isArray(v) ? v : []);
  return {
    id: donnees.id === '' || donnees.id === undefined ? null : donnees.id,
    // Une copie garde la provenance de ses renvois de sorts après renommage et relecture.
    ...(kind !== 'PJ' && typeof donnees.modeleId === 'string' && donnees.modeleId !== '' ? { modeleId: donnees.modeleId } : {}),
    nom: String(donnees.nom ?? '').trim(),
    kind,
    camp: donnees.camp ?? (kind === 'PJ' ? 'pj' : 'ennemi'),
    difficulte: nombreOuNull(donnees.difficulte),
    descripteur: String(donnees.descripteur ?? ''),
    effroi: donnees.effroi ?? null,
    gabarit: donnees.gabarit === undefined || donnees.gabarit === null ? '1' : String(donnees.gabarit),
    perception: nombreOuNull(donnees.perception),
    sens: liste(donnees.sens).map(String),
    defense: nombreOuNull(donnees.defense),
    armure: donnees.armure === undefined || donnees.armure === null || donnees.armure === '' ? null : String(donnees.armure),
    bouclier: nombreOuNull(donnees.bouclier) ?? 0,
    sante: donnees.sante === undefined || donnees.sante === null ? null : Number(donnees.sante),
    folie: nombreOuNull(donnees.folie),
    corruption: nombreOuNull(donnees.corruption),
    attributs,
    vitesse: nombreOuNull(donnees.vitesse),
    deplacements: liste(donnees.deplacements).map(String),
    immunites: {
      degats: liste(im.degats).map(String),
      afflictions: liste(im.afflictions).map(String)
    },
    traits: liste(donnees.traits).map(t => ({ nom: String(t?.nom ?? ''), texte: String(t?.texte ?? '') })),
    attaques: liste(donnees.attaques).map(a => ({
      ...(a ?? {}), // champs propres à l'attaque gardés (allonge +#, talent d'attaque…, p. 217)
      nom: String(a?.nom ?? ''),
      type: a?.type ?? 'melee',
      portee: a?.portee ?? null,
      bonus: nombreOuNull(a?.bonus) ?? 0,
      avantages: nombreOuNull(a?.avantages) ?? 0,
      degats: String(a?.degats ?? ''),
      extra20: a?.extra20 ?? null,
      allonge: nombreOuNull(a?.allonge) ?? 0 // « (allonge +#) » de la ligne d'attaque (p. 217)
    })),
    attaquesSpeciales: liste(donnees.attaquesSpeciales),
    actionsSpeciales: liste(donnees.actionsSpeciales),
    magie: donnees.magie === null || donnees.magie === undefined ? null : {
      puissance: nombreOuNull(donnees.magie.puissance),
      sorts: liste(donnees.magie.sorts)
    },
    finDuRound: liste(donnees.finDuRound),
    talents: liste(donnees.talents),
    // ascendance du PJ (LDB p. 11-22) et, au niveau 4, choix d'un sort à la place du talent d'expert :
    // gardés tels quels, absent = null (ascendance) / false (sort) ; ascendanceSortId = identifiant
    // (chaîne non vide) du sort choisi, uniquement pour un PJ dont ascendanceSort === true,
    // absent (null) sinon — y compris pour une ancienne fiche au seul booléen ascendanceSort
    ascendance: donnees.ascendance ?? null,
    ascendanceSort: donnees.ascendanceSort === true,
    ascendanceSortId: kind === 'PJ' && donnees.ascendanceSort === true
      && typeof donnees.ascendanceSortId === 'string' && donnees.ascendanceSortId.trim() !== ''
      ? donnees.ascendanceSortId
      : null,
    // voies et niveau du PJ (p. 55+) : gardés tels quels, absent = null (déduits des talents à l'affichage)
    voies: donnees.voies === null || donnees.voies === undefined ? null : {
      novice: donnees.voies.novice ?? null,
      expert: donnees.voies.expert ?? null,
      maitre: donnees.voies.maitre ?? null
    },
    niveau: donnees.niveau === null || donnees.niveau === undefined || donnees.niveau === ''
      ? null
      : (Number.isInteger(Number(donnees.niveau)) ? Number(donnees.niveau) : null),
    afflictions: liste(donnees.afflictions).map(String),
    adversaireEpique: donnees.adversaireEpique === true,
    deuxTetes: donnees.deuxTetes === true,
    aura: donnees.aura === undefined || donnees.aura === null ? null : copie(donnees.aura),
    image: donnees.image ?? null,
    notes: String(donnees.notes ?? ''),
    // suivi d'un PJ (report de sa dernière rencontre) : gardé tel quel, absent = vide
    suivi: kind === 'PJ' && donnees.suivi ? copie(donnees.suivi) : null,
    source: donnees.source === null || donnees.source === undefined ? null : {
      livre: String(donnees.source.livre ?? ''),
      page: nombreOuNull(donnees.source.page)
    }
  };
}

/** Liste des erreurs d'un profil normalisé (vide si valide), en français. */
export function validerProfil(profil) {
  const erreurs = [];
  if (!String(profil.nom ?? '').trim()) erreurs.push('Le nom est obligatoire.');
  if (!KINDS.includes(profil.kind)) erreurs.push(`Genre de profil inconnu : ${profil.kind} (attendu : PJ, PNJ ou CREATURE).`);
  if (!CAMPS.includes(profil.camp)) erreurs.push(`Camp inconnu : ${profil.camp} (attendu : pj, allie, ennemi ou neutre).`);
  if (!gabaritValide(profil.gabarit)) erreurs.push(`Gabarit inconnu : ${profil.gabarit} (p. 37).`);
  if (profil.effroi !== null && profil.effroi !== undefined && !EFFROIS.includes(profil.effroi)) {
    erreurs.push(`Effroi inconnu : ${profil.effroi} (attendu : effrayant ou terrifiant).`);
  }
  if (!Number.isInteger(profil.sante) || profil.sante <= 0) erreurs.push('La Santé est un entier strictement positif (p. 34).');
  for (const a of ATTRIBUTS) {
    const v = profil.attributs?.[a];
    if (v !== null && v !== undefined && !Number.isInteger(Number(v))) {
      erreurs.push(`L’attribut ${a} est un entier ou absent (« — », p. 217).`);
    }
  }
  if (profil.armure !== null && profil.armure !== undefined && !ARMURES.some(a => a.id === profil.armure)) {
    erreurs.push(`Armure inconnue : ${profil.armure} (table p. 101).`);
  }
  for (const at of profil.attaques ?? []) {
    if (!TYPES_ATTAQUE.includes(at?.type)) erreurs.push(`Type d’attaque inconnu : ${at?.type} (attendu : melee ou distance).`);
  }
  return erreurs;
}

export const trouverProfil = (reserve, id) => reserve.profils.find(p => p.id === id) ?? null;

export function ajouterProfil(reserve, donnees) {
  const profil = normaliserProfil(donnees);
  const erreurs = validerProfil(profil);
  if (erreurs.length) throw new Error(erreurs.join(' '));
  const ids = reserve.profils.map(p => p.id);
  if (profil.id !== null && ids.includes(profil.id)) throw new Error(`Un profil porte déjà l’id « ${profil.id} ».`);
  profil.id = profil.id ?? idDepuisNom(profil.nom, ids);
  return { ...reserve, profils: [...reserve.profils, profil] };
}

/** Fusionne `changements` (les attributs se fusionnent un à un). L'id ne change pas. */
export function modifierProfil(reserve, id, changements = {}) {
  changements = changements ?? {};
  const ancien = trouverProfil(reserve, id);
  if (!ancien) throw new Error(`Profil introuvable : ${id}.`);
  if (changements.id !== undefined && changements.id !== id) throw new Error('L’id d’un profil ne se modifie pas.');
  const profil = normaliserProfil({
    ...ancien, ...changements, id,
    attributs: { ...ancien.attributs, ...(changements.attributs ?? {}) },
    magie: changements.magie === undefined ? ancien.magie
      : (changements.magie === null || ancien.magie === null ? changements.magie : { ...ancien.magie, ...changements.magie }),
    immunites: {
      degats: changements.immunites?.degats ?? ancien.immunites?.degats ?? [],
      afflictions: changements.immunites?.afflictions ?? ancien.immunites?.afflictions ?? []
    }
  });
  if (ancien.kind === 'PJ' && profil.kind !== 'PJ') throw new Error('Un PJ ne peut pas devenir un PNJ ou une créature.');
  const erreurs = validerProfil(profil);
  if (erreurs.length) throw new Error(erreurs.join(' '));
  return { ...reserve, profils: reserve.profils.map(p => (p.id === id ? profil : p)) };
}

export function supprimerProfil(reserve, id) {
  if (!trouverProfil(reserve, id)) throw new Error(`Profil introuvable : ${id}.`);
  return { ...reserve, profils: reserve.profils.filter(p => p.id !== id) };
}

// ---------------------------------------------------------------------------
// Valeurs dérivées (p. 34, p. 37)
// ---------------------------------------------------------------------------

/**
 * Valeurs dérivées d'un profil :
 * - `modificateurs` : modificateur de chaque attribut (valeur − 10, p. 33), null quand l'attribut
 *   est absent (« — ») ;
 * - `defense` : la valeur écrite sur la fiche prime ; sinon Défense = Agilité, que l'armure remplace
 *   ou augmente, plus le bouclier (p. 34, p. 101, p. 103) ;
 * - `perception` : la valeur écrite sur la fiche prime ; sinon Perception = Intellect (p. 34) ;
 * - `vitesseGuerison` : quart de la Santé, minimum 1 (p. 34) ;
 * - `seuilBlesse` : la créature est blessée quand les dégâts atteignent la moitié de sa Santé
 *   (p. 34), soit ceil(Santé / 2) ;
 * - `tailleCases` / `allonge` : Gabarit en cases (1 case = 1 m) et allonge, p. 37.
 */
export function valeursDerivees(profil) {
  const attributs = profil.attributs ?? {};
  const modificateurs = {};
  for (const a of ATTRIBUTS) {
    const v = attributs[a];
    modificateurs[a] = v === null || v === undefined ? null : modificateur(v);
  }
  const defenseEcrite = profil.defense ?? null;
  return {
    modificateurs,
    defense: defenseEcrite !== null ? defenseEcrite : (attributs.agilite === null || attributs.agilite === undefined ? null : defenseAvecArmure({
      agilite: attributs.agilite,
      armure: profil.armure ?? null,
      bouclier: profil.bouclier ?? 0
    })), // sans Défense écrite ni Agilité : vide
    perception: profil.perception ?? (attributs.intellect ?? null),
    vitesseGuerison: vitesseGuerison(profil.sante ?? 0),
    seuilBlesse: Math.ceil((Number(profil.sante) || 0) / 2),
    tailleCases: tailleEnCases(profil.gabarit),
    allonge: allonge(profil.gabarit)
  };
}
