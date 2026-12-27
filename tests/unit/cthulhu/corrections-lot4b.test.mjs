// Cthulhu 7e, lot 4b (première partie : moteur, règles, prédiction des dés) — contre-vérification du lot 4.
// Chaque point est testé par le vrai chemin du jeu (la rencontre et la prédiction de saisie), dés injectés.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import { planAction, planResolution, evaluerJetConBlessure, planZone, evaluerZone, fournisseurStrict } from '../../../cthulhu/saisie-des.js';
import { ARMES_TABLE_XVII } from '../../../cthulhu/armes-table-xvii.js';
import { causesDesMorts } from '../../../cthulhu/projection-carte.js';

const carac = (FOR, TAI, DEX, CON = 60) => ({ FOR, CON, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = {
  'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Lancer: 60,
  'Lance-flammes': 60, 'Armes lourdes': 60, Explosif: 60, Artillerie: 60
};
let RESERVE = reserveDeDepart();
// Armes personnalisées pour les cas limites (1D6+Étourd. ; rayon+feu ; 1D3+Feu en mêlée).
RESERVE = ajouterArme(RESERVE, { id: 'baton-1d6-etourd', nom: 'Bâton 1D6 étourd.', competence: 'Corps à corps', des: '1D6', type: 'melee', etourdit: true, carrureMax: 2 });
RESERVE = ajouterArme(RESERVE, { id: 'bombe-incendiaire', nom: 'Bombe incendiaire', competence: 'Lancer', des: '2D6', type: 'feu', portee: 15, capacite: 5, rayon: 3, enflamme: true, natures: ['feu'] });
RESERVE = ajouterArme(RESERVE, { id: 'torche-perso', nom: 'Torche perso', competence: 'Corps à corps', des: '1D6', type: 'melee', enflamme: true, natures: ['feu'] });

const profil = (id, nom, kind, c, extra = {}) => ({
  id, nom, kind, carac: c, competences: comps, armeMelee: 'poing',
  ...(kind === 'PJ' ? { chance: 60 } : {}), ...extra
});
for (const p of [
  profil('alice', 'Alice', 'PJ', carac(50, 60, 80), { armeTir: 'baton-de-dynamite', armeMelee: 'cable-electrique-220-volts' }),
  profil('bruno', 'Bruno', 'PNJ', carac(50, 60, 50), { armeMelee: 'matraque-electrique', armeTir: 'revolver-38' }),
  profil('cora', 'Cora', 'PJ', carac(50, 60, 40), { chance: 50, armeMelee: 'poing', armeTir: 'revolver-38' }),
  profil('dina', 'Dina', 'PNJ', carac(50, 60, 45), { armeMelee: 'poing' }),
  profil('titan', 'Titan', 'PNJ', carac(120, 120, 20), { armure: 2 }), // carrure 3
  profil('flam', 'Flam', 'PNJ', carac(50, 60, 90), { armeTir: 'lance-flammes', armeMelee: 'matraque-electrique' }),
  profil('taser', 'Taser', 'PNJ', carac(50, 60, 85), { armeTir: 'pistolet-electrique', armeMelee: 'baton-1d6-etourd' }),
  profil('molotov', 'Molotov', 'PNJ', carac(50, 60, 88), { armeTir: 'cocktail-molotov' }),
  profil('fusee', 'Fusée', 'PNJ', carac(50, 60, 87), { armeTir: 'pistolet-lance-fusees' }),
  profil('mineur', 'Mineur', 'PNJ', carac(50, 60, 55), { armeTir: 'mine-antipersonnel', armeFeuPrete: true }),
  profil('incendiaire', 'Incendiaire', 'PNJ', carac(50, 60, 85), { armeTir: 'bombe-incendiaire' }),
  profil('immunise-feu', 'Golem ignifuge', 'CREATURE', carac(60, 60, 40), { immuniteSauf: ['argent'] }),
  profil('balleur', 'Balleur', 'PJ', carac(50, 60, 75), { armeTir: 'revolver-38', armeMelee: 'couteau-grand' })
]) RESERVE = ajouterProfil(RESERVE, p);

const des = (jets = [], lancers = []) => {
  const file = [...jets], l = [...lancers], lances = [], nets = [], pour = [];
  return {
    nets, pour, lances,
    d100(net, p) { nets.push(net); pour.push(p ?? null); if (!file.length) throw new RangeError('d100 manquant'); const jet = file.shift(); return { jet, candidats: [jet] }; },
    lancer(e) { lances.push(e); if (!l.length) throw new RangeError(`dé manquant (${e})`); return l.shift(); }
  };
};
const scene = ids => R.commencerRound(R.composerRencontre(RESERVE, ids));
const aller = (s, id) => { while (R.acteurCourant(s)?.id !== id) s = R.passerTour(s); return s; };
const texte = s => s.journal.map(j => j.texte).join('\n');
const pv = (s, id) => R.participant(s, id).pv;
const avec = (s, id, changement) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...changement } : p)) });

// ---------------------------------------------------------------------------
// Réponse de David : feu sans Chance -> s'enflamme d'office, feuMJ supprimé
// ---------------------------------------------------------------------------

test('David · feu sans Chance : prend feu d’office sans feuMJ ; un feuMJ: false enregistré est ignoré ; note d’arme à jour', () => {
  let s = R.tirer(aller(scene(['flam', 'bruno']), 'flam'), { tireurId: 'flam', cibleId: 'bruno', distance: 10 }, des([20]));
  // Même sans aucun choisirEnAttente, Bruno (PNJ sans Chance) prend feu d'office.
  const apres = R.resoudreEnAttente(s, des([], [4]));
  assert.equal(apres.enAttente, null);
  assert.ok(R.participant(apres, 'bruno').enFeu, 'prend feu d’office');
  assert.ok(R.participant(apres, 'bruno').marques.includes('ablaze'));
  // Un feuMJ: false resté d'une rencontre enregistrée avant est ignoré.
  const ancien = { ...s, enAttente: { ...s.enAttente, feuMJ: false } };
  const apresAncien = R.resoudreEnAttente(ancien, des([], [4]));
  assert.ok(R.participant(apresAncien, 'bruno').enFeu, 'feuMJ: false ignoré');
  // choisirEnAttente ignore feuMJ (ne le pose plus).
  const apresChoix = R.choisirEnAttente(s, { feuMJ: false });
  assert.equal('feuMJ' in apresChoix.enAttente, false);
  // Note de l'arme corrigée dans le catalogue généré.
  for (const id of ['lance-flammes', 'cocktail-molotov', 'pistolet-lance-fusees']) {
    assert.doesNotMatch(ARMES_TABLE_XVII[id].notes, /le Gardien décide/, id);
  }
});

