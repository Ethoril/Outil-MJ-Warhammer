// Cthulhu 7e, lot 1 des écarts entre l'outil et le Manuel du Gardien : surprise et cible qui ne réagit pas (p. 95), nature
// d'un coup (feu, argent, enchantée, chaleur, électricité), dégâts réduits propres à la cible (polype p. 305, mi-go p. 303,
// momie p. 339), loup-garou (p. 338) et arme à foudre de Yith (p. 272 et 295). Chaque règle est jouée par la rencontre,
// avec les dés saisis par le MJ (`fournisseurStrict`) : un dé que le moteur demande sans qu'il soit prévu fait échouer le test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil, modifierArme, modifierProfil, normaliserArme, normaliserProfil, validerArme, validerProfil, trouverProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart, ARMES_DEPART, CREATURES_DEPART } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution, planAction, evaluerJetConBlessure } from '../../../cthulhu/saisie-des.js';
import { pouvoirsDeLaRencontre } from '../../../cthulhu/projection-carte.js';
import { reconstruireReserve } from '../../../cthulhu/seance.js';

// Hale : FOR 55 + TAI 55 → Impact 0 ; PV 11 ; DEX 80.
const HALE = { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70,
  competences: { 'Corps à corps': 50, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38', armure: 2 };
let RESERVE = ajouterProfil(reserveDeDepart(), HALE);
RESERVE = ajouterArme(RESERVE, { id: 'masse', nom: 'Masse lourde', competence: 'Corps à corps', des: '3D6+10', aImpact: true, type: 'melee' });

const scene = (ids, reserve = RESERVE) => R.commencerRound(R.composerRencontre(reserve, ids));
const avecArme = (s, id, armeId, champ = 'armeMelee') => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, [champ]: armeId } : p)),
  armes: { ...s.armes, [armeId]: s.armes[armeId] ?? RESERVE.armes[armeId] } });
const textes = s => s.journal.map(j => j.texte).join('\n');
const pv = (s, id) => R.participant(s, id).pv;

/** Joue une action avec les dés saisis ; le fournisseur strict lève si le moteur demande un dé non saisi. */
const jouer = (s, action, { d100 = [], lancers = [] } = {}) => action(s, fournisseurStrict({ d100, lancers }));

/** Prédiction des cases de dégâts, puis résolution avec exactement ces cases (et le CON prédit). */
function resoudre(s, valeurs = {}, con = []) {
  const plan = planResolution(s);
  const lancers = plan.touche ? plan.champsDegats.map(c => valeurs[c.cle]) : [];
  if (plan.touche) assert.equal(evaluerJetConBlessure(plan, valeurs).jetCON, con.length > 0, 'jet de CON prédit');
  return { plan, apres: R.resoudreEnAttente(s, fournisseurStrict({ d100: con, lancers })) };
}

// ---------------------------------------------------------------------------
// 1. Surprise et cible qui ne réagit pas (Gardien p. 95)
// ---------------------------------------------------------------------------

test('cible qui ne réagit pas : test normal, seul une maladresse échoue ; dégâts ordinaires pour un jet raté', () => {
  const s = scene(['hale', 'profond']);
  const params = { attaquantId: 'hale', cibleId: 'profond', mode: 'sansReaction' };
  assert.deepEqual(planAction(s, R.attaquerMelee, params).d100, 1, 'aucun dé de défense');
  const e = jouer(s, (x, d) => R.attaquerMelee(x, params, d), { d100: [80] }); // 80 > 50 : échec, pas une maladresse
  assert.equal(R.participant(e, 'profond').defensesRound, 0);
  const { plan, apres } = resoudre(e, { arme: 6 });
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['1D8'], 'dégâts ordinaires, pas extrêmes');
  assert.equal(pv(apres, 'profond'), 13 - 5, '6 − protection 1');
  assert.match(textes(apres), /ne réagit pas/);
  // Maladresse (seuil 50 : 100 seul ; ici 50 → pas de maladresse à 96) : le coup manque.
  const rate = resoudre(jouer(s, (x, d) => R.attaquerMelee(x, params, d), { d100: [100] })).apres;
  assert.equal(pv(rate, 'profond'), 13);
  assert.equal(rate.derniereAttaque.maladresse, true);
});

