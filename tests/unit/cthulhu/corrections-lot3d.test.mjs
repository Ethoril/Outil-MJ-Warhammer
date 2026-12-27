// Cthulhu 7e, lot 3d : dernières corrections des lots 1 à 3 après contre-vérification (moteur, par la rencontre).
// Manuel du Gardien : p. 94 (manœuvres, prises), p. 100 (viser, plonger, une balle dans une chambre), p. 104 (viser tout
// le round), p. 107 (0 PV sans blessure grave), p. 295 (arme à foudre), p. 404-405 (cadence 1/N, arc).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { planResolution } from '../../../cthulhu/saisie-des.js';

const carac = (FOR, TAI, DEX, CON = 60) => ({ FOR, CON, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = {
  'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Fusils: 60, Arcs: 60, 'Arme à foudre': 50, 'Lance-flammes': 60
};
let RESERVE = reserveDeDepart();
RESERVE = ajouterArme(RESERVE, {
  id: 'griffes-david', nom: 'Griffes de bête', competence: 'Corps à corps', des: '1D6', aImpact: true, type: 'melee'
});
for (const p of [
  { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'couteau-grand', armeTir: 'revolver-38' },
  { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'couteau-grand', armeTir: 'calibre-12-2c' },
  { id: 'cora', nom: 'Cora', kind: 'PJ', chance: 50, carac: carac(50, 60, 40), competences: comps, armeMelee: 'poing', armeTir: 'revolver-38' },
  { id: 'bete', nom: 'Bête de David', kind: 'CREATURE', carac: carac(80, 70, 55), competences: comps, armeMelee: 'griffes-david' }
]) RESERVE = ajouterProfil(RESERVE, p);

const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));
const des = (jets = [], lancers = []) => {
  const file = [...jets], l = [...lancers], nets = [];
  return {
    nets,
    d100(net) { nets.push(net); if (!file.length) throw new RangeError('d100 manquant'); const jet = file.shift(); return { jet, candidats: [jet] }; },
    lancer() { if (!l.length) throw new RangeError('dé manquant'); return l.shift(); }
  };
};
const texte = s => s.journal.map(j => j.texte).join('\n');
const dernier = s => s.journal.at(-1);
const aller = (s, id) => { while (R.acteurCourant(s)?.id !== id) s = R.passerTour(s); return s; };
const avec = (s, id, changement) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...changement } : p)) });
const avecArmeTir = (s, id, armeId) => {
  const arme = RESERVE.armes[armeId];
  return { ...avec(s, id, { armeTir: armeId, munitions: arme.capacite }), armes: { ...s.armes, [armeId]: arme } };
};
const resoudre = (s, jets = [], lancers = []) => R.resoudreEnAttente(s, des(jets, lancers));
const refuse = (avant, apres) => {
  assert.equal(dernier(apres).type, 'erreur');
  assert.deepEqual(apres.enAttente, avant.enAttente);
  return dernier(apres).texte;
};

// ---------------------------------------------------------------------------
// Point 1 : ramasser et autres actions nouvelles pendant une attaque en attente
// ---------------------------------------------------------------------------

test('point 1 · ramasser pendant une attaque en attente est refusé, l’arme du coup ne change pas', () => {
  // Alice désarme Bruno de son calibre 12 : le calibre 12 est au sol.
  let s = resoudre(R.manoeuvrer(scene(['alice', 'bruno']), { attaquantId: 'alice', cibleId: 'bruno', but: 'desarmer', armeVisee: 'tir' }, des([25, 45])));
  assert.equal(s.auSol[0].armeId, 'calibre-12-2c');
  // Alice tire au .38 (1D10) : tir en attente.
  const attente = R.tirer(aller(s, 'alice'), { tireurId: 'alice', cibleId: 'bruno', distance: 9 }, des([25]));
  assert.equal(attente.enAttente.type, 'tir');
  assert.deepEqual(planResolution(attente).champsDegats.map(c => c.expression), ['1D10']);
  // Ramasser le calibre 12 pendant que le tir au .38 attend : refusé.
  const apres = R.ramasserArme(attente, { id: 'alice', rang: 0 });
  assert.match(refuse(attente, apres), /action en attente/);
  assert.equal(R.participant(apres, 'alice').armeTir, 'revolver-38');
  assert.equal(apres.auSol[0].armeId, 'calibre-12-2c');
  assert.deepEqual(planResolution(apres).champsDegats.map(c => c.expression), ['1D10']);
});

