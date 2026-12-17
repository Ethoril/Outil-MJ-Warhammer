// Lot D (Reikland Miscellanea, L31) : les 49 sorts sont trouvables sur le site — recherche par nom français ou anglais,
// sélecteur de sorts des PNJ, Bibliothèque (instantané du référentiel) et profils JSON.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getAllSpellContracts } from '../../../js/core/v5-spell-contracts.js';
import { resolveSpellName, spellChoices } from '../../../js/core/magic-lists.js';

const snapshot = JSON.parse(readFileSync(new URL('../../../js/data/reference-snapshot.json', import.meta.url), 'utf8'));
const reikland = getAllSpellContracts().filter(contract => contract.sourceBook === 'L31');

test('L31 : 49 sorts au catalogue des contrats', () => {
  assert.equal(reikland.length, 49);
});

test('recherche : Cuisson éclair et Flashcook désignent le même sort', () => {
  assert.equal(resolveSpellName('Cuisson éclair'), 'Cuisson éclair');
  assert.equal(resolveSpellName('Flashcook'), 'Cuisson éclair');
});

test('recherche : chaque sort de L31 se retrouve par son nom français et par son nom anglais', () => {
  for (const contract of reikland) {
    assert.equal(resolveSpellName(contract.name), contract.name, contract.name);
    assert.equal(resolveSpellName(contract.canonicalName), contract.name, contract.canonicalName);
  }
});

test('sélecteur des PNJ : les 49 sorts sont proposés sans liste', () => {
  const choix = spellChoices({});
  const noms = new Set([...choix.own, ...choix.others].map(row => row.name));
  assert.deepEqual(reikland.filter(contract => !noms.has(contract.name)).map(contract => contract.name), []);
});

test('Bibliothèque : les 49 sorts sont dans l’instantané du référentiel, NI identique au contrat', () => {
  const parNom = new Map(snapshot.magic.spells.map(spell => [spell.nom, spell]));
  for (const contract of reikland) {
    const ligne = parNom.get(contract.name);
    assert.ok(ligne, contract.name);
    assert.equal(Number(ligne.cn), Number(contract.cn), contract.name);
  }
});