test('surprise, réussite automatique : une réussite extrême garde ses dégâts extrêmes ; la maladresse manque', () => {
  const s = scene(['hale', 'profond']);
  const params = { attaquantId: 'hale', cibleId: 'profond', mode: 'surpriseAuto' };
  const e = jouer(s, (x, d) => R.attaquerMelee(x, params, d), { d100: [5] }); // 5 ≤ 10 : extrême
  const { plan, apres } = resoudre(e, { empalement: 3 }, [30]); // 10 points sur 13 : blessure grave, jet de CON
  assert.deepEqual(plan.champsDegats.map(c => c.cle), ['empalement']);
  assert.equal(pv(apres, 'profond'), 13 - (8 + 3 - 1));
  const rate = resoudre(jouer(s, (x, d) => R.attaquerMelee(x, params, d), { d100: [100] })).apres;
  assert.equal(rate.derniereAttaque.issue, 'miss');
});

test('surprise avec un dé bonus : le jet a un dé bonus, sans défense, et un échec manque', () => {
  const s = scene(['hale', 'profond']);
  const params = { attaquantId: 'hale', cibleId: 'profond', mode: 'surpriseBonus' };
  let netVu = null;
  const e = R.attaquerMelee(s, params, { d100: net => { netVu = net; return { jet: 70, candidats: [70, 90] }; }, lancer: () => { throw new Error('aucun lancer'); } });
  assert.equal(netVu, 1, 'un dé bonus');
  assert.equal(e.enAttente.defense, null);
  assert.equal(resoudre(e).apres.derniereAttaque.issue, 'miss');
});

test('ancienne attaque en attente « aucune » : toujours lisible, réussite exigée comme avant', () => {
  const s = scene(['hale', 'profond']);
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'profond', mode: 'aucune' }, d), { d100: [80] });
  assert.equal(resoudre(e).apres.derniereAttaque.issue, 'miss');
});

test('un tir ne change pas : la surprise ne dispense pas du jet (p. 95)', () => {
  const s = scene(['hale', 'profond']);
  const e = jouer(s, (x, d) => R.tirer(x, { tireurId: 'hale', cibleId: 'profond', distance: 10 }, d), { d100: [80] });
  assert.equal(resoudre(e).apres.derniereAttaque.issue, 'miss');
});

// ---------------------------------------------------------------------------
// 2. Nature d'un coup
// ---------------------------------------------------------------------------

test('arme : natures facultatives, absentes = aucune, modifiables ; une nature inconnue est refusée', () => {
  assert.deepEqual(normaliserArme({ id: 'x', nom: 'X', competence: 'Corps à corps', des: '1D6' }).natures, []);
  let r = modifierArme(RESERVE, 'couteau-grand', { natures: ['argent'] });
  assert.deepEqual(r.armes['couteau-grand'].natures, ['argent']);
  assert.deepEqual(validerArme(normaliserArme({ nom: 'X', competence: 'C', des: '1D6', natures: ['plomb'] })).length, 1);
  assert.deepEqual(ARMES_DEPART['arme-foudre'].natures, ['electricite'], 'arcs électriques, p. 295');
});

test('choix ponctuel du MJ : des balles d’argent ajoutent leur nature à ce coup seulement', () => {
  const s = scene(['hale', 'loup-garou']);
  const e = jouer(s, (x, d) => R.tirer(x, { tireurId: 'hale', cibleId: 'loup-garou', distance: 10, natures: ['argent'] }, d), { d100: [40] });
  assert.deepEqual(e.enAttente.natures, ['argent']);
  assert.match(textes(e), /argent/);
  assert.deepEqual(e.armes['revolver-38'].natures ?? [], [], 'l’arme ne change pas');
});

test('réserve enregistrée avant ce lot : les copies des armes et créatures de départ reçoivent les champs absents, sans écraser un choix du MJ', () => {
  const vieille = JSON.parse(JSON.stringify(RESERVE));
  for (const a of Object.values(vieille.armes)) { delete a.natures; delete a.ignoreProtection; delete a.parCharge; delete a.fonte; delete a.parTranche; delete a.usagesParRound; delete a.rechargeComplete; }
  for (const p of vieille.profils) { delete p.degatsMinimaux; delete p.reductionPerforantes; delete p.immuniteSauf; delete p.regeneration; delete p.mortParArgent; }
  vieille.armes['tentacules-polype'].ignoreProtection = false; // le MJ l'avait réglé
  vieille.profils.find(p => p.id === 'momie').reductionPerforantes = null; // le MJ l'avait retiré
  const r = reconstruireReserve(vieille);
  assert.deepEqual(r.armes['arme-foudre'].natures, ['electricite']);
  assert.equal(r.armes['arme-foudre'].parCharge, true);
  assert.equal(r.armes['tentacules-polype'].ignoreProtection, false, 'choix du MJ gardé');
  assert.equal(trouverProfil(r, 'loup-garou').regeneration, 1);
  assert.equal(trouverProfil(r, 'momie').reductionPerforantes, null, 'choix du MJ gardé');
  assert.equal(trouverProfil(r, 'hale').degatsMinimaux, null, 'profil du MJ : vide');
  // Une rencontre enregistrée avant ce lot (champs absents) se joue comme avant.
  const ancienne = JSON.parse(JSON.stringify(scene(['hale', 'loup-garou'], vieille)));
  const e = jouer(ancienne, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'loup-garou', mode: 'esquiver' }, d), { d100: [40, 90] });
  assert.equal(pv(resoudre(e, { arme: 6 }).apres, 'loup-garou'), 12 - 5);
});

