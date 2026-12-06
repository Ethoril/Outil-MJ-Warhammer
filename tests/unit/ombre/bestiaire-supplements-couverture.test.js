// Couverture exhaustive du bestiaire des suppléments de L'Ombre du Seigneur Démon : pour chaque fiche des
// neuf `ombre/donnees/bestiaire-<code>.js`, chaque ligne non vide du bloc de statistiques du livre doit se
// retrouver dans un champ de CETTE fiche, et aucun texte d'une fiche ne doit venir du bloc d'une autre.
// Remplace les contrôles par échantillon (trois contre-vérifications successives trouvaient chacune de
// nouveaux écarts). Test écrit avant le correctif de l'extracteur (Claude).
//
// Bloc de statistiques d'une fiche (lu dans le texte extrait du livre, indépendamment de l'extracteur) :
// de la ligne du nom en capitales (blocs repérés par l'inventaire, `tools/ombre/inventaire-creatures-
// supplements.mjs`) jusqu'à la première ligne qui n'est ni une statistique, ni un en-tête de section, ni une
// entrée « Nom. texte », ni une attaque, ni un sort, ni une suite en minuscule — ou jusqu'au nom du bloc
// suivant. Une ligne de statistique à valeur non chiffrée (« Perception — », Apparition AT2 p. 45) compte.
// Un titre court sans ponctuation ne termine le bloc que si la fiche ne continue pas juste après (« Espace
// 5x5 » avant les attributs, ARC p. 78 ; « Forme monstrueuse » avant les traits, ARC p. 33), et le bloc se
// rouvre sur toute ligne qui lui appartient encore imprimée plus loin (statistique, section, attaque, ou
// entrée nommant la créature : traits de l'Ombre imprimés après la prose, ARC p. 113). Pieds de page (numéro,
// filigrane) et titres courants (première ligne répétée en tête de page) sont sautés : un bloc continue
// par-dessus un saut de page, et une suite en minuscule en tête de page suivante continue une entrée dont la
// dernière ligne imprimée n’est pas terminée (Gunyain, SEC p. 82). Les textes d’aventure qui nomment la
// créature après la fin de sa fiche (conclusion d’aventure, encadré d’artefact, table de rencontres) ne font
// pas partie du bloc : ils sont déclarés dans EXCLUSIONS.
//
// Comparaison : lettres et chiffres seuls (minuscules, sans accents ; espaces, ponctuation et césures
// ignorées). Chaque champ de la fiche (textes, noms, valeurs chiffrées précédées de leur libellé) est
// cherché dans le bloc et marque ce qu'il couvre ; un reste de 3 caractères ou plus qui n'est pas fait de
// mots outils (« avec », « des », en-têtes de section…) fait échouer la ligne. Une ligne qui n'appartient
// pas à la fiche se déclare dans EXCLUSIONS (ligne du livre citée, raison).
//
// En attente si le texte des livres est absent (variable OMBRE_LIVRES, sinon tmp/ombre/livres-brut du dépôt).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inventorier, LIVRES } from '../../../tools/ombre/inventaire-creatures-supplements.mjs';

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const SKIP = !existsSync(CORPUS) && 'texte des livres absent (tmp/ombre)';

const CODES = Object.keys(LIVRES);
const DONNEES = {};
for (const code of CODES) {
  DONNEES[code] = (await import(`../../../ombre/donnees/bestiaire-${code.toLowerCase()}.js`))[`BESTIAIRE_${code}`];
}

// ---------------------------------------------------------------------------
// Exclusions : lignes d'un bloc qui n'appartiennent pas à sa fiche. Clé « CODE l. <ligne du fichier
// texte> », ou « CODE l. <début>-<fin> » pour une plage ; `debut` = début de la première ligne imprimée
// (garde-fou si le texte change) ; `raison` justifiée.
// ---------------------------------------------------------------------------
const EXCLUSIONS = [
  { cle: 'ARC l. 7915', debut: 'Représailles brûlantes.',
    raison: 'p. 145-146 : imprimée dans la colonne du Revenant, décrit la salamandre ; le test d’acceptation de la Salamandre (bestiaire-supplements.test.js) ne la retient pas — entrée écartée par l’extracteur (CORRECTIONS ARC, type « ecarter »)' },
  { cle: 'SEC l. 5714', debut: 'TÊTE DE LION',
    raison: 'p. 124 : sous-titre de l’encadré de la Chimère ; les options d’attaque de la tête qui suivent sont lues dans la fiche' },
  { cle: 'SEC l. 5725', debut: 'TÊTE DE CHÈVRE',
    raison: 'p. 124 : sous-titre de l’encadré de la Chimère ; les options d’attaque de la tête qui suivent sont lues dans la fiche' },
  { cle: 'SEC l. 5730', debut: 'TÊTE DE SERPENT',
    raison: 'p. 124 : sous-titre de l’encadré de la Chimère ; les options d’attaque de la tête qui suivent sont lues dans la fiche' },
  { cle: 'AT2 l. 7016', debut: 'Puissance 2',
    raison: 'p. 172 : « Puissance 2 » imprimée seule après la Vitesse puis répétée en tête de la MAGIE (l. 7032 « Puissance 2 Télépathie… ») ; la fiche la porte une fois' },
  { cle: 'CMP l. 7528-7529', debut: 'Le dieu du lac.',
    raison: 'PDF 168 : « Le dieu du lac. Makra n’est pas à prendre à la légère… » et « Deuilcreux. Les événements de cette aventure… » : conclusion de l’aventure (p. 166), prose et non la fiche du Makra' },
  { cle: 'ARC l. 3247-3257', debut: 'Malédiction du Roi Squelette.',
    raison: 'PDF 78-79 : « Malédiction du Roi Squelette. Quand vous vous coiffez du casque… », « Faveur… », « Vision des ténèbres… », « Fureur… » : encadré de l’artefact Casque du crâne (adresse au porteur), pas la fiche du Ravageur' },
  { cle: 'ARC l. 8608-8624', debut: 'Croisés.',
    raison: 'PDF 165-166 : table des rencontres du « jour trois » (« Croisés. Un groupe de 1d3 croisés, Matthias Reems y compris… », « Morts-vivants… », « Bûcher funéraire… », « Quarantaine… », « Pillage… », « La disparition de père Mayhew… ») : texte d’aventure, pas la fiche' },
  { cle: 'ARC l. 1677-1678', debut: 'Vitesse 10 ; nageur',
    raison: 'PDF 38 : « Vitesse 10 ; nageur Résistance au froid. Un serpent de mer subit la moitié des dégâts du froid. » : variante du Serpent de mer imprimée dans la colonne du Ver blanc, hors inventaire (pas une fiche)' },
  { cle: 'ARC l. 7665-7692', debut: 'Un grand scarabée',
    raison: 'PDF 145 : second bloc « SCARABÉE CERF-VOLANT MORT-VIVANT (véhicule) » (« Défense 18 ; Santé 100 », « Force 16… », « OPTIONS D’ATTAQUE Cornes… », « Double attaque. Le conducteur… ») : véhicule hors inventaire, pas une fiche de créature' },
  { cle: 'TEM l. 231-232', debut: 'Régénération.',
    raison: 'PDF 6 : « Régénération. La créature charmée guérit de 1d6 dégâts… », « Accès de violence… » : dons accordés par l’artefact Cœur de glace (p. 6) ; la fiche retient le texte de la p. 5 (« Qui guérit… »)' },
  { cle: 'ARC l. 4021', debut: 'Caractéristique Santé +7',
    raison: 'PDF 92 : colonne de gauche de l’encadré « Expert homours de niveau 4 » (règles pour PJ) ; la colonne de droite (« Prise de fer. Un homours peut… ») est, elle, dans la fiche' }
];

