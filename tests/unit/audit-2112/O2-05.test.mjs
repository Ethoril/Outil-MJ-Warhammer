// O2-05 : avec une rencontre en cours, le dé d'une action de Campagne reste dans sa case et se rejoue.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from './page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

async function tirer(rencontre) {
  const page = await pageImperium({ rencontre });
  page.clic('[data-onglet="campagne"]');
  const caseDe = () => page.$('#des-evenement-entre-missions input[data-champ-des]');
  caseDe().value = '42';
  caseDe().dispatchEvent({ type: 'input', bubbles: true });
  page.clic('#tirer-evenement');
  assert.equal(page.seance.etat.campagne?.evenements?.length, 1, 'contrôle : l’événement est tiré ; ' + page.message());
  const reste = caseDe().value;
  page.clic('#tirer-evenement');
  return { reste, tires: page.seance.etat.campagne.evenements.length };
}
test('sans rencontre : la case est vidée (contrôle)', async () => assert.deepEqual(await tirer(false), { reste: '', tires: 1 }));
test('avec une rencontre en cours : la case est vidée aussi', async () => assert.deepEqual(await tirer(true), { reste: '', tires: 1 }));
