// Corrections du bestiaire des suppléments de L'Ombre du Seigneur Démon après contre-vérification
// des fiches contre le texte des livres (VERDICT de ombre-o5e-verif-a/-b, puis verif-o5e-c) : un cas par écart
// confirmé, la valeur attendue a été lue dans le livre (page imprimée en commentaire du cas).
// Le livre fait foi. Tests écrits avant le code (Claude).
//
// Comme bestiaire-supplements.test.js : en attente si le texte des livres est absent
// (variable OMBRE_LIVRES, sinon tmp/ombre/livres-brut du dépôt).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const SKIP = !existsSync(CORPUS) && 'texte des livres absent (tmp/ombre)';

const CODES = ['CMP', 'AT2', 'ARC', 'SEC', 'ATL'];
const DONNEES = {};
for (const code of CODES) {
  DONNEES[code] = (await import(`../../../ombre/donnees/bestiaire-${code.toLowerCase()}.js`))[`BESTIAIRE_${code}`];
}

/** Nom comparé à l'inventaire : capitales, apostrophe typographique, tirets normalisés en « - »
 *  (convention de l'extracteur), espaces simples. */
const cle = s => String(s).normalize('NFC').replace(/['‘]/g, '’').replace(/[‐‑–—]/g, '-').replace(/\s+/g, ' ').trim().toUpperCase();
const fiche = (code, nomCapitales, page) =>
  DONNEES[code].find(c => cle(c.nom) === cle(nomCapitales) && (page === undefined || c.source?.page === page));
const noms = l => (l ?? []).map(x => x.nom);
/** Attaque attendue : [nom, type, portee, bonus, avantages, degats, extra20, allonge, talents]. */
const A = (nom, type, portee, bonus, avantages, degats, { extra20 = null, allonge = 0, talents = [] } = {}) =>
  [nom, type, portee, bonus, avantages, degats, extra20, allonge, talents];
const attaquesDe = c => c.attaques.map(a => A(a.nom, a.type, a.portee, a.bonus, a.avantages, a.degats,
  { extra20: a.extra20 ?? null, allonge: a.allonge ?? 0, talents: (a.talents ?? []).map(t => t.nom) }));

// ---------------------------------------------------------------------------
// CMP — Compagnon du Seigneur Démon (OSD_05)
// ---------------------------------------------------------------------------

test('CMP p. 49 : Âme en Peine — stats collées « Santé 100 Force —, Agilité 16… », attaque « avec 2 avantages contre l’Agilité de la cible » + talent Flagellation mentale',
  { skip: SKIP }, () => {
    const c = fiche('CMP', 'ÂME EN PEINE', 49);
    assert.ok(c, 'Âme en Peine p. 49 absente');
    // OSD_05…txt l. 3049 (PDF 51) : « Défense 20 ; Santé 100 Force —, Agilité 16 (+6), Intellect 12 (+2), Volonté 15 (+5) Vitesse 18 »
    assert.deepEqual(c.attributs, { force: null, agilite: 16, intellect: 12, volonte: 15 }, 'attributs');
    // OSD_05…txt l. 3059-3060 (PDF 51) : « Toucher (mêlée) +6 avec 2 avantages contre l’Agilité de la cible (5d6 et Flagellation mentale) » + « Flagellation mentale. … »
    assert.deepEqual(attaquesDe(c), [
      A('Toucher', 'melee', null, 6, 2, '5d6 et Flagellation mentale', { talents: ['Flagellation mentale'] })
    ], 'attaques');
  });

test('CMP p. 49 : Arachné — attaque « Crochets (forme d’araignée uniquement) (mêlée) +3 avec 1 avantage (1d6 plus Poison) » (deux parenthèses avant le bonus)',
  { skip: SKIP }, () => {
    const c = fiche('CMP', 'ARACHNÉ', 49);
    assert.ok(c, 'Arachné p. 49 absente');
    // OSD_05…txt l. 3085 (PDF 51)
    assert.deepEqual(attaquesDe(c).map(a => a.slice(0, 6)), [
      ['Lance empoisonnée', 'melee', null, 3, 1, '1d6 plus Poison'],
      ['Crochets', 'melee', null, 3, 1, '1d6 plus Poison']
    ], 'attaques');
    assert.ok(c.attaques.some(a => (a.talents ?? []).some(t => t.nom === 'Poison')), 'talent Poison rattaché à une attaque qui le cite');
  });

test('CMP p. 49-50 : Assassin arachnoïde / Bestia — OPTIONS D’ATTAQUE et ACTIONS SPÉCIALES du bestia imprimées en haut de la page suivante (PDF 52)',
  { skip: SKIP }, () => {
    const assassin = fiche('CMP', 'ASSASSIN ARACHNOÏDE', 49);
    const bestia = fiche('CMP', 'BESTIA', 50);
    assert.ok(assassin && bestia, 'fiches absentes');
    // OSD_05…txt l. 3114 (PDF 51) : « OPTIONS D’ATTAQUE Crochets (mêlée) +3 (1d3) »
    assert.deepEqual(attaquesDe(assassin), [A('Crochets', 'melee', null, 3, 0, '1d3')], 'attaques de l’assassin');
    assert.deepEqual(noms(assassin.actionsSpeciales), [], 'actions spéciales de l’assassin');
    // OSD_05…txt l. 3122-3127 (PDF 52) : « Griffes (mêlée) +5 avec 1 avantage (1d6) Morsure (mêlée) +5 avec 1 avantage (3d6) Pierre (courte) +5 (1d6 + 3) Démembrement. Le bestia attaque deux fois… » + « Saut prodigieux. … »
    assert.deepEqual(attaquesDe(bestia), [
      A('Griffes', 'melee', null, 5, 1, '1d6'),
      A('Morsure', 'melee', null, 5, 1, '3d6'),
      A('Pierre', 'distance', 'courte', 5, 0, '1d6 + 3', { talents: ['Démembrement'] })
    ], 'attaques du bestia');
    assert.deepEqual(noms(bestia.actionsSpeciales), ['Saut prodigieux'], 'actions spéciales du bestia');
  });

test('CMP p. 51 : Centaure / Brute visqueuse — options du centaure imprimées en haut de la page suivante (PDF 54), « Arc long (longue) »',
  { skip: SKIP }, () => {
    const centaure = fiche('CMP', 'CENTAURE', 51);
    const brute = fiche('CMP', 'BRUTE VISQUEUSE', 51);
    assert.ok(centaure && brute, 'fiches absentes');
    // OSD_05…txt l. 3205-3213 (PDF 54) : « Lance (mêlée) +3 (1d6) Sabots (mêlée) +3 (1d6) Arc long (longue) +2 (1d6 + 1) », « Frappe et coups de sabot. Le centaure… », « Piétiner. Le centaure… », « Galop. Le centaure… »
    assert.deepEqual(attaquesDe(centaure), [
      A('Lance', 'melee', null, 3, 0, '1d6'),
      A('Sabots', 'melee', null, 3, 0, '1d6'),
      A('Arc long', 'distance', 'longue', 2, 0, '1d6 + 1')
    ], 'attaques du centaure');
    assert.deepEqual(noms(centaure.attaquesSpeciales), ['Frappe et coups de sabot', 'Piétiner'], 'attaques spéciales du centaure');
    assert.deepEqual(noms(centaure.actionsSpeciales), ['Galop'], 'actions spéciales du centaure');
    // OSD_05…txt l. 3201 (PDF 53) : « OPTIONS D’ATTAQUE Poing (mêlée) +8 avec 1 avantage (3d6) »
    assert.deepEqual(attaquesDe(brute), [A('Poing', 'melee', null, 8, 1, '3d6')], 'attaques de la brute visqueuse');
    assert.deepEqual(noms(brute.attaquesSpeciales), ['Attaque frénétique'], 'attaques spéciales de la brute visqueuse');
    assert.deepEqual(noms(brute.actionsSpeciales), [], 'actions spéciales de la brute visqueuse');
    assert.deepEqual(noms(brute.finDuRound), ['Projection de pollen'], 'fin du round de la brute visqueuse');
  });

test('CMP p. 52 : Roc — attaque « Bec (mêlée) +9 avec 1 avantage plus 2 avantages si la cible est saisie (6d6) »',
  { skip: SKIP }, () => {
    const c = fiche('CMP', 'ROC', 52);
    assert.ok(c, 'Roc p. 52 absent');
    // OSD_05…txt l. 3255-3256 (PDF 54)
    assert.deepEqual(attaquesDe(c), [
      A('Serres', 'melee', null, 9, 3, '4d6', { extra20: 'la cible est saisie' }),
      A('Bec', 'melee', null, 9, 1, '6d6')
    ], 'attaques');
  });

test('CMP p. 131 : Croc-sombre — la prose descriptive (« Croc-Sombre mesure presque 2,7 m et pèse 300 kg. … ») n’est pas une action spéciale',
  { skip: SKIP }, () => {
    const c = fiche('CMP', 'CROC‑SOMBRE', 131);
    assert.ok(c, 'Croc-sombre p. 131 absent');
    // OSD_05…txt l. 6560-6561 (PDF 133) : prose après « Reprendre votre souffle. … »
    assert.deepEqual(noms(c.actionsSpeciales), ['Reprendre votre souffle'], 'actions spéciales');
  });

test('CMP p. 171 : Calamar cracheur — « plus 1 avantage », « (mêlée, allonge +2) », « plus Saisie déchirante sur un jet d’attaque de 20+ », entrée « Saisie déchirante » non scindée',
  { skip: SKIP }, () => {
    const c = fiche('CMP', 'CALAMAR CRACHEUR', 171);
    assert.ok(c, 'Calamar cracheur p. 171 absent');
    // OSD_05…txt l. 7741-7746 (PDF 173)
    assert.deepEqual(attaquesDe(c), [
      A('Bec', 'melee', null, 5, 1, '2d6 + 2'),
      A('Tentacule crochu', 'melee', null, 5, 1, '1d6 + 2', { allonge: 2, extra20: 'Saisie déchirante' })
    ], 'attaques');
    assert.deepEqual(noms(c.attaquesSpeciales), ['Saisie déchirante'], 'attaques spéciales');
    assert.equal(c.attaquesSpeciales[0].texte,
      'La cible est saisie. Si elle est déjà ainsi saisie, elle subit 1d6 + 2 dégâts supplémentaires.',
      'texte de Saisie déchirante');
  });

// ---------------------------------------------------------------------------
// AT2 — Atlas du Seigneur Démon vol. 2 (OSD_07)
// ---------------------------------------------------------------------------

test('AT2 p. 128 : Sombre Dame — « DIFFICULTÉ 1 000 » lue 1000 (espace entre chiffres imprimée)',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'SOMBRE DAME', 128);
    assert.ok(c, 'Sombre Dame p. 128 absente');
    // OSD_07…txt l. 5074 (PDF 130) : « DIFFICULTÉ 1 000 »
    assert.equal(c.difficulte, 1000, 'difficulté');
  });