// Rattachements : pages à deux colonnes, lignes imprimées dans le bloc d'une fiche mais qui décrivent une
// autre fiche (nommée dans leur texte). Clé « CODE l. <début>-<fin> » ; les lignes passent à la fiche
// `vers` (nom en capitales, page imprimée) pour la couverture et pour le contrôle des textes venus d'ailleurs.
const RATTACHEMENTS = [
  { cle: 'SEC l. 4107-4112', vers: 'FACHEN', page: 94,
    raison: 'PDF 96 : « Vitesse 8 Immunités… Horreur mortelle. Une créature… en voyant un fachen… », options et « Saut et lacération. Le fachen vole… » : fin du bloc du fachen imprimée en haut de page, avant son nom' },
  { cle: 'SEC l. 5846-5854', vers: 'ÉFRIT', page: 127,
    raison: 'PDF 129 : « Accorder des souhaits. Un éfrit peut… » jusqu’à « Forme d’enfant. L’éfrit peut… » imprimés sous les statistiques du Porcéen, ils nomment l’éfrit' },
  { cle: 'ATL l. 753', vers: 'LE PHANTASME D’ESTEBAN', page: 23,
    raison: 'PDF 25 : « est également vulnérable et immobilisée… immunisée contre la Puanteur atroce de ce phantasme. » imprimée après la prose de la colonne (l. 749-752), suite de « Puanteur atroce » (l. 747)' },
  { cle: 'CMP l. 3112-3116', vers: 'BESTIA', page: 50,
    raison: 'PDF 52 : « Griffes… Démembrement. Le bestia attaque… » et « Saut prodigieux. Le bestia peut… » imprimés en haut de page dans le bloc de l’Assassin arachnoïde' },
  { cle: 'CMP l. 3204-3210', vers: 'CENTAURE', page: 51,
    raison: 'PDF 54 : « Lance… Sabots… Arc long… », « Frappe et coups de sabot. Le centaure… », « Galop. Le centaure… » imprimés en haut de page dans le bloc de la Brute visqueuse' },
  { cle: 'AT2 l. 490-491', vers: 'HÂBLEUR', page: 10,
    raison: 'PDF 12 : « Étonnante récupération. Lorsque le hâbleur est blessé… » imprimée dans le bloc du Cogneur orc' },
  { cle: 'ARC l. 1670-1672', vers: 'LINDORM', page: 35,
    raison: 'PDF 38 : « Évasion sinueuse. … contre le lindorm » et « Crochets foudroyants. … à portée du lindorm » imprimées sous le Ver blanc' },
  { cle: 'ARC l. 3908-3910', vers: 'GUERRIER FOMORE', page: 88,
    raison: 'PDF 90 : « Lance (mêlée) +3 avec 2 avantages (1d6+2) Combat en meute. Quand un fomore… » sous la Troupe, dont les options (Lance +2) sont en haut de page (l. 3870)' },
  { cle: 'ARC l. 4126-4128', vers: 'VARG CHASSEUR', page: 92,
    raison: 'PDF 94 : « au maximum. La cible est marquée par le varg… », « Folle poursuite. … », « Morsure vicieuse. … » : fin des ACTIONS SPÉCIALES du varg chasseur (« Marque du chasseur. … à portée moyenne », l. 4145) imprimée avant elles, après le trait du bloc' },
  { cle: 'ARC l. 7795-7801', vers: 'LAMIE', page: 144,
    raison: 'PDF 146 : MAGIE (Enchantement, Illusion) puis « Récupération épique. La lamie… » et « Adversaire épique. … de la lamie » imprimés après la Momie, deuxième colonne de la Lamie' },
  { cle: 'CMP l. 3166-3168', vers: 'BRUTE VISQUEUSE', page: 51,
    raison: 'PDF 53 : « Attaque frénétique. La brute visqueuse attaque deux cibles… » et « Projection de pollen. Si la brute visqueuse n’a pas subi de dégât de feu… » imprimées dans la colonne du Brownie, deuxième colonne de la Brute visqueuse' },
  { cle: 'ARC l. 1147-1149', vers: 'EINHERJAR', page: 28,
    raison: 'PDF 30 : « Hache de bataille (mêlée) +4 avec 2 avantages (2d6 + 2 plus 1d6… sur 20+) », « Grand bouclier (mêlée) +4… », « Expert du combat. Quand un einherjar utilise une action pour attaquer… » imprimés dans la colonne du Draugr, bloc de l’Einherjar' },
  { cle: 'ARC l. 1318-1320', vers: 'GÉNIE DES GLACES', page: 31,
    raison: 'PDF 33 : « Poing (mêlée) +7 (6d6) ; le génie effectue son jet d’attaque avec 1 avantage si la cible est en contact avec de la neige ou de la glace », « FIN DU ROUND Présence réfrigérante. Des ondes de froid mortel irradient… » imprimés dans la colonne du Géant des montagnes, bloc du Génie des glaces' },
  { cle: 'ARC l. 1807', vers: 'JOTUN', page: 38,
    raison: 'PDF 40 : « OPTIONS D’ATTAQUE Hache de bataille (mêlée) +4 avec 1 avantage (2d6 + 2) Grand bouclier (mêlée) +4 avec 1 avantage (1d6) » imprimé dans la colonne de l’Enfant de l’hiver, bloc du Jotun (l. 1809-1814 sont l’encadré du PNJ Trow, hors bloc)' },
  { cle: 'ARC l. 1816-1817', vers: 'JOTUN', page: 38,
    raison: 'PDF 40 : « ACTIONS SPÉCIALES » et « Reprendre votre souffle. Le jotun peut utiliser une action ou une action déclenchée à son tour pour soigner 5 dégâts… » imprimés dans la colonne de l’Enfant de l’hiver, bloc du Jotun' },
  { cle: 'ARC l. 7596-7600', vers: 'ESSEULÉ', page: 142,
    raison: 'PDF 144 : « Bâton (mêlée) +4 avec 1 avantage (2d6+1) », « Griffes (mêlée) +4 avec 1 avantage (1d6+1) », « Sceau de mort. L’esseulé frappe son bâton sur le sol… », « Lamentation. L’esseulé hurle… » imprimés dans la colonne du Diable de poussière, bloc de l’Esseulé' }
];