// ---------------------------------------------------------------------------
// Défaut 1 : prédiction déterministe, 1D6 étourdissement ne se confond jamais avec 1D6 dégâts
// ---------------------------------------------------------------------------

test('défaut 1 · prédiction déterministe sur Câble électrique (2D8) : 1D6 toujours prédit si non mortel, absent si dégâts saisis mortels', () => {
  const s = R.attaquerMelee(aller(scene(['alice', 'bruno']), 'alice'), { attaquantId: 'alice', cibleId: 'bruno', mode: 'sansReaction' }, des([20]));
  // Indépendant de Math.random : même forcé à 0.999999 (qui tirerait 16 > 12 PVmax), le champ etourdissement est prédit !
  const orig = Math.random;
  try {
    Math.random = () => 0.999999;
    const plan = planResolution(s);
    assert.deepEqual(plan.champsDegats.map(c => c.cle), ['arme', 'etourdissement']);
    // Avec dégâts non mortels (4), evaluerJetConBlessure demande l'étourdissement sans lever.
    const evNonMortel = evaluerJetConBlessure(plan, { arme: 4 });
    assert.equal(evNonMortel.pret, true);
    assert.equal(evNonMortel.etourdissement, true);
    assert.equal(evNonMortel.jetCON, false);
    // Avec dégâts graves mais non mortels (8 sur 12 PV), demande CON ET étourdissement.
    const evGrave = evaluerJetConBlessure(plan, { arme: 8 });
    assert.equal(evGrave.pret, true);
    assert.equal(evGrave.jetCON, true);
    assert.equal(evGrave.etourdissement, true);
    // Avec dégâts mortels (15 > 12 PVmax), Bruno meurt : pas d'étourdissement demandé, pas de RangeError !
    const evMortel = evaluerJetConBlessure(plan, { arme: 15 });
    assert.equal(evMortel.pret, true);
    assert.equal(evMortel.jetCON, false);
    assert.ok(!evMortel.etourdissement, 'coup mortel : pas de 1D6 demandé');
  } finally {
    Math.random = orig;
  }
  // Rejeu réel dans le moteur avec coup mortel : un seul lancer [15], aucun 1D6 consommé.
  const mort = R.resoudreEnAttente(s, fournisseurStrict({ lancers: [15] }));
  assert.equal(R.participant(mort, 'bruno').etat, 'mort');
  assert.equal(R.participant(mort, 'bruno').etourdi, undefined);
});

test('défaut 1 · 1D6 des dégâts ne se confond jamais avec 1D6 d’étourdissement (durée choisie, carrure > max, cible immunisée)', () => {
  // Bâton 1D6+Étourd. avec durée choisie : seulement 'arme' (1D6), pas d'étourdissement fantôme !
  const s = R.attaquerMelee(aller(scene(['taser', 'bruno']), 'taser'), { attaquantId: 'taser', cibleId: 'bruno', mode: 'sansReaction' }, des([20]));
  const avecDuree = R.choisirEnAttente(s, { dureeEtourd: 3 });
  assert.deepEqual(planResolution(avecDuree).champsDegats.map(c => c.cle), ['arme']);
  // Contre Titan (carrure 3 > carrureMax 2) : aucun champ (ni dégâts ni étourdissement).
  const sTitan = R.attaquerMelee(aller(scene(['taser', 'titan']), 'taser'), { attaquantId: 'taser', cibleId: 'titan', mode: 'sansReaction' }, des([20]));
  assert.deepEqual(planResolution(sTitan).champsDegats, []);
  // Contre Loup-garou (immunisé) : aucun champ.
  const sLoup = R.attaquerMelee(aller(scene(['taser', 'loup-garou']), 'taser'), { attaquantId: 'taser', cibleId: 'loup-garou', mode: 'sansReaction' }, des([20]));
  assert.deepEqual(planResolution(sLoup).champsDegats, []);
});

// ---------------------------------------------------------------------------
// Défaut 3 : tout chemin qui ouvre le round suivant transmet et prédit les dés de la brûlure
// ---------------------------------------------------------------------------

