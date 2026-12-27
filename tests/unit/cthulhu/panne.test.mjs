// Cthulhu 7e, lot 2 : pannes d'armes à feu (Manuel du Gardien p. 102, 404, 87 ; exemple p. 106). Jouées par la rencontre, dés
// saisis par le MJ (`fournisseurStrict`) : un dé que le moteur demande sans qu'il soit prévu fait échouer le test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil, normaliserArme, validerArme } from '../../../cthulhu/profils.js';
import { reserveDeDepart, ARMES_DEPART } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution, planAction } from '../../../cthulhu/saisie-des.js';
import { pouvoirsDeLaRencontre } from '../../../cthulhu/projection-carte.js';
import { reconstruireReserve } from '../../../cthulhu/seance.js';

const feu = (id, extra) => ({ id, nom: id, competence: 'Armes de poing', des: '1D10', empalante: true, type: 'feu', portee: 15, capacite: 6, ...extra });
const PJ = (id, nom, chance, tir, armeTir) => ({ id, nom, kind: 'PJ', chance, carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 },
  competences: { 'Corps à corps': 50, 'Armes de poing': tir, Esquive: 50, Mécanique: 30 }, armeMelee: 'couteau-grand', armeTir });
let RESERVE = reserveDeDepart();
for (const a of [feu('auto-98', { panne: 98 }), feu('levier-98', { panne: 98, mecanisme: 'levier' }), feu('revolver-98', { panne: 98, mecanisme: 'cartouche' }), feu('sans-panne', {})]) RESERVE = ajouterArme(RESERVE, a);
for (const p of [PJ('hale', 'Margaret Hale', 70, 60, 'auto-98'), PJ('lindqvist', 'Pr Arthur Lindqvist', 40, 20, 'revolver-38'), PJ('tireur', 'Tireur maladroit', 55, 40, 'levier-98')]) RESERVE = ajouterProfil(RESERVE, p);

const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));
const avecArme = (s, id, armeId) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, armeTir: armeId, munitions: 6 } : p)), armes: { ...s.armes, [armeId]: RESERVE.armes[armeId] } });
const textes = s => s.journal.map(j => j.texte).join('\n');
const tirer = (s, tireurId, jet, extra = {}) => R.tirer(s, { tireurId, cibleId: 'profond', distance: 10, ...extra }, fournisseurStrict({ d100: [jet] }));
const resoudre = (s, lancers = []) => R.resoudreEnAttente(s, fournisseurStrict({ lancers }));
const enrayee = (s, id) => (R.participant(s, id).armesEnrayees ?? []).includes(R.participant(s, id).armeTir);

test('arme : seuil de panne et mécanisme facultatifs, absents = aucune panne ; valeurs hors règle refusées', () => {
  const a = normaliserArme(feu('x', {}));
  assert.equal(a.panne, null);
  assert.equal(a.mecanisme, null);
  assert.equal(validerArme(normaliserArme(feu('x', { panne: 101 }))).length, 1);
  assert.equal(validerArme(normaliserArme(feu('x', { mecanisme: 'verrou' }))).length, 1);
  assert.deepEqual([ARMES_DEPART['revolver-38'].panne, ARMES_DEPART['revolver-38'].mecanisme], [100, 'cartouche'], 'Gardien p. 406 ; revolver : cartouche, p. 102');
  assert.deepEqual([ARMES_DEPART['automatique-45'].panne, ARMES_DEPART['automatique-45'].mecanisme ?? null], [100, null], 'p. 405 ; mécanisme non rangé par le livre');
});

test('panne : jet retenu au seuil ou plus, le tir ne part pas ; la Chance ne l’annule pas (p. 87) ; mécanisme non rangé : le MJ choisit', () => {
  const s = scene(['hale', 'profond']);
  assert.equal(planAction(s, R.tirer, { tireurId: 'hale', cibleId: 'profond', distance: 10 }).d100, 1);
  const e = tirer(s, 'hale', 98);
  assert.equal(e.enAttente.panne, true);
  assert.match(textes(e), /PANNE/);
  assert.equal(R.coutChance(e, 'attaque'), null, 'Chance impossible');
  const chance = R.depenserChanceEnAttente(e, { role: 'attaque' });
  assert.equal(R.participant(chance, 'hale').chance, 70);
  assert.match(textes(chance), /p\. 87/);
  assert.equal(planResolution(e).touche, false, 'aucun dé de dégâts');
  // Sans choix du mécanisme, la résolution attend le MJ.
  const refus = resoudre(e);
  assert.ok(refus.enAttente, 'toujours en attente');
  assert.match(textes(refus), /cartouche.*enrayement|enrayement.*cartouche/);
  const r = resoudre(R.choisirEnAttente(e, { choixMecanisme: 'levier' }));
  assert.equal(r.enAttente, null);
  assert.ok(enrayee(r, 'hale'));
  assert.equal(R.participant(r, 'profond').pv, 13, 'aucun dégât');
  const dessins = pouvoirsDeLaRencontre(e, r);
  assert.deepEqual(dessins.map(d => [d.type, d.attackerId, d.targetId, d.mishap]), [['fx.attack', 'hale', 'profond', 'jam']], 'le dessin « Arme enrayée » part tout seul');
  assert.match(textes(tirer(R.passerTour(r), 'hale', 10)), /enrayée/);
});

