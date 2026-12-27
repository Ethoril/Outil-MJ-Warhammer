// Cthulhu 7e, lot 6 : tirs multiples, rafale et tir automatique (Manuel du Gardien p. 100-102, exemples p. 102, 103-104 et
// 105-106 ; p. 404-408 et 410). Tout est joué par la rencontre, dés saisis par le MJ (`fournisseurStrict`) : un dé que le moteur
// demande sans qu'il soit prévu fait échouer le test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { plafondSalve, ballesDeLaSalve, difficulteMontee, NIVEAU } from '../../../cthulhu/regles.js';
import { ajouterArme, ajouterProfil, normaliserArme } from '../../../cthulhu/profils.js';
import { reserveDeDepart, ARMES_DEPART, completerDepuisDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution, planAction, evaluerJetConBlessure } from '../../../cthulhu/saisie-des.js';
import { pouvoirsDeLaRencontre, attaqueDeLaRencontre } from '../../../cthulhu/projection-carte.js';
import { reconstruireReserve, verifierRencontre } from '../../../cthulhu/seance.js';

const carac = (extra = {}) => ({ FOR: 60, CON: 60, TAI: 60, DEX: 50, APP: 50, INT: 60, POU: 50, EDU: 60, ...extra });
let RESERVE = reserveDeDepart();
RESERVE = ajouterArme(RESERVE, { id: 'mitraillette-sans-panne', nom: 'Mitraillette sans panne', competence: 'Mitraillettes', des: '1D10', empalante: true, type: 'feu', portee: 20, capacite: 50, auto: true });
RESERVE = ajouterArme(RESERVE, { id: 'etourdisseur-auto', nom: 'Étourdisseur automatique', competence: 'Mitraillettes', des: '1D3', empalante: false, type: 'feu', portee: 20, capacite: 30, auto: true, etourdit: true });
const profils = [
  // Exemple p. 105-106 : gangster (DEX 50, Mitraillettes 40), Harvey (DEX 55, Esquive 27, PV 15), Rodger (DEX 70, PV 14), Cecil.
  { id: 'gangster', nom: 'Gangster', kind: 'PNJ', camp: 'ennemi', carac: carac({ DEX: 50, CON: 65, TAI: 65 }), competences: { Mitraillettes: 40, 'Corps à corps': 30, Esquive: 25 }, armeMelee: 'poing', armeTir: 'thompson' },
  { id: 'harvey', nom: 'Harvey', kind: 'PJ', chance: 50, carac: carac({ DEX: 55, CON: 70, TAI: 80 }), competences: { 'Corps à corps': 25, Esquive: 27, 'Armes de poing': 20 }, armeMelee: 'poing', armeTir: 'revolver-38' },
  { id: 'rodger', nom: 'Rodger', kind: 'PJ', chance: 50, carac: carac({ DEX: 70, CON: 70, TAI: 70 }), competences: { 'Corps à corps': 40, Esquive: 42, 'Armes de poing': 40 }, armeMelee: 'poing', armeTir: 'revolver-38' },
  { id: 'cecil', nom: 'Cecil', kind: 'PJ', chance: 50, carac: carac({ CON: 60, TAI: 60 }), competences: { 'Corps à corps': 25, Esquive: 30 }, armeMelee: 'poing' },
  // Exemple p. 102 : compétence 63.
  { id: 'tireur63', nom: 'Tireur à 63 %', kind: 'PNJ', camp: 'ennemi', carac: carac(), competences: { Mitraillettes: 63, Esquive: 30 }, armeMelee: 'poing', armeTir: 'mitraillette-sans-panne' },
  { id: 'soldat', nom: 'Soldat', kind: 'PJ', chance: 60, carac: carac({ FOR: 40, TAI: 40 }), competences: { Fusils: 55, Mitraillettes: 35, Lancer: 50, Mitrailleuses: 50, Esquive: 30 }, armeMelee: 'poing', armeTir: 'ak-47-ou-akm' },
  { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi', carac: carac({ CON: 100, TAI: 100 }), competences: { Esquive: 30, 'Corps à corps': 30 }, armeMelee: 'poing' }
];
for (const p of profils) RESERVE = ajouterProfil(RESERVE, p);

const scene = (ids, reserve = RESERVE) => R.commencerRound(R.composerRencontre(reserve, ids));
const textes = s => s.journal.map(j => j.texte).join('\n');
const erreurs = s => s.journal.filter(j => j.type === 'erreur').map(j => j.texte);
const pv = (s, id) => R.participant(s, id).pv;
const munitions = (s, id) => R.participant(s, id).munitions;
const regler = (s, id, changement) => ({ ...s, participants: s.participants.map(p => (p.id === id ? { ...p, ...changement } : p)) });
const avecArme = (s, id, armeId, mun = null) => ({ ...regler(s, id, { armeTir: armeId, munitions: mun ?? RESERVE.armes[armeId].capacite }), armes: { ...s.armes, [armeId]: RESERVE.armes[armeId] } });

/** Dés qui notent le nombre net de dés bonus (+) ou malus (−) demandé pour chaque d100. */
function desNotes(jets, lancers = []) {
  const nets = [];
  const f = fournisseurStrict({ d100: jets, lancers });
  return { nets, d100: net => { nets.push(net); return f.d100(net); }, lancer: e => f.lancer(e) };
}
/** Un test de la série : `jet` saisi ; rend l'état et le nombre net de dés demandé. */
function tir(s, tireurId, cibleId, jet, extra = {}) {
  const d = desNotes([jet]);
  const apres = R.tirer(s, { tireurId, cibleId, distance: 10, ...extra }, d);
  return { s: apres, net: d.nets[0] };
}
/** Résout le test en attente avec exactement les cases prédites (valeurs dans l'ordre des cases) et le CON s'il est prédit. */
function resoudre(s, valeurs = [], con = []) {
  const plan = planResolution(s);
  const champs = plan.touche ? plan.champsDegats.filter(c => c.cle !== 'etourdissement') : [];
  assert.equal(champs.length, valeurs.length, `cases de dégâts prédites : ${champs.map(c => c.libelle).join(' | ')}`);
  const saisies = Object.fromEntries(champs.map((c, i) => [c.cle, valeurs[i]]));
  if (plan.touche) assert.equal(evaluerJetConBlessure(plan, saisies).jetCON, con.length > 0, 'jet de CON prédit');
  return { plan, s: R.resoudreEnAttente(s, fournisseurStrict({ d100: con, lancers: valeurs })) };
}

// ---------------------------------------------------------------------------
// Règles pures
// ---------------------------------------------------------------------------

test('règles : plafond de salve (÷ 10, jamais sous 3), crans de difficulté, balles qui touchent et qui empalent (p. 101-102)', () => {
  assert.deepEqual([plafondSalve(47), plafondSalve(63), plafondSalve(25), plafondSalve(40)], [4, 6, 3, 4]);
  assert.deepEqual([difficulteMontee('ordinaire', 1), difficulteMontee('majeure', 1), difficulteMontee('extreme', 1), difficulteMontee('critique', 1), difficulteMontee('ordinaire', 0)],
    ['majeure', 'extreme', 'critique', null, 'ordinaire']);
  assert.deepEqual(ballesDeLaSalve({ balles: 4, niveau: NIVEAU.ORDINAIRE, difficulte: 'ordinaire' }), { touchent: 2, empalent: 0 });
  assert.deepEqual(ballesDeLaSalve({ balles: 3, niveau: NIVEAU.MAJEURE, difficulte: 'ordinaire' }), { touchent: 1, empalent: 0 });
  assert.deepEqual(ballesDeLaSalve({ balles: 1, niveau: NIVEAU.ORDINAIRE, difficulte: 'ordinaire' }), { touchent: 1, empalent: 0 }, 'une au moins');
  assert.deepEqual(ballesDeLaSalve({ balles: 4, niveau: NIVEAU.EXTREME, difficulte: 'ordinaire' }), { touchent: 4, empalent: 2 });
  assert.deepEqual(ballesDeLaSalve({ balles: 3, niveau: NIVEAU.EXTREME, difficulte: 'majeure' }), { touchent: 3, empalent: 1 });
  assert.deepEqual(ballesDeLaSalve({ balles: 4, niveau: NIVEAU.MAJEURE, difficulte: 'majeure' }), { touchent: 2, empalent: 0 }, 'exemple p. 106 : 12 à difficulté majeure');
  assert.deepEqual(ballesDeLaSalve({ balles: 4, niveau: NIVEAU.EXTREME, difficulte: 'extreme' }), { touchent: 4, empalent: 0 }, 'difficulté extrême : empalement sur critique seulement');
  assert.deepEqual(ballesDeLaSalve({ balles: 4, niveau: NIVEAU.CRITIQUE, difficulte: 'extreme' }), { touchent: 4, empalent: 2 });
  assert.deepEqual(ballesDeLaSalve({ balles: 4, niveau: NIVEAU.ECHEC, difficulte: 'ordinaire' }), { touchent: 0, empalent: 0 });
});

// ---------------------------------------------------------------------------
// Exemple du livre p. 105-106, rejoué par la rencontre
// ---------------------------------------------------------------------------

test('exemple p. 105-106, round 1 : 12 balles sur trois cibles à 3 m, 6 perdues, 18 en moins ; Cecil prend 4 balles dont 2 empalent (45 points)', () => {
  let s = regler(scene(['gangster', 'harvey', 'cecil', 'rodger']), 'gangster', { munitions: 50 });
  assert.equal(planAction(s, R.annoncerTirs, { tireurId: 'gangster', mode: 'auto', balles: 12 }).d100, 0, 'annoncer ne jette aucun dé');
  s = R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 12 });
  assert.deepEqual(erreurs(s), []);
  assert.equal(munitions(s, 'gangster'), 50, 'rien n’est retiré à l’annonce');
  assert.equal(R.participant(s, 'gangster').attaquesRound, 1, 'une seule attaque comptée');
  assert.equal(s.serieTir.mode, 'auto');
  // Harvey plonge à couvert : 1 dé malus ; 33 et 43 → 43, raté.
  assert.deepEqual(planAction(s, R.tirer, { tireurId: 'gangster', cibleId: 'harvey', distance: 10, balles: 4, plonge: true }).nets, [-1]);
  let t = tir(s, 'gangster', 'harvey', 43, { balles: 4, plonge: true });
  assert.equal(t.net, -1);
  assert.deepEqual(t.s.enAttente.salve, { balles: 4 });
  assert.equal(t.s.enAttente.serie, true);
  s = resoudre(t.s).s;
  assert.equal(R.participant(s, 'gangster').attaquesRound, 1, 'les tests suivants ne comptent pas d’attaque');
  // Cecil, à 3 m de Harvey : 3 balles perdues ; deuxième test, 1 dé malus ; 04 → réussite extrême (40/5 = 8).
  t = tir(s, 'gangster', 'cecil', 4, { balles: 4, metres: 3 });
  assert.equal(t.net, -1);
  assert.equal(t.s.enAttente.attaque.niveau, NIVEAU.EXTREME);
  const plan = planResolution(t.s);
  assert.deepEqual(plan.champsDegats.map(c => c.libelle), ['Balle 1, empale (1D10+2)', 'Balle 2, empale (1D10+2)', 'Balle 3 (1D10+2)', 'Balle 4 (1D10+2)']);
  assert.deepEqual(plan.salve, { balles: 4, touchent: 4, empalent: 2 });
  // Deux fois 12 + 1D10+2 (4 et 4), deux fois 1D10+2 (6 et 7) : 45, Cecil est tué sur le coup.
  const avantCecil = t.s;
  s = resoudre(t.s, [4, 4, 6, 7]).s;
  assert.match(textes(s), /= 45\./);
  assert.equal(R.participant(s, 'cecil').etat, 'mort');
  // Un seul `derniereAttaque` par salve : un seul dessin, aucun envoi de plus.
  assert.deepEqual(['attackerId', 'targetId', 'outcome', 'impale'].map(k => attaqueDeLaRencontre(avantCecil, s)[k]), ['gangster', 'cecil', 'hit', true]);
  assert.equal(pouvoirsDeLaRencontre(avantCecil, s).filter(d => d.type === 'fx.attack').length, 0);
  // Rodger, à 3 m de Cecil : troisième test, deux dés malus ; raté.
  t = tir(s, 'gangster', 'rodger', 80, { balles: 4, metres: 3 });
  assert.equal(t.net, -2);
  s = resoudre(t.s).s;
  assert.equal(munitions(s, 'gangster'), 32, '12 tirées + 6 perdues = 18 en moins');
  assert.equal(s.serieTir ?? null, null, 'toutes les balles annoncées sont parties : la série est finie');
});

