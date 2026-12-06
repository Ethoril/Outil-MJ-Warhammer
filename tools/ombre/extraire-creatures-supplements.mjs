#!/usr/bin/env node
/**
 * Extracteur déterministe des fiches de créatures et PNJ des suppléments de
 * « L'Ombre du Seigneur Démon » (lot O5e).
 *
 *   node tools/ombre/extraire-creatures-supplements.mjs <CODE>
 *   node tools/ombre/extraire-creatures-supplements.mjs ALL     # les neuf livres
 *   OMBRE_LIVRES=/chemin/vers/livres-brut node tools/ombre/extraire-creatures-supplements.mjs SEC
 *
 * Codes : VIC, SEC, ATL, CMP, AT2, ARC, EPR, TEM, NEC. Produit `ombre/donnees/bestiaire-<code>.js`
 * (export `BESTIAIRE_<CODE>`), au même format que le livre de base (`bestiaire-ldb.js`, produit par
 * `tools/ombre/extraire-creatures.mjs` dont ce script réutilise les fonctions de parsing).
 *
 * Le texte extrait du PDF du livre est lu dans le dossier pointé par OMBRE_LIVRES, sinon
 * `tmp/ombre/livres-brut` du dépôt. Page imprimée = page PDF − décalage du livre (2 pour les livres
 * reliés, 0 pour les trois aventures courtes EPR, TEM, NEC dont le pied de page imprime la page PDF).
 *
 * Un bloc de statistiques est repéré comme dans l'inventaire
 * (`tools/ombre/inventaire-creatures-supplements.mjs`, qui produit la fixture de référence
 * `tests/unit/ombre/fixtures/creatures-supplements.json`) : ligne de descripteur « … de Gabarit n »
 * suivie d'une Défense et d'une Santé, nom en capitales au-dessus. Les véhicules (« (véhicule) »),
 * la forme d'objet d'automate (VIC p. 22) et la Brume mémorielle (AT2 p. 145) n'ont pas de bloc de
 * statistiques et ne figurent pas dans l'inventaire : ils ne sont pas extraits. VIC et EPR n'ont
 * aucun bloc : leur fichier existe, la liste est vide.
 *
 * Variantes d'impression des suppléments, normalisées sur les lignes avant le parsing (chaque règle
 * cite le livre et la page où elle a été constatée) :
 *  - « Defense » sans accent (ATL p. 60) → « Défense » ; « Intelligence » pour Intellect (NEC p. 8)
 *    → « Intellect » ; « Force10 » collé (SEC p. 95) → « Force 10 » ;
 *  - césure de fin de ligne recollée (« poi- son » → « poison ») ;
 *  - allonge « (mêlée + 1) » (NEC p. 8) → « (mêlée ; allonge +1) » ; « allonge + 2 » (SEC p. 126) → « allonge +2 » ;
 *  - armures imprimées sous un autre nom (« écaille de bronze », NEC p. 11) : id de la table, texte en note
 *    (table ARMURES_VARIANTES) ;
 *  - « Vitesse 10 Brisé. … » : trait collé après la Vitesse sans « ; » (ATL p. 60) → ligne à part ;
 *  - en-têtes courants (titre du livre en tête de chaque page, ex. « Avis de tempête », ou titre de chapitre en
 *    tête d'au moins deux pages, ex. « Esprits et monstres ») ignorés : un bloc continue par-dessus le saut de page ;
 *  - lignes recollées avant le découpage : « DIFFICULTÉ » / « 100 » (ARC p. 143), « Folie 1d3 – » / « 1 ; … » (ATL p. 61) ;
 *  - attribut « Force – » (tiret demi-cadratin, SEC p. 91) → « Force — » ; « ACTION SPÉCIALE » au singulier (ARC p. 73) ;
 *    « Perception — » (ATL p. 58) et « Vitesse se déplace avec le kraken » (ARC p. 35) : valeur vide, phrase en note ;
 *    « Perception — » seule sur sa ligne après une ligne de statistiques (AT2 p. 45, OSD_07…txt l. 1906) :
 *    supprimée, la fiche continue (valeur vide) ;
 *  - table imprimée au milieu d'une fiche en deux colonnes (« d6 Forme », Glacé, ARC p. 33, OSD_08…txt
 *    l. 1399-1423) : gardée en une note, les lignes de la fiche rendues adjacentes (talent « Geler » lu entier) ;
 *  - point collé entre un nom d'entrée et son texte (« Transformation supérieure.Quand… », AT2 p. 100) ;
 *  - le caractère \b des lignes de nom est retiré (les marqueurs viennent de l'inventaire, pas du \b).
 *
 * Ce que le livre imprime sans valeur exploitable reste en note de la fiche, jamais inventé : Folie ou Corruption en dés
 * (« Folie : 1d6 + 1 »), armure hors table (« Défense : plate »), renvois de bas de page des sorts (« Renvoi : *… »),
 * sort sans nombre d'utilisations, suite d'une entrée imprimée hors de l'ordre du livre (« <entrée> (suite) : … »).
 * Le test `tests/unit/ombre/bestiaire-supplements-couverture.test.js` vérifie que chaque ligne de chaque bloc de
 * statistiques du livre se retrouve dans un champ de sa fiche.
 *
 * Rien n'est inventé : ce que la fiche ne dit pas (ou ne chiffre pas, ex. Folie « 1d6 ») reste null
 * ou vide. Autocontrôle : l'extracteur échoue bruyamment si les fiches produites ne correspondent
 * pas exactement (nom, page) à la fixture de l'inventaire, ou si un sort de créature est inconnu du
 * catalogue des sorts. Une table CORRECTIONS par livre (ci-dessous) documente les déplacements
 * d'entrées entre fiches (pages à deux colonnes) ; chaque entrée cite la page imprimée et la raison.
 * Une table AJUSTEMENTS par livre documente les ajustements fins post-parsing (talents fantômes d'une
 * table imprimée au milieu d'une fiche, extra20 rattaché à la mauvaise attaque) ; idem, ligne citée.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import {
  extraireFiches, serialiserBestiaire, construireLignes, decouperPages, classer, normaliserLigne, RE_SECTION, RE_ATTAQUE, RE_TRAIT
} from './extraire-creatures.mjs';
import { inventorier, LIVRES } from './inventaire-creatures-supplements.mjs';

const REPO = fileURLToPath(new URL('../../', import.meta.url));

// ---------------------------------------------------------------------------
// Corrections par livre — pages à deux colonnes, lignes extraites hors ordre.
// Chaque entrée cite la page imprimée et la raison (vérifiée sur le texte extrait).
// ---------------------------------------------------------------------------

const CORRECTIONS = {
  VIC: [], SEC: [], ATL: [], CMP: [], AT2: [], EPR: [], TEM: [], NEC: [],
  ARC: [
    {
      type: 'ecarter', page: 145, creature: 'Revenant', liste: 'actionsSpeciales', nom: 'Représailles brûlantes',
      raison: 'p. 145-146 (OSD_08…txt l. 7915, PDF 148) : « Représailles brûlantes. Quand la salamandre est blessée… » est imprimée dans la colonne du Revenant (p. 145) mais décrit la salamandre (fiche p. 146, même page PDF 148) ; la réattribution par sujet la déplacerait chez la Salamandre, où le test d’acceptation ne la veut pas — l’entrée n’est pas retenue.'
    },
    {
      type: 'deplacer', page: 88, de: 'Troupe de Fomores', vers: 'Guerrier Fomore', liste: 'attaques', listeVers: 'attaques', nom: 'Lance', bonus: 3,
      raison: 'p. 88 (OSD_08…txt l. 3908-3910, PDF 90) : « Lance (mêlée) +3 avec 2 avantages (1d6+2) Combat en meute. Quand un fomore attaque… » est imprimée sous les stats de la Troupe, mais les options de la Troupe (« Lance (mêlée) +2 avec 3 avantages (3d6 ou 1d6 si le fomore est blessé) », l. 3870) sont en haut de la page ; le Guerrier fomore (l. 3874-3888) n’a pas d’autres options d’attaque.'
    },
    {
      type: 'deplacer', page: 36, pageVers: 35, de: 'Ver Blanc', vers: 'Lindorm', liste: 'actionsSpeciales', listeVers: 'actionsSpeciales', nom: 'Évasion sinueuse',
      raison: 'p. 36 (OSD_08…txt l. 1671, PDF 38) : « Évasion sinueuse. Lorsqu’une créature obtient un échec au cours d’un jet d’attaque contre le lindorm… » imprimée sous le Ver blanc, décrit le lindorm (fiche p. 35).'
    },
    {
      type: 'deplacer', page: 36, pageVers: 35, de: 'Ver Blanc', vers: 'Lindorm', liste: 'actionsSpeciales', listeVers: 'actionsSpeciales', nom: 'Crochets foudroyants',
      raison: 'p. 36 (OSD_08…txt l. 1672, PDF 38) : « Crochets foudroyants. Lorsqu’une créature se déplace à portée du lindorm… l’attaquer avec ses crochets » ; le ver blanc n’a pas de crochets (Morsure, l. 1667), le lindorm si (l. 1632).'
    }
  ]
};

// Ajustements fins appliqués après le parsing (chaque entrée cite la ligne du texte extrait) :
//  - « ecarterTalents » retire d'une attaque les talents fantômes venus d'une table imprimée au
//    milieu de la fiche (mise en page à deux colonnes) ;
//  - « deplacerExtra20 » déplace le « sur un jet d'attaque 20+ » d'une attaque à une autre.
const AJUSTEMENTS = {
  VIC: [], SEC: [
    {
      page: 97, creature: 'Mâle Merrow', deplacerExtra20: { de: 'Harpon en os', vers: 'Griffes' },
      raison: 'p. 97 (OSD_03…txt l. 4318-4319, PDF 100) : « OPTIONS D’ATTAQUE Harpon en os (mêlée ou distance) +3 avec 1 avantage (1d6 / plus Moulinet sur un jet d’attaque 20+) Griffes (mêlée) +3 avec 1 avantage (2d3) » — en deux colonnes, la ligne « plus Moulinet sur un jet d’attaque 20+) » est au niveau de la ligne Griffes : le Moulinet sur 20+ s’applique aux Griffes (2d3), pas au Harpon (1d6).'
    }
  ], ATL: [], CMP: [], AT2: [], EPR: [], TEM: [], NEC: [],
  ARC: []
};

// Sorts cités par les fiches de créatures des suppléments mais absents des catalogues de sorts
// extraits (chaque entrée cite la ligne du texte du livre) : acceptés tels quels.
const SORTS_HORS_CATALOGUE = {
  SEC: [
    'feerie|leurrer' // OSD_03…txt l. 4057, 4292, 4373 : « Féérie leurrer (4), disparition (2), … »
  ],
  NEC: [
    // OSD_11…txt l. 155 : « Invocation invocation d’un monstre très petit* (5), … » ; le catalogue PHI
    // l'imprime « Invocationd’un monstre très petit » (espace perdue), la clé ne correspond pas
    'invocation|invocation d’un monstre très petit'
  ]
};

// Sorts imprimés avec une coquille (nom gardé tel quel dans la fiche), rapprochés du catalogue
// pour l'autocontrôle seulement ; chaque entrée cite la ligne du texte du livre.
const VARIANTES_SORTS = {
  ARC: {
    // OSD_08…txt l. 5644 : « Démonologie† ombre hurlantes (2), … » (fiche du Prince Démon, p. 109) ;
    // le catalogue ARC imprime le sort « Ombres hurlantes » sous la tradition Ombre (l. 3680)
    'demonologie|ombre hurlantes': 'ombre|ombres hurlantes'
  },
  AT2: {
    'telepathie|coquille vie': 'telepathie|coquille vide', // OSD_07…txt l. 2618 : « Télépathie coquille vieC (1), … »
    // OSD_07…txt l. 2996 : « propos convaincantsP (5) » ; le catalogue PHI imprime « Propos convainquants »
    'enchantement|propos convaincants': 'enchantement|propos convainquants'
  }
};

// Entrées imprimées sans point final : la prose en minuscule restée avant la fiche (récit de la
// page) n'est pas leur suite. « Nom de la fiche|Nom de l'entrée », ligne du texte du livre citée.
const ENTREES_SANS_POINT = {
  AT2: [
    'Anri, le Prince des Fléaux|Porteur de peste' // OSD_07…txt l. 5210 : « …elle devient un zombi 1d3 rounds plus tard » (fin de bloc)
  ]
};

/**
 * Armures imprimées sous un autre nom que celui de la table (p. 37) : id de la table, texte imprimé gardé
 * en note (« Défense : écaille de bronze »). Ligne du livre citée.
 */