test('point 1 · autres actions nouvelles refusées pendant une attaque en attente', () => {
  let s = scene(['alice', 'bruno', 'cora']);
  // Prise avec désavantage sur Bruno, plongeon sur Cora, feu sur Bruno, revolver entamé sur Alice.
  s = resoudre(R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'saisir', desavantage: 'malus' }, des([25, 45])));
  s = R.plongerACouvert(s, { id: 'cora' }, des([30]));
  s = avec(s, 'bruno', { enFeu: { depuis: 1, armeId: 'lance-flammes', base: 2 }, marques: ['entangled', 'ablaze'] });
  s = avec(s, 'alice', { munitions: 3 });
  const attente = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 10 }, des([25]));

  const verifs = [
    ['lâcher', R.lacher(attente, { id: 'alice', cibleId: 'bruno' }), x => assert.equal(R.participant(x, 'bruno').saisiPar, 'alice')],
    ['lever', R.leverCouvert(attente, { id: 'cora' }), x => assert.ok(R.participant(x, 'cora').aCouvert)],
    ['viser', R.viser(attente, { id: 'alice' }), x => assert.equal(R.participant(x, 'alice').vise ?? null, null)],
    ['recharger', R.recharger(attente, { id: 'alice' }), x => assert.equal(R.participant(x, 'alice').munitions, 2)],
    ['plonger', R.plongerACouvert(attente, { id: 'bruno' }, des()), x => assert.equal(R.participant(x, 'bruno').aCouvert ?? null, null)],
    ['retirer désavantage', R.retirerDesavantage(attente, { id: 'bruno' }), x => assert.ok(R.participant(x, 'bruno').desavantage)],
    ['éteindre', R.eteindre(attente, { id: 'bruno' }), x => assert.ok(R.participant(x, 'bruno').enFeu)],
    ['retirer marque de règle', R.basculerMarque(attente, { id: 'bruno', marque: 'ablaze' }), x => assert.ok(R.participant(x, 'bruno').enFeu)],
    ['ajouter marque de règle', R.basculerMarque(attente, { id: 'alice', marque: 'ablaze' }), x => assert.equal(R.participant(x, 'alice').marques, undefined)]
  ];
  for (const [nom, apres, check] of verifs) {
    assert.match(refuse(attente, apres), /action en attente/, nom);
    check(apres);
  }
});

// ---------------------------------------------------------------------------
// Point 3 : cadence 1/N (Manuel du Gardien p. 404)
// ---------------------------------------------------------------------------

