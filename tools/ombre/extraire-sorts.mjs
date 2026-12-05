#!/usr/bin/env node
/**
 * Extracteur déterministe des sorts du livre de base de L'Ombre du Seigneur Démon (LDB).
 *
 * Lit le texte extrait du PDF (`tmp/ombre/livres-brut/1173_*.txt`, ou le dossier pointé par
 * la variable d'environnement OMBRE_LIVRES) et régénère `ombre/donnees/sorts-ldb.js`.
 *
 *   node tools/ombre/extraire-sorts.mjs            # corpus par défaut : tmp/ombre/livres-brut
 *   OMBRE_LIVRES=/chemin/vers/livres-brut node tools/ombre/extraire-sorts.mjs
 *
 * Périmètre : les 8 sorts de voies (p. imprimées 56-96, pages PDF 58-98) et les 341 sorts
 * des 31 traditions du chapitre 7 (p. 115-150, pages PDF 117-152). Page imprimée = page PDF - 2.
 *
 * Déterministe : aucun hasard, aucune date, aucun ordre dépendant de l'environnement.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { TRADITIONS } from '../../ombre/magie.js';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const OUT = fileURLToPath(new URL('../../ombre/donnees/sorts-ldb.js', import.meta.url));

// ---------------------------------------------------------------------------
// Corpus
// ---------------------------------------------------------------------------

function trouverLivre() {
  const env = process.env.OMBRE_LIVRES;
  const candidats = [];
  if (env) candidats.push(env);
  candidats.push(path.join(REPO, 'tmp/ombre/livres-brut'));
  for (const c of candidats) {
    if (!existsSync(c)) continue;
    if (statSync(c).isDirectory()) {
      const f = readdirSync(c).find((n) => /^1173.*\.txt$/.test(n));
      if (f) return path.join(c, f);
      continue;
    }
    if (/^1173.*\.txt$/.test(path.basename(c))) return c;
  }
  throw new Error(`Livre de base introuvable (1173_*.txt) — ni dans OMBRE_LIVRES ni dans ${path.join(REPO, 'tmp/ombre/livres-brut')}`);
}

const FICHIER = trouverLivre();
const raw = readFileSync(FICHIER, 'utf8');

// Pages PDF du livre : une borne par page. pageImprimee = pagePDF - 2.
const morceaux = raw.split(/=== PAGE PDF (\d+) ===\n/);
const pages = [];
for (let i = 1; i < morceaux.length; i += 2) {
  pages.push({ pdf: Number(morceaux[i]), texte: morceaux[i + 1] });
}

// ---------------------------------------------------------------------------
// Normalisation des lignes
// ---------------------------------------------------------------------------

// Le PDF extrait contient un retour arrière (U+0008) après chaque nom de sort, parfois
// entre le nom et l'en-tête sur la même ligne : on le traite comme un saut de ligne.
// Les espaces insécables fines (U+202F) et insécables (U+00A0) deviennent des espaces.
const normLigne = (s) => s
  .replace(/\u0008/g, '\n')
  .replace(/[\u202F\u00A0\u2007\u2009]/g, ' ')
  .replace(/ {2,}/g, ' ')
  .trim();

// En-têtes de page (« magie 7 » / « 7 magie »), pieds de page (numéro), filigrane.
const estFiligrane = (l) => /@/.test(l) || /Barritaud/.test(l);
const estEntetePage = (l) => /^(magie \d+|\d+ magie)$/.test(l) || /^\d+ jouer$/.test(l) || /^jouer \d+$/.test(l) || /^(\d+ )?Voies de maitre( \d+)?$/i.test(l);

// ---------------------------------------------------------------------------
// Traditions et voies (en-têtes en capitales accentuées dans le livre)
// ---------------------------------------------------------------------------

const sansAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cleMin = (s) => sansAccents(s).toLowerCase();

const TRAD_CAPS = [...TRADITIONS.map((t) => t.libelle.toUpperCase()), 'PRIMORDIAL']; // « PRIMORDIAL » dans le livre
const ID_TRADITION = new Map();
for (const t of TRADITIONS) {
  ID_TRADITION.set(cleMin(t.libelle.toUpperCase()), t.id);
}
ID_TRADITION.set('primordial', 'primordiale');

const VOIES_CAPS = ['EXORCISTE', 'MAGICIEN', 'NÉCROMANCIEN', 'SORCELIEUR', 'SORCIER', 'TECHNOMANCIEN', 'TEMPLIER', 'TÉNÉBRISTE'];
const ID_VOIE = new Map(VOIES_CAPS.map((v) => [v, cleMin(v)]));

const ENTIER = [...TRAD_CAPS, ...VOIES_CAPS].join('|');
const RE_ENTETE = new RegExp(`^(${ENTIER}) (ATTAQUE|UTILITAIRE) ([0-9]+)$`);

// ---------------------------------------------------------------------------
// Étiquettes d'une fiche de sort (p. 112-113)
// ---------------------------------------------------------------------------

const RE_ETIQUETTE = /(Conditions?|Cible|Zone d’effet|Durée|Déclenché|Sacrifice|Permanence|Jet d’attaque 20\+)\./g;
const CHAMP_DE = {
  'Condition': 'conditions', 'Conditions': 'conditions',
  'Cible': 'cible', 'Zone d’effet': 'zone', 'Durée': 'duree',
  'Déclenché': 'declenche', 'Sacrifice': 'sacrifice', 'Permanence': 'permanence',
  'Jet d’attaque 20+': 'jet20'
};

/** Découpe une ligne en segments : texte libre, puis { etiquette, texte } pour chaque étiquette. */
function segmenter(l) {
  const marques = [];
  let m;
  RE_ETIQUETTE.lastIndex = 0;
  while ((m = RE_ETIQUETTE.exec(l))) marques.push({ etiquette: m[1], debut: m.index, fin: m.index + m[0].length });
  if (!marques.length) return [{ texte: l }];
  const segs = [];
  if (marques[0].debut > 0) segs.push({ texte: l.slice(0, marques[0].debut) });
  for (let i = 0; i < marques.length; i++) {
    const fin = i + 1 < marques.length ? marques[i + 1].debut : l.length;
    segs.push({ etiquette: marques[i].etiquette, texte: l.slice(marques[i].fin, fin) });
  }
  return segs;
}

