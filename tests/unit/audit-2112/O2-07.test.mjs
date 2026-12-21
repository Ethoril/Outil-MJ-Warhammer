// O2-07 : la Crise de foi donne « Phare de jugement » sans plafonner la Subtilité à 7 (IPG p. 33, cité dans campagne.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
const C = await import(new URL('../../../imperium/campagne.js', import.meta.url).href);

const patron = { nom: 'Vane', faction: 'inquisition', philosophie: C.PHILOSOPHIES_INQUISITION.find(p => p.axe === 'puritain').id, boons: [], liabilities: ['crisis-of-faith'] };
const depart = () => C.activerSubtilite(C.definirPatron(C.creerCampagne(), patron), { actif: true, note: 10 });

test('contrôle : modifierPatron plafonne bien à 7', () => {
  assert.equal(C.modifierPatron(depart(), { boons: ['beacon-of-judgement'] }).subtilite.note, 7);
});
test('declencherCriseDeFoi plafonne aussi à 7', () => {
  const c = C.declencherCriseDeFoi(depart(), { nouveauBoon: 'beacon-of-judgement', nouvellePhilosophie: C.PHILOSOPHIES_INQUISITION.find(p => p.axe === 'radical').id });
  assert.ok(c.patron.boons.includes('beacon-of-judgement'), 'contrôle : le Boon est posé');
  assert.equal(c.subtilite.note, 7);
});