test('exemple p. 106, round 2 : 16 balles, 10 perdues, 26 en moins ; difficulté majeure puis extrême ; maladresse et panne : l’arme s’enraye', () => {
  let s = regler(scene(['gangster', 'harvey', 'rodger']), 'gangster', { munitions: 32 });
  s = R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 16 });
  let t = tir(s, 'gangster', 'rodger', 87, { balles: 4 });
  assert.equal(t.net, 0);
  s = resoudre(t.s).s;
  t = tir(s, 'gangster', 'rodger', 92, { balles: 4 });
  assert.equal(t.net, -1);
  s = resoudre(t.s).s;
  // Harvey, à 10 m : 10 balles perdues ; deux dés malus de la série + le couvert partiel = trois : deux dés et difficulté majeure.
  t = tir(s, 'gangster', 'harvey', 12, { balles: 4, metres: 10, couvert: true });
  assert.equal(t.net, -2);
  assert.equal(t.s.enAttente.attaque.difficulte, 'majeure');
  assert.equal(t.s.enAttente.attaque.reussi, true);
  s = resoudre(t.s, [3, 3]).s;
  assert.equal(pv(s, 'harvey'), 9, 'deux balles touchent : 6 points');
  // Quatrième salve : difficulté extrême ; 98 = maladresse et panne (seuil 96) : le Gardien choisit la panne, l'arme s'enraye.
  t = tir(s, 'gangster', 'harvey', 98, { balles: 4, couvert: true });
  assert.equal(t.net, -2);
  assert.equal(t.s.enAttente.attaque.difficulte, 'extreme');
  assert.equal(t.s.enAttente.panne, true);
  assert.equal(t.s.enAttente.tresLonguePortee, true);
  s = R.choisirEnAttente(t.s, { choixPanne: 'panne', choixMecanisme: 'levier' });
  s = R.resoudreEnAttente(s, fournisseurStrict());
  assert.ok(R.participant(s, 'gangster').armesEnrayees.includes('thompson'));
  assert.equal(munitions(s, 'gangster'), 6, '26 balles en moins : il en reste 6');
  assert.equal(pv(s, 'harvey'), 9);
  assert.equal(s.serieTir ?? null, null);
});

