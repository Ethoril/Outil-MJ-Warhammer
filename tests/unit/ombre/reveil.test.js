// Réveil après l'inconscience de 1d3 h (livre de base p. 40). Tests écrits avant la correction (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil, trouverProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import * as R from '../../../ombre/rencontre.js';

const ALDRIC = { id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 }, attaques: [] };
const des = () => ({ d20: () => 10, d6: () => 3, d3: () => 1, lancer: () => 1 });
const reserveAldric = () => ajouterProfil(creerReserve(), ALDRIC);
const combat = reserve => R.commencerCombat(R.composerRencontre(reserve, [{ profilId: 'aldric' }]), des());
const finDeRound = s => { while (s.round.phase !== 'fin-de-round') s = R.passerPhase(s); return R.finirRound(s, des()); };
const aldric = s => R.participant(s, 'aldric');

/** Neutralisé (10 puis 4 dégâts), puis trois jets de destinée sans résultat. */
function inconscient() {
  let s = combat(reserveAldric());
  s = R.appliquerDegatsDirects(s, { id: 'aldric', montant: 10 });
  s = R.appliquerDegatsDirects(s, { id: 'aldric', montant: 4 });
  for (let i = 0; i < 3; i++) s = finDeRound(s);
  assert.equal(aldric(s).etat, 'inconscient');
  return s;
}

test('réveil en rencontre : actif, soigne 1, affaibli 1 min, et peut rejouer (p. 40)', () => {
  let s = R.reveiller(inconscient(), { id: 'aldric' });
  const p = aldric(s);
  assert.equal(p.etat, 'actif');
  assert.equal(p.degats, 13);
  assert.deepEqual(p.afflictions, ['a-terre', 'affaibli']);
  assert.equal(R.choisirTour(s, { id: 'aldric', type: 'rapide' }).ok, true);
  for (let i = 0; i < 7; i++) s = finDeRound(s);
  assert.deepEqual(aldric(s).afflictions, ['a-terre'], 'affaibli tombe au bout de sa minute');
});

test('un soin ne réveille pas avant la fin des 1d3 h, le réveil reste possible ensuite (p. 40)', () => {
  let s = R.soigner(inconscient(), { id: 'aldric', montant: 5 });
  assert.equal(aldric(s).etat, 'inconscient');
  assert.deepEqual(aldric(s).afflictions, ['a-terre', 'inconscient'], 'plus neutralisé : plus vulnérable');
  s = R.reveiller(s, { id: 'aldric' });
  assert.equal(aldric(s).etat, 'actif');
  assert.equal(aldric(s).degats, 8);
});

test('retirer « Inconscient » à la main réveille aussi : l’état ne reste pas bloqué', () => {
  const neutralise = R.retirerAffliction(inconscient(), { id: 'aldric', affliction: 'inconscient' });
  assert.equal(aldric(neutralise).etat, 'actif');
  assert.equal(aldric(neutralise).degats, 13);
  // une autre inconscience (sort) reste : pas de réveil tant qu'elle dure
  let s = R.poserAffliction(inconscient(), { id: 'aldric', affliction: 'inconscient' });
  s = R.retirerAffliction(s, { id: 'aldric', affliction: 'inconscient' });
  assert.equal(aldric(s).etat, 'inconscient');
});

test('réveil depuis la réserve : la rencontre suivante commence avec un PJ actif (p. 40)', () => {
  const avant = R.reporterSurReserve(reserveAldric(), inconscient());
  assert.equal(aldric(combat(avant)).etat, 'inconscient', 'sans réveil, les 1d3 h courent encore');
  const apres = R.reveillerProfil(avant, 'aldric');
  const { suivi } = trouverProfil(apres, 'aldric');
  assert.equal(suivi.etat, 'actif');
  assert.equal(suivi.degats, 13);
  assert.deepEqual(suivi.afflictions, ['a-terre'], 'l’affaibli d’1 min ne dure pas jusqu’à la rencontre suivante');
  assert.equal(aldric(combat(apres)).etat, 'actif');
  assert.equal(trouverProfil(avant, 'aldric').suivi.etat, 'inconscient', 'réserve d’origine intacte');
});

test('PNJ épargné : réveil possible, un « vulnérable » venu d’ailleurs reste', () => {
  const gob = BESTIAIRE_LDB.find(c => c.nom === 'Gobelin') ?? BESTIAIRE_LDB[0];
  let r = ajouterProfil(creerReserve(), { ...gob, id: 'pnj' });
  let s = R.commencerCombat(R.composerRencontre(r, [{ profilId: 'pnj' }]), des());
  const id = s.participants[0].id, sante = s.participants[0].sante;
  s = R.poserAffliction(s, { id, affliction: 'vulnerable' });
  s = R.appliquerDegatsDirects(s, { id, montant: sante - 1 });
  s = R.appliquerDegatsDirects(s, { id, montant: 1, pnjSurvit: true });
  assert.equal(R.participant(s, id).etat, 'inconscient');
  s = R.reveiller(s, { id });
  assert.equal(R.participant(s, id).etat, 'actif');
  assert.ok(R.participant(s, id).afflictions.includes('vulnerable'));
});

test('réveil refusé à qui n’est pas inconscient depuis sa neutralisation', () => {
  const s = R.reveiller(combat(reserveAldric()), { id: 'aldric' });
  assert.equal(s.journal.at(-1).type, 'erreur');
  assert.deepEqual(aldric(s).afflictions, []);
  assert.throws(() => R.reveillerProfil(reserveAldric(), 'aldric'), RangeError);
});
