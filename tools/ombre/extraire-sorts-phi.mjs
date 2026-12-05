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
import { COUPURE, marquerCoupures, recollerCoupures, sansAccents, slug, dureeNorm, nomDuSort, calculerAura } from './sorts-communs.mjs';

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

// ---------------------------------------------------------------------------
// Remise en ordre de l'extraction deux colonnes (liste explicite, propre à ce livre)
// ---------------------------------------------------------------------------

// L'extraction du PDF entrelace parfois deux colonnes : des lignes d'un sort se retrouvent
// dans le bloc d'un autre, voire deux colonnes sur la même ligne. Ces opérations remettent
// les lignes du livre dans l'ordre de lecture, sans rien ajouter : « couper » sépare une
// ligne en deux avant le texte donné (ids « n.1 » et « n.2 ») ; « deplacer » place les
// lignes listées (numéros de ligne du fichier texte, 1 = première ligne ; « a-b » = plage ;
// '' = ligne vide) juste après la ligne « apres ». Chaque ligne citée est contrôlée par son
// début (`debuts`) : si le texte du livre change, l'extracteur échoue.
const OPERATIONS_LIGNES = [
  // p. 27 (Céleste) : le faisceau de Lumière concentrée (l. 1515-1517) est sous l'en-tête
  // d'Illumination (l. 1510-1513) ; Illumination garde l. 1519-1521.
  { deplacer: ['', '1515-1517'], apres: '1545',
    debuts: { 1515: 'Un faisceau de lumière', 1517: 'Pendant la durée du sort, chaque fois', 1545: 'CÉLESTE ATTAQUE 2' } },
  // p. 37 (Combat) : les quatre actions spéciales (l. 2337-2340) de Ferveur au combat
  // (« … les actions spéciales suivantes. », l. 2369) sont à la fin de Tourbillon mortel.
  { deplacer: ['', '2337-2340'], apres: '2369',
    debuts: { 2337: 'Avancée éclair.', 2340: 'Attaque éclair.', 2369: 'Vous améliorez vos techniques' } },
  // p. 45 (Démence) : zone, durée et effet de Spores cosmiques (l. 2915, début de 2919,
  // 2921, 2925-2928) sont mêlés à Éveil des anciens ; son effet secondaire (l. 2873, test de
  // Force « ou devenir malade ») est à la fin de Chant des perdus. La l. 2919 porte les deux
  // colonnes : « sol et s’étendant… l’atmosphère » (Spores) | « ecchymose et des horreurs… »
  // (Éveil des anciens).
  { couper: '2919', avant: 'ecchymose et des horreurs', debuts: { 2919: 'sol et s’étendant vers le haut' } },
  { deplacer: ['', '2915', '2919.1', '2921', '', '2925-2928', '', '2873'], apres: '2895',
    debuts: { 2873: 'Effet secondaire. Vous devez réussir un test de Force', 2895: 'Condition. Vous devez avoir au moins 3 Folie et être',
      2915: 'Zone d’effet. Cylindre de 10 m', 2921: 'Durée. 1 min', 2925: 'Une fine poudre blanche', 2928: 'Lorsqu’une créature malade' } },
  // p. 81-83 (Nature) : la fin de Haie de ronces (« … à l’intérieur de », l. 5825) est
  // l. 5795-5796, après Vesses-de-loup tumescentes (la p. 82 n'a pas de texte).
  { deplacer: ['5795-5796'], apres: '5825',
    debuts: { 5795: 'la haie ou 2d6 dégâts', 5796: 'Lorsque le sort prend fin, la haie', 5825: 'Lorsqu’une créature entre dans un cube de haie' } },
  // p. 100 (Runique) : la fin de Rune de force (« … Chaque fois qu’une », l. 7067) est
  // l. 7021, sous la présentation de la tradition.
  { deplacer: ['7021'], apres: '7067',
    debuts: { 7021: 'créature réussit un jet d’attaque avec l’arme', 7067: 'Une rune étincelante apparaît' } },
  // p. 118 (Tempête) : l'effet du Nom de la tempête (l. 8358) est à la fin d'Au cœur de
  // l'hiver ; son en-tête est l. 8377-8380.
  { deplacer: ['', '8358'], apres: '8380',
    debuts: { 8358: 'Vous prononcez le nom secret des tempêtes', 8380: 'TEMPÊTE UTILITAIRE 9' } }
];

function remettreEnOrdre(texte) {
  let lignes = texte.split('\n').map((t, i) => ({ id: String(i + 1), t }));
  const trouve = (id) => {
    const i = lignes.findIndex((x) => x.id === id);
    if (i < 0) throw new Error(`Remise en ordre : ligne ${id} introuvable`);
    return i;
  };
  for (const op of OPERATIONS_LIGNES) {
    for (const [n, debut] of Object.entries(op.debuts)) {
      const x = lignes.find((y) => y.id === n || y.id === `${n}.1`);
      // comparaison aux espaces insécables et traits d'union insécables près
      const sansInsec = (s) => s.replace(/[    ]/g, ' ').replace(/‑/g, '-');
      if (!x || !sansInsec(x.t).startsWith(sansInsec(debut))) throw new Error(`Remise en ordre : la ligne ${n} ne commence plus par « ${debut} »`);
    }
    if (op.couper) {
      const i = trouve(op.couper);
      const p = lignes[i].t.indexOf(op.avant);
      if (p <= 0) throw new Error(`Remise en ordre : « ${op.avant} » absent de la ligne ${op.couper}`);
      lignes.splice(i, 1, { id: `${op.couper}.1`, t: lignes[i].t.slice(0, p).trimEnd() }, { id: `${op.couper}.2`, t: lignes[i].t.slice(p) });
      continue;
    }
    const ids = op.deplacer.flatMap((d) => {
      if (d === '') return [''];
      const m = d.match(/^(\d+)-(\d+)$/);
      if (!m) return [d];
      return Array.from({ length: Number(m[2]) - Number(m[1]) + 1 }, (_, j) => String(Number(m[1]) + j));
    });
    const deplacees = ids.map((id) => (id === '' ? { id: '', t: '' } : lignes[trouve(id)]));
    const aRetirer = new Set(deplacees.filter((x) => x.id !== ''));
    lignes = lignes.filter((x) => !aRetirer.has(x));
    lignes.splice(trouve(op.apres) + 1, 0, ...deplacees);
  }
  return lignes.map((x) => x.t).join('\n');
}

