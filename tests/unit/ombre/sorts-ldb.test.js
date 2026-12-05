// Lot O5c — Sorts du livre de base de L'Ombre du Seigneur Démon (`ombre/donnees/sorts-ldb.js`), produits par
// l'extracteur `tools/ombre/extraire-sorts.mjs`. Tests d'acceptation écrits avant le code (Claude).
// Format d'un sort : p. 112-113. Pages imprimées (page PDF = page imprimée + 2).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';
import { TRADITIONS } from '../../../ombre/magie.js';

const sort = (nom, tradition) => SORTS_LDB.find(s => s.nom === nom && (!tradition || s.tradition === tradition));
const VOIES = ['exorciste', 'magicien', 'necromancien', 'sorcelieur', 'sorcier', 'technomancien', 'templier', 'tenebriste'];

test('341 sorts de tradition (11 par tradition, p. 115-150) et 8 sorts de voie (p. 56-96)', () => {
  const deTradition = SORTS_LDB.filter(s => !s.voie);
  assert.equal(deTradition.length, 341);
  for (const t of TRADITIONS.filter(x => x.livre === 'LDB')) assert.equal(deTradition.filter(s => s.tradition === t.id).length, 11, t.id);
  const deVoie = SORTS_LDB.filter(s => s.voie);
  assert.deepEqual(deVoie.map(s => s.voie).sort(), VOIES);
  for (const s of deVoie) assert.ok(s.source.page >= 56 && s.source.page <= 96, `${s.nom} p. ${s.source.page}`);
});

test('chaque sort : id unique, nom, type, rang 0-5, page, effet ; rang ≤ 5 dans le livre de base', () => {
  const ids = new Set();
  for (const s of SORTS_LDB) {
    assert.ok(s.id && !ids.has(s.id), `id ${s.id}`);
    ids.add(s.id);
    assert.ok(s.nom.length > 0);
    assert.ok(['attaque', 'utilitaire'].includes(s.type), s.nom);
    assert.ok(Number.isInteger(s.rang) && s.rang >= 0 && s.rang <= 5, `${s.nom} rang ${s.rang}`);
    assert.equal(s.source.livre, 'LDB');
    assert.ok(s.effet.length > 10, s.nom);
    assert.equal(/Barritaud|@/.test(JSON.stringify(s)), false, `${s.nom} : filigrane recopié`);
  }
});

test('Immolation (Feu, attaque 3, p. 127)', () => {
  const s = sort('Immolation');
  assert.equal(s.tradition, 'feu');
  assert.equal(s.type, 'attaque');
  assert.equal(s.rang, 3);
  assert.equal(s.source.page, 127);
  assert.equal(s.cible, 'Une créature ou un objet à portée moyenne.');
  assert.equal(s.zone, null);
  assert.equal(s.duree, null, 'instantané : pas de ligne Durée (p. 113)');
  assert.ok(s.effet.startsWith('La créature se consume et menace de prendre feu.'));
  assert.equal(s.jet20, 'La cible subit 2d6 dégâts supplémentaires.');
  assert.equal(s.aura, null);
});

test('Mur de feu (Feu, attaque 4, p. 127) : zone et durée lue en minutes', () => {
  const s = sort('Mur de feu');
  assert.equal(s.rang, 4);
  assert.ok(s.zone.startsWith('Une ligne façonnable de 10 m de long'));
  assert.equal(s.duree, '1 min');
  assert.deepEqual(s.dureeNorm, { type: 'minutes', n: 1 });
});

test('Voile enflammé (Feu, utilitaire 2, p. 127) : la ligne Durée placée avant l’en-tête est rattachée ; aura de lumière de 10 m', () => {
  const s = sort('Voile enflammé');
  assert.equal(s.type, 'utilitaire');
  assert.equal(s.rang, 2);
  assert.equal(s.duree, '1 min');
  assert.deepEqual(s.aura, { rayonM: 10, familles: ['lumiere'], suit: true });
});

test('Brise (Air, utilitaire 0, p. 115) : zone qui se déplace avec le lanceur, aura de 2 m', () => {
  const s = sort('Brise');
  assert.equal(s.tradition, 'air');
  assert.equal(s.rang, 0);
  assert.deepEqual(s.aura, { rayonM: 2, familles: ['zone'], suit: true });
});

test('sorts de la tradition Primordiale (en-tête « PRIMORDIAL » dans le livre, p. 138)', () => {
  assert.equal(SORTS_LDB.filter(s => s.tradition === 'primordiale').length, 11);
  assert.ok(sort('Appel d’un petit animal', 'primordiale'));
});

test('Concentration : durée lue (p. 113)', () => {
  const conc = SORTS_LDB.filter(s => /^Concentration/.test(s.duree ?? ''));
  assert.ok(conc.length > 0);
  for (const s of conc) assert.equal(s.dureeNorm?.type, 'concentration', s.nom);
});

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const fichierLdb = existsSync(CORPUS) ? readdirSync(CORPUS).find(f => f.startsWith('1173')) : null;
const norm = s => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[  \s]+/g, ' ').replace(/[‑–]/g, '-').toLowerCase();

test('fidélité : nom, cible ou zone, durée et début de l’effet se retrouvent sur la page du sort (ou la suivante)', { skip: !fichierLdb && 'texte du livre absent (tmp/ombre)' }, () => {
  const parts = readFileSync(new URL(fichierLdb, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
  const pages = {};
  for (let i = 1; i < parts.length; i += 2) pages[Number(parts[i]) - 2] = norm(parts[i + 1]);
  const manques = [];
  for (const s of SORTS_LDB) {
    const texte = (pages[s.source.page - 1] ?? '') + ' ' + (pages[s.source.page] ?? '') + ' ' + (pages[s.source.page + 1] ?? '');
    // complementImage : texte relevé sur l'image de la page, absent de l'extraction (Flammes ensorcelées, p. 75)
    const jet20 = s.source.complementImage ? null : s.jet20?.slice(0, 60);
    for (const a of [s.nom, s.cible, s.zone, s.duree, s.effet.slice(0, 60), jet20].filter(Boolean)) {
      if (!texte.includes(norm(a))) manques.push(`${s.nom} p. ${s.source.page} : ${a}`);
    }
  }
  assert.deepEqual(manques, []);
});
