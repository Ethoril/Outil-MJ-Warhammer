// Lot O6b — Rencontre de L'Ombre, suite (`ombre/rencontre.js`) : sorts en combat, effets à durée,
// Concentration, Folie, Corruption. Tests d'acceptation écrits avant le code (Claude).
// Pages du livre de base (page imprimée) ; profils et sorts tirés des catalogues des livres.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';
import {
  composerRencontre, participant, commencerCombat, passerPhase, finirRound, poserAffliction,
  appliquerDegatsDirects, lancerSortEnCombat, seConcentrerSur, testerConcentration, gagnerFolieEnCombat,
  gagnerCorruptionEnCombat
} from '../../../ombre/rencontre.js';

const sort = id => SORTS_LDB.find(s => s.id === id);
const GOBELIN = BESTIAIRE_LDB.find(c => c.nom === 'Gobelin');
const MAGE = { id: 'elma', nom: 'Elma', kind: 'PJ', camp: 'pj', sante: 10, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 9, agilite: 10, intellect: 14, volonte: 13 },
  magie: { puissance: 2, sorts: [
    { id: 'feu-projectile-de-feu', rang: 0 }, { id: 'feu-souffle-de-feu', rang: 1 }, { id: 'air-brise', rang: 0 },
    { id: 'feu-voile-enflamme', rang: 2 }, { id: 'necromancie-crane-hurlant', rang: 2 }
  ] } };

function des({ d20 = [], d6 = [], d3 = [], lancer = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6], d3: [...d3], lancer: [...lancer] };
  const tirer = (k, meta) => { if (!f[k].length) throw new RangeError(`dé ${k} manquant (${JSON.stringify(meta)})`); return f[k].shift(); };
  return { d20: m => tirer('d20', m), d6: m => tirer('d6', m), d3: m => tirer('d3', m), lancer: (e, m) => tirer('lancer', { e, ...m }) };
}

function rencontre() {
  let r = creerReserve();
  r = ajouterProfil(r, MAGE);
  r = ajouterProfil(r, { ...GOBELIN, id: 'gobelin' });
  return commencerCombat(composerRencontre(r, [{ profilId: 'elma' }, { profilId: 'gobelin' }]), des());
}

test('réserve de sorts du lanceur à la composition : utilisations par Puissance et rang (p. 112)', () => {
  const s = rencontre();
  assert.deepEqual(participant(s, 'elma').reserveSorts, {
    'feu-projectile-de-feu': 3, 'feu-souffle-de-feu': 2, 'air-brise': 3, 'feu-voile-enflamme': 1, 'necromancie-crane-hurlant': 1 });
});

test('sort d’attaque : jet de l’attribut de la tradition contre la cible, utilisation dépensée même si l’attaque rate (p. 112, arbitrage du MJ)', () => {
  const s = rencontre();
  const r = lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('feu-projectile-de-feu'), cibleId: 'gobelin' }, des({ d20: [6] }));
  assert.equal(participant(r, 'elma').reserveSorts['feu-projectile-de-feu'], 2);
  assert.equal(r.derniereAttaque.issue, 'miss', 'Volonté 13 : 6 + 3 = 9 contre l’Agilité 13 du gobelin');
  const t = lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('feu-projectile-de-feu'), cibleId: 'gobelin' }, des({ d20: [12] }));
  assert.equal(t.derniereAttaque.issue, 'hit');
  assert.ok(t.journal.some(l => /Projectile de feu/.test(l.texte)));
});

test('plus d’utilisation : le sort n’est pas lancé (p. 112)', () => {
  let s = rencontre();
  s = lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('feu-voile-enflamme') }, des());
  const r = lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('feu-voile-enflamme') }, des());
  assert.equal(r.journal.at(-1).type, 'erreur');
  assert.match(r.journal.at(-1).texte, /utilisation/);
});

test('sort à durée : effet posé sur le lanceur avec sa fin de round et son aura ; expiré en fin de round (p. 113)', () => {
  let s = lancerSortEnCombat(rencontre(), { lanceurId: 'elma', sort: sort('air-brise') }, des());
  const e = participant(s, 'elma').effets.find(x => x.sortId === 'air-brise');
  assert.equal(e.debutRound, 1);
  assert.equal(e.finRound, 7, '1 min = 6 rounds');
  assert.deepEqual(e.aura, { rayonM: 2, familles: ['zone'], suit: true });
  for (let n = 1; n <= 7; n++) { while (s.round.phase !== 'fin-de-round') s = passerPhase(s); s = finirRound(s, des()); }
  assert.equal(participant(s, 'elma').effets.some(x => x.sortId === 'air-brise'), false);
  assert.ok(s.journal.some(l => /Brise/.test(l.texte) && /prend fin|fin/.test(l.texte)));
});

test('même sort relancé : remplace l’ancien effet, pas de cumul (p. 115)', () => {
  let s = rencontre();
  s = lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('air-brise') }, des());
  s = lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('air-brise') }, des());
  assert.equal(participant(s, 'elma').effets.filter(x => x.sortId === 'air-brise').length, 1);
});

