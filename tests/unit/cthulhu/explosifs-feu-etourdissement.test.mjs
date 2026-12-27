// Cthulhu 7e, lot 4 : explosifs (rayon, Gardien p. 404), feu (p. 404), « Étourd. » (p. 404, note 2 p. 408), armes du catalogue.
// Tout est joué par la rencontre, dés saisis : un dé que le moteur demande sans qu'il soit prévu fait échouer le test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { planAction, planResolution, evaluerJetConBlessure, planZone, evaluerZone } from '../../../cthulhu/saisie-des.js';

const carac = (FOR, TAI, DEX, CON = 60) => ({ FOR, CON, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Lancer: 60, 'Lance-flammes': 60, 'Armes lourdes': 60, Explosif: 60 };
let RESERVE = reserveDeDepart();
const profil = (id, nom, kind, c, extra = {}) => ({ id, nom, kind, carac: c, competences: comps, armeMelee: 'poing', ...(kind === 'PJ' ? { chance: 60 } : {}), ...extra });
for (const p of [
  profil('alice', 'Alice', 'PJ', carac(50, 60, 80), { armeTir: 'baton-de-dynamite' }),
  profil('bruno', 'Bruno', 'PNJ', carac(50, 60, 50)),
  profil('cora', 'Cora', 'PJ', carac(50, 60, 40), { chance: 50 }),
  profil('dina', 'Dina', 'PNJ', carac(50, 60, 45)),
  profil('titan', 'Titan', 'PNJ', carac(120, 120, 20), { armure: 2 }),
  profil('flam', 'Flam', 'PNJ', carac(50, 60, 90), { armeTir: 'lance-flammes', armeMelee: 'matraque-electrique' }),
  profil('mine', 'Mina', 'PNJ', carac(50, 60, 95), { armeTir: 'lance-grenades-m79' })
]) RESERVE = ajouterProfil(RESERVE, p);

const des = (jets = [], lancers = []) => {
  const file = [...jets], l = [...lancers], lances = [], nets = [], pour = [];
  return { nets, pour, lances,
    d100(net, p) { nets.push(net); pour.push(p ?? null); if (!file.length) throw new RangeError('d100 manquant'); const jet = file.shift(); return { jet, candidats: [jet] }; },
    lancer(e) { lances.push(e); if (!l.length) throw new RangeError(`dé manquant (${e})`); return l.shift(); } };
};
const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));
const aller = (s, id) => { while (R.acteurCourant(s)?.id !== id) s = R.passerTour(s); return s; };
const texte = s => s.journal.map(j => j.texte).join('\n');
const pv = (s, id) => R.participant(s, id).pv;
const avec = (s, id, changement) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...changement } : p)) });
const lancerDynamite = (s, jet, params = {}) => R.tirer(aller(s, 'alice'), { tireurId: 'alice', cibleId: 'bruno', distance: 6, portee: 12, ...params }, des([jet]));

// --- Catalogue ------------------------------------------------------------------------------------------------------------

test('catalogue : explosifs, feu et armes électriques sont des armes de départ avec leurs champs', () => {
  const a = id => RESERVE.armes[id];
  assert.deepEqual([a('baton-de-dynamite').rayon, a('baton-de-dynamite').des, a('baton-de-dynamite').porteeTexte, a('baton-de-dynamite').portee], [3, '4D10', 'FOR/3 m', null]);
  assert.equal(a('mine-claymore').rayon, 20);
  assert.equal(a('mine-antipersonnel').surPlace, true);
  assert.deepEqual([a('lance-flammes').enflamme, a('lance-flammes').natures, a('lance-flammes').portee], [true, ['feu'], 25]);
  assert.deepEqual([a('matraque-electrique').etourdit, a('matraque-electrique').carrureMax], [true, 2]);
  assert.deepEqual([a('cable-electrique-220-volts').etourdit, a('cable-electrique-220-volts').carrureMax], [true, null]);
  assert.equal(a('pistolet-electrique').type, 'feu');
  assert.equal(a('mortier-de-81-mm').portee, 500);
  for (const id of ['poing-americain', 'shuriken', 'spray-lacrymogene', 'torche-enflammee', 'tronconneuse']) assert.equal(a(id), undefined, id);
});