test('exemple p. 102 : compétence 63, salves de 6 ; quatrième salve à deux dés malus et difficulté majeure', () => {
  let s = scene(['tireur63', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'tireur63', mode: 'auto', balles: 24 });
  assert.match(textes(R.tirer(s, { tireurId: 'tireur63', cibleId: 'cible', distance: 10, balles: 7 }, fournisseurStrict({ d100: [90] }))), /6 balles au plus|plafond/);
  const nets = [], difficultes = [];
  for (let i = 0; i < 4; i++) {
    const t = tir(s, 'tireur63', 'cible', 90, { balles: 6 });
    nets.push(t.net); difficultes.push(t.s.enAttente.attaque.difficulte);
    s = resoudre(t.s).s;
  }
  assert.deepEqual(nets, [0, -1, -2, -2]);
  assert.deepEqual(difficultes, ['ordinaire', 'ordinaire', 'ordinaire', 'majeure']);
  assert.equal(munitions(s, 'tireur63'), 26);
  // Variante du livre : douze balles en trois salves de quatre sur trois cibles.
  let v = scene(['tireur63', 'cible', 'harvey', 'rodger']);
  v = R.annoncerTirs(v, { tireurId: 'tireur63', mode: 'auto', balles: 12 });
  const n2 = [];
  for (const [cible, metres] of [['cible', undefined], ['harvey', 0], ['rodger', 0]]) {
    const t = tir(v, 'tireur63', cible, 90, { balles: 4, metres });
    assert.deepEqual(erreurs(t.s), [], cible);
    n2.push(t.net); v = resoudre(t.s).s;
  }
  assert.deepEqual(n2, [0, -1, -2]);
});

// ---------------------------------------------------------------------------
// Dégâts d'une salve
// ---------------------------------------------------------------------------

