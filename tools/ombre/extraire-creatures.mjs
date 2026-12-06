#!/usr/bin/env node
/**
 * Extracteur déterministe des fiches de créatures de « L'Ombre du Seigneur Démon ».
 *
 * Usage :
 *   node tools/ombre/extraire-creatures.mjs <texte-extrait.txt> <sigle> <offset-pages> <page-pdf-debut> <page-pdf-fin> <sortie.js>
 *
 * Exemple (livre de base, fiches des pages PDF 220 à 276, page imprimée = page PDF − 2) :
 *   node tools/ombre/extraire-creatures.mjs \
 *     tmp/ombre/livres-brut/1173_osd_01_ombre_seigneur_demon_web_v1.txt \
 *     LDB 2 220 276 ombre/donnees/bestiaire-ldb.js
 *
 * Le texte extrait contient une ligne « === PAGE PDF n === » par page. Une fiche commence à une
 * ligne de nom en capitales suivie d'un caractère \b (le nom peut être sur la ligne du dessus, et
 * la ligne « DIFFICULTÉ n » peut être collée au \b) ; elle se termine à la prose de la créature
 * suivante ou à la fiche suivante. En-têtes (« Bestiaire 10 »), pieds de page (numéro imprimé) et
 * filigrane (adresse e-mail) sont ignorés et ne sont jamais recopiés. Espaces insécables (U+202F,
 * U+00A0) normalisées ; tirets U+2011/U+2013 ramenés à « - ». Aucune valeur n'est inventée : ce que
 * la fiche ne dit pas reste null ou vide.
 *
 * Les pages à deux colonnes mettent parfois des lignes hors ordre. Une table CORRECTIONS documentée
 * (ci-dessous, après le parsing) cite pour chaque correction la page imprimée et la raison ; elle est
 * appliquée après le parsing et ne fait que déplacer des entrées déjà parsées d'une fiche à l'autre,
 * ou récupérer dans les lignes orphelines (après la prose, même page PDF) d'une fiche les entrées que
 * le parse normal a laissées de côté. Aucun texte n'est réécrit.
 *
 * Module réutilisable : les fonctions de parsing (construireLignes, detecterMarqueurs, classer,
 * extraireFiche, extraireFiches…) sont exportées pour `tools/ombre/extraire-creatures-supplements.mjs`
 * (créatures et PNJ des suppléments, marqueurs détectés par l'inventaire). Le CLI ci-dessous ne tourne
 * que quand le fichier est exécuté directement.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SORTS_LDB } from '../../ombre/donnees/sorts-ldb.js';
import { ARMURES } from '../../ombre/regles.js';

// ---------------------------------------------------------------------------
// Normalisation
// ---------------------------------------------------------------------------

/** Espaces normalisées (U+202F, U+00A0…), tirets U+2011/U+2013 → « - », espaces multiples → une. */
export const normaliserLigne = s => s
  .replace(/[  ]/g, ' ')
  .replace(/[‑–]/g, '-')
  .replace(/\s+/g, ' ')
  .trim();

/** Minuscules sans accents, espaces remplacés par des tirets (ids d'afflictions, d'armures…). */
export const cleMinuscule = s => String(s)
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().trim().replace(/\s+/g, '-');

// ---------------------------------------------------------------------------
// Lecture du texte extrait en pages et en lignes
// ---------------------------------------------------------------------------

/** Pages du texte extrait : { pagePdf -> texte de la page }. */
export const decouperPages = texte => {
  const morceaux = texte.split(/=== PAGE PDF (\d+) ===\n/);
  const pages = {};
  for (let i = 1; i < morceaux.length; i += 2) pages[Number(morceaux[i])] = morceaux[i + 1];
  return pages;
};

/**
 * Lignes normalisées des pages PDF demandées, avec leur page PDF ; en-têtes, pieds et filigrane
 * ignorés. `ignorer(p, l)` permet d'ignorer des lignes supplémentaires (en-têtes courants propres
 * à un supplément, par exemple).
 */
export function construireLignes(pages, pageDebut, pageFin, ignorer = null) {
  const lignes = [];
  for (let p = pageDebut; p <= pageFin; p++) {
    for (const brut of (pages[p] ?? '').split('\n')) {
      const l = normaliserLigne(brut);
      if (!l) continue;
      if (l.includes('@')) continue; // filigrane (adresse e-mail)
      if (/^\d+$/.test(l)) continue; // numéro de page imprimé en pied de page
      if (/^\d+\s/.test(l)) continue; // en-tête « 10 Bestiaire », « 11 une année sans pluie », tables « 5 ou moins »…
      if (/^[a-zà-ÿ].*\s\d+$/.test(l)) continue; // en-tête de chapitre « une année sans pluie 11 »
      if (/^Bestiaire \d+$/.test(l)) continue; // en-tête « Bestiaire 10 »
      if (ignorer && ignorer(p, l)) continue;
      lignes.push({ p, l });
    }
  }
  return lignes;
}

// ---------------------------------------------------------------------------
// Détection des débuts de fiche (nom en capitales + \b)
// ---------------------------------------------------------------------------

export function detecterMarqueurs(lignes) {
  const marqueurs = [];
  for (let i = 0; i < lignes.length; i++) {
    if (!lignes[i].l.includes('\x08')) continue;
    const [avant, ...apres] = lignes[i].l.split('\x08');
    let nom = avant.trim();
    if (!nom) { // nom en capitales sur une ligne précédente (séparée par un blanc)
      for (let j = i - 1; j >= 0 && !nom; j--) if (lignes[j].l) nom = lignes[j].l;
    }
    marqueurs.push({ i, p: lignes[i].p, nom, suite: apres.join('').trim() });
  }
  return marqueurs;
}

// ---------------------------------------------------------------------------
// Expressions régulières des lignes de fiche
// ---------------------------------------------------------------------------

export const RE_SECTION = /^(OPTIONS D.ATTAQUE|ATTAQUES SPÉCIALES|ACTIONS SPÉCIALES|MAGIE|FIN DU ROUND)\b\s*(.*)$/;
// Nom d'entrée en capitales : une ligne commençant par une minuscule est une continuation, pas une entrée.
export const RE_TRAIT = /^([A-ZÀ-Þ«“][^.;]{1,59})\. (.+)$/;
// Attaque : « Nom (mêlée) +3 (1d6) », « Nom (portée longue) +3 avec 2 avantages (2d6) », « Nom +5 (1d3) »…
// Variantes suppléments : « avec 1 avantage ou 2 avantages contre une cible effrayée » (TEM p. 2),
// « avec 2 avantages contre l’Agilité de la cible » (CMP p. 49), « avec 1 avantage, ou 2 avantages contre
// une cible saisie » (ARC p. 35), « avec 1 avantage plus 2 avantages si la cible est saisie » (CMP p. 52),
// « +5 plus 1 avantage » (CMP p. 171) ; plusieurs parenthèses avant le bonus (CMP p. 49 « Crochets (forme
// d’araignée uniquement) (mêlée) +3 … ») ; parenthèse de note sans chiffre entre le bonus et les dégâts
// (« Rapière (mêlée) +3 (Agilité) (1d6 + 1 plus Poison) », AT2 p. 28) ; portée imprimée sans « portée »
// (« Arc long (longue) +2 (1d6 + 1) », CMP p. 51).
export const RE_ATTAQUE = /^([^()]+?)\s*((?:\([^)]*\)\s*)*)([+-]?\d+)\s*((?:(?:avec\s+(?:\d+|un|une|deux|trois|quatre|cinq|six)\s+(?:avantages?|désavantages?)(?:[\s,]*(?:ou|plus)\s+\d+\s+avantages?(?:\s+(?:contre|si)\s+[^()]+)?|\s+contre\s+[^()]+)?|plus\s+(?:\d+|un|une|deux|trois|quatre|cinq|six)\s+(?:avantages?|désavantages?)|\((?![^)]*\d)[^)]*\))\s*)*)\(([^)]*)\)(.*)$/;
export const RE_DESCRIPTEUR = /^(.+?)\s*(?:(effrayante|terrifiante|effrayant|terrifiant)\s+)?(\([^)]+\)\s+)?de Gabarit (.+)$/;
export const RE_PERCEPTION = /^Perception (\d+) \(([^)]*)\)\s*(?:;\s*(.*))?$/;
// « Defense » sans accent (ATL p. 60) ; Santé non chiffrée (« — », « spécial », « égale à… ») tolérée
// (suppléments) ; une note peut suivre la Santé (« 20 + votre valeur de Santé »).
export const RE_DEFENSE = /^D[ée]fense (\d+)\s*(?:\(([^)]*)\))?\s*;?\s*Santé\s+(?:(\d+)([^;]*)|([^;]*?))\s*(?:;\s*Folie\s+([^;]+?))?\s*(?:;\s*Corruption\s+([^;]+?))?\s*;?\s*$/;
// « Speed » : artefact anglais de l'extraction (p. 235) ; « Vitesse 8 (en armure) » : note entre parenthèses (ARC).
// « Vitesse — (se déplace avec le kraken) » : valeur non chiffrée (ARC p. 35, suppléments).
export const RE_VITESSE = /^(?:Vitesse|Speed) (\d+|—)\s*,?\s*(?:;\s*(.*)|\(\s*([^)]*?)\s*\))?\s*$/;
export const RE_PUISSANCE = /^Puissance (\d+)\s*(.*)$/;

export function classer(l, section) {
  if (l.includes('\x08')) return 'marqueur';
  if (/^DIFFICULTÉ \d/.test(l)) return 'diff';
  // descripteur de gabarit : en tête de ligne, en capitales, sans ponctuation avant « de Gabarit »
  const iGabarit = l.indexOf('de Gabarit ');
  if (iGabarit > 0 && !/[.;]/.test(l.slice(0, iGabarit)) && /^[A-ZÀ-Þ]/.test(l)) return 'descripteur';
  if (/^Gabarit \d/.test(l)) return 'descripteur'; // « Gabarit 10 Perception… » seul en tête de ligne (Tentacule de kraken, ARC p. 35)
  if (/^Perception \d/.test(l)) return 'perception';
  if (/^D[ée]fense \d/.test(l)) return 'defense';
  if (/^Force (?:\d|—)/.test(l)) return 'attributs';
  if (/^(?:Vitesse|Speed) (?:\d|—)/.test(l)) return 'vitesse';
  if (/^Immunit/.test(l)) return 'immunites';
  if (RE_SECTION.test(l)) return 'section';
  if (/^Puissance \d/.test(l)) return 'puissance';
  // une ligne en forme d'attaque peut apparaître dans OPTIONS D'ATTAQUE comme dans ATTAQUES SPÉCIALES (ex. Ombre)
  if (section && (section.startsWith('OPTIONS') || section === 'ATTAQUES SPÉCIALES') && RE_ATTAQUE.test(l)) return 'attaque';
  if (section === 'MAGIE' && /\(\d+\)/.test(l) && !RE_TRAIT.test(l)) return 'sort';
  if (RE_TRAIT.test(l)) return 'trait';
  return 'prose';
}

/** Découpe une ligne dont plusieurs lignes de stats ont été collées par l'extraction. « Force — » :
 * attribut non chiffré collé après la Santé (CMP p. 49 « Santé 100 Force —, Agilité 16… », ATL p. 21, 22, 59). */
export const decouperStats = l => l.split(/ (?=(?:DIFFICULTÉ \d|Perception \d|D[ée]fense \d|Force (?:\d|—)|(?:Vitesse|Speed) (?:\d|— \()|Immunités? |Puissance \d))/);

// ---------------------------------------------------------------------------
// Tables de correspondance
// ---------------------------------------------------------------------------

export const EFFROIS = { effrayant: 'effrayant', effrayante: 'effrayant', terrifiant: 'terrifiant', terrifiante: 'terrifiant' };
export const ATTR_NOMS = { Force: 'force', Agilité: 'agilite', Intellect: 'intellect', Volonté: 'volonte' };
export const NB_MOTS = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6 };

/**
 * Afflictions du livre → ids du module des profils. « sidéré » lu comme stupéfait (arbitrage du MJ).
 * Clés normalisées (minuscules, sans accents, espaces → tirets) : « à terre » → a-terre, « stupéfait » → stupefait…
 */
export const AFFLICTIONS = {};
for (const id of ['affaibli', 'assourdi', 'a-terre', 'aveugle', 'charme', 'contraint', 'effraye', 'empoisonne',
  'endormi', 'etourdi', 'fatigue', 'immobilise', 'inconscient', 'malade', 'ralenti', 'saisi', 'stupefait', 'surpris', 'vulnerable']) {
  AFFLICTIONS[id] = id;
}
AFFLICTIONS['sidere'] = 'stupefait'; // « sidéré »

export const idTradition = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const nombreOuNull = v => {
  const t = String(v ?? '').trim();
  if (t === '' || t === '—') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
};