// ---------------------------------------------------------------------------
// Lecture du livre
// ---------------------------------------------------------------------------

const norm = s => s.replace(/[   ]/g, ' ').replace(/[‑–]/g, '-').replace(/\s+/g, ' ').trim();
/** Lettres et chiffres seuls, minuscules sans accents (ligatures décomposées). */
const serrer = s => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]/g, '');
const cle = s => String(s).normalize('NFC').replace(/['‘]/g, '’').replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim().toUpperCase();

function lireLivre(code) {
  const dossier = fileURLToPath(CORPUS);
  const f = readdirSync(dossier).find(n => n.startsWith(LIVRES[code].prefixe) && n.endsWith('.txt'));
  const texte = readFileSync(dossier + f, 'utf8');
  const brutes = texte.split('\n');
  // lignes comme l'inventaire (mêmes filtres), avec leur numéro de ligne dans le fichier
  const lignes = [];
  let p = 0;
  brutes.forEach((brut, n) => {
    const mp = brut.match(/^=== PAGE PDF (\d+) ===$/);
    if (mp) { p = Number(mp[1]); return; }
    if (!p) return;
    const l = norm(brut.replace(/\x08/g, ' \x08 ').replace(/\s*\x08\s*/g, '\x08'));
    // valeur seule sous « DIFFICULTÉ » (ARC p. 143, l. 7644-7646 « DIFFICULTÉ / 100 ») : pas un numéro de page
    if (/^\d[\d ]*$/.test(l) && lignes.length && lignes[lignes.length - 1].l === 'DIFFICULTÉ') { lignes[lignes.length - 1].l += ` ${l}`; return; }
    if (!l || l.includes('@') || /^\d+$/.test(l)) return;
    lignes.push({ p, l, n: n + 1 });
  });
  // titres courants : première ligne de page en forme de titre (courte, capitale initiale puis minuscules, sans
  // ponctuation finale) en tête d'au moins deux pages (« Esprits et monstres », ATL PDF 23 ; un titre d'encadré en
  // haut d'une seule page, « Ombre du Seigneur Démon », ATL PDF 55, n'en est pas un) ; et, partout, la première ligne
  // d'au moins trois pages (« Créatures de l'Enfer », SEC PDF 129, en milieu de page)
  const courants = new Set();
  const compte = new Map();
  const tetes = [];
  let pagePrec = null;
  for (const x of lignes) {
    if (x.p === pagePrec) continue;
    pagePrec = x.p;
    compte.set(x.l, (compte.get(x.l) ?? 0) + 1);
    if (x.l.length <= 50 && /^[A-ZÀ-Þ]/.test(x.l) && /[a-zà-ÿ]/.test(x.l) && !/[.!?…:;,)]$/.test(x.l) && !RE_SECTION.test(x.l)
      && !RE_STAT.test(x.l) && !x.l.includes('\x08')) tetes.push(x);
  }
  for (const x of tetes) if (compte.get(x.l) >= 2) courants.add(`${x.p}|${x.l}`);
  for (const x of lignes) if ((compte.get(x.l) ?? 0) >= 3 && !RE_SECTION.test(x.l)) courants.add(`${x.p}|${x.l}`);
  const { blocs } = inventorier(texte, lignes);
  return { lignes, blocs, courants };
}

const RE_SECTION = /^(OPTIONS D.ATTAQUE|ATTAQUES SPÉCIALES|ACTIONS SPÉCIALES|MAGIE|FIN DU ROUND)\b/;
// valeur « — » (non chiffrée) acceptée : « Perception — » seul sur sa ligne (Apparition, AT2 p. 45)
const RE_STAT = /^(?:DIFFICULTÉ|Perception (?:\d|—)|D[ée]fense (?:\d|—)|Santé|Folie|Corruption|Force|Agilité|Intellect|Intelligence|Volonté|Vitesse|Speed|Immunit|Puissance (?:\d|—)|Gabarit (?:\d|—))/;
// stat « stricte » (libellé chiffré ou « — ») : seule une telle ligne rouvre un bloc fermé —
// attributs et immunités compris (« Espace 5x5 » puis « Force 0 (–10), Agilité 0 (–10)… » et
// « Immunités afflictions ; … », Grand Planétaire, ARC p. 78, OSD_08…txt l. 3317-3319)
const RE_STAT_STRICT = /^(?:Perception|D[ée]fense|(?:Vitesse|Speed)|Puissance|Gabarit|Force|Agilité|Intellect|Intelligence|Volonté|Immunit) (?:\d|—)/;
// entrée « Nom. texte » : nom de six mots au plus (« Certaines des rumeurs concernant Lucian sont vraies. »
// est une phrase de l'aventure, ATL p. 165)
const RE_ENTREE = /^(?=[A-ZÀ-Þ«“])(?:[^.;\s]+ ){0,5}[^.;\s]+\.\s?\S/;
const RE_ATTAQUE = /^[^()]{1,60}(?:\([^)]*\)\s*)+[+\-–]\s?\d/;