test('salve : la blessure grave se juge sur le total des balles, un seul jet de CON (p. 119 : « en une seule attaque »)', () => {
  // Cible de 20 PV : deux balles de 6 font 12, au moins la moitié ; aucune seule ne le ferait.
  let s = scene(['tireur63', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'tireur63', mode: 'auto', balles: 4 });
  const t = tir(s, 'tireur63', 'cible', 30, { balles: 4 });
  assert.deepEqual(planResolution(t.s).salve, { balles: 4, touchent: 2, empalent: 0 });
  const r = resoudre(t.s, [6, 6], [90]);
  assert.equal(pv(r.s, 'cible'), 8);
  assert.match(textes(r.s), /BLESSURE GRAVE/);
  assert.equal(r.s.derniereAttaque.grave, true);
  assert.equal(r.s.journal.filter(j => /CON \(blessure grave\)/.test(j.texte)).length, 1);
});

test('salve : l’armure se retire à chaque balle ; une ligne par balle, puis le total', () => {
  // Maigre bête de la nuit : protection 2, 12 PV.
  let s = scene(['tireur63', 'maigre-bete-de-la-nuit']);
  s = R.annoncerTirs(s, { tireurId: 'tireur63', mode: 'auto', balles: 4 });
  const t = tir(s, 'tireur63', 'maigre-bete-de-la-nuit', 30, { balles: 4 });
  const r = resoudre(t.s, [4, 5]);
  assert.equal(pv(r.s, 'maigre-bete-de-la-nuit'), 7, '(4 − 2) + (5 − 2)');
  const lignes = r.s.journal.filter(j => j.type === 'degats').map(j => j.texte);
  assert.equal(lignes.length, 3, lignes.join('\n'));
  assert.match(lignes[0], /Balle 1.*armure 2.*= 2\./);
  assert.match(lignes[2], /2 balles.*= 5\./);
});

test('salve : l’Immunisation s’use balle par balle (p. 240)', () => {
  let s = regler(scene(['tireur63', 'cible']), 'cible', { immunisation: { points: 5 } });
  s = R.annoncerTirs(s, { tireurId: 'tireur63', mode: 'auto', balles: 4 });
  const r = resoudre(tir(s, 'tireur63', 'cible', 30, { balles: 4 }).s, [4, 4]);
  assert.equal(pv(r.s, 'cible'), 17, '4 absorbés, puis 1 : 0 + 3');
  assert.equal(R.participant(r.s, 'cible').immunisation, undefined, 'épuisée');
});

test('salve : maladresse en tirant dans la mêlée, l’allié prend une balle aux dégâts ordinaires (p. 101)', () => {
  let s = scene(['tireur63', 'cible', 'harvey', 'rodger']);
  s = regler(s, 'harvey', { camp: 'ennemi', chance: 10 });
  s = R.annoncerTirs(s, { tireurId: 'tireur63', mode: 'auto', balles: 6 });
  const t = tir(s, 'tireur63', 'cible', 100, { balles: 6, dansMelee: true });
  const allie = t.s.enAttente.allieTouche;
  assert.equal(allie, 'harvey', 'l’allié du tireur de plus basse Chance');
  const plan = planResolution(t.s);
  assert.equal(plan.salve, undefined);
  assert.deepEqual(plan.champsDegats.map(c => c.cle), ['arme']);
  const r = R.resoudreEnAttente(t.s, fournisseurStrict({ lancers: [3] }));
  assert.equal(pv(r, allie), R.participant(t.s, allie).pv - 3);
});

test('salve : « Étourd. » une seule fois par salve', () => {
  let s = avecArme(scene(['tireur63', 'cible']), 'tireur63', 'etourdisseur-auto');
  s = R.annoncerTirs(s, { tireurId: 'tireur63', mode: 'auto', balles: 4 });
  const t = tir(s, 'tireur63', 'cible', 30, { balles: 4 });
  const plan = planResolution(t.s);
  assert.equal(plan.champsDegats.filter(c => c.cle === 'etourdissement').length, 1);
  const r = R.resoudreEnAttente(t.s, fournisseurStrict({ lancers: [2, 2, 3] }));
  assert.equal(r.journal.filter(j => /étourdi par/.test(j.texte)).length, 1);
});

// ---------------------------------------------------------------------------
// Pannes, Chance, cibles, salves courtes
// ---------------------------------------------------------------------------

test('enrayement en cours de série : la salve en panne est décomptée, la série s’arrête, le journal dit les balles restantes', () => {
  let s = regler(scene(['gangster', 'cible']), 'gangster', { munitions: 20 });
  s = R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 12 });
  const t = tir(s, 'gangster', 'cible', 97, { balles: 4 });
  assert.equal(t.s.enAttente.panne, true);
  // 97 est aussi une maladresse (compétence 40) : le Gardien choisit la panne, puis l'enrayement.
  s = R.resoudreEnAttente(R.choisirEnAttente(t.s, { choixPanne: 'panne', choixMecanisme: 'levier' }), fournisseurStrict());
  assert.equal(munitions(s, 'gangster'), 16);
  assert.equal(s.serieTir ?? null, null);
  assert.match(textes(s), /8 balles? annoncées? non tirées?.*restent au chargeur/);
  assert.match(erreurs(tir(s, 'gangster', 'cible', 10, { balles: 4 }).s).join('\n'), /enrayée/);
});

test('cartouche défectueuse : la série continue, avec ses dés malus', () => {
  // Revolver .38 : panne à 100, cartouche défectueuse (p. 102) ; trois tirs annoncés.
  let s = scene(['rodger', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'rodger', mode: 'multiple', balles: 3 });
  let t = tir(s, 'rodger', 'cible', 100);
  assert.equal(t.net, -1);
  // 100 est aussi une maladresse (compétence 40) : le Gardien choisit la panne (p. 102).
  s = R.resoudreEnAttente(R.choisirEnAttente(t.s, { choixPanne: 'panne' }), fournisseurStrict());
  assert.match(textes(s), /cartouche défectueuse/);
  assert.ok(s.serieTir, 'la série continue');
  t = tir(s, 'rodger', 'cible', 90);
  assert.equal(t.net, -1);
  assert.deepEqual(erreurs(t.s), []);
  assert.equal(munitions(t.s, 'rodger'), 6);
});

