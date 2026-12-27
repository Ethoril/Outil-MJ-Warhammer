// Cthulhu 7e, lot 5a : CA7 (effets joués des 20 sorts, dégâts par round, armure vs magie p. 96, arrêts d'effets)
// et CA10 (saisie-des.js prédit tout dé demandé par le moteur et inversement, fournisseurStrict).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import {
  fournisseurStrict, planAction, planResolution, planLancerSort, planRedoublerSort,
  evaluerResolutionSort, planPassageTour, planDebutRound
} from '../../../cthulhu/saisie-des.js';

const carac = (POU = 60, CON = 60, TAI = 60, DEX = 60, INT = 70, APP = 50) => ({ FOR: 55, CON, TAI, DEX, APP, INT, POU, EDU: 65 });
const COMPS = { 'Corps à corps': 50, 'Armes de poing': 60, Esquive: 45 };

let RESERVE = reserveDeDepart();
for (const p of [
  { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: carac(60, 60, 60, 80, 70, 60), chance: 70, competences: COMPS, armeMelee: 'couteau-grand', armeTir: 'revolver-38', armure: 4 },
  { id: 'sorcier', nom: 'Sorcier', kind: 'PNJ', camp: 'ennemi', carac: carac(80, 60, 60, 70, 70, 50), competences: COMPS, armeMelee: 'couteau-grand', armeTir: 'revolver-32' },
  { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'pj', carac: carac(50, 60, 45, 50, 50, 60), competences: COMPS, armure: 3, armeMelee: 'poing' },
  { id: 'blindee', nom: 'Cible Blindée', kind: 'PNJ', camp: 'pj', carac: carac(50, 80, 80, 40, 50, 50), competences: COMPS, armure: 5, armeMelee: 'poing' }
]) RESERVE = ajouterProfil(RESERVE, p);

const des = (d100 = [], lancers = []) => fournisseurStrict({ d100, lancers });
const scene = (ids = ['sorcier', 'hale'], patch = {}) => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ids));
  return { ...s, participants: s.participants.map(p => ({ ...p, ...patch[p.id] })) };
};
const texte = s => s.journal.map(j => j.texte).join('\n');

// --- CA7 : Les 9 sorts de dégâts et armure vs magie (Gardien p. 96) ---------------------------------------------------

test('CA7 · armure et magie : ignorée par défaut (Gardien p. 96), paramètre armureCompte au choix du MJ', () => {
  // Hale a armure 4. Flétrissement 5 PM -> 5 dégâts par défaut (armure ignorée), 1 dégât si armureCompte: true.
  let s1 = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 5 }, des([20, 80]));
  s1 = R.resoudreEnAttente(s1, des());
  assert.equal(R.participant(s1, 'hale').pv, 12 - 5, 'armure 4 ignorée par défaut (p. 96)');

  let s2 = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'fletrissement', cibleId: 'hale', pmInvestis: 5, armureCompte: true }, des([20, 80]));
  s2 = R.resoudreEnAttente(s2, des());
  assert.equal(R.participant(s2, 'hale').pv, 12 - 1, 'armure 4 comptée si armureCompte: true');
});

test('CA7 · Atrophie d’un Membre (p. 232) : 1D8 PV, -2D10 CON permanents, victime PJ perd 1D4/1D8 SAN', () => {
  let s = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'atrophie-membre', cibleId: 'hale' }, des([20, 80]));
  // 1D8 = 4 (< 6 pas grave), 2D10 CON = 10 (CON 60 -> 50, pvMax 11), SAN d100 = 80 (échec -> 1D8 = 3)
  s = R.resoudreEnAttente(s, des([80], [4, 10, 3]));
  const h = R.participant(s, 'hale');
  assert.equal(h.pv, 8);
  assert.equal(h.carac.CON, 50);
  assert.equal(h.pvMax, 11);
  assert.equal(h.san, 60 - 3);
});

