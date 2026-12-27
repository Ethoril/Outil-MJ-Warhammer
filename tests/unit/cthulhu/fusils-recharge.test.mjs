// Cthulhu 7e, lot 2 : fusils de chasse (Manuel du Gardien p. 406, note 7 p. 408), Impact divisé par deux (« Imp/2 », p. 405) et
// recharge des armes à cadence fractionnaire ou à bande (p. 100 et 404). Joués par la rencontre, dés saisis par le MJ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil, normaliserArme, validerArme, lireTranches, ecrireTranches } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution, planAction, evaluerJetConBlessure } from '../../../cthulhu/saisie-des.js';

const CAL12 = { id: 'cal12', nom: 'Calibre 12 (2C)', competence: 'Fusils', des: '4D6', empalante: false, type: 'feu', portee: 10, capacite: 2, panne: 100, mecanisme: 'cartouche',
  tranches: [{ portee: 10, des: '4D6', extreme: 24 }, { portee: 20, des: '2D6' }, { portee: 50, des: '1D6' }], ballePleine: { des: '1D10+6', portee: 50 } };
const MOUSQUET = { id: 'mousquet', nom: 'Mousquet', competence: 'Fusils', des: '1D10+4', empalante: true, type: 'feu', portee: 60, capacite: 1, rechargeRounds: 3 };
const BANDE = { id: 'bande', nom: 'Mitrailleuse à bande', competence: 'Mitrailleuses', des: '2D6+4', empalante: true, type: 'feu', portee: 150, capacite: 250, alimentation: 'bande' };
const ARC = { id: 'arc-test', nom: 'Arc', competence: 'Arcs', des: '1D6', aImpact: true, impactMoitie: true, type: 'feu', portee: 30, capacite: 1 };
// Hale : DEX 80 (bout portant 8 m), Fusils 60 ; FOR 80 + TAI 55 → Impact +1D4.
const HALE = { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: { FOR: 80, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 },
  competences: { 'Corps à corps': 50, Fusils: 60, Mitrailleuses: 60, Arcs: 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'cal12' };
let RESERVE = reserveDeDepart();
for (const a of [CAL12, MOUSQUET, BANDE, ARC]) RESERVE = ajouterArme(RESERVE, a);
RESERVE = ajouterProfil(RESERVE, HALE);

const scene = (armeTir = 'cal12') => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ['hale', 'ghast']));
  const arme = RESERVE.armes[armeTir];
  return { ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, armeTir, munitions: arme.capacite } : p)), armes: { ...s.armes, [armeTir]: arme } };
};
const textes = s => s.journal.map(j => j.texte).join('\n');
const pv = (s, id) => R.participant(s, id).pv;
const tirer = (s, jet, params) => R.tirer(s, { tireurId: 'hale', cibleId: 'ghast', ...params }, fournisseurStrict({ d100: [jet] }));
function resoudre(s, valeurs = {}, con = []) {
  const plan = planResolution(s);
  const lancers = plan.touche ? plan.champsDegats.map(c => valeurs[c.cle]) : [];
  if (plan.touche) assert.equal(evaluerJetConBlessure(plan, valeurs).jetCON, con.length > 0, 'jet de CON prédit');
  return { plan, apres: R.resoudreEnAttente(s, fournisseurStrict({ d100: con, lancers })) };
}

// ---------------------------------------------------------------------------
// Fusils de chasse
// ---------------------------------------------------------------------------

test('fusil de chasse : trois tranches de portée, chacune ses dégâts ; difficulté par défaut ordinaire, majeure, extrême', () => {
  const s = scene();
  const courte = tirer(s, 40, { distance: 9 });
  assert.equal(courte.enAttente.attaque.difficulte, 'ordinaire');
  assert.deepEqual(resoudre(courte, { arme: 6 }).plan.champsDegats.map(c => c.expression), ['4D6']);
  assert.equal(pv(resoudre(courte, { arme: 6 }).apres, 'ghast'), 20 - 6);
  const moyenne = tirer(s, 25, { distance: 15 });
  assert.equal(moyenne.enAttente.attaque.difficulte, 'majeure');
  assert.deepEqual(planResolution(moyenne).champsDegats.map(c => c.expression), ['2D6']);
  const longue = tirer(s, 10, { distance: 40 });
  assert.equal(longue.enAttente.attaque.difficulte, 'extreme');
  assert.deepEqual(planResolution(longue).champsDegats.map(c => c.expression), ['1D6']);
  assert.match(textes(longue), /le livre ne (la )?donne pas/);
  const loin = tirer(s, 10, { distance: 60 });
  assert.equal(loin.enAttente, null);
  assert.match(textes(loin), /hors de portée/);
});

test('fusil de chasse : le MJ change la difficulté d’une tranche au tir', () => {
  const e = tirer(scene(), 25, { distance: 15, difficulteTranche: 'ordinaire' });
  assert.equal(e.enAttente.attaque.difficulte, 'ordinaire');
  assert.match(textes(e), /Gardien/);
});

test('fusil de chasse : plombs sans empalement ; réussite extrême à courte portée = 24 points (note 7 p. 408)', () => {
  const s = scene();
  const { plan, apres } = resoudre(tirer(s, 5, { distance: 9 }));
  assert.deepEqual(plan.champsDegats, [], 'aucun dé : 24 fixes');
  assert.equal(plan.degatsFixes, 24);
  assert.equal(R.participant(apres, 'ghast').etat, 'mort', '24 points dépassent ses 20 PV max');
  // À moyenne portée, une réussite extrême (≤ 12 pour 60) donne le maximum de la tranche, sans empalement : 12, blessure grave.
  const moyen = resoudre(tirer(s, 5, { distance: 15 }), {}, [90]);
  assert.equal(moyen.plan.degatsFixes, 12);
  assert.equal(moyen.apres.derniereAttaque.empale ?? false, false);
});