/** Lignes du bloc de statistiques de chaque bloc de l'inventaire (index dans `lignes`). Le bloc est « actif »
 * de la ligne du nom jusqu'à la prose qui le termine ; il se rouvre ensuite sur toute ligne qui lui appartient
 * encore, imprimée plus loin dans la page (deux colonnes) : une statistique, une section, une attaque, ou une
 * entrée « Nom. texte » qui nomme la créature (traits imprimés après la prose de la page : « Intangible. …
 * contre les ombres… », Ombre, ARC p. 113). */
const STOPWORDS_NOM = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'et', 'ou', 'à', 'au', 'aux', 'dans', 'en', 'sur', 'sous', 'par']);
const motsSignificatifs = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/([a-zA-Z])[-‐‑](?=[a-zA-Z])/g, '$1').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
  .split(/[^a-z0-9]+/).filter(w => w.length >= 5 && !STOPWORDS_NOM.has(w));
/** Une ligne nomme la créature si un de ses mots commence par son plus long mot significatif. */
const nommeCreature = (l, nom) => {
  const cle = motsSignificatifs(nom).sort((a, b) => b.length - a.length)[0];
  if (!cle) return false;
  return String(l).split(/\s+/).some(w => serrer(w).startsWith(cle));
};

function lignesDesBlocs({ lignes, blocs, courants }) {
  const estCourant = x => courants.has(x.p + '|' + x.l);
  return blocs.map((b, k) => {
    const debut = b.nomLignes[0].i;
    const finMax = k + 1 < blocs.length ? blocs[k + 1].nomLignes[0].i : lignes.length;
    const out = [];
    let section = null;
    const genre = l => {
      if (RE_SECTION.test(l)) return 'section';
      if (RE_STAT.test(l) || / de Gabarit /.test(l)) return 'stat';
      if (section === 'MAGIE' && /\(\d+\)/.test(l)) return 'sort';
      if (RE_ATTAQUE.test(l)) return 'attaque';
      if (RE_ENTREE.test(l)) return 'entree';
      if (/^\d+\.\s/.test(l)) return l.length < 60 && !/[.!?…]/.test(l.replace(/^\d+\./, '')) ? 'prose' : 'liste'; // « 2. La cible subit… » ; « 3. Foyer pour enfants égarés » est un titre
      if (/^[a-zà-ÿœæ0-9(«“’]/.test(l)) return 'suite';
      return 'prose';
    };
    // ligne terminée : ponctuation finale, ou parenthèse finale équilibrée (« … vol de langue (1) »)
    const ouvertes = t => (t.match(/\(/g) ?? []).length - (t.match(/\)/g) ?? []).length;
    const fini = i => /[.!?…]$/.test(lignes[i].l) || (/\)$/.test(lignes[i].l) && ouvertes(lignes[i].l) <= 0);
    let enListe = false; // liste à puces après « … suivants : » (Transformation supérieure, AT2 p. 100)
    let actif = true; // bloc ouvert ; la prose le ferme, une ligne de la fiche le rouvre
    let pCoupe = lignes[debut]?.p ?? 0; // page de la dernière coupure (la réouverture reste dans la page suivante)
    for (let i = debut; i < finMax; i++) {
      if (estCourant(lignes[i])) continue;
      const l = lignes[i].l.replace(/\x08/g, ' ').trim();
      if (i <= b.i) { out.push(i); continue; } // nom, DIFFICULTÉ, descripteur
      let g = genre(l);
      if (!actif) {
        // hors du bloc : on ne rouvre que sur une ligne qui appartient à la fiche, imprimée dans la page
        // de la coupure ou la suivante (deux colonnes) : section, attaque, statistique stricte, ou entrée
        // qui nomme la créature (« Intangible. … contre les ombres… », Ombre, ARC p. 113)
        if (lignes[i].p <= pCoupe + 1
          && (g === 'section' || g === 'attaque' || RE_STAT_STRICT.test(l) || (g === 'entree' && nommeCreature(l, b.nomCapitales)))) actif = true;
        else continue;
      }
      if (g === 'section') section = l.match(RE_SECTION)[1];
      // suite en minuscule après une ligne terminée : prose de la page (le bloc est fini), sauf dans une liste
      if (out.length && /:$/.test(lignes[out[out.length - 1]].l)) enListe = true;
      else if (g !== 'suite') enListe = false;
      // une suite imprimée en tête de la page suivante est la prose de la page précédente, pas du bloc —
      // sauf si la dernière ligne gardée du bloc n’est pas terminée : la suite en est alors la continuation
      // (« Dévorer les damnés. … ou devient / folle en raison de points de Folie cumulés… », Gunyain, SEC p. 82,
      // OSD_03…txt l. 3544 → 3550). Une ligne de statistiques sans entrée « Nom. » ouverte ne se poursuit pas
      // en tête de page suivante : la suite est alors la prose de la page (« dans une bulle de force magique… »
      // après la ligne Immunités de l’Ombre, ARC p. 113, OSD_08…txt l. 5756 → 5766, PDF 116). La page se
      // compare à celle de la dernière ligne gardée, pas à la ligne précédente du fichier : le titre courant
      // (« II Le vide dévorant », l. 5764) est imprimé sur la même page que la suite
      const statSansEntree = out.length && genre(lignes[out[out.length - 1]].l) === 'stat'
        && !/[A-ZÀ-Þ«“][^.;]{1,59}\. /.test(lignes[out[out.length - 1]].l);
      if (g === 'suite' && out.length && lignes[i].p !== lignes[out[out.length - 1]].p
        && (!out.length || fini(out[out.length - 1]) || statSansEntree)) g = 'prose';
      if (g === 'suite' && !enListe && out.length && fini(out[out.length - 1]) && !/^\(/.test(l)) g = 'prose';
      if (g === 'prose') {
        // sous-titre en capitales dans le bloc (« TÊTE DE LION », Chimère, SEC p. 124) : gardé
        // s'il est suivi de statistiques ou d'une section (« VÊTEMENT DU NÉCROMANCIEN », AT2 p. 46, suivi de prose, finit le bloc)
        const suivante = lignes.slice(i + 1, finMax).find(x => !estCourant(x));
        if (/^[A-ZÀ-ÞŒ’' ,\-]{3,}$/.test(l) && suivante && genre(suivante.l) !== 'prose') { out.push(i); continue; }
        // titre (ligne courte sans ponctuation finale : « Fées mineures », « Trolls ») : fin du bloc —
        // sauf si la fiche continue juste après, sur la même page (« Espace 5x5 » avant les attributs,
        // ARC p. 78 ; « Forme monstrueuse » avant les traits, ARC p. 33) : le titre est gardé
        if (l.length < 60 && !/[.!?…:;,)]$/.test(l)) {
          const gS = suivante ? genre(suivante.l) : null;
          if (suivante && suivante.p === lignes[i].p
            && (gS === 'section' || RE_STAT_STRICT.test(suivante.l) || (gS === 'entree' && nommeCreature(suivante.l, b.nomCapitales)))) { out.push(i); continue; }
          pCoupe = lignes[i].p; actif = false; continue;
        }
        // paragraphe d'une entrée commençant par une capitale : gardé s'il précède une section (autres paragraphes
        // ou suites en minuscule entre les deux, quatre lignes au plus, sans titre : « En tant qu’objet, Hérisse… »,
        // AT2 p. 10 ; « Sur un résultat de 1 à 3… », ARC p. 72)
        const titre = t => t.length < 60 && !/[.!?…:;,)]$/.test(t);
        let j = i + 1, vu = 0;
        while (j < finMax && vu < 4) {
          if (estCourant(lignes[j])) { j++; continue; }
          const gj = genre(lignes[j].l);
          if (gj !== 'suite' && !(gj === 'prose' && !titre(lignes[j].l))) break;
          j++; vu++;
        }
        if (/^[A-ZÀ-Þ]/.test(l) && j < finMax && genre(lignes[j].l) === 'section') { out.push(i); continue; }
        pCoupe = lignes[i].p; actif = false; continue;
      }
      out.push(i);
    }
    return out;
  });
}

// ---------------------------------------------------------------------------
// Couverture d'un bloc par une fiche
// ---------------------------------------------------------------------------

/** Flux serré d'un bloc : caractères et ligne d'origine de chacun. */
function flux(lignes, idx) {
  let s = '';
  const ligneDe = [];
  const couvert = [];
  for (const i of idx) {
    const brut = lignes[i].l.replace(/\(\s*[+\-–]+\s*\d+\s*\)/g, ' '); // modificateurs « (+3) » : déduits des valeurs
    const t = serrer(brut);
    // en-tête de section en tête de ligne : couvert d'office (structure de la fiche, pas une valeur)
    const entete = brut.match(/^(?:OPTIONS D.ATTAQUE|ATTAQUES? SPÉCIALES?|ACTIONS? SPÉCIALES?|MAGIE|FIN DU ROUND)\b/);
    const nEntete = entete ? serrer(entete[0]).length : 0;
    s += t;
    for (let k = 0; k < t.length; k++) { ligneDe.push(i); couvert.push(k < nEntete); }
  }
  return { s, ligneDe, couvert };
}

/** Marque la première occurrence de `motif` (chaîne serrée ou RegExp) non encore couverte. */
function couvrir(f, motif) {
  if (!motif || (typeof motif === 'string' && motif.length < 2)) return false;
  const re = typeof motif === 'string' ? new RegExp(motif.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g') : new RegExp(motif.source, 'g');
  let premier = null;
  for (const m of f.s.matchAll(re)) {
    if (!m[0].length) continue;
    const libre = !f.couvert.slice(m.index, m.index + m[0].length).some(Boolean);
    if (libre) { premier = m; break; }
    premier ??= m;
  }
  if (!premier) return false;
  for (let k = premier.index; k < premier.index + premier[0].length; k++) f.couvert[k] = true;
  return true;
}

/**
 * Fragments d'un texte retrouvés dans le flux, dans l'ordre (chacun le plus long possible, 4 caractères au moins) :
 * [{ pos, len }] et mots introuvables. Un texte coupé par une autre colonne ou un saut de page se retrouve en
 * plusieurs morceaux.
 */
function fragments(s, texte) {
  const mots = String(texte).split(/\s+/).map(serrer);
  const trouves = [], manquants = [];
  let i = 0, curseur = 0;
  while (i < mots.length) {
    if (!mots[i]) { i++; continue; }
    // plus long j tel que mots[i..j] figure après le curseur (monotone : recherche dichotomique)
    let bas = i, haut = mots.length - 1, meilleur = -1, pos = -1;
    while (bas <= haut) {
      const mil = (bas + haut) >> 1;
      const p = s.indexOf(mots.slice(i, mil + 1).join(''), curseur);
      if (p >= 0) { meilleur = mil; pos = p; bas = mil + 1; } else haut = mil - 1;
    }
    const morceau = meilleur >= 0 ? mots.slice(i, meilleur + 1).join('') : '';
    if (morceau.length >= 4 || (morceau && meilleur === mots.length - 1 && trouves.length)) {
      pos = s.indexOf(morceau, curseur);
      trouves.push({ pos, len: morceau.length });
      curseur = pos + morceau.length;
      i = meilleur + 1;
    } else { manquants.push(mots[i]); i++; }
  }
  return { trouves, manquants };
}

/** Texte d'un champ : entier, sinon par fragments dans l'ordre (texte coupé par une colonne ou un saut de page). */
function couvrirTexte(f, texte) {
  const s = serrer(texte);
  if (s.length < 2) return true;
  if (couvrir(f, s)) return true;
  const { trouves } = fragments(f.s, texte);
  for (const { pos, len } of trouves) for (let k = pos; k < pos + len; k++) f.couvert[k] = true;
  return trouves.length > 0;
}

const chaines = v => typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(chaines) : v && typeof v === 'object' ? Object.values(v).flatMap(chaines) : [];

/** Textes d'une fiche venus du livre (hors identifiants, nom de livre, type d'attaque). */
function textesDe(c) {
  const out = [c.nom, c.descripteur, ...c.sens, ...c.deplacements, ...c.immunites.degats, ...(c.immunites.autres ?? [])];
  for (const n of String(c.notes ?? '').split(' ; ').filter(Boolean)) out.push(n);
  for (const liste of [c.traits, c.attaquesSpeciales, c.actionsSpeciales, c.finDuRound]) for (const e of liste) out.push(e.nom, e.texte);
  for (const a of c.attaques) {
    out.push(a.nom, a.degats, a.extra20, a.notes, a.texte);
    for (const t of a.talents ?? []) out.push(t.nom, t.texte);
  }
  if (c.magie) for (const s of c.magie.sorts) out.push(s.nom);
  return out.filter(x => typeof x === 'string' && x.trim());
}

const OUTILS = /^(?:sur|jet|dattaque|allonge|distance|dommages|causes|par|des|les|aux|avec|plus|et|ou|de|du|la|le|l|d|un|une|en|a|au|melee|portee|avantages?|desavantages?|immunites?|degats|optionsdattaque|attaquesspeciales|actionsspeciales|actionspeciale|attaquespeciale|magie|finduround|sens|\d)+$/;
const LIBELLES = { force: 'force', agilite: 'agilite', intellect: '(?:intellect|intelligence)', volonte: 'volonte' };

function couvrirFiche(f, c) {
  // entrées « Nom. texte » d'un seul tenant (le nom reste attaché à son texte), puis les textes longs du
  // plus long au plus court, puis les valeurs chiffrées, puis les textes courts (un nom court ne doit pas
  // prendre la place d'un texte ou d'un libellé)
  const entrees = [c.traits, c.attaquesSpeciales, c.actionsSpeciales, c.finDuRound, ...c.attaques.map(a => a.talents ?? [])].flat();
  for (const e of entrees) couvrir(f, serrer(`${e.nom} ${e.texte}`));
  const sorts = c.magie ? c.magie.sorts.map(s => `${s.nom} ${s.utilisations}`) : [];
  const textes = [...textesDe(c), ...sorts].sort((a, b) => serrer(b).length - serrer(a).length);
  // note « Libellé : texte imprimé » (« Folie : 1d6 + 1 », « Marque du chasseur (suite) : au maximum… ») : le texte sans
  // son libellé est cherché d'un seul tenant avant tout découpage en fragments
  const couvrirUnTexte = t => {
    const sansPrefixe = t.replace(/^[^:]{2,30} : /, '');
    if (couvrir(f, serrer(t))) return;
    if (sansPrefixe !== t && couvrir(f, serrer(sansPrefixe))) return;
    if (/^Puissance /.test(t) && couvrirTexte(f, t.replace(/^Puissance /, ''))) return; // « Puissance 5 (6 avec l’Œil…) » → note « Puissance 6 avec… »
    couvrirTexte(f, sansPrefixe);
  };
  for (const t of textes.filter(t => serrer(t).length >= 12)) couvrirUnTexte(t);
  couvrirValeurs(f, c);
  for (const t of textes.filter(t => serrer(t).length < 12)) couvrirUnTexte(t);
}

function couvrirValeurs(f, c) {
  // nom (capitales) et valeurs chiffrées avec leur libellé
  couvrir(f, serrer(c.nom));
  if (c.difficulte !== null) couvrir(f, `difficulte${c.difficulte}`);
  couvrir(f, `degabarit${serrer(c.gabarit)}`) || couvrir(f, `gabarit${serrer(c.gabarit)}`);
  if (c.effroi) couvrir(f, /terrifiante?|effrayante?/);
  couvrir(f, c.perception !== null ? `perception${c.perception}` : /perception(?![0-9])/);
  couvrir(f, c.defense !== null ? `defense${c.defense}` : /defense(?![0-9])/);
  if (c.sante !== null) couvrir(f, `sante${c.sante}`);
  else couvrir(f, /sante(?![0-9])/);
  for (const k of ['folie', 'corruption']) {
    if (c[k] !== null) couvrir(f, `${k}${c[k]}`);
    else couvrir(f, new RegExp(`${k}(?![0-9])`));
  }
  for (const [k, lib] of Object.entries(LIBELLES)) {
    const v = c.attributs[k];
    couvrir(f, v === null ? new RegExp(`${lib}(?![0-9])`) : new RegExp(`${lib}${v}(?![0-9])`));
  }
  couvrir(f, c.vitesse !== null ? new RegExp(`(?:vitesse|speed)${c.vitesse}`) : /vitesse(?![0-9])/);
  if (c.armure) couvrir(f, serrer(c.armure).replace(/s$/, ''));
  if (c.bouclier) couvrir(f, c.bouclier === 2 ? 'grandbouclier' : 'petitbouclier') || couvrir(f, 'bouclier');
  for (const a of c.immunites.afflictions) couvrir(f, serrer(a));
  // Puissance et traditions à leur place : juste avant la première tradition, juste avant leur premier sort
  // (chaînes serrées : lettres et chiffres seuls, rien à échapper dans les RegExp)
  const premiere = serrer(c.magie?.sorts[0]?.tradition ?? '');
  if (c.magie?.puissance != null) couvrir(f, new RegExp(`puissance${c.magie.puissance}(?=${premiere})`)) || couvrir(f, `puissance${c.magie.puissance}`);
  if (c.magie) for (const t of new Set(c.magie.sorts.map(s => s.tradition))) {
    const sort = serrer(c.magie.sorts.find(s => s.tradition === t).nom);
    couvrir(f, new RegExp(`${serrer(t ?? '')}(?=${sort})`)) || couvrir(f, serrer(t ?? ''));
  }
  for (const a of c.attaques) if (a.portee) couvrir(f, serrer(a.portee));
}

/** Restes non couverts d'un bloc, par ligne : [{ i, reste }]. */
function restes(f) {
  const out = new Map();
  let k = 0;
  while (k < f.s.length) {
    if (f.couvert[k]) { k++; continue; }
    let j = k;
    while (j < f.s.length && !f.couvert[j] && f.ligneDe[j] === f.ligneDe[k]) j++;
    const run = f.s.slice(k, j);
    if (run.length >= 3 && !OUTILS.test(run)) {
      const i = f.ligneDe[k];
      out.set(i, [...(out.get(i) ?? []), run]);
    }
    k = j;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Analyse (une fois pour tous les tests)
// ---------------------------------------------------------------------------

function analyser() {
  const nonCouvertes = [];
  const venuesDAilleurs = [];
  const exclusionsUtilisees = new Set();
  const fichesSansBloc = [];
  const rattachementsMorts = [];
  const textesHorsBloc = [];
  for (const code of CODES) {
    if (!DONNEES[code].length) continue;
    const livre = lireLivre(code);
    const idxBlocs = lignesDesBlocs(livre);
    // rattachements (pages à deux colonnes) : les lignes passent du bloc où elles sont imprimées à la fiche nommée
    for (const r of RATTACHEMENTS.filter(x => x.cle.startsWith(`${code} `))) {
      const [, de, a] = r.cle.match(/l\. (\d+)(?:-(\d+))?$/).map(Number);
      const vers = livre.blocs.findIndex(b => cle(b.nomCapitales) === cle(r.vers) && b.pagePdf - LIVRES[code].decalage === r.page);
      const dansPlage = i => livre.lignes[i].n >= de && livre.lignes[i].n <= (a || de);
      idxBlocs.forEach((idx, k) => { idxBlocs[k] = idx.filter(i => !dansPlage(i)); });
      // lignes de la plage (dans un bloc ou hors de tout bloc, après la prose d'une colonne), titres courants exclus
      const deplacees = livre.lignes.map((x, i) => i).filter(i => dansPlage(i) && !livre.courants.has(`${livre.lignes[i].p}|${livre.lignes[i].l}`));
      if (vers < 0 || !deplacees.length) { rattachementsMorts.push(r.cle); continue; }
      idxBlocs[vers] = [...new Set([...idxBlocs[vers], ...deplacees])].sort((x, y) => x - y); // ordre de lecture du livre
    }
    const fluxBlocs = idxBlocs.map(idx => flux(livre.lignes, idx));
    const decalage = LIVRES[code].decalage;
    const ficheDe = livre.blocs.map(b => DONNEES[code].find(c => cle(c.nom) === cle(b.nomCapitales) && c.source.page === b.pagePdf - decalage));
    livre.blocs.forEach((b, k) => {
      const c = ficheDe[k];
      if (!c) { fichesSansBloc.push(`${code} ${b.nomCapitales} p. ${b.pagePdf - decalage}`); return; }
      const f = fluxBlocs[k];
      couvrirFiche(f, c);
      if (process.env.COUV_BLOC === `${code}|${cle(c.nom)}`) { // diagnostic : lignes du bloc, reste non couvert
        for (const i of idxBlocs[k]) console.error(livre.lignes[i].n, livre.lignes[i].l.slice(0, 100), '→', [...f.s].filter((_, x) => f.ligneDe[x] === i && !f.couvert[x]).join(''));
      }
      for (const [i, morceaux] of restes(f)) {
        const x = livre.lignes[i];
        const id = `${code} l. ${x.n}`;
        const ex = EXCLUSIONS.find(e => {
          const m = e.cle.match(/^(\S+) l\. (\d+)(?:-(\d+))?$/);
          if (!m || m[1] !== code) return false;
          const de = Number(m[2]), a = Number(m[3] ?? m[2]);
          if (x.n < de || x.n > a) return false;
          return x.n > de || x.l.replace(/\x08/g, ' ').startsWith(e.debut);
        });
        if (ex) { exclusionsUtilisees.add(ex.cle); continue; }
        nonCouvertes.push(`${code} ${c.nom} p. ${c.source.page} — ${id} (PDF ${x.p}) : « ${x.l.slice(0, 90)} » — reste : ${morceaux.join(' | ').slice(0, 120)}`);
      }
      // texte en trop : une entrée commencée dans son bloc doit s'y retrouver entière (au besoin en fragments) ; une
      // entrée imprimée tout entière ailleurs (deux colonnes, rattachée par l'extracteur) relève du contrôle suivant
      for (const e of [c.traits, c.attaquesSpeciales, c.actionsSpeciales, c.finDuRound, ...c.attaques.map(a => a.talents ?? [])].flat()) {
        const debutDansBloc = f.s.includes(serrer(`${e.nom} ${String(e.texte).split(/\s+/).slice(0, 5).join(' ')}`));
        const { manquants } = fragments(f.s, `${e.nom} ${e.texte}`);
        if (debutDansBloc && manquants.join('').length >= 6) textesHorsBloc.push(`${code} ${c.nom} p. ${c.source.page} : « ${e.nom} » — hors du bloc : ${manquants.join(' ').slice(0, 120)}`);
      }
      // textes de la fiche absents de son bloc mais présents dans le bloc d'une autre fiche
      for (const t of textesDe(c)) {
        const s = serrer(t);
        if (s.length < 25 || fluxBlocs[k].s.includes(s)) continue;
        // blocs voisins seulement (deux fiches éloignées peuvent partager un texte générique, ex. « Troupe »)
        const autre = fluxBlocs.findIndex((g, k2) => k2 !== k && Math.abs(k2 - k) <= 2 && g.s.includes(s));
        if (autre >= 0) venuesDAilleurs.push(`${code} ${c.nom} p. ${c.source.page} : « ${t.slice(0, 70)} » vient du bloc de ${livre.blocs[autre].nomCapitales} p. ${livre.blocs[autre].pagePdf - decalage}`);
      }
    });
  }
  return { nonCouvertes, venuesDAilleurs, textesHorsBloc, exclusionsUtilisees, fichesSansBloc, rattachementsMorts };
}

const R = SKIP ? null : analyser();
if (R && process.env.COUV_SORTIE) writeFileSync(process.env.COUV_SORTIE, [...R.nonCouvertes, '', ...R.venuesDAilleurs, '', ...R.textesHorsBloc].join('\n'), 'utf8'); // diagnostic

test('chaque fiche des suppléments a son bloc de statistiques dans le livre', { skip: SKIP }, () => {
  assert.deepEqual(R.fichesSansBloc, []);
});

test('chaque ligne du bloc de statistiques du livre se retrouve dans un champ de sa fiche (ou est exclue, raison citée)', { skip: SKIP }, () => {
  assert.deepEqual(R.nonCouvertes, [], `${R.nonCouvertes.length} ligne(s) non couverte(s)`);
});

test('chaque entrée d’une fiche (nom et texte) se retrouve dans son bloc : pas de texte en trop', { skip: SKIP }, () => {
  assert.deepEqual(R.textesHorsBloc, [], `${R.textesHorsBloc.length} entrée(s) avec du texte hors de leur bloc`);
});

test('aucun texte d’une fiche ne vient du bloc d’une autre fiche', { skip: SKIP }, () => {
  assert.deepEqual(R.venuesDAilleurs, [], `${R.venuesDAilleurs.length} texte(s) venu(s) d’un autre bloc`);
});

test('listes d’exclusions et de rattachements courtes, justifiées, sans entrée morte', { skip: SKIP }, () => {
  assert.ok(EXCLUSIONS.length + RATTACHEMENTS.length <= 40, `${EXCLUSIONS.length} exclusions + ${RATTACHEMENTS.length} rattachements : trop pour une liste courte`);
  for (const e of EXCLUSIONS) assert.ok(e.cle && e.debut && e.raison && e.raison.length >= 20, `exclusion mal formée : ${JSON.stringify(e)}`);
  for (const r of RATTACHEMENTS) assert.ok(r.cle && r.vers && r.page && r.raison && r.raison.length >= 20, `rattachement mal formé : ${JSON.stringify(r)}`);
  assert.deepEqual(EXCLUSIONS.map(e => e.cle).filter(k => !R.exclusionsUtilisees.has(k)), [], 'exclusions qui ne servent plus');
  assert.deepEqual(R.rattachementsMorts, [], 'rattachements sans ligne ou sans fiche');
});