test('CA7 · Fusion de la Chair (p. 240) : 5 rounds, 5 PM / 15 TAI vivante, 1D4 par tranche de 15 TAI', () => {
  let s = scene(['sorcier', 'cible']); // Cible TAI 45 -> 3 tranches -> 15 PM (sorcier a 16 PM)
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'fusion-chair', cibleId: 'cible', chairVivante: true }, des());
  assert.equal(R.participant(s, 'sorcier').pm, 16 - 15);
  assert.equal(R.participant(s, 'sorcier').incantation.roundFin, 5);
  while (!(s.round === 5 && R.acteurCourant(s)?.id === 'sorcier')) s = R.passerTour(s);
  s = R.resoudreEnAttente(s, des([30], [5])); // 3D4 = 5 (>= 10/2 blessure grave -> CON 30 réussi)
  assert.equal(R.participant(s, 'cible').pv, 10 - 5);
  // Chair morte : 1 PM par tranche de 15 TAI, 1D4 SAN
  let sMorte = R.lancerSort(scene(['hale', 'cible'], { hale: { sortsMaitrises: ['fusion-chair'] } }),
    { lanceurId: 'hale', sortId: 'fusion-chair', cibleId: 'cible', chairVivante: false }, des([], [2]));
  assert.equal(R.participant(sMorte, 'hale').pm, 12 - 3);
  assert.equal(R.participant(sMorte, 'hale').san, 60 - 2);
});

test('CA7 · Poussière de Suleiman (p. 262) : 1D20 contre extraterrestres (mi-go), sans effet sur Profond', () => {
  let s = scene(['sorcier', 'mi-go', 'profond']);
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'poussiere-suleiman', cibleId: 'mi-go', dosePrete: true }, des());
  s = R.resoudreEnAttente(s, des([], [4]));
  assert.equal(R.participant(s, 'mi-go').pv, 10 - 4);

  let sP = R.lancerSort(scene(['sorcier', 'profond']), { lanceurId: 'sorcier', sortId: 'poussiere-suleiman', cibleId: 'profond', dosePrete: true }, des());
  sP = R.resoudreEnAttente(sP, des());
  assert.equal(R.participant(sP, 'profond').pv, 13, 'sans effet sur un Profond (p. 262)');
});

test('CA7 · Souffle des Profondeurs (p. 265) : 1D8/round, tombe à terre, CON extrême chaque round pour arrêter', () => {
  let s = R.lancerSort(scene(['sorcier', 'blindee']), { lanceurId: 'sorcier', sortId: 'souffle-profondeurs', cibleId: 'blindee' }, des([20, 80]));
  // Round 1 : 1D8 = 4 PV, tombe à terre (prone), CON extrême (80/5 = 16) : jet 50 échoue -> continue !
  s = R.resoudreEnAttente(s, des([50], [4]));
  assert.equal(R.participant(s, 'blindee').pv, 16 - 4);
  assert.ok(R.participant(s, 'blindee').marques.includes('prone'));
  assert.equal(R.effetsSortsActifs(s, 'blindee').length, 1);

  // Round 2 : passage de round -> 1D8 = 3 PV, CON extrême = 10 (réussi <= 16) -> sort cesse !
  s = R.commencerRound(s, des([10], [3]));
  assert.equal(R.participant(s, 'blindee').pv, 16 - 4 - 3);
  assert.equal(R.effetsSortsActifs(s, 'blindee').length, 0);
});

test('CA7 · Poigne de Nyogtha (p. 260) : 1 PM + 2×dégâts/round, POU opposé chaque round, paralysie, 0 PV -> mort, arrêt si résistance ou mort lanceur', () => {
  let s = R.lancerSort(scene(['sorcier', 'cible']), { lanceurId: 'sorcier', sortId: 'poigne-nyogtha', cibleId: 'cible' }, des([20, 80]));
  assert.equal(R.participant(s, 'sorcier').pm, 16 - 1, '1 PM d’initiation');
  s = R.resoudreEnAttente(s, des([], [2])); // 1D3 = 2 dégâts -> sorcier paie 4 PM supplémentaires
  assert.equal(R.participant(s, 'cible').pv, 10 - 2);
  assert.equal(R.participant(s, 'sorcier').pm, 15 - 4);
  assert.equal(R.peutAgir(R.participant(s, 'cible')), false, 'cible paralysée');

  // Round 2 : nouvelle opposition gagnée -> 1D3 = 3 -> 6 PM de plus
  s = R.commencerRound(s, des([20, 80], [3]));
  assert.equal(R.participant(s, 'cible').pv, 5);
  assert.equal(R.participant(s, 'sorcier').pm, 11 - 6);

  // Round 3 : la cible résiste (80 vs 10) -> sort s'arrête, dégâts conservés, paralysie levée
  s = R.commencerRound(s, des([80, 10], []));
  assert.equal(R.effetsSortsActifs(s, 'cible').length, 0);
  assert.equal(R.participant(s, 'cible').pv, 5);
  assert.equal(R.peutAgir(R.participant(s, 'cible')), true);
});

