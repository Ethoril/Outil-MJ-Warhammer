// O2-02 : « Corruption de l'arme souillée » ignore le Porteur choisi et la case décochée.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from './page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

const page = await pageImperium();
page.clic('[data-onglet="jouer"]');
page.clic('[data-onglet="jouer"]');
const corruption = () => Object.fromEntries(page.seance.etat.rencontre.participants.map(p => [p.id, p.corruption]));

test('la Corruption va au Porteur affiché', () => {
  page.saisir('#lame-id', 'alix');
  page.clic('[data-action="corruption-daemonblade"]');
  assert.deepEqual(corruption(), { alix: 2, boris: 0, ganger: 0 });
});
test('case « Point de Destin dépensé » décochée : aucune Corruption', () => {
  const avant = corruption();
  page.saisir('#lame-destin', false);
  page.clic('[data-action="corruption-daemonblade"]');
  assert.deepEqual(corruption(), avant);
});
