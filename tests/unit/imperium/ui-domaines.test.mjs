import { test } from 'node:test';
import assert from 'node:assert/strict';
import { proposerDomaines } from '../../../imperium/ui-domaines.js';
import { etatDeDepart } from '../../../imperium/seance.js';
import { composerRencontre, commencerRound, acteurCourant } from '../../../imperium/rencontre.js';
import { sondeAction } from '../../../imperium/saisie-des.js';

const noms = (...args) => proposerDomaines(...args).map(c => c.domaine);
const scene = () => ({
  participants: [
    { id: 'a', nom: 'Arthur', taille: 'moyenne', etat: 'actif' },
    { id: 'b', nom: 'Bo', taille: 'moyenne', etat: 'actif' }
  ],
  ordre: ['a', 'b'], indexTour: 0, round: 1
});

test('Jouer avant le combat et au round de surprise, avec ou sans psyker', () => {
  const r = composerRencontre(etatDeDepart().reserve, ['ganger'], { surprise: 'ennemi' });
  assert.deepEqual(noms(r), []);
  const surprise = commencerRound(r);
  assert.equal(surprise.round, 0);
  const p = acteurCourant(surprise);
  assert.equal(p.id, 'ganger');
  assert.deepEqual(noms(surprise), []);
  p.psyker = {};
  assert.deepEqual(noms(surprise), ['psychique']);
});

test('Le suivi vise la cible en jeu, respecte l’option Possession et ne change aucun état', () => {
  const r = scene();
  const [, cible] = r.participants;
  assert.deepEqual(noms(r, cible.id, true), ['corruption']);
  cible.corruption = 10;
  cible.possession = { actif: true };
  assert.deepEqual(noms(r, 'a'), []);
  assert.equal(proposerDomaines(r, 'b')[0].libelle, 'Corruption · Bo');
  r.options = { possessionDemoniaque: true };
  const avant = structuredClone(r);
  assert.equal(proposerDomaines(r, 'b')[0].libelle, 'Possession · Bo');
  assert.deepEqual(r, avant);
  cible.etat = 'mort';
  assert.deepEqual(noms(r, 'b'), []);
});

test('Une monture liée de même taille et le poste de conduite sont distingués des autres rôles', () => {
  const r = scene();
  const [a, b] = r.participants;
  assert.deepEqual(noms(r), []);
  b.montureLiee = true;
  assert.deepEqual(noms(r), ['montures']);
  a.montureId = b.id;
  b.monteePar = a.id;
  assert.equal(proposerDomaines(r)[0].libelle, 'En selle');
  r.indexTour = 1;
  r.vehicules = [{ id: 'v1', nom: 'Cargo' }, { id: 'v2', nom: 'Cargo' }];
  b.vehiculeId = 'v2';
  b.posteVehicule = 'passager';
  assert.deepEqual(noms(r), []);
  b.posteVehicule = 'conducteur';
  assert.equal(proposerDomaines(r)[0].vehiculeId, 'v2');
});

test('Chacune des six décisions passe avant les raccourcis du tour', () => {
  const r = scene();
  Object.assign(r.participants[0], { psyker: {}, corruption: 3 });
  assert.deepEqual(noms(r), ['psychique', 'corruption']);
  for (const type of ['egalite-init', 'egalite', 'inversion', 'tir-en-melee', 'relance-scroll', 'forger-ame']) {
    assert.deepEqual(noms({ ...r, enAttente: { type } }), []);
  }
});

test('Les deux d100 d’un test opposé ne se décalent pas si la seconde case est saisie seule', () => {
  const r = composerRencontre(etatDeDepart().reserve, ['ganger', 'ganger']);
  const action = { action: 'testOppose', params: {
    idA: 'ganger', competenceA: 'Mêlée', idB: 'ganger-2', competenceB: 'Mêlée'
  } };
  const champs = sondeAction(r, action).champs;
  assert.equal(champs.length, 2);
  const parCle = new Map([[champs[1].cle, 71]]);
  const essai = sondeAction(r, action, { parCle });
  assert.deepEqual(essai.champs.map(c => c.valeurSaisie), [undefined, 71]);
  assert.equal(essai.apercuInversion, null);
});