/** Nom en capitales → capitalisation normale (mots de liaison en minuscules, apostrophe typographique). */
const MINEURS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'dans', 'en', 'et', 'à', 'au', 'aux', 'un', 'une', 'ou', 'sur', 'sous', 'par']);
export function nomDepuisCapitales(caps) {
  return caps.trim().split(/\s+/).map((mot, i) => {
    const m = mot.toLowerCase().replace(/'/g, '’');
    if (i > 0 && (MINEURS.has(m) || /^(d|l|n|s|j|qu)’.+/.test(m))) return m;
    return m.charAt(0).toUpperCase() + m.slice(1);
  }).join(' ');
}

// ---------------------------------------------------------------------------
// Parsing des morceaux de ligne
// ---------------------------------------------------------------------------

export function parseAttaques(s, cr, etat) {
  let reste = s.trim();
  while (reste) {
    const m = reste.match(RE_ATTAQUE);
    if (!m) break;
    const [, nom, parensBrutes, bonus, tail, degatsBruts, apres] = m;
    const attaque = { nom: nom.trim(), type: 'melee', portee: null, bonus: Number(bonus), avantages: 0, degats: '', extra20: null, allonge: 0 };
    const note = txt => { attaque.notes = attaque.notes ? `${attaque.notes} ; ${txt}` : txt; };
    // parenthèses avant le bonus : celle de type (mêlée, distance, portée…) en tête, les autres en note
    // (« Crochets (forme d’araignée uniquement) (mêlée) +3 … », CMP p. 49)
    const parens = [...(parensBrutes || '').matchAll(/\(([^)]*)\)/g)].map(x => x[1].trim()).filter(Boolean);
    // option suppléments : « (Mêlée) » avec une capitale (NEC p. 11, OSD_11…txt l. 534)
    const iType = parens.findIndex(p => (etat.suppl ? /mêlée|distance|portée|courte|moyenne|longue|extrême/i : /mêlée|distance|portée|courte|moyenne|longue|extrême/).test(p));
    const typePart = iType >= 0 ? (etat.suppl ? parens.splice(iType, 1)[0].replace(/^Mêlée/, 'mêlée') : parens.splice(iType, 1)[0]) : '';
    for (const p of parens) note(p);
    if (typePart) {
      const portee = typePart.match(/(?:portée\s+)?(courte|moyenne|longue|extrême)/);
      if (portee) {
        // « mêlée ou portée courte » : l’arme se maniée au corps à corps ET peut être lancée à portée courte ;
        // « (longue) » seul : portée imprimée sans « portée » (CMP p. 51 « Arc long (longue) +2 … »)
        if (/mêlée/.test(typePart)) attaque.portee = portee[1];
        else { attaque.type = 'distance'; attaque.portee = portee[1]; }
      }
      // « (mêlée, allonge +2) » : virgule et non « ; » (CMP p. 171)
      for (const part of typePart.split(/[;,]/).map(x => x.trim()).filter(Boolean).slice(1)) {
        const al = part.match(/allonge \+(\d+)/);
        if (al) attaque.allonge = Number(al[1]);
        else note(part);
      }
    }
    // entre le bonus et les dégâts : « avec N avantages » (compte), « plus N avantages » sans « avec »
    // (CMP p. 171), parenthèses de note sans chiffre (« (Agilité) », AT2 p. 28 ; « (Force) », SEC p. 175)
    // et clauses conditionnelles (« ou 2 avantages contre… », « plus 2 avantages si… », « contre l’Agilité… »)
    let tailReste = (tail || '').trim();
    const mAvec = tailReste.match(/avec\s+(\d+|un|une|deux|trois|quatre|cinq|six)\s+(avantages?|désavantages?)/);
    const mCompte = mAvec || tailReste.match(/plus\s+(\d+|un|une|deux|trois|quatre|cinq|six)\s+(avantages?|désavantages?)/);
    if (mCompte) {
      const n = NB_MOTS[mCompte[1]] ?? Number(mCompte[1]);
      attaque.avantages = /désavantage/.test(mCompte[2]) ? -n : n;
      tailReste = (tailReste.slice(0, mCompte.index) + ' ' + tailReste.slice(mCompte.index + mCompte[0].length)).trim();
    }
    for (const p of tailReste.matchAll(/\(([^)]*)\)/g)) if (!/\d/.test(p[1])) note(p[1].trim());
    const cond = tailReste.replace(/\([^)]*\)/g, ' ').replace(/[\s,]+/g, ' ').trim();
    if (cond) note(cond);
    let degats = degatsBruts.trim();
    const m20 = degats.match(/^(.*?) sur un jet d.attaque (?:de )?20\+(.*)$/); // « de 20+ » : NEC p. 3
    if (m20) { // « plus X sur un jet d'attaque 20+ » → extra20, le reste dans degats
      const clause = m20[1].trim();
      const suite = m20[2].trim();
      // « X sur un jet d’attaque 20+ » garde « et » à l’intérieur de X (« Saisir et mordre ») :
      // on coupe d’abord sur « plus » / « ou », et sur « et » seulement s’il n’y en a pas.
      let idx = -1, sep = '';
      for (const s2 of [' plus ', ', ou ', ' ou ']) {
        const j = clause.lastIndexOf(s2);
        if (j > idx) { idx = j; sep = s2; }
      }
      if (idx < 0) {
        const j = clause.lastIndexOf(' et ');
        if (j >= 0) { idx = j; sep = ' et '; }
      }
      if (idx >= 0) {
        attaque.extra20 = clause.slice(idx + sep.length).trim() + (suite ? ' ' + suite : '');
        degats = clause.slice(0, idx).trim();
      } else {
        attaque.extra20 = clause + (suite ? ' ' + suite : '');
        degats = '';
      }
    }
    attaque.degats = degats.replace(/,\s*$/, ''); // « 2d6 + 1, ou 2d6 + 13 sur un jet d’attaque 20+ »
    cr.attaques.push(attaque);
    reste = apres.trim();
    if (!reste || /^[.!?…\s]*$/.test(reste)) { reste = ''; continue; } // point final de la ligne d'attaque (CMP p. 171 « (2d6 + 2). »)
    if (reste.startsWith(';')) { attaque.texte = reste.slice(1).trim(); reste = ''; continue; }
    // option suppléments : effet de l'attaque en phrase après les dégâts (« …(1d6 …, plus Répandre la
    // maladie). La cible doit réussir un test de Force… », CMP p. 171)
    if (etat.suppl && /^\.\s+[A-ZÀ-Þ].*[.!?…]$/.test(reste)) { attaque.texte = reste.slice(1).trim(); reste = ''; continue; }
    // option suppléments : « plus X sur un jet d’attaque de 20+ » après les dégâts, hors parenthèses
    // (« …(1d6 + 2) plus Saisie déchirante sur un jet d’attaque de 20+ », CMP p. 171) → extra20
    const m20a = reste.match(/^plus\s+(.+?)\s+sur un jet d.attaque (?:de )?20\+(.*)$/);
    if (m20a) {
      attaque.extra20 = (m20a[1].trim() + (m20a[2].trim() ? ' ' + m20a[2].trim() : '')).trim();
      reste = '';
      continue;
    }
    // option suppléments : attaque suivante collée sur la même ligne, avant tout talent
    // (« … Morsure (mêlée) +5 avec 1 avantage (3d6) Pierre (courte) +5 (1d6 + 3) Démembrement. … », CMP p. 50)
    const m2 = reste.match(RE_ATTAQUE);
    if (m2 && !/\./.test(m2[1])) continue;
    const t = reste.match(RE_TRAIT); // talent d'attaque collé après l'attaque
    if (t) {
      // option suppléments : le talent est rattaché à l'attaque dont les dégâts citent son nom, pas
      // à celle qui le précède (ARC p. 141 : « Épée à deux mains … (5d6+3 plus Frappe puissante) » puis
      // « Rocher … (5d6+3) Frappe puissante. Si la cible… » ; la citation sur un 20+ reste sur l'attaque
      // suivante, SEC p. 128 : « …(2d6 plus Raillerie cinglante sur un jet d’attaque 20+) » puis
      // « Coup de bouclier … (1d6 plus 1d3) Raillerie cinglante. … »)
      const nomT = t[1].trim();
      const cite = etat.suppl ? cr.attaques.find(x => x !== attaque && (x.degats || '').includes(nomT)) : null;
      const cible = cite ?? attaque;
      (cible.talents = cible.talents || []).push({ nom: nomT, texte: t[2] });
      reste = '';
    }
  }
  if (reste) etat.termine = true; // reste illisible (prose collée) : fin de la fiche
}

