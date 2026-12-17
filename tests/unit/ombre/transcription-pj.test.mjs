// Lot 05a. Validation de la transcription uniquement, hors apprentissage et hors repos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transcrireMagiePJ } from '../../../ombre/magie-pj.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { ASCENDANCES_LDB } from '../../../ombre/donnees/ascendances-ldb.js';

const valider = saisie => transcrireMagiePJ(saisie, SORTS);
const petit = 'air-brise';
const grand = 'sec-feerie-disparition';
const voie = SORTS.find(s => s.voie === 'magicien');
const ascendance = ASCENDANCES_LDB.find(a => a.niveau4?.alternative === 'sort');
const cas = { puissance: '1', ids: [grand, petit], niveau: 4, ascendance, ascendanceSort: true, ascendanceSortId: petit };

function refus(saisie, motif) {
  const r = valider(saisie);
  assert.match(r.erreurs.join(' '), motif);
  assert.equal(r.magie, null);
  assert.equal(r.ascendanceSortId, null);
  assert.deepEqual(r.maxima, {});
}

test('puissance absente, 0, 10 et entrées invalides', () => {
  for (const puissance of [undefined, null, '', '  ']) {
    assert.equal(valider({ puissance }).magie, null);
    refus({ puissance, ids: [petit] }, /Puissance/);
  }
  for (const puissance of [0, '0', 10, '10']) {
    const r = valider({ puissance, ids: [petit] });
    assert.equal(r.maxima[petit], Number(puissance) + 1);
    assert.equal(r.magie.puissance, Number(puissance));
  }
  for (const puissance of [false, true, 'abc', [], -1, 11, 0.1, '1.5']) refus({ puissance }, /Puissance/);
});

test('la transcription respecte le rang, la voie et les identifiants du catalogue', () => {
  refus({ puissance: 0, ids: [grand] }, /rang/i);
  refus({ puissance: 1, ids: [petit, petit] }, /double/i);
  refus({ puissance: 1, ids: ['feerie-disparition'] }, /inconnu/i);
  refus({ puissance: 1, ids: [voie.id] }, /voie/i);
  refus({ puissance: 1, ids: 'aucun' }, /liste/i);
  const mage = valider({ puissance: 1, ids: [voie.id], voies: { novice: voie.voie } });
  assert.deepEqual(mage.magie.sorts, [{ id: voie.id, rang: voie.rang }]);
});

test('niveau 4, l’ancien booléen ne choisit aucun sort, pas d’effet de réapprentissage', () => {
  refus({ ...cas, ascendanceSortId: null }, /compléter/);
  refus({ ...cas, ascendance: null }, /alternative/i);
  refus({ ...cas, niveau: 3 }, /niveau/i);
  refus({ ...cas, ids: [grand] }, /absent/);
  const original = structuredClone(cas);
  assert.deepEqual(valider(cas), {
    erreurs: [], magie: { puissance: 1, sorts: [{ id: grand, rang: 1 }, { id: petit, rang: 0 }] },
    maxima: { [grand]: 1, [petit]: 2 }, ascendanceSortId: petit
  });
  assert.deepEqual(cas, original);
  assert.equal(valider({ ...cas, ascendanceSort: false }).ascendanceSortId, null);
});
