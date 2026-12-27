// Cthulhu 7e, lot 3b : la Chance (Gardien p. 86-87) n'est offerte ni acceptée que si elle change le coup, avec un libellé juste
// pour la difficulté critique ; et trois règles du lot 1 jouées par la rencontre : l'électricité contre le polype, l'empalement
// absent de la carte sur des dégâts minimaux, l'Impact à son minimum dans les dégâts minimaux.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution } from '../../../cthulhu/saisie-des.js';
import { creerLiaisonCarte } from '../../../cthulhu/projection-carte.js';

const PJ = (id, plus = {}) => ({ id, nom: id, kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70,
  competences: { 'Corps à corps': 50, 'Armes de poing': 60, 'Arme à foudre': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38', armure: 2, ...plus });
let RESERVE = ajouterProfil(reserveDeDepart(), PJ('hale'));
RESERVE = ajouterProfil(RESERVE, PJ('brute', { carac: { FOR: 80, CON: 60, TAI: 60, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 } })); // FOR + TAI 140 : Impact 1D4
RESERVE = ajouterArme(RESERVE, { id: 'masse', nom: 'Masse lourde', competence: 'Corps à corps', des: '3D6+10', aImpact: true, type: 'melee' });
RESERVE = ajouterArme(RESERVE, { id: 'pique', nom: 'Pique lourde', competence: 'Corps à corps', des: '3D6+10', empalante: true, type: 'melee' });

const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));
const avecArme = (s, id, armeId, champ = 'armeMelee') => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, [champ]: armeId } : p)),
  armes: { ...s.armes, [armeId]: s.armes[armeId] ?? RESERVE.armes[armeId] } });
const jouer = (s, action, { d100 = [], lancers = [] } = {}) => action(s, fournisseurStrict({ d100, lancers }));
const pv = (s, id) => R.participant(s, id).pv;
const niveaux = (s, role) => R.offresChance(s, role).map(o => o.niveau);

// ---------------------------------------------------------------------------
// Chance : seulement ce qui change le coup
// ---------------------------------------------------------------------------

for (const mode of ['sansReaction', 'surpriseAuto']) {
  test(`${mode} : un jet raté touche déjà (dégâts ordinaires), la Chance n'est offerte que pour la réussite extrême`, () => {
    const s = scene(['hale', 'profond']);
    const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'profond', mode }, d), { d100: [80] }); // 80 > 50 : échec
    assert.deepEqual(niveaux(e, 'attaque'), ['extreme'], 'ni ordinaire ni majeure : le coup serait le même');
    for (const niveauVise of ['ordinaire', 'majeure']) {
      const refus = R.depenserChanceEnAttente(e, { role: 'attaque', niveauVise });
      assert.equal(R.participant(refus, 'hale').chance, 70, 'aucun point dépensé');
      assert.equal(refus.enAttente.attaque.chanceDepensee, undefined);
      assert.equal(R.coutChance(e, 'attaque', niveauVise), null);
    }
    const achat = R.depenserChanceEnAttente(e, { role: 'attaque', niveauVise: 'extreme' });
    assert.equal(R.participant(achat, 'hale').chance, 70 - 70, '80 → 10 : 70 points');
    assert.equal(achat.enAttente.attaque.niveau, 4);
  });
}

test('avec une défense, la réussite majeure compte encore : elle bat une défense ordinaire à égalité de niveau', () => {
  const s = scene(['hale', 'profond']);
  const duel = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'profond', mode: 'esquiver' }, d), { d100: [40, 20] });
  assert.equal(duel.enAttente.attaque.niveau, duel.enAttente.defense.niveau, 'égalité : le défenseur esquive');
  assert.ok(niveaux(duel, 'attaque').includes('majeure'), 'la majeure change le coup');
  const achat = R.depenserChanceEnAttente(duel, { role: 'attaque', niveauVise: 'majeure' });
  assert.equal(achat.enAttente.attaque.chanceDepensee, 15, '40 → 25');
});