test('défaut 3 · viser et renvoyerCreature en fin de round transmettent et prédisent le d100 de brûlure', () => {
  // Alice (DEX 80) agit, puis Bruno (DEX 50, arme à feu) vise en dernier du round -> ouvre R2 où Cora brûle gravement (base 8 sur 12 PV).
  let s = scene(['alice', 'bruno', 'cora']);
  s = avec(s, 'cora', { pv: 12, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 8 }, marques: ['ablaze'] });
  s = R.passerTour(s); // Alice -> Bruno (cora DEX 40 reste après, mettons cora inconsciente pour que Bruno soit le dernier actif)
  s = avec(s, 'cora', { etat: 'inconscient', pv: 10 }); // wait: un inconscient ne passe pas jetCON -> mettons cora DEX 90 (déjà agi) !
  let s2 = scene(['flam', 'alice', 'bruno']); // Flam (90), Alice (80), Bruno (50)
  s2 = avec(s2, 'flam', { pv: 12, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 8 }, marques: ['ablaze'] });
  s2 = R.passerTour(R.passerTour(s2)); // au tour de Bruno (dernier du round)
  assert.equal(R.acteurCourant(s2).id, 'bruno');
  const planViser = planAction(s2, (x, _, d) => R.viser(x, { id: 'bruno' }, d), {});
  assert.equal(planViser.d100, 1);
  assert.deepEqual(planViser.pour, ['flam']);
  const apresViser = R.viser(s2, { id: 'bruno' }, fournisseurStrict({ d100: [30] }));
  assert.equal(apresViser.round, 2);
  assert.equal(pv(apresViser, 'flam'), 4);
  assert.equal(R.participant(apresViser, 'flam').blessureGrave, true);

  // renvoyerCreature sur le dernier acteur du round (Goule DEX 65 après Alice DEX 80) ouvre R2 avec brûlure grave sur Alice !
  let s3 = scene(['alice', 'goule']); // Alice (80), Goule (65)
  s3 = avec(s3, 'alice', { pv: 12, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 8 }, marques: ['ablaze'] });
  s3 = R.passerTour(s3); // au tour de Goule (dernier du round)
  assert.equal(R.acteurCourant(s3).id, 'goule');
  const planRenvoi = planAction(s3, (x, _, d) => R.renvoyerCreature(x, { id: 'goule' }, d), {});
  assert.equal(planRenvoi.d100, 1);
  assert.deepEqual(planRenvoi.pour, ['alice']);
  const apresRenvoi = R.renvoyerCreature(s3, { id: 'goule' }, fournisseurStrict({ d100: [30] }));
  assert.equal(apresRenvoi.round, 2);
  assert.equal(pv(apresRenvoi, 'alice'), 4);
  assert.equal(R.participant(apresRenvoi, 'alice').blessureGrave, true);
});

// ---------------------------------------------------------------------------
// Défaut 4 : carrure > carrureMax : aucun effet du tout, dégâts compris
// ---------------------------------------------------------------------------

test('défaut 4 · Matraque et Pistolet électriques sur carrure > 2 (Titan carrure 3) : 0 dégât, 0 dé, pas étourdi, ligne au journal', () => {
  // Matraque électrique (mêlée)
  const m = R.attaquerMelee(aller(scene(['flam', 'titan']), 'flam'), { attaquantId: 'flam', cibleId: 'titan', mode: 'sansReaction' }, des([20]));
  assert.deepEqual(planResolution(m).champsDegats, [], 'aucun dé demandé');
  const pvAvant = pv(m, 'titan');
  const apresM = R.resoudreEnAttente(m, fournisseurStrict()); // aucun dé fourni !
  assert.equal(pv(apresM, 'titan'), pvAvant, 'aucun dégât infligé');
  assert.equal(R.participant(apresM, 'titan').etourdi, undefined);
  assert.match(texte(apresM), /carrure 3.*note 2/s);

  // Pistolet électrique (distance)
  const p = R.tirer(aller(scene(['taser', 'titan']), 'taser'), { tireurId: 'taser', cibleId: 'titan', distance: 4 }, des([20]));
  assert.deepEqual(planResolution(p).champsDegats, [], 'aucun dé demandé au pistolet électrique');
  const apresP = R.resoudreEnAttente(p, fournisseurStrict());
  assert.equal(pv(apresP, 'titan'), pvAvant);
  assert.equal(R.participant(apresP, 'titan').etourdi, undefined);
  assert.match(texte(apresP), /carrure 3.*note 2/s);
});

// ---------------------------------------------------------------------------
// Défaut 5 : panne en mêlée et en riposte
// ---------------------------------------------------------------------------

test('défaut 5 · panne en mêlée (Câble 95, Matraque 97) : échoue même sansReaction, sans Chance, journal p. 102, arme utilisable', () => {
  const s = scene(['alice', 'bruno']);
  // Alice (PJ, Chance 60, Câble électrique panne 95) fait 95 en sansReaction -> PANNE !
  const e = R.attaquerMelee(aller(s, 'alice'), { attaquantId: 'alice', cibleId: 'bruno', mode: 'sansReaction' }, des([95]));
  assert.equal(e.enAttente.panne, true);
  assert.equal(R.coutChance(e, 'attaque'), null, 'Chance interdite sur panne de mêlée');
  assert.deepEqual(R.offresChance(e, 'attaque'), []);
  const essaiChance = R.depenserChanceEnAttente(e, { role: 'attaque' });
  assert.equal(R.participant(essaiChance, 'alice').chance, 60);
  assert.equal(planResolution(e).touche, false, 'le coup échoue malgré sansReaction');
  const apres = R.resoudreEnAttente(e, fournisseurStrict());
  assert.equal(pv(apres, 'bruno'), R.participant(apres, 'bruno').pvMax, '0 dégât');
  assert.equal(R.participant(apres, 'bruno').etourdi, undefined, 'pas étourdi');
  assert.match(texte(apres), /Câble électrique \(220 volts\) tombe en panne, au Gardien de dire la suite \(p\. 102\)/);
  // L'arme reste utilisable au coup suivant.
  const suivant = R.attaquerMelee(apres, { attaquantId: 'alice', cibleId: 'bruno', mode: 'sansReaction' }, des([20]));
  assert.equal(suivant.enAttente.panne ?? false, false);
  assert.equal(planResolution(suivant).touche, true);
});

