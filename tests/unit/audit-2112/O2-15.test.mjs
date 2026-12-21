// O2-15 — Convalescence, volet d'un personnage : la saisie d'une maladie (ou d'une blessure) enregistrée reste ;
// un second clic l'enregistre en double. Le volet général, lui, se vide.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installer, fire, tick } from './faux-dom.helper.mjs';
const R = new URL('../../../', import.meta.url).href;
const { storeWith, combatOf, sheet } = await import(R + 'tests/unit/sequelles/soins-scenario.helper.js');
const { createV5AftermathPanel } = await import(R + 'js/ui/v5-aftermath-panel.js');
installer();

async function enregistrer(rendre, suffixe) {
  const store = await storeWith({ combat: combatOf([sheet('patient')]) });
  const panel = createV5AftermathPanel({ Store: store, refresh: () => {} });
  const vue = () => rendre(panel, store).all();
  const champ = (noeuds, nom) => noeuds.find(node => node.name === nom + suffixe);
  let noeuds = vue();
  const saisir = (nom, valeur) => { const input = champ(noeuds, nom); assert.ok(input, `champ ${nom + suffixe}`); input.value = valeur; fire(input, input.tagName === 'SELECT' ? 'change' : 'input'); };
  saisir('disease-patient', 'patient');
  saisir('disease-label', 'Fièvre');
  saisir('disease-duration', '3');
  const clic = async () => { fire(noeuds.find(node => node.textContent === 'Enregistrer la maladie'), 'click'); await tick(); };
  await clic();
  assert.equal(store.getAftermathState().diseases.length, 1, 'contrôle : maladie enregistrée');
  noeuds = vue();
  const reste = [champ(noeuds, 'disease-label').value, champ(noeuds, 'disease-duration').value];
  await clic();
  return { reste, maladies: store.getAftermathState().diseases.length };
}

test('contrôle : volet général, champs vidés, pas de doublon', async () => {
  assert.deepEqual(await enregistrer((panel, store) => panel.render(store.listParticipants()), ''), { reste: ['', ''], maladies: 1 });
});
test('volet d’un personnage : champs vidés, pas de doublon', async () => {
  assert.deepEqual(await enregistrer((panel, store) => panel.renderParticipantConvalescence('patient', store.listParticipants()), '-patient'), { reste: ['', ''], maladies: 1 });
});