test('AT2 p. 128 : Sombre Dame — fin du round « Éminence froide » (point collé « froide.Tant ») et « Récupération épique » imprimées en haut de la page suivante (PDF 131)',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'SOMBRE DAME', 128);
    assert.ok(c, 'Sombre Dame p. 128 absente');
    // OSD_07…txt l. 5115-5117 (PDF 131) : « FIN DU ROUND / Éminence froide.Tant que… / Récupération épique. … »
    assert.deepEqual(noms(c.finDuRound), ['Éminence froide', 'Récupération épique'], 'fin du round');
    assert.equal(c.finDuRound[1].texte, 'La Sombre Dame se débarrasse d’une affliction l’affectant.', 'texte de Récupération épique');
  });

test('AT2 p. 28 : Doigt de la Main Noire — « Rapière (mêlée) +3 (Agilité) (1d6 + 1 plus Poison) », Long couteau, Arbalète (portée longue) + talent Poison',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'DOIGT DE LA MAIN NOIRE', 28);
    assert.ok(c, 'Doigt de la Main Noire p. 28 absent');
    // OSD_07…txt l. 1274-1277 (PDF 30) : « Rapière (mêlée) +3 (Agilité) (1d6 + 1 plus Poison) / Long couteau (mêlée) +3 (Agilité) (1d6 plus Poison) / Arbalète (portée longue) +3 (Agilité) (2d6 plus Poison) / Poison. … »
    assert.deepEqual(attaquesDe(c), [
      A('Rapière', 'melee', null, 3, 0, '1d6 + 1 plus Poison', { talents: ['Poison'] }),
      A('Long couteau', 'melee', null, 3, 0, '1d6 plus Poison'),
      A('Arbalète', 'distance', 'longue', 3, 0, '2d6 plus Poison')
    ], 'attaques');
  });

