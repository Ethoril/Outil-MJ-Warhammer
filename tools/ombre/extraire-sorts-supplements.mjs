#!/usr/bin/env node
/**
 * Extracteur déterministe des sorts des suppléments de L'Ombre du Seigneur Démon autres que
 * Philosophie occulte : Victimes (VIC), Secrets (SEC), Compagnon (CMP), Atlas vol. 2 (AT2)
 * et Arcanes (ARC).
 *
 *   node tools/ombre/extraire-sorts-supplements.mjs VIC
 *   node tools/ombre/extraire-sorts-supplements.mjs ALL     # les cinq livres
 *   OMBRE_LIVRES=/chemin/vers/livres-brut node tools/ombre/extraire-sorts-supplements.mjs VIC
 *
 * Lit le texte extrait du PDF du livre (fichier `1174*` pour VIC, `OSD_03*` pour SEC,
 * `OSD_05*` pour CMP, `OSD_07*` pour AT2, `OSD_08*` pour ARC, dans le dossier pointé par
 * OMBRE_LIVRES ou `tmp/ombre/livres-brut`) et régénère `ombre/donnees/sorts-<code>.js`.
 * Page imprimée = page PDF - 2.
 *
 * Même format de fiche que le livre de base et que Philosophie occulte (voir
 * `tools/ombre/extraire-sorts-phi.mjs` ; règles communes de nom, id, coupures, durée et
 * aura dans `tools/ombre/sorts-communs.mjs`) : ligne du nom en
 * capitales, en-tête « TRADITION ATTAQUE|UTILITAIRE rang », lignes « Condition. … »,
 * « Cible. … », « Zone d’effet. … », « Durée. … », paragraphes d’effet, « Jet d’attaque 20+. … ».
 *
 * Spécificités des suppléments :
 *  - les sorts sont dispersés parmi les autres contenus (voies, créatures, aventures) : un
 *    bloc de sort se termine à la ligne de nom du sort suivant, à un titre de section ou
 *    d’encadré, ou à un bloc de caractéristiques de créature ;
 *  - le nom peut se trouver sur la ligne d’en-tête elle-même, avant le mot de tradition
 *    (« RESTAURATION DES HUMEURS SANG UTILITAIRE 0 ») ;
 *  - en-tête coupé en deux lignes : « CONVOCATION DE TOURMENTEUR » / « INTERDIT » /
 *    « UTILITAIRE 6 » (le mot de tradition est seul sur sa ligne, au-dessus du type et rang) ;
 *  - étiquette « Durée » sans point (« Durée 4 h ») ;
 *  - sorts de voie (en-tête « PRÊTRE », « CHAMAN », « GARDIEN ») : `tradition: null` et
 *    `voie` = id de la voie (accents supprimés, minuscules) ;
 *  - en-tête orphelin : la ligne de nom peut être précédée de la prose ou d’un
 *    « Jet d’attaque 20+. … » du sort précédent.
 *
 * Autocontrôles : l’extracteur échoue bruyamment si le texte source dérive (nombre de
 * sorts par livre, sorts témoins, fidélité des champs sur la page imprimée du sort).
 *
 * Déterministe : aucun hasard, aucune date, aucun ordre dépendant de l’environnement.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { TRADITIONS } from '../../ombre/magie.js';
import { marquerCoupures, recollerCoupures, sansAccents, slug, dureeNorm, nomDuSort, calculerAura } from './sorts-communs.mjs';

const REPO = fileURLToPath(new URL('../../', import.meta.url));

const LIVRES = {
  VIC: { prefix: '1174', titre: 'Victimes du Seigneur Démon', attendu: 6 },
  SEC: { prefix: 'OSD_03', titre: 'Secrets du Seigneur Démon', attendu: 87 },
  CMP: { prefix: 'OSD_05', titre: 'Compagnon du Seigneur Démon', attendu: 112 },
  AT2: { prefix: 'OSD_07', titre: 'Atlas du Seigneur Démon vol. 2', attendu: 1 },
  ARC: { prefix: 'OSD_08', titre: 'Arcanes du Seigneur Démon', attendu: 62 }
};

// Onglets de chapitre intercalés au milieu de l'effet d'un sort (page PDF, texte de la ligne).
const ONGLETS_INTERCALES = {
  CMP: [
    // OSD_05…txt l. 974 : « Voies d’expert » entre « … à la place des vôtres pendant 1 round. »
    // et « Si votre esprit est neutralisé… » (Esprit lié, p. 15).
    { pdf: 17, l: 'Voies d’expert' },
    // OSD_05…txt l. 2865 : « Incantations » entre « Prononcez à voix haute le nom d’une
    // créature morte en touchant le corps. » et « Si l’âme de la créature nommée… »
    // (Rappel de l’âme, p. 45).
    { pdf: 47, l: 'Incantations' }
  ]
};

// Noms propres absents du texte des sorts qui les portent (voir nomDuSort, sorts-communs.mjs).
const NOMS_PROPRES = {
  SEC: ['Thanatos'], // OSD_03…txt l. 310 « … Thanatos, le dieu qu’ils nomment Père Trépas… »
  CMP: ['Seigneur Démon'] // OSD_05…txt l. 230 « Urth tremble devant la menace du Seigneur Démon… »
};

const code = process.argv[2] || 'ALL';
if (code !== 'ALL' && !LIVRES[code]) {
  console.error(`Livre inconnu : ${code} (attendu : ${Object.keys(LIVRES).join(', ')} ou ALL)`);
  process.exit(1);
}
const codes = code === 'ALL' ? Object.keys(LIVRES) : [code];

// ---------------------------------------------------------------------------
// Corpus
// ---------------------------------------------------------------------------

function trouverLivre(prefix) {
  const env = process.env.OMBRE_LIVRES;
  const candidats = [];
  if (env) candidats.push(env);
  candidats.push(path.join(REPO, 'tmp/ombre/livres-brut'));
  for (const c of candidats) {
    if (!existsSync(c)) continue;
    if (statSync(c).isDirectory()) {
      const f = readdirSync(c).find((n) => n.startsWith(prefix) && n.endsWith('.txt'));
      if (f) return path.join(c, f);
      continue;
    }
    if (path.basename(c).startsWith(prefix)) return c;
  }
  throw new Error(`Livre ${prefix}* introuvable — ni dans OMBRE_LIVRES ni dans ${path.join(REPO, 'tmp/ombre/livres-brut')}`);
}

// ---------------------------------------------------------------------------
// Normalisation des lignes (identique à extraire-sorts-phi.mjs)
// ---------------------------------------------------------------------------

// Le PDF extrait contient un retour arrière (U+0008) après chaque nom de sort, parfois
// suivi de l'en-tête sur la même ligne : on le traite comme un saut de ligne.
// Césure de fin de ligne du PDF : « ‑ » (U+2011) suivi d'une espace (« suc‑ cès ») : recollée (« succès »).
// Un « ‑ » non suivi d'espace est un vrai trait d'union (« ci‑dessous ») : écrit « - », comme dans le livre de base.
// Les espaces insécables fines (U+202F) et insécables (U+00A0) deviennent des espaces.
// Les autres caractères de contrôle (hors retour arrière traité ci-dessus) et le tiret
// conditionnel (U+00AD) sont supprimés.
// Un « ‑ » en toute fin de ligne est une coupure dont la suite est sur une autre ligne
// (marquerCoupures, sorts-communs.mjs) : recollée à l’assemblage des champs (uneLigne).
function nettoyerPage(t) {
  return marquerCoupures(t.replace(/\u0008/g, '\n'))
    .replace(/‑ /g, '') // césure de fin de ligne : recollée
    .replace(/‑/g, '-') // vrai trait d'union : « - »
    .replace(/[\u0000-\u0007\u000b-\u001f\u007f\u00ad]/g, '')
    .split('\n')
    .map((s) => s.replace(/[\u202F\u00A0\u2007\u2009]/g, ' ').replace(/ {2,}/g, ' ').trim());
}

const estFiligrane = (l) => /@/.test(l) || /Barritaud/.test(l);

// ---------------------------------------------------------------------------
// Traditions et voies (en-têtes en capitales accentuées dans le livre)
// ---------------------------------------------------------------------------

const cleMin = (s) => sansAccents(s).toLowerCase();

const ID_TRADITION = new Map();
for (const t of TRADITIONS) {
  ID_TRADITION.set(cleMin(t.libelle.toUpperCase()), t.id);
}
// Libellés du livre différents du libellé de la tradition (comme dans PHI).
ID_TRADITION.set('fee', 'feerie');
ID_TRADITION.set('primordial', 'primordiale');
ID_TRADITION.set('telepathique', 'telepathie');

// Voies donnant accès à des sorts sans tradition (en-tête « PRÊTRE », « DIABOLISTE »,
// « CHAMAN », « GARDIEN », « FLÉTRISSEUR ») : id de la voie = mot en capitales, accents
// supprimés, minuscules.
const ID_VOIE = new Map(['PRÊTRE', 'DIABOLISTE', 'CHAMAN', 'GARDIEN', 'FLÉTRISSEUR'].map((v) => [cleMin(v), cleMin(v)]));

// ---------------------------------------------------------------------------
// En-têtes de fiche de sort
// ---------------------------------------------------------------------------

// « TRADITION ATTAQUE|UTILITAIRE rang » (éventuelle suite sur la même ligne, ex.
// « DÉMENCE ATTAQUE 6 Jet d’attaque 20+. … »), avec le nom du sort en capitales
// éventuellement collé devant (« RESTAURATION DES HUMEURS SANG UTILITAIRE 0 ») ;
// forme inversée « ATTAQUE|UTILITAIRE TRADITION rang » (PHI) ; forme coupée
// « ATTAQUE|UTILITAIRE rang » (le mot de tradition est seul sur la ligne au-dessus).
const RE_ENTETE =
  /^(?:([A-ZÀ-ÞŒ'’\- ]+) )?([A-ZÀ-ÞŒ'’\-]+) (ATTAQUE|UTILITAIRE) ([0-9]+)(?: (.*))?$|^(ATTAQUE|UTILITAIRE) ([A-ZÀ-ÞŒ'’\-]+) ([0-9]+)$/;
const RE_ENTETE_TYPE = /^(ATTAQUE|UTILITAIRE) ([0-9]+)$/;
const estEntete = (l) => RE_ENTETE.test(l) || RE_ENTETE_TYPE.test(l);

// ---------------------------------------------------------------------------
// Étiquettes d'une fiche de sort (mêmes étiquettes que le livre de base et PHI)
// ---------------------------------------------------------------------------

// « Durée » sans point, propre aux suppléments (« Durée 4 h », « Durée voir l’effet »),
// y compris en milieu de ligne après une autre étiquette.
const RE_ETIQUETTE = /(Conditions?|Cibles?|Zone d’effet|Durée|Déclenché|Sacrifice|Permanence|Jet d’attaque 20\+)\.(?=\s|$)|(Durée) (?=\S)/g;
const CHAMP_DE = {
  'Condition': 'conditions', 'Conditions': 'conditions',
  'Cible': 'cible', 'Cibles': 'cible', 'Zone d’effet': 'zone', 'Durée': 'duree',
  'Déclenché': 'declenche', 'Sacrifice': 'sacrifice', 'Permanence': 'permanence',
  'Jet d’attaque 20+': 'jet20'
};

/** Découpe une ligne en segments : texte libre, puis { etiquette, texte } pour chaque étiquette. */
function segmenter(l) {
  const marques = [];
  let m;
  RE_ETIQUETTE.lastIndex = 0;
  while ((m = RE_ETIQUETTE.exec(l))) marques.push({ etiquette: m[1] || m[2], brut: m[0], debut: m.index, fin: m.index + m[0].length });
  if (!marques.length) return [{ texte: l }];
  const segs = [];
  if (marques[0].debut > 0) segs.push({ texte: l.slice(0, marques[0].debut) });
  for (let i = 0; i < marques.length; i++) {
    const fin = i + 1 < marques.length ? marques[i + 1].debut : l.length;
    segs.push({ etiquette: marques[i].etiquette, brut: marques[i].brut, texte: l.slice(marques[i].fin, fin) });
  }
  return segs;
}