test('changement de cible en automatique : mètres exigés, balles perdues retirées hors salve ; refus si salve + pertes dépassent le chargeur', () => {
  let s = regler(scene(['tireur63', 'cible', 'harvey']), 'tireur63', { munitions: 14 });
  s = R.annoncerTirs(s, { tireurId: 'tireur63', mode: 'auto', balles: 12 });
  s = resoudre(tir(s, 'tireur63', 'cible', 90, { balles: 6 }).s).s;
  assert.match(erreurs(tir(s, 'tireur63', 'harvey', 90, { balles: 6 }).s).join('\n'), /mètres/);
  assert.match(erreurs(tir(s, 'tireur63', 'harvey', 90, { balles: 6, metres: 3 }).s).join('\n'), /munitions|chargeur/);
  const t = tir(s, 'tireur63', 'harvey', 90, { balles: 6, metres: 2 });
  assert.deepEqual(erreurs(t.s), []);
  assert.equal(munitions(t.s, 'tireur63'), 0);
  assert.equal(t.net, -1, 'les balles perdues ne comptent pas dans les dés malus');
});

test('salve de moins de 3 balles : permise pour les dernières balles annoncées, refusée au milieu', () => {
  let s = scene(['gangster', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 5 });
  assert.match(erreurs(tir(s, 'gangster', 'cible', 90, { balles: 2 }).s).join('\n'), /3 balles/);
  s = resoudre(tir(s, 'gangster', 'cible', 90, { balles: 4 }).s).s;
  const t = tir(s, 'gangster', 'cible', 90, { balles: 1 });
  assert.deepEqual(erreurs(t.s), []);
  assert.deepEqual(t.s.enAttente.salve, { balles: 1 });
  assert.equal(resoudre(t.s).s.serieTir ?? null, null);
});

test('refus : annonce hors bornes, arme sans ce mode, tir simple d’une arme automatique seulement, autre action pendant la série', () => {
  const s = scene(['gangster', 'rodger', 'soldat', 'cible']);
  assert.match(erreurs(R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 21 })).join('\n'), /munitions|chargeur/);
  assert.match(erreurs(R.annoncerTirs(s, { tireurId: 'gangster', mode: 'rafale' })).join('\n'), /rafale/);
  assert.match(erreurs(R.annoncerTirs(s, { tireurId: 'rodger', mode: 'multiple', balles: 4 })).join('\n'), /3/);
  assert.match(erreurs(R.annoncerTirs(s, { tireurId: 'rodger', mode: 'auto', balles: 4 })).join('\n'), /automatique/);
  const vise = R.annoncerTirs(regler(s, 'rodger', { vise: { round: s.round } }), { tireurId: 'rodger', mode: 'multiple', balles: 2 });
  assert.match(erreurs(vise).join('\n'), /viser/);
  // Minigun : automatique seulement.
  const mini = avecArme(s, 'soldat', 'minigun');
  assert.match(erreurs(R.tirer(mini, { tireurId: 'soldat', cibleId: 'cible', distance: 10 }, fournisseurStrict({ d100: [50] }))).join('\n'), /automatique/);
  // Pendant une série : autre action refusée, tir dans la foulée refusé, nouvelle annonce refusée.
  const serie = R.annoncerTirs(s, { tireurId: 'rodger', mode: 'multiple', balles: 2 });
  assert.match(erreurs(R.viser(serie, { id: 'rodger' })).join('\n'), /série/);
  assert.match(erreurs(R.attaquerMelee(serie, { attaquantId: 'rodger', cibleId: 'cible', mode: 'sansReaction' }, fournisseurStrict({ d100: [50] }))).join('\n'), /série/);
  assert.match(erreurs(R.recharger(serie, { id: 'rodger' })).join('\n'), /série/);
  assert.match(erreurs(R.annoncerTirs(serie, { tireurId: 'rodger', mode: 'multiple', balles: 2 })).join('\n'), /série/);
  assert.match(erreurs(tir(serie, 'rodger', 'cible', 50, { foulee: true }).s).join('\n'), /série/);
});

test('Minigun : sans support, une carrure de 2 au moins (note 9, p. 408) : alerte au journal, pas de refus', () => {
  const s = avecArme(scene(['soldat', 'cible']), 'soldat', 'minigun', 100);
  const a = R.annoncerTirs(s, { tireurId: 'soldat', mode: 'auto', balles: 10 });
  assert.ok(a.serieTir);
  assert.ok(a.journal.some(j => j.type === 'alerte' && /carrure/.test(j.texte) && /note 9/.test(j.texte)));
});

test('Chance : refusée sur une salve en panne, permise sur un test raté', () => {
  let s = avecArme(scene(['soldat', 'cible']), 'soldat', 'thompson');
  // Mitraillettes 35 : salves de 3 au plus.
  s = R.annoncerTirs(s, { tireurId: 'soldat', mode: 'auto', balles: 6 });
  const panne = tir(s, 'soldat', 'cible', 97, { balles: 3 }).s;
  assert.equal(panne.enAttente.panne, true);
  assert.equal(R.coutChance(panne, 'attaque'), null);
  assert.match(textes(R.depenserChanceEnAttente(panne, { role: 'attaque' })), /panne/);
  const rate = tir(s, 'soldat', 'cible', 40, { balles: 3 }).s;
  assert.equal(rate.enAttente.attaque.reussi, false);
  assert.equal(R.coutChance(rate, 'attaque'), 5);
  const apres = R.depenserChanceEnAttente(rate, { role: 'attaque' });
  assert.equal(apres.enAttente.attaque.reussi, true);
  assert.equal(R.participant(apres, 'soldat').chance, 55);
});