// --- Zone -----------------------------------------------------------------------------------------------------------------

test('zone : un seul jet de dégâts pour tous, ÷ 2 au rayon double, ÷ 4 au triple, protection et blessure grave de chacun', () => {
  let s = lancerDynamite(scene(['alice', 'bruno', 'cora', 'dina', 'titan']), 20); // 20 ≤ 60 : touché
  assert.equal(s.enAttente.type, 'tir');
  s = R.choisirEnAttente(s, { zone: [{ id: 'bruno', tranche: 0 }, { id: 'cora', tranche: 1 }, { id: 'dina', distance: 8 }, { id: 'titan', distance: 12 }] });
  const d = des([30], [10]); // un seul 4D10 : 10 ; le d100 est le jet de CON de Bruno (blessure grave)
  s = R.resoudreEnAttente(s, d);
  assert.deepEqual(d.lances, ['4D10'], 'un seul jet de dégâts pour tous');
  assert.equal(pv(s, 'bruno'), 2, 'rayon nominal : 10 points, PV 12');
  assert.equal(pv(s, 'cora'), 7, 'rayon double : 10 ÷ 2 = 5');
  assert.equal(pv(s, 'dina'), 10, 'distance 8 m : rayon triple (9 m) : 10 ÷ 4 = 2');
  assert.equal(pv(s, 'titan'), R.participant(s, 'titan').pvMax, 'à 12 m : au-delà du rayon triple, rien');
  assert.deepEqual(d.pour, ['bruno'], 'seul Bruno a une blessure grave : son jet de CON, avec sa case');
  assert.match(texte(s), /Titan.*rayon/s);
  // La protection de chacun : Titan (protection 2) dans le rayon double.
  let t = lancerDynamite(scene(['alice', 'bruno', 'titan']), 20);
  t = R.resoudreEnAttente(R.choisirEnAttente(t, { zone: [{ id: 'titan', tranche: 1 }] }), des([], [10]));
  assert.equal(pv(t, 'titan'), R.participant(t, 'titan').pvMax - 3, '10 ÷ 2 = 5, moins protection 2');
});

test('zone : réussite extrême du jet d’attaque = dégâts extrêmes de l’arme pour tous, sauf si le Gardien le refuse', () => {
  const s = lancerDynamite(scene(['alice', 'bruno', 'cora']), 5); // 5 ≤ 12 : extrême
  assert.equal(s.enAttente.attaque.niveau, R.NIVEAU.EXTREME);
  const avecExtreme = R.resoudreEnAttente(R.choisirEnAttente(s, { zone: [{ id: 'bruno', tranche: 0 }] }), des([30], [7])); // empale : un jet de plus
  assert.equal(pv(avecExtreme, 'bruno'), 0, '40 + 7 : mort sur le coup');
  const sans = R.resoudreEnAttente(R.choisirEnAttente(s, { zone: [{ id: 'bruno', tranche: 0 }], zoneExtreme: false }), des([30], [7]));
  assert.equal(pv(sans, 'bruno'), 5, 'un seul jet ordinaire : 7 points');
});

test('lancer raté : le projectile tombe à côté, personne n’est touché, mais le Gardien peut faire exploser quand même', () => {
  const rate = lancerDynamite(scene(['alice', 'bruno', 'cora']), 90);
  assert.equal(rate.enAttente.attaque.reussi, false);
  assert.equal(R.resoudreEnAttente(rate, des()).participants.every(p => p.pv === p.pvMax), true, 'par défaut personne');
  assert.match(texte(R.resoudreEnAttente(rate, des())), /tombe à côté/);
  const boom = R.resoudreEnAttente(R.choisirEnAttente(rate, { zone: [{ id: 'cora', tranche: 0 }, { id: 'bruno', tranche: 2 }] }), des([30], [8]));
  assert.equal(pv(boom, 'cora'), 12 - 8 > 0 ? 4 : 0);
  assert.equal(pv(boom, 'bruno'), 10);
});