test('point 3 · cadence 1/2 (arbalète) : tirs aux rounds 1, 3, 5 ; recharge refusée au round du tir et tir refusé au round de recharge (p. 404)', () => {
  let s = avecArmeTir(scene(['alice', 'bruno']), 'alice', 'arbalete');
  const tirs = [];
  // Round 1 : tir réussi, recharge refusée dans le même round.
  let e = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 15 }, des([90]));
  assert.ok(e.enAttente, 'tir au round 1');
  tirs.push(e.round);
  s = resoudre(e);
  assert.equal(R.participant(s, 'alice').munitions, 0);
  const memeRound = R.recharger(s, { id: 'alice' });
  assert.equal(dernier(memeRound).type, 'erreur', 'pas de recharge dans le round du tir');
  assert.equal(R.participant(memeRound, 'alice').munitions, 0);
  // Round 2 : 1 round entier pour charger ; tir refusé dans ce même round 2.
  s = R.commencerRound(s);
  s = R.recharger(s, { id: 'alice' });
  assert.equal(R.participant(s, 'alice').munitions, 1);
  const tirTropTot = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 15 }, des([90]));
  assert.equal(tirTropTot.enAttente, null, 'pas de tir dans le round entier de chargement');
  assert.equal(dernier(tirTropTot).type, 'erreur');
  // Round 3 : tir permis.
  s = R.commencerRound(s);
  e = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 15 }, des([90]));
  assert.ok(e.enAttente, 'tir au round 3');
  tirs.push(e.round);
  s = resoudre(e);
  // Round 4 : recharge, pas de tir ; Round 5 : tir.
  s = R.recharger(R.commencerRound(s), { id: 'alice' });
  assert.equal(R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 15 }, des([90])).enAttente, null);
  s = R.commencerRound(s);
  e = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 15 }, des([90]));
  assert.ok(e.enAttente, 'tir au round 5');
  tirs.push(e.round);
  assert.deepEqual(tirs, [1, 3, 5]);
});

test('point 3 · cadence 1/4 (mousquet) : tirs aux rounds 1, 5, 9 ; trois rounds entiers de chargement entre chaque tir (p. 404)', () => {
  let s = avecArmeTir(scene(['alice', 'bruno']), 'alice', 'mousquet-springfield-cal-58');
  const tirs = [];
  for (const roundAttendu of [1, 5, 9]) {
    const e = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 20 }, des([90]));
    assert.ok(e.enAttente, `tir au round ${roundAttendu}`);
    tirs.push(e.round);
    s = resoudre(e);
    // Impossible de commencer à recharger au round du tir.
    const refus = R.recharger(s, { id: 'alice' });
    assert.equal(dernier(refus).type, 'erreur', `round ${roundAttendu} : recharge refusée`);
    assert.equal(R.participant(refus, 'alice').rechargement ?? null, null);
    if (roundAttendu === 9) break;
    // 3 rounds entiers de chargement : rounds +1, +2, +3.
    for (let k = 1; k <= 3; k++) {
      s = R.recharger(R.commencerRound(s), { id: 'alice' });
      assert.equal(R.participant(s, 'alice').munitions, k === 3 ? 1 : 0);
    }
    // Le 3e round entier vient de finir : pas de tir dans ce même round.
    const tropTot = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 20 }, des([90]));
    assert.equal(tropTot.enAttente, null, `pas de tir au round ${s.round}`);
    assert.equal(dernier(tropTot).type, 'erreur');
    s = R.commencerRound(s);
  }
  assert.deepEqual(tirs, [1, 5, 9]);
});

// ---------------------------------------------------------------------------
// Point 4 : viser ou plonger entre deux chargements remet le compte à zéro
// ---------------------------------------------------------------------------

test('point 4 · viser ou plonger entre deux chargements remet le compte des rounds entiers à zéro', () => {
  const vide = avec(avecArmeTir(scene(['alice', 'bruno']), 'alice', 'mousquet-springfield-cal-58'), 'alice', { munitions: 0 });
  // Viser entre deux rounds de chargement.
  let s1 = R.recharger(vide, { id: 'alice' });
  assert.equal(R.participant(s1, 'alice').rechargement.faits, 1);
  s1 = R.viser(R.commencerRound(s1), { id: 'alice' });
  assert.equal(R.participant(s1, 'alice').rechargement ?? null, null, 'viser interrompt le chargement');
  assert.match(texte(s1), /repartent de zéro/);
  s1 = R.recharger(R.commencerRound(s1), { id: 'alice' });
  assert.equal(R.participant(s1, 'alice').rechargement.faits, 1, 'repart au round 1 sur 3');

  // Plonger à couvert entre deux rounds de chargement.
  let s2 = R.recharger(vide, { id: 'alice' });
  assert.equal(R.participant(s2, 'alice').rechargement.faits, 1);
  s2 = R.plongerACouvert(R.commencerRound(s2), { id: 'alice' }, des([30]));
  assert.equal(R.participant(s2, 'alice').rechargement ?? null, null, 'plonger interrompt le chargement');
  assert.match(texte(s2), /repartent de zéro/);
  s2 = R.recharger(R.commencerRound(s2), { id: 'alice' });
  assert.equal(R.participant(s2, 'alice').rechargement.faits, 1, 'repart au round 1 sur 3');
});