// ---------------------------------------------------------------------------
// Coup par coup, rafale, compétences
// ---------------------------------------------------------------------------

test('armes de poing, trois tirs (p. 103-104) : le dé bonus du bout portant s’annule avec le malus ; une seule attaque comptée', () => {
  // Harvey : DEX 55, bout portant jusqu'à 5,5 m.
  let s = scene(['harvey', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'harvey', mode: 'multiple', balles: 3 });
  const nets = [];
  for (const jet of [18, 27, 92]) {
    const t = tir(s, 'harvey', 'cible', jet, { distance: 3 });
    nets.push(t.net);
    s = t.s.enAttente.attaque.reussi ? resoudre(t.s, [5]).s : resoudre(t.s).s;
  }
  assert.deepEqual(nets, [0, 0, 0]);
  assert.equal(R.participant(s, 'harvey').attaquesRound, 1);
  assert.equal(munitions(s, 'harvey'), 5);
  assert.equal(s.serieTir ?? null, null);
  // Un tir simple, lui, n'a pas de malus : rien ne change sans annonce.
  assert.deepEqual(planAction(scene(['harvey', 'cible']), R.tirer, { tireurId: 'harvey', cibleId: 'cible', distance: 3 }).nets, [1]);
});

test('shuriken (cadence 2) : deux attaques dans le round sans dé malus ; fusil de chasse semi-automatique de même', () => {
  assert.deepEqual([ARMES_DEPART.shuriken.tirsMax, ARMES_DEPART.shuriken.tirsSansMalus], [2, true]);
  assert.deepEqual([ARMES_DEPART['calibre-12-semi-auto'].tirsMax, ARMES_DEPART['calibre-12-semi-auto'].tirsSansMalus], [2, true]);
  let s = avecArme(scene(['soldat', 'cible']), 'soldat', 'shuriken');
  s = R.annoncerTirs(s, { tireurId: 'soldat', mode: 'multiple', balles: 2 });
  assert.deepEqual(erreurs(s), []);
  const t1 = tir(s, 'soldat', 'cible', 90);
  s = resoudre(t1.s).s;
  const t2 = tir(s, 'soldat', 'cible', 90);
  assert.deepEqual([t1.net, t2.net], [0, 0]);
  assert.equal(t1.s.enAttente.attaque.competence, 'Lancer');
});

test('fusil d’assaut : Fusils au coup par coup, Mitraillettes en rafale de trois (note 8, p. 408) ; une rafale = un seul test', () => {
  const ak = ARMES_DEPART['ak-47-ou-akm'];
  assert.deepEqual([ak.tirsMax, ak.rafale, ak.auto, ak.competenceAuto], [2, 3, true, 'Mitraillettes']);
  let s = scene(['soldat', 'cible']);
  let c = R.annoncerTirs(s, { tireurId: 'soldat', mode: 'multiple', balles: 2 });
  assert.equal(tir(c, 'soldat', 'cible', 90).s.enAttente.attaque.competence, 'Fusils');
  c = R.annoncerTirs(s, { tireurId: 'soldat', mode: 'rafale' });
  assert.deepEqual(erreurs(c), []);
  const t = tir(c, 'soldat', 'cible', 30);
  assert.equal(t.s.enAttente.attaque.competence, 'Mitraillettes');
  assert.equal(t.s.enAttente.attaque.valeur, 35);
  assert.deepEqual(t.s.enAttente.salve, { balles: 3 });
  assert.equal(munitions(t.s, 'soldat'), 27);
  const r = resoudre(t.s, [7]);
  assert.equal(r.s.serieTir ?? null, null, 'une rafale correspond à une seule salve (p. 410)');
});

test('visée : en automatique, le dé bonus reste tant que la cible ne change pas ; au coup par coup, première balle seulement', () => {
  const base = scene(['tireur63', 'cible', 'harvey', 'rodger']);
  let s = R.annoncerTirs(regler(base, 'tireur63', { vise: { round: base.round - 1 } }), { tireurId: 'tireur63', mode: 'auto', balles: 18 });
  const nets = [];
  for (const [cible, metres] of [['cible'], ['cible'], ['harvey', 1]]) {
    const t = tir(s, 'tireur63', cible, 90, { balles: 4, metres });
    nets.push(t.net); s = resoudre(t.s).s;
  }
  assert.deepEqual(nets, [1, 0, -2], 'visée +1 ; puis +1 −1 ; nouvelle cible : visée perdue, −2');
  let m = R.annoncerTirs(regler(base, 'rodger', { vise: { round: base.round - 1 } }), { tireurId: 'rodger', mode: 'multiple', balles: 2 });
  const n2 = [];
  for (let i = 0; i < 2; i++) { const t = tir(m, 'rodger', 'cible', 90); n2.push(t.net); m = resoudre(t.s).s; }
  assert.deepEqual(n2, [0, -1]);
});

// ---------------------------------------------------------------------------
// Fin de série, arrêt, sauvegarde
// ---------------------------------------------------------------------------

test('fin du tour ou arrêt par le MJ : la série s’arrête, les balles restantes restent au chargeur (livre muet)', () => {
  let s = scene(['gangster', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 12 });
  s = resoudre(tir(s, 'gangster', 'cible', 90, { balles: 4 }).s).s;
  const arret = R.arreterTirs(s);
  assert.equal(arret.serieTir ?? null, null);
  assert.match(textes(arret), /8 balles annoncées non tirées/);
  assert.match(textes(arret), /livre/);
  assert.equal(munitions(arret, 'gangster'), 16);
  const fin = R.passerTour(s);
  assert.equal(fin.serieTir ?? null, null);
  assert.match(textes(fin), /8 balles annoncées non tirées/);
  // Après l'arrêt, le tireur peut faire autre chose.
  assert.deepEqual(erreurs(R.recharger(arret, { id: 'gangster' })), []);
});