test('CA7 · Signe Rouge de Shudde M’ell (p. 264) : actif au round suivant, 3 PM + 1 PV/round au sorcier, 1D3 ≤10 m et 1 de 10-30 m, arrêt à la mort du sorcier', () => {
  let s = R.lancerSort(scene(['sorcier', 'cible', 'blindee']), {
    lanceurId: 'sorcier', sortId: 'signe-rouge-shudde-mell',
    ciblesZone: [{ id: 'cible', zone: 'proche' }, { id: 'blindee', zone: 'loin' }]
  }, des());
  s = R.resoudreEnAttente(s, des());
  assert.equal(R.participant(s, 'sorcier').pm, 16 - 3);
  assert.equal(R.participant(s, 'cible').pv, 10, 'effets dès le round suivant');

  // Round 2 : sorcier -3 PM et -1 PV, cible proche -1D3 (2), blindee loin -1
  s = R.commencerRound(s, des([], [2]));
  assert.equal(R.participant(s, 'sorcier').pm, 13 - 3);
  assert.equal(R.participant(s, 'sorcier').pv, 12 - 1);
  assert.equal(R.participant(s, 'cible').pv, 10 - 2);
  assert.equal(R.participant(s, 'blindee').pv, 16 - 1);

  // Arrêt par décision du MJ
  const effetId = R.effetsSortsActifs(s)[0].id;
  s = R.arreterEffetSort(s, { effetId });
  assert.equal(R.effetsSortsActifs(s).length, 0);
});

test('CA7 · Chant d’Hastur (p. 233) : 3 rounds, test <= POU, 1D6/round, APP -3D10 tous les 2 rounds, CON -3D10 tous les 4, 0 PV/CON -> mort', () => {
  let s = scene(['sorcier', 'blindee']); // blindee 16 PV, APP 50, CON 80 ; sorcier 16 PM
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'chant-hastur', cibleId: 'blindee' }, des([], [2])); // 1D4 PM = 2
  assert.equal(R.participant(s, 'sorcier').incantation.roundFin, 3);
  while (!(s.round === 3 && R.acteurCourant(s)?.id === 'sorcier')) s = R.passerTour(s);
  s = R.resoudreEnAttente(s, des([40])); // test <= POU 80 réussi -> passe en phase effet
  s = R.resoudreEnAttente(s, des([], [3])); // Round activation 1 : 1D6 = 3 PV
  assert.equal(R.participant(s, 'blindee').pv, 13);
  // Round activation 2 (round 4) : coût 1D4 PM (1), 1D6 PV (2), APP -3D10 (15) !
  s = R.commencerRound(s, des([], [1, 2, 15]));
  assert.equal(R.participant(s, 'blindee').pv, 11);
  assert.equal(R.participant(s, 'blindee').carac.APP, 35);
});

test('CA7 · Sortilège de Mort (p. 265) : 1D3 rounds avec POU opposé par round, puis 1D3, puis 1D6, puis 1D10 + feu', () => {
  let s = R.fixerPm(scene(['sorcier', 'blindee']), { id: 'sorcier', pm: 30 });
  // 1D3 = 2 rounds, round 1 opposition 20 vs 80
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'sortilege-mort', cibleId: 'blindee' }, des([20, 80], [2]));
  assert.equal(R.participant(s, 'sorcier').pm, 6);
  s = R.resoudreEnAttente(s, des()); // round 1 concentration réussie -> incantation jusqu'au round 2
  assert.equal(R.participant(s, 'sorcier').incantation.roundFin, 2);
  while (!(s.round === 2 && R.acteurCourant(s)?.id === 'sorcier')) s = R.passerTour(s);
  s = R.resoudreEnAttente(s, des([20, 80])); // round 2 concentration réussie -> phase effet
  s = R.resoudreEnAttente(s, des([], [2])); // Phase 1 : 1D3 = 2 PV
  assert.equal(R.participant(s, 'blindee').pv, 14);
  // Round 3 : Phase 2 : 1D6 = 4 PV
  s = R.commencerRound(s, des([], [4]));
  assert.equal(R.participant(s, 'blindee').pv, 10);
  // Round 4 : Phase 3 : 1D10 = 5 PV + feu (ablaze)
  s = R.commencerRound(s, des([], [5]));
  assert.equal(R.participant(s, 'blindee').pv, 5);
  assert.ok(R.participant(s, 'blindee').marques.includes('ablaze'));
});