// ---------------------------------------------------------------------------
// Lignes de rupture entre deux blocs : introductions de tradition et encadrés
// ---------------------------------------------------------------------------

const TITRES = new Set([
  ...TRADITIONS.map((t) => t.libelle),
  'Exorciste', 'Magicien', 'Nécromancien', 'Sorcelieur', 'Sorcier', 'Technomancien', 'Templier', 'Ténébriste'
]);
const TITRES_ENCADRES = new Set([
  'Déplacer une cible', 'Combiner des effets de sorts', 'Déclenché', 'Sacrifice', 'Permanence',
  'Discerner des illusions', 'Démence du combat', 'Monstres invoqués', 'Lever une malédiction',
  'Poupées de contrôle', 'Aversion aux armures', 'Limites de contrôle', 'Prendre différentes formes',
  'Magie noire, Sombre parler'
]);
// Corps de l'encadré « Sacrifice » du chapitre 7 (p. 115), mal placé par l'extraction PDF
// au milieu des sorts de l'Air.
const RE_CORPS_ENCADRE = /^Certains sorts permettent de dépenser leur utilisation pour lancer un sort différent/;
const estRupture = (l) => TITRES.has(l) || TITRES_ENCADRES.has(l) || RE_CORPS_ENCADRE.test(l);

