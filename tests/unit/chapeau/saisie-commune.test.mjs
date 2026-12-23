// Lot 7A : saisie commune aux pages de Cthulhu, d'Imperium et de L'Ombre (js/core/saisie-commune.js) et réexports des jeux.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validerEntier, lireCompetences, ecrireCompetences, analyserExpression, lancerExpression } from '../../../js/core/saisie-commune.js';
import * as saisieCthulhu from '../../../cthulhu/saisie-des.js';
import * as saisieImperium from '../../../imperium/saisie-des.js';
import * as saisieOmbre from '../../../ombre/saisie-des.js';
import * as reglesCthulhu from '../../../cthulhu/regles.js';
import * as reglesImperium from '../../../imperium/regles.js';
import * as seanceCthulhu from '../../../cthulhu/seance.js';
import * as seanceImperium from '../../../imperium/seance.js';

const D100 = { min: 1, max: 100, libelle: 'd100' };

test('validerEntier : saisie vide ou blanche refusée, message en français', () => {
  for (const brut of ['', '   ', null, undefined]) {
    assert.deepEqual(validerEntier(brut, D100), { ok: false, message: 'd100 : aucune valeur saisie (un entier de 1 à 100 attendu).' });
  }
});

test('validerEntier : hors bornes refusé, bornes incluses acceptées', () => {
  assert.deepEqual(validerEntier('0', D100), { ok: false, message: 'd100 : 0 est hors limites (un entier de 1 à 100 attendu).' });
  assert.deepEqual(validerEntier('101', D100), { ok: false, message: 'd100 : 101 est hors limites (un entier de 1 à 100 attendu).' });
  assert.deepEqual(validerEntier('1', D100), { ok: true, valeur: 1 });
  assert.deepEqual(validerEntier(' 100 ', D100), { ok: true, valeur: 100 });
  assert.deepEqual(validerEntier('-1', { min: 0, max: Infinity, libelle: 'Dégâts' }),
    { ok: false, message: 'Dégâts : -1 est hors limites (un entier d’au moins 0 attendu).' });
});

test('validerEntier : non entier refusé (décimal, lettres, expression)', () => {
  for (const brut of ['4.5', '4,5', 'abc', '1d6', '1e2', 'NaN']) {
    const r = validerEntier(brut, D100);
    assert.equal(r.ok, false, brut);
    assert.equal(r.message, `d100 : « ${brut} » n’est pas un entier (un entier de 1 à 100 attendu).`);
  }
});

test('analyse tolérante (Cthulhu, Imperium) : vide ou « 0 » sans terme, texte parasite ignoré', () => {
  assert.deepEqual(analyserExpression(''), []);
  assert.deepEqual(analyserExpression('0'), []);
  assert.deepEqual(analyserExpression(undefined), []);
  assert.deepEqual(analyserExpression('1D10 + 2'), [{ signe: 1, n: 1, faces: 10 }, { signe: 1, n: 2, faces: 0 }]);
  assert.deepEqual(analyserExpression('-1D4'), [{ signe: -1, n: 1, faces: 4 }]);
  assert.deepEqual(analyserExpression('d6 bonus'), [{ signe: 1, n: 1, faces: 6 }]);
  assert.deepEqual(analyserExpression('abc'), []);
});

test('analyse stricte (L’Ombre) : vide, texte parasite ou aucun terme → RangeError', () => {
  assert.deepEqual(analyserExpression('2d6 + 1', { stricte: true }), [{ signe: 1, n: 2, faces: 6 }, { signe: 1, n: 1, faces: 0 }]);
  assert.deepEqual(analyserExpression('0', { stricte: true }), [{ signe: 1, n: 0, faces: 0 }]);
  for (const expr of ['', undefined, 'd6 bonus', 'abc', '1d6+']) {
    assert.throws(() => analyserExpression(expr, { stricte: true }), { name: 'RangeError', message: `Expression de dés invalide : « ${expr} ».` });
  }
});

test('lancerExpression : même tirage dans les deux modes, avec le hasard fourni', () => {
  const rng = () => 0.5; // chaque dé tombe au milieu : 1 + floor(0,5 × faces)
  assert.equal(lancerExpression('2d6+1', rng), 9);
  assert.equal(lancerExpression('2d6+1', rng, { stricte: true }), 9);
  assert.equal(lancerExpression('', rng), 0);
  assert.throws(() => lancerExpression('', rng, { stricte: true }), RangeError);
  assert.equal(saisieOmbre.tirerCase('1d6 + 2', rng), 6);
  assert.throws(() => saisieOmbre.tirerCase('1d6 bonus', rng), RangeError);
});

test('lireCompetences : l’exemple du refus est un paramètre ; chaque jeu garde le sien', () => {
  assert.deepEqual(lireCompetences('Esquive 40\n\nMêlée : 35 %'), { Esquive: 40, Mêlée: 35 });
  assert.throws(() => lireCompetences('Esquive'), { message: 'Compétence illisible : « Esquive » (forme attendue : Esquive 40).' });
  assert.throws(() => lireCompetences('Esquive', { exemple: 'Tir 30' }), { message: 'Compétence illisible : « Esquive » (forme attendue : Tir 30).' });
  assert.throws(() => seanceCthulhu.lireCompetences('???'), { message: 'Compétence illisible : « ??? » (forme attendue : Esquive 40).' });
  assert.throws(() => seanceImperium.lireCompetences('???'), { message: 'Compétence illisible : « ??? » (forme attendue : Mêlée 40).' });
  assert.equal(ecrireCompetences({ Esquive: 40, Vide: null, Tir: 30 }), 'Esquive : 40\nTir : 30');
  assert.equal(ecrireCompetences(undefined), '');
});

test('les modules des jeux réexportent la saisie commune (une seule définition)', () => {
  for (const m of [saisieCthulhu, saisieImperium, saisieOmbre]) assert.equal(m.validerEntier, validerEntier);
  for (const m of [reglesCthulhu, reglesImperium]) {
    assert.equal(m.analyserExpression, analyserExpression);
    assert.equal(m.lancerExpression, lancerExpression);
  }
  for (const m of [seanceCthulhu, seanceImperium]) assert.equal(m.ecrireCompetences, ecrireCompetences);
});