const ARMURES_VARIANTES = {
  'écaille de bronze': 'ecailles', // NEC p. 11, OSD_11…txt l. 519 et 560 « Défense 18 (écaille de bronze, grand bouclier) »
  'armure d’écailles décorée': 'ecailles' // AT2 p. 5, OSD_07…txt l. 134 « Défense 16 (armure d’écailles décorée) »
};

/** Noms d'entrées imprimés sans le point qui les sépare de leur texte (ligne du livre citée). */
const NOMS_SANS_POINT = {
  AT2: [
    'Présence imposante', // OSD_07…txt l. 4838 : « Présence imposante Hazidel accorde 1 avantage aux jets d’attaque… »
    'Double Attaque', // OSD_07…txt l. 3309 : « Double Attaque La Matrone effectue une attaque de fil et aiguille… »
    'Brûlée par le soleil' // OSD_07…txt l. 5317 : « Brûlée par le soleil Rose Noire subit 2d6 dégâts… »
  ]
};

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

/** Union des catalogues de sorts disponibles (livres de base et suppléments), pour l'autocontrôle. */
async function catalogueSorts() {
  const dir = fileURLToPath(new URL('../../ombre/donnees/', import.meta.url));
  const out = [];
  for (const f of readdirSync(dir).filter((n) => /^sorts-.*\.js$/.test(n)).sort()) {
    const mod = await import(pathToFileURL(path.join(dir, f)).href);
    for (const v of Object.values(mod)) if (Array.isArray(v) && v.length && v[0] && 'tradition' in v[0] && 'nom' in v[0]) out.push(...v);
  }
  return out;
}

