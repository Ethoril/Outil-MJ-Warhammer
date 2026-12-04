// Lot O1 — Règles de L'Ombre du Seigneur Démon (moteur pur, `ombre/regles.js`).
// Tests d'acceptation écrits avant le code (Claude). Pages : livre de base (LDB), page imprimée ;
// page PDF = page imprimée + 2. Rien d'inventé : chaque attendu cite sa page.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  ATTRIBUTS, modificateur, netAvantages, resoudreJet,
  AFFLICTIONS, desavantagesDesAfflictions, echecAutomatique, peutAgir, peutSeDeplacer,
  defenseEffective, avantagesContre, vitesseEffective, toursLentsSeulement,
  etatSante, vitesseGuerison, demiDegats, appliquerDegats, jetDestinee,
  effetsCorruption, declencheMarque, gagnerFolie, DEMENCES, consulterDemence, reductionFolie,
  ARMURES, defenseAvecArmure, penalitesArmure
} from '../../../ombre/regles.js';

// --- Attributs et jets (p. 31-33) -----------------------------------------------------------

test('quatre attributs, modificateur = valeur − 10 (p. 33)', () => {
  assert.deepEqual([...ATTRIBUTS], ['force', 'agilite', 'intellect', 'volonte']);
  assert.equal(modificateur(10), 0);
  assert.equal(modificateur(13), 3);
  assert.equal(modificateur(8), -2);
});

test('avantages et désavantages s’annulent un pour un (p. 32)', () => {
  assert.deepEqual(netAvantages(2, 1), { avantages: 1, desavantages: 0 });
  assert.deepEqual(netAvantages(2, 4), { avantages: 0, desavantages: 2 });
  assert.deepEqual(netAvantages(3, 3), { avantages: 0, desavantages: 0 });
  assert.deepEqual(netAvantages(), { avantages: 0, desavantages: 0 });
});

test('test : d20 + modificateur + bonus ≥ 10 (p. 31-32)', () => {
  const r = resoudreJet({ d20: 9, modificateur: 2 });
  assert.equal(r.complet, true);
  assert.equal(r.total, 11);
  assert.equal(r.reussi, true);
  assert.equal(resoudreJet({ d20: 7, modificateur: 2 }).reussi, false);
  assert.equal(resoudreJet({ d20: 8, modificateur: 0, bonus: 2 }).total, 10);
  assert.equal(resoudreJet({ d20: 8, modificateur: 0, bonus: 2 }).reussi, true, 'seuil atteint = succès');
});

test('avantages : on ajoute le meilleur d6 (exemple p. 32 : 1, 4, 6 → +6)', () => {
  const r = resoudreJet({ d20: 5, modificateur: 0, avantages: 3, d6: [1, 4, 6] });
  assert.equal(r.meilleurD6, 6);
  assert.equal(r.total, 11);
});

test('désavantages : on retranche le meilleur d6 (exemple p. 32 : 1, 3, 5, 5 → −5)', () => {
  const r = resoudreJet({ d20: 15, modificateur: 0, desavantages: 4, d6: [1, 3, 5, 5] });
  assert.equal(r.meilleurD6, 5);
  assert.equal(r.total, 10);
});

test('avantages nets : 2 avantages et 1 désavantage → un seul d6 ajouté (p. 32)', () => {
  const r = resoudreJet({ d20: 10, avantages: 2, desavantages: 1, d6: [4] });
  assert.deepEqual(r.net, { avantages: 1, desavantages: 0 });
  assert.equal(r.total, 14);
});

test('jet incomplet : d20 absent ou d6 manquants → complet false, total null', () => {
  assert.equal(resoudreJet({ d20: null }).complet, false);
  const r = resoudreJet({ d20: 10, avantages: 2, d6: [3] });
  assert.equal(r.complet, false);
  assert.equal(r.desManquants, 1);
  assert.equal(r.total, null);
  assert.equal(r.reussi, null);
});