test('panne 99 : le jet atteint le seuil, l’engin ne part pas, aucun dégât, la zone n’est pas jouée', () => {
  let s = lancerDynamite(scene(['alice', 'bruno']), 99);
  assert.equal(s.enAttente.panne, true);
  // Même si une cible est cochée dans la zone, la panne passe avant resoudreZone et fait long feu.
  s = R.choisirEnAttente(s, { zone: [{ id: 'bruno', tranche: 0 }] });
  const apres = R.resoudreEnAttente(s, des());
  assert.equal(pv(apres, 'bruno'), R.participant(apres, 'bruno').pvMax);
  assert.match(texte(apres), /fait long feu/);
});

test('la portée « FOR/3 m » : le Gardien la donne, sans elle le lancer est refusé', () => {
  const s = scene(['alice', 'bruno']);
  const sans = R.tirer(aller(s, 'alice'), { tireurId: 'alice', cibleId: 'bruno', distance: 6 }, des([20]));
  assert.equal(sans.enAttente, null);
  assert.equal(sans.journal.at(-1).type, 'erreur');
  assert.match(sans.journal.at(-1).texte, /portée/);
  const avecPortee = lancerDynamite(s, 20, { portee: 12 });
  assert.equal(avecPortee.enAttente.attaque.difficulte, 'ordinaire', '6 m sur 12 m de portée de base');
  const loin = lancerDynamite(s, 20, { portee: 3 });
  assert.equal(loin.enAttente.attaque.difficulte, 'majeure', '6 m sur 3 m de portée de base');
});

test('engin posé : « faire exploser » sans jet d’attaque, la zone par distance', () => {
  let s = scene(['alice', 'bruno', 'cora', 'dina']);
  s = R.declencher(s, { auteurId: 'alice', armeId: 'mine-antipersonnel' });
  assert.equal(s.enAttente.type, 'explosion');
  s = R.choisirEnAttente(s, { zone: [{ id: 'bruno', distance: 4 }, { id: 'cora', distance: 7 }, { id: 'dina', distance: 20 }] });
  const d = des([40], [9]); // 4D10 = 9 ; Bruno : 9 points, blessure grave (≥ 6), jet de CON
  s = R.resoudreEnAttente(s, d);
  assert.equal(pv(s, 'bruno'), 3);
  assert.equal(pv(s, 'cora'), 8, '7 m : rayon double (10 m) : 9 ÷ 2 = 4');
  assert.equal(pv(s, 'dina'), 12, '20 m : au-delà de 15 m');
  assert.equal(s.enAttente, null);
  const refus = R.declencher(scene(['alice', 'bruno']), { auteurId: 'alice', armeId: 'poing' });
  assert.equal(refus.enAttente, null);
  assert.equal(refus.journal.at(-1).type, 'erreur', 'une arme sans rayon n’explose pas');
});

test('prédiction : les dés de la zone sont ceux que le moteur demande (un seul jet de dégâts, une CON par blessé grave)', () => {
  let s = lancerDynamite(scene(['alice', 'bruno', 'cora']), 20);
  s = R.choisirEnAttente(s, { zone: [{ id: 'bruno', tranche: 0 }, { id: 'cora', tranche: 0 }] });
  const plan = planZone(s);
  assert.deepEqual(plan.champsDegats.map(c => c.cle), ['arme']);
  assert.equal(plan.cibles.length, 2);
  const ev = evaluerZone(plan, { arme: 9 });
  assert.equal(ev.pret, true);
  assert.deepEqual(ev.jetsCON.map(j => j.id), ['bruno', 'cora'], '9 points : grave pour les deux (PV 12)');
  assert.deepEqual(evaluerZone(plan, { arme: 4 }).jetsCON, []);
  assert.equal(planResolution(s).zone, true);
});

// --- Feu ------------------------------------------------------------------------------------------------------------------

const flamme = (s, cibleId, jet = 20, params = {}) => R.tirer(aller(s, 'flam'), { tireurId: 'flam', cibleId, distance: 10, ...params }, des([jet]));