// ---------------------------------------------------------------------------
// 3. Dégâts réduits propres à la cible
// ---------------------------------------------------------------------------

test('polype volant : arme physique = dégâts minimaux puis protection 4, même sur une réussite extrême ; aucun dé à saisir', () => {
  const s = avecArme(scene(['hale', 'polype-volant']), 'hale', 'masse');
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'polype-volant', mode: 'esquiver' }, d), { d100: [5, 90] });
  const { plan, apres } = resoudre(e);
  assert.deepEqual(plan.champsDegats, [], 'pas de dé : minimum de l’arme');
  assert.equal(pv(apres, 'polype-volant'), 37 - (13 - 4), '3D6+10 au minimum = 13, moins 4');
  assert.match(textes(apres), /minim/);
});

test('polype volant : arme enchantée, chaleur ou électricité = dégâts normaux (protection 4 toujours)', () => {
  const s = avecArme(scene(['hale', 'polype-volant']), 'hale', 'masse');
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'polype-volant', mode: 'esquiver', natures: ['enchantee'] }, d), { d100: [40, 90] });
  const { plan, apres } = resoudre(e, { arme: 25 }, [30]);
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['3D6+10']);
  assert.equal(pv(apres, 'polype-volant'), 37 - 21);
});

test('tentacules du polype : ignorent toute protection de la victime', () => {
  const s = scene(['polype-volant', 'hale']);
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'polype-volant', cibleId: 'hale', mode: 'esquiver' }, d), { d100: [40, 90] });
  assert.equal(pv(resoudre(e, { arme: 4 }).apres, 'hale'), 11 - 4, 'armure 2 de Hale ignorée');
  assert.equal(ARMES_DEPART['tentacules-polype'].ignoreProtection, true);
});

test('mi-go : armes perforantes (E), balles comprises = dégâts minimaux, même empalantes ; une arme contondante frappe normalement', () => {
  const s = scene(['hale', 'mi-go']);
  const e = jouer(s, (x, d) => R.tirer(x, { tireurId: 'hale', cibleId: 'mi-go', distance: 10 }, d), { d100: [3] }); // extrême
  const { plan, apres } = resoudre(e);
  assert.deepEqual(plan.champsDegats, []);
  assert.equal(pv(apres, 'mi-go'), 10 - 1, '1D10 au minimum');
  const c = avecArme(scene(['hale', 'mi-go']), 'hale', 'gourdin-grand');
  const f = jouer(c, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'mi-go', mode: 'esquiver' }, d), { d100: [40, 90] });
  assert.equal(pv(resoudre(f, { arme: 7 }, [30]).apres, 'mi-go'), 3);
});

test('momie : moitié des dégâts des armes perforantes, avant la protection ; contondant normal', () => {
  const s = scene(['hale', 'momie']);
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'momie', mode: 'esquiver' }, d), { d100: [40, 90] });
  assert.equal(pv(resoudre(e, { arme: 7 }).apres, 'momie'), 14 - (3 - 2));
  const c = avecArme(scene(['hale', 'momie']), 'hale', 'gourdin-grand');
  const f = jouer(c, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'momie', mode: 'esquiver' }, d), { d100: [40, 90] });
  assert.equal(pv(resoudre(f, { arme: 7 }).apres, 'momie'), 14 - 5);
});

test('profil : nouveaux champs facultatifs, vides par défaut, validés', () => {
  const p = normaliserProfil({ nom: 'X', carac: { FOR: 1, CON: 1, TAI: 1, DEX: 1, INT: 1, POU: 1 } });
  assert.deepEqual([p.degatsMinimaux, p.reductionPerforantes, p.immuniteSauf, p.regeneration, p.mortParArgent], [null, null, null, 0, false]);
  assert.equal(validerProfil(normaliserProfil({ ...p, degatsMinimaux: 'tous' })).length, 1);
  const lg = CREATURES_DEPART.find(c => c.id === 'loup-garou');
  assert.deepEqual([lg.immuniteSauf, lg.regeneration, lg.mortParArgent], [['feu', 'argent'], 1, true]);
  for (const c of CREATURES_DEPART) assert.doesNotMatch(c.notes, /minimums \(p\. 303\), non|moitié des dégâts \(p\. 339\) : non|Régénère 1 PV|charges par tir et risque de fusion/, c.id);
});

