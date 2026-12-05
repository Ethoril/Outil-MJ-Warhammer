// Lot O6g — Compléments de la rencontre de L'Ombre demandés par l'interface (contre-vérification du lot O6, §d) :
// afflictions à durée, première vue d'une créature effrayante ou terrifiante, soins, Stabiliser, révoquer un effet,
// actions déclenchées et épiques, dégâts d'un sort, immunités aux dégâts, rencontre importée contrôlée.
// Tests d'acceptation écrits avant le code (Claude). Pages du livre de base (page imprimée).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';
import * as R from '../../../ombre/rencontre.js';
import { verifierRencontre } from '../../../ombre/seance.js';
import { sondeAction } from '../../../ombre/saisie-des.js';

const cr = nom => ({ ...BESTIAIRE_LDB.find(c => c.nom.toLowerCase() === nom.toLowerCase()) });
const sort = id => SORTS_LDB.find(s => s.id === id);
const ALDRIC = { id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, folie: 2, corruption: 0,
  attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 }, armure: 'mailles',
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2' }] };
const ELMA = { id: 'elma', nom: 'Elma', kind: 'PJ', camp: 'pj', sante: 10, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 9, agilite: 10, intellect: 14, volonte: 13 }, magie: { puissance: 2, sorts: [{ id: 'feu-projectile-de-feu', rang: 0 }, { id: 'air-brise', rang: 0 }] } };

function des({ d20 = [], d6 = [], d3 = [], lancer = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6], d3: [...d3], lancer: [...lancer] };
  const tirer = k => { if (!f[k].length) throw new RangeError(`dé ${k} manquant`); return f[k].shift(); };
  return { d20: () => tirer('d20'), d6: () => tirer('d6'), d3: () => tirer('d3'), lancer: () => tirer('lancer') };
}
function rencontre(profils, d = des()) {
  let r = creerReserve();
  for (const p of profils) r = ajouterProfil(r, p);
  return R.commencerCombat(R.composerRencontre(r, profils.map(p => ({ profilId: p.id }))), d);
}
const finDeRound = (s, d = des()) => { while (s.round.phase !== 'fin-de-round') s = R.passerPhase(s); return R.finirRound(s, d); };

test('affliction à durée : posée pour N rounds ou minutes, retirée à la fin de sa durée (p. 41, p. 113)', () => {
  let s = R.poserAffliction(rencontre([ALDRIC]), { id: 'aldric', affliction: 'etourdi', duree: { type: 'rounds', n: 1 } });
  assert.ok(R.participant(s, 'aldric').afflictions.includes('etourdi'));
  s = finDeRound(s);
  assert.ok(R.participant(s, 'aldric').afflictions.includes('etourdi'), '1 round : jusqu’à la fin du round suivant');
  s = finDeRound(s);
  assert.equal(R.participant(s, 'aldric').afflictions.includes('etourdi'), false);
});

test('première vue d’une créature effrayante : test de Volonté, échec = effrayé 1d3 + Folie rounds (p. 216)', () => {
  const g = { ...cr('Mère de l’effroi'), id: 'mere' };
  const s = rencontre([ALDRIC, g]);
  const r = R.premiereVue(s, { id: 'aldric', sourceIds: ['mere'] }, des({ d20: [5], d3: [2] }));
  assert.equal(r.dernierTest.reussi, false);
  assert.ok(R.participant(r, 'aldric').afflictions.includes('effraye'));
  assert.equal(R.participant(r, 'aldric').effets.find(e => e.affliction === 'effraye').finRound, 1 + 2 + 2);
  const deja = R.premiereVue(r, { id: 'aldric', sourceIds: ['mere'] }, des());
  assert.equal(deja.dernierTest, r.dernierTest, 'une fois par repos : pas de second test');
});

