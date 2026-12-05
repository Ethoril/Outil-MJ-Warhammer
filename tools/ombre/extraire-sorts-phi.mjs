#!/usr/bin/env node
/**
 * Extracteur déterministe des sorts du supplément Philosophie occulte (PHI) de
 * L'Ombre du Seigneur Démon.
 *
 * Lit le texte extrait du PDF (`OSD_06_*.txt` dans le dossier pointé par la variable
 * d'environnement OMBRE_LIVRES, ou `tmp/ombre/livres-brut`) et régénère
 * `ombre/donnees/sorts-phi.js`.
 *
 *   node tools/ombre/extraire-sorts-phi.mjs            # corpus par défaut : tmp/ombre/livres-brut
 *   OMBRE_LIVRES=/chemin/vers/livres-brut node tools/ombre/extraire-sorts-phi.mjs
 *
 * Périmètre : les 763 sorts des 42 traditions du chapitre « Traditions et sorts »
 * (p. imprimées 13-131, pages PDF 15-133). Page imprimée = page PDF - 2.
 *
 * Format PHI d'une fiche de sort : ligne du nom en capitales (terminée d'un retour arrière
 * U+0008 parfois suivi de l'en-tête sur la même ligne), ligne vide, puis en-tête
 * « TRADITION ATTAQUE|UTILITAIRE rang » (l'en-tête peut exceptionnellement contenir la
 * suite, ex. « DÉMENCE ATTAQUE 6 Jet d’attaque 20+. … », et être inversé,
 * ex. « ATTAQUE TÉLÉPATHIQUE 5 »), puis les lignes « Condition. … », « Cible. … »,
 * « Zone d’effet. … », « Durée. … » optionnelles et les paragraphes d'effet (les
 * sous-paragraphes nommés « Disque bouclier. … » restent dans l'effet).
 *
 * Déterministe : aucun hasard, aucune date, aucun ordre dépendant de l'environnement.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { TRADITIONS } from '../../ombre/magie.js';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const OUT = fileURLToPath(new URL('../../ombre/donnees/sorts-phi.js', import.meta.url));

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
      const f = readdirSync(c).find((n) => /^OSD_06.*\.txt$/.test(n));
      if (f) return path.join(c, f);
      continue;
    }
    if (/^OSD_06.*\.txt$/.test(path.basename(c))) return c;
  }
  throw new Error(`Philosophie occulte introuvable (OSD_06_*.txt) — ni dans OMBRE_LIVRES ni dans ${path.join(REPO, 'tmp/ombre/livres-brut')}`);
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
// suivi de l'en-tête sur la même ligne : on le traite comme un saut de ligne.
// Césure de fin de ligne du PDF : « ‑ » (U+2011) suivi d'une espace (« suc‑ cès ») : recollée (« succès »).
// Un « ‑ » non suivi d'espace est un vrai trait d'union (« ci‑dessous ») : écrit « - », comme dans le livre de base.
// Les espaces insécables fines (U+202F) et insécables (U+00A0) deviennent des espaces.
function nettoyerPage(t) {
  return t
    .replace(/\u0008/g, '\n')
    .replace(/‑ /g, '') // césure de fin de ligne : recollée
    .replace(/‑/g, '-') // vrai trait d'union : « - »
    .split('\n')
    .map((s) => s.replace(/[\u202F\u00A0\u2007\u2009]/g, ' ').replace(/ {2,}/g, ' ').trim());
}

// En-têtes de page (« Traditions eT sorts 1 » / « 1 Traditions eT sorts »), pieds de page
// (numéro seul), filigrane.
const estFiligrane = (l) => /@/.test(l) || /Barritaud/.test(l);
const estEntetePage = (l) => /^(?:\d+ )?Traditions eT sorts(?: \d+)?$/.test(l);

// ---------------------------------------------------------------------------
// Traditions (en-têtes en capitales accentuées dans le livre)
// ---------------------------------------------------------------------------

const sansAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cleMin = (s) => sansAccents(s).toLowerCase();

const ID_TRADITION = new Map();
for (const t of TRADITIONS) {
  ID_TRADITION.set(cleMin(t.libelle.toUpperCase()), t.id);
}
// Libellés du livre différents du libellé de la tradition : « FÉE » -> féerie,
// « PRIMORDIAL » -> primordiale ; en-tête inversé « ATTAQUE TÉLÉPATHIQUE 5 ».
ID_TRADITION.set('fee', 'feerie');
ID_TRADITION.set('primordial', 'primordiale');
ID_TRADITION.set('telepathique', 'telepathie');

// En-tête de fiche : « TRADITION ATTAQUE|UTILITAIRE rang » (avec une éventuelle suite sur
// la même ligne, ex. « DÉMENCE ATTAQUE 6 Jet d’attaque 20+. … ») ou forme inversée
// « ATTAQUE|UTILITAIRE TRADITION rang » (ex. « ATTAQUE TÉLÉPATHIQUE 5 »).
const RE_ENTETE = /^([A-ZÀ-ÞŒ]+) (ATTAQUE|UTILITAIRE) ([0-9]+)(?: (.*))?$|^(ATTAQUE|UTILITAIRE) ([A-ZÀ-ÞŒ]+) ([0-9]+)$/;

// ---------------------------------------------------------------------------
// Étiquettes d'une fiche de sort (PHI p. 8-11 ; mêmes étiquettes que le livre de base)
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
  while ((m = RE_ETIQUETTE.exec(l))) marques.push({ etiquette: m[1], brut: m[0], debut: m.index, fin: m.index + m[0].length });
  if (!marques.length) return [{ texte: l }];
  const segs = [];
  if (marques[0].debut > 0) segs.push({ texte: l.slice(0, marques[0].debut) });
  for (let i = 0; i < marques.length; i++) {
    const fin = i + 1 < marques.length ? marques[i + 1].debut : l.length;
    segs.push({ etiquette: marques[i].etiquette, brut: marques[i].brut, texte: l.slice(marques[i].fin, fin) });
  }
  return segs;
}

// ---------------------------------------------------------------------------
// Lignes de rupture entre deux blocs : titres de tradition et titres d'encadrés
// ---------------------------------------------------------------------------

const TITRES = new Set(TRADITIONS.map((t) => t.libelle));
// Titres d'encadrés rencontrés entre deux sorts d'une même tradition (sinon le titre de
// la tradition coupe déjà le bloc précédent).
const TITRES_ENCADRES = new Set([
  'Le Chaos et l’Ordre', 'Démence du combat', 'Variante de règles : les talismans',
  'Durées supérieures', 'Atténuer la démence', 'Horreur du fer',
  'Sorts de Feu en milieu sous‑marin', 'Discerner', 'Magie du Sang',
  'Création de morts‑vivants', 'Ordre et chaos', 'Rune persistante',
  'Prendre différentes formes'
]);
const estRupture = (l) => TITRES.has(l) || TITRES_ENCADRES.has(l);

const RE_CAPS = /^[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜÇŒ0-9'’\-\u2010\u2011 ]+$/;
const estCaps = (l) => l.length > 2 && RE_CAPS.test(l) && /[A-ZÀ-ÞŒ]/.test(l);

// ---------------------------------------------------------------------------
// Flux de lignes de la région des sorts (pages PDF 15-133 ; p. imprimées 13-131)
// ---------------------------------------------------------------------------

const stream = [];
for (const p of pages) {
  if (p.pdf < 15 || p.pdf > 133) continue;
  const lignes = nettoyerPage(p.texte);
  // Pied de page : numéro de page seul en fin de page (dernière ligne non vide), ou en
  // tête de page (juste après l'en-tête courant), ou juste avant le filigrane.
  const nonVide = lignes.map((l, i) => [l, i]).filter(([l]) => l !== '');
  const dernierNonVide = nonVide.length ? nonVide[nonVide.length - 1][1] : -1;
  lignes.forEach((l, i) => {
    let furniture = estFiligrane(l) || estEntetePage(l);
    if (!furniture && /^\d+$/.test(l)) {
      const precedent = nonVide.filter(([, j]) => j < i).pop();
      const suivant = nonVide.find(([, j]) => j > i);
      if (i === dernierNonVide || (precedent !== undefined && estEntetePage(precedent[0])) || (suivant !== undefined && estFiligrane(suivant[0]))) furniture = true;
    }
    stream.push({ pdf: p.pdf, page: p.pdf - 2, l, furniture, i, k: stream.length });
  });
}

// ---------------------------------------------------------------------------
// Blocs de sorts : chaque en-tête ancre un sort ; le nom est la ligne en capitales
// juste au-dessus (en sautant lignes vides et étiquettes).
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
  const fin = b + 1 < entetes.length ? noms[b + 1].k : stream.length;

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
          // Étiquette répétée dans le corps de la fiche : c'est un sous-paragraphe nommé
          // de l'effet (« Zone d’effet. Cylindre de… »), conservé tel quel dans l'effet.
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

  const m = h.l.match(RE_ENTETE);
  const inverse = m[5] !== undefined;
  const motTrad = inverse ? m[6] : m[1];
  const tradition = ID_TRADITION.get(cleMin(motTrad)) || null;
  if (!tradition) throw new Error(`Tradition inconnue : ${motTrad} (p. ${h.page})`);
  const type = (inverse ? m[5] : m[2]) === 'ATTAQUE' ? 'attaque' : 'utilitaire';
  const rang = Number(inverse ? m[7] : m[3]);
  // Suite de l'en-tête sur la même ligne (ex. « … ATTAQUE 6 Jet d’attaque 20+. … »).
  if (!inverse && m[4] !== undefined) traiteSegs(segmenter(m[4]));

  for (let k = nom.k; k < fin; k++) {
    const s = stream[k];
    const l = s.l;
    if (k === nom.k) continue; // ligne du nom
    if (l === '') { flush(); dansEtiquettes = false; continue; }
    if (estRupture(l)) break; // titre de tradition / d'encadré : on arrête le sort
    if (s.furniture) continue; // les sorts traversent les pages
    if (RE_ENTETE.test(l)) continue; // ligne d'en-tête
    traiteSegs(segmenter(l));
  }
  flush();

  const texte = (c) => (paras[c] || []).join('\n') || null;
  // « Jet d’attaque 20+. » n'apparaît qu'une fois par sort : on garde le premier paragraphe.
  const texte1 = (c) => (paras[c] || [])[0] || null;
  return {
    nomCaps: nom.l,
    tradition, type, rang,
    conditions: texte('conditions'), cible: texte('cible'), zone: texte('zone'),
    duree: texte('duree'), effet: texte('effet'),
    declenche: texte('declenche'), sacrifice: texte('sacrifice'),
    permanence: texte('permanence'), jet20: texte1('jet20'),
    page: nom.page,
    paras
  };
}

// ---------------------------------------------------------------------------
// Mise en forme des champs dérivés (mêmes règles que le livre de base)
// ---------------------------------------------------------------------------

/** « APPEL D’UN PETIT ANIMAL » -> « Appel d’un petit animal » (première lettre en capitale). */
const nomPropre = (caps) => {
  const min = caps.toLowerCase();
  return min.charAt(0).toUpperCase() + min.slice(1);
};