test('AT2 p. 79 : La Matrone — attaque Scalpel après la liste numérotée de Suture, « Double Attaque La Matrone effectue… » (point oublié après le nom) + Extraction d’organe',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'LA MATRONE', 79);
    assert.ok(c, 'La Matrone p. 79 absente');
    // OSD_07…txt l. 3300-3310 (PDF 81) : « Fil et aiguille (mêlée) +4 avec 2 avantages (1d6 plus Suture) », « Suture. … 1. La cible est assourdie. 2. … 1. … », « Scalpel (mêlée) +4 avec 2 avantages (3d6) », « Double Attaque La Matrone effectue… », « Extraction d’organe. … »
    assert.deepEqual(attaquesDe(c), [
      A('Fil et aiguille', 'melee', null, 4, 2, '1d6 plus Suture', { talents: ['Suture'] }),
      A('Scalpel', 'melee', null, 4, 2, '3d6')
    ], 'attaques');
    assert.deepEqual(noms(c.attaquesSpeciales), ['Double Attaque', 'Extraction d’organe'], 'attaques spéciales');
  });

test('AT2 p. 133 : Rose Noire — fin du round « Brûlée par le soleil Rose Noire subit… » (point oublié après le nom)',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'ROSE NOIRE', 133);
    assert.ok(c, 'Rose Noire p. 133 absente');
    // OSD_07…txt l. 5316-5317 (PDF 135) : « FIN DU ROUND / Brûlée par le soleil Rose Noire subit 2d6 dégâts… »
    assert.deepEqual(noms(c.finDuRound), ['Brûlée par le soleil'], 'fin du round');
    assert.deepEqual(noms(c.traits), ['Apparence humaine', 'Peur des divinités', 'Résistance', 'Vulnérabilité céleste'], 'traits');
  });

test('AT2 p. 132 : Le Non-Né garde ses entrées (« Flamme corruptrice » après l’attaque, rien déplacé chez Rose Noire)',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'LE NON-NÉ', 132);
    assert.ok(c, 'Le Non-Né p. 132 absent');
    // OSD_07…txt l. 5253-5260 (PDF 134)
    assert.deepEqual(noms(c.attaquesSpeciales), ['Double attaque'], 'attaques spéciales');
    assert.deepEqual(noms(c.actionsSpeciales), ['Défense arcanique'], 'actions spéciales');
  });

// ---------------------------------------------------------------------------
// ARC — Arcanes du Seigneur Démon (OSD_08)
// ---------------------------------------------------------------------------

test('ARC p. 109 : Prince Démon — « DIFFICULTÉ 1 000 » et « Santé 1 000 » lues 1000', { skip: SKIP }, () => {
  const c = fiche('ARC', 'PRINCE DÉMON', 109);
  assert.ok(c, 'Prince Démon p. 109 absent');
  // OSD_08…txt l. 5601 et 5607 (PDF 112)
  assert.equal(c.difficulte, 1000, 'difficulté');
  assert.equal(c.sante, 1000, 'santé');
});

test('ARC p. 30, 34, 35 : Géant des Montagnes, Dragon Ancestral, Kraken — « DIFFICULTÉ 1 000 » lue 1000', { skip: SKIP }, () => {
  // OSD_08…txt l. 1276 (Géant, PDF 33), Dragon ancestral et Kraken (PDF 37-38) : « DIFFICULTÉ 1 000 »
  for (const [nom, page] of [['GÉANT DES MONTAGNES', 30], ['DRAGON ANCESTRAL', 34], ['KRAKEN', 35]]) {
    const c = fiche('ARC', nom, page);
    assert.ok(c, `${nom} p. ${page} absent`);
    assert.equal(c.difficulte, 1000, `difficulté de ${nom}`);
  }
});

test('ARC p. 30-31 : Génie des Glaces — traits, Poing et Présence réfrigérante imprimés en haut de la page suivante, pas chez le Géant',
  { skip: SKIP }, () => {
    const g = fiche('ARC', 'GÉANT DES MONTAGNES', 30);
    const c = fiche('ARC', 'GÉNIE DES GLACES', 31);
    assert.ok(g && c, 'Géant p. 30 ou Génie p. 31 absent');
    // OSD_08…txt l. 1314-1320 (PDF 33) : « Puissance de l’eau. … / Arpenteur des glaces. … / Vulnérabilité au feu. … /
    // OPTIONS D’ATTAQUE / Poing (mêlée) +7 (6d6) ; … / FIN DU ROUND Présence réfrigérante. … » ; l. 1346 : « Glace résistance. … »
    assert.deepEqual(noms(g.finDuRound), [], 'fin du round du Géant');
    assert.deepEqual(noms(c.traits), ['Glace résistance', 'Puissance de l’eau', 'Arpenteur des glaces', 'Vulnérabilité au feu'], 'traits du Génie');
    assert.deepEqual(attaquesDe(c).map(a => a.slice(0, 6)), [['Poing', 'melee', null, 7, 0, '6d6']], 'attaques du Génie');
    assert.deepEqual(noms(c.finDuRound), ['Présence réfrigérante'], 'fin du round du Génie');
  });

test('ARC p. 35-36 : Lindorm — Crochets + Eitr ; Évasion sinueuse et Crochets foudroyants (imprimées sous le Ver blanc, elles nomment le lindorm)',
  { skip: SKIP }, () => {
    const c = fiche('ARC', 'LINDORM', 35);
    const v = fiche('ARC', 'VER BLANC', 36);
    assert.ok(c && v, 'Lindorm p. 35 ou Ver blanc p. 36 absent');
    // OSD_08…txt l. 1632-1633 (PDF 37) : « Crochets (mêlée) +8 avec 1 avantage, ou 2 avantages contre une cible saisie (4d6 plus Eitr) »
    assert.deepEqual(attaquesDe(c).map(a => a.slice(0, 6).concat([a[8]])), [['Crochets', 'melee', null, 8, 1, '4d6 plus Eitr', ['Eitr']]], 'attaques');
    // l. 1671-1672 (PDF 38)
    assert.deepEqual(noms(c.actionsSpeciales), ['Évasion sinueuse', 'Crochets foudroyants'], 'actions spéciales du Lindorm');
    assert.deepEqual(noms(v.actionsSpeciales), [], 'actions spéciales du Ver blanc');
  });