test('attaque : seuil = Défense ou attribut de la cible (p. 31)', () => {
  assert.equal(resoudreJet({ d20: 12, modificateur: 2, seuil: 15 }).reussi, false);
  assert.equal(resoudreJet({ d20: 13, modificateur: 2, seuil: 15 }).reussi, true);
});

test('Jet d’attaque 20+ : total ≥ 20 et au moins 5 au-dessus du seuil (p. 114, p. 217)', () => {
  assert.equal(resoudreJet({ d20: 18, modificateur: 2, seuil: 15 }).jet20Plus, true, '20 contre 15');
  assert.equal(resoudreJet({ d20: 18, modificateur: 2, seuil: 16 }).jet20Plus, false, '20 contre 16 : marge 4');
  assert.equal(resoudreJet({ d20: 17, modificateur: 2, seuil: 10 }).jet20Plus, false, '19 : sous 20');
  assert.equal(resoudreJet({ d20: 20, modificateur: 5, seuil: 10 }).jet20Plus, true);
});

test('échec automatique imposé : total calculé mais reussi false', () => {
  const r = resoudreJet({ d20: 20, modificateur: 5, echecAuto: true });
  assert.equal(r.total, 25);
  assert.equal(r.reussi, false);
  assert.equal(r.jet20Plus, false);
});

test('cases de dés vides ou illisibles : jet incomplet ; d6 en trop ignorés (contre-vérification O1)', () => {
  assert.equal(resoudreJet({ d20: '' }).complet, false);
  assert.equal(resoudreJet({ d20: 0 }).complet, false);
  assert.equal(resoudreJet({ d20: 21 }).complet, false);
  assert.equal(resoudreJet({ d20: '12' }).total, 12);
  assert.equal(resoudreJet({ d20: 10, avantages: 1, d6: ['x'] }).complet, false);
  assert.equal(resoudreJet({ d20: 10, avantages: 1, d6: [7] }).complet, false);
  assert.equal(resoudreJet({ d20: 10, avantages: 2, desavantages: 1, d6: [2, 6] }).total, 12, 'un seul d6 net : le premier');
});

// --- Afflictions (p. 41-42) ---------------------------------------------------------------

const IDS_AFFLICTIONS = ['affaibli', 'assourdi', 'a-terre', 'aveugle', 'charme', 'contraint', 'effraye',
  'empoisonne', 'endormi', 'etourdi', 'fatigue', 'immobilise', 'inconscient', 'malade', 'ralenti',
  'saisi', 'stupefait', 'surpris', 'vulnerable'];

test('19 afflictions, chacune avec libellé et page 41 ou 42', () => {
  assert.deepEqual(Object.keys(AFFLICTIONS).sort(), [...IDS_AFFLICTIONS].sort());
  for (const id of IDS_AFFLICTIONS) {
    assert.equal(AFFLICTIONS[id].id, id);
    assert.equal(typeof AFFLICTIONS[id].libelle, 'string');
    assert.ok([41, 42].includes(AFFLICTIONS[id].page), id);
  }
  assert.equal(AFFLICTIONS['a-terre'].libelle, 'À terre');
  const p42 = ['malade', 'ralenti', 'saisi', 'stupefait', 'surpris', 'vulnerable'];
  for (const id of IDS_AFFLICTIONS) assert.equal(AFFLICTIONS[id].page, p42.includes(id) ? 42 : 41, `page de ${id}`);
  assert.equal(AFFLICTIONS.vulnerable.libelle, 'Vulnérable');
});

test('affaibli, empoisonné, fatigué, malade : 1 désavantage chacun ; une même affliction ne se cumule pas (p. 41-42)', () => {
  assert.equal(desavantagesDesAfflictions(['affaibli']), 1);
  assert.equal(desavantagesDesAfflictions(['empoisonne', 'empoisonne']), 1, 'doublon sans effet de plus');
  assert.equal(desavantagesDesAfflictions(['affaibli', 'empoisonne', 'fatigue', 'malade']), 4);
  assert.equal(desavantagesDesAfflictions([]), 0);
  assert.equal(desavantagesDesAfflictions(undefined), 0, 'absent = vide');
});

