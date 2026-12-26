// Corrections des lots O6g et O7 après la contre-vérification du compte Team (05/12/2026). Tests écrits avant le code (Claude).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';
import * as R from '../../../ombre/rencontre.js';
import { etatPionDe, creerLiaisonCarte } from '../../../ombre/projection-carte.js';
import { verifierRencontre } from '../../../ombre/seance.js';
import { MAP_LINK_VERSION } from '../../../js/core/map-link-protocol.js';

const cr = nom => ({ ...BESTIAIRE_LDB.find(c => c.nom.toLowerCase() === nom.toLowerCase()) });
const ALDRIC = { id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, folie: 2, corruption: 0,
  attributs: { force: 15, agilite: 11, intellect: 10, volonte: 9 }, armure: 'harnois',
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2' }] };
const ELMA = { id: 'elma', nom: 'Elma', kind: 'PJ', camp: 'pj', sante: 10, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 9, agilite: 10, intellect: 14, volonte: 13 }, magie: { puissance: 2, sorts: [{ id: 'air-brise', rang: 0 }] } };
function des({ d20 = [], d6 = [], d3 = [], lancer = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6], d3: [...d3], lancer: [...lancer] };
  const appels = [];
  const t = k => { appels.push(k); if (!f[k].length) throw new RangeError(`dé ${k} manquant`); return f[k].shift(); };
  return { appels, d20: () => t('d20'), d6: () => t('d6'), d3: () => t('d3'), lancer: () => t('lancer') };
}
function rencontre(profils, opts = {}, d = des({ d3: [1, 1, 1] })) {
  let r = creerReserve();
  for (const p of profils) r = ajouterProfil(r, p);
  return R.commencerCombat(R.composerRencontre(r, profils.map(p => ({ profilId: p.id }))), d, opts);
}

test('première vue : échec automatique (surpris au round 1), un mort ne teste pas (p. 41-42, 46)', () => {
  const mere = { ...cr('Mère de l’effroi'), id: 'mere' };
  const s = rencontre([ALDRIC, mere], { surpris: ['aldric'] });
  const r = R.premiereVue(s, { id: 'aldric', sourceIds: ['mere'] }, des({ d20: [20], d3: [1] }));
  assert.equal(r.dernierTest.reussi, false);
  const mort = R.appliquerDegatsDirects(rencontre([ALDRIC, mere]), { id: 'aldric', montant: 14 });
  const d = des();
  const m = R.premiereVue(mort, { id: 'aldric', sourceIds: ['mere'] }, d);
  assert.deepEqual(d.appels, []);
  assert.equal(R.participant(m, 'aldric').folie, 2);
});

test('première vue : une créature déjà vue ne compte plus ; quatre sources = 1 désavantage sans nombreVu (p. 216)', () => {
  const meg = { ...cr('Mégère'), id: 'megere' };
  const mere = { ...cr('Mère de l’effroi'), id: 'mere' };
  let s = rencontre([ALDRIC, meg, mere]);
  s = R.premiereVue(s, { id: 'aldric', sourceIds: ['megere'] }, des({ d20: [15] }));
  const r = R.premiereVue(s, { id: 'aldric', sourceIds: ['megere', 'mere'] }, des({ d20: [2], d3: [1] }));
  assert.ok(R.participant(r, 'aldric').afflictions.includes('effraye'), 'seule la Mère de l’effroi compte : effrayante');
  assert.equal(R.participant(r, 'aldric').folie, 2, 'pas de Folie : le groupe n’est plus terrifiant');
  const g = [1, 2, 3, 4].map(n => ({ ...cr('Mère de l’effroi'), id: `m${n}` }));
  const q = R.premiereVue(rencontre([ALDRIC, ...g]), { id: 'aldric', sourceIds: g.map(x => x.id) }, des({ d20: [15], d6: [1] }));
  assert.equal(q.dernierTest.net.desavantages, 1);
});

test('première vue : témoin effrayant face à une créature effrayante : aucun dé demandé (p. 216)', () => {
  const mere = { ...cr('Mère de l’effroi'), id: 'mere' };
  const autre = { ...cr('Mère de l’effroi'), id: 'autre' };
  const d = des();
  R.premiereVue(rencontre([mere, autre]), { id: 'autre', sourceIds: ['mere'] }, d);
  assert.deepEqual(d.appels, []);
});

test('soigner : pas un mort, compteur hors de combat remis à zéro, une seule occurrence retirée (p. 40, 42)', () => {
  let s = rencontre([ALDRIC]);
  s = R.poserAffliction(s, { id: 'aldric', affliction: 'inconscient' });
  s = R.appliquerDegatsDirects(R.appliquerDegatsDirects(s, { id: 'aldric', montant: 13 }), { id: 'aldric', montant: 1 });
  while (s.round.phase !== 'fin-de-round') s = R.passerPhase(s);
  s = R.finirRound(s, des({ d6: [3] }));
  const soigne = R.soigner(s, { id: 'aldric', montant: 2 });
  const p = R.participant(soigne, 'aldric');
  assert.equal(p.roundsHorsDeCombat, 0);
  assert.equal(p.afflictions.filter(a => a === 'inconscient').length, 1, 'l’inconscience posée avant reste');
  const mort = R.appliquerDegatsDirects(rencontre([ALDRIC]), { id: 'aldric', montant: 14 });
  assert.equal(R.participant(R.soigner(mort, { id: 'aldric', montant: 5 }), 'aldric').degats, 14);
});

