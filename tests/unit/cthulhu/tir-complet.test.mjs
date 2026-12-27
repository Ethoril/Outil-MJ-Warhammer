// Cthulhu 7e, lot 2 : un tir complet d'après le Manuel du Gardien (p. 100-102, 104, 106) : dés bonus et malus libres, viser,
// taille et vitesse de la cible, maladresse en tirant dans la mêlée. Chaque règle est jouée par la rencontre, avec les dés
// saisis par le MJ (`fournisseurStrict`) : un dé que le moteur demande sans qu'il soit prévu fait échouer le test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution, planAction, evaluerJetConBlessure } from '../../../cthulhu/saisie-des.js';
import { pouvoirsDeLaRencontre } from '../../../cthulhu/projection-carte.js';

// Hale : DEX 80 (bout portant jusqu'à 8 m), Armes de poing 60, Chance 70. Lindqvist : Chance 40. Tireur : Armes de poing 40
// (maladresse dès 96, Gardien p. 79). Rat : FOR 5 + TAI 5 → Carrure −2.
const PJ = (id, nom, chance, tir, extra = {}) => ({ id, nom, kind: 'PJ', chance, carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 },
  competences: { 'Corps à corps': 50, 'Armes de poing': tir, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38', ...extra });
let RESERVE = reserveDeDepart();
RESERVE = ajouterArme(RESERVE, { id: 'pistolet-sans-panne', nom: 'Pistolet sans panne', competence: 'Armes de poing', des: '1D10', empalante: true, type: 'feu', portee: 15, capacite: 6 });
for (const p of [PJ('hale', 'Margaret Hale', 70, 60), PJ('lindqvist', 'Pr Arthur Lindqvist', 40, 20), PJ('tireur', 'Tireur maladroit', 55, 40, { armeTir: 'pistolet-sans-panne' })]) RESERVE = ajouterProfil(RESERVE, p);
RESERVE = ajouterProfil(RESERVE, { id: 'rat', nom: 'Rat géant', kind: 'CREATURE', carac: { FOR: 5, CON: 20, TAI: 5, DEX: 70, INT: 10, POU: 10 }, competences: { 'Corps à corps': 40, Esquive: 40 }, mvt: 9 });

const scene = (ids, reserve = RESERVE) => R.commencerRound(R.composerRencontre(reserve, ids));
const textes = s => s.journal.map(j => j.texte).join('\n');
const pv = (s, id) => R.participant(s, id).pv;
/** Rend le tour au participant `id` (l'ordre de DEX ne compte pas ici). */
const auTourDe = (s, id) => ({ ...s, indexTour: s.ordre.findIndex(o => o.id === id) });

/** Dés qui notent le nombre net de dés bonus (positif) ou malus (négatif) demandé pour chaque d100. */
function desNotes(jets, lancers = []) {
  const nets = [];
  const f = fournisseurStrict({ d100: jets, lancers });
  return { nets, d100: net => { nets.push(net); return f.d100(net); }, lancer: e => f.lancer(e) };
}
const tir = (s, params, jets = [40]) => { const d = desNotes(jets); return { s: R.tirer(s, { tireurId: 'hale', distance: 10, ...params }, d), nets: d.nets }; };

/** Prédiction des cases de dégâts, puis résolution avec exactement ces cases (et le CON prédit). */
function resoudre(s, valeurs = {}, con = []) {
  const plan = planResolution(s);
  const lancers = plan.touche ? plan.champsDegats.map(c => valeurs[c.cle]) : [];
  if (plan.touche) assert.equal(evaluerJetConBlessure(plan, valeurs).jetCON, con.length > 0, 'jet de CON prédit');
  return { plan, apres: R.resoudreEnAttente(s, fournisseurStrict({ d100: con, lancers })) };
}

// ---------------------------------------------------------------------------
// 1. Dés bonus et malus libres au tir ; 2. trois dés malus
// ---------------------------------------------------------------------------

test('tir : les dés bonus et malus saisis par le MJ s’ajoutent aux modificateurs du livre et s’annulent un pour un', () => {
  const s = scene(['hale', 'profond']);
  assert.deepEqual(tir(s, { cibleId: 'profond', bonus: 1 }).nets, [1]);
  assert.deepEqual(tir(s, { cibleId: 'profond', malus: 2 }).nets, [-2]);
  assert.deepEqual(tir(s, { cibleId: 'profond', bonus: 1, couvert: true }).nets, [0], 'un dé bonus annule le dé malus du couvert');
});

test('trois dés malus : au tir simple on reste à deux dés, la difficulté ne monte pas (règle du tir automatique, Gardien p. 101-102 et 106)', () => {
  const s = scene(['hale', 'profond']);
  const { s: e, nets } = tir(s, { cibleId: 'profond', malus: 2, couvert: true });
  assert.deepEqual(nets, [-2]);
  assert.equal(e.enAttente.attaque.difficulte, 'ordinaire');
});

// ---------------------------------------------------------------------------
// 3. Viser (Gardien p. 100, exemple p. 104)
// ---------------------------------------------------------------------------

test('viser : prend le tour, le dessin « Viser » part ; au round suivant le tir a un dé bonus, une seule fois', () => {
  let s = auTourDe(scene(['hale', 'profond']), 'hale');
  const avant = s;
  s = R.viser(s, { id: 'hale' });
  assert.notEqual(R.acteurCourant(s)?.id, 'hale', 'viser prend le tour');
  assert.deepEqual(pouvoirsDeLaRencontre(avant, s), [{ type: 'fx.action', authorId: 'hale', action: 'aim' }]);
  assert.match(textes(s), /vise/i);
  s = auTourDe(R.commencerRound(s), 'hale');
  const premier = tir(s, { cibleId: 'profond', couvert: true });
  assert.deepEqual(premier.nets, [0], 'la visée annule le dé malus du couvert, comme dans l’exemple p. 104');
  assert.match(textes(premier.s), /visée/i);
  const second = tir(R.annulerEnAttente(premier.s), { cibleId: 'profond' });
  assert.deepEqual(second.nets, [0], 'un seul dé bonus par ce moyen');
});

test('viser : perdu si le tireur s’est déplacé, a subi des dégâts, a fait autre chose ou laisse passer le round', () => {
  const vise = () => auTourDe(R.commencerRound(R.viser(auTourDe(scene(['hale', 'profond']), 'hale'), { id: 'hale' })), 'hale');
  const deplace = tir(vise(), { cibleId: 'profond', deplace: true });
  assert.deepEqual(deplace.nets, [0]);
  assert.match(textes(deplace.s), /déplacé/);
  // Dégâts subis : le profond griffe Hale avant son tour.
  let s = R.attaquerMelee(vise(), { attaquantId: 'profond', cibleId: 'hale', mode: 'esquiver' }, fournisseurStrict({ d100: [10, 90] }));
  s = resoudre(s, { arme: 3, impact: 1 }).apres;
  assert.ok(pv(s, 'hale') < 11);
  assert.deepEqual(tir(s, { cibleId: 'profond' }).nets, [0], 'dégâts subis');
  // Autre action : une attaque de mêlée avant le tir.
  s = R.attaquerMelee(vise(), { attaquantId: 'hale', cibleId: 'profond', mode: 'esquiver' }, fournisseurStrict({ d100: [90, 90] }));
  s = resoudre(s).apres;
  assert.deepEqual(tir(s, { cibleId: 'profond' }).nets, [0], 'autre action');
  // Le round d'après : trop tard.
  assert.deepEqual(tir(auTourDe(R.commencerRound(vise()), 'hale'), { cibleId: 'profond' }).nets, [0], 'round passé');
});

// ---------------------------------------------------------------------------
// 4. Taille et vitesse de la cible (Gardien p. 100) ; maladresse dans la mêlée (p. 101)
// ---------------------------------------------------------------------------

test('taille de la cible : carrure −2 ou moins, un dé malus ; 4 ou plus, un dé bonus ; calculée sans case', () => {
  const s = scene(['hale', 'rat', 'grande-race-de-yith', 'profond']);
  assert.deepEqual(tir(s, { cibleId: 'rat' }).nets, [-1]);
  assert.deepEqual(tir(s, { cibleId: 'grande-race-de-yith' }).nets, [1]);
  assert.deepEqual(tir(s, { cibleId: 'profond' }).nets, [0], 'carrure 1 : rien');
  assert.match(textes(tir(s, { cibleId: 'rat' }).s), /carrure −2/);
});

test('cible rapide : un dé malus si le MJ la dit lancée à pleine vitesse et que son MVT est d’au moins 8 ; sinon rien', () => {
  const s = scene(['hale', 'profond', 'maigre-bete-de-la-nuit']);
  assert.deepEqual(tir(s, { cibleId: 'profond' }).nets, [0], 'pas de case cochée : rien');
  const rapide = tir(s, { cibleId: 'profond', cibleRapide: true });
  assert.deepEqual(rapide.nets, [-1]);
  assert.match(textes(rapide.s), /pleine vitesse/);
  assert.deepEqual(tir(s, { cibleId: 'maigre-bete-de-la-nuit', cibleRapide: true }).nets, [0], 'MVT 6 : la règle ne joue pas');
});

test('maladresse en tirant dans la mêlée : l’allié de plus basse Chance est touché ; le MJ peut en désigner un autre', () => {
  const s = auTourDe(scene(['tireur', 'hale', 'lindqvist', 'disciple-jacob-smith']), 'tireur');
  const e = R.tirer(s, { tireurId: 'tireur', cibleId: 'disciple-jacob-smith', distance: 10, dansMelee: true }, fournisseurStrict({ d100: [97] }));
  assert.equal(e.enAttente.attaque.niveau, R.NIVEAU.MALADRESSE);
  assert.equal(e.enAttente.allieTouche, 'lindqvist', 'Chance 40 < 70');
  const { plan, apres } = resoudre(e, { arme: 4 });
  assert.equal(plan.victime.id, 'lindqvist');
  assert.equal(pv(apres, 'lindqvist'), 11 - 4);
  assert.equal(pv(apres, 'disciple-jacob-smith'), 12);
  assert.match(textes(apres), /allié.*Gardien p\. 101/);
  // Le MJ désigne Hale à la place.
  const choisi = R.choisirEnAttente(e, { allieTouche: 'hale' });
  assert.equal(resoudre(choisi, { arme: 4 }).apres.participants.find(p => p.id === 'hale').pv, 11 - 4);
  // Ou personne : le coup se perd.
  const personne = resoudre(R.choisirEnAttente(e, { allieTouche: null })).apres;
  assert.equal(pv(personne, 'lindqvist'), 11);
  assert.equal(personne.derniereAttaque.issue, 'miss');
  // Hors de la mêlée, une maladresse n'est qu'un raté.
  const seul = R.tirer(s, { tireurId: 'tireur', cibleId: 'disciple-jacob-smith', distance: 10 }, fournisseurStrict({ d100: [97] }));
  assert.equal(seul.enAttente.allieTouche ?? null, null);
  assert.equal(planResolution(seul).touche, false);
});

test('écran du tir : le nombre de d100 demandés ne change pas avec les nouvelles cases', () => {
  const s = auTourDe(scene(['hale', 'profond']), 'hale');
  assert.equal(planAction(s, R.tirer, { tireurId: 'hale', cibleId: 'profond', distance: 10, bonus: 1, malus: 1, cibleRapide: true, deplace: true }).d100, 1);
});
