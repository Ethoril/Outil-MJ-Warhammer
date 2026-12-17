// Lot 08. La scène d’enquête réutilise la rencontre v1, son journal et ses participants.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composerSelection, estEnquete, etatDeDepart } from '../../../cthulhu/app.js';
import { ajouterProfil, nouvelleJournee } from '../../../cthulhu/profils.js';
import { fournisseurStrict } from '../../../cthulhu/saisie-des.js';
import * as R from '../../../cthulhu/rencontre.js';

function preparer() {
  const etat = etatDeDepart();
  return { ...etat, reserve: ajouterProfil(etat.reserve, {
    nom: 'Jeanne', kind: 'PJ', carac: { FOR: 80, CON: 60, TAI: 55, DEX: 50, APP: 55, INT: 60, POU: 60, EDU: 55 },
    chance: 35, competences: { Bibliothèque: 60 }, armeTir: 'revolver-32', armeFeuPrete: true
  }) };
}

const solo = { jeanne: { n: 1 } };
const goules = { goule: { n: 2, cachee: true } };
const enquete = { enquete: true };

test('Une enquête exige un investigateur, la composition ordinaire accepte aussi les créatures seules', () => {
  const etat = preparer();
  for (const choix of [{}, goules, { ancienPJ: { n: 1 }, ...goules }]) {
    assert.throws(() => composerSelection(etat, choix, enquete), /investigateur/);
  }
  const ordinaire = composerSelection(etat, goules);
  assert.equal(estEnquete(ordinaire.rencontre), false);
  assert.deepEqual(ordinaire.rencontre, R.composerRencontre(etat.reserve, Array(2).fill({ id: 'goule', cachee: true })));
  assert.equal(composerSelection(ordinaire, solo, enquete), ordinaire, 'ne remplace pas une rencontre ouverte');
  const scene = composerSelection(etat, solo, enquete);
  assert.equal(estEnquete(scene.rencontre), true);
  assert.deepEqual(scene.rencontre, R.composerRencontre(etat.reserve, ['jeanne']));
  assert.equal(composerSelection(scene, goules), scene, 'ne remplace pas une enquête ouverte');
});

test('Le suivi traverse les scènes sans nouveau format, seule la nouvelle journée remet le cumul à zéro', () => {
  const etat = preparer();
  const test = { id: 'jeanne', competence: 'Bibliothèque' };
  let r = R.composerRencontre(etat.reserve, ['jeanne']); // ancien round 0
  r = R.testLibre(r, test, fournisseurStrict({ d100: [32] }));
  assert.equal(estEnquete(r), true);
  assert.match(r.journal[0].texte, /Bibliothèque 60 % : 32/);
  r = R.testLibre(r, test, fournisseurStrict({ d100: [63] }));
  assert.equal(R.etatsDernierTest(r).chance.cout, 3);
  r = R.chanceSurDernierTest(r);
  r = R.jetSan(r, { id: 'jeanne', cout: '1/1D6' }, fournisseurStrict({ d100: [80, 20], lancers: [5] }));
  assert.deepEqual(r.ordre, []);
  assert.equal(r.round, 0);
  const reserve = R.reporterSurReserve(etat.reserve, r);
  const reprise = reserve => composerSelection({ reserve, rencontre: null }, solo, enquete).rencontre.participants[0];
  const pj = reprise(reserve);
  assert.equal(pj.san, 55);
  assert.equal(pj.chance, 32);
  assert.equal(pj.folie, 'temporaire');
  assert.equal(pj.journeeSan.perteJour, 5);
  const lendemain = reprise(nouvelleJournee(reserve));
  assert.equal(lendemain.journeeSan.perteJour, 0);
  assert.equal(lendemain.san, pj.san);
  assert.equal(lendemain.chance, pj.chance);
});

test('L’égalité bloque le combat et le premier round conserve la révélation, le coût de SAN et le journal', () => {
  let { rencontre: r } = composerSelection(preparer(), { ...solo, ...goules }, enquete);
  assert.deepEqual(r.participants.filter(p => p.cachee).map(p => p.id), ['goule', 'goule-2']);
  r = R.revelerCreature(r, { id: 'goule' }, fournisseurStrict({ d100: [80], lancers: [3] }));
  r = R.testOppose(r, { aId: 'jeanne', aCompetence: 'FOR', bId: 'goule', bCompetence: 'FOR' },
    fournisseurStrict({ d100: [60, 60] }));
  assert.ok(R.decisionEgalite(r));
  assert.equal(R.commencerRound(r), r);
  r = R.trancherEgalite(r, { issue: 'nul' }, fournisseurStrict());
  const combat = R.commencerRound(r);
  assert.equal(estEnquete(combat), false);
  assert.equal(combat.round, 1);
  assert.deepEqual(combat.ordre.map(o => [o.id, o.dex]), [['jeanne', 100], ['goule', 65]]);
  assert.deepEqual(combat.journal.slice(0, -1), r.journal);
  assert.deepEqual(combat.participants, r.participants);
  assert.equal(R.participant(combat, 'jeanne').san, 57);
});
