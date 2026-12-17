// Lot A — Reikland Miscellanea (L31) : lignes de la feuille Magie et miroir du dépôt.
import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../../../js/data/reference-snapshot.json' with { type: 'json' };
import { parseReferenceCSV } from '../../../js/core/reference-catalog.js';
import { reiklandSpells, reiklandHeader, reiklandCsv, mirrorCsv } from '../../helpers/reikland-source.js';

const MIRROR = parseReferenceCSV(mirrorCsv());
const MIRROR_BASE = MIRROR.slice(1, 401);   // les 400 sorts d'avant L31

describe('Reikland Miscellanea — CSV du lot et miroir de la feuille', () => {
  test('le CSV du lot : 49 lignes de 7 colonnes, NI entier, en-tête de la feuille', () => {
    const table = parseReferenceCSV(reiklandCsv());
    assert.deepEqual(reiklandHeader, MIRROR[0]);
    assert.equal(table.length, 50);
    for (const row of table) assert.equal(row.length, 7);
    for (const s of reiklandSpells) assert.ok(Number.isInteger(s.cn) && s.cn >= 0, s.nom);
  });
  test('le Type de chaque ligne existe déjà dans la feuille (la fiche s’en sert pour le coût en XP)', () => {
    const types = new Set(MIRROR_BASE.map(r => r[1]));
    for (const s of reiklandSpells) assert.ok(types.has(s.type), s.nom + ' : Type inconnu « ' + s.type + ' »');
  });
  test('aucun nom déjà présent, aucun doublon dans le lot', () => {
    const names = new Set(MIRROR_BASE.map(r => r[0]));
    for (const s of reiklandSpells) assert.ok(!names.has(s.nom), s.nom + ' existe déjà');
    assert.equal(new Set(reiklandSpells.map(s => s.nom)).size, 49);
  });
  test('aucune cellule ne commence par « = » ou « + » (formule de tableur) ; aucun « yard » (yards = mètres)', () => {
    for (const s of reiklandSpells) for (const cell of s.row) {
      assert.doesNotMatch(cell, /^[=+]/, s.nom);
      assert.doesNotMatch(cell, /yard/i, s.nom);
    }
  });
  test('le miroir contient 449 lignes : les 49 du lot, dans l’ordre, à la fin', () => {
    assert.equal(MIRROR.length - 1, 449);
    assert.deepEqual(MIRROR.slice(401), reiklandSpells.map(s => s.row));
  });
  test('le snapshot (catalogue public) suit le miroir : 449 sorts, les 49 lus depuis le CSV du lot', () => {
    assert.equal(snapshot.magic.spells.length, 449);
    for (const s of reiklandSpells) {
      const entry = snapshot.magic.spells.find(x => x.nom === s.nom);
      assert.ok(entry, s.nom);
      assert.equal(entry.type, s.type);
      assert.equal(entry.cn, s.cn);
    }
  });
  test('Allié de Wyssan : Peur (1), note de la valeur imprimée (décision 7 du MJ)', () => {
    const wyssan = reiklandSpells.find(s => s.canonical === 'Wyssan’s Ally');
    const note = 'imprimé Fear (10) p. 108, coquille corrigée par le MJ';
    assert.match(wyssan.description, /Fear \(1\)/);
    assert.ok(wyssan.description.includes(note), 'note citant la valeur imprimée');
    assert.doesNotMatch(wyssan.description.replace(note, ''), /Fear \(10/, 'hors de la note, seule Fear (1) subsiste');
  });
});