// --- CA7 : Protection & contrôle (Immunisation, Tourmenter, Déflagration, Instiller, Mauvais Œil, Poing, notes) ------

test('CA7 · Immunisation (p. 240) : réserve d’armure qui s’use uniquement contre le non-magique, non cumulable', () => {
  let s = scene(['sorcier', 'cible']);
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'immunisation', cibleId: 'cible', pmInvestis: 2 }, des());
  while (!(s.round === 5 && R.acteurCourant(s)?.id === 'sorcier')) s = R.passerTour(s);
  s = R.resoudreEnAttente(s, des([], [10])); // 10 points d'armure Immunisation (en plus de l'armure 3 de cible)
  assert.equal(R.participant(s, 'cible').immunisation.points, 10);
  // Relance refusée tant que non épuisée (p. 240)
  const refus = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'immunisation', cibleId: 'cible', pmInvestis: 1 }, des());
  assert.equal(refus.journal.at(-1).type, 'erreur');

  // Attaque non-magique (revolver 32 = 1D8 = 8) : armure 3 laisse 5 -> Immunisation absorbe 5 (reste 5), 0 PV perdus !
  s = R.tirer(s, { tireurId: 'sorcier', cibleId: 'cible', distance: 10 }, des([20]));
  s = R.resoudreEnAttente(s, des([], [8]));
  assert.equal(R.participant(s, 'cible').pv, 10);
  assert.equal(R.participant(s, 'cible').immunisation.points, 5);

  // Attaque magique (Flétrissement 4 PM) : Immunisation ne protège PAS (contre le non-magique seulement !)
  s = R.lancerSort(s, { lanceurId: 'sorcier', sortId: 'fletrissement', cibleId: 'cible', pmInvestis: 4 }, des([20, 80]));
  s = R.resoudreEnAttente(s, des());
  assert.equal(R.participant(s, 'cible').pv, 6);
  assert.equal(R.participant(s, 'cible').immunisation.points, 5, 'non usée par la magie');
});

test('CA7 · Tourmenter (p. 265), Déflagration Mentale (p. 238-239) et Instiller la Peur (p. 240)', () => {
  // Tourmenter : hors de combat 1D6 rounds + SAN 1/1D6+1
  let s = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'tourmenter', cibleId: 'hale' }, des([20, 80]));
  s = R.resoudreEnAttente(s, des([20], [3])); // 1D6 = 3 rounds ; SAN 20 réussi -> -1 SAN
  assert.equal(R.peutAgir(R.participant(s, 'hale')), false, 'hors de combat 3 rounds');
  assert.equal(R.participant(s, 'hale').san, 59);
  assert.ok(R.participant(s, 'hale').marques.includes('blinded'));

  // Déflagration Mentale : -5 SAN et folie temporaire directe (sans jet d'INT)
  let sDef = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'deflagration-mentale', cibleId: 'hale' }, des([20, 80]));
  sDef = R.resoudreEnAttente(sDef, des());
  assert.equal(R.participant(sDef, 'hale').san, 55);
  assert.equal(R.participant(sDef, 'hale').folie, 'temporaire');

  // Instiller la Peur : 0/1D6 SAN et interrompt la concentration
  let sPeur = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'instiller-peur', cibleId: 'hale' }, des());
  sPeur = R.resoudreEnAttente(sPeur, des([90], [4])); // SAN 90 raté -> 1D6 = 4
  assert.equal(R.participant(sPeur, 'hale').san, 56);
});

