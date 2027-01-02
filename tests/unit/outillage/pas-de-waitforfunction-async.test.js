// Garde-fou : `page.waitForFunction(async …)` rend la main aussitôt, même si la condition est fausse
// (la fonction rend une promesse, toujours vraie). Le parcours n'attend alors rien et ne vérifie rien.
// À la place : `attendre(page, condition, arg, { delai })` de tests/helpers/attendre.mjs.
// Sont refusées : fonction `async` (au même endroit ou à la ligne suivante), `function` asynchrone,
// fonction qui rend une promesse (`import(…)`, `.then(`, `new Promise`, `Promise.`), et fonction nommée du même fichier
// dans ces cas ; espaces ou retour à la ligne avant `(` admis ; commentaires ignorés. Balayage par motifs, sans analyseur.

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

/** Remplace les commentaires par des espaces (lignes conservées), sans toucher aux chaînes. Pas d'analyse des littéraux regex. */
export function sansCommentaires(source) {
  let sortie = '', guillemet = null;
  for (let i = 0; i < source.length; i++) {
    const c = source[i], suivant = source[i + 1];
    if (guillemet) {
      sortie += c;
      if (c === '\\') { sortie += source[++i] ?? ''; } else if (c === guillemet) guillemet = null;
    } else if (c === '\'' || c === '"' || c === '`') { guillemet = c; sortie += c; }
    else if (c === '/' && suivant === '/') { while (i < source.length && source[i] !== '\n') { i++; sortie += ' '; } i--; }
    else if (c === '/' && suivant === '*') {
      const fin = source.indexOf('*/', i + 2), stop = fin < 0 ? source.length : fin + 2;
      sortie += source.slice(i, stop).replace(/[^\n]/g, ' ');
      i = stop - 1;
    } else sortie += c;
  }
  return sortie;
}

/** Texte d'une fonction : de son début jusqu'à la fin de son premier bloc `{…}`, ou jusqu'au `;` d'une flèche à expression. */
function texteDeFonction(source, debut) {
  let profondeur = 0, guillemet = null, accolade = false;
  for (let i = debut; i < source.length; i++) {
    const c = source[i];
    if (guillemet) { if (c === '\\') i++; else if (c === guillemet) guillemet = null; continue; }
    if (c === '\'' || c === '"' || c === '`') { guillemet = c; continue; }
    if (c === '(' || c === '[') profondeur++;
    else if (c === ')' || c === ']') profondeur--;
    else if (c === '{') { profondeur++; accolade = true; }
    else if (c === '}') { profondeur--; if (accolade && profondeur <= 0) return source.slice(debut, i + 1); }
    else if (c === ';' && profondeur <= 0) return source.slice(debut, i);
  }
  return source.slice(debut);
}

const ASYNCHRONE = /^\s*async\b|\basync\s*(?:\(|function\b|[\w$]+\s*=>)|\bimport\(|\.then\(|\bawait\b|\bnew\s+Promise\b|\bPromise\./;

function definitionAsynchrone(source, nom) {
  const definition = new RegExp(`(async\\s+)?function\\s+${nom}\\b|\\b(?:const|let|var)\\s+${nom}\\s*=`).exec(source);
  if (!definition) return false;
  if (definition[1]) return true;
  return ASYNCHRONE.test(texteDeFonction(source, definition.index + definition[0].length));
}

export function appelsAsynchrones(brut) {
  const source = sansCommentaires(brut);
  const trouves = [];
  const motif = /waitForFunction\s*\(/g;
  let m;
  while ((m = motif.exec(source))) {
    const argument = premierArgument(source, m.index + m[0].length);
    let fautif = ASYNCHRONE.test(argument);
    const nom = argument.trim();
    // Fonction nommée du même fichier : sa définition est jugée comme un argument en ligne.
    if (!fautif && /^[\w$]+$/.test(nom)) fautif = definitionAsynchrone(source, nom.replace(/\$/g, '\\$'));
    if (fautif) trouves.push(source.slice(0, m.index).split('\n').length);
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

test('le détecteur voit une fonction nommée du même fichier, asynchrone ou à promesse', () => {
  assert.equal(appelsAsynchrones('const pret = async () => 1;\nawait page.waitForFunction(pret);').length, 1);
  assert.equal(appelsAsynchrones('async function pret() { return 1; }\nawait page.waitForFunction(pret, arg);').length, 1);
  assert.equal(appelsAsynchrones('function pret() { return import(\'/js/main.js\'); }\nawait page.waitForFunction(pret);').length, 1);
  assert.equal(appelsAsynchrones('const pret = () => { return new Promise(r => r(1)); };\nawait page.waitForFunction(pret);').length, 1);
  assert.equal(appelsAsynchrones('const pret = () => Promise.resolve(1);\nawait page.waitForFunction(pret);').length, 1);
  assert.equal(appelsAsynchrones('const pret = () => document.body.dataset.pret === \'1\';\nawait page.waitForFunction(pret);').length, 0);
  assert.equal(appelsAsynchrones('function pret() { return document.readyState === \'complete\'; }\nawait page.waitForFunction(pret);').length, 0);
  assert.equal(appelsAsynchrones('await page.waitForFunction(inconnue);').length, 0, 'définie ailleurs : non jugée');
});

test('le détecteur accepte des espaces ou un retour à la ligne avant la parenthèse, et les fonctions à promesse en ligne', () => {
  assert.equal(appelsAsynchrones('await page.waitForFunction (async () => 1);').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction\n(async () => 1);').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction\n  (() => new Promise(r => r(1)));').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction(() => Promise.resolve(1));').length, 1);
  assert.equal(appelsAsynchrones('await page.waitForFunction (() => 1 === 1);').length, 0);
});

test('le détecteur ignore les commentaires, pas les chaînes', () => {
  assert.equal(appelsAsynchrones('// await page.waitForFunction(async () => 1);\nawait page.waitForFunction(() => 1);').length, 0);
  assert.equal(appelsAsynchrones('/* page.waitForFunction(async () => 1) */ x();').length, 0);
  assert.equal(appelsAsynchrones('await page.waitForFunction(() => 1); // puis waitForFunction(async () => 2)').length, 0);
  assert.equal(appelsAsynchrones('await page.waitForFunction(() => location.href === \'http://x/\' /* async */);').length, 0);
  assert.equal(appelsAsynchrones('/* en tête */\n\nawait page.waitForFunction(async () => 1);').length, 1);
  assert.deepEqual(appelsAsynchrones('// a\n/* b\nc */\nawait page.waitForFunction(async () => 1);'), [4], 'numéro de ligne conservé');
});