test('ARC p. 141-142 : Desséché garde Dessécher (nom commençant par celui de la créature) ; Esseulé reçoit ses attaques, Diable de poussière les perd',
  { skip: SKIP }, () => {
    const d = fiche('ARC', 'DESSÉCHÉ', 141);
    const e = fiche('ARC', 'ESSEULÉ', 142);
    const p = fiche('ARC', 'DIABLE DE POUSSIÈRE', 142);
    assert.ok(d && e && p, 'fiche absente');
    // OSD_08…txt l. 7542-7543 (PDF 144) : « ATTAQUES SPÉCIALES / Dessécher. Le desséché fait… »
    assert.deepEqual(noms(d.attaquesSpeciales), ['Dessécher'], 'attaques spéciales du Desséché');
    // l. 7595-7600 : « Bâton (mêlée) +4 avec 1 avantage (2d6+1) / Griffes (mêlée) +4 avec 1 avantage (1d6+1) / ATTAQUES SPÉCIALES / Sceau de mort. … / Lamentation. … »
    assert.deepEqual(attaquesDe(e), [A('Bâton', 'melee', null, 4, 1, '2d6+1'), A('Griffes', 'melee', null, 4, 1, '1d6+1')], 'attaques de l’Esseulé');
    assert.deepEqual(noms(e.attaquesSpeciales), ['Sceau de mort', 'Lamentation'], 'attaques spéciales de l’Esseulé');
    assert.ok(e.attaquesSpeciales[1].texte.startsWith('L’esseulé hurle.'), 'texte de Lamentation');
    assert.deepEqual(noms(p.attaquesSpeciales), [], 'attaques spéciales du Diable de poussière');
  });

test('ARC p. 38 : Jotun — « OPTIONS D’ATTAQUE Hache de bataille… Grand bouclier… » imprimée sous l’Enfant de l’hiver',
  { skip: SKIP }, () => {
    const c = fiche('ARC', 'JOTUN', 38);
    assert.ok(c, 'Jotun p. 38 absent');
    // OSD_08…txt l. 1807 (PDF 40) : « OPTIONS D’ATTAQUE Hache de bataille (mêlée) +4 avec 1 avantage (2d6 + 2) Grand bouclier (mêlée) +4 avec 1 avantage (1d6) »
    assert.deepEqual(attaquesDe(c), [A('Hache de bataille', 'melee', null, 4, 1, '2d6 + 2'), A('Grand bouclier', 'melee', null, 4, 1, '1d6')], 'attaques');
    assert.deepEqual(noms(c.actionsSpeciales), ['Reprendre votre souffle'], 'actions spéciales');
    const e = fiche('ARC', 'ENFANT DE L’HIVER', 38);
    assert.deepEqual(noms(e.attaques), ['Lance', 'Chat à neuf queues'], 'attaques de l’Enfant de l’hiver');
  });

test('ARC p. 88 : Guerrier Fomore — Lance +3 et Combat en meute ; Troupe de Fomores — Troupe, Dispersion, Lance +2, Submersion',
  { skip: SKIP }, () => {
    const g = fiche('ARC', 'GUERRIER FOMORE', 88);
    const t = fiche('ARC', 'TROUPE DE FOMORES', 88);
    assert.ok(g && t, 'fiche absente');
    // OSD_08…txt l. 3909-3910 (PDF 90) : « Lance (mêlée) +3 avec 2 avantages (1d6+2) Combat en meute. Quand un fomore… »
    assert.deepEqual(attaquesDe(g), [A('Lance', 'melee', null, 3, 2, '1d6+2', { talents: ['Combat en meute'] })], 'attaques du Guerrier');
    // l. 3867-3872 : « Troupe. … / Dispersion. … / OPTIONS D’ATTAQUE / Lance (mêlée) +2 avec 3 avantages (3d6 ou 1d6 si le fomore est blessé) / FIN DU ROUND / Submersion. … »
    assert.deepEqual(noms(t.traits), ['Troupe', 'Dispersion'], 'traits de la Troupe');
    assert.deepEqual(attaquesDe(t), [A('Lance', 'melee', null, 2, 3, '3d6 ou 1d6 si le fomore est blessé')], 'attaques de la Troupe');
    assert.deepEqual(noms(t.finDuRound), ['Submersion'], 'fin du round de la Troupe');
  });

test('ARC p. 33 : Glacé — la Griffe garde « Geler » seul talent ; « Hybride » et « Bête avec des traits humains » viennent de la table « d6 Forme » imprimée au milieu de la fiche',
  { skip: SKIP }, () => {
    const c = fiche('ARC', 'GLACÉ', 33);
    assert.ok(c, 'Glacé p. 33 absent');
    // OSD_08…txt l. 1405 (PDF 35) : « Griffe (mêlée) +3 avec 1 avantage, ou 2 avantages contre une cible effrayée (2d6 plus Geler) » ;
    // la table « d6 Forme » (l. 1399) est imprimée en deux colonnes au milieu de la fiche : ses entrées
    // « Hybride. … » (l. 1411) et « Bête avec des traits humains. … » (l. 1413) ne sont pas des talents de la fiche
    assert.deepEqual(attaquesDe(c), [
      A('Griffe', 'melee', null, 3, 1, '2d6 plus Geler', { talents: ['Geler'] })
    ], 'attaques');
  });

// ---------------------------------------------------------------------------
// SEC — Secrets du Seigneur Démon (OSD_03)
// ---------------------------------------------------------------------------

test('SEC p. 175 : Faucheuse — « Faux (mêlée) +10 (Force) avec 1 avantage (3d6 + 6 plus Dévastation de l’âme) »', { skip: SKIP }, () => {
  const c = fiche('SEC', 'FAUCHEUSE', 175);
  assert.ok(c, 'Faucheuse p. 175 absente');
  // OSD_03…txt l. 8226-8227
  assert.deepEqual(attaquesDe(c), [A('Faux', 'melee', null, 10, 1, '3d6 + 6 plus Dévastation de l’âme', { talents: ['Dévastation de l’âme'] })], 'attaques');
});

test('SEC p. 127 : Éfrit — traits et Épée enflammée imprimés sous le Porcéen ; le Porcéen garde sa Lance sans les traits de l’Éfrit',
  { skip: SKIP }, () => {
    const e = fiche('SEC', 'ÉFRIT', 127);
    const p = fiche('SEC', 'PORCÉEN', 127);
    assert.ok(e && p, 'fiche absente');
    // OSD_03…txt l. 5843 : « OPTIONS D’ATTAQUE Lance (mêlée) +1 (1d6) » (Porcéen)
    assert.deepEqual(attaquesDe(p), [A('Lance', 'melee', null, 1, 0, '1d6')], 'attaques du Porcéen');
    // l. 5846-5852 : « Accorder des souhaits. … / Aura enflammée. … / Vulnérabilité au fer. … / OPTIONS D’ATTAQUE Épée enflammée
    // (mêlée) +7 avec 1 avantage (3d6 + 1 plus / 2d6 du feu) / ATTAQUES SPÉCIALES Double attaque. … Feux de l’Enfer. … » ; l. 5869 : Défense contre les sorts
    assert.deepEqual(noms(e.traits), ['Défense contre les sorts', 'Accorder des souhaits', 'Aura enflammée', 'Vulnérabilité au fer'], 'traits de l’Éfrit');
    assert.deepEqual(attaquesDe(e), [A('Épée enflammée', 'melee', null, 7, 1, '3d6 + 1 plus 2d6 du feu')], 'attaques de l’Éfrit');
    assert.deepEqual(noms(e.attaquesSpeciales), ['Double attaque', 'Feux de l’Enfer'], 'attaques spéciales de l’Éfrit');
  });