// ---------------------------------------------------------------------------
// En-têtes courants (titre du livre en tête de chaque page) : premières lignes non vides
// répétées sur au moins 5 pages, jamais recopiées.
// ---------------------------------------------------------------------------

const RE_LIGNE_STAT = /^(?:DIFFICULTÉ|Perception|D[ée]fense|Santé|Folie|Corruption|Force|Agilité|Intellect|Intelligence|Volonté|Vitesse|Speed|Immunit|Puissance|Gabarit)\b/;

/**
 * En-têtes courants : chaînes ignorées partout (`ligne`) et, clé « page|ligne », première ligne d'une
 * page en forme de titre (courte, capitale initiale, minuscules, sans ponctuation finale) et en tête d'au
 * moins deux pages, ignorée là seulement : « Esprits et monstres » n'est en tête que de deux pages (ATL PDF 23) et coupait
 * la Vieille de la forêt au saut de page ; « III les Tombeaux de la désolation » (ARC PDF 148), « Les
 * Contrées du nord » (ATL PDF 83, Titia la Sanguinaire), « La Cité des Voleurs » (AT2 PDF 103, Dame Chat).
 */
export function enTetesCourants(pages) {
  const compte = new Map();
  const premieres = new Map(); // première ligne de page seule : en-tête d'un chapitre court
  const tetes = [];
  for (const [p, texte] of Object.entries(pages)) {
    const nonVides = texte.split('\n').map(normaliserLigne).filter(l => l && !l.includes('@') && !/^\d+$/.test(l));
    for (const l of nonVides.slice(0, 2)) compte.set(l, (compte.get(l) || 0) + 1);
    if (nonVides[0]) premieres.set(nonVides[0], (premieres.get(nonVides[0]) || 0) + 1);
    const t = nonVides[0];
    if (t && t.length <= 50 && /^[A-ZÀ-Þ]/.test(t) && /[a-zà-ÿ]/.test(t) && !/[.!?…:;,)]$/.test(t) && !t.includes('\x08')
      && !RE_SECTION.test(t) && !RE_LIGNE_STAT.test(t) && !RE_ATTAQUE.test(t)) tetes.push([p, t]);
  }
  // en tête d'au moins deux pages : un titre d'encadré en haut d'une seule page (« Ombre du Seigneur Démon », ATL PDF 55,
  // OSD_04…txt l. 1557, suivi de sa prose) n'est pas un titre courant
  const parPage = tetes.filter(([, t]) => premieres.get(t) >= 2).map(([p, t]) => `${p}|${t}`);
  // « Commencer » en tête de 4 pages seulement (CMP p. 167-175) coupait la fiche du Vol de goélands souillés
  return new Set([...[...compte.entries()].filter(([, n]) => n >= 5).map(([l]) => l),
    ...[...premieres.entries()].filter(([l, n]) => n >= 3 && !RE_SECTION.test(l)).map(([l]) => l), ...parPage]);
}

/**
 * Texte brut d'une page recollé avant le découpage en lignes (sinon la ligne est perdue : un nombre seul
 * est lu comme un numéro de page, une ligne « 1 ; … » comme un en-tête) :
 *  - « DIFFICULTÉ » / « 100 » (ARC p. 143, OSD_08…txt l. 7644-7646) → « DIFFICULTÉ 100 » ;
 *  - « … Folie 1d3 – » / « 1 ; Corruption 1 Force 13… » (ATL p. 61, OSD_04…txt l. 1905-1906) → une ligne.
 */
export function recollerPage(texte) {
  return texte
    .replace(/^(DIFFICULTÉ)[ \t]*\n(?:[ \t]*\n)*(\d[\d   ]*)[ \t]*$/gm, '$1 $2')
    .replace(/([–-])[ \t]*\n(?:[ \t]*\n)*(\d+[   ];)/g, '$1 $2'); // « 1 ; » : espace fine insécable
}

// ---------------------------------------------------------------------------
// Adaptation des lignes des suppléments (variantes d'impression, voir l'en-tête du fichier)
// ---------------------------------------------------------------------------