test('effrayé : 1 désavantage, 3 quand la source est en vue (p. 41)', () => {
  assert.equal(desavantagesDesAfflictions(['effraye']), 1);
  assert.equal(desavantagesDesAfflictions(['effraye'], { sourceEnVue: true }), 3);
});

test('à terre : 1 désavantage aux tests de Force et d’Agilité seulement (p. 41)', () => {
  assert.equal(desavantagesDesAfflictions(['a-terre'], { type: 'test', attribut: 'force' }), 1);
  assert.equal(desavantagesDesAfflictions(['a-terre'], { type: 'test', attribut: 'agilite' }), 1);
  assert.equal(desavantagesDesAfflictions(['a-terre'], { type: 'test', attribut: 'volonte' }), 0);
  assert.equal(desavantagesDesAfflictions(['a-terre'], { type: 'attaque', attribut: 'force' }), 0);
});

test('échecs automatiques : inconscient, endormi, stupéfait, surpris ; vulnérable sauf Perception (p. 41-42)', () => {
  for (const a of ['inconscient', 'endormi', 'stupefait', 'surpris']) assert.equal(echecAutomatique([a], { attribut: 'volonte' }), true, a);
  assert.equal(echecAutomatique(['vulnerable'], { attribut: 'force' }), true);
  assert.equal(echecAutomatique(['vulnerable'], { attribut: 'perception' }), false);
  assert.equal(echecAutomatique(['affaibli'], { attribut: 'force' }), false);
  assert.equal(echecAutomatique([], { attribut: 'force' }), false);
  assert.equal(echecAutomatique(['aveugle'], { attribut: 'perception', sens: 'vue' }), true);
  assert.equal(echecAutomatique(['aveugle'], { attribut: 'perception', sens: 'ouie' }), false);
  assert.equal(echecAutomatique(['assourdi'], { attribut: 'perception', sens: 'ouie' }), true);
  assert.equal(echecAutomatique(['endormi'], { attribut: 'perception' }), true);
});

test('agir et se déplacer (p. 41-42)', () => {
  for (const a of ['etourdi', 'inconscient', 'endormi', 'stupefait', 'surpris', 'vulnerable', 'contraint']) {
    assert.equal(peutAgir([a]), false, a);
  }
  assert.equal(peutAgir(['affaibli', 'a-terre']), true);
  for (const a of ['inconscient', 'endormi', 'stupefait', 'surpris', 'contraint']) {
    assert.equal(peutSeDeplacer([a]), false, a);
  }
  assert.equal(peutSeDeplacer(['etourdi']), true, 'étourdi : aucune action, le déplacement reste');
});

test('Défense 5 : inconscient, endormi (inconscient), vulnérable (p. 41-42)', () => {
  assert.equal(defenseEffective(17, ['inconscient']), 5);
  assert.equal(defenseEffective(17, ['endormi']), 5);
  assert.equal(defenseEffective(17, ['vulnerable']), 5);
  assert.equal(defenseEffective(17, ['affaibli']), 17);
});

test('attaques contre une créature affligée (p. 41-42)', () => {
  assert.deepEqual(avantagesContre(['a-terre'], { aPortee: true, contre: 'defense' }), { avantages: 1, desavantages: 0 });
  assert.deepEqual(avantagesContre(['a-terre'], { aPortee: false, contre: 'defense' }), { avantages: 0, desavantages: 1 });
  assert.deepEqual(avantagesContre(['a-terre'], { aPortee: true, contre: 'force' }), { avantages: 1, desavantages: 0 }, 'à portée : toute attaque');
  assert.deepEqual(avantagesContre(['a-terre'], { aPortee: false, contre: 'volonte' }), { avantages: 0, desavantages: 0 }, 'hors de portée : seulement contre la Défense');
  assert.deepEqual(avantagesContre(['aveugle'], { contre: 'agilite' }), { avantages: 1, desavantages: 0 });
  assert.deepEqual(avantagesContre(['aveugle'], { contre: 'volonte' }), { avantages: 0, desavantages: 0 });
  assert.deepEqual(avantagesContre(['immobilise'], { contre: 'volonte' }), { avantages: 1, desavantages: 0 });
  assert.deepEqual(avantagesContre(['stupefait'], { contre: 'defense' }), { avantages: 1, desavantages: 0 });
  assert.deepEqual(avantagesContre([], { contre: 'defense' }), { avantages: 0, desavantages: 0 });
  assert.deepEqual(avantagesContre(['endormi'], { aPortee: true, contre: 'defense' }), { avantages: 1, desavantages: 0 }, 'endormi = à terre (p. 41)');
});