// ---------------------------------------------------------------------------
// Point 5 : riposte, contre-manœuvre, plongeon levé effacent la visée ; ramasser puis viser refusé
// ---------------------------------------------------------------------------

test('point 5 · riposte, contre-manœuvre et plongeon levé effacent la visée ; ramasser puis viser dans le même round est refusé', () => {
  const vise = () => R.commencerRound(R.viser(scene(['alice', 'bruno']), { id: 'alice' }));

  // Riposte : Bruno attaque Alice, Alice rend les coups et gagne (sans subir de dégâts) → visée effacée.
  let sRip = R.attaquerMelee(aller(vise(), 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'rendre' }, des([90, 20]));
  sRip = resoudre(sRip, [], [3]);
  assert.equal(R.participant(sRip, 'alice').vise ?? null, null, 'la riposte efface la visée');
  const dRip = des([40]);
  R.tirer(sRip, { tireurId: 'alice', cibleId: 'bruno', distance: 12 }, dRip);
  assert.equal(dRip.nets[0], 0);

  // Contre-manœuvre (sur attaque de mêlée et sur manœuvre) : Alice répond par une contre-manœuvre → visée effacée.
  let sContre = R.attaquerMelee(aller(vise(), 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'rendre', contre: { but: 'terre' } }, des([90, 20]));
  sContre = resoudre(sContre);
  assert.equal(R.participant(sContre, 'alice').vise ?? null, null, 'la contre-manœuvre sur mêlée efface la visée');
  const dContre = des([40]);
  R.tirer(sContre, { tireurId: 'alice', cibleId: 'bruno', distance: 12 }, dContre);
  assert.equal(dContre.nets[0], 0);
  let sContreMan = R.manoeuvrer(aller(vise(), 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', but: 'pousser', mode: 'rendre', contre: { but: 'terre' } }, des([90, 20]));
  sContreMan = resoudre(sContreMan);
  assert.equal(R.participant(sContreMan, 'alice').vise ?? null, null, 'la contre-manœuvre sur manœuvre efface la visée');

  // Plongeon puis « Lever » : la visée reste effacée.
  let sPlonge = R.plongerACouvert(vise(), { id: 'alice' }, des([30]));
  sPlonge = R.leverCouvert(sPlonge, { id: 'alice' });
  assert.equal(R.participant(sPlonge, 'alice').vise ?? null, null, 'plonger puis lever efface la visée');
  const dPlonge = des([40]);
  R.tirer(sPlonge, { tireurId: 'alice', cibleId: 'bruno', distance: 12 }, dPlonge);
  assert.equal(dPlonge.nets[0], 0);

  // Ramasser puis viser dans le même round : refusé.
  let sSol = resoudre(R.manoeuvrer(scene(['alice', 'bruno']), { attaquantId: 'alice', cibleId: 'bruno', but: 'desarmer', armeVisee: 'melee' }, des([25, 45])));
  sSol = R.commencerRound(sSol);
  sSol = R.ramasserArme(sSol, { id: 'alice', rang: 0 });
  const apresViser = R.viser(sSol, { id: 'alice' });
  assert.equal(dernier(apresViser).type, 'erreur');
  assert.match(dernier(apresViser).texte, /déjà agi/);
  assert.equal(R.participant(apresViser, 'alice').vise ?? null, null);
});

// ---------------------------------------------------------------------------
// Point 6 : griffes d'une créature créée par David (catégorie null)
// ---------------------------------------------------------------------------

test('point 6 · griffes d’une créature créée par David (catégorie null) : non désarmables', () => {
  assert.equal(RESERVE.armes['griffes-david'].categorie, null, 'une arme créée sans catégorie est enregistrée null');
  const s = scene(['alice', 'bete']);
  assert.deepEqual(R.armesDesarmables(s, 'bete'), []);
  const apres = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bete', but: 'desarmer' }, des());
  assert.match(refuse(s, apres), /aucune arme/);
});

// ---------------------------------------------------------------------------
// Point 9 : Chance après « Lever » plus offerte ni acceptée
// ---------------------------------------------------------------------------

test('point 9 · Chance après « Lever » n’est plus offerte ni acceptée', () => {
  const s0 = aller(scene(['alice', 'bruno']), 'bruno');
  const rate = R.plongerACouvert(s0, { id: 'alice' }, des([62])); // Esquive 50 : raté de 12
  assert.equal(R.etatsDernierTest(rate).chance.autorise, true);
  const leve = R.leverCouvert(rate, { id: 'alice' });
  assert.equal(R.etatsDernierTest(leve).chance.autorise, false, 'plus offerte après Lever');
  const tente = R.chanceSurDernierTest(leve);
  assert.equal(dernier(tente).type, 'erreur', 'refusée');
  assert.equal(R.participant(tente, 'alice').chance, 60, 'aucun point de Chance perdu');
  assert.equal(R.participant(tente, 'alice').aCouvert, null);
});

// ---------------------------------------------------------------------------
// Point 10 : « Lâcher » n'efface que le désavantage né de la prise
// ---------------------------------------------------------------------------

test('point 10 · « Lâcher » n’efface que le désavantage né de la prise', () => {
  // Cas A : Alice met Bruno à terre avec un désavantage, puis le saisit sans nouveau désavantage, puis le lâche.
  let s = resoudre(R.manoeuvrer(scene(['alice', 'bruno', 'cora']), { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', desavantage: 'bonus' }, des([25, 45])));
  s = resoudre(R.manoeuvrer(R.commencerRound(s), { attaquantId: 'alice', cibleId: 'bruno', but: 'saisir' }, des([25, 45])));
  assert.equal(R.participant(s, 'bruno').saisiPar, 'alice');
  const lacheA = R.lacher(s, { id: 'alice', cibleId: 'bruno' });
  assert.equal(R.participant(lacheA, 'bruno').saisiPar, undefined);
  assert.equal(R.desavantagesDe(R.participant(lacheA, 'bruno')).length, 1, 'le désavantage né de « mettre à terre » reste');
  assert.equal(R.desavantagesDe(R.participant(lacheA, 'bruno'))[0].type, 'bonus');
  // Cora profite toujours du dé bonus contre Bruno.
  const d = des([40]);
  R.tirer(aller(lacheA, 'cora'), { tireurId: 'cora', cibleId: 'bruno', distance: 12 }, d);
  assert.equal(d.nets[0], 1);

  // Cas B : Alice met Bruno à terre (bonus) puis le saisit avec un second désavantage (malus), puis le lâche.
  let s2 = resoudre(R.manoeuvrer(scene(['alice', 'bruno', 'cora']), { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', desavantage: 'bonus' }, des([25, 45])));
  s2 = resoudre(R.manoeuvrer(R.commencerRound(s2), { attaquantId: 'alice', cibleId: 'bruno', but: 'saisir', desavantage: 'malus' }, des([25, 45])));
  assert.equal(R.desavantagesDe(R.participant(s2, 'bruno')).length, 2);
  const lacheB = R.lacher(s2, { id: 'alice', cibleId: 'bruno' });
  assert.deepEqual(R.desavantagesDe(R.participant(lacheB, 'bruno')).map(x => x.type), ['bonus'], 'seul le malus de la prise tombe');
});

// ---------------------------------------------------------------------------
// Point 11 : arme à foudre (charges) — « une balle et tir » refusé (p. 100 et 295)
// ---------------------------------------------------------------------------

test('point 11 · arme à foudre (charges) : « une balle et tir dans la foulée » refusé (p. 100 et 295)', () => {
  const s = avec(scene(['grande-race-de-yith', 'alice']), 'grande-race-de-yith', { munitions: 10 });
  const apres = R.tirer(s, { tireurId: 'grande-race-de-yith', cibleId: 'alice', distance: 20, foulee: true }, des());
  assert.equal(apres.enAttente, null);
  assert.equal(dernier(apres).type, 'erreur');
  assert.match(dernier(apres).texte, /charge|batterie|chambre/i);
  assert.equal(R.participant(apres, 'grande-race-de-yith').munitions, 10);
});

// ---------------------------------------------------------------------------
// Point 12 : tests creux (teneur hors d'état à 0 PV sans blessure grave ; munitions de l'arc)
// ---------------------------------------------------------------------------

test('point 12 · teneur « hors d’état » à 0 PV sans blessure grave lâche sa prise (combat et feu)', () => {
  const tenu = resoudre(R.manoeuvrer(scene(['alice', 'bruno']), { attaquantId: 'alice', cibleId: 'bruno', but: 'saisir', desavantage: 'malus' }, des([25, 45])));
  // Combat : Alice à 3/12 PV (aucune blessure grave), prend 3 points (ordinaire < 6) → 0 PV, inconsciente sans blessure grave.
  const affaiblie = avec(tenu, 'alice', { pv: 3, blessureGrave: false });
  const coup = R.attaquerMelee(aller(affaiblie, 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'sansReaction' }, des([40]));
  const ko = resoudre(coup, [], [3]);
  assert.equal(R.participant(ko, 'alice').pv, 0);
  assert.equal(R.participant(ko, 'alice').blessureGrave, false);
  assert.equal(R.participant(ko, 'alice').etat, 'inconscient');
  assert.equal(R.participant(ko, 'bruno').saisiPar, undefined);
  assert.equal(R.participant(ko, 'bruno').desavantage, undefined);
  assert.equal(R.participant(ko, 'bruno').marques.includes('entangled'), false);
  assert.match(texte(ko), /Alice lâche sa prise sur Bruno \(il est hors d’état\)/);

  // Feu au début du round : Alice à 2/12 PV sans blessure grave brûle pour 2 points → 0 PV, inconsciente → lâche sa prise.
  const brule = avec(tenu, 'alice', { pv: 2, blessureGrave: false, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 2 }, marques: ['ablaze'] });
  const r2 = R.commencerRound(brule);
  assert.equal(R.participant(r2, 'alice').pv, 0);
  assert.equal(R.participant(r2, 'alice').blessureGrave, false);
  assert.equal(R.participant(r2, 'alice').etat, 'inconscient');
  assert.equal(R.participant(r2, 'bruno').saisiPar, undefined, 'mise hors d’état par le feu : la prise tombe aussi');
  assert.equal(R.participant(r2, 'bruno').desavantage, undefined);
  assert.equal(R.participant(r2, 'bruno').marques.includes('entangled'), false);
});

test('point 12 · munitions de l’arc : ne se décomptent jamais au fil des tirs (p. 404-405)', () => {
  let s = avecArmeTir(scene(['alice', 'bruno']), 'alice', 'arc');
  assert.equal(R.participant(s, 'alice').munitions, 1);
  for (let i = 0; i < 3; i++) {
    const e = R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 15 }, des([90]));
    assert.equal(R.participant(e, 'alice').munitions, 1, `tir ${i + 1} : munitions intactes`);
    s = R.commencerRound(resoudre(e));
  }
});
