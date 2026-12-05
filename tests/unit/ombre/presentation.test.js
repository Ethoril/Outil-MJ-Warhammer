// Deux correctifs de présentation : ascendance inconnue conservée à l'enregistrement, livre d'origine des sorts
// affiché en bibliothèque comme pour les créatures. Test écrit avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { ASCENDANCES_LDB } from '../../../ombre/donnees/ascendances-ldb.js';
import { optionsAscendance, libelleSource } from '../../../ombre/presentation.js';

/** Valeur que `<select name="ascendance">` renverrait : celle de l'option marquée « selected » (sinon la première). */
function valeurSelectionnee(html) {
  const options = [...html.matchAll(/<option value="([^"]*)"( selected)?>/g)];
  return (options.find(o => o[2]) ?? options[0])[1];
}

test('ascendance connue : présélectionnée', () => {
  assert.equal(valeurSelectionnee(optionsAscendance(ASCENDANCES_LDB, 'nain')), 'nain');
});

test('ascendance absente : « aucune » reste la valeur, sans option ajoutée', () => {
  const html = optionsAscendance(ASCENDANCES_LDB, '');
  assert.equal(valeurSelectionnee(html), '');
  assert.equal([...html.matchAll(/<option /g)].length, ASCENDANCES_LDB.length + 1);
});

test('ascendance d\'un id absent du catalogue : conservée telle quelle par le formulaire', () => {
  const html = optionsAscendance(ASCENDANCES_LDB, 'fee-des-bois');
  assert.equal(valeurSelectionnee(html), 'fee-des-bois');
});

test('id inconnu échappé dans le HTML', () => {
  assert.ok(!optionsAscendance(ASCENDANCES_LDB, '"><b>').includes('<b>'));
});

test('libellé de source : livre et page, comme pour les créatures', () => {
  assert.equal(libelleSource({ livre: 'PHI', page: 12 }), 'Philosophie occulte p. 12');
  assert.equal(libelleSource({ livre: 'LDB', page: 300 }), 'Livre de base p. 300');
  assert.equal(libelleSource({ livre: 'ZZZ', page: 3 }), 'ZZZ p. 3');
});

test('libellé de source : sans page ou sans source, vide', () => {
  assert.equal(libelleSource(undefined), '');
  assert.equal(libelleSource({ livre: 'LDB' }), '');
});