test('Vitesse : immobilisé 0, aveuglé 2 au plus, ralenti moitié et sans bonus (p. 41-42)', () => {
  assert.equal(vitesseEffective(10, ['immobilise'], { bonus: 4 }), 0);
  assert.equal(vitesseEffective(10, ['aveugle']), 2);
  assert.equal(vitesseEffective(1, ['aveugle']), 1, 'sauf si sa vitesse normale est inférieure');
  assert.equal(vitesseEffective(1, ['aveugle'], { bonus: 4 }), 1, 'le bonus ne relève pas une vitesse normale inférieure à 2');
  assert.equal(vitesseEffective(10, [], { bonus: -12 }), 0, 'jamais négative');
  assert.equal(vitesseEffective(10, ['ralenti'], { bonus: 4 }), 5);
  assert.equal(vitesseEffective(10, [], { bonus: 2 }), 12);
  assert.equal(toursLentsSeulement(['ralenti']), true);
  assert.equal(toursLentsSeulement(['affaibli']), false);
});

// --- Santé, dégâts, mort (p. 34, 39-40) ----------------------------------------------------

test('blessé quand les dégâts atteignent la moitié de la Santé ; neutralisé à la Santé (p. 34, 40)', () => {
  assert.deepEqual(etatSante({ sante: 20, degats: 0 }), { blesse: false, neutralise: false });
  assert.deepEqual(etatSante({ sante: 20, degats: 9 }), { blesse: false, neutralise: false });
  assert.deepEqual(etatSante({ sante: 20, degats: 10 }), { blesse: true, neutralise: false });
  assert.deepEqual(etatSante({ sante: 45, degats: 22 }), { blesse: false, neutralise: false }, '2 × 22 < 45');
  assert.deepEqual(etatSante({ sante: 45, degats: 23 }), { blesse: true, neutralise: false });
  assert.deepEqual(etatSante({ sante: 20, degats: 20 }), { blesse: true, neutralise: true });
});

test('vitesse de guérison : quart de la Santé, minimum 1 (p. 34 ; Villageois Santé 10 → 2, écran p. 22)', () => {
  assert.equal(vitesseGuerison(10), 2);
  assert.equal(vitesseGuerison(20), 5);
  assert.equal(vitesseGuerison(3), 1);
});

test('demi-dégâts arrondis à l’inférieur (p. 39)', () => {
  assert.equal(demiDegats(7), 3);
  assert.equal(demiDegats(8), 4);
});

test('dégâts cumulés, plafonnés à la Santé (p. 39)', () => {
  const r = appliquerDegats({ sante: 20, degats: 5, montant: 6 });
  assert.equal(r.degats, 11);
  assert.equal(r.neutralise, false);
  assert.equal(r.mort, false);
});

test('une seule source ≥ Santé tue (p. 39)', () => {
  const r = appliquerDegats({ sante: 20, degats: 0, montant: 20, pj: true });
  assert.equal(r.mort, true);
  assert.equal(r.causeMort, 'source-unique');
  assert.equal(r.degats, 20);
});