test('feu : cible sans Chance prend feu d’office ; elle brûle, dégâts minimaux au round suivant puis doublés ; « Éteindre » arrête', () => {
  let s = flamme(scene(['flam', 'bruno']), 'bruno');
  s = R.resoudreEnAttente(s, des([], [3, 2]));
  assert.equal(s.enAttente, null);
  assert.ok(R.participant(s, 'bruno').marques.includes('ablaze'));
  assert.equal(R.participant(s, 'bruno').enFeu.base, 2, 'minimum de 2D6');
  const apresDegats = pv(s, 'bruno');
  const manche2 = R.commencerRound(avec(s, 'flam', {}));
  assert.equal(pv(manche2, 'bruno'), apresDegats - 2, 'round suivant : dégâts minimaux');
  const manche3 = R.commencerRound(manche2);
  assert.equal(pv(manche3, 'bruno'), apresDegats - 2 - 4, 'doublés');
  const eteint = R.eteindre(manche3, { id: 'bruno' });
  assert.equal(R.participant(eteint, 'bruno').enFeu, undefined);
  assert.equal(R.participant(eteint, 'bruno').marques.includes('ablaze'), false);
  assert.equal(pv(R.commencerRound(eteint), 'bruno'), pv(manche3, 'bruno'));
});

test('feu : un investigateur réussit un test de Chance pour ne pas prendre feu ; échec : il brûle', () => {
  const touche = flamme(scene(['flam', 'cora']), 'cora');
  const sauve = R.resoudreEnAttente(touche, des([30], [4, 3])); // Chance 50 : 30 réussi
  assert.equal(R.participant(sauve, 'cora').enFeu, undefined);
  const brule = R.resoudreEnAttente(touche, des([80], [4, 3]));
  assert.ok(R.participant(brule, 'cora').enFeu);
  assert.match(texte(brule), /prend feu/);
});

test('feu : une marque « En feu » posée à la main n’a aucun effet chiffré ; la retirer éteint le feu de la règle', () => {
  const manuel = R.basculerMarque(scene(['flam', 'bruno']), { id: 'bruno', marque: 'ablaze' });
  assert.equal(pv(R.commencerRound(manuel), 'bruno'), pv(manuel, 'bruno'));
  const regle = R.resoudreEnAttente(flamme(scene(['flam', 'bruno']), 'bruno'), des([], [3, 2]));
  const sans = R.basculerMarque(regle, { id: 'bruno', marque: 'ablaze' });
  assert.equal(R.participant(sans, 'bruno').enFeu, undefined);
});

test('feu : une blessure grave causée par le feu demande la CON de la victime, avec sa case, au début du round', () => {
  const s = avec(scene(['flam', 'bruno']), 'bruno', { pv: 12, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 8 }, marques: ['ablaze'] });
  const plan = planAction(s, (x, _, d) => R.commencerRound(x, d), {});
  assert.equal(plan.d100, 1, 'round 2 : 8 points sur 12 PV (seuil 6) : blessure grave');
  assert.deepEqual(plan.pour, ['bruno']);
  assert.throws(() => R.commencerRound(s), /d100/);
  const jouee = R.commencerRound(s, des([30]));
  assert.match(texte(jouee), /BLESSURE GRAVE/);
  assert.equal(pv(jouee, 'bruno'), 4);
});

test('feu : il compte comme « feu » pour le loup-garou (non immunisé) et pour le polype (pas de dégâts minimaux)', () => {
  let s = scene(['flam', 'loup-garou', 'polype-volant']);
  s = R.tirer(aller(s, 'flam'), { tireurId: 'flam', cibleId: 'loup-garou', distance: 10 }, des([20]));
  const loup = R.resoudreEnAttente(s, des([], [4])); // 4 − armure 1 = 3 PV -> 9 PV, prend feu base 2
  assert.doesNotMatch(texte(loup), /immunisé/);
  assert.equal(pv(loup, 'loup-garou'), 9);
  // Brûlure de début de round sur le loup-garou (nature « feu » transmise par bruler) :
  // R2 : brûle 2 − 1 = 1 (8 PV), régénère 1 -> 9 PV ; R3 : brûle 4 − 1 = 3 (6 PV), régénère 1 -> 7 PV.
  const r2 = R.commencerRound(loup);
  assert.doesNotMatch(texte(r2), /immunisé/);
  assert.equal(pv(r2, 'loup-garou'), 9);
  const r3 = R.commencerRound(r2);
  assert.equal(pv(r3, 'loup-garou'), 7);
  // Polype volant (armure 4, PVmax 37) : feu dans NATURES_NON_PHYSIQUES -> dégâts normaux (10 − 4 = 6, pas min 2 − 4 = 0).
  const tirPolype = R.tirer(aller(scene(['flam', 'polype-volant']), 'flam'), { tireurId: 'flam', cibleId: 'polype-volant', distance: 10 }, des([20]));
  assert.deepEqual(planResolution(tirPolype).champsDegats.map(c => c.expression), ['2D6']);
  const apresPolype = R.resoudreEnAttente(tirPolype, des([], [10]));
  assert.equal(pv(apresPolype, 'polype-volant'), 37 - 6);
});

