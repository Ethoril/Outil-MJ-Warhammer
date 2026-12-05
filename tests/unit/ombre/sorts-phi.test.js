// Lot O5d (1) — Sorts de Philosophie occulte (PHI) de L'Ombre du Seigneur Démon (`ombre/donnees/sorts-phi.js`), produits
// par l'extracteur `tools/ombre/extraire-sorts-phi.mjs` ; 42 traditions (PHI p. 6) dans `ombre/magie.js` ; catalogue commun
// `ombre/donnees/sorts.js` (LDB + PHI) utilisé par la page. Format d'un sort : PHI p. 8-11 (même forme que le livre de base).
// Pages imprimées (page PDF = page imprimée + 2). Tests d'acceptation écrits avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SORTS_PHI } from '../../../ombre/donnees/sorts-phi.js';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { TRADITIONS, traditionDe } from '../../../ombre/magie.js';

const sort = (nom, tradition) => SORTS_PHI.find(s => s.nom === nom && (!tradition || s.tradition === tradition));
const CLES = Object.keys(SORTS_LDB[0]);

test('42 traditions (PHI p. 6) : les 31 du livre de base, plus 11 nouvelles, avec leur attribut et la magie noire', () => {
  const TRAD_LDB_PHI = TRADITIONS.filter(t => t.livre === 'LDB' || t.livre === 'PHI'); // Arcanes ajoute la tradition mineure du Sang
  assert.equal(TRAD_LDB_PHI.length, 42);
  assert.equal(TRADITIONS.filter(t => t.livre === 'LDB').length, 31);
  const nouvelles = TRADITIONS.filter(t => t.livre === 'PHI');
  assert.deepEqual(nouvelles.map(t => t.id).sort(),
    ['alchimie', 'ame', 'convocation', 'demence', 'demonologie', 'feerie', 'metal', 'mort', 'ordre', 'spiritualisme', 'telekinesie']);
  for (const t of nouvelles) assert.equal(t.page, 6, t.id);
  const attr = id => traditionDe(id).attribut;
  for (const id of ['alchimie', 'convocation', 'demence', 'demonologie', 'feerie']) assert.equal(attr(id), 'intellect', id);
  for (const id of ['ame', 'metal', 'mort', 'ordre', 'spiritualisme', 'telekinesie']) assert.equal(attr(id), 'volonte', id);
  assert.deepEqual(TRAD_LDB_PHI.filter(t => t.magieNoire).map(t => t.id).sort(),
    ['demence', 'demonologie', 'interdit', 'malediction', 'mort', 'necromancie']);
});

test('763 sorts, rangs 0 à 10, un sort de rang 7, 8, 9 et 10 par tradition', () => {
  assert.equal(SORTS_PHI.length, 763);
  const parRang = r => SORTS_PHI.filter(s => s.rang === r).length;
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(parRang), [84, 88, 86, 85, 84, 84, 84]);
  for (const r of [7, 8, 9, 10]) {
    assert.equal(parRang(r), 42, `rang ${r}`);
    for (const t of TRADITIONS.filter(x => x.livre === 'LDB' || x.livre === 'PHI')) assert.equal(SORTS_PHI.filter(s => s.rang === r && s.tradition === t.id).length, 1, `${t.id} rang ${r}`);
  }
});