test('une rencontre enregistrée avec une série en cours se recharge et se poursuit ; sans série, rien ne change', () => {
  let s = scene(['gangster', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 8 });
  s = resoudre(tir(s, 'gangster', 'cible', 90, { balles: 4 }).s).s;
  const relue = verifierRencontre(JSON.parse(JSON.stringify(s)));
  const t = tir(relue, 'gangster', 'cible', 90, { balles: 4 });
  assert.equal(t.net, -1);
  assert.equal(resoudre(t.s).s.serieTir ?? null, null);
  const vieille = JSON.parse(JSON.stringify(scene(['gangster', 'cible'])));
  delete vieille.serieTir;
  const simple = tir(vieille, 'gangster', 'cible', 30);
  assert.equal(simple.net, 0);
  assert.equal(simple.s.enAttente.salve, undefined);
  assert.equal(munitions(simple.s, 'gangster'), 19);
});

// ---------------------------------------------------------------------------
// Données : champs d'arme, armes de départ, complétion
// ---------------------------------------------------------------------------

test('arme : nouveaux champs relus, valeurs hors bornes vides ; armes de poing de départ à trois tirs (p. 405-406)', () => {
  const a = normaliserArme({ id: 'x', nom: 'X', competence: 'Fusils', des: '1D6', type: 'feu', portee: 10, capacite: 5,
    tirsMax: 1, rafale: 4, auto: 'oui', autoSeul: true, competenceAuto: '  ', carrureMinSansSupport: 'deux' });
  assert.deepEqual([a.tirsMax, a.rafale, a.auto, a.autoSeul, a.competenceAuto, a.carrureMinSansSupport], [null, null, false, false, null, null]);
  const b = normaliserArme({ id: 'y', nom: 'Y', competence: 'Mitrailleuses', des: '1D6', type: 'feu', portee: 10, capacite: 5,
    tirsMax: 3, tirsSansMalus: true, rafale: 2, auto: true, autoSeul: true, competenceAuto: 'Mitraillettes', carrureMinSansSupport: 2 });
  assert.deepEqual([b.tirsMax, b.tirsSansMalus, b.rafale, b.auto, b.autoSeul, b.competenceAuto, b.carrureMinSansSupport], [3, true, 2, true, true, 'Mitraillettes', 2]);
  for (const id of ['revolver-32', 'revolver-38', 'automatique-45']) assert.equal(ARMES_DEPART[id].tirsMax, 3, id);
  // Réserve enregistrée avant le lot 6 : les copies reçoivent les nouveaux champs ; une valeur du MJ reste la sienne.
  const brute = JSON.parse(JSON.stringify(reserveDeDepart()));
  for (const a2 of Object.values(brute.armes)) for (const c of ['tirsMax', 'tirsSansMalus', 'rafale', 'auto', 'autoSeul', 'competenceAuto', 'carrureMinSansSupport']) delete a2[c];
  brute.armes['revolver-32'].tirsMax = null;
  delete brute.armes.minigun;
  brute.armesProposees = brute.armesProposees.filter(id => id !== 'minigun');
  const relue = reconstruireReserve(brute);
  assert.equal(relue.armes['revolver-38'].tirsMax, 3);
  assert.equal(relue.armes['revolver-32'].tirsMax, null, 'vidée par le MJ');
  assert.ok(completerDepuisDepart(brute).armes.minigun, 'les automatiques entrent au catalogue');
});

test('automatique : annonce de moins de 3 balles refusée, sauf s’il n’en reste pas 3 au chargeur (p. 101 et 410)', () => {
  const s = avecArme(scene(['soldat', 'cible']), 'soldat', 'mitraillette-sans-panne', 20);
  const refus = R.annoncerTirs(s, { tireurId: 'soldat', mode: 'auto', balles: 2 });
  assert.equal(refus.serieTir, undefined);
  assert.match(erreurs(refus).at(-1), /au moins 3 balles/);
  const vide = R.annoncerTirs(regler(s, 'soldat', { munitions: 2 }), { tireurId: 'soldat', mode: 'auto', balles: 2 });
  assert.equal(vide.serieTir.annoncees, 2);
});

test('un nouveau round commencé pendant une série l’arrête', () => {
  const s = R.annoncerTirs(avecArme(scene(['soldat', 'cible']), 'soldat', 'mitraillette-sans-panne', 20), { tireurId: 'soldat', mode: 'auto', balles: 6 });
  assert.equal(s.serieTir.annoncees, 6);
  const suivant = R.commencerRound(s);
  assert.equal(suivant.serieTir, undefined);
  assert.match(textes(suivant), /terminée \(fin du round\)/);
});

// ---------------------------------------------------------------------------
// Contrôle indépendant du lot 6 (27/12/2026)
// ---------------------------------------------------------------------------

test('contrôle · tireur renvoyé en pleine série : la série finit avec lui, le suivant peut annoncer la sienne', () => {
  let r = ajouterProfil(RESERVE, { id: 'monstre', nom: 'Créature armée', kind: 'CREATURE', camp: 'ennemi', carac: carac({ DEX: 95 }), competences: { Mitraillettes: 40, Esquive: 20 }, armeMelee: 'poing', armeTir: 'thompson' });
  let s = scene(['monstre', 'gangster', 'cible'], r);
  s = R.annoncerTirs(s, { tireurId: 'monstre', mode: 'auto', balles: 10 });
  s = resoudre(tir(s, 'monstre', 'cible', 90, { balles: 4 }).s).s;
  assert.ok(s.serieTir);
  // Le renvoi d'un autre que le tireur ne touche pas à sa série.
  const autre = R.renvoyerCreature({ ...s, participants: s.participants.map(p => (p.id === 'cible' ? { ...p, kind: 'CREATURE' } : p)) }, { id: 'cible' });
  assert.equal(autre.serieTir?.tireurId, 'monstre');
  s = R.renvoyerCreature(s, { id: 'monstre' });
  assert.equal(s.serieTir ?? null, null);
  assert.match(textes(s), /Série de tirs de Créature armée terminée/);
  const suivant = R.annoncerTirs(s, { tireurId: R.acteurCourant(s).id, mode: 'auto', balles: 6 });
  assert.deepEqual(erreurs(suivant), []);
  assert.equal(suivant.serieTir.tireurId, 'gangster');
});