test('cartouche défectueuse (revolver, bascule, verrou) : le tir ne part pas, l’arme n’est pas enrayée ; un jet sous le seuil tire normalement', () => {
  const s = avecArme(scene(['hale', 'profond']), 'hale', 'revolver-98');
  const r = resoudre(tirer(s, 'hale', 99));
  assert.equal(enrayee(r, 'hale'), false);
  assert.match(textes(r), /cartouche défectueuse/);
  assert.equal(R.participant(r, 'hale').munitions, 5);
  assert.equal(tirer(s, 'hale', 97).enAttente.panne ?? false, false);
});

test('arme à levier : enrayée ; réparer = 1D6 rounds, puis un test de Mécanique ou de la compétence de l’arme par round', () => {
  let s = avecArme(scene(['hale', 'profond']), 'hale', 'levier-98');
  s = resoudre(tirer(s, 'hale', 98));
  assert.ok(enrayee(s, 'hale'));
  assert.deepEqual(planAction(s, R.reparer, { id: 'hale' }), { d100: 0, lancers: ['1D6'], nets: [] });
  s = R.reparer(s, { id: 'hale' }, fournisseurStrict({ lancers: [2] }));
  assert.match(textes(s), /2 round/);
  const deuxFois = R.reparer(s, { id: 'hale' }, fournisseurStrict());
  assert.match(textes(deuxFois), /une tentative par round/);
  s = R.commencerRound(s);
  assert.deepEqual(planAction(s, R.reparer, { id: 'hale' }), { d100: 0, lancers: [], nets: [] }, 'deuxième round de travail, sans dé');
  s = R.reparer(s, { id: 'hale' }, fournisseurStrict());
  s = R.commencerRound(s);
  assert.deepEqual(R.competencesDeReparation(R.participant(s, 'hale'), s.armes['levier-98']), ['Mécanique', 'Armes de poing']);
  assert.equal(planAction(s, R.reparer, { id: 'hale', competence: 'Armes de poing' }).d100, 1);
  s = R.reparer(s, { id: 'hale', competence: 'Armes de poing' }, fournisseurStrict({ d100: [90] }));
  assert.ok(enrayee(s, 'hale'), 'test raté : toujours enrayée');
  s = R.reparer(R.commencerRound(s), { id: 'hale', competence: 'Mécanique' }, fournisseurStrict({ d100: [20] }));
  assert.equal(enrayee(s, 'hale'), false);
  assert.match(textes(s), /réparée/);
  assert.equal(tirer(s, 'hale', 40).enAttente.attaque.reussi, true, 'l’arme tire de nouveau');
});

test('maladresse et panne en même temps : le MJ choisit la panne ou pire (p. 102, exemple p. 106)', () => {
  const s = scene(['tireur', 'hale', 'lindqvist', 'profond']);
  const e = tirer(s, 'tireur', 99); // Armes de poing 40 : maladresse dès 96 ; seuil 98
  assert.equal(e.enAttente.attaque.niveau, R.NIVEAU.MALADRESSE);
  assert.ok(resoudre(e).enAttente, 'sans choix, la résolution attend');
  const panne = resoudre(R.choisirEnAttente(e, { choixPanne: 'panne' }));
  assert.ok(enrayee(panne, 'tireur'), 'levier : enrayée');
  const pire = resoudre(R.choisirEnAttente(e, { choixPanne: 'pire' }));
  assert.equal(enrayee(pire, 'tireur'), false);
  assert.match(textes(pire), /pire/);
  // Dans la mêlée, « pire » peut être l'allié touché.
  const melee = R.choisirEnAttente(tirer(s, 'tireur', 99, { dansMelee: true }), { choixPanne: 'pire' });
  assert.equal(planResolution(melee).victime.id, 'lindqvist');
  assert.equal(R.participant(resoudre(melee, [5]), 'lindqvist').pv, 11 - 5);
});

test('sans seuil de panne, un 100 n’est qu’un raté ; une copie enregistrée avant ce lot reçoit le seuil du livre', () => {
  const s = avecArme(scene(['hale', 'profond']), 'hale', 'sans-panne');
  const e = tirer(s, 'hale', 100);
  assert.equal(e.enAttente.panne ?? false, false);
  assert.equal(resoudre(e).derniereAttaque.issue, 'miss');
  const vieille = JSON.parse(JSON.stringify(RESERVE));
  for (const a of Object.values(vieille.armes)) { delete a.panne; delete a.mecanisme; }
  vieille.armes['revolver-32'].panne = null; // le MJ l'avait retirée
  const r = reconstruireReserve(vieille);
  assert.deepEqual([r.armes['revolver-38'].panne, r.armes['revolver-38'].mecanisme], [100, 'cartouche']);
  assert.equal(r.armes['revolver-32'].panne, null, 'choix du MJ gardé');
  assert.equal(r.armes['auto-98'].panne, null, 'arme du MJ : absente = aucune panne');
});
