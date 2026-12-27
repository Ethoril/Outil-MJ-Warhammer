// Armes à recharger et armes enrayées de L'Ombre du Seigneur Démon : LDB p. 49, 63, 94, 102 ; Écran du MJ pour la durée de réparation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../ombre/rencontre.js';
import { armeARecharger, armesARecharger } from '../../../ombre/rechargement.js';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE } from '../../../ombre/donnees/bestiaire.js';
import { sondeAction } from '../../../ombre/saisie-des.js';
import { attaqueDeLaRencontre, causesDesMorts, pouvoirsDeLaRencontre } from '../../../ombre/projection-carte.js';

const des = (files = {}) => {
  const tirer = type => () => { const v = files[type]?.shift(); if (v === undefined) throw new RangeError(`dé manquant : ${type}`); return v; };
  return { d20: tirer('d20'), d6: tirer('d6'), d3: tirer('d3'), lancer: tirer('lancer') };
};
const [PISTOLET, FUSIL, ARBALETE, SIX_COUPS, ARC] = [0, 1, 2, 3, 4];
const tir = (nom, bonus = 0) => ({ nom, type: 'distance', bonus, avantages: 0, degats: '1d6' });
const PJ = { id: 'lyna', nom: 'Lyna', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, gabarit: '1', folie: 0, corruption: 0, perception: 10,
  attributs: { force: 12, agilite: 10, intellect: 13, volonte: 11 }, attaques: [tir('Pistolet'), tir('fusil'), tir('Arbalète'), tir('Six-coups'), tir('Arc')] };
const gobelin = { ...BESTIAIRE.find(c => c.nom === 'Gobelin'), id: 'gob' };
const scene = (patch = {}) => {
  const reserve = [PJ, gobelin].reduce((r, p) => ajouterProfil(r, p), creerReserve());
  const s = R.commencerCombat(R.composerRencontre(reserve, [{ profilId: 'lyna' }, { profilId: 'gob' }]), des());
  return { ...s, participants: s.participants.map(p => ({ ...p, ...patch[p.id] })) };
};
const tirer = (s, attaque, jet = { d20: [2] }, plus = {}) => R.attaquer(s, { attaquantId: 'lyna', cibleId: 'gob', attaque, ...plus }, des(jet));
const etat = (s, attaque) => armesARecharger(R.participant(s, 'lyna')).find(a => a.attaque === attaque);
const dernier = s => s.journal.at(-1);
const recharger = (s, attaque, plus = {}) => R.rechargerArme(s, { id: 'lyna', attaque, ...plus });
/** Tir raté derrière un abri majeur : d20 de 1 et désavantages de 1 et 6, donc total négatif, puis le d6 de l'enrayage. */
const rate = (d6, lancer = []) => [{ d20: [1], d6: [1, 6, d6], lancer }, { abri: 'majeur' }];

test('quelles armes : les quatre du livre et le six-coups, à distance seulement', () => {
  const lire = (nom, type = 'distance') => { const a = armeARecharger({ nom, type }); return a && [a.capacite, a.enraye]; };
  assert.deepEqual(['Arbalète', 'arbalète de poing', 'Pistolet', 'Fusil', 'Six-coups', 'Pistolet (en argent)'].map(n => lire(n)),
    [[1, false], [1, false], [1, true], [1, true], [6, false], [1, true]]);
  assert.deepEqual(['Arc', 'Fronde', 'Canon de bras', 'Fusillade', ''].map(n => lire(n)), [null, null, null, null, null]);
  assert.equal(lire('Pistolet', 'melee'), null);
});