test('CA7 · Mauvais Œil (p. 259) : Chance ÷ 2, plus de dépense de Chance, dé malus aux caractéristiques, panne à 75+, levé si sorcier saigné', () => {
  let s = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'mauvais-oeil', cibleId: 'hale' }, des());
  s = R.resoudreEnAttente(s, des());
  assert.equal(R.participant(s, 'hale').chance, 35, '70 ÷ 2 = 35');
  // Test de caractéristique : reçoit 1 dé malus !
  let netVu = null;
  const spy = { d100(net) { netVu = net; return { jet: 40, candidats: [40] }; }, lancer: () => 1 };
  R.testLibre(s, { id: 'hale', competence: 'CON' }, spy);
  assert.equal(netVu, -1, '1 dé malus sur test de caractéristique (p. 259)');
  // Panne d’arme à feu dès 75 !
  let sTir = R.tirer(s, { tireurId: 'hale', cibleId: 'sorcier', distance: 10 }, des([75]));
  assert.equal(sTir.enAttente.panne, true, 'enrayement à 75+ (p. 259)');
  // Impossible de dépenser de la Chance sous Mauvais Œil
  let sTest = R.testLibre(s, { id: 'hale', competence: 'Esquive' }, des([50]));
  assert.equal(R.etatsDernierTest(sTest).chance.autorise, false);
  // Sorcier saigné (perd des PV) -> Mauvais Œil levé et Chance restaurée
  let sSaigne = R.tirer(s, { tireurId: 'hale', cibleId: 'sorcier', distance: 10 }, des([20]));
  sSaigne = R.resoudreEnAttente(sSaigne, des([], [3]));
  assert.equal(R.participant(sSaigne, 'hale').mauvaisOeil, undefined);
  assert.equal(R.participant(sSaigne, 'hale').chance, 70, 'Chance d’origine restaurée à la levée');
});

test('CA7 · Poing de Yog-Sothoth (p. 260) : 2D10 FOR/PM, +1 PM/10 m au-delà de 10 m, assommé sur CON, recul (FOR−TAI)÷3 m', () => {
  // Exemple exact du livre p. 260 : 5 PM à 15 m (1 PM portée, 4 PM -> 8D10 = 57), cible TAI 45, CON 60 -> test majeur (seuil 30), jet 40 rate -> assommé + recul 4 m !
  let s = R.lancerSort(scene(['sorcier', 'cible']), { lanceurId: 'sorcier', sortId: 'poing-yog-sothoth', cibleId: 'cible', pmInvestis: 5, distance: 15 }, des());
  s = R.resoudreEnAttente(s, des([40], [57]));
  assert.equal(R.participant(s, 'cible').etat, 'inconscient', 'assommé (test majeur de CON raté)');
  assert.match(texte(s), /4 m/, 'recul (57 − 45) ÷ 3 = 4 m');
});

test('CA7 · Domination, Fascination, Suggestion Mentale, Malédiction d’Azathoth, Brume : notés avec durée chiffrée', () => {
  // Domination : jusqu'à fin du round suivant (roundFin = 2)
  let sDom = R.resoudreEnAttente(R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'domination', cibleId: 'hale' }, des([20, 80])), des());
  assert.equal(R.effetsSortsActifs(sDom, 'hale')[0].roundFin, 2);

  // Fascination : notée et levée sur dégâts
  let sFas = R.resoudreEnAttente(R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'fascination', cibleId: 'hale' }, des([20, 80])), des());
  assert.equal(R.effetsSortsActifs(sFas, 'hale').length, 1);

  // Terrible Malédiction d'Azathoth : -3D6 POU
  let sAz = R.resoudreEnAttente(R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'malediction-azathoth', cibleId: 'hale' }, des([20, 80])), des([], [10]));
  assert.equal(R.participant(sAz, 'hale').carac.POU, 50);

  // Brume de R'lyeh : 1D6+4 rounds
  let sBr = R.resoudreEnAttente(R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'brume-rlyeh' }, des()), des([], [7]));
  assert.equal(R.effetsSortsActifs(sBr)[0].roundFin, 7);

  // Suggestion Mentale : 3 rounds, durée = INT sorcier (70 rounds) sur PJ
  let sSug = R.lancerSort(scene(), { lanceurId: 'sorcier', sortId: 'suggestion-mentale', cibleId: 'hale', palier: 'risque' }, des());
  assert.equal(R.participant(sSug, 'sorcier').pm, 16 - 10);
  while (!(sSug.round === 3 && R.acteurCourant(sSug)?.id === 'sorcier')) sSug = R.passerTour(sSug);
  sSug = R.resoudreEnAttente(sSug, des([20, 80]));
  sSug = R.resoudreEnAttente(sSug, des());
  assert.equal(R.effetsSortsActifs(sSug, 'hale')[0].roundFin, 3 + 70 - 1);
});