// ---------------------------------------------------------------------------
// 4. Loup-garou
// ---------------------------------------------------------------------------

test('loup-garou : immunisé contre une arme ordinaire (aucun dé), blessé par le feu', () => {
  const s = scene(['hale', 'loup-garou']);
  const e = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'loup-garou', mode: 'esquiver' }, d), { d100: [40, 90] });
  const { plan, apres } = resoudre(e);
  assert.deepEqual(plan.champsDegats, []);
  assert.equal(pv(apres, 'loup-garou'), 12);
  assert.match(textes(apres), /immunisé/);
  const f = jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'loup-garou', mode: 'esquiver', natures: ['feu'] }, d), { d100: [40, 90] });
  assert.equal(pv(resoudre(f, { arme: 5 }).apres, 'loup-garou'), 12 - 4);
});

test('loup-garou : l’argent tue si le cumul du round atteint la moitié des PV totaux ; un round plus tard, le compte repart', () => {
  const argent = { attaquantId: 'hale', cibleId: 'loup-garou', mode: 'esquiver', natures: ['argent'] };
  let s = scene(['hale', 'loup-garou']);
  s = resoudre(jouer(s, (x, d) => R.attaquerMelee(x, argent, d), { d100: [40, 90] }), { arme: 4 }).apres; // 3 PV
  assert.equal(R.participant(s, 'loup-garou').etat, 'actif');
  const tue = resoudre(jouer(s, (x, d) => R.attaquerMelee(x, argent, d), { d100: [40, 90] }), { arme: 4 }).apres; // 3 + 3 = 6 = 12 / 2
  assert.equal(R.participant(tue, 'loup-garou').etat, 'mort');
  assert.match(textes(tue), /argent/);
  // Le round suivant, le cumul repart de zéro.
  const suite = R.commencerRound(s);
  const vit = resoudre(jouer(suite, (x, d) => R.attaquerMelee(x, argent, d), { d100: [40, 90] }), { arme: 4 }).apres;
  assert.equal(R.participant(vit, 'loup-garou').etat, 'actif');
});

test('loup-garou : +1 PV au début de chaque round, au journal et sur la carte, sans regagner les dégâts d’argent', () => {
  let s = scene(['hale', 'loup-garou']);
  s = resoudre(jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'loup-garou', mode: 'esquiver', natures: ['feu'] }, d), { d100: [40, 90] }), { arme: 5 }).apres; // 12 → 8
  s = resoudre(jouer(s, (x, d) => R.attaquerMelee(x, { attaquantId: 'hale', cibleId: 'loup-garou', mode: 'esquiver', natures: ['argent'] }, d), { d100: [40, 90] }), { arme: 3 }).apres; // 8 → 6
  const r2 = R.commencerRound(s);
  assert.equal(pv(r2, 'loup-garou'), 7);
  assert.match(textes(r2), /régénère/);
  assert.deepEqual(pouvoirsDeLaRencontre(s, r2), [{ type: 'fx.trait', authorId: 'loup-garou', trait: 'regeneration' }]);
  let r = r2;
  for (let i = 0; i < 6; i++) r = R.commencerRound(r);
  assert.equal(pv(r, 'loup-garou'), 12 - 2, 'les 2 PV perdus par l’argent ne reviennent pas');
  assert.deepEqual(pouvoirsDeLaRencontre(r, R.commencerRound(r)), [], 'rien à régénérer : rien sur la carte');
});

// ---------------------------------------------------------------------------
// 5. Arme à foudre de Yith
// ---------------------------------------------------------------------------

const YITH = 'grande-race-de-yith';
const tirFoudre = (s, plus = {}) => ({ tireurId: YITH, cibleId: 'hale', distance: 20, ...plus });

test('arme à foudre : charges au choix, 1D10 chacune, retirées de la batterie', () => {
  const s = scene([YITH, 'hale']);
  const params = tirFoudre(s, { charges: 3 });
  assert.equal(planAction(s, R.tirer, params).d100, 1, 'pas de risque de fonte à 3 charges');
  const e = jouer(s, (x, d) => R.tirer(x, params, d), { d100: [10] });
  assert.equal(R.participant(e, YITH).munitions, 29);
  const { plan, apres } = resoudre(e, { arme: 9 }, [30]);
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['3D10']);
  assert.equal(pv(apres, 'hale'), 11 - 7);
});

