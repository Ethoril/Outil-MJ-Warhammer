// Page hors ligne de L'Ombre : chaque fichier servi de `ombre/` (modules, données, style, page) doit être dans la liste
// du cache de `sw.js`, sinon un import échoue hors ligne et la page ne se charge pas (contre-vérification du 05/12/2026).
// Test écrit avant le correctif (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';

const racine = new URL('../../../', import.meta.url);
const sw = readFileSync(new URL('sw.js', racine), 'utf8');

test('tous les fichiers de ombre/ sont dans le cache hors ligne', () => {
  const fichiers = readdirSync(new URL('ombre/', racine), { recursive: true })
    .map(f => String(f).split('\\').join('/'))
    .filter(f => /\.(js|html|css)$/.test(f));
  const absents = fichiers.filter(f => !sw.includes(`'./ombre/${f}'`));
  assert.deepEqual(absents, []);
});