/** « Appel d’un petit animal » -> « appel-d-un-petit-animal » (minuscules, sans accents). */
const slug = (nom) => sansAccents(nom).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Durée normalisée (LDB p. 113 ; même table dans PHI). */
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

// Sort dont toute la description tient sur la ligne « Déclenché. » : cette description
// est aussi l'effet du sort (même règle que le livre de base).
for (const b of blocs) {
  if (!b.paras.effet && b.paras.declenche) b.paras.effet = b.paras.declenche.slice();
}

// Extraction deux colonnes : le paragraphe d'effet d'un sort peut se retrouver à la fin
// du bloc précédent (les lignes de l'autre colonne s'insèrent entre les deux). Un bloc
// sans aucun paragraphe d'effet emprunte alors les paragraphes déplacés (au-delà du
// premier) du bloc précédent le plus proche qui en a plusieurs.
for (let b = 0; b < blocs.length; b++) {
  if (blocs[b].paras.effet && blocs[b].paras.effet.length) continue;
  for (let a = b - 1; a >= 0; a--) {
    const parasA = blocs[a].paras.effet || [];
    if (parasA.length >= 2) {
      blocs[b].paras.effet = parasA.slice(1);
      blocs[a].paras.effet = [parasA[0]];
      break;
    }
  }
}
for (const b of blocs) b.effet = (b.paras.effet || []).join('\n') || null;