test('Stabiliser : un soigneur mort ou incapable ne stabilise pas ; 1 désavantage si la cible agonise (p. 49)', () => {
  let s = rencontre([ALDRIC, ELMA]);
  s = R.appliquerDegatsDirects(R.appliquerDegatsDirects(s, { id: 'aldric', montant: 13 }), { id: 'aldric', montant: 1 });
  const morte = R.appliquerDegatsDirects(s, { id: 'elma', montant: 10 });
  assert.equal(R.participant(R.stabiliser(morte, { id: 'elma', cibleId: 'aldric' }, des({ d20: [20] })), 'aldric').degats, 14);
  while (s.round.phase !== 'fin-de-round') s = R.passerPhase(s);
  s = R.finirRound(s, des({ d6: [1] }));
  assert.equal(R.participant(s, 'aldric').etat, 'agonise');
  const r = R.stabiliser(s, { id: 'elma', cibleId: 'aldric' }, des({ d20: [10], d6: [5] }));
  assert.equal(r.dernierTest.net.desavantages, 1);
  assert.equal(R.participant(r, 'aldric').degats, 14, '10 + 4 − 5 = 9 : échec');
});

test('révoquer : un effet choisi, les effets des autres lanceurs et des autres sorts restent ; sans sort, refus (p. 49)', () => {
  let s = rencontre([ALDRIC, ELMA]);
  s = R.lancerSortEnCombat(s, { lanceurId: 'elma', sort: SORTS_LDB.find(x => x.id === 'air-brise') }, des());
  assert.equal(R.revoquerEffet(s, { lanceurId: 'elma' }).journal.at(-1).type, 'erreur');
  const r = R.revoquerEffet(s, { lanceurId: 'elma', sortId: 'air-brise', cibleId: 'elma' });
  assert.equal(R.participant(r, 'elma').effets.length, 0);
});

test('pion : Vitesse 0 quand la créature ne peut pas se déplacer, null si inconnue ; malus d’armure aux PJ seulement (p. 41-42, 100)', () => {
  const s = rencontre([ALDRIC, { ...cr('Nain'), id: 'nain' }]);
  const a = R.participant(s, 'aldric');
  assert.equal(etatPionDe(a).speedCells, 8);
  for (const af of ['stupefait', 'inconscient', 'endormi', 'contraint']) {
    const e = etatPionDe({ ...a, afflictions: [af] });
    assert.equal(e.speedCells, 0, af);
    assert.equal(e.runCells, 0, af);
  }
  const sansVitesse = etatPionDe({ ...a, vitesse: null });
  assert.equal(sansVitesse.speedCells, null);
  assert.equal(sansVitesse.runCells, null);
  const nain = R.participant(s, 'nain');
  assert.equal(etatPionDe(nain).speedCells, nain.vitesse, 'la Vitesse imprimée d’une créature est déjà nette');
  assert.equal(etatPionDe({ ...a, armure: 'inconnue' }).speedCells, 10, 'armure inconnue : pas de malus, pas de plantage');
});

test('rencontre importée : armure inconnue refusée', () => {
  const s = rencontre([ALDRIC]);
  assert.throws(() => verifierRencontre({ ...s, participants: [{ ...s.participants[0], armure: 'inconnue' }] }), /illisible/);
});

test('liaison : une rencontre relue (copie) ne rejoue pas la dernière attaque ; fx.attack part avant le token.state du même coup', () => {
  const envoyes = [];
  const reserve = ajouterProfil(ajouterProfil(creerReserve(), ALDRIC), { ...cr('Gobelin'), id: 'gobelin' });
  const avant = R.commencerCombat(R.composerRencontre(reserve, [{ profilId: 'aldric' }, { profilId: 'gobelin' }]), des());
  let etat = { reserve, rencontre: avant };
  const lien = creerLiaisonCarte({ channel: { postMessage: m => envoyes.push(m), close() {} }, getEtat: () => etat, now: () => 1000 });
  lien.onMessage({ v: MAP_LINK_VERSION, type: 'map.hello', seq: 1, at: 0, from: 'map', payload: {} });
  etat = { reserve, rencontre: R.attaquer(avant, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, des({ d20: [12], lancer: [3] })) };
  envoyes.length = 0;
  lien.apresAction(avant, etat.rencontre);
  lien.refresh();
  const types = envoyes.map(m => m.type);
  assert.ok(types.indexOf('fx.attack') >= 0 && types.indexOf('fx.attack') < types.indexOf('token.state'));
  etat = { reserve, rencontre: JSON.parse(JSON.stringify(etat.rencontre)) };
  envoyes.length = 0;
  lien.refresh();
  assert.equal(envoyes.some(m => m.type === 'fx.attack'), false);
  lien.close();
});
