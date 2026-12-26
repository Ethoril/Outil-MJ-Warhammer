// Tests de campagne : l'Avantage inverse le d100 quand cela profite (Core p. 189) et une activité dont la
// compétence est au choix du joueur exige qu'on la saisisse (Core p. 234 ; PL p. 138 ; MRG p. 113-114).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pageImperium } from '../audit-2112/page-imperium.helper.mjs';
import {
  creerCampagne, resoudreActiviteEntreMissions, resoudreRequisitionInquisition, resoudreDebriefing
} from '../../../imperium/campagne.js';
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
const des72 = () => ({ d100: () => 72 });
const alix = { id: 'alix', competences: {}, carac: { Soc: 56 } };

// Core p. 189 : « When you have Advantage, you can choose to reverse the tens and the units dice
// if it would be more beneficial for you. » Exemple du livre : compétence 56, jet 72, inversé en 27.
test('Avantage : l’activité entre missions retient 27 au lieu de 72 (Core p. 189)', async () => {
  const page = await ongletCampagne();
  page.saisir('#camp-act-activite', 'devout-worship'); // Culte fervent : Lore (Théologie), Intermédiaire (+0)
  page.saisir('#camp-act-participant', 'alix');
  page.saisir('#camp-act-seuil', '56');
  page.saisir('#camp-act-avantages', '1');
  saisirDe(page, 'des-activite', 72);
  page.clic('#lancer-activite');
  const e = derniere(page, 'activite');
  assert.ok(e, 'l’activité est jouée ; ' + page.message());
  assert.equal(e.resultat.jetLance, 72);
  assert.equal(e.resultat.jet, 27);
  assert.equal(e.resultat.reussi, true, `jet évalué ${e.resultat.jet}, DR ${e.resultat.dr}`);
  assert.equal(e.resultat.dr, 3);
});

test('Avantage : la jauge de Subtilité retient aussi 27 (IPG p. 118, Core p. 189)', async () => {
  const page = await ongletCampagne();
  page.clic('[data-action="activer-subtilite"][data-actif="1"]');
  assert.equal(page.seance.etat.campagne?.subtilite?.actif, true, 'Subtilité active ; ' + page.message());
  page.saisir('#camp-sub-participant', 'alix');
  page.saisir('#camp-sub-seuil', '56');
  page.saisir('#camp-sub-avantages', '1');
  saisirDe(page, 'des-jauger-subtilite', 72);
  page.clic('#jauger-subtilite');
  const e = derniere(page, 'jauger-subtilite');
  assert.ok(e, 'la jauge est jouée ; ' + page.message());
  assert.equal(e.resultat.jet, 27);
  assert.equal(e.resultat.reussi, true);
});

test('Avantage : la réquisition et le débriefing retiennent aussi 27 (IPG p. 98-99 ; IGG p. 60 ; Core p. 189)', () => {
  const req = resoudreRequisitionInquisition(creerCampagne(), { participant: alix, factionId: 'administratum', avantages: ['manuel'] }, des72());
  assert.equal(req.resultat.jet, 27);
  assert.equal(req.resultat.reussi, true);
  const deb = resoudreDebriefing(creerCampagne(), { participant: alix, avantages: ['manuel'] }, des72());
  assert.equal(deb.resultat.jet, 27);
  assert.equal(deb.resultat.reussi, true);
});

test('Désavantage : l’inversion reste imposée quand elle aggrave (28 → 82, Core p. 189)', () => {
  const r = resoudreDebriefing(creerCampagne(), { participant: alix, desavantages: ['manuel'] }, { d100: () => 28 });
  assert.equal(r.resultat.jet, 82);
  assert.equal(r.resultat.reussi, false);
});

// Core p. 234, Income : « roll a Challenging (+0) Test using the chosen Skill ».
test('Revenus sans compétence saisie : refus qui dit quoi saisir, rien au journal (Core p. 234)', async () => {
  const page = await ongletCampagne();
  page.saisir('#camp-act-activite', 'income');
  page.saisir('#camp-act-participant', 'alix');
  page.clic('#lancer-activite');
  assert.equal(derniere(page, 'activite'), undefined, 'aucun effort enregistré « sans test »');
  assert.match(page.message(), /saisissez la compétence testée/);
});

test('Compétence au choix : les quatre activités concernées refusent sans compétence, jouent avec', () => {
  for (const activiteId of ['income', 'training-rites', 'protocoles-monofocus', 'high-risk-income']) {
    assert.throws(() => resoudreActiviteEntreMissions(creerCampagne(), { activiteId, participant: alix }, des72()),
      /saisissez la compétence testée/, activiteId);
    const r = resoudreActiviteEntreMissions(creerCampagne(), { activiteId, participant: alix, competence: 'Rapport', seuil: 40 }, des72());
    assert.equal(r.resultat.jetLance, 72, activiteId);
  }
  // Une activité sans test (ni compétence ni difficulté) reste jouée sans dé.
  const libre = resoudreActiviteEntreMissions(creerCampagne(), { activiteId: 'entrainement-au-combat', participant: alix });
  assert.equal(libre.resultat, null);
});
