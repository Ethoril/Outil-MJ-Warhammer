// Cthulhu 7e, lot 3 : plonger à couvert (Manuel du Gardien p. 100, exemple p. 105-106) et manœuvres (p. 94-95, exemples p. 98-99).
// Joué par la rencontre, dés saisis : un dé que le moteur demande sans qu'il soit prévu fait échouer le test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { planAction, planResolution } from '../../../cthulhu/saisie-des.js';
import { pouvoirsDeLaRencontre } from '../../../cthulhu/projection-carte.js';

const carac = (FOR, TAI, DEX) => ({ FOR, CON: 60, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Discrétion: 40 };
let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'couteau-grand', armeTir: 'revolver-38' },
  { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'couteau-grand', armeTir: 'revolver-38' },
  { id: 'colosse', nom: 'Colosse', kind: 'PNJ', carac: carac(100, 100, 30), competences: comps, armeMelee: 'poing' },
  { id: 'titan', nom: 'Titan', kind: 'PNJ', carac: carac(120, 120, 20), competences: comps, armeMelee: 'poing' },
  { id: 'cora', nom: 'Cora', kind: 'PJ', chance: 50, carac: carac(50, 60, 40), competences: comps, armeMelee: 'poing' }
]) RESERVE = ajouterProfil(RESERVE, p);

const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));
/** Dés saisis : d100 consommés dans l'ordre, dés bonus et malus nets retenus ; `lancers` pour les dégâts. */
const des = (jets = [], lancers = []) => {
  const file = [...jets], l = [...lancers], nets = [];
  return { nets, d100(net) { nets.push(net); if (!file.length) throw new RangeError('d100 manquant'); const jet = file.shift(); return { jet, candidats: [jet] }; },
    lancer() { if (!l.length) throw new RangeError('dé de dégâts manquant'); return l.shift(); } };
};
const texte = s => s.journal.map(j => j.texte).join('\n');
const dernier = s => s.journal.at(-1);
const aller = (s, id) => { while (R.acteurCourant(s)?.id !== id) s = R.passerTour(s); return s; };
const manoeuvrer = (s, params, jets) => R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', ...params }, des(jets));
const resoudre = (s, jets = [], lancers = []) => R.resoudreEnAttente(s, des(jets, lancers));

// --- Plonger à couvert -----------------------------------------------------------------------------------------------

test('plonger à couvert : test d’Esquive, cible qui a déjà agi → perd l’attaque du round suivant, dessin envoyé seul', () => {
  const s0 = aller(scene(['alice', 'bruno']), 'bruno'); // Alice (DEX 80) a déjà agi ce round
  assert.equal(planAction(s0, R.plongerACouvert, { id: 'alice' }).d100, 1);
  const s = R.plongerACouvert(s0, { id: 'alice' }, des([30])); // Esquive 50 : réussie
  assert.deepEqual(R.participant(s, 'alice').aCouvert, { round: 2, reussi: true });
  assert.equal(R.attaquePerdue(s, 'alice'), true);
  assert.match(texte(s), /1 dé malus au tireur/);
  const dessins = pouvoirsDeLaRencontre(s0, s);
  assert.equal(dessins.length, 1, 'le dessin « Se mettre à couvert » part tout seul');
  assert.equal(dessins[0].action, 'cover');
});

test('plonger à couvert : cible qui n’a pas encore agi → perd l’attaque de ce round ; raté = pas de dé malus mais attaque perdue', () => {
  const s = R.plongerACouvert(scene(['alice', 'bruno']), { id: 'bruno' }, des([90])); // Bruno n'a pas agi, Esquive ratée
  assert.deepEqual(R.participant(s, 'bruno').aCouvert, { round: 1, reussi: false });
  assert.match(texte(s), /perd son attaque/);
});