test('un tir vide l’arme, touché ou manqué ; vide, elle refuse sans lancer de dé ; recharger la rend prête (p. 49, p. 102)', () => {
  const s = tirer(scene(), ARBALETE);
  assert.equal(etat(s, ARBALETE).coups, 0);
  assert.equal(etat(s, PISTOLET).coups, 1, 'chaque arme a son état');
  const refus = tirer(s, ARBALETE, {});
  assert.deepEqual([dernier(refus).type, refus.derniereAttaque, refus.nbAttaques], ['erreur', null, s.nbAttaques]);
  assert.match(dernier(refus).texte, /non chargée \(p\. 102\)/);
  const pret = recharger(s, ARBALETE);
  assert.equal(etat(pret, ARBALETE).coups, 1);
  assert.match(dernier(pret).texte, /une action, p\. 49/);
  assert.equal(tirer(pret, ARBALETE).nbAttaques, s.nbAttaques + 1);
  assert.equal(etat(tirer(scene(), ARBALETE, { d20: [19], lancer: [1] }), ARBALETE).coups, 0);
  assert.deepEqual(R.participant(tirer(scene(), ARC), 'lyna').armes, undefined, 'l’arc ne se recharge pas');
  assert.equal(etat(tirer(scene(), ARBALETE, {}, { abri: 'total' }), ARBALETE).coups, 1, 'attaque impossible : le coup n’est pas parti');
});

test('six-coups : six tirs, puis un seul rechargement ; il ne s’enraye pas (p. 94)', () => {
  let s = scene();
  for (let i = 0; i < 6; i++) s = tirer(s, SIX_COUPS, { d20: [1], d6: [1, 6] }, { abri: 'majeur' });
  assert.deepEqual([etat(s, SIX_COUPS).coups, etat(s, SIX_COUPS).panne], [0, null]);
  assert.equal(dernier(tirer(s, SIX_COUPS, {})).type, 'erreur');
  assert.equal(etat(recharger(s, SIX_COUPS), SIX_COUPS).coups, 6);
});

test('enrayé : total de 0 ou moins, 1d6 pair ; inutilisable jusqu’à la réparation, puis à recharger (p. 102)', () => {
  const s = tirer(scene(), PISTOLET, ...rate(4));
  assert.equal(etat(s, PISTOLET).panne, 'enrayee');
  assert.equal(R.participant(s, 'lyna').degats, 0);
  assert.match(dernier(tirer(s, PISTOLET, {})).texte, /enrayée/);
  assert.equal(dernier(recharger(s, PISTOLET)).type, 'erreur');
  const reparee = R.reparerArme(s, { id: 'lyna', attaque: PISTOLET });
  assert.deepEqual([etat(reparee, PISTOLET).panne, etat(reparee, PISTOLET).coups], [null, 0]);
  assert.equal(dernier(R.reparerArme(reparee, { id: 'lyna', attaque: PISTOLET })).type, 'erreur');
  // Un total de 1 suffit à éviter la panne, un 1 au d20 sans désavantage aussi ; l'arbalète n'a pas la propriété.
  assert.equal(etat(tirer(scene(), PISTOLET, { d20: [1] }), PISTOLET).panne, null);
  assert.equal(etat(tirer(scene(), ARBALETE, { d20: [1], d6: [1, 6] }, { abri: 'majeur' }), ARBALETE).panne, null);
  assert.equal(etat(tirer(scene(), PISTOLET, { d20: [6], d6: [1, 6, 2] }, { abri: 'majeur' }), PISTOLET).panne, 'enrayee', 'total de 0 tout juste');
});

