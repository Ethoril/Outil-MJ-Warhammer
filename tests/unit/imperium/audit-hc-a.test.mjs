// Audit Imperium hors combat, zone A (campagne), 26/12/2026 : tests rouges des constats A1, A2…
// Chaque test passe par la vraie page (tests/unit/audit-2112/page-imperium.helper.mjs) et affirme le comportement juste.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from '../audit-2112/page-imperium.helper.mjs';
after(() => setTimeout(() => process.exit(), 50));

/** Saisit un d100 dans la zone de dés `zoneId` (première case vide). */
function saisirDe(page, zoneId, valeur) {
  const caseDe = page.$('#' + zoneId + ' input[data-champ-des]');
  caseDe.value = String(valeur);
  caseDe.dispatchEvent({ type: 'input', bubbles: true });
}

async function ongletCampagne() {
  const page = await pageImperium({ rencontre: false });
  page.clic('[data-onglet="campagne"]');
  return page;
}

const derniere = (page, type) => (page.seance.etat.campagne?.journal ?? []).filter(e => e.type === type).at(-1);

// Core p. 189 : « When you have Advantage, you can choose to reverse the tens and the units dice
// if it would be more beneficial for you. » Exemple du livre : compétence 56, jet 72, inversé en 27 : réussite.
test('A1 — activité entre missions avec Avantage : le 72 doit pouvoir s’inverser en 27 (Core p. 189)', async () => {
  const page = await ongletCampagne();
  page.saisir('#camp-act-activite', 'devout-worship'); // Culte fervent : Lore (Théologie), Intermédiaire (+0)
  page.saisir('#camp-act-participant', 'alix');
  page.saisir('#camp-act-seuil', '56');
  page.saisir('#camp-act-avantages', '1');
  saisirDe(page, 'des-activite', 72);
  page.clic('#lancer-activite');
  const e = derniere(page, 'activite');
  assert.ok(e, 'contrôle : l’activité est jouée ; ' + page.message());
  assert.equal(e.resultat.jetLance, 72, 'contrôle : le jet saisi est 72');
  assert.equal(e.resultat.reussi, true, `Avantage ignoré : jet évalué ${e.resultat.jet}, DR ${e.resultat.dr}, échec enregistré`);
});

test('A1 — jauge de Subtilité avec Avantage : même inversion refusée (IPG p. 118, Core p. 189)', async () => {
  const page = await ongletCampagne();
  page.clic('[data-action="activer-subtilite"][data-actif="1"]');
  assert.equal(page.seance.etat.campagne?.subtilite?.actif, true, 'contrôle : Subtilité active ; ' + page.message());
  page.saisir('#camp-sub-participant', 'alix');
  page.saisir('#camp-sub-seuil', '56');
  page.saisir('#camp-sub-avantages', '1');
  saisirDe(page, 'des-jauger-subtilite', 72);
  page.clic('#jauger-subtilite');
  const e = derniere(page, 'jauger-subtilite');
  assert.ok(e, 'contrôle : la jauge est jouée ; ' + page.message());
  assert.equal(e.resultat.reussi, true, `Avantage ignoré : jet évalué ${e.resultat.jet}, échec enregistré`);
});

// Core p. 234, Income : « roll a Challenging (+0) Test using the chosen Skill » ; Training Rites :
// « Select a Skill that you have at least one Advance in to be [...] Test using it. If you succeed [...] ».
test('A2 — Revenus sans compétence saisie : l’effort ne doit pas être enregistré « sans test » (Core p. 234)', async () => {
  const page = await ongletCampagne();
  page.saisir('#camp-act-activite', 'income');
  page.saisir('#camp-act-participant', 'alix');
  const desDemandes = page.$('#des-activite').querySelectorAll('input[data-champ-des]').length;
  page.clic('#lancer-activite');
  const e = derniere(page, 'activite');
  const sansTest = e?.activiteId === 'income' && e.resultat === null;
  assert.ok(!sansTest, `Revenus enregistré sans aucun test (dés demandés : ${desDemandes}) ; message : « ${page.message()} »`);
});