test('magie noire apprise : 1 avantage par sort au test de Volonté contre la Folie (p. 111)', () => {
  const s = rencontre();
  const r = gagnerFolieEnCombat(poserAffliction(s, { id: 'elma', affliction: 'effraye' }), { id: 'elma', gain: 1 }, des({ d20: [5], d6: [6] }));
  assert.equal(r.dernierTest.net.avantages, 1, 'un sort de Nécromancie');
  assert.equal(r.dernierTest.reussi, true, '5 + 3 + 6 = 14');
  assert.equal(participant(r, 'elma').afflictions.includes('stupefait'), false);
});

test('Folie : effrayé autant de rounds que la nouvelle Folie, effet à durée (p. 35)', () => {
  let s = gagnerFolieEnCombat(rencontre(), { id: 'elma', gain: 2 }, des());
  const p = participant(s, 'elma');
  assert.equal(p.folie, 2);
  assert.ok(p.afflictions.includes('effraye'));
  const e = p.effets.find(x => x.affliction === 'effraye');
  assert.equal(e.finRound, 1 + 2);
  for (let n = 1; n <= 3; n++) { while (s.round.phase !== 'fin-de-round') s = passerPhase(s); s = finirRound(s, des()); }
  assert.equal(participant(s, 'elma').afflictions.includes('effraye'), false, 'l’effroi tombe à la fin de sa durée');
});

test('Folie au plafond : démence tirée sur 1d20, effroi de la Folie retiré (p. 35)', () => {
  let s = rencontre();
  s = gagnerFolieEnCombat(s, { id: 'elma', gain: 12 }, des());
  const r = gagnerFolieEnCombat(s, { id: 'elma', gain: 3 }, des({ d20: [4] })); // au plafond : pas de test de Volonté (p. 35)
  const p = participant(r, 'elma');
  assert.equal(p.folie, 13);
  assert.equal(p.demence?.id, 'horrifie');
  assert.ok(p.afflictions.includes('stupefait'), 'Horrifié : stupéfait');
  assert.equal(p.effets.some(x => x.affliction === 'effraye' && x.source === 'folie'), false);
});

test('Corruption : Marque des ténèbres quand 1d20 < nouvelle Corruption, numéro tiré sur 1d20, doublon = 2d6 Folie (p. 36)', () => {
  let s = rencontre();
  s = gagnerCorruptionEnCombat(s, { id: 'elma', gain: 3 }, des({ d20: [2, 7] }));
  assert.equal(participant(s, 'elma').corruption, 3);
  assert.deepEqual(participant(s, 'elma').marques, [7]);
  s = gagnerCorruptionEnCombat(s, { id: 'elma', gain: 1 }, des({ d20: [1, 7], lancer: [5] }));
  assert.deepEqual(participant(s, 'elma').marques, [7]);
  assert.equal(participant(s, 'elma').folie, 5, 'marque en double : 2d6 Folie');
  const sans = gagnerCorruptionEnCombat(rencontre(), { id: 'elma', gain: 1 }, des({ d20: [15] }));
  assert.deepEqual(participant(sans, 'elma').marques ?? [], []);
});

test('Concentration : 1 round, prolongée par l’action, perdue sur un test de Volonté raté (p. 48-49, p. 113)', () => {
  const conc = SORTS_LDB.find(s => s.dureeNorm?.type === 'concentration' && s.tradition === 'feu' && s.rang <= 2)
    ?? SORTS_LDB.find(s => s.dureeNorm?.type === 'concentration' && s.rang <= 2);
  let r = creerReserve();
  r = ajouterProfil(r, { ...MAGE, magie: { puissance: 2, sorts: [{ id: conc.id, rang: conc.rang }] } });
  r = ajouterProfil(r, { ...GOBELIN, id: 'gobelin' });
  let s = commencerCombat(composerRencontre(r, [{ profilId: 'elma' }, { profilId: 'gobelin' }]), des());
  s = lancerSortEnCombat(s, { lanceurId: 'elma', sort: conc, cibleId: 'gobelin', consentante: true }, des({ d20: [20], d6: [] }));
  const porteur = participant(s, 'elma').effets.some(x => x.sortId === conc.id) ? 'elma' : 'gobelin';
  const effet = participant(s, porteur).effets.find(x => x.sortId === conc.id);
  assert.equal(effet.concentration, true);
  assert.equal(effet.finRound, 2);
  s = seConcentrerSur(s, { lanceurId: 'elma', sortId: conc.id });
  assert.equal(participant(s, porteur).effets.find(x => x.sortId === conc.id).finRound, 2, 'au round 1 : jusqu’à la fin du round 2');
  s = appliquerDegatsDirects(s, { id: 'elma', montant: 1 });
  assert.equal(participant(s, 'elma').concentrationMenacee, true, 'dégâts pendant la Concentration : test à faire (p. 49)');
  s = testerConcentration(s, { id: 'elma' }, des({ d20: [2] }));
  assert.equal(participant(s, porteur).effets.some(x => x.sortId === conc.id), false, 'test raté : l’effet cesse');
  assert.equal(participant(s, 'elma').concentrationMenacee, false);
});
