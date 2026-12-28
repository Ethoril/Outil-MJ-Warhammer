// Assistant d'attente des parcours navigateur, éprouvé sans navigateur (page simulée).
import test from 'node:test';
import assert from 'node:assert/strict';
import { attendre } from '../../helpers/attendre.mjs';

const pageSimulee = reponses => {
  let essais = 0;
  return { get essais() { return essais; }, evaluate: async () => { const r = reponses(essais++); if (r instanceof Error) throw r; return r; } };
};

test('attendre échoue au délai sur une condition toujours fausse, même asynchrone', async () => {
  const page = pageSimulee(() => false);
  await assert.rejects(attendre(page, async () => false, undefined, { delai: 150, pas: 20 }), /Condition jamais remplie après 150 ms/);
  assert.ok(page.essais > 2, 'la page est réellement interrogée plusieurs fois');
});

test('attendre rend la valeur dès que la condition devient vraie, erreurs passagères comprises', async () => {
  const page = pageSimulee(n => n === 0 ? new Error('Execution context was destroyed') : n < 3 ? false : 'prêt');
  assert.equal(await attendre(page, () => 'prêt', undefined, { delai: 1000, pas: 5 }), 'prêt');
  assert.equal(page.essais, 4);
});

test('attendre rapporte la dernière erreur d’évaluation', async () => {
  const page = pageSimulee(() => new TypeError('lecture de undefined'));
  await assert.rejects(attendre(page, () => true, undefined, { delai: 50, pas: 10, message: 'Pénitence' }), /Pénitence après 50 ms.*dernière erreur : lecture de undefined/);
});
