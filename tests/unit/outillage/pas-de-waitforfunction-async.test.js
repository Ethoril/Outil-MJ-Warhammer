// Garde-fou : `page.waitForFunction(async …)` rend la main aussitôt, même si la condition est fausse
// (la fonction rend une promesse, toujours vraie). Le parcours n'attend alors rien et ne vérifie rien.
// À la place : `attendre(page, condition, arg, { delai })` de tests/helpers/attendre.mjs.
// Sont refusées : fonction `async` (au même endroit ou à la ligne suivante), `function` asynchrone,
// et fonction qui rend une promesse (`import(…)`, `.then(`).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TESTS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const EXCLUS = new Set(['unit', 'node_modules']);

function listerParcours(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!EXCLUS.has(entry.name)) out.push(...listerParcours(full)); }
    else if (/\.m?js$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** Premier argument d'un appel dont la parenthèse ouvrante est juste avant `debut`. */
export function premierArgument(source, debut) {
  let profondeur = 0, guillemet = null;
  for (let i = debut; i < source.length; i++) {
    const c = source[i];
    if (guillemet) { if (c === '\\') i++; else if (c === guillemet) guillemet = null; continue; }
    if (c === '\'' || c === '"' || c === '`') { guillemet = c; continue; }
    if (c === '(' || c === '{' || c === '[') profondeur++;
    else if (c === ')' || c === '}' || c === ']') { if (profondeur === 0) return source.slice(debut, i); profondeur--; }
    else if (c === ',' && profondeur === 0) return source.slice(debut, i);
  }
  return source.slice(debut);
}

export function appelsAsynchrones(source) {
  const trouves = [];
  const motif = /waitForFunction\(/g;
  let m;
  while ((m = motif.exec(source))) {
    const argument = premierArgument(source, m.index + m[0].length);
    if (/^\s*async\b|\basync\s*(?:\(|function\b|[\w$]+\s*=>)|\bimport\(|\.then\(|\bawait\b/.test(argument)) {
      trouves.push(source.slice(0, m.index).split('\n').length);
    }
  }
  return trouves;
}

test('aucun parcours n’utilise waitForFunction avec une fonction asynchrone', () => {
  const fautifs = [];
  for (const file of listerParcours(TESTS_DIR)) {
    if (file.endsWith(path.join('helpers', 'attendre.mjs'))) continue; // son commentaire cite la forme interdite
    for (const ligne of appelsAsynchrones(fs.readFileSync(file, 'utf8'))) {
      fautifs.push(`${path.relative(TESTS_DIR, file).replace(/\\/g, '/')}:${ligne}`);
    }
  }
  assert.deepEqual(fautifs, [], `waitForFunction(async …) rend la main aussitôt : utiliser attendre() de tests/helpers/attendre.mjs : ${fautifs.join(', ')}`);
});

test('le détecteur voit les formes asynchrones, y compris à la ligne suivante', () => {
  assert.equal(appelsAsynchrones('await page.waitForFunction(async () => 1);').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction(\n  async () => 1);').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction(async id => 1, x);').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction(name => import(\'/js/main.js\').then(m => m.x), n);').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction(() => document.body.dataset.pret === \'1\', null, { timeout: 15000 });').length, 0);
  assert.equal(appelsAsynchrones('await page.waitForFunction(([a, b]) => a === b, [await loc.getAttribute(\'x\'), v]);').length, 0);
});