test('défaut 5 · panne en riposte (mêlée et manœuvre) : la riposte échoue, sans Chance possible, l’arme reste utilisable', () => {
  // Cora (PJ, Chance 50) attaque Bruno (Matraque électrique panne 97) ; Bruno a comp. 98 et fait 97 -> PANNE en riposte !
  let s = avec(scene(['cora', 'bruno']), 'bruno', { competences: { ...comps, 'Corps à corps': 98 } });
  const e = R.attaquerMelee(aller(s, 'cora'), { attaquantId: 'cora', cibleId: 'bruno', mode: 'rendre' }, des([90, 97]));
  assert.equal(e.enAttente.panneDefense, true);
  assert.equal(planResolution(e).touche, false, '97 atteint le seuil 97 malgré compétence 98 : riposte échoue');
  const apres = R.resoudreEnAttente(e, fournisseurStrict());
  assert.equal(pv(apres, 'cora'), R.participant(apres, 'cora').pvMax);
  assert.match(texte(apres), /Matraque électrique tombe en panne, au Gardien de dire la suite \(p\. 102\)/);

  // Riposte d'un PJ (Alice avec Câble panne 95, comp. 98) sur une manœuvre de Bruno : 95 -> panne, Chance interdite sur defense !
  let s2 = avec(scene(['alice', 'bruno']), 'alice', { competences: { ...comps, 'Corps à corps': 98 } });
  const m = R.manoeuvrer(aller(s2, 'bruno'), { attaquantId: 'bruno', cibleId: 'alice', but: 'terre', mode: 'rendre' }, des([90, 95]));
  assert.equal(m.enAttente.panneDefense, true);
  assert.equal(R.coutChance(m, 'defense'), null, 'Chance interdite sur panne de riposte');
  assert.equal(planResolution(m).touche, false);
  const apresM = R.resoudreEnAttente(m, fournisseurStrict());
  assert.equal(pv(apresM, 'bruno'), R.participant(apresM, 'bruno').pvMax);
  assert.match(texte(apresM), /Câble électrique \(220 volts\) tombe en panne, au Gardien de dire la suite \(p\. 102\)/);
});

// ---------------------------------------------------------------------------
// Défaut 6 : arme enflamme non perforante contre Momie et Mi-go ; (E) gardé pour Extrême ; balle cochée feu reste perforante
// ---------------------------------------------------------------------------

test('défaut 6 · Lance-flammes, Molotov et Lance-fusées : pas réduits comme perforants sur Momie ni Mi-go, (E) garde son rôle en Extrême', () => {
  // Momie (armure 2, reductionPerforantes: 'moitie') : Lance-flammes (jet 10) -> 10 − 2 = 8 (blessure grave ≥ 7 -> jet CON ; pas 10÷2 − 2 = 3 !).
  let s = R.tirer(aller(scene(['flam', 'momie']), 'flam'), { tireurId: 'flam', cibleId: 'momie', distance: 10 }, des([20]));
  s = R.resoudreEnAttente(s, fournisseurStrict({ d100: [30], lancers: [10] }));
  assert.equal(pv(s, 'momie'), 14 - 8);
  assert.doesNotMatch(texte(s), /armes perforantes/);

  // Mi-go (degatsMinimaux: 'perforantes') : Lance-flammes (jet 10) -> 10 PV perdus (pas min 2 !), Molotov et Lance-fusées idem.
  let m1 = R.tirer(aller(scene(['flam', 'mi-go']), 'flam'), { tireurId: 'flam', cibleId: 'mi-go', distance: 10 }, des([20]));
  assert.deepEqual(planResolution(m1).champsDegats.map(c => c.expression), ['2D6']);
  m1 = R.resoudreEnAttente(m1, fournisseurStrict({ d100: [30], lancers: [8] })); // 8 ≥ 5 -> blessure grave, jet CON
  assert.equal(pv(m1, 'mi-go'), 10 - 8);

  let m2 = R.tirer(aller(scene(['molotov', 'mi-go']), 'molotov'), { tireurId: 'molotov', cibleId: 'mi-go', distance: 6, portee: 12 }, des([20]));
  m2 = R.resoudreEnAttente(m2, fournisseurStrict({ lancers: [4] }));
  assert.equal(pv(m2, 'mi-go'), 10 - 4);

  let m3 = R.tirer(aller(scene(['fusee', 'mi-go']), 'fusee'), { tireurId: 'fusee', cibleId: 'mi-go', distance: 6 }, des([20]));
  m3 = R.resoudreEnAttente(m3, fournisseurStrict({ lancers: [4] }));
  assert.equal(pv(m3, 'mi-go'), 10 - 4);

  // Le (E) garde son rôle pour la réussite extrême : Lance-flammes (2D6) extrême -> 12 max + jet d'empalement !
  const ext = R.tirer(aller(scene(['flam', 'momie']), 'flam'), { tireurId: 'flam', cibleId: 'momie', distance: 10 }, des([5]));
  assert.deepEqual(planResolution(ext).champsDegats.map(c => c.cle), ['empalement']);
  const apresExt = R.resoudreEnAttente(ext, fournisseurStrict({ lancers: [5] })); // 12 + 5 − 2 = 15 > 14 PVmax : mort
  assert.equal(pv(apresExt, 'momie'), 0);

  // Une balle cochée « feu » par le MJ reste perforante contre Momie (÷ 2) et Mi-go (dégâts minimaux).
  const balleMomie = R.tirer(aller(scene(['balleur', 'momie']), 'balleur'), { tireurId: 'balleur', cibleId: 'momie', distance: 10, natures: ['feu'] }, des([20]));
  const apresBM = R.resoudreEnAttente(balleMomie, fournisseurStrict({ lancers: [10] }));
  assert.equal(pv(apresBM, 'momie'), 14 - 3, '10 ÷ 2 = 5, − armure 2 = 3');
  const balleMigo = R.tirer(aller(scene(['balleur', 'mi-go']), 'balleur'), { tireurId: 'balleur', cibleId: 'mi-go', distance: 10, natures: ['feu'] }, des([20]));
  assert.deepEqual(planResolution(balleMigo).champsDegats, [], 'Mi-go : dégâts minimaux même avec nature feu sur balle');
  assert.equal(pv(R.resoudreEnAttente(balleMigo, fournisseurStrict()), 'mi-go'), 10 - 1);
});

// ---------------------------------------------------------------------------
// Défaut 7 : natures: ['electricite'] sur les 3 armes électriques
// ---------------------------------------------------------------------------