test('SEC p. 97 : Mâle Merrow — « plus Moulinet sur un jet d’attaque 20+ » appartient aux Griffes (2d3), pas au Harpon en os (1d6)',
  { skip: SKIP }, () => {
    const c = fiche('SEC', 'MÂLE MERROW', 97);
    assert.ok(c, 'Mâle Merrow p. 97 absent');
    // OSD_03…txt l. 4318-4319 (PDF 100) : « OPTIONS D’ATTAQUE Harpon en os (mêlée ou distance) +3 avec 1 avantage (1d6
    // plus Moulinet sur un jet d’attaque 20+) Griffes (mêlée) +3 avec 1 avantage (2d3) Moulinet. … » — mise en page
    // à deux colonnes : la ligne « plus Moulinet sur un jet d’attaque 20+) » est au niveau de la ligne Griffes
    assert.deepEqual(attaquesDe(c), [
      A('Harpon en os', 'melee', null, 3, 1, '1d6'),
      A('Griffes', 'melee', null, 3, 1, '2d3', { extra20: 'Moulinet', talents: ['Moulinet'] })
    ], 'attaques');
  });

// ---------------------------------------------------------------------------
// ATL — Atlas du Seigneur Démon (OSD_04)
// ---------------------------------------------------------------------------

test('ATL p. 75 : Druselle — Horreur inconcevable complète, Voir la magie, Défense contre les sorts, Vulnérabilité au fer',
  { skip: SKIP }, () => {
    const c = fiche('ATL', 'DRUSELLE, LA SORCIÈRE DES MERS', 75);
    assert.ok(c, 'Druselle p. 75 absente');
    // OSD_04…txt l. 2392-2393 : « …stupéfait Horreur inconcevable. Quand un être est effrayé par / Druselle à cause du trait… »
    assert.deepEqual(noms(c.traits), ['Horreur inconcevable', 'Voir la magie', 'Défense contre les sorts', 'Vulnérabilité au fer'], 'traits');
    assert.ok(c.traits[0].texte.endsWith('il est également contraint jusqu’à ce qu’il ne soit plus effrayé par la mégère.'), 'texte d’Horreur inconcevable');
  });

test('ATL p. 21, 22, 59 : Bulgue, Dokke, Phantasme — « Force —, Agilité n… » : Force vide, autres attributs lus', { skip: SKIP }, () => {
  // OSD_04…txt l. 676 (Bulgue), 711 (Dokke), 1705 (Phantasme)
  for (const [nom, page, attendu] of [
    ['BULGUE', 21, { force: null, agilite: 13, intellect: 11, volonte: 13 }],
    ['DOKKE', 22, { force: null, agilite: 11, intellect: 10, volonte: 12 }],
    ['PHANTASME', 59, { force: null, agilite: 16, intellect: 13, volonte: 13 }]
  ]) {
    const c = fiche('ATL', nom, page);
    assert.ok(c, `${nom} p. ${page} absent`);
    assert.deepEqual(c.attributs, attendu, `attributs de ${nom}`);
  }
});

test('ATL p. 59 : Phantasme — Toucher l’âme (Possession) et Assaut télékinétique', { skip: SKIP }, () => {
  const c = fiche('ATL', 'PHANTASME', 59);
  assert.ok(c, 'Phantasme p. 59 absent');
  // OSD_04…txt l. 1709-1711 : « Toucher l’âme (mêlée) +6 avec 1 avantage contre l’Agilité de la cible (6d6 plus Possession) » …
  // « Assaut télékinétique (portée courte) +3 avec 1 avantage (4d6) »
  assert.deepEqual(attaquesDe(c), [
    A('Toucher l’âme', 'melee', null, 6, 1, '6d6 plus Possession', { talents: ['Possession'] }),
    A('Assaut télékinétique', 'distance', 'courte', 3, 1, '4d6')
  ], 'attaques');
});

test('ATL p. 52 : Roi Corvée — « Épée à deux mains (mêlée) +6 avec 1 avantage (5d6 plus 1d6 sur un jet d’attaque de 20+) »', { skip: SKIP }, () => {
  const c = fiche('ATL', 'ROI CORVÉE', 52);
  assert.ok(c, 'Roi Corvée p. 52 absent');
  // OSD_04…txt l. 1559-1560 (attaque coupée sur deux lignes)
  assert.deepEqual(attaquesDe(c), [A('Épée à deux mains', 'melee', null, 6, 1, '5d6', { extra20: '1d6' })], 'attaques');
});

test('ATL p. 118 : Ugran — « Charge du taureau » d’un seul tenant (pas d’entrée « Vitesse »), 7 sorts', { skip: SKIP }, () => {
  const c = fiche('ATL', 'UGRAN LE MANGEUR D’ENFANTS', 118);
  assert.ok(c, 'Ugran p. 118 absent');
  // OSD_04…txt l. 3399-3400 : « Charge du taureau. Ugran se déplace jusqu’à deux fois sa / Vitesse. À n’importe quel moment… »
  assert.deepEqual(noms(c.attaquesSpeciales), ['Balayage mortel', 'Charge du taureau'], 'attaques spéciales');
  assert.ok(c.attaquesSpeciales[1].texte.startsWith('Ugran se déplace jusqu’à deux fois sa Vitesse. À n’importe quel moment'), 'texte de Charge du taureau');
  // l. 3405-3406 : « Interdit sculpter la chair (4), soumission (2), langue de serpent (2), visage effroyable (1), occultation de la vision (1), désossage (1), vivisection (1) »
  assert.deepEqual(c.magie.sorts.map(s => s.nom), ['sculpter la chair', 'soumission', 'langue de serpent', 'visage effroyable', 'occultation de la vision', 'désossage', 'vivisection'], 'sorts');
});

// ---------------------------------------------------------------------------
// Contre-vérification C (VERDICT de verif-o5e-c) : un cas par écart, valeur lue dans le livre.
// ---------------------------------------------------------------------------

