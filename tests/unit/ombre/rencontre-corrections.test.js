// Corrections du lot O6 après la contre-vérification du compte Team (05/12/2026). Tests écrits avant le code (Claude).
// Pages du livre de base (page imprimée).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil, trouverProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { SORTS_LDB } from '../../../ombre/donnees/sorts-ldb.js';
import * as R from '../../../ombre/rencontre.js';
import { sondeAction, fournisseurStrict } from '../../../ombre/saisie-des.js';

const cr = nom => BESTIAIRE_LDB.find(c => c.nom.toLowerCase() === nom.toLowerCase());
const sort = id => SORTS_LDB.find(s => s.id === id);
const ALDRIC = { id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 }, armure: 'mailles',
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2' }] };
const ELMA = { id: 'elma', nom: 'Elma', kind: 'PJ', camp: 'pj', sante: 10, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 9, agilite: 10, intellect: 14, volonte: 13 },
  magie: { puissance: 2, sorts: [{ id: 'necromancie-crane-hurlant', rang: 2 }, { id: 'necromancie-animation-de-cadavre', rang: 1 }, { id: 'feu-projectile-de-feu', rang: 0 }] } };

function des({ d20 = [], d6 = [], d3 = [], lancer = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6], d3: [...d3], lancer: [...lancer] };
  const appels = [];
  const tirer = (k, meta, e) => { appels.push(e ?? k); if (!f[k].length) throw new RangeError(`dé ${k} manquant`); return f[k].shift(); };
  return { appels, d20: m => tirer('d20', m), d6: m => tirer('d6', m), d3: m => tirer('d3', m), lancer: (e, m) => tirer('lancer', m, e) };
}
function rencontre(profils, ids, d = des()) {
  let r = creerReserve();
  for (const p of profils) r = ajouterProfil(r, p);
  return R.commencerCombat(R.composerRencontre(r, ids.map(profilId => ({ profilId }))), d);
}
const finDeRound = (s, d = des()) => { while (s.round.phase !== 'fin-de-round') s = R.passerPhase(s); return R.finirRound(s, d); };

test('(a)1 magie noire : un avantage par SORT de magie noire appris, pas par tradition (p. 111)', () => {
  const s = R.poserAffliction(rencontre([ELMA], ['elma']), { id: 'elma', affliction: 'effraye' });
  const r = R.gagnerFolieEnCombat(s, { id: 'elma', gain: 1 }, des({ d20: [5], d6: [2, 6] }));
  assert.equal(r.dernierTest.net.avantages, 2);
});

test('(a)2 Folie au plafond déjà effrayé : pas de test de Volonté, seulement la table des Démences (p. 35)', () => {
  let s = R.gagnerFolieEnCombat(rencontre([ALDRIC], ['aldric']), { id: 'aldric', gain: 5 }, des());
  const d = des({ d20: [4] });
  s = R.gagnerFolieEnCombat(s, { id: 'aldric', gain: 4 }, d);
  assert.deepEqual(d.appels, ['d20']);
  assert.equal(R.participant(s, 'aldric').demence.id, 'horrifie');
});

test('(a)3 Nuée : moitié des dégâts d’une attaque (p. 217)', () => {
  const nuee = { ...cr('Animal Nuée'), id: 'nuee' };
  const s = rencontre([ALDRIC, nuee], ['aldric', 'nuee']);
  const r = R.attaquer(s, { attaquantId: 'aldric', cibleId: 'nuee', attaque: 0 }, des({ d20: [18], lancer: [7] }));
  assert.equal(R.participant(r, 'nuee').degats, 3);
});

test('(a)4 abri total contre un sort : pas d’effet, pas d’utilisation dépensée (p. 115)', () => {
  const gob = { ...cr('Gobelin'), id: 'gobelin' };
  const s = rencontre([ELMA, gob], ['elma', 'gobelin']);
  const r = R.lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('feu-projectile-de-feu'), cibleId: 'gobelin', abri: 'total' }, des());
  assert.equal(R.participant(r, 'elma').reserveSorts['feu-projectile-de-feu'], 3);
  assert.equal(r.journal.at(-1).type, 'erreur');
});

test('(a)5 rétabli sur un 6 : affaibli pendant 1 min (6 rounds), puis l’affliction tombe (p. 40)', () => {
  let s = rencontre([ALDRIC], ['aldric']);
  s = R.appliquerDegatsDirects(R.appliquerDegatsDirects(s, { id: 'aldric', montant: 13 }), { id: 'aldric', montant: 1 });
  s = finDeRound(s, des({ d6: [6] }));
  assert.ok(R.participant(s, 'aldric').afflictions.includes('affaibli'));
  for (let i = 0; i < 6; i++) s = finDeRound(s);
  assert.equal(R.participant(s, 'aldric').afflictions.includes('affaibli'), false);
});