const RE_CAPS = /^[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜÇŒ0-9'’\- ]+$/;
const estCaps = (l) => l.length > 2 && RE_CAPS.test(l) && /[A-ZÀ-ÞŒ]/.test(l);

// En-tête de tableau aléatoire (« d20 Élément intéressant », « d6 Qualités ») : un « dN »
// suivi d'un mot en capitales sur une ligne courte. Un tel tableau appartient à la section
// qui suit le sort, pas à l'effet du sort.
const RE_ENTETE_TABLEAU = /^d(?:3|4|6|8|10|12|20|100) [A-ZÀ-ÞŒ'’]/;
const estEnteteTableau = (l) => l.length <= 48 && RE_ENTETE_TABLEAU.test(l);

// ---------------------------------------------------------------------------
// Extraction d'un livre
// ---------------------------------------------------------------------------

function extraire(codeLivre) {
  const livre = LIVRES[codeLivre];
  const FICHIER = trouverLivre(livre.prefix);
  const raw = readFileSync(FICHIER, 'utf8');

  // Pages PDF du livre : une borne par page. pageImprimee = pagePDF - 2.
  const morceaux = raw.split(/=== PAGE PDF (\d+) ===\n/);
  const pages = [];
  for (let i = 1; i < morceaux.length; i += 2) {
    pages.push({ pdf: Number(morceaux[i]), texte: morceaux[i + 1] });
  }

  // Lignes nettoyées de chaque page.
  const pagesLignes = pages.map((p) => nettoyerPage(p.texte));

  // En-têtes courants (running heads) : première ligne non vide répétée en tête d'au moins
  // 5 pages (et « 4 » numéro de page seul en première ligne, la tête suit alors).
  const compteTetes = new Map();
  for (const lignes of pagesLignes) {
    const nonVide = lignes.filter((l) => l !== '');
    const tetes = [];
    if (nonVide.length && /^\d+$/.test(nonVide[0]) && nonVide.length > 1) tetes.push(nonVide[1]);
    else if (nonVide.length) tetes.push(nonVide[0]);
    for (const t of tetes) compteTetes.set(t, (compteTetes.get(t) || 0) + 1);
  }
  const estEnteteCourant = (l) => l.length <= 60 && (compteTetes.get(l) || 0) >= 5;

  // Flux de lignes de tout le livre, avec marquage du "furniture" (filigrane, numéros de
  // page, en-têtes courants en tête de page).
  const stream = [];
  for (let pi = 0; pi < pages.length; pi++) {
    const lignes = pagesLignes[pi];
    const nonVide = lignes.map((l, i) => [l, i]).filter(([l]) => l !== '');
    const premierNonVide = nonVide.length ? nonVide[0][1] : -1;
    const dernierNonVide = nonVide.length ? nonVide[nonVide.length - 1][1] : -1;
    const tetePage = [];
    if (premierNonVide >= 0) {
      tetePage.push(lignes[premierNonVide]);
      if (/^\d+$/.test(lignes[premierNonVide]) && nonVide.length > 1) tetePage.push(lignes[nonVide[1][1]]);
    }
    lignes.forEach((l, i) => {
      let furniture = estFiligrane(l);
      if (!furniture && /^\d+$/.test(l)) {
        const precedent = nonVide.filter(([, j]) => j < i).pop();
        const suivant = nonVide.find(([, j]) => j > i);
        if (i === premierNonVide || i === dernierNonVide ||
          (precedent !== undefined && tetePage.includes(lignes[precedent[1]])) ||
          (suivant !== undefined && estFiligrane(lignes[suivant[1]]))) furniture = true;
      }
      if (!furniture && tetePage.includes(l) && estEnteteCourant(l)) furniture = true;
      stream.push({ pdf: pages[pi].pdf, page: pages[pi].pdf - 2, l, furniture, i, k: stream.length });
    });
  }

  // Lignes précédente/suivante non vide et non furniture (pour les règles de rupture).
  const prevNonVide = new Array(stream.length).fill(-1);
  const nextNonVide = new Array(stream.length).fill(-1);
  for (let k = 0; k < stream.length; k++) {
    let j = k - 1;
    while (j >= 0 && (stream[j].l === '' || stream[j].furniture)) j--;
    prevNonVide[k] = j;
    j = k + 1;
    while (j < stream.length && (stream[j].l === '' || stream[j].furniture)) j++;
    nextNonVide[k] = j < stream.length ? j : -1;
  }
  // Onglets de chapitre repris au milieu d'un sort par l'extraction, indiscernables d'un vrai
  // titre de section (« Métal », CMP p. 91, ouvre bien une section) : liste explicite, par
  // page PDF et texte de la ligne.
  const ongletsIntercales = new Set((ONGLETS_INTERCALES[codeLivre] || []).map((o) => `${o.pdf}|${o.l}`));

  // Première ligne de la page de chaque indice (borne de page).
  const debutPage = new Map();
  for (const s of stream) if (!debutPage.has(s.pdf)) debutPage.set(s.pdf, s.k);

  // -------------------------------------------------------------------------
  // Rupture de bloc : titre de section, d'encadré, ligne de tableau de créature, etc.
  // Ligne « titre » : courte, sans ponctuation finale, ni étiquette, ni capitales, ni
  // en-tête, ni furniture. Renvoie 'rupture' (elle coupe le bloc), 'saut' (titre intercalé
  // par l'extraction deux colonnes : on la saute sans la recopier) ou null (ligne normale).
  // -------------------------------------------------------------------------
  function modeRupture(k) {
    const s = stream[k];
    const l = s.l;
    if (!l || s.furniture || estEntete(l) || estCaps(l)) return null;
    if (segmenter(l).some((seg) => seg.etiquette)) return null;
    if (l.length > 72) return null;
    if (/[.!?:;]$/.test(l) || l.startsWith('•')) return null;
    const next = nextNonVide[k] >= 0 ? stream[nextNonVide[k]] : null;
    // Scan au-dessus dans la même page : vide/furniture jusqu'au début de page = tête de page.
    let j = k - 1;
    while (j >= 0 && stream[j].pdf === s.pdf && (stream[j].l === '' || stream[j].furniture)) j--;
    const teteDePage = j < 0 || stream[j].pdf !== s.pdf;
    // Un titre commence par une majuscule ; en tête de page, une minuscule est admise
    // (titre de encadré comme « pour l’or et la gloire »).
    if (!teteDePage && !/^\p{Lu}/u.test(l)) return null;
    if (!teteDePage) {
      // Onglet de chapitre repris en milieu de sort (liste ONGLETS_INTERCALES) : on le saute.
      if (ongletsIntercales.has(`${s.pdf}|${l}`)) return 'saut';
      // En-tête de tableau annoncé par le sort (« … consultez le tableau suivant : » puis
      // « Jet Effet », CMP p. 41 ; « … consulter la table suivante. » puis « Effets
      // d'égarement », SEC p. 71) : le tableau fait partie de l'effet.
      const prev = prevNonVide[k] >= 0 ? stream[prevNonVide[k]] : null;
      if (prev && (/:$/.test(prev.l) || /\b(?:table|tableau) suivante?\s*[.:]?$/.test(prev.l))) return 'saut';
    }
    if (teteDePage) {
      // Tête de page : si la suite commence par une minuscule, le paragraphe du sort
      // précédent continue de l'autre côté de la page (titre intercalé) : on saute.
      if (next && /^\p{Ll}/u.test(next.l)) return 'saut';
      return 'rupture';
    }
    // Milieu de page avec du contenu au-dessus (j >= 0) : si la suite du titre reprend en
    // minuscule, le titre est intercalé dans un paragraphe par l’extraction deux colonnes :
    // on saute. Si la suite commence par une majuscule ou un chiffre, c’est un vrai titre
    // de section (ou l’en-tête d’un tableau) : il coupe le bloc.
    return next && /^\p{Ll}/u.test(next.l) ? 'saut' : 'rupture';
  }

  // -------------------------------------------------------------------------
  // Ancres d'en-tête et résolution du nom et de la tradition/voie de chaque sort
  // -------------------------------------------------------------------------

  const ancres = [];
  stream.forEach((s, k) => {
    if (/^[A-ZÀ-ÞŒ'’\-]/.test(s.l) && !s.furniture && estEntete(s.l)) ancres.push({ ...s, k });
  });
  // Pages contenant au moins un en-tête de sort : une page sans ancre qui suit une page
  // dont le dernier contenu se termine par une phrase complète ne contient pas la suite
  // d’un sort (elle appartient à une autre section du livre).
  const pagesAvecAncre = new Set(ancres.map((a) => a.pdf));

  const infos = ancres.map((h) => {
    const m = h.l.match(RE_ENTETE);
    const typeSeul = RE_ENTETE_TYPE.test(h.l);
    const inverse = m && m[5] !== undefined;
    let motTrad, type, rang, nom, tradLine = -1;
    if (typeSeul) {
      const mt = h.l.match(RE_ENTETE_TYPE);
      type = mt[1] === 'ATTAQUE' ? 'attaque' : 'utilitaire';
      rang = Number(mt[2]);
      // Le mot de tradition est la ligne en capitales juste au-dessus (mot seul, connu).
      let k = h.k - 1;
      while (k >= 0 && (stream[k].l === '' || stream[k].furniture)) k--;
      const auDessus = k >= 0 ? stream[k] : null;
      if (auDessus && estCaps(auDessus.l) && !auDessus.l.includes(' ') &&
        (ID_TRADITION.has(cleMin(auDessus.l)) || ID_VOIE.has(cleMin(auDessus.l)))) {
        motTrad = auDessus.l;
        tradLine = k;
      }
    } else if (inverse) {
      type = m[5] === 'ATTAQUE' ? 'attaque' : 'utilitaire';
      motTrad = m[6];
      rang = Number(m[7]);
    } else {
      type = m[3] === 'ATTAQUE' ? 'attaque' : 'utilitaire';
      motTrad = m[2];
      rang = Number(m[4]);
    }
    // Nom du sort : capitales collées sur la ligne d'en-tête, sinon ligne en capitales
    // juste au-dessus (en sautant vides, furniture et lignes d'étiquettes).
    if (!typeSeul && m[1] !== undefined && m[1] !== '') {
      nom = { l: m[1], k: h.k, page: h.page };
    } else {
      let k = (tradLine >= 0 ? tradLine : h.k) - 1;
      while (k >= 0) {
        const s = stream[k];
        if (s.l === '' || s.furniture) { k--; continue; }
        if (segmenter(s.l).some((seg) => seg.etiquette)) { k--; continue; }
        if (estCaps(s.l)) { nom = s; break; }
        break;
      }
      // Nom sur deux lignes (« TROU VERS LE ROYAUME » / « DES MORTS », SEC p. 140) : une
      // autre ligne en capitales juste au-dessus (vides et furniture sautés), qui n'est ni un
      // en-tête ni un mot de tradition seul, est le début du nom.
      if (nom) {
        let j = nom.k - 1;
        while (j >= 0 && (stream[j].l === '' || stream[j].furniture)) j--;
        const dessus = j >= 0 ? stream[j] : null;
        if (dessus && dessus.pdf === nom.pdf && estCaps(dessus.l) && !estEntete(dessus.l) &&
          !ID_TRADITION.has(cleMin(dessus.l)) && !ID_VOIE.has(cleMin(dessus.l))) {
          nom = { ...dessus, l: `${dessus.l} ${nom.l}`, k: dessus.k, kFin: nom.k };
        }
      }
    }
    if (!nom) throw new Error(`Nom introuvable pour l'en-tête p. ${h.page} : ${h.l}`);
    let tradition = null, voie = null;
    if (ID_TRADITION.has(cleMin(motTrad))) tradition = ID_TRADITION.get(cleMin(motTrad));
    else if (ID_VOIE.has(cleMin(motTrad))) voie = ID_VOIE.get(cleMin(motTrad));
    else throw new Error(`Tradition/voie inconnue : ${motTrad} (p. ${h.page})`);
    return { h, nom, tradLine, tradition, voie, type, rang, inverse, suite: (!typeSeul && !inverse && m[5] !== undefined) ? m[5] : null };
  });

  // -------------------------------------------------------------------------
  // Analyse d'un bloc de sort
  // -------------------------------------------------------------------------

  function analyserBloc(b) {
    const { h, nom, tradLine, tradition, voie, type, rang, inverse, suite } = infos[b];
    const fin = b + 1 < infos.length ? infos[b + 1].nom.k : stream.length;

    const paras = {}; // champ -> [paragraphes]
    let champ = 'effet';
    let dansEtiquettes = false; // run de lignes d'étiquettes (pas de ligne vide depuis la dernière étiquette)
    let buf = [];
    const flush = () => { if (buf.length) { (paras[champ] = paras[champ] || []).push(buf.join(' ')); buf = []; } };
    const ajoute = (texte) => { if (texte.trim() !== '') buf.push(texte.trim()); };
    const traiteSegs = (segs) => {
      for (const seg of segs) {
        if (seg.etiquette) {
          const c = CHAMP_DE[seg.etiquette];
          if (!c) throw new Error(`Étiquette inconnue : ${seg.etiquette}`);
          if (paras[c] && paras[c].length) {
            // Étiquette répétée dans le corps de la fiche : sous-paragraphe nommé de
            // l'effet (« Zone d’effet. Cylindre de… »), conservé tel quel dans l'effet.
            if (champ !== 'effet') { flush(); champ = 'effet'; }
            ajoute(seg.brut + seg.texte);
          } else {
            flush();
            champ = c;
            dansEtiquettes = true;
            ajoute(seg.texte); // valeur de l'étiquette sur la même ligne
          }
        } else if (champ !== 'effet' && dansEtiquettes && !/^\p{Lu}/u.test(seg.texte.trim())) {
          ajoute(seg.texte); // retour à la ligne dans une valeur d'étiquette (commence par une minuscule ou un chiffre)
        } else {
          // Paragraphe d'effet : il commence par une majuscule, même sans ligne vide après les étiquettes.
          if (champ !== 'effet') { flush(); champ = 'effet'; }
          ajoute(seg.texte);
        }
      }
    };

    // Suite de l'en-tête sur la même ligne (ex. « … ATTAQUE 6 Jet d’attaque 20+. … »).
    if (suite) traiteSegs(segmenter(suite));

    // Effet déjà lu : un paragraphe d'effet, ou un effet soudé à la valeur d'une étiquette
    // (voir plus bas) ; tant qu'il n'y en a pas, le sort n'est pas fini.
    const SOUDE = /^(.+?) ([A-ZÀ-ÞŒ]\S.{18,})$/u;
    const effetLu = () => (paras.effet && paras.effet.length) || buf.length && champ === 'effet' ||
      ['duree', 'cible', 'zone', 'conditions', 'sacrifice', 'declenche', 'permanence', 'jet20']
        .some((c) => [...(paras[c] || []), ...(champ === c ? buf : [])].some((v) => SOUDE.test(v)));
    let dernierContenu = -1; // dernière ligne de contenu recopiée (borne de page)
    for (let k = nom.k; k < fin; k++) {
      const s = stream[k];
      const l = s.l;
      if (k === nom.k || k === nom.kFin) continue; // ligne(s) du nom
      if (k === h.k || k === tradLine) continue; // lignes d'en-tête
      if (l === '') { flush(); dansEtiquettes = false; continue; }
      if (s.furniture) continue; // les sorts traversent les pages
      if (estEntete(l)) continue; // ligne d'en-tête
      // Ligne en capitales après l'effet : nom d'un profil de créature (« ESPRIT LIÉ » suivi
      // de « Esprit de Gabarit 1 … », CMP p. 15) ou titre : le sort est fini.
      if (estCaps(l) && effetLu()) break;
      // Changement de page : une page sans en-tête de sort, après une page dont le dernier
      // contenu du sort finit une phrase, appartient à une autre section du livre (SEC p. 73 :
      // « Appel de destriers » puis « Les terres des fées sont partout… » p. 74).
      if (dernierContenu >= 0 && stream[dernierContenu].pdf !== s.pdf && !pagesAvecAncre.has(s.pdf) &&
        /[.!?»)]$/.test(stream[dernierContenu].l) && effetLu()) break;
      const mode = modeRupture(k);
      if (mode === 'rupture') {
        // Phrase de l'effet inachevée (« … doit effectuer un tour lent à », SEC p. 71) : le
        // titre ouvre un encadré posé au milieu du sort, la phrase reprend après lui.
        const phraseOuverte = dernierContenu >= 0 && !/[.!?:»)]$/.test(stream[dernierContenu].l) && champ === 'effet';
        // titre de section/encadré, bloc de créature : on arrête le sort
        if (effetLu() && !phraseOuverte) break;
        // Pas encore d'effet, ou phrase ouverte : le titre est intercalé (titre courant « La
        // magie des dieux », SEC p. 46 et 50 ; encadré « L’ordre secret des alchimistes »,
        // CMP p. 39 ; encadré « Musique féérique », SEC p. 71). On saute les titres et, s'il
        // suit sans ligne vide, le paragraphe de l'encadré ; l'effet reprend après.
        while (k + 1 < fin && stream[k + 1].l !== '' && !stream[k + 1].furniture && modeRupture(k + 1) === 'rupture') k++;
        if (k + 1 < fin && stream[k + 1].l !== '') {
          while (k + 1 < fin && stream[k + 1].l !== '') k++;
        }
        if (effetLu()) {
          // Phrase ouverte : la suite de l'effet reprend en minuscule ; sinon le sort est fini.
          let j = k + 1;
          while (j < fin && (stream[j].l === '' || stream[j].furniture)) j++;
          if (j >= fin || !/^\p{Ll}/u.test(stream[j].l)) break;
        }
        continue;
      }
      if (mode === 'saut') continue; // titre intercalé par l'extraction deux colonnes
      traiteSegs(segmenter(l));
      dernierContenu = k;
    }
    flush();

    // Extraction deux colonnes : l’effet d’un sort peut être soudé à la valeur de la
    // dernière étiquette sur la même ligne (« Durée. 1 round La prochaine fois que… »,
    // « Cible. Une créature à portée de votre allonge Quand vous lancez ce sort… »).
    // Les valeurs de « Durée » ne contiennent jamais de capitale après leur premier mot :
    // on coupe donc toujours « Durée » au premier mot en capitales, et la suite devient le
    // premier paragraphe de l’effet. Pour les autres étiquettes (dont les valeurs
    // légitimes peuvent contenir des capitales : « Cible. Un arbre de Gabarit 2… »), on ne
    // coupe que si le bloc n’a pas d’effet.
    {
      const v = (paras.duree || []).join('\n');
      if (v) {
        const m = v.match(/^(.+?) ([A-ZÀ-ÞŒ]\S.*)$/u);
        if (m && m[2].length >= 20) {
          paras.duree = [m[1]];
          paras.effet = [m[2], ...(paras.effet || [])];
        }
      }
    }
    if (!paras.effet) {
      for (const c of ['cible', 'zone', 'conditions', 'sacrifice', 'declenche', 'permanence', 'jet20']) {
        const vals = paras[c];
        if (!vals || !vals.length) continue;
        const v = vals.join('\n');
        const m = v.match(/^(.+?) ([A-ZÀ-ÞŒ]\S.*)$/u);
        if (m && m[1].length <= 300 && m[2].length >= 20) {
          paras[c] = [m[1]];
          paras.effet = [m[2]];
          break;
        }
      }
    }

    const texte = (c) => (paras[c] || []).join('\n') || null;
    // « Jet d’attaque 20+. » n'apparaît qu'une fois par sort : on garde le premier paragraphe.
    const texte1 = (c) => (paras[c] || [])[0] || null;
    return {
      nomCaps: nom.l,
      tradition, voie, type, rang,
      conditions: texte('conditions'), cible: texte('cible'), zone: texte('zone'),
      duree: texte('duree'), effet: texte('effet'),
      declenche: texte('declenche'), sacrifice: texte('sacrifice'),
      permanence: texte('permanence'), jet20: texte1('jet20'),
      page: nom.page,
      paras
    };
  }

  // -------------------------------------------------------------------------
  // Mise en forme des champs dérivés (mêmes règles que le livre de base et PHI)
  // -------------------------------------------------------------------------

  // Nom, id, durée normalisée et aura : sorts-communs.mjs.

  // -------------------------------------------------------------------------
  // Construction des objets sorts
  // -------------------------------------------------------------------------

  const blocs = infos.map((_, b) => analyserBloc(b));

  // Sort dont toute la description tient sur la ligne « Déclenché. » : cette description
  // est aussi l'effet du sort (même règle que le livre de base).
  for (const b of blocs) {
    if (!b.paras.effet && b.paras.declenche) b.paras.effet = b.paras.declenche.slice();
  }

  // texte d'un champ : les retours à la ligne du PDF (colonnes, pages) deviennent des espaces, comme dans sorts-ldb.js
  // ; une coupure de fin de ligne suivie d'une minuscule est recollée (« stupé‑ » / « fait »).
  const uneLigne = (v) => (typeof v === 'string' ? recollerCoupures(v.replace(/\s*\n\s*/g, ' ')) : v);

  const CHAMPS_TEXTE = ['conditions', 'cible', 'zone', 'duree', 'effet', 'declenche', 'sacrifice', 'permanence', 'jet20'];
  const sorts = blocs.map((b) => {
    const s = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, uneLigne(v)]));
    const nom = nomDuSort(s.nomCaps, CHAMPS_TEXTE.map((c) => s[c]).filter(Boolean), NOMS_PROPRES[codeLivre] || []);
    const id = `${codeLivre.toLowerCase()}-${s.tradition ?? s.voie}-${slug(nom)}`;
    return {
      id,
      nom,
      tradition: s.tradition,
      voie: s.voie,
      type: s.type,
      rang: s.rang,
      conditions: s.conditions,
      cible: s.cible,
      zone: s.zone,
      duree: s.duree,
      dureeNorm: dureeNorm(s.duree),
      effet: s.effet,
      declenche: s.declenche,
      sacrifice: s.sacrifice,
      permanence: s.permanence,
      jet20: s.jet20,
      aura: calculerAura(s.zone, s.effet),
      source: { livre: codeLivre, page: s.page }
    };
  });

  // -------------------------------------------------------------------------
  // Autocontrôles : l'extracteur échoue bruyamment si le texte source dérive
  // -------------------------------------------------------------------------

  function controler() {
    const erreurs = [];
    if (sorts.length !== livre.attendu) erreurs.push(`${sorts.length} sorts au lieu de ${livre.attendu}`);
    const ids = new Set();
    for (const s of sorts) {
      if (!s.id || ids.has(s.id)) erreurs.push(`id absent ou doublon : ${s.id}`);
      ids.add(s.id);
      if (!s.nom || !s.effet || s.effet.length <= 10) erreurs.push(`sort sans effet : ${s.id}`);
      if (!['attaque', 'utilitaire'].includes(s.type)) erreurs.push(`type invalide : ${s.id}`);
      if (!Number.isInteger(s.rang) || s.rang < 0 || s.rang > 10) erreurs.push(`rang invalide : ${s.id} (${s.rang})`);
      if (s.tradition && !TRADITIONS.some((t) => t.id === s.tradition)) erreurs.push(`tradition inconnue : ${s.tradition} (${s.id})`);
      if (!s.tradition && !s.voie) erreurs.push(`ni tradition ni voie : ${s.id}`);
      if (s.source.livre !== codeLivre) erreurs.push(`livre incorrect : ${s.id}`);
      const json = JSON.stringify(s);
      if (/[\u0000-\u001f]/.test(json.replace(/\\[nt"\\]/g, ''))) erreurs.push(`caractère de contrôle : ${s.id}`);
      if (/Barritaud|@/.test(json)) erreurs.push(`filigrane recopié : ${s.id}`);
      if (/[‐‑]/.test(json)) erreurs.push(`césure non recollée ou tiret non converti : ${s.id}`);
      if (Object.values(s).some((v) => typeof v === 'string' && /\n/.test(v))) erreurs.push(`retour à la ligne dans un champ : ${s.id}`);
      if (s.effet && estCaps(s.effet)) erreurs.push(`paragraphe d’effet tout en capitales : ${s.id}`);
    }
    // Sorts témoins (lus dans les livres) : nom -> [clefs] -> valeurs attendues.
    const t = (nom, clefs, valeurs) => {
      const s = sorts.find((x) => x.nom === nom);
      if (!s) { erreurs.push(`sort témoin absent : ${nom}`); return; }
      const lu = clefs.map((c) => (c === 'page' ? s.source.page : s[c]));
      if (JSON.stringify(lu) !== JSON.stringify(valeurs)) erreurs.push(`témoin ${nom} : lu ${JSON.stringify(lu)}, attendu ${JSON.stringify(valeurs)}`);
    };
    if (codeLivre === 'VIC') t('Récupérer une âme', ['tradition', 'type', 'rang', 'page'], ['necromancie', 'utilitaire', 2, 17]);
    if (codeLivre === 'AT2') t('Peau d’éther', ['tradition', 'type', 'rang', 'page'], ['alteration', 'utilitaire', 1, 163]);
    if (codeLivre === 'ARC') t('Canaliser la démence', ['tradition', 'type', 'rang', 'page'], ['combat', 'utilitaire', 2, 13]);
    if (codeLivre === 'SEC') {
      t('Convocation de tourmenteur', ['tradition', 'type', 'rang'], ['interdit', 'utilitaire', 6]);
      t('Consécration', ['tradition', 'voie', 'type', 'rang', 'page'], [null, 'pretre', 'utilitaire', 3, 43]);
    }
    if (codeLivre === 'CMP') {
      t('Esprit lié', ['tradition', 'voie', 'rang', 'page'], [null, 'chaman', 1, 15]);
      const g = sorts.filter((s) => s.voie === 'gardien').map((s) => s.nom).sort();
      if (JSON.stringify(g) !== JSON.stringify(['Frappe d’immobilisation', 'Gardien de la nature', 'Protection des terres'])) {
        erreurs.push(`sorts de gardien : ${JSON.stringify(g)}`);
      }
    }
    if (codeLivre === 'ARC') {
      const sg = sorts.filter((s) => s.tradition === 'sang').map((s) => s.nom);
      if (JSON.stringify(sg) !== JSON.stringify(['Saignement', 'Restauration des humeurs', 'Sang en eau', 'Transfusion', 'Sang bouillonnant', 'Hémorragie'])) {
        erreurs.push(`sorts de Sang : ${JSON.stringify(sg)}`);
      }
    }
    // Fidélité : nom, cible, zone, durée, début d'effet et 20+ présents dans le texte brut
    // de la page du sort (ou des pages voisines). NFKC change « ‑ » (U+2011) en « ‐ » (U+2010) : les deux sont traités.
    const norm = (s) => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[­\b]/g, '').replace(/[‐‑–-]\s+/g, '').replace(/[‐‑]/g, '-').replace(/[  \s]+/g, ' ').toLowerCase();
    const pagesTxt = {};
    for (let i = 1; i < morceaux.length; i += 2) pagesTxt[Number(morceaux[i]) - 2] = norm(morceaux[i + 1]);
    for (const s of sorts) {
      const texte = (pagesTxt[s.source.page - 1] ?? '') + ' ' + (pagesTxt[s.source.page] ?? '') + ' ' + (pagesTxt[s.source.page + 1] ?? '');
      for (const a of [s.nom, s.cible, s.zone, s.duree, s.effet ? s.effet.slice(0, 60) : null, s.jet20 ? s.jet20.slice(0, 60) : null].filter(Boolean)) {
        if (!texte.includes(norm(a))) erreurs.push(`fidélité : ${s.id} p. ${s.source.page} — ${a}`);
      }
    }
    if (erreurs.length) throw new Error(`Extracteur ${codeLivre} : contrôles en échec\n  - ${erreurs.join('\n  - ')}`);
  }

  controler();

  // -------------------------------------------------------------------------
  // Génération du fichier de données
  // -------------------------------------------------------------------------

  const OUT = fileURLToPath(new URL(`../../ombre/donnees/sorts-${codeLivre.toLowerCase()}.js`, import.meta.url));
  const corps = sorts
    .map((s) => JSON.stringify(s, null, 2).split('\n').map((l) => '  ' + l).join('\n'))
    .join(',\n');
  const pagesSorts = sorts.map((s) => s.source.page);
  const contenu = `// Fichier généré par \`node tools/ombre/extraire-sorts-supplements.mjs ${codeLivre}\` — ne pas éditer à la main.
// Sorts de ${livre.titre} (${codeLivre}) de L'Ombre du Seigneur Démon, extraits de ${path.basename(FICHIER)}
// (${sorts.length} sorts, p. ${Math.min(...pagesSorts)}-${Math.max(...pagesSorts)} ; page imprimée = page PDF - 2).
export const SORTS_${codeLivre} = Object.freeze([
${corps}
]);
`;
  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, contenu, 'utf8');

  const parTradition = new Map();
  for (const s of sorts) parTradition.set(s.tradition ?? `voie:${s.voie}`, (parTradition.get(s.tradition ?? `voie:${s.voie}`) || 0) + 1);
  console.log(`${FICHIER}`);
  console.log(`${codeLivre}: ${sorts.length} sorts extraits (${parTradition.size} traditions/voies) -> ${OUT}`);
  const auras = sorts.filter((s) => s.aura);
  if (auras.length) console.log(`${auras.length} auras : ${auras.map((s) => `${s.id} ${JSON.stringify(s.aura)}`).join(' ; ')}`);
}

for (const c of codes) extraire(c);
