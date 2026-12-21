// O2-14 — « Temps de campagne » : un seul d100 quotidien oublié efface tous ceux déjà saisis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installer, fire, tick } from './faux-dom.helper.mjs';
const R = new URL('../../../', import.meta.url).href;
const { storeWith, combatOf, sheet } = await import(R + 'tests/unit/sequelles/soins-scenario.helper.js');
const { openCampaignTimeDialog } = await import(R + 'js/ui/v5-campaign-time-dialog.js');

test('les d100 quotidiens saisis restent quand il en manque un', async () => {
  const body = installer();
  const store = await storeWith({ combat: combatOf([sheet('patient')]) });
  const reg = await store.registerAftermathIncident({ operationId: 'i', participantId: 'patient', cause: 'combat' });
  assert.equal(reg.receipt.status, 'applied', 'contrôle : blessure non bandée suivie');
  void openCampaignTimeDialog({ Store: store });
  const dialog = body.children.find(node => node.tagName === 'DIALOG');
  const form = dialog.children[0];
  const champ = nom => dialog.all().find(node => node.attributes?.['aria-label'] === nom);
  champ('Durée écoulée').value = '5';
  champ('Unité de durée').value = 'days';
  champ('Motif MJ').value = 'Voyage';
  fire(form, 'submit'); await tick();
  const des = () => dialog.all().filter(node => node.dataset?.dailyCheck !== undefined);
  assert.equal(des().length, 5, 'contrôle : un champ par jour');
  // Le MJ remplit quatre jours sur cinq et oublie le dernier (20 : réussite, donc pas d'infection).
  des().forEach((input, index) => { if (index < 4) input.value = '20'; });
  fire(form, 'submit'); await tick();
  assert.equal(dialog.open, true, 'contrôle : le temps n’a pas avancé');
  assert.deepEqual(des().map(input => input.value), ['20', '20', '20', '20', ''], 'les quatre d100 saisis doivent rester');
});