test('CMP p. 165 : Makra — immunité « cumul de Folie » entière, trait « Démence du hurlement » (pas « Folie Démence du hurlement »)',
  { skip: SKIP }, () => {
    const c = fiche('CMP', 'MAKRA', 165);
    assert.ok(c, 'Makra p. 165 absent');
    // OSD_05…txt l. 7497 (PDF 167) : « … Vitesse 12 ; nageur Immunité cumul de Folie Démence du hurlement. Quand Makra subit des dégâts »
    assert.deepEqual(c.immunites.autres, ['cumul de Folie'], 'immunités (autres)');
    assert.deepEqual(noms(c.traits), ['Démence du hurlement'], 'traits');
    assert.ok(c.traits[0].texte.endsWith('doit obtenir un succès à un test de Volonté ou recevoir 1 Folie.'), 'texte de Démence du hurlement');
  });

test('CMP p. 52 : Roc — « Vitesse 20 ; volant Lent à terre. … » : déplacement « volant », trait « Lent à terre »', { skip: SKIP }, () => {
  const c = fiche('CMP', 'ROC', 52);
  assert.ok(c, 'Roc p. 52 absent');
  // OSD_05…txt l. 3246-3247 (PDF 54) : « Volonté 13 (+3) Vitesse 20 ; volant Lent à terre. La Vitesse du roc est réduite de moitié quand il / ne vole pas. »
  assert.deepEqual(c.deplacements, ['volant'], 'déplacements');
  assert.deepEqual(c.traits, [{ nom: 'Lent à terre', texte: 'La Vitesse du roc est réduite de moitié quand il ne vole pas.' }], 'traits');
});

test('AT2 p. 100 : Dame Chat — traits « Transformation supérieure » (point collé, liste des avantages) et fin du round « Récupération épique »',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'DAME CHAT', 100);
    assert.ok(c, 'Dame Chat p. 100 absente');
    // OSD_07…txt l. 4147-4155 (PDF 102) : « Transformation supérieure.Quand Dame Chat lance un sort… sa véritable forme : » puis
    // « bonus de +1 en Défense. », « bonus de +2 en Vitesse. », « bonus de +4 en Perception. », « bonus de +5 en Santé. »
    const t = c.traits.find(x => x.nom === 'Transformation supérieure');
    assert.ok(t, 'trait Transformation supérieure absent');
    assert.ok(t.texte.startsWith('Quand Dame Chat lance un sort de Transformation'), 'début du texte');
    assert.ok(t.texte.endsWith('bonus de +5 en Santé.'), 'liste des avantages dans le texte');
    // l. 4179-4180 (PDF 103) : « Adversaire épique. … » puis « Récupération épique.Dame Chat se débarrasse d’une afflic‑ tion l’affectant. »
    assert.deepEqual(noms(c.finDuRound), ['Adversaire épique', 'Récupération épique'], 'fin du round');
    assert.equal(c.finDuRound[1].texte, 'Dame Chat se débarrasse d’une affliction l’affectant.', 'texte de Récupération épique');
  });

test('AT2 p. 129 : Amra — « Défense 20 (plate et grand bouclier) » : « plate » gardée en note, grand bouclier', { skip: SKIP }, () => {
  const c = fiche('AT2', 'AMRA, PRINCE DE LA GUERRE', 129);
  assert.ok(c, 'Amra p. 129 absent');
  // OSD_07…txt l. 5129 (PDF 131). « plate » n'est pas une armure de la table (p. 37 : … plate et mailles, harnois) :
  // rien n'est déduit, le mot imprimé reste en note
  assert.equal(c.armure, null, 'armure');
  assert.match(c.notes ?? '', /Défense : plate(?: ;|$)/, 'note « Défense : plate »');
  assert.equal(c.bouclier, 2, 'bouclier');
});

test('ARC p. 144 : Lamie — MAGIE (Puissance 3, Enchantement et Illusion) imprimée après la Momie ; la Momie n’a ni MAGIE ni Adversaire épique',
  { skip: SKIP }, () => {
    const l = fiche('ARC', 'LAMIE', 144);
    const m = fiche('ARC', 'MOMIE', 144);
    assert.ok(l && m, 'Lamie ou Momie p. 144 absente');
    // OSD_08…txt l. 7795-7798 (PDF 146) : « MAGIE / Puissance 3 Enchantement présence (4), charme (2), domination (2), / question (2),
    // contraindre (1) Illusion déguisement (4), chimère (2), vertige (2), invisibilité / (1), fantasme (1) » ; l. 7800-7801 : « … la lamie … »
    assert.equal(l.magie?.puissance, 3, 'puissance de la Lamie');
    assert.deepEqual(l.magie.sorts.map(s => `${s.tradition}|${s.nom}|${s.utilisations}`), [
      'enchantement|présence|4', 'enchantement|charme|2', 'enchantement|domination|2', 'enchantement|question|2', 'enchantement|contraindre|1',
      'illusion|déguisement|4', 'illusion|chimère|2', 'illusion|vertige|2', 'illusion|invisibilité|1', 'illusion|fantasme|1'
    ], 'sorts de la Lamie');
    assert.equal(l.adversaireEpique, true, 'Lamie adversaire épique');
    assert.equal(m.magie, null, 'magie de la Momie');
    assert.equal(m.adversaireEpique, false, 'Momie adversaire épique');
  });

test('ARC p. 173 : Docteur Cotchery — « Vie Perception de la vie (4) Technomancie rafistolage (4) » + renvoi « *Consulter… » en note',
  { skip: SKIP }, () => {
    const c = fiche('ARC', 'DOCTEUR COTCHERY', 173);
    assert.ok(c, 'Docteur Cotchery p. 173 absent');
    // OSD_08…txt l. 8911-8912 (PDF 175) : « … concoction de potions merveilleuses (1) Vie Perception de la vie (4) Technomancie rafistolage (4) *Consulter Compagnon du Seigneur Démon™ »
    const sorts = c.magie.sorts.map(s => `${s.tradition}|${s.nom}|${s.utilisations}`);
    assert.ok(sorts.includes('vie|Perception de la vie|4'), `Perception de la vie absente : ${sorts.join(', ')}`);
    assert.ok(sorts.includes('technomancie|rafistolage|4'), `rafistolage absent : ${sorts.join(', ')}`);
    assert.match(c.notes ?? '', /\*Consulter Compagnon du Seigneur Démon™/, 'renvoi en note');
  });