test('contrôle · dernier test de la série abandonné : la série finit ; tireur hors d’état d’agir après un test : elle finit aussi', () => {
  let s = scene(['gangster', 'cible']);
  s = R.annoncerTirs(s, { tireurId: 'gangster', mode: 'auto', balles: 4 });
  s = R.annulerEnAttente(tir(s, 'gangster', 'cible', 90, { balles: 4 }).s);
  assert.equal(s.serieTir ?? null, null);
  let h = R.annoncerTirs(scene(['gangster', 'cible']), { tireurId: 'gangster', mode: 'auto', balles: 12 });
  h = tir(h, 'gangster', 'cible', 90, { balles: 4 }).s;
  h = R.annulerEnAttente(regler(h, 'gangster', { etat: 'inconscient' }));
  assert.equal(h.serieTir ?? null, null);
  assert.match(textes(h), /ne peut plus agir/);
});

test('contrôle · une arme du MJ au nom, à l’identifiant et à la catégorie du tableau reste comme il l’a écrite', () => {
  const brute = { profils: [], armesProposees: [], armes: {
    m4: { id: 'm4', nom: 'M4', competence: 'Fusils', des: '2D6', empalante: true, type: 'feu', portee: 90, capacite: 30, categorie: 'Fusils d’assaut' },
    thompson: { id: 'thompson', nom: 'Thompson', competence: 'Mitraillettes', des: '1D10+2', type: 'feu', portee: 20, capacite: 30, categorie: 'Mitraillettes' } } };
  const relue = completerDepuisDepart(brute);
  assert.deepEqual(relue.armes.m4, brute.armes.m4);
  assert.deepEqual(relue.armes.thompson, brute.armes.thompson);
});

test('contrôle · Barrett modèle 82 : « Fusils » sans renvoi (8), cadence 1 : ni rafale ni sélecteur (p. 407)', () => {
  const barrett = ARMES_DEPART['barrett-modele-82'];
  assert.deepEqual(R.modesDeSerie(barrett), []);
  assert.equal(barrett.competenceAuto ?? null, null);
  assert.doesNotMatch(barrett.notes, /Sélecteur|rafale/);
  for (const id of ['m4', 'beretta-m70-90', 'fn-fal']) assert.equal(ARMES_DEPART[id].rafale, 3, id);
});

test('contrôle · allié touché par une salve : le journal dit que l’outil n’en compte qu’une balle, panne ou non ; un tir simple n’en parle pas', () => {
  const PHRASE = /une seule balle de la salve.*le livre ne dit pas/;
  const melee = tireurId => regler(scene([tireurId, 'cible', 'harvey']), 'harvey', { camp: 'ennemi', chance: 10 });
  const salve = (tireurId, jet) => tir(R.annoncerTirs(melee(tireurId), { tireurId, mode: 'auto', balles: 4 }), tireurId, 'cible', jet, { balles: 4, dansMelee: true }).s;
  const touche = s => R.resoudreEnAttente(s, fournisseurStrict({ lancers: [3] }));
  let r = touche(salve('tireur63', 100));
  assert.match(textes(r), /touche son allié Harvey/);
  assert.match(textes(r), PHRASE);
  // Allié désigné par le MJ, alors qu'aucun n'était proposé.
  const sansAllie = R.choisirEnAttente(salve('tireur63', 100), { allieTouche: null });
  assert.doesNotMatch(textes(R.resoudreEnAttente(sansAllie, fournisseurStrict())), PHRASE);
  assert.match(textes(touche(R.choisirEnAttente(sansAllie, { allieTouche: 'harvey' }))), PHRASE);
  // Thompson, panne à 96 : toute maladresse est aussi une panne ; « pire » touche l'allié.
  const panne = salve('gangster', 98);
  assert.equal(panne.enAttente.panne, true);
  r = touche(R.choisirEnAttente(panne, { choixPanne: 'pire' }));
  assert.match(textes(r), /touche son allié Harvey/);
  assert.match(textes(r), PHRASE);
  // Un tir simple touche le même allié, sans la phrase.
  r = touche(tir(melee('tireur63'), 'tireur63', 'cible', 100, { dansMelee: true }).s);
  assert.match(textes(r), /touche son allié Harvey/);
  assert.doesNotMatch(textes(r), PHRASE);
});

test('contrôle · nouvelle cible trop loin pour le chargeur : le refus dit que toutes les balles sont perdues en route', () => {
  for (const metres of [6, 9]) {
    let s = R.annoncerTirs(regler(scene(['tireur63', 'cible', 'harvey']), 'tireur63', { munitions: 12 }), { tireurId: 'tireur63', mode: 'auto', balles: 12 });
    s = R.annulerEnAttente(tir(s, 'tireur63', 'cible', 90, { balles: 6 }).s);
    const refus = R.tirer(s, { tireurId: 'tireur63', cibleId: 'harvey', distance: 10, balles: 1, metres }, fournisseurStrict());
    assert.match(erreurs(refus).join('\n'), /toutes perdues avant la nouvelle cible/);
    assert.equal(munitions(refus, 'tireur63'), 6, 'rien n’est décompté');
  }
});