test('défaut 7 · les trois armes électriques ont natures: [\'electricite\'] et font des dégâts normaux au Polype volant', () => {
  for (const id of ['cable-electrique-220-volts', 'matraque-electrique', 'pistolet-electrique']) {
    assert.deepEqual(ARMES_TABLE_XVII[id].natures, ['electricite'], id);
    assert.deepEqual(RESERVE.armes[id].natures, ['electricite'], id);
  }
  const s = R.attaquerMelee(aller(scene(['alice', 'polype-volant']), 'alice'), { attaquantId: 'alice', cibleId: 'polype-volant', mode: 'sansReaction' }, des([20]));
  assert.deepEqual(planResolution(s).champsDegats.map(c => c.cle), ['arme', 'etourdissement']);
  const apres = R.resoudreEnAttente(s, fournisseurStrict({ lancers: [12, 2] })); // 12 − armure 4 = 8 PV (pas min 2 − 4 = 0)
  assert.equal(pv(apres, 'polype-volant'), 37 - 8);
});

// ---------------------------------------------------------------------------
// Défaut 8 : cible immunisée ni étourdie ni enflammée ; loup-garou pas immunisé au feu
// ---------------------------------------------------------------------------

test('défaut 8 · cible immunisée contre l’arme : ni étourdie ni enflammée ; loup-garou brûle au lance-flammes', () => {
  // Loup-garou (immunisé sauf feu/argent) contre Matraque électrique -> 0 dégât, PAS étourdi, aucun 1D6.
  const m = R.attaquerMelee(aller(scene(['flam', 'loup-garou']), 'flam'), { attaquantId: 'flam', cibleId: 'loup-garou', mode: 'sansReaction' }, des([20]));
  assert.deepEqual(planResolution(m).champsDegats, []);
  const apresM = R.resoudreEnAttente(m, fournisseurStrict());
  assert.equal(pv(apresM, 'loup-garou'), 12);
  assert.equal(R.participant(apresM, 'loup-garou').etourdi, undefined);

  // Golem ignifuge (immunisé sauf argent) contre Lance-flammes -> 0 dégât, PAS enflammé.
  const f = R.tirer(aller(scene(['flam', 'immunise-feu']), 'flam'), { tireurId: 'flam', cibleId: 'immunise-feu', distance: 10 }, des([20]));
  assert.deepEqual(planResolution(f).champsDegats, []);
  const apresF = R.resoudreEnAttente(f, fournisseurStrict());
  assert.equal(pv(apresF, 'immunise-feu'), 12);
  assert.equal(R.participant(apresF, 'immunise-feu').enFeu, undefined);

  // Loup-garou contre Lance-flammes -> PAS immunisé : perd des PV et prend feu !
  const loupFeu = R.tirer(aller(scene(['flam', 'loup-garou']), 'flam'), { tireurId: 'flam', cibleId: 'loup-garou', distance: 10 }, des([20]));
  const apresLoup = R.resoudreEnAttente(loupFeu, fournisseurStrict({ lancers: [5] }));
  assert.equal(pv(apresLoup, 'loup-garou'), 12 - (5 - 1));
  assert.ok(R.participant(apresLoup, 'loup-garou').enFeu);
});

// ---------------------------------------------------------------------------
// Défaut 9 : resoudreZone transmet natures: e.natures
// ---------------------------------------------------------------------------

test('défaut 9 · explosion avec nature cochée par le MJ (feu sur dynamite) : transmise à chaque cible de la zone', () => {
  let s = R.tirer(aller(scene(['alice', 'loup-garou']), 'alice'), { tireurId: 'alice', cibleId: 'loup-garou', distance: 6, portee: 12, natures: ['feu'] }, des([20]));
  s = R.choisirEnAttente(s, { zone: [{ id: 'loup-garou', tranche: 0 }] });
  const apres = R.resoudreEnAttente(s, fournisseurStrict({ lancers: [5] }));
  assert.equal(pv(apres, 'loup-garou'), 12 - (5 - 1), 'dynamite cochée « feu » blesse le loup-garou (5 − armure 1)');
});

// ---------------------------------------------------------------------------
// Défaut 10 : bruler lâche les prises si la brûlure tue, assomme ou blesse gravement le tenant
// ---------------------------------------------------------------------------

test('défaut 10 · brûlure au début du round : le tenant tué, assommé ou blessé gravement lâche sa prise', () => {
  const pris = (base, pvInitial = 12) => {
    let s = scene(['flam', 'bruno']);
    s = R.resoudreEnAttente(R.manoeuvrer(aller(s, 'flam'), { attaquantId: 'flam', cibleId: 'bruno', but: 'saisir', desavantage: 'malus' }, des([20, 90])), des());
    assert.deepEqual(R.tenantsDe(s, 'bruno'), ['flam']);
    return avec(s, 'flam', { pv: pvInitial, enFeu: { depuis: 1, armeId: 'lance-flammes', base }, marques: ['ablaze'] });
  };
  // 1) Mort par le feu (base 15 > 12 PVmax)
  const rMort = R.commencerRound(pris(15));
  assert.equal(R.participant(rMort, 'flam').etat, 'mort');
  assert.deepEqual(R.tenantsDe(rMort, 'bruno'), [], 'prise lâchée à la mort par le feu');
  assert.equal(R.participant(rMort, 'bruno').desavantage, undefined);
  // 2) Assommé par le feu (PV 2, base 2 -> 0 PV inconscient)
  const rInc = R.commencerRound(pris(2, 2));
  assert.equal(R.participant(rInc, 'flam').etat, 'inconscient');
  assert.deepEqual(R.tenantsDe(rInc, 'bruno'), [], 'prise lâchée si assommé par le feu');
  // 3) Blessure grave par le feu (base 6 ≥ 6, CON réussie)
  const rGrave = R.commencerRound(pris(6), des([30]));
  assert.equal(R.participant(rGrave, 'flam').blessureGrave, true);
  assert.deepEqual(R.tenantsDe(rGrave, 'bruno'), [], 'prise lâchée sur blessure grave par le feu');
});