// texte d'un champ : les retours à la ligne du PDF (colonnes, pages) deviennent des espaces, comme dans sorts-ldb.js
const uneLigne = (v) => (typeof v === 'string' ? v.replace(/\s*\n\s*/g, ' ') : v);

const sorts = blocs.map((b) => {
  const s = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, uneLigne(v)]));
  const nom = nomPropre(s.nomCaps);
  const id = `phi-${s.tradition}-${slug(nom)}`;
  return {
    id,
    nom,
    tradition: s.tradition,
    voie: null,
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
    source: { livre: 'PHI', page: s.page }
  };
});

// ---------------------------------------------------------------------------
// Autocontrôles : l'extracteur échoue bruyamment si le texte source dérive
// ---------------------------------------------------------------------------

function controler() {
  const erreurs = [];
  if (sorts.length !== 763) erreurs.push(`${sorts.length} sorts au lieu de 763`);
  const parRang = (r) => sorts.filter((s) => s.rang === r).length;
  const attendu = { 0: 84, 1: 88, 2: 86, 3: 85, 4: 84, 5: 84, 6: 84 };
  for (const r of [0, 1, 2, 3, 4, 5, 6]) {
    if (parRang(r) !== attendu[r]) erreurs.push(`rang ${r} : ${parRang(r)} sorts au lieu de ${attendu[r]}`);
  }
  for (const r of [7, 8, 9, 10]) {
    if (parRang(r) !== 42) erreurs.push(`rang ${r} : ${parRang(r)} sorts au lieu de 42`);
    for (const t of TRADITIONS.filter((x) => x.livre === 'LDB' || x.livre === 'PHI')) { // le Sang (ARC) n'a pas de sort dans PHI
      if (sorts.filter((s) => s.rang === r && s.tradition === t.id).length !== 1) {
        erreurs.push(`tradition ${t.id} : ${sorts.filter((s) => s.rang === r && s.tradition === t.id).length} sort de rang ${r} au lieu de 1`);
      }
    }
  }
  const ids = new Set();
  for (const s of sorts) {
    if (!s.id || ids.has(s.id)) erreurs.push(`id absent ou doublon : ${s.id}`);
    ids.add(s.id);
    if (!s.nom || !s.effet || s.effet.length <= 10) erreurs.push(`sort sans effet : ${s.id}`);
    if (!['attaque', 'utilitaire'].includes(s.type)) erreurs.push(`type invalide : ${s.id}`);
    if (!Number.isInteger(s.rang) || s.rang < 0 || s.rang > 10) erreurs.push(`rang invalide : ${s.id} (${s.rang})`);
    if (!TRADITIONS.some((t) => t.id === s.tradition)) erreurs.push(`tradition inconnue : ${s.tradition} (${s.id})`);
    if (s.source.page < 13 || s.source.page > 131) erreurs.push(`page hors 13-131 : ${s.id} p. ${s.source.page}`);
    const json = JSON.stringify(s);
    if (/[\u0000-\u001f]/.test(json.replace(/\\[nt"\\]/g, ''))) erreurs.push(`caractère de contrôle : ${s.id}`);
    if (/Barritaud|@/.test(json)) erreurs.push(`filigrane recopié : ${s.id}`);
    if (/[‐‑]/.test(json)) erreurs.push(`césure non recollée ou tiret non converti : ${s.id}`);
    if (Object.values(s).some((v) => typeof v === 'string' && /\n/.test(v))) erreurs.push(`retour à la ligne dans un champ : ${s.id}`);
  }
  // Fidélité : nom, cible, zone, durée, début d'effet et 20+ présents dans le texte brut
  // de la page du sort (ou des pages voisines). NFKC change « ‑ » (U+2011) en « ‐ » (U+2010) : les deux sont traités.
  const norm = (s) => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[­\b]/g, '').replace(/[‐‑–-]\s+/g, '').replace(/[‐‑]/g, '-').replace(/[  \s]+/g, ' ').toLowerCase();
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
const contenu = `// Fichier généré par \`node tools/ombre/extraire-sorts-phi.mjs\` — ne pas éditer à la main.
// Sorts de Philosophie occulte (PHI) de L'Ombre du Seigneur Démon, extraits de ${path.basename(FICHIER)}
// (763 sorts des 42 traditions, p. 13-131 ; page imprimée = page PDF - 2).
export const SORTS_PHI = Object.freeze([
${corps}
]);
`;

mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, contenu, 'utf8');

const parTradition = new Map();
for (const s of sorts) parTradition.set(s.tradition, (parTradition.get(s.tradition) || 0) + 1);
console.log(`${FICHIER}`);
console.log(`${sorts.length} sorts extraits (${parTradition.size} traditions) -> ${OUT}`);
const auras = sorts.filter((s) => s.aura);
console.log(`${auras.length} auras : ${auras.map((s) => `${s.id} ${JSON.stringify(s.aura)}`).join(' ; ')}`);
