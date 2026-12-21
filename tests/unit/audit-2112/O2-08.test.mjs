// O2-08 : formulaires de Préparer vidés par un refus ou un changement d'onglet (Cthulhu, L'Ombre, arme d'Imperium).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from './page-jeu.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

const lire = page => { const e = page.doc.querySelector('#form-profil [name="nom"], #form-arme [name="nom"]'); return e ? e.value : '(formulaire absent)'; };

test('Cthulhu : une caractéristique oubliée ne vide pas la fiche', async () => {
  const page = await ouvrir('cthulhu');
  page.clic('[data-action="nouveau-profil"]');
  page.saisir('#form-profil [name="nom"]', 'Harvey Walters');
  for (const c of ['FOR', 'CON', 'TAI', 'DEX', 'INT']) page.saisir(`#form-profil [name="carac-${c}"]`, '50'); // POU oublié
  page.saisir('#form-profil [name="competences"]', 'Bibliothèque 60\nEsquive 40');
  page.envoyer('#form-profil');
  assert.match(page.message(), /POU est obligatoire/, 'contrôle : l’outil refuse et dit pourquoi');
  assert.equal(lire(page), 'Harvey Walters');
});
test('Cthulhu : passer par Jouer ne vide pas la fiche', async () => {
  const page = await ouvrir('cthulhu');
  page.clic('[data-action="nouveau-profil"]');
  page.saisir('#form-profil [name="nom"]', 'Harvey Walters');
  page.clic('[data-onglet="jouer"]');
  page.clic('[data-onglet="preparer"]');
  assert.equal(lire(page), 'Harvey Walters');
});
test('Cthulhu : des dés de dégâts mal écrits ne vident pas l’arme', async () => {
  const page = await ouvrir('cthulhu');
  page.clic('[data-action="nouvelle-arme"]');
  page.saisir('#form-arme [name="nom"]', 'Canne-épée');
  page.saisir('#form-arme [name="des"]', '1D');
  page.envoyer('#form-arme');
  assert.match(page.message(), /invalides/, 'contrôle');
  assert.equal(lire(page), 'Canne-épée');
});
test('L’Ombre : passer par la Bibliothèque ne vide pas la fiche', async () => {
  const page = await ouvrir('ombre');
  page.clic('[data-action="nouveau-profil"]');
  page.saisir('#form-profil [name="nom"]', 'Mirko');
  page.clic('[data-onglet="jouer"]');
  page.clic('[data-onglet="preparer"]');
  assert.equal(lire(page), 'Mirko');
});
test('Imperium : une arme refusée ne vide pas le formulaire', async () => {
  const page = await ouvrir('imperium');
  page.clic('[data-action="nouvelle-arme"]');
  page.saisir('#form-arme [name="nom"]', 'Hallebarde de garde');
  page.clic('[data-onglet="jouer"]');
  page.clic('[data-onglet="preparer"]');
  assert.equal(lire(page), 'Hallebarde de garde');
});