test('explosion : 1d6 impair, 2d6 au tireur, l’arme est perdue ; la sonde demande les deux dés (p. 102)', () => {
  const s = tirer(scene(), FUSIL, ...rate(3, [9]));
  assert.deepEqual([etat(s, FUSIL).panne, R.participant(s, 'lyna').degats, R.participant(s, 'gob').degats], ['explosee', 9, 0]);
  assert.equal(dernier(recharger(s, FUSIL)).type, 'erreur');
  const autre = R.reparerArme(s, { id: 'lyna', attaque: FUSIL });
  assert.match(dernier(autre).texte, /remplacée/);
  assert.deepEqual([etat(autre, FUSIL).panne, etat(autre, FUSIL).coups], [null, 0]);
  const requete = { action: 'attaquer', params: { attaquantId: 'lyna', cibleId: 'gob', attaque: FUSIL, abri: 'majeur' } };
  const champs = saisies => sondeAction(scene(), requete, saisies).champs.map(c => c.des);
  assert.deepEqual(champs({}), ['d20', 'd6', 'd6']);
  assert.deepEqual(champs({ d20: [1], d6: [1, 6, 3] }), ['d20', 'd6', 'd6', 'd6', '2d6']);
  assert.deepEqual(champs({ d20: [1], d6: [1, 6, 4] }), ['d20', 'd6', 'd6', 'd6']);
});

test('talents : Rechargement rapide prend l’action déclenchée à son tour (p. 63), Chargement rapide une activité mineure (p. 94)', () => {
  const vide = (talents, actif = 'lyna') => ({ ...tirer(scene({ lyna: { talents } }), ARBALETE), actif });
  const rapide = ['combattant/liste/Rechargement rapide'];
  const s = recharger(vide(rapide), ARBALETE, { declenchee: true });
  assert.deepEqual([etat(s, ARBALETE).coups, s.round.declenchees.lyna], [1, 1]);
  const encore = recharger(tirer(s, ARBALETE), ARBALETE, { declenchee: true });
  assert.deepEqual([dernier(encore).type, etat(encore, ARBALETE).coups], ['erreur', 0], 'une seule par round');
  assert.equal(etat(recharger(vide(rapide, 'gob'), ARBALETE, { declenchee: true }), ARBALETE).coups, 0, 'pas pendant le tour d’un autre');
  assert.equal(etat(recharger(vide([]), ARBALETE, { declenchee: true }), ARBALETE).coups, 0, 'sans le talent');
  assert.match(dernier(recharger(vide(['pistolero/10/Chargement rapide']), ARBALETE)).texte, /activité mineure/);
});

test('refus et corrections : arme pleine, tireur hors d’état d’agir, arme vidée par le MJ, ligne inconnue', () => {
  assert.equal(dernier(recharger(scene(), ARBALETE)).type, 'erreur');
  const vide = R.viderArme(scene(), { id: 'lyna', attaque: ARBALETE });
  assert.equal(etat(vide, ARBALETE).coups, 0);
  const avec = patch => ({ ...vide, participants: vide.participants.map(p => (p.id === 'lyna' ? { ...p, ...patch } : p)) });
  assert.equal(etat(recharger(avec({ afflictions: ['etourdi'] }), ARBALETE), ARBALETE).coups, 0);
  assert.equal(etat(recharger(avec({ etat: 'mort' }), ARBALETE), ARBALETE).coups, 0);
  assert.throws(() => recharger(scene(), ARC), RangeError);
});

test('carte : rechargement, arme enrayée, explosion et mort du tireur', () => {
  const s = scene();
  const actions = (avant, apres) => pouvoirsDeLaRencontre(avant, apres).map(p => p.action);
  const v = [ARBALETE, FUSIL].reduce((e, attaque) => R.viderArme(e, { id: 'lyna', attaque }), s);
  assert.deepEqual([ARBALETE, FUSIL].map(a => actions(v, recharger(v, a))), [['reload-bolt'], ['reload']]);
  const enraye = attaqueDeLaRencontre(s, tirer(s, PISTOLET, ...rate(2)));
  assert.deepEqual([enraye.outcome, enraye.mishap, enraye.weapon], ['miss', 'jam', 'powder']);
  const faible = scene({ lyna: { kind: 'PNJ', degats: 10 } });
  const mort = tirer(faible, PISTOLET, ...rate(5, [8]));
  assert.equal(attaqueDeLaRencontre(faible, mort).mishap, 'explosion');
  assert.deepEqual(causesDesMorts(faible, mort), [['lyna', 'explosion']]);
});