test('neutralisé : à terre ; un PNJ meurt par défaut, un PJ est hors de combat (p. 40, p. 217)', () => {
  const pnj = appliquerDegats({ sante: 20, degats: 15, montant: 8 });
  assert.equal(pnj.degats, 20);
  assert.equal(pnj.neutralise, true);
  assert.equal(pnj.aTerre, true);
  assert.equal(pnj.mort, true);
  assert.equal(pnj.causeMort, 'pnj-neutralise');
  const pnjEpargne = appliquerDegats({ sante: 20, degats: 15, montant: 8, pnjSurvit: true });
  assert.equal(pnjEpargne.mort, false);
  assert.equal(pnjEpargne.inconscient1d3h, true);
  const pj = appliquerDegats({ sante: 20, degats: 15, montant: 8, pj: true });
  assert.equal(pj.mort, false);
  assert.equal(pj.horsDeCombat, true);
  assert.equal(pj.aTerre, true);
});

test('entrées hors règle : Santé absente refusée, montant négatif sans effet, appel à 0 sur un PNJ épargné', () => {
  assert.throws(() => appliquerDegats({ montant: 3 }), RangeError);
  assert.equal(appliquerDegats({ sante: 20, degats: 4, montant: -5 }).degats, 4);
  const r = appliquerDegats({ sante: 20, degats: 20, montant: 0 });
  assert.equal(r.mort, false, 'pas de seconde mort sans nouveaux dégâts');
  assert.equal(r.neutralise, true);
});

test('dégâts reçus déjà neutralisé : mort (p. 40)', () => {
  const r = appliquerDegats({ sante: 20, degats: 20, montant: 1, pj: true });
  assert.equal(r.mort, true);
  assert.equal(r.causeMort, 'deja-neutralise');
});

test('Corruption 9 ou plus : mort dès la neutralisation (p. 36)', () => {
  const r = appliquerDegats({ sante: 20, degats: 15, montant: 8, pj: true, corruption: 9 });
  assert.equal(r.mort, true);
  assert.equal(r.causeMort, 'corruption');
});

test('jet de destinée hors de combat : 1 agonise, 6 soigne 1 et affaibli 1 min, sinon rien (p. 40)', () => {
  assert.equal(jetDestinee({ etat: 'hors-de-combat', d6: 1 }).etat, 'agonise');
  const six = jetDestinee({ etat: 'hors-de-combat', d6: 6 });
  assert.equal(six.etat, 'retabli');
  assert.equal(six.soin, 1);
  assert.equal(six.affaibli1min, true);
  const rien = jetDestinee({ etat: 'hors-de-combat', d6: 3, roundsHorsDeCombat: 0 });
  assert.equal(rien.etat, 'hors-de-combat');
  assert.equal(rien.roundsHorsDeCombat, 1);
});

test('trois rounds hors de combat : inconscient 1d3 h, puis soigne 1 et affaibli 1 min (p. 40)', () => {
  const r = jetDestinee({ etat: 'hors-de-combat', d6: 4, roundsHorsDeCombat: 2 });
  assert.equal(r.etat, 'inconscient');
  assert.equal(r.inconscient1d3h, true);
  assert.equal(r.soin, 1);
  assert.equal(r.affaibli1min, true);
});

test('jet de destinée sans d6 lisible : incomplet, rien ne change ; état inconnu refusé', () => {
  const r = jetDestinee({ etat: 'agonise' });
  assert.equal(r.incomplet, true);
  assert.equal(r.etat, 'agonise');
  assert.equal(jetDestinee({}).etat, 'hors-de-combat');
  assert.throws(() => jetDestinee({ etat: 'xx', d6: 6 }), RangeError);
});

test('jet de destinée en agonie : 1 mort, 6 hors de combat (p. 40)', () => {
  assert.equal(jetDestinee({ etat: 'agonise', d6: 1 }).etat, 'mort');
  const six = jetDestinee({ etat: 'agonise', d6: 6 });
  assert.equal(six.etat, 'hors-de-combat');
  assert.equal(six.roundsHorsDeCombat, 0);
  assert.equal(jetDestinee({ etat: 'agonise', d6: 4 }).etat, 'agonise');
});