test('SEC p. 91 : Banshie — « Force –, Agilité 17… » (tiret demi-cadratin) : Force vide, autres attributs lus', { skip: SKIP }, () => {
  const c = fiche('SEC', 'BANSHIE', 91);
  assert.ok(c, 'Banshie p. 91 absente');
  // OSD_03…txt l. 3960 (PDF 93) : « … Santé 80 Force –, Agilité 17 (+7), Intellect 12 (+2), Volonté 15 (+5) Vitesse 12 ; volant Immunités »
  assert.deepEqual(c.attributs, { force: null, agilite: 17, intellect: 12, volonte: 15 }, 'attributs');
  assert.equal(c.vitesse, 12, 'vitesse');
});

test('ATL p. 20 : Vieille de la Forêt — immunités et traits imprimés après le saut de page (titre courant « Esprits et monstres »)',
  { skip: SKIP }, () => {
    const c = fiche('ATL', 'VIEILLE DE LA FORÊT', 20);
    assert.ok(c, 'Vieille de la Forêt p. 20 absente');
    // OSD_04…txt l. 651-652 (PDF 23) : « Immunités dégâts des maladies ; charmé, malade D’arbre en arbre. Lorsque la vieille… Défense contre
    // les sorts. … Liée à un arbre. … Visage hideux. … Vulnérabilité au fer. … »
    assert.deepEqual(c.immunites, { degats: ['maladies'], afflictions: ['charme', 'malade'] }, 'immunités');
    // l. 643 (PDF 22) : « … Vitesse 10 ; D’arbre en arbre » — le livre nomme le déplacement après la Vitesse
    assert.deepEqual(c.deplacements, ['D’arbre en arbre'], 'déplacements');
    assert.deepEqual(noms(c.traits), ['D’arbre en arbre', 'Défense contre les sorts', 'Liée à un arbre', 'Visage hideux', 'Vulnérabilité au fer'], 'traits');
  });

test('ATL p. 23 : Le Phantasme d’Esteban — « Puanteur atroce » complète (suite imprimée après la prose de la colonne)', { skip: SKIP }, () => {
  const c = fiche('ATL', 'LE PHANTASME D’ESTEBAN', 23);
  assert.ok(c, 'Phantasme d’Esteban p. 23 absent');
  // OSD_04…txt l. 747 et 753 (PDF 25) : « … Si le total du jet est de 0 ou moins, elle » … « est également vulnérable et immobilisée aussi
  // longtemps qu’elle est affaiblie. Sur un succès, elle est immunisée contre la Puanteur atroce de ce phantasme. »
  assert.deepEqual(noms(c.finDuRound), ['Puanteur atroce'], 'fin du round');
  assert.ok(c.finDuRound[0].texte.endsWith('elle est immunisée contre la Puanteur atroce de ce phantasme.'), `texte : …${c.finDuRound[0].texte.slice(-60)}`);
});

test('ATL p. 80 : Titia la Sanguinaire — « Guerrière sanguinaire » complète (liste 1 à 5 sur deux pages) et « Cognez-les, les gars »',
  { skip: SKIP }, () => {
    const c = fiche('ATL', 'TITIA LA SANGUINAIRE', 80);
    assert.ok(c, 'Titia p. 80 absente');
    // OSD_04…txt l. 2519, 2527-2528 (PDF 82-83) : « Guerrière sanguinaire. … 1. La cible tombe à terre… » / « 2. La cible subit 1d6 dégâts
    // supplémentaires. 3. … » / « … sous peine de la perdre. Cognez-les, les gars. Par une action déclenchée quand un allié… »
    assert.deepEqual(noms(c.actionsSpeciales), ['Guerrière sanguinaire', 'Cognez-les, les gars'], 'actions spéciales');
    assert.ok(c.actionsSpeciales[0].texte.endsWith('1. La cible tombe à terre et ne peut pas se relever jusqu’à la fin du prochain round.'), 'texte (page 82)');
    // suite numérotée imprimée en tête de la page suivante : gardée entière en note (le contrôle de fidélité de
    // bestiaire-supplements.test.js ne retrouve pas une suite qui commence par un chiffre après un saut de page)
    assert.match(c.notes ?? '', /Guerrière sanguinaire \(suite\) : 2\. La cible subit 1d6 dégâts supplémentaires\..*qu’elle doit utiliser immédiatement sous peine de la perdre\./, 'suite numérotée en note');
    assert.ok(c.actionsSpeciales[1].texte.endsWith('qu’après la fin de son prochain tour.'), 'texte de Cognez-les, les gars');
  });

test('ATL p. 19 : Elfe Noir — « ATTAQUES SPÉCIALES Danse mortelle. … Tir rapide. … » : attaques spéciales, pas des talents du Long couteau',
  { skip: SKIP }, () => {
    const c = fiche('ATL', 'ELFE NOIR', 19);
    assert.ok(c, 'Elfe Noir p. 19 absent');
    // OSD_04…txt l. 605-607 (PDF 22)
    assert.deepEqual(noms(c.attaquesSpeciales), ['Danse mortelle', 'Tir rapide'], 'attaques spéciales');
    assert.deepEqual(attaquesDe(c).map(a => [a[0], a[8]]), [['Arc', []], ['Cimeterre en os', []], ['Long couteau en os', []]], 'attaques sans talents');
  });

test('ATL p. 165 : Lucian — la prose « Certaines des rumeurs concernant Lucian sont vraies. … » n’est pas une fin du round', { skip: SKIP }, () => {
  const c = fiche('ATL', 'LUCIAN', 165);
  assert.ok(c, 'Lucian p. 165 absent');
  // OSD_04…txt l. 4874-4876
  assert.deepEqual(noms(c.finDuRound), ['Brûlé par le soleil'], 'fin du round');
});

test('AT2 p. 45 : Apparition — « Perception — » seule sur sa ligne (l. 1906) ne coupe pas la fiche : Défense, Vitesse, immunités et traits lus',
  { skip: SKIP }, () => {
    const c = fiche('AT2', 'APPARITION', 45);
    assert.ok(c, 'Apparition p. 45 absente');
    // OSD_07…txt l. 1906 « Perception — » (valeur vide), l. 1908 « Défense 10 ; Santé — ; Folie — ; Corruption — »,
    // l. 1910 « Force —, Agilité —, Intellect —, Volonté — », l. 1912 « Vitesse 10 », l. 1914 « Immunités dégâts ; Folie ; afflictions »,
    // l. 1916 « Insubstantiel. … », l. 1918 « Répétition du passé. … »
    assert.equal(c.perception, null, 'perception');
    assert.equal(c.defense, 10, 'défense');
    assert.equal(c.sante, null, 'santé');
    assert.equal(c.folie, null, 'folie');
    assert.equal(c.corruption, null, 'corruption');
    assert.deepEqual(c.attributs, { force: null, agilite: null, intellect: null, volonte: null }, 'attributs');
    assert.equal(c.vitesse, 10, 'vitesse');
    assert.deepEqual(c.immunites, { degats: ['dégâts'], afflictions: [], autres: ['Folie', 'afflictions'] }, 'immunités');
    assert.deepEqual(noms(c.traits), ['Insubstantiel', 'Répétition du passé'], 'traits');
    assert.ok(c.traits[0].texte.endsWith('en ce qui concerne le déplacement.'), `texte Insubstantiel : …${c.traits[0].texte.slice(-50)}`);
    assert.ok(c.traits[1].texte.endsWith('dans son environnement.'), `texte Répétition du passé : …${c.traits[1].texte.slice(-50)}`);
    assert.deepEqual(noms(c.finDuRound), ['Lien nocturne'], 'fin du round');
  });