// ---------------------------------------------------------------------------
// Défaut 11 : décompte fixé, 2e étourdissement ne raccourcit jamais, cible étourdie incapable de réagir
// ---------------------------------------------------------------------------

test('défaut 11 · décompte « 1D6 prochains rounds » fixé ; un 2e étourdissement ne raccourcit jamais le premier', () => {
  // Décompte : étourdi au R1 pour 1 round -> perd la fin du R1 et tout le R2, agit au R3.
  let s = scene(['flam', 'bruno']);
  s = R.resoudreEnAttente(R.choisirEnAttente(R.attaquerMelee(aller(s, 'flam'), { attaquantId: 'flam', cibleId: 'bruno', mode: 'sansReaction' }, des([20])), { dureeEtourd: 1 }), fournisseurStrict({ lancers: [1] }));
  assert.equal(R.participant(s, 'bruno').etourdi.jusqua, 2);
  s = R.passerTour(s); // Bruno sauté au R1 -> ouvre R2
  assert.equal(s.round, 2);
  assert.equal(R.acteurCourant(s).id, 'flam');
  s = R.passerTour(s); // Bruno sauté au R2 -> ouvre R3, étourdissement fini
  assert.equal(s.round, 3);
  assert.equal(R.participant(s, 'bruno').etourdi, undefined);
  s = R.passerTour(s);
  assert.equal(R.acteurCourant(s).id, 'bruno', 'Bruno agit au round 3');

  // Second étourdissement plus court (1 round) ne raccourcit jamais un premier (5 rounds).
  let s2 = scene(['flam', 'bruno']);
  s2 = R.resoudreEnAttente(R.choisirEnAttente(R.attaquerMelee(aller(s2, 'flam'), { attaquantId: 'flam', cibleId: 'bruno', mode: 'sansReaction' }, des([20])), { dureeEtourd: 5 }), fournisseurStrict({ lancers: [1] }));
  assert.equal(R.participant(s2, 'bruno').etourdi.jusqua, 6);
  s2 = R.resoudreEnAttente(R.choisirEnAttente(R.attaquerMelee(s2, { attaquantId: 'flam', cibleId: 'bruno', mode: 'sansReaction' }, des([20])), { dureeEtourd: 1 }), fournisseurStrict({ lancers: [1] }));
  assert.equal(R.participant(s2, 'bruno').etourdi.jusqua, 6, 'la fin la plus lointaine (6) est gardée');
});

test('défaut 11 · cible étourdie incapable de réagir : refus esquiver, rendre, contre-manœuvre et plonger à couvert ; sansReaction accepté', () => {
  let s = scene(['flam', 'bruno']);
  s = R.resoudreEnAttente(R.choisirEnAttente(R.attaquerMelee(aller(s, 'flam'), { attaquantId: 'flam', cibleId: 'bruno', mode: 'sansReaction' }, des([20])), { dureeEtourd: 3 }), fournisseurStrict({ lancers: [1] }));
  // Mêlée : esquiver, rendre, contre-manœuvre refusés sur cible étourdie.
  for (const params of [
    { mode: 'esquiver' },
    { mode: 'rendre' },
    { mode: 'rendre', contre: { but: 'terre' } }
  ]) {
    const r = R.attaquerMelee(s, { attaquantId: 'flam', cibleId: 'bruno', ...params }, des([20, 20]));
    assert.equal(r.enAttente, null, `mêlée ${params.mode}${params.contre ? '+contre' : ''} refusée`);
    assert.equal(r.journal.at(-1).type, 'erreur');
  }
  // Manœuvre : esquiver, rendre, contre-manœuvre refusés sur cible étourdie.
  for (const params of [
    { mode: 'esquiver' },
    { mode: 'rendre' },
    { mode: 'rendre', contre: { but: 'terre' } }
  ]) {
    const r = R.manoeuvrer(s, { attaquantId: 'flam', cibleId: 'bruno', but: 'terre', ...params }, des([20, 20]));
    assert.equal(r.enAttente, null, `manœuvre ${params.mode}${params.contre ? '+contre' : ''} refusée`);
    assert.equal(r.journal.at(-1).type, 'erreur');
  }
  // Plonger à couvert refusé.
  const pl = R.plongerACouvert(s, { id: 'bruno' }, des([20]));
  assert.equal(pl.journal.at(-1).type, 'erreur');
  assert.equal(R.participant(pl, 'bruno').aCouvert, undefined);
  // sansReaction accepté et touche sauf maladresse (p. 95).
  const ok = R.attaquerMelee(s, { attaquantId: 'flam', cibleId: 'bruno', mode: 'sansReaction' }, des([85]));
  assert.ok(ok.enAttente);
  assert.equal(planResolution(ok).touche, true, 'jet raté hors maladresse touche une cible incapable de réagir');
});

// ---------------------------------------------------------------------------
// Défaut 12 : dureeEtourd transmis à la riposte (mêlée et manœuvre) et maladresse dans la mêlée
// ---------------------------------------------------------------------------

