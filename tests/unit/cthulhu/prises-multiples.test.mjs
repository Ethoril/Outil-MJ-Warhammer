// Cthulhu 7e, lot 4 (reste du lot 3) : deux prises posant chacune un désavantage durable sur la même cible, Gardien p. 94.
// Les deux sont gardées ; se libérer ou lâcher l'une laisse l'autre. Joué par la rencontre, dés saisis.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';

const carac = (FOR, TAI, DEX) => ({ FOR, CON: 60, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50 };
let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'poing' },
  { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'poing' },
  { id: 'cora', nom: 'Cora', kind: 'PJ', chance: 50, carac: carac(50, 60, 40), competences: comps, armeMelee: 'poing' }
]) RESERVE = ajouterProfil(RESERVE, p);

const des = (jets = [], lancers = []) => {
  const file = [...jets], l = [...lancers], nets = [];
  return { nets, d100(net) { nets.push(net); if (!file.length) throw new RangeError('d100 manquant'); const jet = file.shift(); return { jet, candidats: [jet] }; },
    lancer() { if (!l.length) throw new RangeError('dé manquant'); return l.shift(); } };
};
const aller = (s, id) => { while (R.acteurCourant(s)?.id !== id) s = R.passerTour(s); return s; };
const saisir = (s, auteur) => R.resoudreEnAttente(R.manoeuvrer(aller(s, auteur), { attaquantId: auteur, cibleId: 'bruno', but: 'saisir', desavantage: 'malus' }, des([25, 45])), des());
const deuxPrises = () => saisir(saisir(R.commencerRound(R.composerRencontre(RESERVE, ['alice', 'bruno', 'cora'])), 'alice'), 'cora');
const sources = s => [].concat(R.participant(s, 'bruno').desavantage ?? []).map(d => d.source).sort();

test('deux prises sur la même cible : les deux désavantages durables sont gardés, chacun pèse d’un dé malus', () => {
  const s = deuxPrises();
  assert.deepEqual(R.participant(s, 'bruno').saisiPar, ['alice', 'cora']);
  assert.deepEqual(sources(s), ['alice', 'cora']);
  const d = des([10, 80]);
  R.attaquerMelee(aller(s, 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'esquiver' }, d);
  assert.equal(d.nets[0], -2, 'deux désavantages : deux dés malus à son attaque');
  const e = des([10, 80]);
  R.attaquerMelee(aller(s, 'alice'), { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver' }, e);
  assert.equal(e.nets[1], -2, 'et à sa défense');
});

test('une même source qui saisit deux fois ne double pas son désavantage', () => {
  const une = saisir(R.commencerRound(R.composerRencontre(RESERVE, ['alice', 'bruno', 'cora'])), 'alice');
  const deux = saisir(R.commencerRound(une), 'alice');
  assert.deepEqual(R.participant(deux, 'bruno').desavantage, { type: 'malus', source: 'alice' });
});

test('se libérer de l’une des prises laisse l’autre, avec son désavantage', () => {
  const s = deuxPrises();
  const libre = R.resoudreEnAttente(R.seLiberer(aller(s, 'bruno'), { id: 'bruno', cibleId: 'alice' }, des([25, 90])), des());
  assert.deepEqual(R.participant(libre, 'bruno').saisiPar, 'cora');
  assert.deepEqual(R.participant(libre, 'bruno').desavantage, { type: 'malus', source: 'cora' });
  assert.ok(R.participant(libre, 'bruno').marques.includes('entangled'), 'il reste tenu');
});

test('lâcher l’une des prises laisse l’autre ; lâcher la dernière rend la victime libre', () => {
  const s = deuxPrises();
  const reste = R.lacher(s, { id: 'cora', cibleId: 'bruno' });
  assert.deepEqual(sources(reste), ['alice']);
  const libre = R.lacher(reste, { id: 'alice', cibleId: 'bruno' });
  assert.equal(R.participant(libre, 'bruno').desavantage, undefined);
  assert.equal(R.participant(libre, 'bruno').saisiPar, undefined);
});

test('le Gardien qui retire le désavantage les retire tous', () => {
  const s = R.retirerDesavantage(deuxPrises(), { id: 'bruno' });
  assert.equal(R.participant(s, 'bruno').desavantage, undefined);
});

test('deux prises posant « 1 dé bonus aux alliés contre lui » donnent 2 dés bonus, puis 1 après un lâcher', () => {
  const saisirBonus = (s, auteur) => R.resoudreEnAttente(R.manoeuvrer(aller(s, auteur), { attaquantId: auteur, cibleId: 'bruno', but: 'saisir', desavantage: 'bonus' }, des([25, 45])), des());
  const s = saisirBonus(saisirBonus(R.commencerRound(R.composerRencontre(RESERVE, ['alice', 'bruno', 'cora'])), 'alice'), 'cora');
  const d = des([10, 80]);
  R.attaquerMelee(aller(s, 'alice'), { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver' }, d);
  assert.equal(d.nets[0], 2, 'deux prises bonus : 2 dés bonus contre Bruno');
  const apresLacher = R.lacher(s, { id: 'cora', cibleId: 'bruno' });
  const d2 = des([10, 80]);
  R.attaquerMelee(aller(apresLacher, 'alice'), { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver' }, d2);
  assert.equal(d2.nets[0], 1, 'une prise restante : 1 dé bonus');
});