// Ligne-titre d'une voie d'expert (p. ex. « Templier », « Magicien niveau 2 », « Thaumaturge »).
const RE_TITRE_VOIE = /^[A-ZÀ-Þ][A-Za-zÀ-ÿ’' -]*( niveau [0-9]+)?$/;
const estTitreVoie = (l) => l.length <= 40 && !/[.!?;:]$/.test(l) && RE_TITRE_VOIE.test(l);

const RE_CAPS = /^[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜÇ0-9'’\- ]+$/;
const estCaps = (l) => l.length > 2 && RE_CAPS.test(l) && /[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜÇ]/.test(l);

// ---------------------------------------------------------------------------
// Flux de lignes des deux régions (voies : PDF 58-98 ; chapitre 7 : PDF 117-152)
// ---------------------------------------------------------------------------

const stream = [];
for (const p of pages) {
  if (!((p.pdf >= 58 && p.pdf <= 98) || (p.pdf >= 117 && p.pdf <= 152))) continue;
  // Le retour arrière (U+0008) après un nom de sort peut être suivi de l'en-tête sur la
  // même ligne : normLigne le convertit en saut de ligne, on éclate donc chaque ligne.
  const lignes = p.texte.split('\n').flatMap((x) => normLigne(x).split('\n').map((s) => s.trim()));
  // Pied de page : numéro de page seul en fin de page (dernière ligne non vide, ou suivie du filigrane).
  const dernierNonVide = lignes.reduce((acc, l, i) => (l ? i : acc), -1);
  lignes.forEach((l, i) => {
    let furniture = estFiligrane(l) || estEntetePage(l);
    if (!furniture && /^\d+$/.test(l)) {
      const suivant = lignes.slice(i + 1).find((x) => x !== '');
      if (i === dernierNonVide || (suivant !== undefined && estFiligrane(suivant))) furniture = true;
    }
    stream.push({ pdf: p.pdf, page: p.pdf - 2, l, furniture, i, k: stream.length });
  });
}

// ---------------------------------------------------------------------------
// Blocs de sorts : chaque en-tête « TRADITION ATTAQUE|UTILITAIRE rang » ancre un sort ;
// le nom est la ligne en capitales juste au-dessus (en sautant étiquettes et vides).
// ---------------------------------------------------------------------------

const entetes = [];
stream.forEach((s, k) => { if (RE_ENTETE.test(s.l)) entetes.push({ ...s, k }); });

const noms = entetes.map((h) => {
  let k = h.k - 1;
  while (k >= 0) {
    const s = stream[k];
    if (s.l === '') { k--; continue; }
    if (segmenter(s.l).some((seg) => seg.etiquette)) { k--; continue; }
    if (estCaps(s.l)) return s;
    return null;
  }
  return null;
});

// ---------------------------------------------------------------------------
// Analyse d'un bloc
// ---------------------------------------------------------------------------

function analyserBloc(b) {
  const h = entetes[b];
  const nom = noms[b];
  if (!nom) throw new Error(`Nom introuvable pour l'en-tête p. ${h.page} : ${h.l}`);
  const estCh7 = h.pdf >= 117;
  const fin = b + 1 < entetes.length ? noms[b + 1].k : stream.length;

  const paras = {}; // champ -> [paragraphes]
  let champ = 'effet';
  let buf = [];
  const flush = () => { if (buf.length) { (paras[champ] = paras[champ] || []).push(buf.join(' ')); buf = []; } };
  const ajoute = (texte) => { if (texte.trim() !== '') buf.push(texte.trim()); };

  const m = h.l.match(RE_ENTETE);
  const motTrad = m[1];
  const estVoie = ID_VOIE.has(motTrad);
  const tradition = estVoie ? null : (ID_TRADITION.get(cleMin(motTrad)) || null);
  if (!estVoie && !tradition) throw new Error(`Tradition inconnue : ${motTrad} (p. ${h.page})`);
  const voie = estVoie ? ID_VOIE.get(motTrad) : null;
  const type = m[2] === 'ATTAQUE' ? 'attaque' : 'utilitaire';
  const rang = Number(m[3]);

  for (let k = nom.k; k < fin; k++) {
    const s = stream[k];
    const l = s.l;
    if (k === nom.k) continue; // ligne du nom (en capitales : ne pas la confondre avec un titre de voie)
    if (l === '') { flush(); continue; }
    if (estRupture(l)) break; // introduction de tradition / encadré : on arrête le sort
    if (s.furniture) { if (!estCh7) break; continue; } // chapitre 7 : les sorts traversent les pages
    if (!estCh7 && estTitreVoie(l)) break; // retour au texte des voies
    if (RE_ENTETE.test(l)) continue; // ligne d'en-tête
    const segs = segmenter(l);
    // Le texte libre (ligne entière, ou avant la première étiquette d'une ligne) est l'effet ;
    // la valeur d'une étiquette tient sur sa propre ligne (ex. « Cible. … » == valeur exacte).
    for (const seg of segs) {
      if (seg.etiquette) {
        flush();
        champ = CHAMP_DE[seg.etiquette];
        if (!champ) throw new Error(`Étiquette inconnue : ${seg.etiquette}`);
      } else if (champ !== 'effet') {
        flush(); // valeur d'étiquette suivie du texte libre sans ligne vide entre les deux
        champ = 'effet';
      }
      ajoute(seg.texte);
    }
  }
  flush();
  // Sort dont toute la description tient sur la ligne « Déclenché. » (p. ex. vol plané,
  // épiphanie, leurre) : cette description est aussi l'effet du sort.
  if (!paras.effet && paras.declenche) paras.effet = paras.declenche.slice();

  const texte = (c) => (paras[c] || []).join('\n') || null;
  // « Jet d’attaque 20+. » n'apparaît qu'une fois par sort : on garde le premier paragraphe
  // (un second paragraphe est une ligne d'un autre sort, déplacée par l'extraction deux colonnes).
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

// ---------------------------------------------------------------------------
// Mise en forme des champs dérivés
// ---------------------------------------------------------------------------

/** « APPEL D’UN PETIT ANIMAL » -> « Appel d’un petit animal » (première lettre en capitale). */
const nomPropre = (caps) => {
  const min = caps.toLowerCase();
  return min.charAt(0).toUpperCase() + min.slice(1);
};

/** « Appel d’un petit animal » -> « appel-d-un-petit-animal » (minuscules, sans accents). */
const slug = (nom) => sansAccents(nom).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Durée normalisée (p. 113). */
function dureeNorm(duree) {
  if (!duree) return null;
  let m = duree.match(/^([0-9]+) rounds?$/i);
  if (m) return { type: 'rounds', n: Number(m[1]) };
  m = duree.match(/^([0-9]+) min$/i);
  if (m) return { type: 'minutes', n: Number(m[1]) };
  m = duree.match(/^([0-9]+) h$/i) || duree.match(/^([0-9]+) heures?$/i);
  if (m) return { type: 'heures', n: Number(m[1]) };
  if (/^fin du round$/i.test(duree)) return { type: 'fin-du-round' };
  if (/^concentration/i.test(duree)) {
    const max = duree.replace(/^concentration\s*,?\s*/i, '').replace(/\.+$/, '');
    return { type: 'concentration', max };
  }
  return { type: 'autre', texte: duree };
}

/**
 * Aura (donnée pour la carte) : seulement si la zone ou la lumière se déplace avec le
 * lanceur (« se déplace avec vous ») ou si le lanceur émet de la lumière autour de lui
 * (« dans un rayon de N m autour de vous »). Rayon lu dans le texte, jamais inventé.
 */
function calculerAura(zone, effet) {
  const texte = [zone, effet].filter(Boolean).join(' ');
  const suit = /se déplace avec vous|se déplacent avec vous/.test(texte);
  const autour = /autour de vous/.test(texte) && /rayon de [0-9]+ m/.test(texte);
  if (!suit && !autour) return null;
  let rayonM = null;
  const mRayon =
    (zone || '').match(/de ([0-9]+) m de rayon/) ||
    (zone || '').match(/rayon de ([0-9]+) m/) ||
    texte.match(/dans un rayon de ([0-9]+) m/) ||
    (zone || '').match(/([0-9]+) m de rayon/);
  if (mRayon) rayonM = Number(mRayon[1]);
  const familles = /obscur|ténèbres/i.test(texte) ? ['tenebres']
    : (/lumière|lumineux|irradie|brille|émet de la lumière/i.test(texte) ? ['lumiere'] : ['zone']);
  return { rayonM, familles, suit: true };
}

// ---------------------------------------------------------------------------
// Construction des objets sorts
// ---------------------------------------------------------------------------

const blocs = entetes.map((h, b) => analyserBloc(b));

// Extraction deux colonnes : le paragraphe d'effet d'un sort peut se retrouver dans le bloc
// du sort suivant (les lignes de l'autre colonne s'insèrent entre les deux). Un bloc sans
// aucun paragraphe de texte libre emprunte alors le premier paragraphe déplacé qui le suit
// (2e paragraphe d'un bloc, ou 1er paragraphe d'un bloc dont le bloc précédent est sans effet).
function reparerEffetsDeplaces() {
  const paras = blocs.map((b) => (b.paras.effet ? b.paras.effet.slice() : []));
  const candidats = [];
  for (let i = 0; i < blocs.length; i++) {
    for (let j = 0; j < paras[i].length; j++) {
      if (j > 0 || (i > 0 && paras[i - 1].length === 0)) candidats.push({ b: i, j });
    }
  }
  const marques = new Set(); // paragraphes donnés, « b:j »
  const dons = new Map(); // bloc receveur -> [{ b, j }]
  const estAvide = (i) => paras[i].length === 0 || paras[i].every((_, j) => marques.has(`${i}:${j}`));
  for (const c of candidats) {
    let receveur = -1;
    for (let i = 0; i < c.b; i++) {
      if (!dons.has(i) && estAvide(i)) { receveur = i; break; }
    }
    if (receveur === -1) continue; // sort légitime à plusieurs paragraphes d'effet
    marques.add(`${c.b}:${c.j}`);
    if (!dons.has(receveur)) dons.set(receveur, []);
    dons.get(receveur).push(c);
  }
  for (let i = 0; i < blocs.length; i++) {
    const propres = paras[i].filter((_, j) => !marques.has(`${i}:${j}`));
    const effet = dons.has(i) ? [...propres, ...dons.get(i).map((c) => paras[c.b][c.j])] : propres;
    blocs[i].paras.effet = effet;
    blocs[i].effet = effet.join('\n') || null;
  }
}
reparerEffetsDeplaces();

/**
 * Textes absents de l'extraction (`pdftotext` ne rend pas le haut de la colonne droite de la page PDF 77),
 * relevés à la main par Claude sur l'image de la page (pdftoppm, 05/12/2026). Seul cas connu.
 */
const COMPLEMENTS_IMAGE = Object.freeze({
  'sorcier-flammes-ensorcelees': Object.freeze({
    page: 75,
    effetSuite: 'pouvez la déplacer de 10 m et attaquer une créature située à 1 m d’elle. Effectuez un jet d’attaque d’Intellect ou de Volonté contre l’Agilité de la cible. En cas de succès, elle subit 2d6 dégâts.',
    jet20: 'La cible subit 1d6 dégâts supplémentaires.'
  })
});

/**
 * « Jet d’attaque 20+ » imprimé hors de son bloc : sur la page PDF 132 (p. 130), celui d'Odieuse défécation
 * (bas de la colonne gauche) est lu après le 20+ d'Occultation de la vision (bas de la colonne droite) ;
 * l'extracteur ne garde que le premier 20+ d'un bloc. Vérifié par Claude sur l'image de la page.
 */
const JET20_DEPLACES = Object.freeze({
  'interdit-odieuse-defecation': 'La cible subit 1d6 dégâts supplémentaires.'
});

const sorts = blocs.map((s) => {
  const nom = nomPropre(s.nomCaps);
  const id = `${s.tradition || s.voie}-${slug(nom)}`;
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
    source: { livre: 'LDB', page: s.page }
  };
}).map((sort) => {
  // Une entrée (Déclenché, Sacrifice, Permanence) coupée par un trait d'union en fin de colonne : sa suite,
  // en minuscule, a été lue comme un paragraphe de l'effet (Poignard mental, p. 142). On la recolle.
  for (const champ of ['declenche', 'sacrifice', 'permanence']) {
    const v = sort[champ];
    const coupe = /[-\u2010\u2011\u00ad]\s*$/;
    if (!v || !coupe.test(v) || !sort.effet) continue;
    const paras = sort.effet.split('\n');
    const k = paras.findIndex(x => /^\p{Ll}/u.test(x));
    if (k < 0) continue;
    sort[champ] = v.replace(coupe, '') + paras[k];
    paras.splice(k, 1);
    sort.effet = paras.join('\n');
  }
  return sort;
}).map((sort) => (JET20_DEPLACES[sort.id] && !sort.jet20 ? { ...sort, jet20: JET20_DEPLACES[sort.id] } : sort)).map((sort) => {
  const c = COMPLEMENTS_IMAGE[sort.id];
  if (!c) return sort;
  return { ...sort, effet: `${sort.effet} ${c.effetSuite}`, jet20: sort.jet20 ?? c.jet20, source: { ...sort.source, complementImage: true } };
});

// ---------------------------------------------------------------------------
// Autocontrôles : l'extracteur échoue bruyamment si le texte source dérive
// ---------------------------------------------------------------------------

function controler() {
  const erreurs = [];
  const deTradition = sorts.filter((s) => !s.voie);
  const deVoie = sorts.filter((s) => s.voie);
  if (deTradition.length !== 341) erreurs.push(`${deTradition.length} sorts de tradition au lieu de 341`);
  for (const t of TRADITIONS) {
    const n = deTradition.filter((s) => s.tradition === t.id).length;
    if (n !== 11) erreurs.push(`tradition ${t.id} : ${n} sorts au lieu de 11`);
  }
  if (deVoie.length !== 8) erreurs.push(`${deVoie.length} sorts de voie au lieu de 8`);
  const ids = new Set();
  for (const s of sorts) {
    if (!s.id || ids.has(s.id)) erreurs.push(`id absent ou doublon : ${s.id}`);
    ids.add(s.id);
    if (!s.nom || !s.effet || s.effet.length <= 10) erreurs.push(`sort sans effet : ${s.id}`);
    if (!['attaque', 'utilitaire'].includes(s.type)) erreurs.push(`type invalide : ${s.id}`);
    if (!Number.isInteger(s.rang) || s.rang < 0 || s.rang > 5) erreurs.push(`rang invalide : ${s.id} (${s.rang})`);
    if (JSON.stringify(s).match(/Barritaud|@/)) erreurs.push(`filigrane recopié : ${s.id}`);
    if (s.voie && (s.source.page < 56 || s.source.page > 96)) erreurs.push(`page de voie hors 56-96 : ${s.id} p. ${s.source.page}`);
  }
  // Fidélité : nom, cible, zone, durée, début d'effet et 20+ présents dans le texte brut.
  const norm = (s) => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[ \s]+/g, ' ').replace(/[‑–]/g, '-').toLowerCase();
  const pagesTxt = {};
  for (let i = 1; i < morceaux.length; i += 2) pagesTxt[Number(morceaux[i]) - 2] = norm(morceaux[i + 1]);
  for (const s of sorts) {
    const texte = (pagesTxt[s.source.page - 1] ?? '') + ' ' + (pagesTxt[s.source.page] ?? '') + ' ' + (pagesTxt[s.source.page + 1] ?? '');
    for (const a of [s.nom, s.cible, s.zone, s.duree, s.effet ? s.effet.slice(0, 60) : null, s.jet20 ? s.jet20.slice(0, 60) : null].filter(Boolean)) {
      if (!texte.includes(norm(a))) erreurs.push(`fidélité : ${s.id} p. ${s.source.page} — ${a}`);
    }
  }
  if (erreurs.length) throw new Error('Extracteur : contrôles en échec\n  - ' + erreurs.join('\n  - '));
}

controler();

// ---------------------------------------------------------------------------
// Génération du fichier de données
// ---------------------------------------------------------------------------

const corps = sorts
  .map((s) => JSON.stringify(s, null, 2).split('\n').map((l) => '  ' + l).join('\n'))
  .join(',\n');
const contenu = `// Fichier généré par \`node tools/ombre/extraire-sorts.mjs\` — ne pas éditer à la main.
// Sorts du livre de base (LDB) de L'Ombre du Seigneur Démon, extraits de ${path.basename(FICHIER)}
// (8 sorts de voies p. 56-96, 341 sorts des 31 traditions p. 115-150 ; page imprimée = page PDF - 2).
export const SORTS_LDB = Object.freeze([
${corps}
]);
`;

mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, contenu, 'utf8');

const nbTradition = sorts.filter((s) => !s.voie).length;
console.log(`${FICHIER}`);
console.log(`${sorts.length} sorts extraits (${nbTradition} de tradition, ${sorts.length - nbTradition} de voie) -> ${OUT}`);
const auras = sorts.filter((s) => s.aura);
console.log(`${auras.length} auras : ${auras.map((s) => `${s.id} ${JSON.stringify(s.aura)}`).join(' ; ')}`);