test('Corruption 7-8 : −1 au d6 de destinée, lu à la lettre (p. 36, arbitrage du MJ du 04/12)', () => {
  assert.equal(jetDestinee({ etat: 'hors-de-combat', d6: 2, corruption: 7 }).etat, 'agonise');
  assert.equal(jetDestinee({ etat: 'hors-de-combat', d6: 6, corruption: 8 }).etat, 'hors-de-combat', '6 − 1 = 5 : sans effet');
  assert.equal(jetDestinee({ etat: 'agonise', d6: 2, corruption: 7 }).etat, 'mort');
  assert.equal(jetDestinee({ etat: 'hors-de-combat', d6: 2, corruption: 6 }).etat, 'hors-de-combat');
  assert.equal(jetDestinee({ etat: 'hors-de-combat', d6: 1, corruption: 7 }).etat, 'agonise', '1 − 1 = 0');
  assert.equal(jetDestinee({ etat: 'agonise', d6: 1, corruption: 8 }).etat, 'mort', '1 − 1 = 0');
});

// --- Corruption (p. 36) ---------------------------------------------------------------------

test('effets de la Corruption par palier (p. 36)', () => {
  assert.deepEqual(effetsCorruption(0), { desavantageSocial: false, malusDestinee: 0, mortSiNeutralise: false });
  assert.deepEqual(effetsCorruption(3), { desavantageSocial: false, malusDestinee: 0, mortSiNeutralise: false });
  assert.deepEqual(effetsCorruption(4), { desavantageSocial: true, malusDestinee: 0, mortSiNeutralise: false });
  assert.deepEqual(effetsCorruption(7), { desavantageSocial: true, malusDestinee: 1, mortSiNeutralise: false });
  assert.deepEqual(effetsCorruption(9), { desavantageSocial: true, malusDestinee: 1, mortSiNeutralise: true });
  assert.deepEqual(effetsCorruption(undefined), { desavantageSocial: false, malusDestinee: 0, mortSiNeutralise: false });
});

test('Marque des ténèbres quand le d20 est inférieur à la nouvelle Corruption (p. 36)', () => {
  assert.equal(declencheMarque(3, 4), true);
  assert.equal(declencheMarque(4, 4), false);
});

// --- Folie (p. 35) --------------------------------------------------------------------------

test('gain de Folie : effrayé autant de rounds que la nouvelle Folie (p. 35)', () => {
  const r = gagnerFolie({ folie: 2, volonte: 12, gain: 1 });
  assert.equal(r.folie, 3);
  assert.equal(r.effrayeRounds, 3);
  assert.equal(r.testVolonteSinonStupefait, false);
  assert.equal(r.fou, false);
});

test('déjà effrayé : test de Volonté ou stupéfait 1 round (p. 35)', () => {
  const r = gagnerFolie({ folie: 2, volonte: 12, gain: 1, effraye: true });
  assert.equal(r.testVolonteSinonStupefait, true);
  assert.equal(r.effrayeRounds, 3, 'effrayé de nouveau, « également » stupéfait');
});

test('Folie plafonnée à la Volonté ; au plafond, démence et l’effrayé du gain est perdu (p. 35)', () => {
  const r = gagnerFolie({ folie: 10, volonte: 11, gain: 4 });
  assert.equal(r.folie, 11);
  assert.equal(r.fou, true);
  assert.equal(r.effrayeRounds, 0);
  assert.equal(r.retirerEffroiFolie, true, '« vous perdez l’affliction effrayé due au cumul de Folie »');
  assert.equal(gagnerFolie({ folie: 2, volonte: 12, gain: 0 }).effrayeRounds, 0, 'sans gain, rien');
  assert.equal(gagnerFolie({ folie: 2, volonte: 12, gain: -3 }).folie, 2);
});