// --- CA10 : saisie-des.js prédit tout dé demandé par le moteur et inversement -----------------------------------------

test('CA10 · saisie-des : prédit coûts en dés, 1er lancement, × 1D6, 1D8 de table, opposition, dégâts et dégâts par round au passage de tour', () => {
  // 1) Coût en dés + SAN >= 5 (INT conditionnel) + 1er lancement
  const sPj = scene(['hale', 'cible']);
  const p1 = planLancerSort(sPj, { lanceurId: 'hale', sortId: 'atrophie-membre', cibleId: 'cible' });
  assert.deepEqual(p1.lancers, ['1D6'], 'coût SAN 1D6 prédit');
  assert.equal(p1.d100, 1, 'test majeur de POU prédit');
  const p1Int = planLancerSort(sPj, { lanceurId: 'hale', sortId: 'atrophie-membre', cibleId: 'cible' }, { lancers: [6] });
  assert.equal(p1Int.d100, 2, 'SAN 6 >= 5 -> jet d’INT prédit en plus du test majeur de POU');
  // Rejeu strict avec exactement les dés prédits !
  let apres = R.lancerSort(sPj, { lanceurId: 'hale', sortId: 'atrophie-membre', cibleId: 'cible' }, fournisseurStrict({ d100: [80, 40], lancers: [6] }));
  assert.equal(apres.enAttente.phase, 'premier-lancement');

  // 2) Redoublement raté : 1D6 multiplicateur + 1D8 table + SAN multipliée !
  // On donne un surplus de 16 PM à Hale pour qu’elle survive au × 2 de 8 PM (= 16 PM) et paie aussi la SAN 2D6 + 1D8 table.
  let rate = R.fixerPm(R.resoudreEnAttente(apres, fournisseurStrict()), { id: 'hale', pm: 20 });
  const pRed = planRedoublerSort(rate, { lanceurId: 'hale', sortId: 'atrophie-membre' });
  assert.deepEqual(pRed.lancers, ['1D6']);
  assert.equal(pRed.d100, 1);
  let push = R.redoublerSort(rate, { lanceurId: 'hale', sortId: 'atrophie-membre' }, fournisseurStrict({ d100: [50], lancers: [2] })); // 20 - 8 = 12 PM restants
  const pPushRes = planResolution(push);
  assert.equal(pPushRes.sort, true);
  assert.ok(pPushRes.demandes.some(x => x.expression === '1D6'));
  assert.ok(pPushRes.demandes.some(x => x.expression === '1D8'));
  // mult = 2 -> 16 PM (12 PM + 4 PV, pas grave), SAN 2D6 (= 5 -> INT), 1D8 table (= 4), puis opposition POU vs POU (2 d100) !
  const evPush = evaluerResolutionSort(pPushRes, { lancers: [2, 5, 4], d100: [80, 20, 80] });
  assert.ok(evPush.lancers.includes('2D6'), 'SAN multipliée par le 1D6 prédite');
  assert.equal(evPush.pret, true);
  const apresPush = R.resoudreEnAttente(push, fournisseurStrict({ lancers: [2, 5, 4], d100: [80, 20, 80] }));
  assert.equal(R.participant(apresPush, 'hale').pv, 12 - 4);
  assert.equal(R.participant(apresPush, 'hale').san, 60 - 6 - 2 - 5);
  assert.equal(apresPush.enAttente.phase, 'effet');

  // 3) Effet par round au passage de tour (Souffle des Profondeurs)
  let sSouffle = R.lancerSort(scene(['sorcier', 'blindee']), { lanceurId: 'sorcier', sortId: 'souffle-profondeurs', cibleId: 'blindee' }, fournisseurStrict({ d100: [20, 80] }));
  const pEff = planResolution(sSouffle);
  assert.deepEqual(pEff.lancers, ['1D8']);
  assert.equal(pEff.d100, 1, 'test extrême de CON prédit');
  sSouffle = R.resoudreEnAttente(sSouffle, fournisseurStrict({ d100: [50], lancers: [3] }));

  // Avance jusqu'au dernier acteur du round pour que passerTour ouvre le round 2
  const finRound = R.passerTour(sSouffle); // tour de blindee (dernier)
  const pTour = planPassageTour(finRound);
  assert.deepEqual(pTour.lancers, ['1D8'], 'dégâts par round prédits au passage de tour');
  assert.equal(pTour.d100, 1, 'test extrême de CON prédit au passage de tour');
  const pTourGrave = planPassageTour(finRound, { lancers: [8] }); // 8 >= 16/2 = blessure grave -> 2 d100 (CON grave + CON extrême)
  assert.equal(pTourGrave.d100, 2);
  const r2 = R.passerTour(finRound, fournisseurStrict({ d100: [30, 50], lancers: [8] }));
  assert.equal(r2.round, 2);
  assert.equal(R.participant(r2, 'blindee').pv, 16 - 3 - 8);
  assert.ok(planDebutRound(finRound).lancers.includes('1D8'));
  assert.ok(planAction(sSouffle, R.resoudreEnAttente, undefined));
});


