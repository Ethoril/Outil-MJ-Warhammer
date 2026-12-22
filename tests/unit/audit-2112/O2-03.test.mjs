// O2-03 : premier affichage d'une séance reprise : la cible affichée n'est pas celle qui subit l'action.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium, texteDe } from './page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

const page = await pageImperium();
page.clic('[data-onglet="jouer"]'); // un seul rendu, comme demarrer() après une reprise ou un import

for (const [select, zone] of [['#corr-cible-expo', '#des-exposition'], ['#seuil-cible', '#des-test-seuil'], ['#lame-id', '#des-tirer-daemonblade'], ['#sanctity-id', '#des-fortify-sanctity']]) {
  test(`${select} : la personne affichée est celle de la zone de dés`, () => {
    assert.equal(page.$(select).value, page.$(zone).dataset.id, `affiché : ${texteDe(page.$(select))}`);
  });
}
// Contre-vérification du 22/12 : la noosphère avait gardé le même défaut.
for (const [select, zone, cle] of [['#noos-id', '#des-connexion-noosphere', 'id'], ['#duel-a', '#des-duel-noosphere', 'ida'], ['#duel-b', '#des-duel-noosphere', 'idb']]) {
  test(`${select} : la personne affichée est celle de la zone de dés`, () => {
    assert.equal(page.$(select).value, page.$(zone).dataset[cle], `affiché : ${texteDe(page.$(select))}`);
  });
}
test('« Exposer à la Corruption » touche la cible affichée', () => {
  const affiche = page.$('#corr-cible-expo').value;
  for (const el of page.doc.querySelectorAll('#des-exposition input[data-champ-des]')) { el.value = '96'; el.dispatchEvent({ type: 'input', bubbles: true }); }
  page.clic('#exposer-corruption');
  const touches = page.seance.etat.rencontre.participants.filter(p => p.corruption > 0).map(p => p.id);
  assert.deepEqual(touches, [affiche], page.message());
});