test('table des Démences sur 1d20 (p. 35)', () => {
  const attendu = { 1: 'mort', 2: 'catatonie', 3: 'automutilation', 4: 'horrifie', 5: 'horrifie', 6: 'ecoeure', 7: 'ecoeure',
    8: 'hallucinations', 9: 'hallucinations', 10: 'violence', 11: 'violence', 12: 'panique', 13: 'panique',
    14: 'confusion', 15: 'confusion', 16: 'rage', 17: 'rage', 18: 'resolu', 19: 'resolu', 20: 'revelation' };
  for (const [d20, id] of Object.entries(attendu)) assert.equal(consulterDemence(Number(d20)).id, id, d20);
  assert.equal(DEMENCES.length, 12);
  for (const d of DEMENCES) assert.equal(d.page, 35);
  assert.equal(consulterDemence(6).libelle, 'Écœuré');
});

test('fin de démence : Folie réduite de 1d6 + modificateur de Volonté, minimum 1 (p. 35)', () => {
  assert.equal(reductionFolie(3, 2), 5);
  assert.equal(reductionFolie(1, -3), 1);
});

// --- Défense et armures (p. 34, 100-101) ---------------------------------------------------

test('table des armures (p. 101)', () => {
  const t = Object.fromEntries(ARMURES.map(a => [a.id, a]));
  assert.deepEqual(Object.keys(t).sort(), ['brigandine', 'cuir-bouilli', 'cuir-souple', 'ecailles', 'harnois', 'mailles', 'plate-et-mailles'].sort());
  assert.equal(t['cuir-souple'].forceMin, null);
  assert.equal(t['cuir-bouilli'].forceMin, 11);
  assert.equal(t.brigandine.defense, 13);
  assert.equal(t.mailles.forceMin, 13);
  assert.equal(t.harnois.defense, 18);
  assert.equal(t.harnois.forceMin, 15);
  assert.equal(t.harnois.categorie, 'lourde');
  assert.equal(t.mailles.categorie, 'moyenne');
  assert.equal(t.brigandine.categorie, 'legere');
  for (const a of ARMURES) assert.equal(a.page, 101);
});

test('Défense : Agilité sans armure, armure qui ajoute ou remplace, bouclier, plafond 25 (p. 34, 101, 103)', () => {
  assert.equal(defenseAvecArmure({ agilite: 13 }), 13);
  assert.equal(defenseAvecArmure({ agilite: 13, armure: 'cuir-souple' }), 14);
  assert.equal(defenseAvecArmure({ agilite: 13, armure: 'cuir-bouilli' }), 15);
  assert.equal(defenseAvecArmure({ agilite: 13, armure: 'mailles' }), 15);
  assert.equal(defenseAvecArmure({ agilite: 13, armure: 'harnois', bouclier: 2 }), 20);
  assert.equal(defenseAvecArmure({ agilite: 24, armure: 'cuir-bouilli', bouclier: 2 }), 25);
  assert.equal(defenseAvecArmure({ agilite: 16, armure: 'brigandine' }), 13, 'une valeur fixe remplace l’Agilité (p. 34)');
});

test('pénalités d’armure : lourde −2 Vitesse ; Force insuffisante : 1 désavantage Force/Agilité et −2 Vitesse de plus (p. 100)', () => {
  assert.deepEqual(penalitesArmure({ force: 15, armure: 'harnois' }), { malusVitesse: 2, desavantagesForceAgilite: 0 });
  assert.deepEqual(penalitesArmure({ force: 12, armure: 'harnois' }), { malusVitesse: 4, desavantagesForceAgilite: 1 });
  assert.deepEqual(penalitesArmure({ force: 12, armure: 'mailles' }), { malusVitesse: 2, desavantagesForceAgilite: 1 });
  assert.deepEqual(penalitesArmure({ force: 8, armure: 'cuir-souple' }), { malusVitesse: 0, desavantagesForceAgilite: 0 });
  assert.deepEqual(penalitesArmure({ force: 10 }), { malusVitesse: 0, desavantagesForceAgilite: 0 });
});

// --- Pureté du module ---------------------------------------------------------------------

test('module pur : aucun import, ni DOM, ni hasard', () => {
  const src = readFileSync(new URL('../../../ombre/regles.js', import.meta.url), 'utf8');
  assert.equal(/^\s*import\s/m.test(src), false, 'aucun import');
  assert.equal(/Math\.random|document\.|window\./.test(src), false);
});