test('CA7 · arrêts automatiques : mort/renvoi du lanceur arrête les effets liés, assaut brise Fascination, durées expirent, 0 PV Poigne tue', () => {
  // 1) Poigne de Nyogtha : 0 PV -> poitrine explose (mort immédiate, pas inconscient)
  let sP = scene(['sorcier', 'cible'], { cible: { pv: 2 } });
  sP = R.resoudreEnAttente(R.lancerSort(sP, { lanceurId: 'sorcier', sortId: 'poigne-nyogtha', cibleId: 'cible' }, des([20, 80])), des([], [2]));
  assert.equal(R.participant(sP, 'cible').etat, 'mort', 'à 0 PV sous Poigne de Nyogtha, la poitrine explose (p. 260)');
  assert.equal(R.effetsSortsActifs(sP, 'cible').length, 0);

  // 2) Renvoi d'une créature lanceuse arrête ses effets liés (Poigne + paralysie levée)
  let sCre = R.commencerRound(R.composerRencontre(RESERVE, ['goule', 'cible']));
  sCre = R.resoudreEnAttente(R.lancerSort(sCre, { lanceurId: 'goule', sortId: 'poigne-nyogtha', cibleId: 'cible' }, des([20, 80])), des([], [1]));
  assert.equal(R.peutAgir(R.participant(sCre, 'cible')), false);
  sCre = R.renvoyerCreature(sCre, { id: 'goule' });
  assert.equal(R.effetsSortsActifs(sCre, 'cible').length, 0);
  assert.equal(R.peutAgir(R.participant(sCre, 'cible')), true, 'paralysie levée quand le lanceur est renvoyé');

  // 3) Assaut physique brise Fascination ; Domination et Brume expirent à leur roundFin ; la cécité de Tourmenter cesse après 1D6 rounds
  let sF = R.resoudreEnAttente(R.lancerSort(scene(['sorcier', 'cible']), { lanceurId: 'sorcier', sortId: 'fascination', cibleId: 'cible' }, des([20, 80])), des());
  assert.equal(R.effetsSortsActifs(sF, 'cible').length, 1);
  sF = R.resoudreEnAttente(R.tirer(sF, { tireurId: 'sorcier', cibleId: 'cible', distance: 10 }, des([20])), des([], [4])); // 4 - armure 3 = 1 dégât
  assert.equal(R.effetsSortsActifs(sF, 'cible').length, 0, 'assaut physique brise Fascination (p. 240)');

  let sD = R.resoudreEnAttente(R.lancerSort(scene(['sorcier', 'cible']), { lanceurId: 'sorcier', sortId: 'domination', cibleId: 'cible' }, des([20, 80])), des());
  assert.equal(R.effetsSortsActifs(sD, 'cible').length, 1);
  sD = R.commencerRound(sD); // round 2 : toujours actif (jusqu'à fin du prochain round)
  assert.equal(R.effetsSortsActifs(sD, 'cible').length, 1);
  sD = R.commencerRound(sD); // round 3 : expiré
  assert.equal(R.effetsSortsActifs(sD, 'cible').length, 0);

  let sT = R.resoudreEnAttente(R.lancerSort(scene(['sorcier', 'cible']), { lanceurId: 'sorcier', sortId: 'tourmenter', cibleId: 'cible' }, des([20, 80])), des([], [1])); // 1 round
  assert.equal(R.peutAgir(R.participant(sT, 'cible')), false);
  sT = R.commencerRound(sT); // round 2 : encore étourdi (round 1 + 1 = 2)
  assert.equal(R.peutAgir(R.participant(sT, 'cible')), false);
  sT = R.commencerRound(sT); // round 3 : cécité partie, impuissance jusqu'à la levée (3D10 minutes, p. 265)
  assert.equal(R.peutAgir(R.participant(sT, 'cible')), false);
  assert.equal((R.participant(sT, 'cible').marques ?? []).includes('blinded'), false);

  // 4) Instiller la Peur interrompt une incantation en cours ; Immunisation épuisée peut être relancée
  let sInc = R.lancerSort(scene(['sorcier', 'hale']), { lanceurId: 'sorcier', sortId: 'immunisation', pmInvestis: 1 }, des());
  assert.ok(R.participant(sInc, 'sorcier').incantation);
  sInc = R.resoudreEnAttente(R.lancerSort(sInc, { lanceurId: 'hale', sortId: 'instiller-peur', cibleId: 'sorcier', maitrise: true }, des([], [1])), des());
  assert.equal(R.participant(sInc, 'sorcier').incantation, undefined, 'Instiller la Peur brise l’incantation');

  // 5) Poing de Yog-Sothoth : FOR >= CON + 100 -> assommé sans jet de CON (limites humaines p. 79)
  let sPoing = R.lancerSort(R.fixerPm(scene(['sorcier', 'cible']), { id: 'sorcier', pm: 25 }),
    { lanceurId: 'sorcier', sortId: 'poing-yog-sothoth', cibleId: 'cible', pmInvestis: 20 }, des());
  // 40D10 = 170 >= CON 60 + 100 -> 0 d100 !
  const pPoing = evaluerResolutionSort(planResolution(sPoing), { lancers: [170] });
  assert.equal(pPoing.d100, 0, 'limites humaines p. 79 : aucun d100 de CON');
  sPoing = R.resoudreEnAttente(sPoing, des([], [170]));
  assert.equal(R.participant(sPoing, 'cible').etat, 'inconscient');
});