test('fusil de chasse : balles pleines au choix, portée de base 50 m, dégâts du calibre, empalement', () => {
  const s = scene();
  const e = tirer(s, 40, { distance: 60, munition: 'balle' });
  assert.equal(e.enAttente.attaque.difficulte, 'majeure', '60 m : jusqu’à deux fois 50 m');
  assert.deepEqual(planResolution(tirer(s, 40, { distance: 30, munition: 'balle' })).champsDegats.map(c => c.expression), ['1D10+6']);
  const extreme = resoudre(tirer(s, 5, { distance: 30, munition: 'balle' }), { empalement: 7 });
  assert.deepEqual(extreme.plan.champsDegats.map(c => [c.cle, c.expression]), [['empalement', '1D10+6']]);
  assert.match(textes(extreme.apres), /empalement : 16 max \+ 7.*= 23/, 'maximum 16 + un jet de l’arme');
  assert.equal(extreme.apres.derniereAttaque.empale, true);
  assert.match(textes(tirer(s, 40, { distance: 30, munition: 'balle' })), /balles pleines/);
});

test('fusil de chasse : données relues, et une arme ordinaire tire comme avant', () => {
  assert.deepEqual(lireTranches('10:4D6:24 / 20:2D6 / 50:1D6'), CAL12.tranches);
  assert.equal(ecrireTranches(CAL12.tranches), '10:4D6:24 / 20:2D6 / 50:1D6');
  assert.equal(normaliserArme({ ...MOUSQUET }).tranches, null);
  assert.equal(validerArme(normaliserArme({ ...CAL12, tranches: [{ portee: 0, des: '4D6' }] })).length, 1);
  assert.equal(planAction(scene(), R.tirer, { tireurId: 'hale', cibleId: 'ghast', distance: 9 }).d100, 1);
});

// ---------------------------------------------------------------------------
// Impact ÷ 2 (« Imp/2 », Table XVII p. 405)
// ---------------------------------------------------------------------------

test('Impact divisé par deux : le jet d’Impact saisi est divisé par deux, arrondi vers zéro ; le maximum aussi', () => {
  const s = scene('arc-test');
  const e = tirer(s, 40, { distance: 20 });
  const { plan, apres } = resoudre(e, { arme: 4, impact: 3 });
  assert.deepEqual(plan.champsDegats.map(c => c.libelle), ['Arme (1D6)', 'Impact (+1D4, ÷ 2)']);
  assert.equal(pv(apres, 'ghast'), 20 - (4 + 1));
  const extreme = resoudre(tirer(s, 5, { distance: 20 }));
  assert.equal(extreme.plan.degatsFixes, 6 + 2, 'non empalante : maximum de l’arme + moitié du maximum de l’Impact');
});

// ---------------------------------------------------------------------------
// Recharge (Gardien p. 100 et 404)
// ---------------------------------------------------------------------------

test('cadence 1/4 : charger et préparer prend trois rounds entiers ; « Recharger » avance d’un round à la fois', () => {
  // Gardien p. 404 : « Une cadence fractionnaire (« 1/2 », « 1/3 », « 1/4 ») limite l’arme à un tir tous les deux, trois ou
  // quatre rounds, respectivement. Autrement dit, la charger et la préparer prend un, deux ou trois rounds entiers. »
  let s = scene('mousquet');
  s = R.resoudreEnAttente(tirer(s, 90, { distance: 20 }), fournisseurStrict());
  assert.equal(R.participant(s, 'hale').munitions, 0);
  // Dans le round du tir, le chargement ne peut pas commencer (déjà agi ce round).
  assert.equal(R.recharger(s, { id: 'hale' }).journal.at(-1).type, 'erreur');
  s = R.recharger(R.commencerRound(s), { id: 'hale' });
  assert.equal(R.participant(s, 'hale').munitions, 0);
  assert.match(textes(s), /1 sur 3/);
  s = R.recharger(R.commencerRound(s), { id: 'hale' });
  assert.equal(R.participant(s, 'hale').munitions, 0);
  s = R.recharger(R.commencerRound(s), { id: 'hale' });
  assert.equal(R.participant(s, 'hale').munitions, 1);
  assert.match(textes(s), /p\. 404/);
});

test('bande de munitions : la changer prend deux rounds ; un chargeur ordinaire se change en un round ; deux balles par round sinon', () => {
  let s = scene('bande');
  s = { ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, munitions: 10 } : p)) };
  s = R.recharger(s, { id: 'hale', chargeur: true });
  assert.equal(R.participant(s, 'hale').munitions, 10);
  s = R.recharger(R.commencerRound(s), { id: 'hale', chargeur: true });
  assert.equal(R.participant(s, 'hale').munitions, 250);
  assert.match(textes(s), /bande.*2 rounds.*p\. 100/);
  let r = scene('cal12');
  r = { ...r, participants: r.participants.map(p => (p.id === 'hale' ? { ...p, munitions: 0 } : p)) };
  assert.equal(R.participant(R.recharger(r, { id: 'hale' }), 'hale').munitions, 2, 'deux cartouches en un round');
});