test('feu : la brûlure de début de round déduit l’armure de la cible', () => {
  // Titan (armure 2, PVmax 18) touché par lance-flammes (base 2) : R2 = 2 − 2 = 0, R3 = 4 − 2 = 2.
  let s = flamme(scene(['flam', 'titan']), 'titan');
  s = R.resoudreEnAttente(s, des([], [6])); // 6 − 2 = 4 PV -> 14 PV, prend feu base 2
  assert.equal(pv(s, 'titan'), 14);
  const r2 = R.commencerRound(s);
  assert.equal(pv(r2, 'titan'), 14, 'R2 : 2 − armure 2 = 0');
  const r3 = R.commencerRound(r2);
  assert.equal(pv(r3, 'titan'), 12, 'R3 : 4 − armure 2 = 2');
});

test('prédiction : le jet de Chance du feu est prédit par evaluerJetConBlessure pour un investigateur', () => {
  const touchePJ = flamme(scene(['flam', 'cora']), 'cora');
  const evPJ = evaluerJetConBlessure(planResolution(touchePJ), { arme: 4 });
  assert.equal(evPJ.pret, true);
  assert.equal(evPJ.jetCON, false);
  assert.equal(evPJ.jetChance, true, 'jet de Chance prédit pour Cora (PJ)');
  const touchePNJ = flamme(scene(['flam', 'bruno']), 'bruno');
  const evPNJ = evaluerJetConBlessure(planResolution(touchePNJ), { arme: 4 });
  assert.equal(evPNJ.jetChance, undefined, 'pas de jet de Chance pour Bruno (PNJ)');
});

test('goule : demi-dégâts réservés aux armes à feu, ni explosifs, ni feu, ni pistolet électrique', () => {
  // Explosif (dynamite) : 6 points complets (pas ÷ 2).
  let s1 = R.choisirEnAttente(lancerDynamite(scene(['alice', 'goule']), 20, { cibleId: 'goule' }), { zone: [{ id: 'goule', tranche: 0 }] });
  s1 = R.resoudreEnAttente(s1, des([], [6]));
  assert.equal(pv(s1, 'goule'), 13 - 6, 'dynamite : dégâts complets sur la goule');
  // Feu (lance-flammes) : 6 points complets (pas ÷ 2).
  let s2 = R.tirer(aller(scene(['flam', 'goule']), 'flam'), { tireurId: 'flam', cibleId: 'goule', distance: 10 }, des([20]));
  s2 = R.resoudreEnAttente(s2, des([], [6]));
  assert.equal(pv(s2, 'goule'), 13 - 6, 'lance-flammes : dégâts complets sur la goule');
  // Électrique (pistolet électrique) : 2 points complets (pas ÷ 2).
  const rElec = ajouterProfil(RESERVE, profil('taser-g', 'Taser', 'PNJ', carac(50, 60, 90), { armeTir: 'pistolet-electrique' }));
  let s3 = R.commencerRound(R.composerRencontre(rElec, ['taser-g', 'goule']));
  s3 = R.tirer(aller(s3, 'taser-g'), { tireurId: 'taser-g', cibleId: 'goule', distance: 4 }, des([20]));
  s3 = R.resoudreEnAttente(s3, des([], [2, 2]));
  assert.equal(pv(s3, 'goule'), 13 - 2, 'pistolet électrique : dégâts complets sur la goule');
});

