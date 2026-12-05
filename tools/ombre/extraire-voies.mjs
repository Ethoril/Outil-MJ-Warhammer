#!/usr/bin/env node
/**
 * Extracteur déterministe des voies ("paths") du livre de base de L'Ombre du Seigneur Démon (LDB).
 *
 * Lit le texte extrait du PDF (`tmp/ombre/livres-brut/1173_*.txt`, ou le dossier pointé par
 * la variable d'environnement OMBRE_LIVRES) et régénère `ombre/donnees/voies-ldb.js`.
 *
 *   node tools/ombre/extraire-voies.mjs            # corpus par défaut : tmp/ombre/livres-brut
 *   OMBRE_LIVRES=/chemin/vers/livres-brut node tools/ombre/extraire-voies.mjs
 *
 * Le texte mis en page (`tmp/ombre/livres/1173_*.txt`, dossier voisin « livres », ou
 * OMBRE_LIVRES_LAYOUT) sert uniquement à confirmer certains noms d'entrées : dans la mise
 * en page, une entrée (« Nom. texte… ») commence une ligne dont l'indentation est celle de
 * la colonne (0 en pleine largeur, 1 en demi-page). Les entrées et leurs textes, eux, sont
 * découpés dans le texte en ordre de lecture (corpus OMBRE_LIVRES) par des règles générales
 * sur les ancres (fin de phrase, fin de la liste de caractéristiques « …Santé +8 », fin de
 * l'entrée « Attributs » « …de 1 point », début de ligne — voir « Découpe d'un bloc »
 * ci-dessous) : c'est ce texte que contrôle le test de fidélité.
 *
 * Périmètre : chapitres 3-5, pages PDF 55-100 (page imprimée = page PDF - 2) — 4 voies de
 * novice (niveaux 1, 2, 5, 8), 16 voies d'expert (niveaux 3, 6, 9) et 64 voies de maître
 * (niveaux 7, 10), soit 84 voies et 192 niveaux. Un niveau commence à une ligne
 * « <Voie> niveau N », « <Voie> expert niveau N » ou « Maître <voie> niveau N ».
 * Dans un niveau, les entrées fixes sont « Attributs », « Caractéristiques » (sans point),
 * « Langues et professions » et « Magie » ; toutes les autres entrées « Nom. texte » sont
 * des talents. Les introductions de voie, les tables d6 « Formation » / « Développement de
 * l'histoire » et les encadrés de sorts (« … décrite ci-dessous ») ne font pas partie des
 * niveaux. Les blocs « Expert <ascendance> niveau 4 » des ascendances (chapitre 2) sont hors
 * périmètre.
 *
 * Les pages à deux colonnes mettent parfois des lignes hors ordre : une table CORRECTIONS
 * documentée (ci-dessous, après le parsing) répare ces cas en déplaçant des entrées déjà
 * parsées d'un niveau à l'autre. Aucun texte n'est réécrit.
 *
 * Déterministe : aucun hasard, aucune date, aucun ordre dépendant de l'environnement.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const OUT = fileURLToPath(new URL('../../ombre/donnees/voies-ldb.js', import.meta.url));

const PDF_DEBUT = 55; // page imprimée 53
const PDF_FIN = 100; // page imprimée 98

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

/** Texte en mode « layout » (colonnes côte à côte), même nom de fichier, dossier voisin « livres ». */
function trouverLayout(brut) {
  const base = path.basename(brut);
  const candidats = [];
  if (process.env.OMBRE_LIVRES_LAYOUT) candidats.push(process.env.OMBRE_LIVRES_LAYOUT);
  const dir = path.dirname(brut);
  if (/livres-brut$/.test(dir)) candidats.push(path.join(path.dirname(dir), 'livres', base));
  candidats.push(path.join(REPO, 'tmp/ombre/livres', base));
  for (const c of candidats) if (existsSync(c)) return c;
  return null;
}

const FICHIER = trouverLivre();
const FICHIER_LAYOUT = trouverLayout(FICHIER);
const raw = readFileSync(FICHIER, 'utf8');

function pagesDe(texte) {
  const morceaux = texte.split(/=== PAGE PDF (\d+) ===\n/);
  const pages = {};
  for (let i = 1; i < morceaux.length; i += 2) pages[Number(morceaux[i])] = morceaux[i + 1];
  return pages;
}
const pagesBrut = pagesDe(raw);
const pagesLayout = FICHIER_LAYOUT ? pagesDe(readFileSync(FICHIER_LAYOUT, 'utf8')) : {};

// ---------------------------------------------------------------------------
// Normalisation des lignes
// ---------------------------------------------------------------------------

// Espaces insécables fines (U+202F) et insécables (U+00A0) -> espace ; le retour arrière
// (U+0008, après un nom de sort en capitales) devient un saut de ligne.
const normLigne = (s) => s
  .replace(/\u0008/g, '\n')
  .replace(/[    ]/g, ' ')
  .replace(/[ \t]+/g, ' ')
  .trim();

// En-têtes de page (« jouer 3 », « 3 jouer », « 5 Voies de maitre »), filigrane (e-mail).
const estFiligrane = (l) => /@/.test(l) || /Barritaud/.test(l);
const estEntetePage = (l) => /^(?:[0-9]+ )?(?:jouer|voies de maitre)(?: [0-9]+)?$/i.test(l);