test('plongeon : la cible ne peut plus qu’esquiver, ne peut ni attaquer ni tirer ; le MJ peut lever ; la restriction tombe après son tour', () => {
  let s = R.plongerACouvert(aller(scene(['alice', 'bruno']), 'bruno'), { id: 'alice' }, des([30]));
  const refusMelee = R.attaquerMelee(s, { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver' }, des());
  assert.equal(dernier(refusMelee).type, 'erreur');
  assert.match(dernier(refusMelee).texte, /plongé à couvert/);
  assert.equal(R.tirer(s, { tireurId: 'alice', cibleId: 'bruno', distance: 5 }, des()).enAttente, null);
  assert.equal(R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre' }, des()).enAttente, null);
  // Rendre les coups est refusé à celui qui a plongé, esquiver reste permis.
  assert.equal(dernier(R.attaquerMelee(s, { attaquantId: 'bruno', cibleId: 'alice', mode: 'rendre' }, des())).type, 'erreur');
  assert.ok(R.attaquerMelee(s, { attaquantId: 'bruno', cibleId: 'alice', mode: 'esquiver' }, des([10, 80])).enAttente);
  // Levée par le MJ.
  const leve = R.leverCouvert(s, { id: 'alice' });
  assert.equal(R.attaquePerdue(leve, 'alice'), false);
  assert.ok(R.attaquerMelee(leve, { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver' }, des([10, 80])).enAttente);
  // Sans levée : round 2, son tour passé → libre.
  s = aller(s, 'alice'); // round 2, tour d'Alice : l'attaque est perdue
  assert.equal(s.round, 2);
  assert.equal(R.attaquePerdue(s, 'alice'), true);
  s = R.passerTour(s);
  assert.equal(R.attaquePerdue(s, 'alice'), false);
});

test('tir sur une cible plongée : 1 dé malus de plus, cumulé avec l’abri ; sans la case, résultat inchangé', () => {
  const s = aller(scene(['alice', 'bruno']), 'bruno');
  const nets = params => { const d = des([40]); R.tirer(s, { tireurId: 'bruno', cibleId: 'alice', distance: 20, ...params }, d); return d.nets[0]; };
  assert.equal(nets({}), 0);
  assert.equal(nets({ plonge: true }), -1);
  assert.equal(nets({ plonge: true, couvert: true }), -2, 'abri + plongeon = deux dés malus');
  assert.match(texte(R.tirer(s, { tireurId: 'bruno', cibleId: 'alice', distance: 20, plonge: true }, des([40]))), /plongée à couvert/);
});

// --- Manœuvres -------------------------------------------------------------------------------------------------------

test('manœuvre : but obligatoire (« autre » demande un texte), compétence choisie, refus à 3 points de carrure', () => {
  const s = scene(['alice', 'bruno', 'colosse', 'titan']);
  assert.match(dernier(R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno' }, des())).texte, /but/);
  assert.match(dernier(R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'autre' }, des())).texte, /précis|texte/);
  assert.match(dernier(R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', competence: 'Épées' }, des())).texte, /Épées/);
  const impossible = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'titan', but: 'terre' }, des());
  assert.equal(impossible.enAttente, null);
  assert.match(dernier(impossible).texte, /impossible/);
  assert.equal(planAction(s, R.manoeuvrer, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre' }).d100, 2);
});

test('manœuvre : 1 dé malus par point de carrure en moins, deux au plus', () => {
  const s = scene(['alice', 'bruno', 'colosse']);
  assert.equal(R.participant(s, 'colosse').carrure, 2);
  const nets = cible => { const d = des([30, 90]); R.manoeuvrer(s, { attaquantId: 'alice', cibleId: cible, but: 'terre' }, d); return d.nets[0]; };
  assert.equal(nets('bruno'), 0);
  assert.equal(nets('colosse'), -2);
  const d = des([30, 90]);
  R.manoeuvrer(s, { attaquantId: 'colosse', cibleId: 'alice', but: 'terre' }, d);
  assert.equal(d.nets[0], 0, 'le plus grand n’a aucun malus');
});

test('manœuvre contre Esquive : l’égalité est perdue par l’attaquant ; niveau supérieur : réussie, sans dégâts, À terre', () => {
  const s = scene(['alice', 'bruno']);
  // Alice 60 % : 55 = ordinaire ; Bruno Esquive 50 % : 45 = ordinaire → égalité, échec.
  const egal = resoudre(manoeuvrer(s, {}, [55, 45]));
  assert.equal(R.participant(egal, 'bruno').marques, undefined);
  assert.match(texte(egal), /échoue/);
  // 25 = majeure contre 45 : réussie.
  const gagne = resoudre(manoeuvrer(s, {}, [25, 45]));
  assert.deepEqual(R.participant(gagne, 'bruno').marques, ['prone']);
  assert.equal(R.participant(gagne, 'bruno').pv, R.participant(s, 'bruno').pv, 'aucun dégât');
});

test('manœuvre contre « rendre les coups » : égalité = la manœuvre réussit ; défenseur meilleur : il inflige ses dégâts', () => {
  const s = scene(['alice', 'bruno']);
  const egal = resoudre(manoeuvrer(s, { mode: 'rendre' }, [55, 55]));
  assert.deepEqual(R.participant(egal, 'bruno').marques, ['prone']);
  const perdu = manoeuvrer(s, { mode: 'rendre' }, [55, 25]);
  assert.equal(planResolution(perdu).touche, true, 'le plan de dégâts est celui de la riposte');
  const fin = resoudre(perdu, [], [3, 0]);
  assert.equal(R.participant(fin, 'bruno').marques, undefined);
  assert.ok(R.participant(fin, 'alice').pv < R.participant(s, 'alice').pv, 'Alice encaisse la riposte');
  const double = resoudre(manoeuvrer(s, { mode: 'rendre' }, [90, 90]));
  assert.equal(R.participant(double, 'alice').pv, R.participant(s, 'alice').pv, 'échec mutuel : aucun dégât');
});

test('désarmer : l’arme quitte la main, reste au sol et peut être ramassée', () => {
  const s = resoudre(manoeuvrer(scene(['alice', 'bruno']), { but: 'desarmer', armeVisee: 'melee' }, [25, 45]));
  assert.equal(R.participant(s, 'bruno').armeMelee, 'poing', 'désarmé, il se bat à mains nues');
  assert.deepEqual(s.auSol.map(x => [x.armeId, x.de]), [['couteau-grand', 'bruno']]);
  assert.ok(R.attaquerMelee(s, { attaquantId: 'bruno', cibleId: 'alice', mode: 'esquiver' }, des([40, 80])).enAttente, 'sans arme de mêlée en main, il frappe à mains nues');
  const repris = R.ramasserArme(s, { id: 'alice', rang: 0 });
  assert.deepEqual(repris.auSol.map(x => x.de), ['alice'], 'celle qu’Alice tenait tombe à son tour');
  assert.equal(R.participant(repris, 'alice').armeMelee, 'couteau-grand');
  // L'arme à feu : la visée « tir » désarme l'arme à feu, ses munitions suivent.
  const feu = resoudre(manoeuvrer(scene(['alice', 'bruno', 'cora']), { but: 'desarmer', armeVisee: 'tir' }, [25, 45]));
  assert.equal(R.participant(feu, 'bruno').armeTir, null);
  assert.equal(R.participant(R.ramasserArme(feu, { id: 'cora', rang: 0 }), 'cora').armeTir, 'revolver-38');
});

test('saisir : marque « Entravé ou saisi », désavantage choisi par le MJ ; la prise tombe si celui qui tient est gravement blessé ; se libérer', () => {
  const s = resoudre(manoeuvrer(scene(['alice', 'bruno']), { but: 'saisir', desavantage: 'malus' }, [25, 45]));
  const bruno = R.participant(s, 'bruno');
  assert.deepEqual(bruno.marques, ['entangled']);
  assert.equal(bruno.saisiPar, 'alice');
  assert.deepEqual(bruno.desavantage, { type: 'malus', source: 'alice' });
  // 1 dé malus aux actions de l'immobilisé (exemple p. 98).
  const d = des([10, 80]);
  R.attaquerMelee(aller(s, 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'esquiver' }, d);
  assert.equal(d.nets[0], -1);
  // Se libérer : manœuvre contre celui qui tient ; réussie → plus de marque ni de prise.
  const libre = resoudre(R.seLiberer(aller(s, 'bruno'), { id: 'bruno' }, des([25, 90])));
  assert.equal(R.participant(libre, 'bruno').saisiPar, undefined);
  assert.equal(R.participant(libre, 'bruno').marques.includes('entangled'), false);
  assert.equal(R.participant(libre, 'bruno').desavantage, undefined);
  // Raté : la prise reste.
  const reste = resoudre(R.seLiberer(aller(s, 'bruno'), { id: 'bruno' }, des([90, 90])));
  assert.equal(R.participant(reste, 'bruno').saisiPar, 'alice');
  // Celui qui tient est gravement blessé : la prise tombe.
  const touche = R.attaquerMelee(aller(s, 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', mode: 'sansReaction' }, des([40]));
const blesse = R.resoudreEnAttente(touche, des([50], [6])); // 6 points de dégâts, la moitié des 12 PV d'Alice : blessure grave
  assert.ok(R.participant(blesse, 'alice').blessureGrave);
  assert.equal(R.participant(blesse, 'bruno').saisiPar, undefined);
  assert.match(texte(blesse), /prise|lâche/);
});

test('désavantage « bonus aux alliés » : un allié de celui qui a manœuvré attaque avec 1 dé bonus ; une marque posée à la main n’a aucun effet chiffré', () => {
  const s = resoudre(manoeuvrer(scene(['alice', 'bruno', 'cora']), { desavantage: 'bonus' }, [25, 45]));
  const d = des([10, 80]);
  R.attaquerMelee(aller(s, 'cora'), { attaquantId: 'cora', cibleId: 'bruno', mode: 'esquiver' }, d);
  assert.equal(d.nets[0], 2, "surnombre (Bruno a déjà défendu ce round) + 1 dé bonus du désavantage");
  const manuel = R.basculerMarque(scene(['alice', 'bruno']), { id: 'bruno', marque: 'prone' });
  const d2 = des([10, 80]);
  R.attaquerMelee(manuel, { attaquantId: 'alice', cibleId: 'bruno', mode: 'esquiver' }, d2);
  assert.equal(d2.nets[0], 0);
});

test('surprise : un dé bonus, jamais d’auto-réussite imposée ; arracher une arme n’a qu’un dé bonus (alerte au journal)', () => {
  const s = scene(['alice', 'bruno']);
  const d = des([55]);
  const e = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'desarmer', armeVisee: 'melee', mode: 'surpriseBonus' }, d);
  assert.equal(d.nets[0], 1);
  assert.equal(e.enAttente.defense, null);
  assert.match(texte(R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'desarmer', armeVisee: 'melee', mode: 'surpriseAuto' }, des([55]))), /un dé bonus/);
});

test('contre-manœuvre : la cible qui gagne applique sa propre manœuvre au lieu de dégâts', () => {
  const s = scene(['alice', 'bruno']);
  const e = R.manoeuvrer(s, { attaquantId: 'alice', cibleId: 'bruno', but: 'terre', mode: 'rendre', contre: { but: 'saisir' } }, des([55, 25]));
  assert.equal(planResolution(e).touche, false, 'aucun dégât');
  const fin = resoudre(e);
  assert.deepEqual(R.participant(fin, 'alice').marques, ['entangled']);
  assert.equal(R.participant(fin, 'alice').saisiPar, 'bruno');
  assert.equal(R.participant(fin, 'bruno').marques, undefined);
  // Même chose en réponse à une attaque ordinaire.
  const att = R.attaquerMelee(s, { attaquantId: 'alice', cibleId: 'bruno', mode: 'rendre', contre: { but: 'terre' } }, des([55, 25]));
  assert.deepEqual(R.participant(resoudre(att), 'alice').marques, ['prone']);
});

test('Chance : une dépense qui ne change pas l’issue de la manœuvre n’est pas offerte', () => {
  const s = scene(['alice', 'bruno']);
  // Alice (PJ) rate à 90 : 1 point de Chance ne suffit pas à passer, mais la Chance jusqu'à ordinaire change la manœuvre (esquive de Bruno à 95 = échec).
  const utile = manoeuvrer(s, {}, [62, 95]);
  assert.ok(R.offresChance(utile, 'attaque').length > 0);
  // Réussite majeure déjà gagnante : monter plus haut ne change rien.
  const inutile = manoeuvrer(s, {}, [25, 95]);
  assert.deepEqual(R.offresChance(inutile, 'attaque'), []);
});