export function parseSorts(s, magie, etat) {
  let reste = s.trim();
  // après un sort : virgules, espaces et astérisques de renvoi collés (« (2) *, ») ; option suppléments : un astérisque
  // suivi d'un texte de renvoi (« (4) *Consulter Compagnon… », ARC p. 173) reste pour la note
  const apresSort = r => etat.suppl ? r.replace(/^(?:[\s,]|\*(?![\s*]*(?:[A-ZÀ-Þ]|voir\b)))+/, '') : r.replace(/^[\s,*]+/, '');
  while (reste) {
    // option suppléments : renvoi de bas de page après les sorts, gardé en note (« … fantasme (1) *Nouveau sort décrit
    // dans ce supplément », SEC p. 127 ; « (2) * voir Compagnon du Seigneur Démon Si vous n’avez pas… », ATL p. 165 ;
    // « vivisection (1) * *Ces sorts sont décrits… », ATL p. 118)
    const renvoi = etat.suppl && reste.match(/^\s*(\*[\s*]*(?:[A-ZÀ-Þ]|voir\b).*)$/);
    if (renvoi) { etat.notes.push(`Renvoi : ${renvoi[1].trim()}`); reste = ''; break; }
    reste = reste.replace(/^[\s,*]+/, ''); // « *, » : note de bas de page après un sort (ATL p. 118 « langue de serpent (2) *, visage effroyable (1) *… »)
    if (!reste) break;
    // option suppléments : tradition suivie d'un sort imprimé avec une capitale (ARC p. 173, OSD_08…txt l. 8912
    // « Vie Perception de la vie (4) Technomancie rafistolage (4) »)
    const tc = etat.suppl && reste.match(/^([A-ZÀ-Þ][a-zà-ÿœæ]+)\s+([A-ZÀ-Þ][a-zà-ÿœæ’']*(?:\s+[a-zà-ÿœæ’'][^()]*?)?)\s*\((\d+)\)/);
    if (tc && !/^(?:Puissance)$/.test(tc[1])) {
      etat.tradition = idTradition(tc[1]);
      magie.sorts.push({ tradition: etat.tradition, nom: tc[2].trim(), utilisations: Number(tc[3]) });
      reste = apresSort(reste.slice(tc[0].length));
      continue;
    }
    // tradition suivie d'un nom de sort ; condition éventuelle entre parenthèses gardée en note
    // (« Feu (avec l’Œil du Seigneur Démon) souffle de feu (3) », CMP p. 136)
    const tm = reste.match(/^([A-ZÀ-Þ][^\s(]*)(?:\s*\(([^()]*[^()\d][^()]*)\))?\s+(?=[a-zà-ÿœæ’'])/);
    if (tm) {
      etat.tradition = idTradition(tm[1].replace(/\*+$/, '')); // « Télépathie** » : note de bas de page (SEC p. 128)
      if (tm[2]) etat.notes.push(`Magie : ${tm[1]} ${tm[2]}`);
      reste = reste.slice(tm[0].length); continue;
    }
    const sm = reste.match(/^([a-zà-ÿœæ’'\-][^()]*?)\s*\((\d+)\)/); // « nom du sort (utilisations) »
    if (sm) {
      magie.sorts.push({ tradition: etat.tradition, nom: sm[1].trim().replace(/\*+$/, ''), utilisations: Number(sm[2]) }); // « tentation* » : note de bas de page (SEC p. 128)
      reste = apresSort(reste.slice(sm[0].length));
      continue;
    }
    const cm = reste.match(/^([A-ZÀ-Þ][^\s(]*)\s*\((\d+)\)/); // sort en capitales sous la tradition courante
    if (cm) {
      magie.sorts.push({ tradition: etat.tradition, nom: cm[1], utilisations: Number(cm[2]) });
      reste = apresSort(reste.slice(cm[0].length));
      continue;
    }
    break;
  }
  // option suppléments : nom de sort en fin de bloc sans nombre d'utilisations imprimé (SEC p. 100, OSD_03…txt l. 4408
  // « Puissance 1 Féérie rétrécissement d’objet (2), feu follet ») : gardé en note, aucun nombre inventé
  // (nom court sans ponctuation : une phrase de prose recollée à la liste n'en est pas un, CMP p. 106 « doit être déposée. … »)
  if (etat.suppl && reste && /^[a-zà-ÿœæ’'][^().!?;:]*$/.test(reste.trim()) && reste.trim().split(/\s+/).length <= 5) etat.notes.push(`Sort sans utilisations : ${reste.trim()}`);
}

/**
 * Découpe un texte où plusieurs entrées « Nom. texte » sont collées ; les textes sont repris tels quels.
 * `opts.apresPoint` : une entrée collée commence en début de texte ou après un point
 * (« …Corruption. Tentation impie. … ») — sinon une espace avant suffit (fin de ligne Immunités).
 */
const sujetPropre = (nom, nomCreature) => {
  const m = nom.toLowerCase().match(/^(?:l’|l'|le |la |les |un |une )([a-zà-ÿœæ-]+)/);
  return !!m && m[1].length >= 4 && nomCreature.toLowerCase().split(/[\s,’']+/).includes(m[1]);
};

// ---------------------------------------------------------------------------
// Option suppléments : repérage d'une ligne qui nomme la créature de la fiche
// ---------------------------------------------------------------------------

const STOPWORDS_NOM = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'ou', 'à', 'au', 'aux', 'dans', 'en', 'sur', 'sous', 'par']);
const serrerMot = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/([a-zA-Z])[-‐‑](?=[a-zA-Z])/g, '$1').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]/g, '');
/** Une ligne nomme la créature si un de ses mots commence par son plus long mot significatif (≥ 5 lettres). */
const nommeCreature = (l, nom) => {
  const cle = String(nom).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/([a-zA-Z])[-‐‑](?=[a-zA-Z])/g, '$1').toLowerCase()
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae').split(/[^a-z0-9]+/)
    .filter(w => w.length >= 5 && !STOPWORDS_NOM.has(w)).sort((a, b) => b.length - a.length)[0];
  if (!cle) return false;
  return String(l).split(/\s+/).some(w => serrerMot(w).startsWith(cle));
};
export const decouperTraitsColles = (texte, opts) => {
  // `apresPoint` : début de texte ou après « . », « ! », « ? », « … » ou « ) » suivi d'une espace
  // (« …(Téléportation rang 2) Maîtrise des sorts. … », ATL p. 60)
  const re = opts?.apresPoint ? /(?:^|(?<=[.!?…)] ))([A-ZÀ-Þ«“][^.;]{1,59})\. /g : /([A-ZÀ-Þ«“][^.;]{1,59})\. /g;
  const coupures = [...texte.matchAll(re)]
    .map(m => ({ nom: m[1], i: m.index, fin: m.index + m[0].length }))
    // un nom de trait fait au plus 4 mots et ne se termine pas par un chiffre (« …sa Défense est réduite à 16. » est une phrase)
    .filter(c => !/\d$/.test(c.nom) && c.nom.split(/\s+/).length <= 4)
    // `opts.nomCreature` : une phrase dont le sujet est la créature n'est pas un nom d'entrée
    // (« Voleter. L’ouvrier déploie ses ailes. Il peut… », AT2 p. 48)
    .filter(c => !opts?.nomCreature || !sujetPropre(c.nom, opts.nomCreature))
    // option suppléments : une phrase dont le sujet est un nom générique (« La cible est saisie. »,
    // CMP p. 171) n'est pas un nom d'entrée
    .filter(c => !opts?.nomCreature || !/^(?:l[ae]s?|l['’]|un|une)\s+(?:cible|créature|proie|victime|personne|animal|ennemi|adversaire|attaquant)\b/i.test(c.nom));
  return coupures.map((c, j) => ({
    nom: c.nom,
    texte: texte.slice(c.fin, j + 1 < coupures.length ? coupures[j + 1].i : texte.length).trim()
  }));
};

/**
 * Parse une ligne « Immunités … ». Options (suppléments, `opts.traitsColles`) : un trait peut être
 * collé à la fin d'un segment (« … ; charmé, malade Se tortiller. Un kobold… », SEC p. 95-96) —
 * le segment est alors coupé avant « Nom. » et les traits collés sont renvoyés (null sinon).
 */
export function parseImmunites(l, cr, opts) {
  const reste = l.replace(/^Immunit(é|e)s?\s+/, '');
  const degats = [], afflictions = [], autres = [], autresEntiers = [];
  let colles = '';
  for (const seg of reste.split(';')) {
    let s = seg.trim();
    if (!s) continue;
    // après le premier trait collé, un « ; » appartient au texte du trait (« …remonter sa clef ; s’il
    // n’est pas neutralisé… », CMP p. 132) : la suite n'est plus une immunité
    if (opts?.traitsColles && colles) { colles += ' ; ' + s; continue; }
    if (opts?.traitsColles) {
      // trait collé en fin de segment ; « cumul de Folie » est une immunité, pas le début d'un nom (CMP p. 165,
      // OSD_05…txt l. 7497 « Immunité cumul de Folie Démence du hurlement. Quand… ») ; nom de cinq mots au plus,
      // le plus proche du point (SEC p. 96, l. 4248 « …de la Mort et de l’Interdit Perception augmentée. Les… »)
      const masque = s.replace(/cumul de Folie/g, m => m.replace(/F/, 'f'));
      const mt = [...masque.matchAll(/ (?=([A-ZÀ-Þ«“][^.;]{1,59})\. )/g)].find(x => x[1].split(/\s+/).length <= 5)
        ?? masque.match(/ ([A-ZÀ-Þ«“][^.;]{1,59})\. /);
      if (mt) { colles += (colles ? ' ' : '') + s.slice(mt.index + 1); s = s.slice(0, mt.index).trim(); }
      // « charmé, malade : sorts des traditions de la Malédiction, de la Mort et de l’Interdit » (SEC p. 96) :
      // ce qui suit « : » est une seule immunité
      const iDeuxPoints = s.indexOf(' : ');
      if (iDeuxPoints >= 0 && !/dégâts/.test(s)) {
        const apres = s.slice(iDeuxPoints + 3).trim();
        s = s.slice(0, iDeuxPoints).trim();
        if (apres) autresEntiers.push(apres);
      }
    }
    if (/dégâts/.test(s)) { // sources de dégâts avant le premier « ; » ou « dégâts des X ou du Y »
      const d = s.replace(/^.*?dégâts\s+/, '');
      for (let tok of d.split(/,| ou | et /)) {
        tok = tok.trim()
          .replace(/^(de|du|des|la|le|les|l’|l'|d’|d')\s+/, '')
          .replace(/^(de|du|des|la|le|les|l’|l'|d’|d')\s+/, '')
          .trim();
        if (opts?.traitsColles) tok = tok.replace(/[.;]+$/, '');
        if (tok && !degats.includes(tok)) degats.push(tok);
      }
    } else { // afflictions après le « ; » (ou seules)
      for (let tok of s.split(/,| et /)) {
        tok = tok.trim();
        if (opts?.traitsColles) tok = tok.replace(/[.;]+$/, '');
        if (!tok) continue;
        const id = AFFLICTIONS[cleMinuscule(tok)];
        if (id) { if (!afflictions.includes(id)) afflictions.push(id); }
        else if (!autres.includes(tok)) autres.push(tok); // ex. « cumul de Folie »
      }
    }
  }
  for (const a of autresEntiers) if (!autres.includes(a)) autres.push(a);
  cr.immunites = { degats, afflictions };
  if (autres.length) cr.immunites.autres = autres;
  // après le premier, un trait collé suit une fin de phrase (« …se déplacer à sa Vitesse. De plus… »,
  // SEC p. 124, n'est pas un trait « Vitesse »)
  if (opts?.traitsColles && colles) return decouperTraitsColles(colles, { apresPoint: true, nomCreature: cr.nom });
  return null;
}

// ---------------------------------------------------------------------------
// Extraction d'une fiche
// ---------------------------------------------------------------------------

/**
 * Parse une fiche. `ctx` : { sigle, offset, avertissements, opts } — `opts` : { reprendreApresProse,
 * pageMax } (corrections « reprendre »). Le marqueur : { i, p, nom, suite } (nom en capitales).
 */
export function extraireFiche(marqueur, lignesBlock, ctx) {
  const sigleLivre = ctx.sigle;
  const OFFSET = ctx.offset;
  const avertissements = ctx.avertissements;
  const opts = ctx.opts ?? {};
  const cr = {
    nom: nomDepuisCapitales(marqueur.nom),
    kind: 'CREATURE',
    camp: 'ennemi',
    difficulte: null,
    descripteur: '',
    effroi: null,
    gabarit: '1',
    perception: null,
    sens: [],
    defense: null,
    armure: null,
    bouclier: 0,
    sante: null,
    folie: null,
    corruption: null,
    attributs: { force: null, agilite: null, intellect: null, volonte: null },
    vitesse: null,
    deplacements: [],
    immunites: { degats: [], afflictions: [] },
    traits: [],
    attaques: [],
    attaquesSpeciales: [],
    actionsSpeciales: [],
    magie: null,
    finDuRound: [],
    adversaireEpique: false,
    deuxTetes: false,
    source: { livre: sigleLivre, page: marqueur.p - OFFSET }
  };
  const etat = { section: null, tradition: null, termine: false, notes: [], dernierCls: null, dernierEntry: null, runs: [], aDescripteur: false, suppl: !!opts.traitsColles };

  // 1) lignes de stats collées découpées ; suite collée au \b du marqueur (« …\bDIFFICULTÉ 5 »)
  //    chaque morceau garde sa page PDF (utilisée par les corrections « reprendre »)
  const brutes = [];
  if (marqueur.suite) for (const part of decouperStats(marqueur.suite)) if (part) brutes.push({ l: part, p: marqueur.p });
  // note de l'adaptateur des suppléments (\u0003 en tête de ligne, ex. table « d6 Forme » imprimée au
  // milieu de la fiche, ARC p. 33) : jamais découpée, jamais fusionnée
  for (const { p, l, titreBloc } of lignesBlock) {
    for (const part of (l.startsWith('\u0003') ? [l] : decouperStats(l))) if (part) brutes.push(titreBloc ? { l: part, p, titreBloc } : { l: part, p });
  }

  // 2) classification avec suivi de la section courante (comme pendant le parsing)
  let sec = null;
  const cls = brutes.map(b => { const c = classer(b.l, sec); if (c === 'section') sec = b.l.match(RE_SECTION)[1]; return c; });
  const sectionPlusTard = cls.map((_, i) => cls.slice(i + 1).some(c => c === 'section'));

  // 3) recollage des lignes coupées en cours de phrase :
  //    (a) ligne commençant par une minuscule après une ligne non terminée ;
  //    (b) phrase commençant par une capitale et terminée, continuant une ligne d'attaque, lorsqu'une
  //        section suit plus loin dans la fiche (ex. « En cas d’échec, elle obtient 1 point de Folie. » avant MAGIE) ;
  //    (c) nom de sort repris en début de ligne suivante dans une liste MAGIE (« vision / arcanique »,
  //        « fantasmago- / rie ») : on recolle à la ligne précédente, sans le trait d’union.
  const fusionnees = [];
  for (let i = 0; i < brutes.length; i++) {
    const { l, p } = brutes[i];
    // note de l'adaptateur des suppléments (\u0003) : ligne à part, aucune fusion
    if (opts.traitsColles && l.startsWith('\u0003')) { fusionnees.push({ l, cls: 'note', p }); continue; }
    const dernier = fusionnees[fusionnees.length - 1];
    const apres = dernier !== undefined && dernier.cls !== 'prose' && dernier.cls !== 'note';
    // suite en tête de page suivante : elle ne continue la ligne précédente que si celle-ci est une entrée
    // « Nom. texte » (ou une ligne à entrée ouverte, ex. Immunités suivie d'un trait collé) — après une
    // simple ligne de statistiques, c'est la prose de la page (Ombre, ARC p. 113, OSD_08…txt l. 5756 →
    // 5766 « dans une bulle de force magique… » ; à l'inverse Gunyain, SEC p. 82, l. 3544 → 3550, dont la
    // ligne se termine au milieu du trait « Dévorer les damnés. … ou devient », continue bien)
    const entreeOuverte = dernier !== undefined && /[A-ZÀ-Þ«“][^.;]{1,59}\. /.test(dernier.l) && !/[.!?…]$/.test(dernier.l.trim());
    const pageOuEntreOuverte = !opts.traitsColles || !dernier || p === dernier.p || dernier.cls === 'trait' || entreeOuverte;
    const condA = cls[i] === 'prose' && apres && pageOuEntreOuverte && !/[.!?…]$/.test(dernier.l) && /^[a-zà-ÿœæ(«“]/.test(l);
    const condB = cls[i] === 'prose' && dernier !== undefined && dernier.cls === 'attaque'
      && /^[A-ZÀ-Þ]/.test(l) && /[.!?…]$/.test(l) && sectionPlusTard[i];
    // option suppléments : nombre d'utilisations seul en début de ligne (« …pensées partagées » / « (4), poignard
    // mental (2)… », ARC p. 80 ; « repousser le fer* » / « (1), habits d’étoiles* (1)… », NEC p. 10)
    const condC = cls[i] === 'sort' && apres && !/[.!?…]$/.test(dernier.l)
      && (/^[a-zà-ÿœæ’'\-]/.test(l) || (opts.traitsColles && /^\(\d+\)/.test(l)));
    // option suppléments, juste avant une section :
    //  (d) second paragraphe d'une entrée (« Tant qu’il est un objet, l’automate… », CMP p. 132 ;
    //      « Une fois que le vol a utilisé Crépissage… », CMP p. 171) recollé à l'entrée ;
    //  (e) nom d'entrée seul sur sa ligne, texte à la ligne suivante (« Détenteur de l’Œil (avec l’Œil
    //      du Seigneur Démon). » / « Katandramus gagne… », CMP p. 136) : les deux lignes forment l'entrée.
    //      (y compris une entrée collée à l'en-tête de section : « ACTIONS SPÉCIALES Forme d’enfant. … » puis « Tant
    //      qu’il est sous forme d’un enfant… » avant la MAGIE, SEC p. 127, OSD_03…txt l. 5853-5879)
    const entreeAvant = dernier !== undefined && /[.!?…]$/.test(dernier.l)
      && (dernier.cls === 'trait' || (dernier.cls === 'immunites' && /\. /.test(dernier.l))
        || (opts.traitsColles && dernier.cls === 'section' && RE_TRAIT.test(dernier.l.match(RE_SECTION)?.[2] ?? '')));
    //      jusqu'à trois paragraphes (« En tant qu’objet, Hérisse… » / « Une créature qui peut… ; s’il n’est
    //      pas redevenu un » / « objet parce que… », AT2 p. 10-11), chacun terminé ou poursuivi en minuscule
    const avantSection = (() => { let j = i + 1; while (j < brutes.length && cls[j] === 'prose' && j - i <= 3) j++; return cls[j] === 'section'; })();
    const condD = opts.traitsColles && cls[i] === 'prose' && entreeAvant && /^[A-ZÀ-Þ]/.test(l)
      && (/[.!?…]$/.test(l) || /^[a-zà-ÿœæ]/.test(brutes[i + 1]?.l ?? '')) && avantSection;
    const condE = opts.traitsColles && cls[i] === 'prose' && /^[A-ZÀ-Þ][^.]{1,70}\.$/.test(l)
      && cls[i + 1] === 'prose' && /^[A-ZÀ-Þ]/.test(brutes[i + 1].l) && cls[i + 2] === 'section';
    if (condE) { const lt = l + ' ' + brutes[i + 1].l; fusionnees.push({ l: lt, cls: classer(lt, null), p }); i++; continue; }
    //  (f) suite d'une ligne non terminée commençant par le nom de la créature (« …malade, stupéfait Horreur
    //      inconcevable. Quand un être est effrayé par » / « Druselle à cause du trait terrifiant… », ATL p. 75,
    //      OSD_04…txt l. 2392-2393) : la ligne est recollée, les traits collés sont découpés ensuite
    const premierMot = cr.nom.split(/[ ,]/)[0];
    const condF = opts.traitsColles && cls[i] === 'prose' && apres && !/[.!?…;,]$/.test(dernier.l)
      && premierMot.length >= 4 && l.startsWith(premierMot + ' ') && /^[a-zà-ÿœæ]/.test(l.slice(premierMot.length + 1));
    //  (g) mot de statistique pris pour un nom d'entrée après une ligne non terminée (« Charge du taureau. Ugran
    //      se déplace jusqu’à deux fois sa » / « Vitesse. À n’importe quel moment… », ATL p. 118, OSD_04…txt l. 3399-3400)
    const condG = opts.traitsColles && cls[i] === 'trait' && apres && dernier.cls === 'trait' && !/[.!?…;,]$/.test(dernier.l)
      && /^(?:Vitesse|Santé|Défense|Force|Agilité|Intellect|Volonté|Perception)\. /.test(l);
    //  (h) ligne coupée après un mot de liaison, suite commençant par une capitale (« …Vous vous déplacez jusqu’à
    //      votre » / « Vitesse et vous attaquez… », SEC p. 66, OSD_03…txt l. 2823-2824 ; « …dont la valeur de » /
    //      « Corruption est d’au moins 1… », SEC p. 82, l. 3543-3544)
    //      (pas une ligne en forme d'entrée : « Geler. … test de Force ou » / « Hybride. La forme… » est une table imprimée
    //      au milieu de la fiche, ARC p. 33)
    const condH = opts.traitsColles && cls[i] === 'prose' && apres && /^[A-ZÀ-Þ]/.test(l)
      && /\s(?:sa|son|ses|votre|vos|notre|leur|leurs|la|le|les|de|du|des|d’|l’|à|au|aux|dont|un|une|en|par|sur|et|ou)$/i.test(dernier.l);
    //  (i) liste numérotée poursuivie à la ligne suivante (« …1. La cible tombe à terre… » / « 2. La cible subit 1d6 dégâts
    //      supplémentaires. 3. … », ATL p. 80, OSD_04…txt l. 2519 et 2527)
    const condI = opts.traitsColles && cls[i] === 'prose' && apres && /^\d+\.\s+[A-ZÀ-Þ]/.test(l) && /(?:^|\s)1\.\s/.test(dernier.l);
    //  (j) liste à puces après « : » (« …jusqu’à ce qu’elle reprenne sa véritable forme : » / « bonus de +1 en Défense. » /
    //      « bonus de +2 en Vitesse. »…, AT2 p. 100, OSD_07…txt l. 4147-4155)
    const condJ = opts.traitsColles && cls[i] === 'prose' && apres && /^[a-zà-ÿœæ]/.test(l) && l.length < 80
      && /[.!?…]$/.test(dernier.l) && /:\s[^:]*$/.test(dernier.l);
    //      Quand la suite numérotée commence une nouvelle page, un repère \u0002 la sépare : elle est gardée entière en
    //      note après le parsing (voir plus bas, « suite après un saut de page »)
    if (condI && brutes[i - 1] && brutes[i - 1].p !== p) fusionnees[fusionnees.length - 1] = { l: dernier.l + ' \u0002 ' + l, cls: dernier.cls, p: dernier.p };
    else if (condA || condB || condD || condF || condG || condH || condI || condJ) fusionnees[fusionnees.length - 1] = { l: dernier.l + ' ' + l, cls: dernier.cls, p: dernier.p };
    else if (condC) fusionnees[fusionnees.length - 1] = /-$/.test(dernier.l)
      ? { l: dernier.l.slice(0, -1) + l, cls: dernier.cls, p: dernier.p }
      : { l: dernier.l + ' ' + l, cls: dernier.cls, p: dernier.p };
    else fusionnees.push(brutes[i].titreBloc ? { l, cls: cls[i], p, titreBloc: true } : { l, cls: cls[i], p });
  }

  // 4) parsing ligne à ligne ; la fiche s'arrête à la prose de la créature suivante
  const conteneur = () => {
    switch (etat.section) {
      case 'ATTAQUES SPÉCIALES': return 'attaquesSpeciales';
      case 'ACTIONS SPÉCIALES': return 'actionsSpeciales';
      case 'FIN DU ROUND': return 'finDuRound';
      case 'MAGIE': return null;
      default: return etat.section && etat.section.startsWith('OPTIONS') ? 'attaques' : 'traits';
    }
  };
  let clsPrecedente = null;
  let run = null; // entrées consécutives sous un même en-tête de section (owner décidé par le sujet)
  const fermeRun = () => { if (run && run.entries.length) etat.runs.push(run); run = null; };
  // option suppléments : « Nom. texte » dont le nom se termine par un chiffre est une phrase
  // (« Le Cœur de glace a une Défense de 5 et une Santé de 20. … », TEM p. 6), pas une entrée ;
  // idem pour une prose descriptive commençant par le nom de la créature
  // (« Croc-Sombre mesure presque 2,7 m et pèse 300 kg. … », CMP p. 131)
  const estPhrase = l => {
    if (!opts.traitsColles) return false;
    const m = l.match(RE_TRAIT);
    if (!m) return false;
    const nom = m[1].trim();
    if (/\d$/.test(nom)) return true;
    const sansAccents = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    // nom de la créature suivi d'un autre mot : « Dessécher. Le desséché… » (ARC p. 141) reste une entrée
    if (sansAccents(nom).startsWith(sansAccents(cr.nom) + ' ')) return true;
    // phrase d'au moins 5 mots qui nomme la créature au milieu (« Certaines des rumeurs concernant Lucian sont
    // vraies. Il réunit… », prose d'aventure après la FIN DU ROUND, ATL p. 165, OSD_04…txt l. 4876) ; un nom
    // d'entrée qui finit par la créature reste une entrée (« Souffle bleu de la Dame », Dame Béatra, AT2)
    const mots = nom.split(/\s+/);
    const premier = cr.nom.split(/[ ,]/)[0];
    return mots.length >= 5 && premier.length >= 4 && mots.slice(1, -1).includes(premier);
  };
  const ajoutTrait = entree => {
    // talent rattaché à l'attaque dont les dégâts ou le 20+ citent son nom (et non à la dernière lue)
    const apresAttaque = etat.section && (etat.section.startsWith('OPTIONS')
      || (etat.section === 'ATTAQUES SPÉCIALES' && clsPrecedente === 'attaque'));
    if (apresAttaque) {
      const a = cr.attaques.find(x => (`${x.degats || ''} ${x.extra20 || ''}`).includes(entree.nom))
        ?? cr.attaques[cr.attaques.length - 1];
      if (a) { (a.talents = a.talents || []).push(entree); etat.dernierEntry = entree; return; }
    }
    const liste = conteneur();
    if (liste) { cr[liste].push(entree); if (run && run.liste === liste) run.entries.push(entree); }
    etat.dernierEntry = entree;
  };

  // « Puissance n sorts… » ; une variante entre parenthèses est gardée en note
  // (« Puissance 5 (6 avec l’Œil du Seigneur Démon) », CMP p. 136)
  const lirePuissance = texte => {
    const m = texte.match(RE_PUISSANCE);
    cr.magie = { puissance: Number(m[1]), sorts: cr.magie ? cr.magie.sorts : [] };
    let reste = m[2];
    const variante = reste.match(/^\(([^()]*)\)\s*/);
    if (variante) { etat.notes.push(`Puissance ${variante[1]}`); reste = reste.slice(variante[0].length); }
    if (reste.trim()) parseSorts(reste, cr.magie, etat);
  };

  let stopIndex = fusionnees.length;
  for (let i = 0; i < fusionnees.length; i++) {
    const f = fusionnees[i];
    let l = f.l;
    if (etat.termine) { stopIndex = i; break; }
    if (opts.pageMax !== undefined && f.p > opts.pageMax) { stopIndex = i; break; } // correction « reprendre » : rester sur la page PDF de la fiche
    // entrée dont le « . » séparant le nom du texte est imprimé collé (« Éminence froide.Tant que… »,
    // AT2 p. 128 ; « Récupération épique.Dame… », AT2 p. 100) : la correction rend la ligne « trait ».
    // Point oublié : seulement pour les noms de `opts.nomsSansPoint` (liste explicite par livre).
    if (opts.traitsColles && etat.section && classer(l, etat.section) === 'prose') {
      const l2 = l.replace(/^([^.]{2,40}?[a-zà-ÿœæ])\.([A-ZÀ-ÞŒ])/, '$1. $2'); // point collé après le nom
      if (l2 !== l && classer(l2, etat.section) === 'trait' && !estPhrase(l2)) l = l2;
      else {
        const nom = (opts.nomsSansPoint ?? []).find(n => l.startsWith(n + ' ') && /^[A-ZÀ-ÞŒ]/.test(l.slice(n.length + 1)));
        if (nom) l = `${nom}. ${l.slice(nom.length + 1)}`;
      }
    } else if (opts.traitsColles && classer(l, etat.section) === 'prose') {
      // nom imprimé sans point avant toute section, parmi les traits (« Présence imposante Hazidel accorde… »,
      // AT2 p. 120, OSD_07…txt l. 4838) : liste explicite `opts.nomsSansPoint` seulement
      const nom = (opts.nomsSansPoint ?? []).find(n => l.startsWith(n + ' ') && /^[A-ZÀ-ÞŒ]/.test(l.slice(n.length + 1)));
      if (nom) l = `${nom}. ${l.slice(nom.length + 1)}`;
    }
    // option suppléments : renvoi de bas de page sur sa propre ligne dans la MAGIE (« * voir Compagnon du Seigneur
    // Démon », ARC p. 175, OSD_08…txt l. 9027) : en note
    if (opts.traitsColles && etat.section === 'MAGIE' && /^\*/.test(l)) { etat.notes.push(`Renvoi : ${l}`); continue; }
    // note de l'adaptateur des suppléments (\u0003 en tête de ligne, ex. table « d6 Forme » imprimée au
    // milieu de la fiche, ARC p. 33) : gardée en note
    if (opts.traitsColles && l.startsWith('\u0003')) { etat.notes.push(l.slice(1).trim()); continue; }
    const cls = classer(l, etat.section);
    // option suppléments : titre court sans ponctuation qui ne termine pas la fiche quand elle continue
    // juste après, sur la même page (« Espace 5x5 » avant les attributs, ARC p. 78, OSD_08…txt l. 3317-3318 ;
    // « Forme monstrueuse » avant les traits, ARC p. 33, l. 1393-1395) : gardé en note
    // (pas un sous-titre tout en capitales : « TÊTE DE LION », Chimère, SEC p. 124)
    if (opts.traitsColles && cls === 'prose' && /^[A-ZÀ-Þ]/.test(l) && /[a-zà-ÿ]/.test(l) && l.length < 60 && !/[.!?…:;,)]$/.test(l)) {
      const suiv = fusionnees[i + 1];
      if (suiv && suiv.p === f.p && !suiv.l.startsWith('\u0003')) {
        const c2 = classer(suiv.l, etat.section);
        const stat = c2 === 'section' || c2 === 'perception' || c2 === 'defense' || c2 === 'attributs'
          || c2 === 'vitesse' || c2 === 'immunites';
        if (stat || (c2 === 'trait' && !estPhrase(suiv.l) && nommeCreature(suiv.l, cr.nom))) {
          etat.notes.push(l.trim());
          continue;
        }
      }
    }
    if (cls === 'prose' || cls === 'marqueur') {
      // correction « reprendre » : sauter la prose pour récupérer les entrées imprimées après (même page PDF)
      if (cls === 'prose' && opts.reprendreApresProse) continue;
      stopIndex = i;
      break;
    }
    // descripteur attendu en tête de fiche (avant ou après la DIFFICULTÉ, ex. Oculus) ; ailleurs c'est de la prose
    if (cls === 'descripteur' && !(etat.dernierCls === null || etat.dernierCls === 'diff')) { stopIndex = i; break; }
    clsPrecedente = etat.dernierCls;
    etat.dernierCls = cls;
    if (cls === 'diff') { cr.difficulte = Number(l.replace(/^DIFFICULTÉ /, '')); continue; }
    if (cls === 'descripteur') {
      etat.aDescripteur = true;
      if (/^Gabarit /.test(l)) { // descripteur absent : « Gabarit 10 » seul en tête de ligne (Tentacule de kraken, ARC p. 35)
        cr.gabarit = l.match(/^Gabarit (\S+)/)[1];
        continue;
      }
      const m = l.match(RE_DESCRIPTEUR);
      // option suppléments : l'effroi reste dans le descripteur quand une parenthèse suit
      // (« Fée effrayante (diable) de Gabarit 1/2 », SEC p. 125) — le livre l'imprime entre les deux
      cr.descripteur = (m[1] + (opts.descripteurAvecEffroiSiParenthese && m[2] && m[3] ? ' ' + m[2] : '') + (m[3] ? ' ' + m[3].trim() : '')).trim();
      if (m[2]) cr.effroi = EFFROIS[m[2]];
      const gabaritBrut = m[4].trim();
      cr.gabarit = gabaritBrut.split(/\s+/)[0]; // « 3 ou supérieur » → Gabarit 3, le reste en note
      if (gabaritBrut !== cr.gabarit) etat.notes.push(`Gabarit : ${gabaritBrut}`);
      continue;
    }
    if (cls === 'perception') {
      const m = l.match(RE_PERCEPTION);
      cr.perception = Number(m[1]);
      cr.sens = m[3] ? m[3].split(',').map(s => s.trim().replace(/;\s*$/, '')).filter(Boolean) : []; // « ; vision des ténèbres ; » tronqué par le découpage
      continue;
    }
    if (cls === 'defense') {
      const m = l.match(RE_DEFENSE);
      cr.defense = Number(m[1]);
      // option suppléments : « plate et grand bouclier » (AT2 p. 129, ATL p. 141) — le bouclier est séparé de
      // l'armure par « et » (« plate et mailles » reste entier)
      const items = (m[2] || '').split(',').flatMap(s => opts.traitsColles ? s.split(/ et (?=(?:petit |grand )?bouclier)/) : [s]);
      for (const item of items.map(s => s.trim()).filter(Boolean)) {
        if (/bouclier/i.test(item)) cr.bouclier = /grand/i.test(item) ? 2 : 1;
        else {
          const id = cleMinuscule(item);
          const variante = opts.armuresVariantes?.[item]; // option suppléments : armure imprimée sous un autre nom, texte en note
          if (ARMURES.some(a => a.id === id)) cr.armure = id;
          else if (variante) { cr.armure = variante; etat.notes.push(`Défense : ${item}`); }
          else etat.notes.push(`Défense : ${item}`); // hors table des armures (ex. « bâton de magie », ATL p. 60 ; « plate », AT2 p. 129)
        }
      }
      cr.sante = m[3] !== undefined ? Number(m[3]) : nombreOuNull(m[5]); // « Santé — » / « spécial » / « égale à… » → null
      if (m[4]?.trim()) etat.notes.push(m[4].trim().replace(/^\(([^)]*)\)$/, '$1')); // ex. « (Régénération) » ou « + votre valeur de Santé » après la Santé
      if (m[5] && m[5].trim() !== '—') etat.notes.push(`Santé : ${m[5].trim()}`);
      cr.folie = nombreOuNull(m[6]);
      cr.corruption = nombreOuNull(m[7]);
      // option suppléments : Folie ou Corruption non chiffrée (« Folie 1d6 + 1 », ATL p. 19 ; « Corruption 6d6 », ARC p. 109)
      // gardée en note, la valeur reste vide
      if (opts.traitsColles) {
        if (m[6] && cr.folie === null && m[6].trim() !== '—') etat.notes.push(`Folie : ${m[6].trim()}`);
        if (m[7] && cr.corruption === null && m[7].trim() !== '—') etat.notes.push(`Corruption : ${m[7].trim()}`);
      }
      continue;
    }
    if (cls === 'attributs') {
      for (const m of l.matchAll(/(Force|Agilité|Intellect|Volonté) (\d+|—)/g)) {
        cr.attributs[ATTR_NOMS[m[1]]] = m[2] === '—' ? null : Number(m[2]);
      }
      continue;
    }
    if (cls === 'vitesse') {
      const m = l.match(RE_VITESSE);
      cr.vitesse = nombreOuNull(m[1]); // « Vitesse — (se déplace avec le kraken) » (ARC p. 35) → vide, phrase en note
      let depl = m[2] ?? '';
      // option suppléments : trait collé après les déplacements (« Vitesse 20 ; volant Lent à terre. La Vitesse du roc… »,
      // CMP p. 52, OSD_05…txt l. 3246)
      let colles = null;
      if (opts.traitsColles && depl) {
        const mt = depl.match(/(?:^|\s)([A-ZÀ-Þ«“][^.;]{1,59})\. /);
        if (mt) { colles = depl.slice(mt.index).trim(); depl = depl.slice(0, mt.index); }
      }
      cr.deplacements = depl ? depl.split(',').map(s => s.trim()).filter(Boolean) : [];
      if (m[3]) etat.notes.push(m[3].trim()); // ex. « en armure » (ARC)
      if (colles) for (const t of decouperTraitsColles(colles, { apresPoint: true, nomCreature: cr.nom })) ajoutTrait(t);
      continue;
    }
    if (cls === 'immunites') {
      const traitsColles = parseImmunites(l, cr, opts); // option suppléments : traits collés à la ligne Immunités
      if (traitsColles) for (const t of traitsColles) ajoutTrait(t);
      continue;
    }
    if (cls === 'section') {
      fermeRun();
      const m = l.match(RE_SECTION);
      const precedente = etat.section;
      etat.section = m[1];
      if (etat.section === 'MAGIE' && !cr.magie) cr.magie = { puissance: null, sorts: [] };
      // `apresMagie` : le run suit la MAGIE de la fiche (réattribution par le sujet : la MAGIE suit le run, ARC p. 144)
      run = { liste: conteneur(), entries: [], apresMagie: precedente === 'MAGIE' && !!cr.magie?.sorts.length };
      const reste = m[2].trim();
      // option suppléments : une entrée collée à l'en-tête suit la section, pas l'attaque d'avant (« ATTAQUES SPÉCIALES
      // Danse mortelle. … » après les options d'attaque, ATL p. 19, OSD_04…txt l. 606) : ce n'est pas un talent
      if (reste && opts.traitsColles) clsPrecedente = 'section';
      if (reste) { // première entrée collée à l'en-tête de section
        const cls2 = classer(reste, etat.section);
        if (cls2 === 'prose' || cls2 === 'marqueur') { etat.termine = true; stopIndex = i + 1; break; }
        if (cls2 === 'attaque') parseAttaques(reste, cr, etat);
        else if (cls2 === 'trait') {
          if (estPhrase(reste)) { etat.termine = true; stopIndex = i + 1; break; } // phrase, pas une entrée (TEM p. 6)
          if (opts.traitsColles) { const parts = decouperTraitsColles(reste, { apresPoint: true, nomCreature: cr.nom }); if (parts.length > 1) { for (const p of parts) ajoutTrait(p); continue; } }
          ajoutTrait({ nom: reste.match(RE_TRAIT)[1].trim(), texte: reste.match(RE_TRAIT)[2] });
        }
        else if (cls2 === 'puissance') {
          lirePuissance(reste);
        } else if (cls2 === 'sort') parseSorts(reste, cr.magie, etat);
      }
      continue;
    }
    if (cls === 'puissance') { lirePuissance(l); continue; }
    if (cls === 'sort') { if (cr.magie) parseSorts(l, cr.magie, etat); continue; }
    if (cls === 'attaque') { parseAttaques(l, cr, etat); continue; }
    if (cls === 'trait') {
      if (estPhrase(l)) { stopIndex = i; break; } // phrase, pas une entrée (TEM p. 6) : fin du bloc principal
      // option suppléments : plusieurs entrées « Nom. texte » collées sur la même ligne (SEC p. 126)
      if (opts.traitsColles) {
        const parts = decouperTraitsColles(l, { apresPoint: true, nomCreature: cr.nom });
        if (parts.length > 1) { for (const p of parts) ajoutTrait(p); continue; }
      }
      ajoutTrait({ nom: l.match(RE_TRAIT)[1].trim(), texte: l.match(RE_TRAIT)[2] });
      continue;
    }
  }
  fermeRun();

  // 5) queue de la fiche (après l'arrêt à la prose, avant le marqueur suivant) : une section
  //    ATTAQUES SPÉCIALES / ACTIONS SPÉCIALES / FIN DU ROUND imprimée en haut de colonne ou de
  //    page continue la fiche encore incomplète. Ses entrées sont récupérées ici ; si leur sujet
  //    nomme une autre créature, le run entier est réattribué (voir reattribuerRuns).
  const continuations = [];
  let tailSec = null;
  let tailLue = null; // section OPTIONS / MAGIE lue dans la queue (suppléments)
  let attaquesEnQueue = false;
  // option suppléments : page de la dernière entrée lue (une suite en minuscule hors recollage doit être sur la même page)
  let vuEntree = etat.dernierEntry, pageEntree = fusionnees[Math.max(0, stopIndex - 1)]?.p, pPrec = pageEntree;
  // option suppléments : fin de section imprimée avant son début (ARC p. 92, OSD_08…txt l. 4126-4128 : « au maximum. La
  // cible est marquée par le varg… », « Folle poursuite. … », « Morsure vicieuse. … » juste après le trait du bloc, puis
  // l. 4144-4145 « ACTIONS SPÉCIALES / Marque du chasseur. … à portée moyenne » en bas de page) : la ligne orpheline en
  // minuscule et les entrées qui la suivent sont gardées, puis rattachées à la seule entrée restée inachevée
  let orphelin = null, enCapture = false;
  let proseVue = false; // prose vue dans la queue : une entrée qui nomme la créature n'est plus sa suite (prose d'aventure)
  for (let i = stopIndex; i < fusionnees.length; i++) {
    const f = fusionnees[i];
    if (f.l.includes('\x08')) break;
    if (opts.pageMax !== undefined && f.p > opts.pageMax) break;
    if (etat.dernierEntry !== vuEntree) { vuEntree = etat.dernierEntry; pageEntree = pPrec; }
    pPrec = f.p;
    const l = f.l;
    const cls = classer(l, tailSec);
    // note de l'adaptateur des suppléments (\u0003 en tête de ligne) : gardée en note
    if (opts.traitsColles && l.startsWith('\u0003')) { etat.notes.push(l.slice(1).trim()); continue; }
    // option suppléments (\b retiré des lignes, signalé par `titreBloc`) : un titre de bloc ferme la
    // queue (« DONS DU DÉMON\b », TEM p. 6, n'appartient pas à la fiche de Qui)
    if (f.titreBloc) break;
    if (opts.traitsColles && i === stopIndex && !tailSec && cls === 'prose' && /^[a-zà-ÿœæ]/.test(l)
      && (!etat.dernierEntry || /[.!?…]$/.test(etat.dernierEntry.texte))) { orphelin = { texte: l, suivants: [] }; enCapture = true; continue; }
    if (enCapture && cls === 'trait' && !tailSec) { orphelin.suivants.push({ nom: l.match(RE_TRAIT)[1].trim(), texte: l.match(RE_TRAIT)[2] }); continue; }
    enCapture = false;
    if (opts.traitsColles && tailSec === 'MAGIE' && /^\*/.test(l)) { etat.notes.push(`Renvoi : ${l}`); continue; } // renvoi (ARC p. 175)
    if (cls === 'section') {
      fermeRun();
      const tailPrec = tailSec;
      tailSec = l.match(RE_SECTION)[1];
      const liste = (() => { switch (tailSec) {
        case 'ATTAQUES SPÉCIALES': return 'attaquesSpeciales';
        case 'ACTIONS SPÉCIALES': return 'actionsSpeciales';
        case 'FIN DU ROUND': return 'finDuRound';
        default: return null;
      } })();
      run = { liste, entries: [], apresMagie: tailPrec === 'MAGIE' && !!cr.magie?.sorts.length };
      // option suppléments : OPTIONS D’ATTAQUE ou MAGIE imprimées après un encadré ou un paragraphe
      // (« Sorts issus d’autres suppléments », AT2 p. 72) sont lues si la fiche n'en a pas encore
      //   (plusieurs OPTIONS de suite : une par tête de la Chimère, SEC p. 124-125)
      tailLue = !liste && opts.traitsColles
        && ((tailSec.startsWith('OPTIONS') && (!cr.attaques.length || attaquesEnQueue)) || (tailSec === 'MAGIE' && !cr.magie)) ? tailSec : null;
      if (tailLue && tailLue.startsWith('OPTIONS')) attaquesEnQueue = true;
      if (tailLue === 'MAGIE') cr.magie = { puissance: null, sorts: [] };
      if (!liste && !tailLue) avertissements.push(`[${sigleLivre} p. ${f.p - OFFSET}] « ${cr.nom} » : section ${tailSec} dans la queue, ignorée`);
      const reste = l.match(RE_SECTION)[2].trim();
      if (reste && tailLue) {
        const cls2 = classer(reste, tailSec);
        if (cls2 === 'attaque') parseAttaques(reste, cr, etat);
        else if (cls2 === 'puissance') lirePuissance(reste);
        else if (cls2 === 'sort') parseSorts(reste, cr.magie, etat);
      }
      if (reste && liste) { // première entrée collée à l'en-tête de section (ex. « ACTIONS SPÉCIALES Pas du Vide. … »)
        const cls2 = classer(reste, tailSec);
        if (cls2 === 'trait' && !estPhrase(reste)) {
          const entree = { nom: reste.match(RE_TRAIT)[1].trim(), texte: reste.match(RE_TRAIT)[2] };
          cr[liste].push(entree); run.entries.push(entree); etat.dernierEntry = entree;
        } else if (cls2 === 'attaque' && liste === 'attaquesSpeciales') parseAttaques(reste, cr, etat);
      }
      continue;
    }
    // option suppléments : trait imprimé après la prose de la page (deux colonnes) et nommant la
    // créature (« Intangible. … contre les ombres… », « Se fondre avec la nuit. … », Ombre, ARC p. 113,
    // OSD_08…txt l. 5772-5773, PDF 116, page suivant la dernière stat lue) : il appartient à la fiche.
    // Après de la prose, seulement si les entrées sont suivies d'une section (« OPTIONS D’ATTAQUE », l. 5774) :
    // sinon c'est un texte d'aventure qui nomme la créature (« Malédiction du Roi Squelette. … », ARC p. 76 ;
    // « Le dieu du lac. Makra… », CMP p. 166)
    const suiviDeSection = () => { let j = i; while (j < fusionnees.length && classer(fusionnees[j].l, null) === 'trait') j++; return j < fusionnees.length && classer(fusionnees[j].l, null) === 'section'; };
    if (opts.traitsColles && cls === 'trait' && !tailSec && f.p <= pageEntree + 1 && nommeCreature(l, cr.nom) && !estPhrase(l)
      && (!proseVue || suiviDeSection())) {
      const entree = { nom: l.match(RE_TRAIT)[1].trim(), texte: l.match(RE_TRAIT)[2] };
      cr.traits.push(entree);
      etat.dernierEntry = entree;
      continue;
    }
    if (cls === 'trait' && tailSec && run && run.liste) {
      if (opts.traitsColles) {
        const parts = decouperTraitsColles(l, { apresPoint: true, nomCreature: cr.nom });
        if (parts.length > 1) { for (const p of parts) { cr[run.liste].push(p); run.entries.push(p); etat.dernierEntry = p; } continue; }
      }
      const entree = { nom: l.match(RE_TRAIT)[1].trim(), texte: l.match(RE_TRAIT)[2] };
      cr[run.liste].push(entree);
      run.entries.push(entree);
      etat.dernierEntry = entree;
      continue;
    }
    if (cls === 'attaque' && tailSec === 'ATTAQUES SPÉCIALES') { parseAttaques(l, cr, etat); continue; }
    if (tailLue && tailLue === tailSec) {
      if (cls === 'attaque') { parseAttaques(l, cr, etat); continue; }
      if (cls === 'trait' && tailLue !== 'MAGIE' && cr.attaques.length) { // talent d'attaque
        const entree = { nom: l.match(RE_TRAIT)[1].trim(), texte: l.match(RE_TRAIT)[2] };
        const a = cr.attaques.find(x => (`${x.degats || ''} ${x.extra20 || ''}`).includes(entree.nom)) ?? cr.attaques[cr.attaques.length - 1];
        (a.talents = a.talents || []).push(entree); etat.dernierEntry = entree;
        continue;
      }
      if (cls === 'puissance') { lirePuissance(l); continue; }
      if (cls === 'sort') { parseSorts(l, cr.magie, etat); continue; }
    }
    if (cls === 'prose' && /^[a-zà-ÿœæ(«“]/.test(l)) {
      // ligne en minuscule : suite de la dernière entrée restée coupée (celle-ci ou celle de la fiche suivante) ;
      // option suppléments : même après la prose de la colonne voisine (« Puanteur atroce. … Si le total du jet est de 0
      // ou moins, elle » / prose / « est également vulnérable… », ATL p. 23, OSD_04…txt l. 747-753)
      // (sauf entrée imprimée sans point final, `opts.entreesSansPoint` : « Porteur de peste », AT2 p. 131)
      const sansPoint = etat.dernierEntry && (opts.entreesSansPoint ?? []).includes(`${cr.nom}|${etat.dernierEntry.nom}`);
      // (option suppléments : sur la même page que l'entrée — la prose d'une autre page n'en est pas la suite, ARC p. 92)
      const suiteAdmise = opts.traitsColles ? f.p === pageEntree : run?.entries.length;
      if (suiteAdmise && etat.dernierEntry && !sansPoint && !/[.!?…]$/.test(etat.dernierEntry.texte)) etat.dernierEntry.texte += ' ' + l;
      else continuations.push(l);
      continue;
    }
    if (cls === 'prose') { fermeRun(); tailSec = null; proseVue = true; continue; } // prose ordinaire : ferme le run courant
  }
  fermeRun();
  if (orphelin) {
    const inachevees = [cr.traits, cr.attaquesSpeciales, cr.actionsSpeciales, cr.finDuRound]
      .map(liste => [liste, liste[liste.length - 1]]).filter(([, e]) => e && !/[.!?…]$/.test(e.texte));
    if (inachevees.length === 1) {
      // la suite est gardée entière en note « <entrée> (suite) : … » : imprimée avant le début de l'entrée, elle n'est
      // pas dans l'ordre du livre que suit le contrôle de fidélité (bestiaire-supplements.test.js)
      const [liste, e] = inachevees[0];
      etat.notes.push(`${e.nom} (suite) : ${orphelin.texte}`);
      liste.push(...orphelin.suivants);
      avertissements.push(`[${sigleLivre} p. ${cr.source.page}] « ${cr.nom} » : suite « ${orphelin.texte.slice(0, 30)}… » et ${orphelin.suivants.length} entrée(s) imprimées avant « ${e.nom} » rattachées`);
    } else continuations.unshift(orphelin.texte);
  }

  for (const liste of [cr.traits, cr.attaquesSpeciales, cr.actionsSpeciales, cr.finDuRound]) {
    for (const e of liste) {
      if (e.nom === 'Adversaire épique') cr.adversaireEpique = true;
      if (e.nom === 'Deux têtes') cr.deuxTetes = true;
    }
  }
  // option suppléments, suite après un saut de page : la suite numérotée d'une entrée imprimée en tête de la page
  // suivante (« … 1. La cible tombe à terre… round. » / « 2. La cible subit 1d6 dégâts supplémentaires. 3. … »,
  // ATL p. 80, OSD_04…txt l. 2519 et 2527) est gardée entière en note « <entrée> (suite) : … ». Dans le texte de
  // l'entrée, le contrôle de fidélité (bestiaire-supplements.test.js) ne la retrouve pas : sa normalisation colle
  // « round. 2. » en un seul mot que le livre, coupé par le pied de page, n'imprime pas d'un tenant.
  for (const e of [cr.traits, cr.attaquesSpeciales, cr.actionsSpeciales, cr.finDuRound, ...cr.attaques.map(a => a.talents ?? [])].flat()) {
    const iRepere = (e.texte ?? '').indexOf('\u0002');
    if (iRepere < 0) continue;
    const suiteTexte = e.texte.slice(iRepere + 1).trim();
    e.texte = e.texte.slice(0, iRepere).trim();
    if (suiteTexte) etat.notes.push(`${e.nom} (suite) : ${suiteTexte}`);
  }
  if (etat.notes.length) cr.notes = etat.notes.join(' ; ');
  return { cr, continuations, dernierEntry: etat.dernierEntry, runs: etat.runs, aDescripteur: etat.aDescripteur };
}

// ---------------------------------------------------------------------------
// Extraction de toutes les fiches d'un texte
// ---------------------------------------------------------------------------

/**
 * Pipeline complet. Options :
 *  - texte, sigle, offset (page imprimée = page PDF − offset), pageDebut, pageFin ;
 *  - lignes / marqueurs : déjà construits (suppléments : marqueurs de l'inventaire) ;
 *  - corrections : table de corrections documentées (voir CORRECTIONS ci-dessous) ;
 *  - garder : 'difficulte' (défaut, livre de base) ou 'descripteur' (suppléments : une fiche de
 *    statistiques a un descripteur « de Gabarit », même sans DIFFICULTÉ, ex. Seigneur Loup, SEC p. 48) ;
 *  - catalogueSorts / variantesSorts : autocontrôle des sorts des créatures.
 * Renvoie { creatures, avertissements, fiches, marqueurs, lignes, pages }.
 */
export function extraireFiches(opts) {
  const sigle = opts.sigle;
  const OFFSET = opts.offset;
  const texte = opts.texte;
  const corrections = opts.corrections ?? [];
  const garder = opts.garder ?? 'difficulte';
  const catalogueSorts = opts.catalogueSorts ?? SORTS_LDB;
  const sortsHorsCatalogue = opts.sortsHorsCatalogue ?? []; // sorts cités par les fiches, absents du catalogue (suppléments)
  // « contraindre » imprimé chez la Mégère (p. 247), le sort s'appelle « Contrainte » (livre de base)
  const variantesSorts = { 'enchantement|contraindre': 'enchantement|contrainte', ...(opts.variantesSorts ?? {}) };
  const pages = opts.pages ?? decouperPages(texte);
  const lignes0 = opts.lignes ?? construireLignes(pages, opts.pageDebut ?? 1, opts.pageFin ?? Number.MAX_SAFE_INTEGER);
  const marqueurs0 = opts.marqueurs ?? detecterMarqueurs(lignes0);

  // Option suppléments : fiche coupée par un changement de page — la fin de son bloc de
  // statistiques est imprimée en haut de la page suivante, avant le nom de la fiche suivante
  // (ex. « Vitesse 8 Immunités… OPTIONS D’ATTAQUE… » en haut de la p. 96 avant FACHEN, SEC p. 94).
  // Détection : une deuxième ligne de stats (Vitesse, Immunités…) dans le bloc d’une fiche ;
  // les lignes qui suivent (jusqu’à la prose) sont rattachées au prochain marqueur de même page
  // dont le bloc contient un descripteur.
  let lignes = lignes0, marqueurs = marqueurs0;
  const extra = new Map(); // k -> lignes rattrapées, insérées en tête du bloc de la fiche k
  if (opts.rattraperFichesCoupees) {
    const CLS_STATS = new Set(['diff', 'descripteur', 'perception', 'defense', 'attributs', 'vitesse', 'immunites']);
    const blocDe = k => [marqueurs0[k].i + 1, k + 1 < marqueurs0.length ? marqueurs0[k + 1].i : lignes0.length];
    const aPlats = j => decouperStats(lignes0[j].l).map(part => ({ j, p: lignes0[j].p, l: part }));
    const aDescripteur = k => {
      const [d, f] = blocDe(k);
      for (let j = d; j < f; j++) if (aPlats(j).some(m => classer(m.l, null) === 'descripteur')) return true;
      return false;
    };
    const aDeplacer = new Set();
    for (let k = 0; k < marqueurs0.length; k++) {
      const [debut, fin] = blocDe(k);
      const plats = [];
      let sec = null;
      for (let j = debut; j < fin; j++) {
        if (lignes0[j].l.includes('\x08')) { plats.push({ j, p: lignes0[j].p, l: lignes0[j].l, cls: 'marqueur' }); break; }
        for (const m of aPlats(j)) {
          const c = classer(m.l, sec);
          if (c === 'section') sec = m.l.match(RE_SECTION)[1];
          plats.push({ ...m, cls: c });
        }
      }
      const vus = new Set();
      let stop = -1;
      for (let i = 0; i < plats.length; i++) {
        const c = plats[i].cls;
        if (c === 'marqueur') break;
        if (c === 'prose') { if (!/^[a-zà-ÿœæ(«“]/.test(plats[i].l)) break; else continue; } // continuation en minuscule
        if (CLS_STATS.has(c)) { if (vus.has(c)) { stop = i; break; } vus.add(c); }
      }
      if (stop < 0) continue;
      const orphelines = [];
      for (let i = stop; i < plats.length; i++) {
        const c = plats[i].cls;
        if (c === 'prose' ? !/^[a-zà-ÿœæ(«“]/.test(plats[i].l) : c === 'marqueur') break;
        orphelines.push(plats[i]);
      }
      if (!orphelines.length) continue;
      const pStop = plats[stop].p;
      let cible = -1;
      for (let k2 = k + 1; k2 < marqueurs0.length && marqueurs0[k2].p <= pStop; k2++) {
        if (marqueurs0[k2].p === pStop && aDescripteur(k2)) { cible = k2; break; }
      }
      if (cible < 0) continue;
      for (const o of orphelines) aDeplacer.add(o.j);
      extra.set(cible, [...new Set(orphelines.map(o => o.j))].map(j => lignes0[j]));
    }
    if (aDeplacer.size) {
      const index = new Map();
      lignes = [];
      for (let j = 0; j < lignes0.length; j++) if (!aDeplacer.has(j)) { index.set(j, lignes.length); lignes.push(lignes0[j]); }
      marqueurs = marqueurs0.map(m => ({ ...m, i: index.get(m.i) }));
    }
  }

  const creatures = [];
  const avertissements = [];
  const fiches = []; // fiches retenues, dans l’ordre des marqueurs : { k, cr, continuations, dernierEntry, runs }
  // options transmises à chaque fiche (suppléments : descripteur avec effroi si parenthèse, traits collés aux Immunités)
  const ctxOpts = {
    descripteurAvecEffroiSiParenthese: opts.descripteurAvecEffroiSiParenthese,
    traitsColles: opts.traitsColles,
    nomsSansPoint: opts.nomsSansPoint,
    entreesSansPoint: opts.entreesSansPoint,
    armuresVariantes: opts.armuresVariantes
  };
  for (let k = 0; k < marqueurs.length; k++) {
    const debut = marqueurs[k].i + 1;
    const fin = k + 1 < marqueurs.length ? marqueurs[k + 1].i : lignes.length;
    const bloc = [...(extra.get(k) ?? []), ...lignes.slice(debut, fin)];
    const { cr, continuations, dernierEntry, runs, aDescripteur } = extraireFiche(marqueurs[k], bloc, { sigle, offset: OFFSET, avertissements, opts: ctxOpts });
    const garde = garder === 'descripteur' ? aDescripteur === true : cr.difficulte !== null;
    if (!garde) { // livre de base : rôles et archétypes (« AUGMENTEZ SA DIFFICULTÉ… ») ; suppléments : blocs sans descripteur de Gabarit
      avertissements.push(`[${sigle} p. ${cr.source.page}] « ${cr.nom} » sans ${garder === 'descripteur' ? 'descripteur de Gabarit' : 'DIFFICULTÉ'} : ignorée`);
      continue;
    }
    fiches.push({ k, cr, continuations, dernierEntry, runs });
    creatures.push(cr);
  }

  // Règle « suite de fiche après une coupure » : une ligne de prose commençant par une minuscule,
  // restée dans la queue d’une fiche (haut de colonne ou de page suivante), est la suite de la
  // dernière entrée restée coupée de la fiche suivante (ex. « …À la fin du » + « prochain round, un
  // nouveau spectre émerge… », p. 257).
  for (let i = 0; i < fiches.length; i++) {
    const f = fiches[i];
    if (!f.continuations.length) continue;
    const next = fiches[i + 1];
    if (!next || next.k !== f.k + 1) {
      avertissements.push(`[${sigle} p. ${f.cr.source.page}] « ${f.cr.nom} » : continuations ignorées (marqueur suivant non retenu) : ${f.continuations.join(' ').slice(0, 60)}…`);
      continue;
    }
    // `opts.entreesSansPoint` (suppléments) : « créature|entrée » imprimées sans point final, à ne pas prolonger
    const sansPoint = next.dernierEntry && (opts.entreesSansPoint ?? []).includes(`${next.cr.nom}|${next.dernierEntry.nom}`);
    if (next.dernierEntry && !/[.!?…]$/.test(next.dernierEntry.texte) && !sansPoint) {
      next.dernierEntry.texte += ' ' + f.continuations.join(' ');
    } else {
      avertissements.push(`[${sigle} p. ${f.cr.source.page}] « ${f.cr.nom} » : continuations non rattachées (« ${next.cr.nom} » a sa dernière entrée terminée) : ${f.continuations.join(' ').slice(0, 60)}…`);
    }
  }

  // -------------------------------------------------------------------------
  // Corrections documentées — pages à deux colonnes, lignes extraites hors ordre.
  // Chaque entrée cite la page imprimée et la raison (vérifiée sur le texte extrait).
  // Aucune entrée n'est réécrite : « deplacer » déplace une entrée déjà parsée d'une
  // fiche à l'autre ; « reprendre » re-parse une fiche en sautant la prose de sa page
  // PDF pour récupérer les entrées imprimées après cette prose ; « traits-colles »
  // coupe une ligne Immunités à laquelle des traits étaient collés ; « ecarter »
  // retire une entrée qui appartient à une autre section du livre.
  // -------------------------------------------------------------------------

  function appliquerCorrections() {
    const trouver = (nom, page) => creatures.find(c => c.nom === nom && c.source.page === page);
    // 1) « reprendre » d'abord : re-parse la fiche en sautant la prose de sa page PDF, et ne garde
    //    que les entrées attendues (c.recuperer) ; toute autre entrée orpheline est signalée et ignorée
    for (const c of corrections.filter(c => c.type === 'reprendre')) {
      const k = marqueurs.findIndex(m => m.p - OFFSET === c.page && nomDepuisCapitales(m.nom) === c.creature);
      const i = creatures.findIndex(cr => cr.nom === c.creature && cr.source.page === c.page);
      if (k < 0 || i < 0) { avertissements.push(`correction p. ${c.page} « ${c.creature} » : fiche introuvable (reprendre)`); continue; }
      const debut = marqueurs[k].i + 1;
      const fin = k + 1 < marqueurs.length ? marqueurs[k + 1].i : lignes.length;
      const original = creatures[i];
      const reparse = extraireFiche(marqueurs[k], lignes.slice(debut, fin), { sigle, offset: OFFSET, avertissements, opts: { ...ctxOpts, reprendreApresProse: true, pageMax: c.page + OFFSET } }).cr;
      for (const spec of c.recuperer) {
        for (const e of reparse[spec.liste]) {
          if (e.nom !== spec.nom || (spec.texteContient && !(e.texte || '').includes(spec.texteContient))) continue;
          if (!original[spec.liste].some(o => o.nom === e.nom && o.texte === e.texte)) original[spec.liste].push(e);
        }
      }
      for (const liste of ['traits', 'attaques', 'attaquesSpeciales', 'actionsSpeciales', 'finDuRound']) {
        for (const e of reparse[liste]) {
          if (original[liste].some(o => o.nom === e.nom && o.texte === e.texte)) continue;
          if (c.recuperer.some(s => s.liste === liste && s.nom === e.nom)) continue;
          avertissements.push(`correction p. ${c.page} « ${c.creature} » : entrée orpheline ignorée dans ${liste} : « ${e.nom} »`);
        }
      }
    }
    // 2) « deplacer » et « traits-colles » ensuite, sur les fiches éventuellement re-parsées
    for (const c of corrections.filter(c => c.type !== 'reprendre')) {
      if (c.type === 'deplacer') {
        const src = trouver(c.de, c.page);
        const dst = trouver(c.vers, c.pageVers ?? c.page);
        const i = src && dst
          ? src[c.liste].findIndex(e => e.nom === c.nom && (!c.texteContient || (e.texte || '').includes(c.texteContient))
            && (c.bonus === undefined || e.bonus === c.bonus)) // `bonus` : départage deux attaques de même nom
          : -1;
        if (i < 0) { avertissements.push(`correction p. ${c.page} : « ${c.nom} » introuvable dans ${c.de}.${c.liste} (deplacer)`); continue; }
        dst[c.listeVers].push(src[c.liste].splice(i, 1)[0]);
        continue;
      }
      if (c.type === 'ecarter') {
        const cr = trouver(c.creature, c.page);
        const i = cr ? cr[c.liste].findIndex(e => e.nom === c.nom) : -1;
        if (i < 0) { avertissements.push(`correction p. ${c.page} : « ${c.nom} » introuvable dans ${c.creature}.${c.liste} (ecarter)`); continue; }
        cr[c.liste].splice(i, 1);
        continue;
      }
      if (c.type === 'traits-colles') {
        const cr = trouver(c.creature, c.page);
        const autres = cr && cr.immunites.autres;
        if (!autres?.length) { avertissements.push(`correction p. ${c.page} « ${c.creature} » : immunites.autres vide (traits-colles)`); continue; }
        // parseImmunites a découpé la fin de la ligne Immunités sur « ,| et » : on recolle sur « et »,
        // ce qui rend la fin de la ligne imprimée telle quelle (garde-fou ci-dessous).
        const colle = autres.join(' et ');
        const pageNorm = (pages[c.page + OFFSET] ?? '').split('\n').map(normaliserLigne).join(' ');
        if (!pageNorm.includes(colle)) { avertissements.push(`correction p. ${c.page} « ${c.creature} » : fin de ligne Immunités non retrouvée sur la page PDF ${c.page + OFFSET} (traits-colles)`); continue; }
        const traits = decouperTraitsColles(colle);
        if (!traits.length) { avertissements.push(`correction p. ${c.page} « ${c.creature} » : aucun trait collé détecté (traits-colles)`); continue; }
        const prefix = colle.slice(0, colle.indexOf(traits[0].nom + '.')).trim();
        if (prefix) cr.immunites.autres = [prefix]; else delete cr.immunites.autres;
        for (const t of traits) cr.traits.push(t);
      }
    }
  }
  appliquerCorrections();

  // -------------------------------------------------------------------------
  // Réattribution par le sujet : un run (entrées consécutives sous un même en-tête
  // de section) dont le texte nomme une autre créature (« le bonnet rouge » dans
  // le Boggart, « le gremlin » dans le Grouilleur ciliaire, « le spectre » dans la
  // Sentinelle macabre) est déplacé en entier chez cette créature.
  // -------------------------------------------------------------------------

  const RE_SUJET = /^(?:l[ea]s? |l’|un |une )([a-zàâçéèêëîïôûùœ’ -]+?)(?= (?:utilise|effectue|peut|subit|est|se |a |mange|attaque|devient|choisit|gagne))/;

  /** Sujet étranger à la fiche si le texte commence par « le/la/les/l’/un/une + nom d’une autre créature ». */
  // option suppléments : sujet précédé d'une conjonction ou suivi d'une négation
  // (« Si la brute visqueuse n’a pas subi de dégât de feu… », CMP p. 51)
  const RE_SUJET_SUPPL = /^(?:(?:si|quand|lorsque) |lorsqu’)?(?:l[ea]s? |l’|un |une )([a-zàâçéèêëîïôûùœ’ -]+?)(?= (?:utilise|effectue|peut|subit|est|se |a |mange|attaque|devient|choisit|gagne|n’|ne ))/;
  function sujetEtranger(texte, propre, noms) {
    const m = String(texte || '').toLowerCase().match(opts.traitsColles ? RE_SUJET_SUPPL : RE_SUJET);
    if (!m) return null;
    const s = m[1].trim();
    if (!noms.has(s)) return null;
    if (propre.includes(s)) return null;
    if (s.split(' ').some(w => propre.includes(w))) return null;
    return s;
  }

  function reattribuerRuns() {
    const noms = new Set(creatures.map(c => c.nom.toLowerCase()));
    for (const f of fiches) {
      const propre = f.cr.nom.toLowerCase();
      for (const run of f.runs) {
        if (!run.liste || !['traits', 'attaquesSpeciales', 'actionsSpeciales', 'finDuRound'].includes(run.liste)) continue;
        const encoreLa = run.entries.filter(e => f.cr[run.liste].includes(e)); // entrées non déjà déplacées par CORRECTIONS
        if (!encoreLa.length) continue;
        let cible = null;
        for (const e of encoreLa) { cible = sujetEtranger(e.texte, propre, noms); if (cible) break; }
        if (!cible) continue;
        const dst = creatures.find(c => c.nom.toLowerCase() === cible);
        if (!dst) continue;
        for (const e of encoreLa) {
          const i = f.cr[run.liste].indexOf(e);
          if (i >= 0) f.cr[run.liste].splice(i, 1);
          dst[run.liste].push(e);
        }
        avertissements.push(`[${sigle} p. ${f.cr.source.page}] « ${f.cr.nom} » : entrées « ${run.entries.map(e => e.nom).join(', ')} » déplacées chez « ${dst.nom} » (sujet « ${cible} »)`);
        // option suppléments : la MAGIE imprimée juste avant le run part avec lui si la fiche d'arrivée n'en a pas
        // (ARC p. 144, OSD_08…txt l. 7795-7801 : MAGIE puis « Récupération épique. La lamie… » après la Momie)
        if (opts.traitsColles && run.apresMagie && f.cr.magie && !dst.magie) {
          dst.magie = f.cr.magie;
          f.cr.magie = null;
          avertissements.push(`[${sigle} p. ${f.cr.source.page}] « ${f.cr.nom} » : MAGIE déplacée chez « ${dst.nom} » avec le run qui la suit`);
        }
      }
    }
    // indicateurs recalculés après les déplacements (option suppléments : la Momie, ARC p. 144, n'est plus adversaire épique)
    if (opts.traitsColles) {
      for (const cr of creatures) {
        const entrees = [cr.traits, cr.attaquesSpeciales, cr.actionsSpeciales, cr.finDuRound].flat();
        cr.adversaireEpique = entrees.some(e => e.nom === 'Adversaire épique');
        cr.deuxTetes = entrees.some(e => e.nom === 'Deux têtes');
      }
    }
  }
  reattribuerRuns();

  // -------------------------------------------------------------------------
  // Autocontrôles : l'extracteur échoue bruyamment si une entrée d'une fiche
  // commence par le nom d'une autre créature, ou si un sort de créature est
  // inconnu du catalogue des sorts.
  // -------------------------------------------------------------------------

  function autocontroles() {
    if (!catalogueSorts) return;
    const erreurs = [];
    const noms = new Set(creatures.map(c => c.nom.toLowerCase()));
    for (const cr of creatures) {
      const propre = cr.nom.toLowerCase();
      for (const liste of ['traits', 'attaquesSpeciales', 'actionsSpeciales', 'finDuRound']) {
        for (const e of cr[liste]) {
          const s = sujetEtranger(e.texte, propre, noms);
          if (s) erreurs.push(`sujet étranger : ${cr.nom} (p. ${cr.source.page}), ${liste} « ${e.nom} » commence par « ${s} »`);
        }
      }
    }
    // un sort de voie a `tradition: null` et `voie` renseignée (LDB) : indexé aussi sous sa voie
    // (« Magicien perception de la magie (8) », ATL p. 60) — purement additif, ne peut pas faire échouer un contrôle passant
    const connus = new Set([...catalogueSorts.flatMap(x => [
      `${x.tradition}|${x.nom.toLowerCase()}`,
      ...(x.tradition == null && x.voie ? [`${idTradition(x.voie)}|${x.nom.toLowerCase()}`] : [])
    ]), ...sortsHorsCatalogue]);
    for (const cr of creatures) {
      for (const x of cr.magie?.sorts ?? []) {
        const k = `${x.tradition}|${x.nom.toLowerCase()}`;
        if (!connus.has(variantesSorts[k] ?? k)) erreurs.push(`sort inconnu du catalogue : ${cr.nom} (p. ${cr.source.page}) : ${k}`);
      }
    }
    if (erreurs.length) throw new Error(`Extracteur ${sigle} : autocontrôles en échec\n  - ${erreurs.join('\n  - ')}`);
  }
  autocontroles();

  return { creatures, avertissements, fiches, marqueurs, lignes, pages };
}

// ---------------------------------------------------------------------------
// Sérialisation
// ---------------------------------------------------------------------------

/** Contenu du fichier de données `bestiaire-<sigle-min>.js` (export BESTIAIRE_<SIGLE>). */
export function serialiserBestiaire(creatures, { commande, description, sigle }) {
  return `// Fichier généré par \`${commande}\` — ne pas modifier à la main.
// ${description}
// Textes copiés tels quels (espaces normalisées) ; ce que la fiche ne dit pas reste null ou vide.
export const BESTIAIRE_${sigle} = Object.freeze(
${JSON.stringify(creatures, null, 2)}
);
`;
}

// ---------------------------------------------------------------------------
// Corrections du livre de base — pages à deux colonnes, lignes extraites hors ordre.
// Chaque entrée cite la page imprimée et la raison (vérifiée sur le texte extrait).
// ---------------------------------------------------------------------------

const CORRECTIONS = [
  {
    type: 'ecarter',
    page: 266, creature: 'Vétéran', liste: 'actionsSpeciales', nom: 'Musique de combat',
    raison: 'p. 266 (PDF 268) : « Musique de combat » appartient au musicien de la section « Personnaliser des créatures » (p. 264-268), imprimée après la fiche du Vétéran ; ce n’est pas une action du Vétéran (vérifié par Claude dans le texte du livre).'
  },
  {
    type: 'reprendre',
    page: 233, creature: 'Fulgure d’émeraude',
    recuperer: [{ liste: 'attaquesSpeciales', nom: 'Morsure fulgurante' }],
    raison: 'p. 233 (PDF 235) : « ATTAQUES SPÉCIALES Morsure fulgurante » du fulgure est imprimé après la prose du Fantôme (même page PDF 235) ; le parse s\'arrête à cette prose, on reprend après pour récupérer cette entrée.'
  },
  {
    type: 'reprendre',
    page: 252, creature: 'Ogre Cornu',
    recuperer: [
      { liste: 'attaquesSpeciales', nom: 'Double attaque', texteContient: 'ogre cornu' },
      { liste: 'actionsSpeciales', nom: 'Dévorer', texteContient: 'ogre cornu' },
      { liste: 'actionsSpeciales', nom: 'Régurgitation', texteContient: 'ogre cornu' }
    ],
    raison: 'p. 252 (PDF 254) : « Double attaque », « Dévorer » et « Régurgitation » de l\'ogre cornu (cône de 8 m) sont imprimés après la prose intercalée (« Bien que les mutations… » / « Ombre » / « Une ombre est… », même page PDF 254) ; le parse s\'arrête à cette prose, on reprend après pour récupérer ces entrées.'
  },
  {
    type: 'traits-colles',
    page: 251, creature: 'Oculus',
    raison: 'p. 251 (PDF 253, deux colonnes) : « Horreur effroyable » et « Amorphe » sont imprimés à la suite de la ligne « Immunités … et tout effet qui modifierait la forme de l\'oculus » ; collés à cette ligne, ils sont partis dans immunites.autres. On coupe au premier trait : la tête de ligne reste une immunité, les deux entrées deviennent des traits.'
  },
  {
    type: 'deplacer',
    page: 255, de: 'Prométhéen', liste: 'attaques', nom: 'Tentacule',
    vers: 'Reen', pageVers: 256, listeVers: 'attaques',
    raison: 'p. 255-256 (PDF 257-258) : « Tentacule (mêlée ; allonge +2) +3 avec 2 avantages (1d6) » est en haut de la page PDF 258, au-dessus du bloc du Reen ; c\'est une attaque du Reen. Le Prométhéen n\'a que « Poing » (p. 255, avec « Double attaque » et « Rage »).'
  },
  {
    type: 'deplacer',
    page: 255, de: 'Prométhéen', liste: 'attaquesSpeciales', nom: 'Déluge de tentacules',
    vers: 'Reen', pageVers: 256, listeVers: 'attaquesSpeciales',
    raison: 'p. 256 (PDF 258) : « Déluge de tentacules » (« le reen attaque tout ce qui se trouve… ») est une attaque spéciale du Reen, pas du Prométhéen.'
  },
  {
    type: 'deplacer',
    page: 255, de: 'Prométhéen', liste: 'actionsSpeciales', nom: 'Esquive et frappe',
    vers: 'Reen', pageVers: 256, listeVers: 'actionsSpeciales',
    raison: 'p. 256 (PDF 258) : « Esquive et frappe » (« le reen se déplace à la moitié de sa Vitesse… ») est une action spéciale du Reen, pas du Prométhéen.'
  },
  {
    type: 'deplacer',
    page: 261, de: 'Apprenti Mage', liste: 'attaquesSpeciales', nom: 'Mains agrippantes',
    vers: 'Zombi', pageVers: 261, listeVers: 'attaquesSpeciales',
    raison: 'p. 261 (PDF 263) : « Mains agrippantes » (« Le zombi effectue un jet d\'attaque de Force… ») est une attaque spéciale du Zombi ; l\'extraction l\'a placée dans le bloc de l\'Apprenti Mage.'
  },
  {
    type: 'deplacer',
    page: 261, de: 'Apprenti Mage', liste: 'finDuRound', nom: 'Marche titubante',
    vers: 'Zombi', pageVers: 261, listeVers: 'finDuRound',
    raison: 'p. 261 (PDF 263) : « Marche titubante » (« Le zombi se déplace de 1d3 mètres… ») est un effet de fin du round du Zombi, pas de l\'Apprenti Mage (qui n\'a que « Bâton » et sa magie).'
  },
  {
    type: 'deplacer',
    page: 252, de: 'Ogre Cornu', liste: 'actionsSpeciales', nom: 'Dévorer', texteContient: 'ettin',
    vers: 'Ettin', pageVers: 252, listeVers: 'actionsSpeciales',
    raison: 'p. 252 (PDF 254) : « Dévorer. L\'ettin mange une créature… » est l\'action spéciale de l\'Ettin ; l\'extraction l\'a mise dans le bloc de l\'Ogre Cornu.'
  },
  {
    type: 'deplacer',
    page: 252, de: 'Ogre Cornu', liste: 'actionsSpeciales', nom: 'Régurgitation', texteContient: 'ettin',
    vers: 'Ettin', pageVers: 252, listeVers: 'actionsSpeciales',
    raison: 'p. 252 (PDF 254) : « Régurgitation. Quand un ettin subit des dégâts… » (zone de 5 m de rayon, « avec ses deux bouches ») est celle de l\'Ettin, pas de l\'Ogre Cornu (cône de 8 m).'
  },
  {
    type: 'deplacer',
    page: 227, de: 'Petite Créature Artificielle', liste: 'attaquesSpeciales', nom: 'Attaque frénétique',
    vers: 'Démon Énorme', pageVers: 228, listeVers: 'attaquesSpeciales',
    raison: 'p. 228 (PDF 230, deux colonnes) : « ATTAQUES SPÉCIALES Attaque frénétique » est imprimé en haut de la colonne 2, avant le bloc du DÉMON ÉNORME ; l\'extraction le place dans le bloc de la Petite Créature Artificielle (p. 227). Le sujet est « le démon » (générique) : la section appartient au démon énorme.'
  },
  {
    type: 'deplacer',
    page: 227, de: 'Petite Créature Artificielle', liste: 'actionsSpeciales', nom: 'Pas du Vide',
    vers: 'Démon Énorme', pageVers: 228, listeVers: 'actionsSpeciales',
    raison: 'p. 228 (PDF 230, deux colonnes) : « ACTIONS SPÉCIALES Pas du Vide » est imprimé en haut de la colonne 2, avec Attaque frénétique, avant le bloc du DÉMON ÉNORME ; l\'extraction le place dans le bloc de la Petite Créature Artificielle (p. 227).'
  },
  {
    type: 'deplacer',
    page: 233, de: 'Fulgure d’émeraude', liste: 'attaques', nom: 'Épée',
    vers: 'Esclave des Charniers', pageVers: 233, listeVers: 'attaques',
    raison: 'p. 233 (PDF 235, deux colonnes) : « OPTIONS D’ATTAQUE Épée (mêlée) +2 avec un avantage (1d6 + 2) » est imprimé en bas de la colonne 1, dans le bloc de l\'Esclave des charniers (qui n\'a pas d\'autre attaque) ; l\'extraction le met dans le bloc du Fulgure d\'émeraude (qui a ses propres Mandibules).'
  },
];

// ---------------------------------------------------------------------------
// CLI (livre de base)
// ---------------------------------------------------------------------------

function main() {
  const [fichierTexte, sigle, offsetArg, pageDebutArg, pageFinArg, sortie] = process.argv.slice(2);
  if (!fichierTexte || !sigle || !offsetArg || !pageDebutArg || !pageFinArg || !sortie) {
    console.error('Usage: node tools/ombre/extraire-creatures.mjs <texte.txt> <sigle> <offset> <page-pdf-debut> <page-pdf-fin> <sortie.js>');
    process.exit(1);
  }
  const OFFSET = Number(offsetArg);
  const PAGE_DEBUT = Number(pageDebutArg);
  const PAGE_FIN = Number(pageFinArg);

  const texte = readFileSync(fichierTexte, 'utf8');
  const { creatures, avertissements } = extraireFiches({
    texte, sigle, offset: OFFSET, pageDebut: PAGE_DEBUT, pageFin: PAGE_FIN, corrections: CORRECTIONS
  });

  const commande = `node tools/ombre/extraire-creatures.mjs ${fichierTexte} ${sigle} ${OFFSET} ${PAGE_DEBUT} ${PAGE_FIN} ${sortie}`;
  const contenu = serialiserBestiaire(creatures, {
    commande,
    sigle,
    description: `Fiches de créatures de L'Ombre du Seigneur Démon (${sigle}), texte extrait du livre, pages PDF ${PAGE_DEBUT}-${PAGE_FIN} (page imprimée = page PDF - ${OFFSET}).`
  });
  writeFileSync(sortie, contenu, 'utf8');

  console.log(`${sortie} : ${creatures.length} fiches extraites (pages PDF ${PAGE_DEBUT}-${PAGE_FIN}, ${sigle}).`);
  for (const a of avertissements) console.log('  ' + a);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
