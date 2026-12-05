// Lot O5a — Armes, boucliers et munitions du livre de base (`ombre/donnees/armes-ldb.js`, p. 102-103).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ARMES_LDB, MUNITIONS_LDB } from '../../../ombre/donnees/armes-ldb.js';

test('32 lignes en six tableaux, ids uniques, page 103', () => {
  assert.equal(ARMES_LDB.length, 32);
  const parCat = {};
  for (const a of ARMES_LDB) parCat[a.categorie] = (parCat[a.categorie] ?? 0) + 1;
  assert.deepEqual(parCat, { basique: 9, distance: 8, bouclier: 2, militaire: 8, rapide: 3, lourde: 2 });
  assert.equal(new Set(ARMES_LDB.map(a => a.id)).size, 32);
  for (const a of ARMES_LDB) {
    assert.equal(a.source.page, 103);
    assert.ok(['Une', 'Deux', 'Faible'].includes(a.mains), a.nom);
    assert.match(a.degats, /^(\d+|\d+d\d+( \+ \d+)?)$/, a.nom);
  }
});

test('prérequis : militaires Force 11, rapides Force ou Agilité 11, lourdes Force 13, arc long Force 9, grand bouclier Force 11', () => {
  const p = id => ARMES_LDB.find(a => a.id === id).prerequis;
  assert.deepEqual(p('pique'), { force: 11 });
  assert.deepEqual(p('fouet'), { forceOuAgilite: 11 });
  assert.deepEqual(p('grande-hache-epee-a-deux-mains-ou-maillet-d-armes'), { force: 13 });
  assert.deepEqual(p('arc-long'), { force: 9 });
  assert.deepEqual(p('grand-bouclier'), { force: 11 });
  assert.deepEqual(p('petit-bouclier'), { force: 9 });
  assert.equal(p('baton'), null);
});

test('munitions : cinq lots, p. 102', () => {
  assert.deepEqual(MUNITIONS_LDB.map(m => [m.nom, m.prix]), [['Flèches (5)', '5 sc'], ['Carreaux (5)', '5 sc'],
    ['Balles et poudre noire (5)', '1 ca'], ['Fléchettes (5)', '5 sc'], ['Pierres (5)', '5 sc']]);
});

const CORPUS = process.env.OMBRE_LIVRES ? pathToFileURL(process.env.OMBRE_LIVRES.replace(/[\\/]?$/, '/'))
  : new URL('../../../tmp/ombre/livres-brut/', import.meta.url);
const fichier = existsSync(CORPUS) ? readdirSync(CORPUS).find(f => f.startsWith('1173')) : null;
const norm = s => s.normalize('NFKC').replace(/[’‘]/g, "'").replace(/[  \s]+/g, ' ').toLowerCase();

test('fidélité : chaque nom, dégâts, propriété et prix figurent sur la page 103 du livre', { skip: !fichier && 'texte du livre absent (tmp/ombre)' }, () => {
  const parts = readFileSync(new URL(fichier, CORPUS), 'utf8').split(/=== PAGE PDF (\d+) ===\n/);
  const page = norm(parts[parts.indexOf('105') + 1]);
  const manques = [];
  for (const a of ARMES_LDB) {
    for (const v of [a.nom.split(',')[0], a.degats, ...a.proprietes, a.prix].filter(Boolean)) {
      if (!page.includes(norm(v))) manques.push(`${a.nom} : ${v}`);
    }
  }
  assert.deepEqual(manques, []);
});
