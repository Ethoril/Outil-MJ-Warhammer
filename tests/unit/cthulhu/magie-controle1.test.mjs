// Cthulhu 7e, premier contrôle des lots 5a et 5b (27/12/2026) : deux défauts et deux effets sans test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil, trouverProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict } from '../../../cthulhu/saisie-des.js';

const carac = (POU, DEX, CON = 60, TAI = 60) => ({ FOR: 55, CON, TAI, DEX, APP: 50, INT: 60, POU, EDU: 65 });
const COMPS = { 'Corps à corps': 50, Esquive: 45 };
let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'hale', nom: 'Hale', kind: 'PJ', carac: carac(60, 80), chance: 70, competences: COMPS, armeMelee: 'poing' },
  { id: 'sorcier', nom: 'Sorcier', kind: 'PNJ', camp: 'ennemi', carac: carac(80, 70), competences: COMPS, armeMelee: 'poing' },
  { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'pj', carac: carac(50, 50), competences: COMPS, armeMelee: 'poing' },
  { id: 'colosse', nom: 'Colosse', kind: 'PNJ', camp: 'pj', carac: carac(50, 40, 90, 90), competences: COMPS, armeMelee: 'poing' },
  { id: 'bete', nom: 'Bête', kind: 'CREATURE', camp: 'ennemi', carac: carac(80, 90), competences: COMPS, armeMelee: 'poing' }
]) RESERVE = ajouterProfil(RESERVE, p);

const des = (d100 = [], lancers = []) => fournisseurStrict({ d100, lancers });
const scene = (ids, patch = {}) => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ids));
  return { ...s, participants: s.participants.map(p => ({ ...p, ...patch[p.id] })) };
};
const P = (s, id) => R.participant(s, id);

test('lanceur abattu par le coût d’un sort long : la question « interrompu / continue » est posée (Gardien p. 165)', () => {
  let s = scene(['hale', 'cible'], { hale: { pm: 0, sortsMaitrises: ['fusion-chair'] } });
  s = R.lancerSort(s, { lanceurId: 'hale', sortId: 'fusion-chair', cibleId: 'cible', chairVivante: true, tranchesTai: 2 }, des([99], [3]));
  assert.equal(P(s, 'hale').etat, 'inconscient');
  assert.deepEqual(R.interruptionsEnAttente(s).map(q => [q.id, q.motif]), [['hale', 'abattu']]);
  s = R.deciderInterruption(s, { id: 'hale', interrompre: true });
  assert.equal(P(s, 'hale').incantation, undefined);
});

test('lanceur abattu par le coût du Sortilège de Mort : même question après l’opposition du premier round (Gardien p. 165)', () => {
  let s = scene(['sorcier', 'cible'], { sorcier: { pm: 16 } });
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'sortilege-mort', cibleId: 'cible' }, des([99, 20, 80], [3]));
  assert.equal(P(s, 'sorcier').etat, 'inconscient');
  s = R.resoudreEnAttente(s, des());
  assert.deepEqual(R.interruptionsEnAttente(s).map(q => q.id), ['sorcier']);
});

test('lanceur debout : l’incantation part sans question', () => {
  const s = R.lancerSort(scene(['hale', 'cible'], { hale: { sortsMaitrises: ['fusion-chair'] } }),
    { lanceurId: 'hale', sortId: 'fusion-chair', cibleId: 'cible', chairVivante: true, tranchesTai: 2 }, des([], [3]));
  assert.ok(P(s, 'hale').incantation);
  assert.equal(R.interruptionsEnAttente(s).length, 0);
});

const maudire = () => {
  let s = scene(['hale', 'sorcier']);
  s = R.passerTour(s, des());
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'mauvais-oeil', cibleId: 'hale' }, des());
  if (s.enAttente) s = R.resoudreEnAttente(s, des());
  assert.equal(P(s, 'hale').chance, 35);
  return s;
};

test('Mauvais Œil encore actif à la fin de la rencontre : la réserve garde la Chance d’avant (Gardien p. 259)', () => {
  const s = maudire();
  assert.equal(trouverProfil(R.reporterSurReserve(RESERVE, s), 'hale').suivi.chance, 70);
  const leve = R.arreterEffetSort(s, { id: 'hale', sortId: 'mauvais-oeil' });
  assert.equal(trouverProfil(R.reporterSurReserve(RESERVE, leve), 'hale').suivi.chance, 70);
});

test('victime du Mauvais Œil tuée : sa Chance d’avant lui est rendue (Gardien p. 259)', () => {
  let s = maudire();
  // 40 PM, soit 40 PV perdus d'un coup : mort immédiate.
  s = R.commencerRound(R.fixerPm(s, { id: 'sorcier', pm: 60 }), des());
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 40 }, des([20, 80]));
  s = R.resoudreEnAttente(s, des());
  assert.equal(P(s, 'hale').etat, 'mort');
  assert.equal(P(s, 'hale').chance, 70);
  assert.equal(P(s, 'hale').mauvaisOeil, undefined);
  assert.equal(R.effetsSortsActifs(s, 'hale').length, 0);
});

test('Sortilège de Mort, dés de chaque round : 1D3, puis 1D6, puis 1D10 (Gardien p. 265)', () => {
  const demandes = [];
  const espion = (d100, lancers) => { const f = des(d100, lancers); return { ...f, lancer: (e, ...r) => { demandes.push(e); return f.lancer(e, ...r); } }; };
  let s = R.fixerPm(scene(['sorcier', 'colosse']), { id: 'sorcier', pm: 30 });
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'sortilege-mort', cibleId: 'colosse' }, des([20, 80], [1]));
  s = R.resoudreEnAttente(s, espion([], [2]));
  s = R.commencerRound(s, espion([], [4]));
  s = R.commencerRound(s, espion([], [5]));
  assert.deepEqual(demandes, ['1D3', '1D6', '1D10']);
});

test('créature renvoyée en plein round : son effet lié s’arrête aussitôt, sans attendre le round suivant (Gardien p. 260)', () => {
  let s = scene(['bete', 'cible', 'hale']);
  s = R.resoudreEnAttente(R.lancerSort(s, { lanceurId: 'bete', sortId: 'poigne-nyogtha', cibleId: 'cible' }, des([20, 80])), des([], [1]));
  assert.equal(R.effetsSortsActifs(s, 'cible').length, 1);
  s = R.renvoyerCreature(s, { id: 'bete' }, des());
  assert.equal(s.round, 1);
  assert.equal(R.effetsSortsActifs(s, 'cible').length, 0);
});