// ---------------------------------------------------------------------------
// Flux de lignes en ordre de lecture (pages contenant au moins un titre de niveau)
// ---------------------------------------------------------------------------

const RE_HEAD = /^([A-Za-zÀ-ÿ’' -]+?)(?: (?:expert|Expert))? [Nn]iveau ([0-9]+)$/;

const contenuParPage = {}; // pdf -> lignes utiles (sans furniture)
for (let p = PDF_DEBUT; p <= PDF_FIN; p++) {
  const lignes = (pagesBrut[p] ?? '').split('\n').flatMap((x) => normLigne(x).split('\n')).map((s) => s.trim());
  const dernierNonVide = lignes.reduce((acc, l, i) => (l !== '' ? i : acc), -1);
  const garde = [];
  lignes.forEach((l, i) => {
    if (l === '') return;
    if (estFiligrane(l) || estEntetePage(l)) return;
    if (/^\d+$/.test(l)) { // numéro de page imprimé en pied de page
      const suiv = lignes.slice(i + 1).find((x) => x !== '');
      if (i === dernierNonVide || (suiv !== undefined && estFiligrane(suiv))) return;
    }
    garde.push(l);
  });
  contenuParPage[p] = garde;
}
const pagesAvecTitres = new Set();
for (let p = PDF_DEBUT; p <= PDF_FIN; p++) if (contenuParPage[p].some((l) => RE_HEAD.test(l))) pagesAvecTitres.add(p);

const stream = []; // { pdf, page, l }
for (let p = PDF_DEBUT; p <= PDF_FIN; p++) {
  if (!pagesAvecTitres.has(p)) continue; // pages d'introduction de chapitre sans titre de niveau
  for (const l of contenuParPage[p]) stream.push({ pdf: p, page: p - 2, l });
}

// ---------------------------------------------------------------------------
// Titres de niveaux -> voies
// ---------------------------------------------------------------------------

const sansAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cle = (s) => sansAccents(s).toLowerCase().replace(/[’']/g, "'"); // « l'orage » et « l’orage » ont la même clé
const slug = (s) => sansAccents(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const titres = []; // { pdf, page, voie, n }
for (const s of stream) {
  const m = s.l.match(RE_HEAD);
  if (m && m[1].length <= 30) titres.push({ pdf: s.pdf, page: s.page, voie: m[1], n: Number(m[2]) });
}

// Passe 1 : voies nommées directement (« Guerrier niveau 1 », « Abjurateur niveau 7 »…).
// Passe 2 : « Maître <voie> niveau N » -> niveau maître d'une voie déjà connue (ex.
// « Maître guerrier niveau 8 » -> Guerrier) ; sinon la voie s'appelle « Maître … »
// (ex. « Maître d'armes niveau 7 » est une voie de maître à part entière).
const voies = new Map(); // cle(nom) -> { nom, niveaux: Map(n -> {pdf,page}) }
const ajouteTitre = (t, nomVoie) => {
  const k = cle(nomVoie);
  if (!voies.has(k)) voies.set(k, { nom: nomVoie, niveaux: new Map() });
  voies.get(k).niveaux.set(t.n, { pdf: t.pdf, page: t.page });
};
for (const t of titres) {
  if (/^maître /i.test(t.voie)) continue;
  ajouteTitre(t, t.voie);
}
for (const t of titres) {
  const m = t.voie.match(/^maître (.+)$/i);
  if (!m) continue;
  if (voies.has(cle(m[1]))) ajouteTitre(t, m[1]);
  else ajouteTitre(t, t.voie);
}

const listeVoies = [...voies.values()].map((v) => {
  const nom = v.nom.replace(/'/g, '’').replace(/^./, (c) => c.toUpperCase());
  const niveaux = [...v.niveaux.entries()].map(([niveau, p]) => ({ niveau, page: p.page, pdf: p.pdf }))
    .sort((a, b) => a.niveau - b.niveau);
  const ns = niveaux.map((x) => x.niveau);
  const rang = ns.includes(1) ? 'novice' : ns.includes(3) ? 'expert' : 'maitre';
  return { id: slug(nom), nom, rang, niveaux };
});
const nomsDeVoies = new Set(listeVoies.map((v) => cle(v.nom)));

// ---------------------------------------------------------------------------
// Noms d'entrées repérés dans le texte en page (layout) : une entrée commence une ligne
// dont l'indentation est celle de la colonne (0 en pleine largeur, 1 en demi-page) ; sa
// suite est indentée de deux espaces de plus. On découpe chaque ligne en segments au
// premier grand blanc (séparation des deux colonnes).
// ---------------------------------------------------------------------------

const RE_NOM_LAYOUT = /^([A-ZÀ-Þ«“][^.;!?]{1,59})\.(?: |$)/;
const ETIQUETTES_SORT = new Set(['Durée', 'Cible', 'Zone d’effet', 'Condition', 'Conditions', 'Déclenché', 'Sacrifice', 'Permanence', 'Jet d’attaque 20+']);
const RE_CAPS = /^[A-ZÀ-Þ0-9 ’'()-]+$/;

/** Segments d'une ligne du texte en page : [partie gauche, partie droite] avec leur indentation. */
function segmentsLayout(ligne) {
  const m = ligne.slice(5).match(/ {10,}/);
  if (!m) return [{ texte: ligne, ind: ligne.match(/^ */)[0].length }];
  const g = 5 + m.index;
  const gauche = ligne.slice(0, g);
  const droite = ligne.slice(g + m[0].length);
  return [
    { texte: gauche, ind: gauche.match(/^ */)[0].length },
    { texte: droite, ind: droite.match(/^ */)[0].length }
  ];
}

const nomsParPage = {}; // pdf -> Set de noms d'entrées (talents)
for (let p = PDF_DEBUT; p <= PDF_FIN; p++) {
  if (!pagesAvecTitres.has(p)) continue;
  const set = new Set();
  for (const brut of (pagesLayout[p] ?? '').split('\n')) {
    for (const seg of segmentsLayout(brut)) {
      if (seg.ind > 1) continue; // entrée = indentation de la colonne (0 ou 1), la suite est indentée de +2
      const l = normLigne(seg.texte);
      if (!l || RE_CAPS.test(l.replace(/\x08/g, ''))) continue; // nom de sort en capitales (avec \b) ou titre en capitales
      if (/^Caractéristiques(?: |$)/.test(l)) { set.add('Caractéristiques'); continue; }
      const m = l.match(RE_NOM_LAYOUT);
      if (!m) continue;
      const nom = m[1];
      if (ETIQUETTES_SORT.has(nom)) continue;
      if (nom.split(' ').length > 6) continue; // une entrée fait au plus ~6 mots ; au-delà c'est de la prose
      set.add(nom);
    }
  }
  nomsParPage[p] = set;
}

// ---------------------------------------------------------------------------
// Blocs de niveaux : d'un titre de niveau au titre suivant (ou à une ligne d'arrêt)
// ---------------------------------------------------------------------------

const ENTREES_FIXES = ['Attributs', 'Caractéristiques', 'Langues et professions', 'Magie'];
const estLigneArret = (l) =>
  /^Formation de /i.test(l) ||
  /^Développement de l/i.test(l) ||
  /^d6\b/i.test(l) ||
  (RE_CAPS.test(l) && l === l.toUpperCase() && /[A-Z]/.test(l)) || // nom de sort en capitales / en-tête de sort
  /^[A-ZÀ-Þ’' -]+ (?:ATTAQUE|UTILITAIRE) [0-9]+$/.test(l) ||
  nomsDeVoies.has(cle(l)); // titre d'une voie (début de la description d'une autre voie)

const blocs = []; // { voieCle, voie, n, page, pdf, lignes: [{pdf,l}], synthetique? }
const orphelins = []; // lignes perdues après une ligne d'arrêt : { pdf, page, l, arret }
let courant = null;
let arret = null;
for (const s of stream) {
  const m = s.l.match(RE_HEAD);
  if (m && m[1].length <= 30) {
    let voieCle = voies.has(cle(m[1])) ? cle(m[1]) : null;
    if (!voieCle) {
      const mm = m[1].match(/^maître (.+)$/i);
      if (mm && voies.has(cle(mm[1]))) voieCle = cle(mm[1]);
    }
    courant = { voieCle, voie: m[1], n: Number(m[2]), page: s.page, pdf: s.pdf, lignes: [] };
    blocs.push(courant);
    arret = null;
    continue;
  }
  if (estLigneArret(s.l)) { courant = null; arret = s; continue; }
  if (!courant) { orphelins.push({ pdf: s.pdf, page: s.page, l: s.l, arret }); continue; }
  courant.lignes.push(s);
}
if (process.env.DEBUG_VOIES) {
  const out = blocs.map((b) => ({ page: b.page, voie: b.voie, n: b.n, voieCle: b.voieCle, lignes: b.lignes.map((x) => x.l) }));
  writeFileSync(process.env.DEBUG_VOIES, JSON.stringify(out, null, 1), 'utf8');
}

// ---------------------------------------------------------------------------
// Découpe d'un bloc en entrées — règles générales sur le texte en ordre de lecture
//
// Le bloc est aplati en une vue de même longueur que son texte : une césure de fin de
// ligne (« acadé-\nmique ») devient « - » (le tiret est conservé, le saut supprimé) et
// tout autre saut de ligne devient une espace. Les textes émis sont donc verbatim après
// normalisation des espaces — le tiret de césure reste présent, comme dans la page brute
// contre laquelle contrôle le test de fidélité.
//
// Une entrée commence par :
//   - une entrée fixe : « Attributs. », « Langues et professions. », « Magie. » (avec
//     leur point) ou « Caractéristiques » (sans point dans le livre) ;
//   - ou un nom d'entrée : phrase capitalisée de 1 à 6 mots (apostrophe ’, tiret, « de »,
//     « du », « des », « la », « le » autorisés), suivie d'un point, d'un blanc et d'une
//     majuscule. Le blanc après le point est exigé : un point collé à la majuscule suivante
//     (« …supérieure.Quand… ») ne peut pas terminer un nom d'entrée, car le test de fidélité
//     recolle « nom. texte » avec un blanc après le point.
// Le nom n'est jamais à l'intérieur d'une phrase : il doit suivre la fin d'une phrase
// (« . »), le début du niveau, un début de ligne, la fin de la liste de caractéristiques
// (« …Santé +8 ») ou la fin de l'entrée « Attributs » (« …de 1 point »). Après une fin
// de phrase, un nom d'un seul mot n'est retenu que s'il est confirmé par la mise en page
// (l'entrée commence une ligne de colonne dans le texte layout) : sinon c'est de la
// prose (« …reposé. Ruse. Une fois… » reste dans le texte du talent précédent). Le texte
// qui suit immédiatement l'étiquette pointée d'une entrée fixe est le texte de cette
// entrée, pas un nom d'entrée (« Magie. Vous apprenez un sort. »), et il en va de même
// juste après le nom d'une entrée retenue (« Imprécation. Vous apprenez… »). Un nom tient
// sur une seule ligne et ne commence ni par un mot de liaison/pronom (« Puis faites deux
// choix. », « Un eidolon n’est pas vivant. »), ni par un impératif (« Effectuez un test… »).
// « Caractéristiques » est une liste d'items « Nom ±N » séparés par des virgules ; ce
// qui suit le dernier item « ±N » est l'entrée suivante (« …Santé +8 Musclé. … » :
// caractéristiques « Santé +8 », talent « Musclé » ; « …de 1 point Caractéristiques… » :
// l'entrée « Attributs » se termine avant « Caractéristiques »). Les candidats sont
// cherchés à chaque position (ils peuvent se chevaucher : « Santé +8 Musclé. » contient
// « Musclé. ») et retenus sans chevauchement, dans l'ordre du texte.
// Repli pour les blocs sans aucun talent : d'abord en retenant tout nom d'un mot après
// une fin de phrase (« Optimisation. »), puis en retenant un nom contenant « ±N » même
// sans ancre (« Caractéristiques Santé +2 Magie. … » où « Magie » est collé à la liste :
// l'entrée se lit alors « Santé +2 Magie »).
// ---------------------------------------------------------------------------

/** Vue aplatie du texte, de même longueur (césure « -\n » -> « - », « \n » -> «  »). */
function aplatir(texte) {
  return texte.replace(/-\n/g, '- ').replace(/\n/g, ' ');
}

/**
 * Type d'ancre qui précède la position p dans la vue aplatie `plat` (texte = bloc avec
 * ses sauts de ligne) : 'debut' (début du niveau), 'ligne' (début de ligne),
 * 'phrase' (fin de phrase « . »), 'liste' (fin d'un item « ±N » de caractéristiques),
 * 'attributs' (fin de l'entrée « Attributs », « …de 1 [point] »), ou null.
 */
function typeAncre(texte, plat, p) {
  if (p === 0) return 'debut';
  if (texte[p - 1] === '\n') return 'ligne';
  const avant = plat.slice(0, p);
  if (/[.!?]\s$/.test(avant)) return 'phrase';
  if (/[+-]\d+\s$/.test(avant)) return 'liste';
  if (/\bde \d+(?: point)?\s$/.test(avant)) return 'attributs';
  return null;
}

// Entrées fixes : les trois premières ont un point, « Caractéristiques » non.
const RE_ENTREE_FIXE = /(?:^|(?<=\s))(?:(Attributs|Langues et professions|Magie)\.(?=\s*[A-ZÀ-Þ«“])|(Caractéristiques)(?=\s))/g;
// Nom d'entrée : 1 à 6 mots, le premier en capitale, suivi d'un point, d'un blanc et d'une
// majuscule. Les mots peuvent contenir ’, -, et un mot « ±N » (cas « …de 1 Santé +2 Magie. … »
// où l'étiquette « Caractéristiques » manque). Regex sticky : on la lance à chaque position.
const RE_NOM_ENTREE = /([A-ZÀ-Þ«“][\p{L}’'()-]*(?: +(?:[\p{L}’'()-]+|[+-]\d+)){0,5})\.(?=\s[A-ZÀ-Þ«“])/yu;
// Texte qui suit immédiatement l'étiquette pointée d'une entrée fixe : c'est le texte de
// cette entrée, pas un nom d'entrée (« Magie. Vous apprenez un sort. »).
const RE_APRES_FIXE = /(?:Attributs|Langues et professions|Magie)\.\s$/;
// Un nom d'entrée ne commence pas par un mot de liaison, un déterminant ou un pronom
// (« Puis faites deux choix. », « Un eidolon n’est pas vivant. », « Vous le contrôlez. » :
// de la prose), ni par un verbe à l'impératif (« Effectuez un test de Perception. »).
const RE_MOT_LIAISON = /^(?:Puis|Alors|Ainsi|Ensuite|Enfin|Donc|Or|Mais|Et|Si|Quand|Lorsque|Un|Une|Le|La|Les|Ce|Cette|Ces|Il|Elle|Ils|Elles|Vous|Nous|On|De|Du|Des|Au|Aux|Tout|Tous|Toutes|Tel|Telle|Même|Sur|Dans|Par|Pour|Avec|Sans|Ne|Jamais|Toujours|Voici|Voilà)\b/;

function decouperBloc(bloc) {
  const texte = bloc.lignes.map((x) => x.l).join('\n');
  const plat = aplatir(texte);
  const noms = new Set(); // noms d'entrées confirmés par la mise en page (layout)
  for (const x of bloc.lignes) for (const n of nomsParPage[x.pdf] ?? []) noms.add(n);

  const candidats = [];
  let m;
  RE_ENTREE_FIXE.lastIndex = 0;
  while ((m = RE_ENTREE_FIXE.exec(plat))) {
    candidats.push({ pos: m.index, nom: m[1] ?? m[2], fixe: true, point: m[0].endsWith('.') });
  }
  // Balayage position par position : on garde aussi les candidats imbriqués dans un
  // candidat plus long (« Santé +8 Musclé. » contient « Musclé. »), c'est le type d'ancre
  // qui décidera lequel est une entrée. Un nom tient sur une seule ligne : un candidat qui
  // chevauche un saut de ligne (« Talents de combattant\nAttaque d’hast. ») n'est pas un nom.
  for (let i = 0; i < plat.length; i++) {
    if (i > 0 && !/\s/.test(plat[i - 1])) continue; // un nom commence après un blanc
    RE_NOM_ENTREE.lastIndex = i;
    const mm = RE_NOM_ENTREE.exec(plat);
    if (mm && !texte.slice(i, i + mm[0].length).includes('\n')) candidats.push({ pos: i, nom: mm[1], fixe: false, point: true });
  }
  // même position : entrée fixe d'abord, puis nom le plus long
  candidats.sort((a, b) => a.pos - b.pos || (a.fixe === b.fixe ? b.nom.length - a.nom.length : a.fixe ? -1 : 1));

  // Sélection des entrées retenues, sans chevauchement. `options` assouplit les règles
  // pour les blocs qui n'auraient sinon aucun talent.
  const choisir = (options) => {
    const propres = [];
    let fin = 0; // fin de la dernière entrée retenue
    for (const c of candidats) {
      if (c.pos < fin) continue; // commence à l'intérieur de l'entrée précédente
      const a = typeAncre(texte, plat, c.pos);
      if (!a && !options.sansAncre) continue;
      if (!c.fixe && (a === 'phrase' || a === 'ligne')) {
        if (RE_MOT_LIAISON.test(c.nom)) continue; // mot de liaison/pronom : de la prose
        if (/[eé]z$/.test(c.nom.split(' ')[0])) continue; // impératif : de la prose
      }
      if (!c.fixe && a === 'phrase') {
        if (RE_APRES_FIXE.test(plat.slice(0, c.pos))) continue; // texte de l'entrée fixe précédente
        if (propres.length && c.pos === fin + 1 && plat[fin] === ' ') continue; // texte de l'entrée précédente
        if (c.nom.split(' ').length < 2 && !noms.has(c.nom) && !options.unMot) continue; // nom d'un mot non confirmé
      }
      if (options.numerique && !c.fixe && !/[+-]\d+/.test(c.nom)) continue; // repli « ±N » seul
      propres.push(c);
      fin = c.pos + c.nom.length + (c.point ? 1 : 0);
    }
    return propres;
  };
  let propres = choisir({});
  if (!propres.some((c) => !c.fixe)) propres = choisir({ unMot: true });
  if (!propres.some((c) => !c.fixe)) propres = choisir({ sansAncre: true, numerique: true });

  const entrees = [];
  const avant = plat.slice(0, propres.length ? propres[0].pos : 0).trim();
  for (let i = 0; i < propres.length; i++) {
    const c = propres[i];
    const fin = i + 1 < propres.length ? propres[i + 1].pos : plat.length;
    const debutTexte = c.pos + c.nom.length + (c.point ? 1 : 0); // le point qui termine le nom
    const brut = plat.slice(debutTexte, fin);
    entrees.push({ nom: c.nom, texte: brut.replace(/^\s+/, '').replace(/\s+$/, '') });
  }
  return { entrees, avant };
}

// ---------------------------------------------------------------------------
// CORRECTIONS : pages à deux colonnes dont l'ordre de lecture déplace des entrées
// ---------------------------------------------------------------------------
// Sur quelques pages, la colonne de droite est lue avant ou après le bloc auquel elle
// appartient : un niveau reste vide (ou reprend le contenu d'un autre niveau) et le contenu
// déplacé se retrouve dans un autre bloc de la même page. La table ci-dessous répare ces
// cas après le parsing, sans jamais réécrire de texte :
//   - type « orphelins » : les lignes perdues après une ligne d'arrêt (titre d'une autre
//     voie) forment un bloc synthétique pour le niveau indiqué (sélection de la plage par
//     « contient » : au moins une ligne de la plage matche la regex) ;
//   - type « deplacer » : on déplace des entrées déjà parsées du niveau « de » vers le
//     niveau « vers » — soit tout le bloc (« tout »), soit à partir de la N-ième entrée
//     nommée « depuis » (inclusive), soit avant la N-ième entrée nommée « avant » (exclusive).
// Chaque correction est documentée par sa page imprimée.

const CORRECTIONS = [
  // p. 94 : le contenu du bloc « Protecteur niv. 10 » est celui du Nécromancien niv. 10.
  { type: 'deplacer', de: { voie: 'Protecteur', n: 10 }, vers: { voie: 'Nécromancien', n: 10 }, tout: true },
  // p. 95 : le contenu du bloc « Sentinelle niv. 7 » est celui du Seigneur de l'orage niv. 7.
  { type: 'deplacer', de: { voie: 'Sentinelle', n: 7 }, vers: { voie: 'Seigneur de l’orage', n: 7 }, tout: true },
  // p. 97 : le contenu du bloc « Tireur d'élite niv. 10 » est celui du Thaumaturge niv. 10.
  { type: 'deplacer', de: { voie: "Tireur d'élite", n: 10 }, vers: { voie: 'Thaumaturge', n: 10 }, tout: true },
  // p. 80 : la colonne de droite (Astromancien niv. 7) est lue à la fin du bloc Apocalypte niv. 10.
  { type: 'deplacer', de: { voie: 'Apocalypte', n: 10 }, vers: { voie: 'Astromancien', n: 7 }, depuis: { nom: 'Attributs', occurrence: 1 } },
  // p. 88 : la colonne de droite (Guérisseur niv. 7) est lue à la fin du bloc Homme des bois niv. 10.
  { type: 'deplacer', de: { voie: 'Homme des bois', n: 10 }, vers: { voie: 'Guérisseur', n: 7 }, depuis: { nom: 'Attributs', occurrence: 1 } },
  // p. 94 : le niveau 10 du Protecteur est lu dans le bloc Protecteur niv. 7 (2e « Caractéristiques »).
  { type: 'deplacer', de: { voie: 'Protecteur', n: 7 }, vers: { voie: 'Protecteur', n: 10 }, depuis: { nom: 'Caractéristiques', occurrence: 2 } },
  // p. 95 : la colonne de droite (Sentinelle niv. 7) est lue à la fin du bloc Semeur de mort niv. 10.
  { type: 'deplacer', de: { voie: 'Semeur de mort', n: 10 }, vers: { voie: 'Sentinelle', n: 7 }, depuis: { nom: 'Attributs', occurrence: 1 } },
  // p. 97 : la colonne de gauche du bloc Tireur d'élite niv. 7 est le Thaumaturge niv. 7 (2e « Attributs »).
  { type: 'deplacer', de: { voie: "Tireur d'élite", n: 7 }, vers: { voie: 'Thaumaturge', n: 7 }, avant: { nom: 'Attributs', occurrence: 2 } },
  // p. 83 : le contenu du niveau 7 du Derviche est lu après le titre de voie « Cuirassé ».
  { type: 'orphelins', page: 83, voie: 'Derviche', n: 7, contient: /^Attributs\./ },
  // p. 89 : le contenu du niveau 7 de l'Illusionniste est lu après le titre de voie « Infiltrateur ».
  { type: 'orphelins', page: 89, voie: 'Illusionniste', n: 7, contient: /^Attributs\./ },
  // p. 97 : le contenu du niveau 10 du Tireur d'élite est lu après son propre titre de voie.
  { type: 'orphelins', page: 97, voie: "Tireur d'élite", n: 10, contient: /^Caractéristiques/ },
];

const avertissements = [];

// ---------------------------------------------------------------------------
// Construction des objets niveaux
// ---------------------------------------------------------------------------

const entreesParNiveau = new Map(); // `${voieCle}/${n}` -> entrées parsées (avant corrections)
const metaNiveau = new Map(); // `${voieCle}/${n}` -> { n, page }
for (const b of blocs) {
  if (!b.voieCle || !voies.has(b.voieCle)) { avertissements.push(`bloc sans voie : p. ${b.page} « ${b.voie} niveau ${b.n} »`); continue; }
  const { entrees, avant } = decouperBloc(b);
  if (avant) avertissements.push(`p. ${b.page} ${b.voie} n${b.n} : texte avant la première entrée ignoré : « ${avant.slice(0, 60)}… »`);
  entreesParNiveau.set(b.voieCle + '/' + b.n, entrees);
  metaNiveau.set(b.voieCle + '/' + b.n, { n: b.n, page: b.page });
}

/** Corrections « deplacer » : déplacer des entrées d'un niveau à un autre. */
function appliquerDeplacements() {
  for (const c of CORRECTIONS.filter((x) => x.type === 'deplacer')) {
    const kd = cle(c.de.voie) + '/' + c.de.n;
    const kv = cle(c.vers.voie) + '/' + c.vers.n;
    const src = entreesParNiveau.get(kd);
    const dst = entreesParNiveau.get(kv);
    const etiquette = `CORRECTION ${c.de.voie} n${c.de.n} -> ${c.vers.voie} n${c.vers.n}`;
    if (!src || !dst) { avertissements.push(`${etiquette} : niveau introuvable`); continue; }
    let i = 0;
    if (c.depuis || c.avant) {
      const crit = c.depuis ?? c.avant;
      let occ = 0;
      i = src.findIndex((e) => e.nom === crit.nom && ++occ === crit.occurrence);
      if (i < 0) { avertissements.push(`${etiquette} : ancre « ${crit.nom} » n°${crit.occurrence} introuvable`); continue; }
    }
    let deplaces;
    if (c.avant) { // entrées situées avant l'ancre
      deplaces = src.splice(0, i);
      entreesParNiveau.set(kv, [...deplaces, ...dst]);
    } else { // tout le bloc, ou à partir de l'ancre
      deplaces = src.splice(i);
      entreesParNiveau.set(kv, [...dst, ...deplaces]);
    }
    avertissements.push(`${etiquette} : ${deplaces.length} entrées déplacées`);
  }
}

/** Corrections « orphelins » : une plage de lignes perdues après une ligne d'arrêt devient le
 * contenu du niveau indiqué (sélection de la plage par « contient » : au moins une ligne
 * de la plage matche la regex). Appliqué après les déplacements, en remplacement. */
function appliquerOrphelins() {
  for (const c of CORRECTIONS.filter((x) => x.type === 'orphelins')) {
    const plages = new Map(); // ligne d'arrêt -> lignes orphelines de cette plage
    for (const o of orphelins) {
      if (o.page !== c.page || !o.arret) continue;
      if (!plages.has(o.arret)) plages.set(o.arret, []);
      plages.get(o.arret).push(o);
    }
    const pris = [];
    for (const lignes of plages.values()) if (lignes.some((x) => c.contient.test(x.l))) pris.push(...lignes);
    const k = cle(c.voie) + '/' + c.n;
    if (!pris.length) { avertissements.push(`CORRECTION p. ${c.page} ${c.voie} n${c.n} : aucune plage orpheline ne contient ${c.contient}`); continue; }
    if (!metaNiveau.has(k)) metaNiveau.set(k, { n: c.n, page: c.page });
    const { entrees } = decouperBloc({ lignes: pris });
    entreesParNiveau.set(k, entrees);
    avertissements.push(`CORRECTION p. ${c.page} : ${pris.length} lignes orphelines réattribuées à ${c.voie} n${c.n} (${entrees.length} entrées)`);
  }
}

appliquerDeplacements();
appliquerOrphelins();

function construireNiveau(n, page, entrees) {
  const car = entrees.find((e) => e.nom === 'Caractéristiques');
  const niveau = {
    niveau: n,
    page,
    caracteristiques: car ? car.texte : null,
    entrees: entrees.filter((e) => ENTREES_FIXES.includes(e.nom) && e.texte !== ''),
    talents: entrees.filter((e) => !ENTREES_FIXES.includes(e.nom)).map((e) => ({ nom: e.nom, texte: e.texte }))
  };
  for (const t of niveau.talents.filter((t) => t.texte === '')) avertissements.push(`p. ${page} niveau ${n} : talent sans texte ignoré « ${t.nom} »`);
  niveau.talents = niveau.talents.filter((t) => t.texte !== '');
  if (!niveau.entrees.length && !niveau.talents.length) avertissements.push(`p. ${page} niveau ${n} : aucune entrée reconnue`);
  return niveau;
}

const niveauxParVoie = new Map(); // voieCle -> Map(niveau -> objet)
for (const [k, meta] of metaNiveau) {
  const [voieCle, n] = k.split('/');
  const niveau = construireNiveau(Number(n), meta.page, entreesParNiveau.get(k) ?? []);
  if (!niveauxParVoie.has(voieCle)) niveauxParVoie.set(voieCle, new Map());
  niveauxParVoie.get(voieCle).set(Number(n), niveau);
}

/**
 * Reprise finale (Claude, 05/12/2026) : le repli « nom contenant +N » de `decouperBloc` lisait parfois la fin de la
 * ligne Caractéristiques comme un nom de talent (« Santé +2 Magie », « Santé +3 Œil du tueur »). On rend le préfixe
 * aux caractéristiques ; ce qui reste est une entrée fixe (Magie) ou le vrai nom du talent. Un niveau peut n'avoir
 * aucun talent : il ne donne alors que des caractéristiques et une entrée Magie (Sorcelieur 3, Savant 10…).
 */
const FIXES = ['Attributs', 'Caractéristiques', 'Langues et professions', 'Magie'];
const PREFIXE_CARAC = /^((?:(?:Santé|Puissance|Défense|Perception|Vitesse|Folie|Corruption|Gabarit|Allonge)\s*[+−-]\s*\d+\s*,?\s*)+)(.+)$/u;
/** Talent dont le point final est collé au texte suivant dans le livre (p. 56, « supérieure.Quand »), relu par Claude. */
const COLLES = Object.freeze([{ voie: 'Magicien', niveau: 8, apres: 'Récupération de sort supérieure.', nom: 'Récupération de sort supérieure' }]);
function reprendreNiveau(voieNom, niv) {
  const talents = [];
  const entrees = [...niv.entrees];
  let caracteristiques = niv.caracteristiques;
  for (const t of niv.talents) {
    const m = PREFIXE_CARAC.exec(t.nom);
    if (!m) { talents.push(t); continue; }
    caracteristiques = [caracteristiques, m[1].trim().replace(/,$/, '')].filter(Boolean).join(', ');
    const nom = m[2].trim();
    if (FIXES.includes(nom)) entrees.push({ nom, texte: t.texte }); else talents.push({ nom, texte: t.texte });
  }
  for (const c of COLLES.filter((x) => x.voie === voieNom && x.niveau === niv.niveau)) {
    for (const e of entrees) {
      const i = e.texte.indexOf(c.apres);
      if (i < 0) continue;
      talents.push({ nom: c.nom, texte: e.texte.slice(i + c.apres.length).trim() });
      e.texte = e.texte.slice(0, i).trim();
    }
  }
  return { ...niv, caracteristiques, entrees, talents };
}

const voiesOut = listeVoies.map((v) => {
  const k = cle(v.nom);
  const niveaux = v.niveaux.map((nv) => niveauxParVoie.get(k)?.get(nv.niveau) ?? construireNiveau(nv.niveau, nv.page, []))
    .map((niv) => reprendreNiveau(v.nom, niv));
  return { id: v.id, nom: v.nom, rang: v.rang, niveaux };
});

// ---------------------------------------------------------------------------
// Autocontrôles : l'extracteur échoue bruyamment si le texte source dérive
// ---------------------------------------------------------------------------

const norm = (s) => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[ \s]+/g, ' ').replace(/[‑–]/g, '-').toLowerCase();
const pagesTxt = {};
for (const p of Object.keys(pagesBrut)) pagesTxt[Number(p) - 2] = norm(pagesBrut[p]);

function controler() {
  const erreurs = [];
  if (voiesOut.length !== 84) erreurs.push(`${voiesOut.length} voies au lieu de 84`);
  const parRang = (r) => voiesOut.filter((v) => v.rang === r);
  const novices = parRang('novice').map((v) => v.nom).sort();
  if (JSON.stringify(novices) !== JSON.stringify(['Guerrier', 'Magicien', 'Prêtre', 'Roublard'])) erreurs.push(`voies de novice : ${novices}`);
  if (parRang('expert').length !== 16) erreurs.push(`${parRang('expert').length} voies d'expert au lieu de 16`);
  if (parRang('maitre').length !== 64) erreurs.push(`${parRang('maitre').length} voies de maître au lieu de 64`);
  const ids = new Set();
  for (const v of voiesOut) {
    if (ids.has(v.id)) erreurs.push(`id doublon : ${v.id}`);
    ids.add(v.id);
    const attendu = v.rang === 'novice' ? [1, 2, 5, 8] : v.rang === 'expert' ? [3, 6, 9] : [7, 10];
    if (JSON.stringify(v.niveaux.map((n) => n.niveau)) !== JSON.stringify(attendu)) erreurs.push(`${v.nom} : niveaux ${v.niveaux.map((n) => n.niveau)} au lieu de ${attendu}`);
    for (const n of v.niveaux) {
      if (n.page < 53 || n.page > 98) erreurs.push(`${v.nom} n${n.niveau} : page ${n.page} hors 53-98`);
      if (!n.entrees.length && !n.talents.length) erreurs.push(`${v.nom} n${n.niveau} p. ${n.page} : aucune entrée`);
      for (const e of n.entrees) if (/Barritaud|@/.test(e.texte)) erreurs.push(`filigrane dans ${v.nom} n${n.niveau} ${e.nom}`);
      for (const t of n.talents) {
        if (ENTREES_FIXES.includes(t.nom)) erreurs.push(`talent nommé comme une entrée fixe : ${v.nom} n${n.niveau} ${t.nom}`);
        if (t.texte.length <= 10) erreurs.push(`talent au texte trop court : ${v.nom} n${n.niveau} « ${t.nom} » (${t.texte.length})`);
        if (/Barritaud|@/.test(t.texte)) erreurs.push(`filigrane recopié : ${v.nom} n${n.niveau} « ${t.nom} »`);
      }
      // fidélité : nom + début du texte présents dans le texte brut (page du niveau ou voisine)
      const fenetre = [n.page - 1, n.page, n.page + 1].map((p) => pagesTxt[p] ?? '').join(' ');
      for (const t of n.talents) {
        const recolle = (x) => x.replace(/\.(?=\S)/g, '. '); // « supérieure.Quand » (p. 56)
        if (!recolle(fenetre).includes(recolle(norm(`${t.nom}. ${t.texte}`.slice(0, 70))))) erreurs.push(`fidélité : ${v.nom} n${n.niveau} p. ${n.page} — ${t.nom}`);
      }
    }
  }
  if (erreurs.length) throw new Error('Extracteur : contrôles en échec\n  - ' + erreurs.join('\n  - '));
}

controler();

// ---------------------------------------------------------------------------
// Génération du fichier de données
// ---------------------------------------------------------------------------

const corps = voiesOut
  .map((v) => JSON.stringify(v, null, 2).split('\n').map((l) => '  ' + l).join('\n'))
  .join(',\n');
const contenu = `// Fichier généré par \`node tools/ombre/extraire-voies.mjs\` — ne pas éditer à la main.
// Voies du livre de base (LDB) de L'Ombre du Seigneur Démon, extraites de ${path.basename(FICHIER)}
// (chapitres 3-5, pages PDF 55-100, page imprimée = page PDF - 2).
export const VOIES_LDB = Object.freeze([
${corps}
]);
`;

mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, contenu, 'utf8');

const nbNiveaux = voiesOut.reduce((a, v) => a + v.niveaux.length, 0);
const nbTalents = voiesOut.reduce((a, v) => a + v.niveaux.reduce((x, n) => x + n.talents.length, 0), 0);
console.log(`${FICHIER}`);
console.log(`${voiesOut.length} voies (${voiesOut.filter((v) => v.rang === 'novice').length} novice, ${voiesOut.filter((v) => v.rang === 'expert').length} expert, ${voiesOut.filter((v) => v.rang === 'maitre').length} maître), ${nbNiveaux} niveaux, ${nbTalents} talents -> ${OUT}`);
for (const a of avertissements) console.log('AVERTISSEMENT ' + a);