test('défaut 12 · dureeEtourd transmis à la riposte en mêlée, à la riposte sur manœuvre et à la maladresse dans la mêlée', () => {
  // Riposte en mêlée : Cora attaque Bruno (Matraque électrique), Bruno gagne en rendant les coups, dureeEtourd: 4 -> aucun 1D6 !
  let e1 = R.attaquerMelee(aller(scene(['cora', 'bruno']), 'cora'), { attaquantId: 'cora', cibleId: 'bruno', mode: 'rendre' }, des([90, 20]));
  e1 = R.choisirEnAttente(e1, { dureeEtourd: 4 });
  assert.deepEqual(planResolution(e1).champsDegats.map(c => c.cle), ['arme']);
  const r1 = R.resoudreEnAttente(e1, fournisseurStrict({ lancers: [2] }));
  assert.equal(R.participant(r1, 'cora').etourdi.jusqua, r1.round + 4);

  // Riposte sur manœuvre : Cora tente une manœuvre sur Bruno (Matraque électrique), Bruno gagne en rendant les coups, dureeEtourd: 5.
  let e2 = R.manoeuvrer(aller(scene(['cora', 'bruno']), 'cora'), { attaquantId: 'cora', cibleId: 'bruno', but: 'terre', mode: 'rendre' }, des([90, 20]));
  e2 = R.choisirEnAttente(e2, { dureeEtourd: 5 });
  assert.equal(e2.enAttente.dureeEtourd, 5);
  assert.deepEqual(planResolution(e2).champsDegats.map(c => c.cle), ['arme']);
  const r2 = R.resoudreEnAttente(e2, fournisseurStrict({ lancers: [2] }));
  assert.equal(R.participant(r2, 'cora').etourdi.jusqua, r2.round + 5);

  // Maladresse dans la mêlée avec Pistolet électrique (panne 95, comp 40 -> maladresse 96 = aussi panne ! choixPanne: 'pire') :
  // Taser tire dans la mêlée, touche son allié Bruno, dureeEtourd: 3 -> aucun 1D6 !
  let s3 = avec(scene(['taser', 'bruno', 'cora']), 'taser', { competences: { ...comps, 'Armes de poing': 40 } });
  let e3 = R.tirer(aller(s3, 'taser'), { tireurId: 'taser', cibleId: 'cora', distance: 4, dansMelee: true }, des([96]));
  e3 = R.choisirEnAttente(e3, { choixPanne: 'pire', allieTouche: 'bruno', dureeEtourd: 3 });
  assert.deepEqual(planResolution(e3).champsDegats.map(c => c.cle), ['arme']);
  const r3 = R.resoudreEnAttente(e3, fournisseurStrict({ lancers: [2] }));
  assert.equal(R.participant(r3, 'bruno').etourdi.jusqua, r3.round + 3);
});

// ---------------------------------------------------------------------------
// Défaut 13 : Chance refusée quand inutile sur une explosion
// ---------------------------------------------------------------------------

test('défaut 13 · explosion : Chance refusée si zoneExtreme: false ou si e.zone est déjà posée sur lancer raté', () => {
  // Jet réussi (20 ≤ 60) + zoneExtreme: false -> acheter extrême ne change rien -> refusé !
  let s1 = R.tirer(aller(scene(['alice', 'bruno']), 'alice'), { tireurId: 'alice', cibleId: 'bruno', distance: 6, portee: 12 }, des([20]));
  s1 = R.choisirEnAttente(s1, { zoneExtreme: false });
  assert.equal(R.coutChance(s1, 'attaque', 'extreme'), null);
  assert.deepEqual(R.offresChance(s1, 'attaque'), []);
  const essai1 = R.depenserChanceEnAttente(s1, { role: 'attaque', niveauVise: 'extreme' });
  assert.equal(R.participant(essai1, 'alice').chance, 60);

  // Lancer raté (70 > 60) + zone déjà choisie par le Gardien -> acheter ordinaire ou majeure ne change rien -> refusé !
  let s2 = R.tirer(aller(scene(['alice', 'bruno', 'cora']), 'alice'), { tireurId: 'alice', cibleId: 'bruno', distance: 6, portee: 12 }, des([70]));
  s2 = R.choisirEnAttente(s2, { zone: [{ id: 'cora', tranche: 0 }] });
  assert.equal(R.coutChance(s2, 'attaque', 'ordinaire'), null);
  assert.equal(R.coutChance(s2, 'attaque', 'majeure'), null);
  const essai2 = R.depenserChanceEnAttente(s2, { role: 'attaque', niveauVise: 'ordinaire' });
  assert.equal(R.participant(essai2, 'alice').chance, 60);
  // Mais acheter extrême (si zoneExtreme n'est pas false) change encore les dégâts -> autorisé !
  assert.equal(R.coutChance(s2, 'attaque', 'extreme'), 70 - 12);
});

// ---------------------------------------------------------------------------
// Défaut 17 : mort nettoyé (ni en feu ni étourdi), plus de « n'est plus étourdi », Éteindre refusé sur mort et égalité
// ---------------------------------------------------------------------------

test('défaut 17 · un mort n’est plus ni en feu ni étourdi, ne loggue plus « n’est plus étourdi », et garde sa cause de mort feu', () => {
  // Mort immédiate d'un participant en feu et étourdi : enFeu, etourdi, ablaze et stunned disparaissent, cause feu conservée.
  let s = avec(scene(['flam', 'bruno']), 'bruno', {
    pv: 12, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 15 }, etourdi: { jusqua: 2, duree: 1 }, marques: ['ablaze', 'stunned']
  });
  const r2 = R.commencerRound(s);
  assert.equal(R.participant(r2, 'bruno').etat, 'mort');
  assert.equal(R.participant(r2, 'bruno').enFeu, undefined);
  assert.equal(R.participant(r2, 'bruno').etourdi, undefined);
  assert.equal(R.participant(r2, 'bruno').marques.includes('ablaze'), false);
  assert.equal(R.participant(r2, 'bruno').marques.includes('stunned'), false);
  assert.deepEqual(causesDesMorts(s, r2), [['bruno', 'fire']], 'cause de mort par le feu conservée pour la carte');

  // Goule étourdie puis renvoyée : ni étourdie ni « n'est plus étourdi » aux rounds suivants.
  let g = scene(['flam', 'goule']);
  g = R.resoudreEnAttente(R.choisirEnAttente(R.attaquerMelee(aller(g, 'flam'), { attaquantId: 'flam', cibleId: 'goule', mode: 'sansReaction' }, des([20])), { dureeEtourd: 1 }), fournisseurStrict({ lancers: [1] }));
  assert.ok(R.participant(g, 'goule').etourdi);
  g = R.renvoyerCreature(g, { id: 'goule' });
  assert.equal(R.participant(g, 'goule').etourdi, undefined);
  assert.equal(R.participant(g, 'goule').marques.includes('stunned'), false);
  const g3 = R.commencerRound(R.commencerRound(g));
  assert.doesNotMatch(texte(g3), /n’est plus étourdi/);

  // Ancienne sauvegarde où un mort avait encore enFeu / etourdi : Éteindre refusé et pas de « n'est plus étourdi ».
  const vieuxMort = avec(scene(['flam', 'bruno']), 'bruno', { etat: 'mort', pv: 0, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 2 }, etourdi: { jusqua: 1, duree: 1 }, marques: ['ablaze', 'stunned'] });
  const refMort = R.eteindre(vieuxMort, { id: 'bruno' });
  assert.equal(refMort.journal.at(-1).type, 'erreur');
  const apresRounds = R.commencerRound(vieuxMort);
  assert.doesNotMatch(texte(apresRounds), /n’est plus étourdi/);

  // Éteindre refusé pendant une décision d'égalité.
  let eq = avec(scene(['alice', 'bruno']), 'bruno', { enFeu: { depuis: 1, armeId: 'lance-flammes', base: 2 }, marques: ['ablaze'] });
  eq = R.testOppose(eq, { aId: 'alice', aCompetence: 'Corps à corps', bId: 'bruno', bCompetence: 'Corps à corps' }, des([30, 30]));
  assert.ok(R.decisionEgalite(eq));
  const refEq = R.eteindre(eq, { id: 'bruno' });
  assert.equal(refEq.journal.at(-1).type, 'erreur');
  assert.ok(R.participant(refEq, 'bruno').enFeu);
});