const STATS_CLASSES = new Set(['diff', 'descripteur', 'perception', 'defense', 'attributs', 'vitesse', 'immunites']);
// « Vulnérabilité au fer Un hobgobelin est… » : trait sans point (NEC p. 8), reconnu quand la ligne
// suit une ligne de statistiques et précède une section ou un nouveau nom de fiche.
const RE_TRAIT_SANS_POINT = /^([A-ZÀ-Þ«“][^.;]{1,59}?) ((?:Un|Une|Il|Elle|On|Cela|Quand|Si|Lorsqu|Le|La|Les|De|Des|Du|Son|Sa|Ses|L’|L')\s+\S.*)$/;

/** Début d'une ligne d'attaque (« Nom (mêlée…) +n », éventuellement après « OPTIONS D’ATTAQUE »). */
const RE_ATTAQUE_DEBUT = /^(?:OPTIONS D[’']ATTAQUE )?[A-ZÀ-Þ][^()]{1,40} \((?:mêlée|courte|moyenne|longue|extrême|portée)[^)]*\) [+\-–]?\d/;

// ---------------------------------------------------------------------------
// Table imprimée au milieu d'une fiche (mise en page à deux colonnes) : compactée en une note.
// ---------------------------------------------------------------------------

// « d6 Forme » : seule occurrence dans les livres des suppléments. La table est imprimée en deux
// colonnes au milieu de la fiche du Glacé (ARC p. 33, OSD_08…txt l. 1399-1423, PDF 35) : ses entrées
// (colonne de droite) sont intercalées entre les lignes de la fiche (colonne de gauche). Le livre la
// présente comme une table : elle est gardée en une note (marqueur \u0003 en tête de ligne) et les lignes
// de la fiche redeviennent adjacentes — le talent « Geler. … test de Force ou » (l. 1409) est recollé
// à sa suite « être ralentie pendant 1 round… » (l. 1415) et lu entier.
const RE_SUITE_VERBE = /^(?:être|avoir|subir|effectuer|pouvoir|devoir|aller|venir|faire) /i;
const RE_CONJONCTION_FIN = /\s(?:ou|et|si|que)$/i;
const estFini = t => /[.!?…]$/.test(t.trim())
  || (/\)$/.test(t.trim()) && (t.match(/\(/g) ?? []).length <= (t.match(/\)/g) ?? []).length);

/** Remplace la fenêtre de la table « d6 Forme » par la note suivie des seules lignes de la fiche. */
function compacterTableMilieuDeFiche(lignes) {
  const i0 = lignes.findIndex(x => x.l.trim() === 'd6 Forme');
  if (i0 < 0) return lignes;
  // délimite la fenêtre : jusqu'à la prose de la page (ligne en capitales, longue ou terminée), au
  // marqueur suivant, à une ligne de statistiques, ou 30 lignes au plus (« Dragons », l. 1421, est un
  // titre intercalé ; « Le plus grand exploit… », l. 1425, termine la fenêtre)
  let j = i0 + 1;
  const fenetre = [];
  while (j < lignes.length && fenetre.length < 30) {
    const l = lignes[j].l;
    if (l.includes('\x08') || RE_LIGNE_STAT.test(l)) break;
    // une ligne d'attaque est classée « prose » hors section (classer sans section) : ne pas confondre
    // avec la prose de la page (« Griffe (mêlée) +3 … », l. 1405, est dans la fenêtre)
    if (classer(l, null) === 'prose' && !RE_ATTAQUE_DEBUT.test(l) && /^[A-ZÀ-Þ]/.test(l) && (l.length > 20 || /[.!?…]$/.test(l))) break;
    fenetre.push({ p: lignes[j].p, l });
    j++;
  }
  if (!fenetre.length) return lignes;
  // un trait cité par une attaque de la fenêtre appartient à la fiche (« Geler » cité par
  // « Griffe (mêlée) … (2d6 plus Geler) », l. 1405 → l. 1409) ; les autres entrées sont la table
  const attaques = fenetre.filter(w => RE_ATTAQUE_DEBUT.test(w.l)).map(w => w.l).join(' ');
  const fiche = [], note = [];
  let entreeTable = null;   // entrée de la table en cours de lecture
  let ficheOuverte = null;  // dernière ligne de la fiche non terminée
  for (const w of fenetre) {
    const c = classer(w.l, null);
    if (RE_SECTION.test(w.l) || RE_ATTAQUE_DEBUT.test(w.l)) { fiche.push(w); ficheOuverte = null; continue; }
    if (c === 'trait') {
      if (attaques.includes(w.l.match(RE_TRAIT)[1].trim())) {
        fiche.push(w);
        ficheOuverte = estFini(w.l) ? null : w;
      } else {
        entreeTable = w.l;
        if (estFini(w.l)) { note.push(entreeTable); entreeTable = null; }
      }
      continue;
    }
    if (/^[a-zà-ÿœæ(«“]/.test(w.l)) { // suite en minuscule
      // suite d'une ligne de la fiche ouverte se terminant par une conjonction, commençant par un verbe :
      // « Geler. … test de Force ou » / « être ralentie pendant 1 round… » (l. 1409 → 1415) — et pas
      // « Hybride. … comme un » / « hibou et un ours. » (l. 1411 → 1412, « hibou » n'est pas un verbe)
      if (ficheOuverte && RE_CONJONCTION_FIN.test(ficheOuverte.l.trim()) && RE_SUITE_VERBE.test(w.l)) {
        fiche.push(w);
        ficheOuverte = estFini(w.l) ? null : w;
        continue;
      }
      entreeTable = entreeTable ? `${entreeTable} ${w.l}` : w.l;
      if (estFini(w.l)) { note.push(entreeTable); entreeTable = null; }
      continue;
    }
    // titre intercalé entre les lignes de la table (ex. « Dragons », l. 1421) : ignoré
  }
  if (entreeTable) note.push(entreeTable);
  // « d6 Forme » est l'en-tête imprimé de la table, pas un libellé de note : séparé par un tiret, pas par « : »
  const noteLigne = { p: lignes[i0].p, l: `\u0003d6 Forme — ${note.join(' ')}` };
  return [...lignes.slice(0, i0), noteLigne, ...fiche, ...lignes.slice(j)];
}

export function adapterLignes(lignesBrutes0) {
  const lignesBrutes = compacterTableMilieuDeFiche(lignesBrutes0); // table au milieu d'une fiche → note (ARC p. 33)
  // suites collées au \b des lignes de nom (ex. « NOM\bDIFFICULTÉ 100 », ATL p. 73), avant retrait du \b
  const suites = new Map();
  lignesBrutes.forEach(({ l }, i) => {
    if (!l.includes('\x08')) return;
    const sansLettine = l.replace(/^([A-ZÀ-Þ])\x08\s*(?=[A-ZÀ-Þ])/, '$1'); // lettrine « G\bRAND » / « G\b RAND » (ARC p. 143)
    const bs = sansLettine.indexOf('\x08');
    if (bs >= 0) suites.set(i, sansLettine.slice(bs + 1).trim());
  });
  const out = [];
  let prevCls = null;
  for (let i = 0; i < lignesBrutes.length; i++) {
    const { p, l } = lignesBrutes[i];
    let x = l.replace(/^([A-ZÀ-Þ])\x08\s*(?=[A-ZÀ-Þ])/, '$1').replace(/\x08/g, ''); // le \b n'est plus un marqueur : les marqueurs viennent de l'inventaire ; lettrine recollée (ARC p. 143)
    if (/^DIFFICULTÉ$/.test(x.trim())) continue; // « DIFFICULTÉ » sans chiffre, valeur seule sur la ligne suivante (ARC p. 143, OSD_08…txt l. 7644-7646 « DIFFICULTÉ / 100 ») : la ligne est un en-tête sans valeur
    // « Perception — » seule sur sa ligne après une ligne de statistiques (AT2 p. 45, OSD_07…txt l. 1906,
    // après le descripteur l. 1904) : valeur vide (perception reste null) ; la ligne ne doit pas couper
    // la fiche (la règle « Perception — » en début de ligne suivie de la Défense, ATL p. 58, existe déjà)
    if (prevCls && STATS_CLASSES.has(prevCls) && /^Perception —$/.test(x.trim())) continue;
    x = x
      .replace(/(\d) (?=\d)/g, '$1') // espace entre chiffres imprimée (ARC p. 30, 34, 35, 109 : « DIFFICULTÉ 1 000 », « Santé 1 000 ») → 1000
      .replace(/Defense (?=\d)/g, 'Défense ') // ATL p. 60
      .replace(/Intelligence (?=\d|—)/g, 'Intellect ') // NEC p. 8
      .replace(/(Force|Agilité|Intellect|Volonté)(?=\d)/g, '$1 ') // SEC p. 95 « Force10 »
      // attribut non chiffré imprimé avec un tiret demi-cadratin, ramené à « - » par la normalisation
      // (SEC p. 91, OSD_03…txt l. 3960 « Santé 80 Force –, Agilité 17 ») → « — » comme ailleurs
      .replace(/\b(Force|Agilité|Intellect|Intelligence|Volonté) -(?=,|\s|$)/g, '$1 —')
      // section au singulier (ARC p. 73, OSD_08…txt l. 3146 « ACTION SPÉCIALE » / « Conviction haineuse. … »)
      .replace(/^ACTION SPÉCIALE\b/, 'ACTIONS SPÉCIALES').replace(/^ATTAQUE SPÉCIALE\b/, 'ATTAQUES SPÉCIALES')
      // Perception non chiffrée (ATL p. 58, OSD_04…txt l. 1682 « Perception — Défense 10 ; Santé — … ») : la
      // valeur reste vide, la suite de la ligne est lue
      .replace(/^Perception —\s+(?=D[ée]fense)/, '')
      // Vitesse non chiffrée suivie d'une phrase (ARC p. 35, OSD_08…txt l. 1598 « Volonté — Vitesse se déplace avec
      // le kraken Immunité… ») → « Vitesse — (se déplace avec le kraken) », la phrase en note
      .replace(/(Volonté (?:\d+(?: \([^)]*\))?|—)) Vitesse ([a-zà-ÿ][^;()]*?) (?=Immunit)/, '$1 Vitesse — ($2) ')
      .replace(/([a-zà-ÿœæ])- ([a-zà-ÿœæ])/gi, '$1$2') // césure de fin de ligne
      .replace(/([A-ZÀ-Þ][^\s(;.,)\u2020]*)\u2020+/g, '$1') // renvoi « traité dans le Compagnon » collé au nom de tradition (ARC p. 69 « Démonologie† soutien démoniaque (3) »)
      .replace(/\((mêlée|distance)\s*\+\s*(\d+)\)/g, '($1 ; allonge +$2)') // NEC p. 8 « mêlée + 1 »
      .replace(/allonge \+ (\d)/g, 'allonge +$1') // SEC p. 126, OSD_03…txt l. 5815 « (mêlée ; allonge + 2) »
      // repères P / C / S collés aux sorts (AT2 p. 59 « anticipation des attaquesP (2) », p. 128
      // « conflagration arcanique (2)P, coup de main (9) P, ») : pas partie du nom
      .replace(/([a-zà-ÿœ’])[PCS](?= \(\d+\))/g, '$1')
      .replace(/(\(\d+\))\s?[PCS](?![\wÀ-ÿ])/g, '$1')
      .replace(/, (?=(?:DIFFICULTÉ \d|Perception \d|D[ée]fense \d|Force \d|(?:Vitesse|Speed) \d|Immunit|Puissance \d))/g, ' '); // « Vitesse 12, Immunités… »
    if (/^Immunit/.test(x)) {
      x = x.replace(/\bdommages\b/g, 'dégâts') // TEM p. 6 « Immunités dommages des maladies, poison »
        .replace(/\bdégâts causés par\s+/g, 'dégâts '); // NEC p. 3 « Immunité dégâts causés par le froid, la maladie… »
    }
    if (/D[ée]fense \d/.test(x)) {
      x = x.replace(/(\d)\s+(Folie|Corruption)\s+/g, '$1 ; $2 ') // ATL p. 73 « Santé 100 Folie 5 Corruption 8 »
        // ordre inversé (CMP p. 136, AT2 p. 15-16 « Santé 66 ; Corruption 10 ; Folie 6 ») → ordre du livre de base
        .replace(/; Corruption ([^;]+?) ; Folie ([^;\s]+(?: [–-] \d+)?)/g, '; Folie $2 ; Corruption $1')
        // renvoi à un trait après la Santé (ARC p. 145 « Santé 44 ; retour surprenant ») → note
        .replace(/(Santé \d+) ; ([a-zà-ÿ][^;()\d]*?)\s*$/, '$1 ($2)');
    }
    // « Folie 5 » seule sur sa ligne après la Vitesse (ARC p. 145) : rattachée à la ligne Défense de la fiche
    if (/^(?:Folie|Corruption) (?:\d+|—)$/.test(x.trim())) {
      const def = out.slice(-4).reverse().find((o) => /^D[ée]fense \d/.test(o.l));
      if (def && !new RegExp(`; ${x.trim().split(' ')[0]} `).test(def.l)) { def.l = `${def.l} ; ${x.trim()}`; continue; }
    }
    x = x.replace(/;\s*Sens\s+/g, '; '); // ATL p. 73 « ; Sens vision des ombres »
    // point collé entre le nom d'une entrée (quatre mots au plus) et son texte, en début de ligne (AT2 p. 100,
    // OSD_07…txt l. 4147 « Transformation supérieure.Quand Dame Chat… », l. 4180 « Récupération épique.Dame Chat… »)
    x = x.replace(/^((?:[A-ZÀ-Þ][^\s.;]*)(?: [^\s.;]+){0,3}[a-zà-ÿœæ])\.(?=[A-ZÀ-ÞŒ][a-zà-ÿ])/, '$1. ');
    // trait sans point (NEC p. 8), uniquement après une ligne de stats et avant une section / un nom de fiche
    if (prevCls && STATS_CLASSES.has(prevCls)) {
      const next = lignesBrutes.slice(i + 1).find((y) => y.l);
      if (next && (RE_SECTION.test(normaliserLigne(next.l.replace(/\x08/g, ''))) || next.l.includes('\x08'))) {
        const mt = x.match(RE_TRAIT_SANS_POINT);
        if (mt) x = `${mt[1]}. ${mt[2]}`;
      }
    }
    // trait collé après « Vitesse n » sans « ; » (ATL p. 60 « Vitesse 10 Brisé. … », SEC p. 96
    // « Vitesse 12 Décalage. … ») → morceau séparé (séparateur \u0001, retiré au push)
    x = x.replace(/((?:Vitesse|Speed) \d+) (?=(?!Immunit)[^;(\s])/g, '$1\u0001');
    // liste numérotée qui poursuit l'entrée précédente (« 1. La cible est assourdie. », AT2 p. 79) :
    // rattachée au texte de cette entrée, pas une ligne à part. Élément court terminé par un point :
    // les titres de zones numérotés des aventures (« 3. Foyer pour enfants égarés », « 4. La ville
    // des tentes », AT2 l. 3270 et 3313) n'en ont pas et restent hors de la fiche
    if ((prevCls === 'trait' || prevCls === 'attaque') && /^\d+[.)]\s.{3,100}[.!]$/.test(x.trim()) && out.length) {
      out[out.length - 1].l = `${out[out.length - 1].l} ${x.trim()}`.replace(/\s+/g, ' ').trim();
      prevCls = classer(out[out.length - 1].l, null);
      continue;
    }
    const morceaux = x.split('\u0001');
    morceaux.forEach((m, j) => {
      // fusions de lignes coupées par l'extraction (vérifiées sur le texte des livres) :
      //  - césure après un mot de liaison : « … ; cumul de / Folie ; charmé, malade Se tortiller. … »
      //    (SEC p. 95-96, 125-126) → le morceau suivant commence par une capitale et contient « ; » avant «. »
      //  - attribut en début de ligne après une ligne de stats terminée par une virgule :
      //    « … Intellect 12 (+2), / Volonté 13 (+3) Vitesse 12 » (SEC p. 48)
      //  - césure avec tiret en fin de ligne : « …le familier régé- / nère 1 dégât. » (SEC p. 126)
      const dernier = out[out.length - 1];
      if (dernier) {
        const finPrev = (dernier.l.trim().split(/\s+/).pop() ?? '');
        const cesure = /^(de|du|des|la|le|les|et|ou|à|au|aux|un|une|en|par|sur|sous|d’|l’)$/i.test(finPrev)
          && /^[A-ZÀ-Þ]/.test(m) && (() => { const pnt = m.indexOf('.'); const ptv = m.indexOf(';'); return ptv >= 0 && (pnt < 0 || ptv < pnt); })();
        const attrSuite = /[,;]$/.test(dernier.l.trim()) && /^(?:Volonté|Agilité|Intellect|Force) (?:\d|—)/.test(m)
          || /[,;]$/.test(dernier.l.trim()) && /^(?:Corruption|Folie) /.test(m); // ATL p. 60 « …Folie 1d6 – 1 ; / Corruption 1d3 – 1 Force 10… »
        const cesureTiret = /[a-zà-ÿœæ]-$/.test(dernier.l.trim()) && /^[a-zà-ÿœæ]/.test(m);
        //  - attaque coupée dans ses dégâts : « OPTIONS D’ATTAQUE Épée enflammée (mêlée) +7 avec 1 avantage
        //    (3d6 + 1 plus / 2d6 du feu) » (SEC p. 127, OSD_03…txt l. 5849-5850) : parenthèse ouverte, suite qui la ferme
        const ouvertes = s => (s.match(/\(/g) ?? []).length - (s.match(/\)/g) ?? []).length;
        //    suite commençant par une capitale quand la parenthèse se ferme tôt (« Aiguillon (mêlée ; allonge + 2) +2 avec
        //    1 avantage (1 plus » / « Lait noir de l’Enfer) Lait noir de l’Enfer. Une créature… », SEC p. 126, l. 5815-5816)
        const iFerme = m.indexOf(')');
        const attaqueCoupee = RE_ATTAQUE_DEBUT.test(dernier.l) && ouvertes(dernier.l) > 0
          && ((/^[a-zà-ÿœæ0-9]/.test(m) && ouvertes(dernier.l + ' ' + m) === 0 && m.length < 60)
            || (/^[A-ZÀ-Þ]/.test(m) && iFerme >= 0 && iFerme < 60 && ouvertes(dernier.l + ' ' + m.slice(0, iFerme + 1)) === 0));
        if (cesure || attrSuite || attaqueCoupee) {
          dernier.l = `${dernier.l} ${m}`.replace(/\s+/g, ' ').trim();
          prevCls = classer(dernier.l, null);
          return;
        }
        if (cesureTiret) {
          dernier.l = (dernier.l.trim().slice(0, -1) + m).replace(/\s+/g, ' ').trim();
          prevCls = classer(dernier.l, null);
          return;
        }
      }
      // titre de bloc imprimé avec \b sans rien après (« DONS DU DÉMON\b », TEM p. 6) : la queue d'une
      // fiche s'y arrête (les noms de fiche retenus viennent de l'inventaire, pas de ce drapeau)
      const titreBloc = j === 0 && /\x08\s*$/.test(l) && /^[A-ZÀ-ÞŒ’' ,()-]{3,}$/.test(m.trim());
      out.push(titreBloc ? { p, l: m, suite: '', titreBloc } : { p, l: m, suite: j === 0 ? (suites.get(i) ?? '') : '' });
      prevCls = classer(m, null);
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Pré-pass « fiche voisine » : un run d'entrées (sections, traits, attaques) imprimé en haut de page
// ou juste après la prose appartient à la créature nommée dans son texte (marqueur voisin k−1 ou
// k+1), pas au propriétaire du bloc où l'extraction l'a laissé.
//   CMP p. 49-50 : OPTIONS D’ATTAQUE + ACTIONS SPÉCIALES du bestia en haut de la PDF 52 (bloc de
//     l'Assassin arachnoïde, marqueur suivant) ; CMP p. 51 : OPTIONS/ATTAQUES SPÉCIALES/ACTIONS du
//     centaure en haut de la PDF 54 (bloc de la Brute visqueuse, marqueur précédent).
// Le run est déplacé : chez le marqueur k−1 en fin de son bloc (avant le marqueur k), chez le
// marqueur k+1 après ses dernières lignes de statistiques. Les lignes de statistiques en haut de
// page ne sont pas touchées (fiche coupée par la page : géré par rattraperFichesCoupees).
// ---------------------------------------------------------------------------

const STOPWORDS_NOM = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'ou', 'à', 'au', 'aux', 'dans', 'en', 'sur', 'sous', 'par']);
/** Mots significatifs d'un nom de fiche (minuscules sans accents, ≥ 4 lettres, hors mots de liaison). */
// noms composés à trait d'union (« LE NON-NÉ », « Non‑Né » à trait insécable, AT2 p. 132) lus comme un seul mot (« nonne »)
const motsSignificatifs = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/([a-zA-Z])[-‐‑](?=[a-zA-Z])/g, '$1').toLowerCase()
  .split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !STOPWORDS_NOM.has(w));
const ensembleMots = s => new Set(motsSignificatifs(s));

const RE_OPT = /^OPTIONS D[’']ATTAQUE/;

export function deplacerEntreesVoisines(lignes, marqueurs, avertissements = []) {
  const blocDe = k => [marqueurs[k].i + 1, k + 1 < marqueurs.length ? marqueurs[k + 1].i : lignes.length];
  // run maximal de lignes d'entrées (hors prose, stats et marqueurs) commençant à l'index j
  const runDepuis = (j, fin) => {
    const run = [];
    let sec = null;
    let aSection = false;
    const p0 = lignes[j].p;
    for (let i = j; i < fin; i++) {
      const l = lignes[i].l;
      if (l.includes('\x08')) break;
      if (lignes[i].p !== p0) break; // un run ne traverse pas une frontière de page
      let c = classer(l, sec);
      if (c === 'section') { sec = l.match(RE_SECTION)[1]; aSection = true; }
      else if (c === 'prose' && sec === null && RE_ATTAQUE.test(l)) c = 'attaque';
      // ligne de suite (minuscule ou chiffre) d'une ligne du run non terminée : « 2d6 du feu) » après
      // « OPTIONS D’ATTAQUE Épée enflammée (mêlée) +7 avec 1 avantage (3d6 + 1 plus », SEC p. 127 (OSD_03…txt l. 5849-5850)
      if (c === 'prose' && run.length && /^[a-zà-ÿœæ0-9]/.test(l) && !/[.!?…]$/.test(lignes[run[run.length - 1]].l)) { run.push(i); continue; }
      if (c === 'prose' || c === 'marqueur' || STATS_CLASSES.has(c)) break;
      run.push(i);
    }
    return { run, aSection };
  };
  const moves = [];
  for (let k = 0; k < marqueurs.length; k++) {
    const [debut, fin] = blocDe(k);
    const candidats = [];
    for (let j = debut; j < fin; j++) {
      const hautDePage = j === 0 || lignes[j].p !== lignes[j - 1].p; // première ligne retenue de la page
      // une ligne d'attaque hors section (classée « prose » sans section) n'est pas de la prose (AT2 l. 5253 :
      // « Épée de la flamme noire (mêlée)… plus Flamme corruptrice) » suivie de « Flamme corruptrice. … »)
      const apresProse = !hautDePage && j > 0 && classer(lignes[j - 1].l, null) === 'prose' && !RE_ATTAQUE.test(lignes[j - 1].l);
      if (hautDePage || apresProse) candidats.push({ j, hautDePage });
    }
    for (const { j, hautDePage } of candidats) {
      const { run, aSection: aSectionRun } = runDepuis(j, fin);
      // une seule ligne isolée après prose n'est jamais déplacée (p. ex. « OPTIONS D’ATTAQUE Crochets
      // (mêlée) +3 (1d3) » en bas de page, CMP p. 49, ou « OPTIONS D’ATTAQUE Poing… », CMP p. 51) :
      // après prose il faut un run d’au moins 2 lignes ; en haut de page, un en-tête de section ou
      // 2 lignes minimum (une phrase de description qui matche un trait n’est pas déplacée non plus)
      //
      // Options d'attaque en tête du run : elles restent au propriétaire du bloc s'il n'en a pas d'autres
      // (SEC p. 127, OSD_03…txt l. 5843 : « OPTIONS D’ATTAQUE Lance (mêlée) +1 (1d6) » du Porcéen, suivie des
      // traits de l'Éfrit) ; sinon elles partent avec le run (Centaure sous la Brute visqueuse, CMP p. 51)
      let aSection = aSectionRun;
      if (run.length && RE_OPT.test(lignes[run[0]].l)) {
        let n = 1;
        while (n < run.length && RE_ATTAQUE.test(lignes[run[n]].l) && !RE_OPT.test(lignes[run[n]].l)) n++;
        const dansRun = new Set(run); // options du bloc hors de ce run
        const autres = lignes.slice(debut, fin).some((x, o) => !dansRun.has(debut + o) && RE_OPT.test(x.l));
        if (!autres && (n > 1 || RE_ATTAQUE.test(lignes[run[0]].l))) {
          run.splice(0, n);
          aSection = run.some(i => classer(lignes[i].l, null) === 'section');
        }
      }
      if (!run.length) continue;
      if (hautDePage ? !(aSection || run.length >= 2) : run.length < 2) continue;
      // un run déplacé porte une section ou une attaque : les listes et tables de la prose des
      // aventures (ingrédients, ARC p. 173 ; table des traits de prince démon, ARC p. 110) restent en place
      if (!aSection && !run.some(i => RE_ATTAQUE.test(lignes[i].l))) continue;
      const texte = run.map(i => lignes[i].l).join(' ');
      const mots = ensembleMots(texte);
      const score = nom => motsSignificatifs(nom).filter(w => mots.has(w)).reduce((m, w) => Math.max(m, w.length), 0);
      const proprio = score(marqueurs[k].nom);
      if (proprio > 0) continue; // le run parle du propriétaire du bloc : il lui appartient
      // voisins : la fiche précédente, les deux suivantes (ARC p. 88 : les entrées de la Troupe de
      // fomores sont imprimées en haut de page, avant le Guerrier fomore) ; le mot nommé le plus long
      // départage (« fomores » de la Troupe contre « fomore » du Guerrier), égalité = ambiguïté
      // voisin imprimé sur la même page PDF que le run ou sur la page voisine : les règles de création
      // de démons (ARC p. 90-108, « Réduit. … ») ne vont pas au Prince Démon de la p. 109
      const voisins = [k - 1, k + 1, k + 2].filter(v => v >= 0 && v < marqueurs.length && Math.abs(marqueurs[v].p - lignes[j].p) <= 1)
        .map(v => ({ v, s: score(marqueurs[v].nom) })).filter(x => x.s > 0);
      if (!voisins.length) continue; // aucun voisin nommé : on ne touche à rien
      const sMax = Math.max(...voisins.map(x => x.s));
      const meilleurs = voisins.filter(x => x.s === sMax);
      if (meilleurs.length !== 1) continue; // ambiguïté
      const { v } = meilleurs[0];
      let insertAt;
      if (v === k - 1) insertAt = marqueurs[k].i; // fin du bloc du voisin (avant le marqueur du bloc courant)
      else {
        const [d2, f2] = blocDe(v);
        let dernierStats = -1;
        for (let j2 = d2; j2 < f2; j2++) if (STATS_CLASSES.has(classer(lignes[j2].l, null))) dernierStats = j2;
        insertAt = (dernierStats >= 0 ? dernierStats + 1 : marqueurs[v].i + 1); // après les stats du voisin
        // … et après les traits qui les suivent et leurs lignes de suite en minuscule (« Glace résistance. … »,
        // ARC p. 31 ; « une brute visqueuse. », suite du trait collé aux stats, CMP p. 51), avant toute section
        while (insertAt < f2 && (classer(lignes[insertAt].l, null) === 'trait' || /^[a-zà-ÿœæ]/.test(lignes[insertAt].l))) insertAt++;
      }
      // ligne « OPTIONS D’ATTAQUE <attaque> » isolée après prose, sur la page du run, dans un bloc qui a
      // déjà ses options d'attaque, alors que le voisin n'en a pas : elle part avec le run (ARC p. 38,
      // OSD_08…txt l. 1807 : « OPTIONS D’ATTAQUE Hache de bataille (mêlée) +4… Grand bouclier… » du Jotun,
      // imprimée sous l'Enfant de l'hiver avec « ACTIONS SPÉCIALES / Reprendre votre souffle. Le jotun… »)
      const aOptions = (d, f) => lignes.slice(d, f).some(x => RE_OPT.test(x.l));
      const orphelines = [];
      if (!run.some(i => RE_OPT.test(lignes[i].l)) && !aOptions(...blocDe(v))) {
        for (let i = debut + 1; i < run[0]; i++) {
          if (lignes[i].p !== lignes[run[0]].p || !RE_OPT.test(lignes[i].l) || !RE_ATTAQUE.test(lignes[i].l)) continue;
          if (classer(lignes[i - 1].l, null) !== 'prose' || !aOptions(debut, i)) continue;
          orphelines.push(i);
        }
      }
      moves.push({ run: [...orphelines, ...run], insertAt, de: marqueurs[k].nom, vers: marqueurs[v].nom });
    }
  }
  // runs chevauchants (candidats successifs à l'intérieur d'un même run) : on ne garde que les
  // runs maximaux, triés par début, en rejetant ceux qui intersectent un run déjà retenu
  moves.sort((a, b) => a.run[0] - b.run[0]);
  const gardes = [];
  let finMax = -1;
  for (const mv of moves) {
    if (mv.run[0] <= finMax) continue;
    gardes.push(mv);
    finMax = Math.max(finMax, mv.run[mv.run.length - 1]);
  }
  moves.length = 0;
  moves.push(...gardes);
  if (!moves.length) return { lignes, marqueurs };
  const supprimes = new Set(moves.flatMap(mv => mv.run));
  const insertions = new Map();
  for (const mv of moves) {
    const l = insertions.get(mv.insertAt) ?? [];
    l.push(...mv.run.map(i => lignes[i]));
    insertions.set(mv.insertAt, l);
  }
  const marqueurAt = new Map(marqueurs.map(m => [m.i, m]));
  const lignes2 = [];
  for (let j = 0; j <= lignes.length; j++) {
    for (const l of insertions.get(j) ?? []) lignes2.push(l);
    if (j < lignes.length && !supprimes.has(j)) {
      if (marqueurAt.has(j)) marqueurAt.get(j).i = lignes2.length; // marqueurs mis à jour en place (tableau neuf à chaque appel)
      lignes2.push(lignes[j]);
    }
  }
  for (const mv of moves) {
    avertissements.push(`[pré-pass] « ${mv.de} » : ${mv.run.length} ligne(s) déplacée(s) chez « ${mv.vers} » (run nommé, haut de page / après prose) : « ${lignes[mv.run[0]].l.slice(0, 50)} »`);
  }
  return { lignes: lignes2, marqueurs };
}

// ---------------------------------------------------------------------------
// Extraction d'un livre
// ---------------------------------------------------------------------------

/** Nom comparé à l'inventaire : capitales, apostrophe typographique, espaces simples (comme le test). */
const cle = (s) => String(s).normalize('NFC').replace(/['‘]/g, '’').replace(/\s+/g, ' ').trim().toUpperCase();

async function extraire(code) {
  const livre = LIVRES[code];
  const FICHIER = trouverLivre(livre.prefixe);
  const texte = readFileSync(FICHIER, 'utf8');
  const pages = Object.fromEntries(Object.entries(decouperPages(texte)).map(([p, t]) => [p, recollerPage(t)]));
  const pageMax = Math.max(...Object.keys(pages).map(Number));
  const entetes = enTetesCourants(pages);

  const lignesBrutes = construireLignes(pages, 1, pageMax, (p, l) => entetes.has(l) || entetes.has(`${p}|${l}`));
  let lignes = adapterLignes(lignesBrutes);

  // Blocs de statistiques de l'inventaire → marqueurs pour l'extracteur (nom en capitales, page du nom).
  const { blocs } = inventorier(texte, lignes);
  let marqueurs = blocs.map((b) => {
    const dernierNom = b.nomLignes[b.nomLignes.length - 1];
    return {
      i: dernierNom.i,
      p: b.nomLignes[0].p,
      nom: b.nomCapitales,
      suite: lignes[dernierNom.i]?.suite ?? ''
    };
  });

  // Pré-pass « fiche voisine » : runs d'entrées imprimés en haut de page ou après prose et nommant
  // une créature voisine déplacés dans le bloc de celle-ci (voir deplacerEntreesVoisines).
  const avertissementsPrePass = [];
  ({ lignes, marqueurs } = deplacerEntreesVoisines(lignes, marqueurs, avertissementsPrePass));

  const { creatures, avertissements } = extraireFiches({
    texte, pages, sigle: code, offset: livre.decalage, pageDebut: 1, pageFin: pageMax,
    lignes, marqueurs, corrections: CORRECTIONS[code] ?? [], garder: 'descripteur',
    descripteurAvecEffroiSiParenthese: true, traitsColles: true, rattraperFichesCoupees: true, // variantes d'impression des suppléments
    catalogueSorts: await catalogueSorts(), sortsHorsCatalogue: SORTS_HORS_CATALOGUE[code] ?? [],
    variantesSorts: VARIANTES_SORTS[code] ?? {}, entreesSansPoint: ENTREES_SANS_POINT[code] ?? [],
    nomsSansPoint: NOMS_SANS_POINT[code] ?? [], armuresVariantes: ARMURES_VARIANTES
  });
  for (const a of avertissementsPrePass) avertissements.unshift(a);

  // Ajustements fins documentés (table AJUSTEMENTS ci-dessus), avant l'autocontrôle.
  for (const a of AJUSTEMENTS[code] ?? []) {
    const cr = creatures.find(c => c.nom === a.creature && c.source?.page === a.page);
    if (!cr) { avertissements.push(`ajustement p. ${a.page} « ${a.creature} » : fiche introuvable — ${a.raison}`); continue; }
    if (a.ecarterTalents) {
      const at = cr.attaques.find(x => x.nom === a.attaque);
      if (!at || !at.talents?.length) { avertissements.push(`ajustement p. ${a.page} « ${a.creature} » : attaque « ${a.attaque} » ou ses talents introuvables — ${a.raison}`); continue; }
      const retires = at.talents.filter(t => a.ecarterTalents.includes(t.nom)).map(t => t.nom);
      at.talents = at.talents.filter(t => !a.ecarterTalents.includes(t.nom));
      if (!retires.length) { avertissements.push(`ajustement p. ${a.page} « ${a.creature} » : aucun talent à écarter dans « ${a.attaque} » — ${a.raison}`); continue; }
      avertissements.push(`ajustement p. ${a.page} « ${a.creature} » : talent(s) écarté(s) de « ${a.attaque} » : ${retires.join(', ')} — ${a.raison}`);
    }
    if (a.deplacerExtra20) {
      const { de, vers } = a.deplacerExtra20;
      const src = cr.attaques.find(x => x.nom === de);
      const dst = cr.attaques.find(x => x.nom === vers);
      if (!src || !dst || !src.extra20) { avertissements.push(`ajustement p. ${a.page} « ${a.creature} » : extra20 de « ${de} » vers « ${vers} » introuvable — ${a.raison}`); continue; }
      const val = src.extra20;
      src.extra20 = null;
      dst.extra20 = val;
      avertissements.push(`ajustement p. ${a.page} « ${a.creature} » : extra20 « ${val} » déplacé de « ${de} » vers « ${vers} » — ${a.raison}`);
    }
  }

  // Autocontrôle : les fiches produites doivent correspondre exactement (nom, page) à la fixture
  // de l'inventaire (tests/unit/ombre/fixtures/creatures-supplements.json).
  const fixture = JSON.parse(readFileSync(new URL('../../tests/unit/ombre/fixtures/creatures-supplements.json', import.meta.url), 'utf8'));
  const attendu = fixture.filter((e) => e.livre === code).map((e) => `${cle(e.nom)} @ p. ${e.page}`).sort();
  const obtenu = creatures.map((c) => `${cle(c.nom)} @ p. ${c.source?.page}`).sort();
  if (JSON.stringify(obtenu) !== JSON.stringify(attendu)) {
    const manquants = attendu.filter((x) => !obtenu.includes(x));
    const enTrop = obtenu.filter((x) => !attendu.includes(x));
    throw new Error(`Extracteur ${code} : fiches différentes de l'inventaire\n  manquants : ${manquants.join(' ; ')}\n  en trop : ${enTrop.join(' ; ')}`);
  }

  const OUT = fileURLToPath(new URL(`../../ombre/donnees/bestiaire-${code.toLowerCase()}.js`, import.meta.url));
  const contenu = serialiserBestiaire(creatures, {
    commande: `node tools/ombre/extraire-creatures-supplements.mjs ${code}`,
    sigle: code,
    description: `Fiches de créatures et PNJ de ${livre.titre} (${code}), texte extrait de ${path.basename(FICHIER)}\n// (${creatures.length} fiches ; page imprimée = page PDF - ${livre.decalage}).`
  });
  writeFileSync(OUT, contenu, 'utf8');
  console.log(`${code} : ${creatures.length} fiches -> ${OUT}`);
  for (const a of avertissements) console.log('  ' + a);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const code = process.argv[2] || 'ALL';
  if (code !== 'ALL' && !LIVRES[code]) {
    console.error(`Livre inconnu : ${code} (attendu : ${Object.keys(LIVRES).join(', ')} ou ALL)`);
    process.exit(1);
  }
  const codes = code === 'ALL' ? Object.keys(LIVRES) : [code];
  for (const c of codes) await extraire(c);
}