test('chaque sort : même forme que le livre de base, id unique dans le catalogue commun, source PHI', () => {
  const ids = new Set(SORTS_LDB.map(s => s.id));
  for (const s of SORTS_PHI) {
    assert.deepEqual(Object.keys(s), CLES, s.nom);
    assert.ok(s.id && !ids.has(s.id), `id ${s.id}`);
    ids.add(s.id);
    assert.ok(traditionDe(s.tradition), `${s.nom} : tradition ${s.tradition}`);
    assert.equal(s.voie, null);
    assert.ok(['attaque', 'utilitaire'].includes(s.type), s.nom);
    assert.equal(s.source.livre, 'PHI');
    assert.ok(s.source.page >= 13 && s.source.page <= 131, `${s.nom} p. ${s.source.page}`);
    assert.ok(s.effet.length > 10, s.nom);
    // nom en casse de phrase (« Coussin d’air »), jamais en capitales du livre ni avec un caractère de contrôle
    assert.notEqual(s.nom, s.nom.toUpperCase(), s.nom);
    assert.equal(/[\u0000-\u001f]/.test(JSON.stringify(s).replace(/\\[nt"\\]/g, '')), false, `${s.nom} : caractère de contrôle`);
    assert.equal(/Barritaud|@/.test(JSON.stringify(s)), false, `${s.nom} : filigrane recopié`);
    assert.equal(/[‐‑]/.test(JSON.stringify(s)), false, `${s.nom} : césure non recollée ou tiret « ‑ » non converti`);
    assert.equal(Object.values(s).some(v => typeof v === 'string' && /\n/.test(v)), false, `${s.nom} : retour à la ligne dans un champ`);
  }
  const idsCommuns = new Set(SORTS.map(s => s.id)); // le catalogue commun contient aussi les autres suppléments
  assert.ok([...SORTS_LDB, ...SORTS_PHI].every(s => idsCommuns.has(s.id)));
});

test('Coussin d’air (Air, utilitaire 0, p. 13) et Expiration explosive (Air, attaque 2, p. 13)', () => {
  const c = sort('Coussin d’air', 'air');
  assert.equal(c.type, 'utilitaire');
  assert.equal(c.rang, 0);
  assert.equal(c.source.page, 13);
  assert.equal(c.duree, '1 min');
  assert.deepEqual(c.dureeNorm, { type: 'minutes', n: 1 });
  assert.ok(c.effet.startsWith('L’air tourbillonne autour de vos pieds'));
  const e = sort('Expiration explosive', 'air');
  assert.equal(e.type, 'attaque');
  assert.equal(e.rang, 2);
  assert.equal(e.cible, 'Une créature vivante qui respire, à portée courte');
  assert.match(e.effet, /1d6 \+ 3 dégâts/);
  assert.equal(e.jet20, 'La cible effectue le test de Volonté avec 1 désavantage.');
});

test('en-têtes irréguliers : Terreurs nocturnes (Démence, attaque 6, p. 45) et Explosion crânienne (Télépathie, attaque 5, p. 113)', () => {
  const t = sort('Terreurs nocturnes', 'demence');
  assert.equal(t.type, 'attaque');
  assert.equal(t.rang, 6);
  assert.equal(t.source.page, 45);
  assert.equal(t.jet20, 'La cible gagne 1d6 Folie.');
  assert.match(t.conditions, /au moins 3 Folie/);
  const x = sort('Explosion crânienne', 'telepathie');
  assert.equal(x.type, 'attaque');
  assert.equal(x.rang, 5);
  assert.equal(x.source.page, 113);
});

test('Primordiale (« PRIMORDIAL ») et Féérie (« FÉE ») rattachées à leur tradition', () => {
  assert.ok(SORTS_PHI.filter(s => s.tradition === 'primordiale').length >= 17);
  assert.ok(SORTS_PHI.filter(s => s.tradition === 'feerie').length >= 17);
});

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const fichier = existsSync(CORPUS) ? readdirSync(CORPUS).find(f => f.startsWith('OSD_06')) : null;
const norm = s => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[­\b]/g, '').replace(/[‐‑–-]\s+/g, '').replace(/[‐‑]/g, '-').replace(/[  \s]+/g, ' ').toLowerCase();

// Un champ peut être coupé dans le livre par une autre colonne ou un changement de page :
// on le découpe en fragments (aux coupures de ligne), chacun doit figurer dans le texte, dans l'ordre.
const MAX_FRAGMENTS = 4;
function fragmentsManquants(champ, texte) {
  const mots = norm(champ).split(' ');
  let curseur = 0, i = 0, nb = 0;
  while (i < mots.length) {
    let j = i, pos = -1;
    for (let k = mots.length; k > i; k--) {
      const p = texte.indexOf(mots.slice(i, k).join(' '), curseur);
      if (p >= 0) { j = k; pos = p; break; }
    }
    if (pos < 0 || ++nb > MAX_FRAGMENTS) return mots.slice(i).join(' ');
    curseur = pos + mots.slice(i, j).join(' ').length;
    i = j;
  }
  return null;
}

test('fidélité : nom, cible ou zone, durée et début de l’effet sur la page du sort (ou voisine)', { skip: !fichier && 'texte du livre absent (tmp/ombre)' }, () => {
  const parts = readFileSync(new URL(fichier, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
  const pages = {};
  for (let i = 1; i < parts.length; i += 2) pages[Number(parts[i]) - 2] = norm(parts[i + 1]);
  const manques = [];
  for (const s of SORTS_PHI) {
    const texte = [s.source.page - 1, s.source.page, s.source.page + 1].map(p => pages[p] ?? '').join(' ');
    for (const a of [s.nom, s.cible, s.zone, s.duree, s.effet.slice(0, 60), s.jet20?.slice(0, 60)].filter(Boolean)) {
      if (fragmentsManquants(a, texte) !== null) manques.push(`${s.nom} p. ${s.source.page} : ${a}`);
    }
  }
  assert.deepEqual(manques.slice(0, 20), []);
});