test('(a)6 surpris au premier round : échec automatique aux tests (p. 42, p. 46)', () => {
  const gob = { ...cr('Gobelin'), id: 'gobelin' };
  let r = creerReserve(); r = ajouterProfil(r, ALDRIC); r = ajouterProfil(r, gob);
  const s = R.commencerCombat(R.composerRencontre(r, [{ profilId: 'aldric' }, { profilId: 'gobelin' }]), des(), { surpris: ['gobelin'] });
  assert.equal(R.testAttribut(s, { id: 'gobelin', attribut: 'agilite' }, des({ d20: [20] })).dernierTest.reussi, false);
});

test('(b)1 un mort ne joue plus : pas de tour, pas d’attaque, pas de sort (p. 40)', () => {
  const gob = { ...cr('Gobelin'), id: 'gobelin' };
  let s = rencontre([ALDRIC, gob, ELMA], ['aldric', 'gobelin', 'elma']);
  s = R.appliquerDegatsDirects(s, { id: 'gobelin', montant: 8 });
  const tour = R.choisirTour(R.passerPhase(s), { id: 'gobelin', type: 'rapide' });
  assert.equal(tour.ok, false);
  const a = R.attaquer(s, { attaquantId: 'gobelin', cibleId: 'aldric', attaque: 0 }, des({ d20: [20], lancer: [3] }));
  assert.equal(R.participant(a, 'aldric').degats, 0);
  assert.equal(a.journal.at(-1).type, 'erreur');
  const m = R.appliquerDegatsDirects(s, { id: 'elma', montant: 10 });
  assert.equal(R.lancerSortEnCombat(m, { lanceurId: 'elma', sort: sort('feu-projectile-de-feu'), cibleId: 'aldric' }, des({ d20: [15] })).journal.at(-1).type, 'erreur');
});

test('(b)2 toutes les lignes de dégâts du bestiaire donnent une expression de dés lisible ; le reste est un effet noté', () => {
  for (const c of BESTIAIRE_LDB) for (const a of c.attaques) {
    const { expression } = R.expressionDeDegats(a.degats);
    assert.match(expression, /^\d+(d\d+)?( [+-] \d+)?$/, `${c.nom} : « ${a.degats} »`);
  }
  assert.deepEqual(R.expressionDeDegats('2d6 + 1,'), { expression: '2d6 + 1', reste: '' });
  assert.deepEqual(R.expressionDeDegats('1d6, ou 2d6 contre une cible surprise'), { expression: '1d6', reste: 'ou 2d6 contre une cible surprise' });
  assert.deepEqual(R.expressionDeDegats('2d6 et Préjudice durable'), { expression: '2d6', reste: 'et Préjudice durable' });
  const ours = { ...cr('Ours'), id: 'ours' };
  const s = rencontre([ALDRIC, ours], ['aldric', 'ours']);
  const r = sondeAction(s, { action: 'attaquer', params: { attaquantId: 'ours', cibleId: 'aldric', attaque: 0 } }, { d20: [20], d6: [6, 6, 6, 6] });
  assert.equal(r.erreur, undefined, r.erreur);
});

test('(b)3 effroi de Folie : occurrence à lui, n’enlève pas un effroi d’une autre source ; un nouveau gain renouvelle sa durée (p. 35, p. 42)', () => {
  let s = R.poserAffliction(rencontre([ALDRIC], ['aldric']), { id: 'aldric', affliction: 'effraye' });
  s = R.gagnerFolieEnCombat(s, { id: 'aldric', gain: 1 }, des({ d20: [15] }));
  assert.deepEqual(R.participant(s, 'aldric').afflictions.filter(a => a === 'effraye').length, 2);
  for (let i = 0; i < 3; i++) s = finDeRound(s);
  assert.deepEqual(R.participant(s, 'aldric').afflictions.filter(a => a === 'effraye').length, 1, 'l’effroi de l’autre source reste');
  let t = R.gagnerFolieEnCombat(rencontre([ALDRIC], ['aldric']), { id: 'aldric', gain: 1 }, des());
  t = R.gagnerFolieEnCombat(t, { id: 'aldric', gain: 4 }, des({ d20: [15] }));
  const effets = R.participant(t, 'aldric').effets.filter(e => e.source === 'folie');
  assert.equal(effets.length, 1);
  assert.equal(effets[0].finRound, 1 + 5);
  assert.equal(R.participant(t, 'aldric').afflictions.filter(a => a === 'effraye').length, 1);
});