test('initiative : une arme de compétence Lancer (dynamite, grenade, Molotov) prête ne donne pas +50 DEX', () => {
  const rLance = ajouterProfil(RESERVE, profil('lanceur', 'Lanceur', 'PJ', carac(50, 60, 60), { armeTir: 'baton-de-dynamite', armeFeuPrete: true }));
  const s = R.commencerRound(R.composerRencontre(rLance, ['lanceur', 'bruno']));
  assert.equal(s.ordre.find(o => o.id === 'lanceur').dex, 60, 'pas de +50 DEX avec compétence Lancer');
});

// --- Étourd. --------------------------------------------------------------------------------------------------------------

const matraque = (s, cibleId, jets, params = {}) => R.attaquerMelee(aller(s, 'flam'), { attaquantId: 'flam', cibleId, mode: 'sansReaction', ...params }, des(jets));

test('« Étourd. » : 1D6 rounds sans agir, marque « Sonné », l’ordre du round le saute, la marque part à la fin', () => {
  let s = scene(['flam', 'bruno', 'dina']);
  const touche = matraque(s, 'bruno', [20]);
  const d = des([], [2, 3]); // 1D3 = 2 de dégâts, puis 1D6 = 3 rounds
  s = R.resoudreEnAttente(touche, d);
  assert.deepEqual(d.lances, ['1D3', '1D6']);
  const bruno = () => R.participant(s, 'bruno');
  assert.equal(bruno().etourdi.jusqua, s.round + 3);
  assert.ok(bruno().marques.includes('stunned'));
  assert.equal(R.peutAgir(bruno()), false);
  const rond = n => { for (let i = 0; i < n; i++) { const r = s.round; while (s.round === r) s = R.passerTour(s); } };
  rond(1); // round 2
  assert.equal(s.ordre.some(o => o.id === 'bruno'), true, 'il reste dans l’ordre…');
  assert.notEqual(R.acteurCourant(s)?.id, 'bruno', '…mais son tour est sauté');
  rond(2); // round 4 : dernier round
  assert.ok(bruno().etourdi);
  rond(1); // round 5
  assert.equal(bruno().etourdi, undefined);
  assert.equal(bruno().marques.includes('stunned'), false);
  assert.match(texte(s), /n’est plus étourdi/);
});

test('« Étourd. » : durée choisie par le Gardien (pas de dé) ; sans effet au-delà de la carrure maximale (note 2, p. 408)', () => {
  const choisie = R.choisirEnAttente(matraque(scene(['flam', 'bruno']), 'bruno', [20]), { dureeEtourd: 2 });
  const d = des([], [1]);
  const s = R.resoudreEnAttente(choisie, d);
  assert.deepEqual(d.lances, ['1D3'], 'aucun 1D6');
  assert.equal(R.participant(s, 'bruno').etourdi.jusqua, s.round + 2);
  const colosse = R.resoudreEnAttente(matraque(scene(['flam', 'titan']), 'titan', [20]), des([], [2]));
  assert.equal(R.participant(colosse, 'titan').etourdi, undefined);
  assert.match(texte(colosse), /carrure 3.*note 2/s);
  // Le câble électrique n'a pas cette limite.
  let reserve = ajouterProfil(RESERVE, profil('elec', 'Elec', 'PNJ', carac(50, 60, 99), { armeMelee: 'cable-electrique-220-volts' }));
  const t = R.attaquerMelee(R.commencerRound(R.composerRencontre(reserve, ['elec', 'titan'])), { attaquantId: 'elec', cibleId: 'titan', mode: 'sansReaction' }, des([20]));
  assert.ok(R.participant(R.resoudreEnAttente(t, des([], [9, 4])), 'titan').etourdi);
});

test('prédiction : la durée d’un étourdissement est une case (1D6) sauf durée choisie ; Lancer lit les dés nets du moteur', () => {
  const touche = matraque(scene(['flam', 'bruno']), 'bruno', [20]);
  assert.deepEqual(planResolution(touche).champsDegats.map(c => c.cle), ['arme', 'etourdissement']);
  assert.deepEqual(planResolution(R.choisirEnAttente(touche, { dureeEtourd: 2 })).champsDegats.map(c => c.cle), ['arme']);
  const tir = planAction(scene(['alice', 'bruno']), R.tirer, { tireurId: 'alice', cibleId: 'bruno', distance: 6, portee: 12, malus: 2 }); // à bout portant : un dé bonus de plus
  assert.deepEqual(tir.nets, [-1]);
});