test('arme à foudre à 550 m (difficulté critique) : un seul bouton, « critique », qui achète le 01', () => {
  const s = avecArme(scene(['hale', 'profond']), 'hale', 'arme-foudre', 'armeTir');
  const e = jouer(s, (x, d) => R.tirer(x, { tireurId: 'hale', cibleId: 'profond', distance: 550 }, d), { d100: [40] });
  assert.equal(e.enAttente.attaque.difficulte, 'critique');
  assert.deepEqual(R.offresChance(e, 'attaque'), [{ niveau: 'critique', cout: 39 }]);
  const achat = R.depenserChanceEnAttente(e, { role: 'attaque', niveauVise: 'critique' });
  assert.equal(achat.enAttente.attaque.niveau, 5);
  assert.equal(R.participant(achat, 'hale').chance, 70 - 39);
  const pauvre = { ...e, participants: e.participants.map(p => (p.id === 'hale' ? { ...p, chance: 20 } : p)) };
  assert.deepEqual(R.offresChance(pauvre, 'attaque'), [], 'pas assez de Chance : aucun bouton');
});

test('difficulté majeure : pas de bouton « ordinaire » qui achèterait en fait une majeure', () => {
  const s = avecArme(scene(['hale', 'profond']), 'hale', 'arme-foudre', 'armeTir');
  const e = jouer(s, (x, d) => R.tirer(x, { tireurId: 'hale', cibleId: 'profond', distance: 350 }, d), { d100: [50] });
  assert.equal(e.enAttente.attaque.difficulte, 'majeure');
  assert.ok(!niveaux(e, 'attaque').includes('ordinaire'));
  assert.ok(niveaux(e, 'attaque').includes('majeure'));
});

// ---------------------------------------------------------------------------
// Lot 1 : trois tests qui manquaient
// ---------------------------------------------------------------------------

test('polype volant : l’arme à foudre (électricité) fait des dégâts normaux, protection 4', () => {
  const s = avecArme(scene(['hale', 'polype-volant']), 'hale', 'arme-foudre', 'armeTir');
  const e = jouer(s, (x, d) => R.tirer(x, { tireurId: 'hale', cibleId: 'polype-volant', distance: 20 }, d), { d100: [40] });
  const plan = planResolution(e);
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['1D10'], 'un dé : pas de dégâts minimaux');
  const apres = R.resoudreEnAttente(e, fournisseurStrict({ d100: [], lancers: [9] }));
  assert.equal(pv(apres, 'polype-volant'), 37 - 5, '9 − protection 4');
});

/** Les effets partis vers la carte pour la résolution du coup en attente. */
function effetsCarte(avant, resoudre) {
  let etat = avant;
  const sent = [];
  const carte = creerLiaisonCarte({ channel: { postMessage: m => sent.push(structuredClone(m)), onmessage: null }, getEtat: () => ({ reserve: RESERVE, rencontre: etat }), now: () => 0, setTimer: () => 0, clearTimer: () => {} });
  carte.onMessage({ v: 3, type: 'map.hello', seq: 1, at: 0, from: 'map', payload: {} });
  carte.refresh();
  sent.length = 0;
  etat = resoudre(avant);
  carte.apresAction(avant, etat);
  carte.refresh();
  return sent.filter(m => m.type === 'fx.attack').map(m => m.payload);
}

test('polype volant : un coup réduit aux dégâts minimaux sur une réussite extrême n’envoie pas d’empalement à la carte', () => {
  const s = avecArme(scene(['hale', 'polype-volant']), 'hale', 'pique'); // arme empalante
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'polype-volant', mode: 'esquiver' }, d), { d100: [5, 90] });
  const envois = effetsCarte(e, x => R.resoudreEnAttente(x, fournisseurStrict({ d100: [], lancers: [] })));
  assert.equal(envois.length, 1);
  assert.equal(envois[0].outcome, 'hit');
  assert.equal(envois[0].impale, undefined, 'dégâts minimaux : pas d’empalement');
});

test('dégâts minimaux : l’Impact de l’attaquant compte à son minimum (1D4 → 1)', () => {
  const s = avecArme(scene(['brute', 'polype-volant']), 'brute', 'masse');
  assert.equal(R.participant(s, 'brute').impact, '+1D4');
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'brute', cibleId: 'polype-volant', mode: 'esquiver' }, d), { d100: [40, 90] });
  assert.deepEqual(planResolution(e).champsDegats, [], 'aucun dé : arme et Impact au minimum');
  const apres = R.resoudreEnAttente(e, fournisseurStrict({ d100: [], lancers: [] }));
  assert.equal(pv(apres, 'polype-volant'), 37 - (13 + 1 - 4), '3D6+10 = 13, Impact 1, protection 4');
});