test('CA10 · Poigne de Nyogtha au passage de tour : prédiction exacte (opposition + dégâts conditionnels) et égalité parfaite gérée', () => {
  let s = R.resoudreEnAttente(R.lancerSort(scene(['sorcier', 'cible']), { lanceurId: 'sorcier', sortId: 'poigne-nyogtha', cibleId: 'cible' }, des([20, 80])), des([], [1]));
  // Cible paralysée -> sorcier est le seul acteur actif du round 1, donc passerTour ouvre le round 2 !
  // Si la cible résiste (80 vs 10) : 2 d100, 0 lancer !
  const pResiste = planPassageTour(s, { d100: [80, 10] });
  assert.equal(pResiste.d100, 2);
  assert.deepEqual(pResiste.lancers, []);
  assert.equal(pResiste.pret, true);
  // Si le sorcier gagne (20 vs 80) : 2 d100 + 1D3 !
  const pGagne = planPassageTour(s, { d100: [20, 80] });
  assert.equal(pGagne.d100, 2);
  assert.deepEqual(pGagne.lancers, ['1D3']);
  assert.equal(pGagne.pret, false);
  const pGagnePret = planPassageTour(s, { d100: [20, 80], lancers: [2] });
  assert.equal(pGagnePret.pret, true);
  const apres = R.passerTour(s, fournisseurStrict({ d100: [20, 80], lancers: [2] }));
  assert.equal(R.participant(apres, 'cible').pv, 10 - 1 - 2);
});