// ---------------------------------------------------------------------------
// Défaut 18 : Sur place pas +50 DEX ; declencher garde/action/visée ; Cadence 2 note ; rayon+feu Chance vs CON
// ---------------------------------------------------------------------------

test('défaut 18 · engin « Sur place » sans +50 DEX ; declencher refuse inactif, consomme l’action et perd la visée', () => {
  // Mine antipersonnel (Sur place) avec armeFeuPrete: true -> pas de +50 DEX !
  const s = scene(['mineur', 'alice']);
  const entreeMineur = s.ordre.find(o => o.id === 'mineur');
  assert.equal(entreeMineur.dex, 55, 'pas de +50 DEX pour un engin « Sur place »');

  // declencher refuse auteur mort, inconscient ou étourdi.
  for (const patch of [{ etat: 'mort', pv: 0 }, { etat: 'inconscient', pv: 0 }, { etourdi: { jusqua: 3, duree: 2 } }]) {
    const refus = R.declencher(avec(s, 'alice', patch), { auteurId: 'alice', armeId: 'mine-antipersonnel' });
    assert.equal(refus.enAttente, null);
    assert.equal(refus.journal.at(-1).type, 'erreur');
  }

  // declencher consomme l'action (attaquesRound, agiRound) et fait perdre la visée.
  let s2 = aller(scene(['alice', 'bruno']), 'alice');
  s2 = avec(s2, 'alice', { vise: { round: 0 } });
  const dec = R.declencher(s2, { auteurId: 'alice', armeId: 'mine-antipersonnel' });
  assert.equal(dec.enAttente.type, 'explosion');
  assert.equal(R.participant(dec, 'alice').vise, null, 'visée perdue');
  assert.equal(R.participant(dec, 'alice').attaquesRound, 1, 'action consommée comme une attaque');
  assert.equal(R.participant(dec, 'alice').agiRound, dec.round);
});

// Lot 6 : la phrase « n’en joue qu’un par round » est remplacée (brief du lot 6) ; ces deux armes lourdes restent à un tir à la fois.
test('défaut 18 · Mortier 81 mm et Canon de marine (Cadence 2) ont une note disant que l’outil joue un tir à la fois', () => {
  for (const id of ['mortier-de-81-mm', 'canon-de-marine-5-pouces-anti-recul-monte-sur-un-navire']) {
    assert.match(ARMES_TABLE_XVII[id].notes, /Cadence 2.*un tir à la fois/i, id);
  }
});

test('défaut 18 · arme personnalisée rayon + feu : les d100 de CON et de Chance ne se confondent pas', () => {
  let s = R.tirer(aller(scene(['incendiaire', 'cora', 'alice', 'bruno']), 'incendiaire'), { tireurId: 'incendiaire', cibleId: 'cora', distance: 10 }, des([20]));
  // Cora (PJ, tranche 0 -> 8 dmg : blessure grave -> CON puis Chance), Alice (PJ, tranche 1 -> 4 dmg : pas grave -> Chance seule), Bruno (PNJ, tranche 0 -> 8 dmg : CON seule, feu d'office).
  s = R.choisirEnAttente(s, { zone: [{ id: 'cora', tranche: 0 }, { id: 'alice', tranche: 1 }, { id: 'bruno', tranche: 0 }] });
  const plan = planZone(s);
  const ev = evaluerZone(plan, { arme: 8 });
  assert.equal(ev.pret, true);
  assert.deepEqual(ev.jetsCON.map(j => j.id), ['cora', 'bruno'], 'seuls Cora et Bruno ont une blessure grave');
  assert.deepEqual(ev.jetsChance.map(j => j.id), ['cora', 'alice'], 'seules Cora et Alice (PJ) ont un test de Chance');
  assert.deepEqual(ev.jets.map(j => [j.id, j.type]), [['cora', 'con'], ['cora', 'chance'], ['alice', 'chance'], ['bruno', 'con']]);
  // Rejeu réel dans le moteur dans cet exact ordre : Cora CON (30 ok), Cora Chance (80 -> feu), Alice Chance (20 -> sauvée), Bruno CON (30 ok).
  const apres = R.resoudreEnAttente(s, fournisseurStrict({ d100: [30, 80, 20, 30], lancers: [8] }));
  assert.ok(R.participant(apres, 'cora').enFeu);
  assert.equal(R.participant(apres, 'alice').enFeu, undefined);
  assert.ok(R.participant(apres, 'bruno').enFeu);
});
