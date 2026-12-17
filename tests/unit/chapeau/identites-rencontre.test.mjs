import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as Cthulhu from '../../../cthulhu/app.js';
import * as C from '../../../cthulhu/rencontre.js';
import * as PC from '../../../cthulhu/profils.js';
import * as I from '../../../imperium/rencontre.js';
import * as PI from '../../../imperium/profils.js';
import { CARACS } from '../../../imperium/regles.js';

const scores = noms => Object.fromEntries(noms.map(c => [c, 50]));
const adaC = { nom: 'Ada', carac: scores(PC.CARACS), armeMelee: null, chance: 45 };
const adaI = { nom: 'Ada', carac: scores(CARACS) };
function homonymes(profils, ada) {
  const reserve = profils.ajouterProfil(profils.creerReserve(), { ...ada, kind: 'PNJ' });
  return profils.ajouterProfil(reserve, { ...ada, kind: 'PJ' });
}

for (const [jeu, moteur, reserve] of [
  ['Cthulhu', C, homonymes(PC, adaC)],
  ['Imperium', I, homonymes(PI, adaI)]
]) {
  test(jeu + ' · les copies ne prennent pas l’identifiant d’un autre profil sélectionné', () => {
    for (const ids of [['ada', 'ada', 'ada-2', 'ada'], ['ada-2', 'ada', 'ada', 'ada']]) {
      const r = moteur.composerRencontre(reserve, ids.map(id => ({ id })));
      assert.deepEqual(r.participants.map(p => p.profilId), ids);
      assert.equal(new Set(r.participants.map(p => p.id)).size, ids.length);
      assert.equal(moteur.participant(r, 'ada-2').kind, 'PJ');
      assert.deepEqual(r.participants.filter(p => p.kind === 'PNJ').map(p => p.nom), ['Ada', 'Ada 2', 'Ada 3']);
    }
    const seuls = moteur.composerRencontre(reserve, ['ada', 'ada']);
    assert.deepEqual(seuls.participants.map(p => p.id), ['ada', 'ada-2']);
    assert.throws(() => moteur.composerRencontre(reserve, ['ada-2', 'ada-2']), /qu’une fois/);
  });
}

test('Imperium · les renforts respectent les identifiants en jeu et la piste d’initiative', () => {
  const reserve = homonymes(PI, adaI);
  const scene = I.composerRencontre(reserve, ['ada', 'ada-2']);
  const round = I.commencerRound(scene, { ordreEgalites: { 'ada|ada-2': 'ada-2' } });
  const ajoute = I.ajouterRenfort(round, reserve, 'ada', { n: 2 });
  const suite = I.ajouterRenfort(ajoute, reserve, 'ada');
  assert.deepEqual(suite.participants.slice(0, 2), round.participants);
  assert.equal(I.acteurCourant(suite).id, 'ada-2');
  assert.equal(new Set(suite.ordre).size, 5);
  assert.deepEqual(new Set(suite.ordre), new Set(suite.participants.map(p => p.id)));
  assert.deepEqual(suite.participants.slice(2).map(p => p.nom), ['Ada 2', 'Ada 3', 'Ada 4']);
  const copies = I.composerRencontre(reserve, ['ada', 'ada']);
  const pj = I.ajouterRenfort(copies, reserve, 'ada-2');
  assert.equal(new Set(pj.participants.map(p => p.id)).size, 3);
  assert.equal(pj.participants.at(-1).profilId, 'ada-2');
  assert.equal(PI.trouverProfil(I.reporterSurReserve(reserve, pj), 'ada-2').suivi.destin, 3);
});

test('Cthulhu · le suivi d’un investigateur ne peut pas passer à un homonyme', () => {
  const reserve = homonymes(PC, adaC);
  const scene = Cthulhu.composerSelection({ reserve, rencontre: null }, { ada: { n: 2 }, 'ada-2': { n: 1 } }, { enquete: true });
  const retirer = (etat, id) => Cthulhu.supprimerProfilDeSeance(etat, id);
  assert.throws(() => retirer(scene, 'ada-2'), /rencontre.*suivi/i);
  const sansPNJ = retirer(scene, 'ada');
  assert.equal(PC.trouverProfil(sansPNJ.reserve, 'ada'), null);
  const avecHomonyme = PC.ajouterProfil(sansPNJ.reserve, { ...adaC, kind: 'PJ', chance: 80 });
  const fin = { rencontre: null, reserve: C.reporterSurReserve(avecHomonyme, scene.rencontre) };
  assert.equal(PC.trouverProfil(fin.reserve, 'ada-2').suivi.chance, 45);
  assert.equal(PC.trouverProfil(fin.reserve, 'ada').suivi, null);
  assert.equal(PC.trouverProfil(retirer(fin, 'ada-2').reserve, 'ada-2'), null);
});