test('première vue d’une créature terrifiante : échec = 1 Folie, ou 1d3 si déjà effrayé ; 1 désavantage dès quatre créatures (p. 216)', () => {
  const m = { ...cr('Mégère'), id: 'megere' };
  const s = rencontre([ALDRIC, m], des({ d3: [1] }));
  const r = R.premiereVue(s, { id: 'aldric', sourceIds: ['megere'] }, des({ d20: [5] }));
  assert.equal(R.participant(r, 'aldric').folie, 3);
  const e = R.premiereVue(R.poserAffliction(s, { id: 'aldric', affliction: 'effraye' }), { id: 'aldric', sourceIds: ['megere'] }, des({ d20: [5, 15], d6: [1, 1], d3: [3] }));
  assert.equal(R.participant(e, 'aldric').folie, 5, '1d3 = 3 de Folie quand il est déjà effrayé');
  const quatre = R.premiereVue(s, { id: 'aldric', sourceIds: ['megere'], nombreVu: 4 }, des({ d20: [12], d6: [4] }));
  assert.equal(quatre.dernierTest.net.desavantages, 1);
  const immunise = R.premiereVue(rencontre([{ ...m, id: 'm2' }, m], des({ d3: [1, 1] })), { id: 'm2', sourceIds: ['megere'] }, des());
  assert.equal(immunise.dernierTest ?? null, null, 'une créature terrifiante ne teste pas');
});

test('soigner, Stabiliser (test d’Intellect, 1 désavantage si elle agonise), révoquer un effet (p. 40, p. 49)', () => {
  let s = rencontre([ALDRIC, ELMA]);
  s = R.appliquerDegatsDirects(s, { id: 'aldric', montant: 6 });
  assert.equal(R.participant(R.soigner(s, { id: 'aldric', montant: 4 }), 'aldric').degats, 2);
  assert.equal(R.participant(R.soigner(s, { id: 'aldric', montant: 40 }), 'aldric').degats, 0);
  let k = R.appliquerDegatsDirects(R.appliquerDegatsDirects(s, { id: 'aldric', montant: 7 }), { id: 'aldric', montant: 1 });
  k = R.stabiliser(k, { id: 'elma', cibleId: 'aldric' }, des({ d20: [8] }));
  assert.equal(R.participant(k, 'aldric').degats, 13, 'test réussi : soigne 1');
  assert.equal(R.participant(k, 'aldric').etat, 'actif', 'n’est plus neutralisé');
  const b = R.lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('air-brise') }, des());
  const sansBrise = R.revoquerEffet(b, { lanceurId: 'elma', sortId: 'air-brise' });
  assert.equal(R.participant(sansBrise, 'elma').effets.some(e => e.sortId === 'air-brise'), false);
});

test('actions déclenchées et actions épiques par le moteur de la rencontre (p. 49, p. 247)', () => {
  const m = { ...cr('Mégère'), id: 'megere' };
  let s = rencontre([ALDRIC, m], des({ d3: [1] }));
  const d1 = R.utiliserActionDeclenchee(s, { id: 'aldric' });
  assert.equal(d1.ok, true);
  assert.equal(R.utiliserActionDeclenchee(d1.etat, { id: 'aldric' }).ok, false);
  const e1 = R.utiliserActionEpique(s, { id: 'megere' });
  assert.equal(e1.ok, true);
  assert.equal(e1.etat.round.actionsEpiques.megere, 1);
});

test('dégâts d’un sort ou d’un effet : expression lancée, moitié possible, immunité de la cible à la source (p. 39, p. 217)', () => {
  const zombi = { ...cr('Zombi'), id: 'zombi' };
  const s = rencontre([ALDRIC, zombi]);
  const r = R.lancerDegats(s, { cibleId: 'aldric', expression: '2d6', demi: true }, des({ lancer: [7] }));
  assert.equal(R.participant(r, 'aldric').degats, 3);
  const p = R.lancerDegats(s, { cibleId: 'zombi', expression: '1d6', source: 'poison' }, des({ lancer: [5] }));
  assert.equal(R.participant(p, 'zombi').degats, 0, 'le zombi est immunisé contre les dégâts du poison');
  assert.ok(p.journal.some(l => /immunisé/.test(l.texte)));
  assert.equal(R.participant(R.appliquerDegatsDirects(s, { id: 'zombi', montant: 4, source: 'poison' }), 'zombi').degats, 0);
  const sonde = sondeAction(s, { action: 'lancerDegats', params: { cibleId: 'aldric', expression: '3d6' } });
  assert.deepEqual(sonde.champs.map(c => [c.type, c.des]), [['lancer', '3d6']]);
});

test('rencontre importée : participants sans id, nom ou Santé refusés', () => {
  const s = rencontre([ALDRIC]);
  assert.equal(verifierRencontre(s), s);
  assert.throws(() => verifierRencontre({ ...s, participants: [{ nom: 'X' }] }), /illisible/);
  assert.throws(() => verifierRencontre({ ...s, participants: [{ ...s.participants[0], sante: 'beaucoup' }] }), /illisible/);
});