test('arme à foudre : au-delà de 4 charges, 5 % de fonte par charge en plus, sur un 1D100 saisi ; le tir part, l’arme fondue ne sert plus', () => {
  const s = scene([YITH, 'hale']);
  const params = tirFoudre(s, { charges: 7 });
  assert.equal(planAction(s, R.tirer, params).d100, 2, 'case du jet de fonte');
  const sauve = jouer(s, (x, d) => R.tirer(x, params, d), { d100: [90, 16] });
  assert.ok(!R.participant(sauve, YITH).armesFondues?.length, '16 > 15 : intacte');
  const fond = jouer(s, (x, d) => R.tirer(x, params, d), { d100: [10, 15] });
  assert.deepEqual(R.participant(fond, YITH).armesFondues, ['arme-foudre']);
  assert.match(textes(fond), /le tir part/i);
  const apres = resoudre(fond, { arme: 30 }).apres;
  assert.equal(pv(apres, 'hale'), 0);
  assert.deepEqual(pouvoirsDeLaRencontre(fond, apres).map(f => [f.type, f.mishap, f.weapon]), [['fx.attack', 'melt', 'yith']]);
  const refus = jouer(R.commencerRound(apres), (x, d) => R.tirer(x, tirFoudre(x), d));
  assert.match(refus.journal.at(-1).texte, /fondu/);
  assert.equal(refus.enAttente, null);
  assert.match(R.recharger(R.commencerRound(apres), { id: YITH }).journal.at(-1).texte, /fondu/);
});

test('arme à foudre : 1 dé malus et −3 dégâts par tranche de 100 m au-delà de 100 m ; au-delà de deux dés malus, la difficulté monte (p. 101)', () => {
  const s = scene([YITH, 'hale']);
  const net = (distance, plus = {}) => {
    let vu = null;
    const e = R.tirer(s, tirFoudre(s, { distance, ...plus }), { d100: n => { vu = n; return { jet: 1, candidats: [1] }; }, lancer: () => 0 });
    return { net: vu, difficulte: e.enAttente?.attaque.difficulte, malusDegats: e.enAttente?.malusDegats ?? 0, erreur: e.enAttente ? null : e.journal.at(-1).texte };
  };
  assert.deepEqual(net(100), { net: 0, difficulte: 'ordinaire', malusDegats: 0, erreur: null });
  assert.deepEqual(net(150), { net: -1, difficulte: 'ordinaire', malusDegats: 3, erreur: null });
  assert.deepEqual(net(300), { net: -2, difficulte: 'ordinaire', malusDegats: 6, erreur: null });
  assert.deepEqual(net(350), { net: -2, difficulte: 'majeure', malusDegats: 9, erreur: null });
  assert.deepEqual(net(250, { couvert: true }), { net: -2, difficulte: 'majeure', malusDegats: 6, erreur: null });
  assert.deepEqual(net(550), { net: -2, difficulte: 'critique', malusDegats: 15, erreur: null });
  assert.match(net(650).erreur, /portée/);
  // −3 dégâts appliqués au coup : 2 charges à 150 m.
  const e = jouer(s, (x, d) => R.tirer(x, tirFoudre(x, { distance: 150, charges: 2 }), d), { d100: [10] });
  assert.equal(pv(resoudre(e, { arme: 8 }).apres, 'hale'), 11 - (8 - 3 - 2), '8 − 3 (une tranche) − armure 2');
  // Une arme ordinaire garde les paliers généraux : revolver (15 m) à 40 m = difficulté extrême.
  const r = R.tirer(scene(['hale', YITH]), { tireurId: 'hale', cibleId: YITH, distance: 40 }, fournisseurStrict({ d100: [10] }));
  assert.equal(r.enAttente.attaque.difficulte, 'extreme');
});

test('arme à foudre : une seule fois par round ; la batterie se change en un round', () => {
  let s = scene([YITH, 'hale']);
  s = resoudre(jouer(s, (x, d) => R.tirer(x, tirFoudre(x, { charges: 4 }), d), { d100: [90] })).apres;
  const second = jouer(s, (x, d) => R.tirer(x, tirFoudre(x), d));
  assert.match(second.journal.at(-1).texte, /une fois par round/);
  const prochain = jouer(R.commencerRound(s), (x, d) => R.tirer(x, tirFoudre(x), d), { d100: [90] });
  assert.ok(prochain.enAttente, 'nouveau round : de nouveau permis');
  const recharge = R.recharger(s, { id: YITH });
  assert.equal(R.participant(recharge, YITH).munitions, 32);
  assert.match(recharge.journal.at(-1).texte, /batterie/);
});
