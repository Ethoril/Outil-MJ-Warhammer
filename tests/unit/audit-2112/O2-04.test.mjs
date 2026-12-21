// O2-04 : le sélecteur de Zone d'un participant garde l'ancienne Zone après Annuler ou une monture.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from './page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

const page = await pageImperium();
page.clic('[data-onglet="jouer"]');
const zone = id => page.seance.etat.rencontre.participants.find(p => p.id === id).zoneId;

test('après Annuler, la Zone affichée est la Zone réelle', () => {
  page.saisir('#zone-p-alix', 'z2');
  assert.equal(zone('alix'), 'z2', 'contrôle : le déplacement a eu lieu');
  page.clic('#annuler');
  assert.equal(zone('alix'), 'z1', 'contrôle : Annuler a remis Alix en z1');
  assert.equal(page.$('#zone-p-alix').value, zone('alix'), 'écran ≠ état');
});
test('après Annuler, les traits de Zone affichés sont les traits réels', () => {
  page.saisir('#traits-zone-z1', 'obscurite');
  const pose = JSON.stringify(page.seance.etat.rencontre.zones[0].traits);
  page.clic('#annuler');
  assert.deepEqual(page.seance.etat.rencontre.zones[0].traits, [], `contrôle : traits annulés (posés : ${pose}, ${page.message()})`);
  assert.equal(page.$('#traits-zone-z1').value, '', 'écran ≠ état');
});