test('(b)4 report sur la réserve : afflictions à durée non reportées, utilisations de sorts gardées, PJ en un seul exemplaire, absent = vide', () => {
  let r = creerReserve(); r = ajouterProfil(r, { ...ELMA, folie: null, corruption: null });
  let s = R.commencerCombat(R.composerRencontre(r, [{ profilId: 'elma' }]), des());
  assert.throws(() => R.composerRencontre(r, [{ profilId: 'elma', nombre: 2 }]), RangeError, 'un PJ ne se double pas');
  s = R.lancerSortEnCombat(s, { lanceurId: 'elma', sort: sort('feu-projectile-de-feu'), cibleManuelle: true }, des());
  s = R.appliquerDegatsDirects(s, { id: 'elma', montant: 3 });
  s = R.poserAffliction(s, { id: 'elma', affliction: 'empoisonne' });
  s = R.gagnerFolieEnCombat(s, { id: 'elma', gain: 1 }, des());
  const apres = R.reporterSurReserve(r, s);
  const suivi = trouverProfil(apres, 'elma').suivi;
  assert.equal(suivi.degats, 3);
  assert.deepEqual(suivi.afflictions, ['empoisonne'], 'l’effroi de Folie, à durée, ne survit pas à la rencontre');
  assert.equal(suivi.reserveSorts['feu-projectile-de-feu'], 2);
  assert.equal(suivi.corruption, null, 'absent = vide');
  const s2 = R.composerRencontre(apres, [{ profilId: 'elma' }]);
  assert.equal(R.participant(s2, 'elma').reserveSorts['feu-projectile-de-feu'], 2, 'pas de repos : les utilisations restent dépensées');
  assert.equal(R.participant(s2, 'elma').degats, 3);
});

test('(b)5 sonde : le libellé des d6 vient de l’action sondée, pas d’un test précédent', () => {
  const gob = { ...cr('Gobelin'), id: 'gobelin' };
  let s = rencontre([ALDRIC, gob], ['aldric', 'gobelin']);
  s = R.testAttribut(s, { id: 'aldric', attribut: 'force', avantages: 2 }, fournisseurStrict({ d20: [10], d6: [3, 4] }));
  s = R.poserAffliction(s, { id: 'aldric', affliction: 'affaibli' });
  const r = sondeAction(s, { action: 'attaquer', params: { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 } });
  assert.match(r.champs[1].libelle, /Désavantage/);
});

test('(b)6 un Adversaire épique mort ne tire plus ses actions (p. 247)', () => {
  const meg = { ...cr('Mégère'), id: 'megere' };
  let s = rencontre([ALDRIC, meg], ['aldric', 'megere'], des({ d3: [1] }));
  s = R.appliquerDegatsDirects(s, { id: 'megere', montant: 80 });
  const d = des();
  finDeRound(s, d);
  assert.deepEqual(d.appels, []);
});

test('trois rounds hors de combat : inconscient pour 1d3 h, le soin et l’affaibli viendront au réveil (p. 40)', () => {
  let s = rencontre([ALDRIC], ['aldric']);
  s = R.appliquerDegatsDirects(R.appliquerDegatsDirects(s, { id: 'aldric', montant: 13 }), { id: 'aldric', montant: 1 });
  for (const d6 of [3, 4, 5]) s = finDeRound(s, des({ d6: [d6] }));
  const p = R.participant(s, 'aldric');
  assert.equal(p.etat, 'inconscient');
  assert.ok(p.afflictions.includes('inconscient'));
  assert.equal(p.degats, 14, 'pas de soin pendant la rencontre');
  assert.ok(s.journal.some(l => /1d3 h/.test(l.texte)));
});

test('avant le premier round : jet de destinée d’un PJ déjà hors de combat (p. 46)', () => {
  let r = creerReserve(); r = ajouterProfil(r, { ...ALDRIC, suivi: { degats: 14, afflictions: ['a-terre', 'vulnerable'], etat: 'hors-de-combat', folie: 0, corruption: 0, marques: [] } });
  const s = R.commencerCombat(R.composerRencontre(r, [{ profilId: 'aldric' }]), des({ d6: [1] }));
  assert.equal(R.participant(s, 'aldric').etat, 'agonise');
});