const raw = remettreEnOrdre(readFileSync(FICHIER, 'utf8'));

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
// Un « ‑ » en toute fin de ligne est une coupure dont la suite est sur une autre ligne
// (marquerCoupures, sorts-communs.mjs) : recollée à l’assemblage des champs (uneLigne).
function nettoyerPage(t) {
  return marquerCoupures(t.replace(/\u0008/g, '\n')) // coupure en fin de ligne : marquée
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

// « Condition » sans point en début de ligne, suivie d'une phrase (« Condition Vous devez
// avoir au moins 3 Corruption », Prométhéen p. 18) : même étiquette.
const RE_ETIQUETTE = /(Conditions?|Cible|Zone d’effet|Durée|Déclenché|Sacrifice|Permanence|Jet d’attaque 20\+)\.|^(Conditions?) (?=[A-ZÀ-Þ])/g;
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
// Mot-outil en fin de valeur : la phrase continue sur la ligne suivante.
const MOT_OUTIL_FINAL = /(?:^|\s)(?:le|la|les|l’|un|une|des|du|de|d’|à|au|aux|sa|son|ses|leur|leurs|votre|vos|notre|nos|et|ou|en|par|pour|sur|sous|dans|avec|sans|entre|vers|qui|que|dont)$/i;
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
    if (estCaps(s.l)) {
      // Nom sur deux lignes (« LA VENGEANCE DES MINUSCULES » / « HOMMES LIBRES », p. 59) :
      // une autre ligne en capitales juste au-dessus, sur la même page, qui n'est pas un
      // en-tête, est le début du nom.
      let j = k - 1;
      while (j >= 0 && (stream[j].l === '' || stream[j].furniture)) j--;
      if (j >= 0 && stream[j].pdf === s.pdf && estCaps(stream[j].l) && !RE_ENTETE.test(stream[j].l)) {
        return { ...stream[j], l: `${stream[j].l} ${s.l}`, kFin: s.k };
      }
      return s;
    }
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
  // La valeur d'étiquette en cours continue : la ligne commence par une minuscule, ou la
  // valeur s'arrête sur un mot-outil (article, préposition, possessif…) qui ne peut finir
  // une phrase.
  const suiteEtiquette = (texte) => {
    const t = texte.trim();
    if (!t) return false;
    if (/^\p{Ll}/u.test(t)) return true;
    const dernier = (buf.length ? buf[buf.length - 1] : (paras[champ] || []).at(-1)) || '';
    return MOT_OUTIL_FINAL.test(dernier.replace(new RegExp(`${COUPURE}$`), ''));
  };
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
      } else if (champ !== 'effet' && suiteEtiquette(seg.texte)) {
        // Valeur d'étiquette coupée par un changement de colonne ou de page (ligne vide
        // entre les deux) : « Sacrifice. Vous pouvez utiliser une » / « action et dépenser… »
        // (Éclipse p. 90), « Il subit des dégâts égaux à sa » / « Santé, ce qui… »
        // (Mannequins p. 17). La suite rejoint le dernier paragraphe de l'étiquette.
        if (!buf.length && paras[champ] && paras[champ].length) buf.push(paras[champ].pop());
        ajoute(seg.texte);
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
    if (k === nom.k || k === nom.kFin) continue; // ligne(s) du nom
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

// Noms propres absents du texte des sorts qui les portent (voir nomDuSort, sorts-communs.mjs).
const NOMS_PROPRES = [
  'Thanatos', // l. 9847 « … Autrefois, Thanatos s’aventurait dans le royaume… »
  'Royaume des morts' // l. 1294 « … votre esprit qui plonge au Royaume des morts ou en Enfer. »
];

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
// ; une coupure de fin de ligne (COUPURE) suivie d'une minuscule est recollée (« sup‑ » /
// « plémentaires » -> « supplémentaires »), sinon elle redevient « - ».
const uneLigne = (v) => (typeof v === 'string'
  ? recollerCoupures(v.replace(/\s*\n\s*/g, ' '))
  : v);

const CHAMPS_TEXTE = ['conditions', 'cible', 'zone', 'duree', 'effet', 'declenche', 'sacrifice', 'permanence', 'jet20'];
const sorts = blocs.map((b) => {
  const s = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, uneLigne(v)]));
  const nom = nomDuSort(s.nomCaps, CHAMPS_TEXTE.map((c) => s[c]).filter(Boolean), NOMS_PROPRES);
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
    // Un champ peut traverser un changement de page (pied et tête de page entre ses deux
    // morceaux) : on contrôle son début et sa fin.
    const bouts = (v) => (v ? [v.slice(0, 40), v.slice(-40)] : []);
    for (const a of [...bouts(s.nom), ...bouts(s.cible), ...bouts(s.zone), ...bouts(s.duree), s.effet ? s.effet.slice(0, 60) : null, s.jet20 ? s.jet20.slice(0, 60) : null].filter(Boolean)) {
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
