// Reikland Miscellanea (L31) au bestiaire : décision 8 du MJ (docs/reikland/DECISIONS_MJ.md) — créatures et profils types seulement,
// aucun PNJ nommé. Périmètre fermé : 10 profils. Les caractéristiques de trois profils sont comparées au livre (relues sur les pages).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = chemin => JSON.parse(readFileSync(new URL(`../../../${chemin}`, import.meta.url), 'utf8'));
const livre = lire('js/data/bestiary/L31.json');
const index = lire('js/data/bestiary/index.json');

const PROFILS = [
  ['Lothern Sea Guard', 9], ['Bog Mummy', 34], ['Unkindness of Ravens', 53], ['Cultists of the Pouncing Pegasus', 60],
  ['Grumbles the Bear', 60], ['Disc of Tzeentch', 60], ['Bloodsedge', 92], ['Storm Rider', 98], ['Skeletal Horse', 98], ['The Mask\'s Band', 101]
];
// PNJ nommés de l'inventaire, exclus par la décision 8.
const EXCLUS = ['Squitshank', 'Wilhelm von Vaulk', 'Crataegra', 'Kurgorn', 'Uathach', 'Ophelion', 'Farforian', 'Sceallea', 'Henrietta', 'Brunner',
  'Halenna', 'Krezok', 'Guttra', 'Nayadaryn', 'Hedamme', 'Bryannah', 'Ulricsson', 'Holst', 'Heinrich', 'Karl and Hugo', 'Old Mar', 'Toll', 'Marius'];

const ORDRE = ['M', 'CC', 'CT', 'F', 'E', 'I', 'Ag', 'Dex', 'Int', 'FM', 'Soc', 'W'];
const profil = nom => livre.profiles.find(item => item.name === nom);
// Les 11 premières colonnes sont dans `stats`, la douzième (W, Blessures) dans `wounds`.
const lignes = nom => ORDRE.map(cle => (cle === 'W' ? profil(nom).wounds : profil(nom).stats[cle]) ?? null);

test('L31 : exactement les 10 profils du périmètre, avec leur page imprimée', () => {
  assert.equal(livre.book, 'L31');
  assert.deepEqual(livre.profiles.map(item => [item.name, item.page]).sort(), PROFILS.map(([nom, page]) => [nom, page]).sort());
});

test('L31 : aucun PNJ nommé exclu par la décision 8', () => {
  for (const item of livre.profiles) for (const exclu of EXCLUS) assert.ok(!item.name.includes(exclu), `${item.name} est un PNJ nommé (${exclu})`);
});

test('L31 : déclaré dans l\'index du bestiaire avec ses décomptes', () => {
  const entree = index.books.find(item => item.book === 'L31');
  assert.ok(entree, 'L31 absent de index.json');
  assert.equal(entree.file, 'L31.json');
  assert.equal(entree.counts.profiles, 10);
});

// Colonnes du livre : M WS BS S T I Ag Dex Int WP Fel W ; un tiret imprimé est une case vide (null), jamais un nombre.
test('Bog Mummy (p. 34) : caractéristiques du livre', () => {
  assert.deepEqual(lignes('Bog Mummy'), [4, 25, null, 25, 50, 5, 10, 15, null, null, null, 14]);
});

test('Disc of Tzeentch (p. 60) : caractéristiques du livre (M imprimé « 1(50) », Vol 50 en Trait)', () => {
  assert.deepEqual(lignes('Disc of Tzeentch'), [1, 40, null, 51, 56, 55, 44, 25, 44, 58, null, 20]);
});

test('Skeletal Horse (p. 98) : caractéristiques du livre', () => {
  assert.deepEqual(lignes('Skeletal Horse'), [7, 20, null, 45, 35, 10, 25, null, null, null, null, 20]);
});