test('ARC p. 78 : Grand Planétaire — « Espace 5x5 » (l. 3317) en note ne coupe pas la fiche : attributs, immunités, traits « Activation » et « Lumière démoniaque » (suite imprimée page suivante)',
  { skip: SKIP }, () => {
    const c = fiche('ARC', 'GRAND PLANÉTAIRE', 78);
    assert.ok(c, 'Grand Planétaire p. 78 absent');
    // OSD_08…txt l. 3317 « Espace 5x5 », l. 3318 « Force 0 (–10), Agilité 0 (–10), Intellect —, Volonté — »,
    // l. 3319 « Immunités afflictions ; jets d’attaque contre l’Intellect, la Volonté et la Perception ; effets permettant des tests d’Intellect, de Volonté et de Perception »,
    // l. 3320 « Activation. … », l. 3321 « Lumière démoniaque. … » + l. 3329 (PDF 81) « de rang 5 ou supérieur… »
    assert.equal(c.defense, 5, 'défense');
    assert.equal(c.sante, 100, 'santé');
    assert.deepEqual(c.attributs, { force: 0, agilite: 0, intellect: null, volonte: null }, 'attributs');
    assert.deepEqual(c.immunites, {
      degats: [],
      afflictions: [],
      autres: ['afflictions', 'jets d’attaque contre l’Intellect', 'la Volonté', 'la Perception',
        'effets permettant des tests d’Intellect', 'de Volonté', 'de Perception']
    }, 'immunités');
    assert.match(c.notes ?? '', /Espace 5x5/, '« Espace 5x5 » en note');
    assert.deepEqual(noms(c.traits), ['Activation', 'Lumière démoniaque'], 'traits');
    assert.ok(c.traits[0].texte.endsWith('stupéfaite pendant 1 min.'), `texte Activation : …${c.traits[0].texte.slice(-50)}`);
    assert.ok(c.traits[1].texte.includes('de rang 5 ou supérieur'), 'suite de « Lumière démoniaque » recollée (page suivante)');
    assert.ok(c.traits[1].texte.endsWith('aucune autre créature à attaquer.'), `texte Lumière démoniaque : …${c.traits[1].texte.slice(-60)}`);
  });

test('ARC p. 33 : Glacé — « Forme monstrueuse » en note, traits lus, table « d6 Forme » imprimée au milieu de la fiche gardée en note, talent « Geler » lu entier',
  { skip: SKIP }, () => {
    const c = fiche('ARC', 'GLACÉ', 33);
    assert.ok(c, 'Glacé p. 33 absent');
    // OSD_08…txt l. 1393 « Forme monstrueuse », l. 1395-1397 traits, l. 1399-1423 table « d6 Forme » imprimée en deux
    // colonnes au milieu de la fiche, l. 1405 « Griffe (mêlée) +3 … (2d6 plus Geler) », l. 1409 « Geler. … test de
    // Force ou » + l. 1415 « être ralentie pendant 1 round… » (intercalées avec la table)
    assert.deepEqual(noms(c.traits), ['Arpenteur des glaces', 'Vulnérabilité au feu', 'Nés de la neige, retour à la neige'], 'traits');
    assert.equal(c.traits[0].texte, 'Un glacé ignore les effets des terrains difficiles constitués de glace et de neige.', 'texte Arpenteur des glaces');
    assert.match(c.notes ?? '', /Forme monstrueuse/, '« Forme monstrueuse » en note');
    assert.match(c.notes ?? '', /d6 Forme : /, 'table « d6 Forme » en note');
    assert.match(c.notes ?? '', /Bête plausible\./, 'entrée de la table en note');
    assert.deepEqual(attaquesDe(c), [
      A('Griffe', 'melee', null, 3, 1, '2d6 plus Geler', { talents: ['Geler'] })
    ], 'attaque Griffe');
    const geler = c.attaques[0].talents[0];
    assert.ok(geler.texte.includes('test de Force ou être ralentie pendant 1 round.'), `suite de « Geler » recollée : …${geler.texte.slice(-80)}`);
    assert.ok(geler.texte.endsWith('1d6 dégâts supplémentaires.'), `texte Geler complet : …${geler.texte.slice(-60)}`);
  });

test('ARC p. 113 : Ombre — la prose de la page suivante (« dans une bulle de force magique… », l. 5766) n’est pas collée aux immunités, « ralenti » lu, traits « Intangible » et « Se fondre avec la nuit » récupérés',
  { skip: SKIP }, () => {
    const c = fiche('ARC', 'OMBRE', 113);
    assert.ok(c, 'Ombre p. 113 absente');
    // OSD_08…txt l. 5756 « Immunités dégâts du froid, des maladies, du feu et du poison ; cumul de Folie ; endormi, … ralenti »
    // (dernière ligne de la PDF 115), l. 5766 « dans une bulle de force magique… » (prose, PDF 116),
    // l. 5772 « Intangible. … », l. 5773 « Se fondre avec la nuit. … »
    assert.deepEqual(c.immunites, {
      degats: ['froid', 'maladies', 'feu', 'poison'],
      afflictions: ['endormi', 'aveugle', 'assourdi', 'malade', 'fatigue', 'immobilise', 'empoisonne', 'ralenti'],
      autres: ['cumul de Folie']
    }, 'immunités');
    assert.deepEqual(noms(c.traits), ['Intangible', 'Se fondre avec la nuit'], 'traits');
    assert.ok(c.traits[0].texte.endsWith('ignorent les effets des terrains difficiles.'), `texte Intangible : …${c.traits[0].texte.slice(-50)}`);
    assert.ok(c.traits[1].texte.endsWith('par les ombres ou les ténèbres.'), `texte Se fondre avec la nuit : …${c.traits[1].texte.slice(-50)}`);
    assert.deepEqual(noms(c.finDuRound), ['Brûlé par le soleil'], 'fin du round');
  });
