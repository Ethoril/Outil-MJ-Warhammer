// O2-06 : un Contact saisi avec une Influence de 0 est enregistré à +1.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from './page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

test('Influence 0 saisie = Influence 0 enregistrée', async () => {
  const page = await pageImperium({ rencontre: false });
  page.clic('[data-onglet="campagne"]');
  page.saisir('#camp-contact-nom', 'Docker Hask');
  page.saisir('#camp-contact-perso', 'alix');
  page.saisir('#camp-contact-influence', '0');
  page.clic('[data-action="ajouter-contact"]');
  assert.equal(page.seance.etat.campagne?.contacts?.length, 1, 'contrôle : ' + page.message());
  assert.equal(page.seance.etat.campagne.contacts[0].influence, 0);
});
