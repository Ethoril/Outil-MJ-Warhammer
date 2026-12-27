// Cthulhu 7e, lot 4b : vérifications d'interface (`cthulhu/app.js`) sous le mini DOM de `page-jeu.helper.mjs`.
// Couvre : suppression de #res-feu (David), défauts 1 (champ 1D6 dynamique), 2 (tous étourdis -> Fin du tour),
// 3 (cases CON brûlure sur Viser et Renvoyer), 4 (pas de #res-duree-etourd hors carrure),
// 11 (choix retirés à l'écran contre cible étourdie), 12 (rendreChoixEffets reçoit la vraie victime),
// 17 (pas de badge en feu / étourdi / Éteindre sur un mort), 18 (rayon + feu : cases CON et Chance distinctes).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import * as R from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const carac = (FOR, TAI, DEX) => ({ FOR, CON: 60, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, 'Lance-flammes': 60, Lancer: 60 };
const PROFILS = [
  { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'cable-electrique-220-volts', armeTir: 'lance-flammes' },
  { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'matraque-electrique', armeTir: 'revolver-38' },
  { id: 'titan', nom: 'Titan', kind: 'PNJ', carac: carac(120, 120, 20), competences: comps, armeMelee: 'poing' },
  { id: 'incendiaire', nom: 'Incendiaire', kind: 'PNJ', carac: carac(50, 60, 85), competences: comps, armeMelee: 'poing', armeTir: 'bombe-incendiaire' }
];

async function ouvrirRencontre(ids = ['alice', 'bruno']) {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterArme(etat.reserve, { id: 'bombe-incendiaire', nom: 'Bombe incendiaire', competence: 'Lancer', des: '2D6', type: 'feu', portee: 15, capacite: 5, rayon: 3, enflamme: true, natures: ['feu'] });
    for (const p of PROFILS) r = ajouterProfil(r, p);
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ids)) };
  });
  page.clic('#onglet-jouer');
  return page;
}

test('David · écran de résolution feu sans Chance : aucun #res-feu, résoudre enflamme directement', async () => {
  const page = await ouvrirRencontre(['alice', 'bruno']);
  page.saisir('#tir-distance', '10');
  page.saisir('#tir-d100', '20');
  page.clic('#tirer');
  assert.equal(page.doc.querySelector('#res-feu'), null, '#res-feu supprimé');
  page.saisir('#res-degats-arme', '4');
  page.clic('#resoudre');
  assert.ok(R.participant(page.seance.etat.rencontre, 'bruno').enFeu);
});

test('défaut 1 · Câble électrique (2D8) : 1D6 visible pour dégâts non mortels, retiré et non exigé si coup mortel', async () => {
  const page = await ouvrirRencontre(['alice', 'bruno']);
  page.saisir('#melee-mode', 'sansReaction');
  page.saisir('#melee-attaque-d100', '20');
  const orig = Math.random;
  try {
    Math.random = () => 0.999999; // aurait tiré 16 > 12 avec l'ancien bug
    page.clic('#attaquer');
    assert.ok(page.doc.querySelector('#res-degats-etourdissement'), 'champ 1D6 présent malgré Math.random à 0.999999');
    // Saisir un coup mortel (15 > 12 PVmax) retire le 1D6 inutile et Résoudre passe sans erreur !
    page.saisir('#res-degats-arme', '15');
    assert.equal(page.doc.querySelector('#res-degats-etourdissement'), null, 'coup mortel : champ 1D6 retiré');
    page.clic('#resoudre');
    assert.equal(R.participant(page.seance.etat.rencontre, 'bruno').etat, 'mort');
  } finally {
    Math.random = orig;
  }
});

test('défaut 2 · tous les survivants étourdis : le bouton #fin-tour reste affiché et fait avancer les rounds', async () => {
  const page = await ouvrirRencontre(['alice', 'bruno']);
  page.seance.agir('etourdir-tous', etat => ({
    ...etat,
    rencontre: R.commencerRound({
      ...etat.rencontre,
      participants: etat.rencontre.participants.map(p => ({ ...p, etourdi: { jusqua: 2, duree: 1 }, marques: ['stunned'] }))
    })
  }));
  page.clic('#onglet-jouer');
  assert.equal(page.seance.etat.rencontre.round, 2);
  assert.ok(page.doc.querySelector('#fin-tour'), 'bouton Fin du tour présent même si tous sont étourdis');
  page.clic('#fin-tour');
  assert.equal(page.seance.etat.rencontre.round, 3);
  assert.equal(R.acteurCourant(page.seance.etat.rencontre)?.id, 'alice', 'Alice peut de nouveau agir au round 3');
});

test('défaut 3 · Viser et Renvoyer en fin de round prédisent et consomment le d100 CON de brûlure', async () => {
  // Viser en fin de round (Bruno après Alice qui brûle gravement).
  const page = await ouvrirRencontre(['alice', 'bruno']);
  page.seance.agir('feu', etat => ({
    ...etat,
    rencontre: R.passerTour({
      ...etat.rencontre,
      participants: etat.rencontre.participants.map(p => (p.id === 'alice' ? { ...p, pv: 12, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 8 }, marques: ['ablaze'] } : p))
    })
  }));
  page.clic('#onglet-jouer');
  assert.ok(page.doc.querySelector('#viser-d100-0'), 'case d100 CON de brûlure affichée pour Viser');
  page.saisir('#viser-d100-0', '30');
  page.clic('#viser');
  assert.equal(page.seance.etat.rencontre.round, 2);
  assert.equal(R.participant(page.seance.etat.rencontre, 'alice').pv, 4);

  // Renvoyer en fin de round (Goule après Alice qui brûle gravement).
  const page2 = await ouvrirRencontre(['alice', 'goule']);
  page2.seance.agir('feu2', etat => ({
    ...etat,
    rencontre: R.passerTour({
      ...etat.rencontre,
      participants: etat.rencontre.participants.map(p => (p.id === 'alice' ? { ...p, pv: 12, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 8 }, marques: ['ablaze'] } : p))
    })
  }));
  page2.clic('#onglet-jouer');
  assert.ok(page2.doc.querySelector('#renvoyer-d100-0'), 'case d100 CON de brûlure affichée pour Renvoyer');
  page2.saisir('#renvoyer-d100-0', '30');
  page2.clic('[data-action="renvoyer"]');
  assert.equal(page2.seance.etat.rencontre.round, 2);
  assert.equal(R.participant(page2.seance.etat.rencontre, 'alice').pv, 4);
});

test('défaut 4 & 12 · pas de #res-duree-etourd hors carrure ; sur riposte, rendreChoixEffets juge la vraie victime', async () => {
  // Bruno (Matraque électrique carrureMax 2) attaque Titan (carrure 3) : pas de #res-duree-etourd !
  const page = await ouvrirRencontre(['bruno', 'titan']);
  page.saisir('#melee-mode', 'sansReaction');
  page.saisir('#melee-attaque-d100', '20');
  page.clic('#attaquer');
  assert.equal(page.doc.querySelector('#res-duree-etourd'), null, 'pas de choix de durée contre carrure 3');

  // Titan (carrure 3) attaque Bruno (Matraque électrique, carrure 0) et Bruno gagne en rendant les coups :
  // la vraie victime est Titan (carrure 3 > 2), donc PAS de #res-duree-etourd !
  const page2 = await ouvrirRencontre(['bruno', 'titan']);
  page2.clic('#fin-tour'); // tour de Titan
  page2.saisir('#melee-mode', 'rendre');
  page2.saisir('#melee-attaque-d100', '90');
  page2.saisir('#melee-defense-d100', '20');
  page2.clic('#attaquer');
  assert.equal(page2.doc.querySelector('#res-duree-etourd'), null, 'vraie victime = Titan (carrure 3) : pas de choix de durée');
});

test('défaut 11 · à l’écran, contre une cible étourdie : ni esquiver, ni rendre, ni contre-manœuvre, ni plonger à couvert', async () => {
  const page = await ouvrirRencontre(['alice', 'bruno']);
  page.seance.agir('etourdir-bruno', etat => ({
    ...etat,
    rencontre: {
      ...etat.rencontre,
      participants: etat.rencontre.participants.map(p => (p.id === 'bruno' ? { ...p, etourdi: { jusqua: 3, duree: 2 }, marques: ['stunned'] } : p))
    }
  }));
  page.clic('#onglet-jouer');
  const optionsMelee = [...page.$('#melee-mode').querySelectorAll('option')].map(o => o.value);
  const optionsMan = [...page.$('#man-mode').querySelectorAll('option')].map(o => o.value);
  for (const interdit of ['esquiver', 'rendre', 'contre']) {
    assert.equal(optionsMelee.includes(interdit), false, `melee-mode ne propose plus ${interdit}`);
    assert.equal(optionsMan.includes(interdit), false, `man-mode ne propose plus ${interdit}`);
  }
  assert.equal(page.doc.querySelector('#melee-defense-d100'), null, 'pas de case défense mêlée');
  assert.equal(page.doc.querySelector('#man-defense-d100'), null, 'pas de case défense manœuvre');
  assert.equal(page.doc.querySelector('#plonger'), null, 'pas de bouton plonger à couvert');
  assert.equal(page.doc.querySelector('#plonge-d100'), null, 'pas de case plonger à couvert');
});

test('défaut 17 · un mort n’affiche ni badge brûle/étourdi ni bouton Éteindre', async () => {
  const page = await ouvrirRencontre(['alice', 'bruno']);
  // Même avec un état d'ancienne sauvegarde portant encore enFeu/etourdi sur un mort :
  page.seance.agir('vieux-mort', etat => ({
    ...etat,
    rencontre: {
      ...etat.rencontre,
      participants: etat.rencontre.participants.map(p => (p.id === 'bruno' ? { ...p, etat: 'mort', pv: 0, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 2 }, etourdi: { jusqua: 4, duree: 3 }, marques: ['ablaze', 'stunned'] } : p))
    }
  }));
  page.clic('#onglet-jouer');
  const texteTable = page.$('#participants').textContent;
  assert.doesNotMatch(texteTable, /brûle depuis/);
  assert.doesNotMatch(texteTable, /étourdi jusqu’au/);
  assert.equal(page.doc.querySelector('[data-action="eteindre"]'), null);
});

test('défaut 18 · écran explosion rayon + feu : cases CON et Chance distinctes, résolution complète sans erreur', async () => {
  const page = await ouvrirRencontre(['incendiaire', 'alice', 'bruno']);
  page.saisir('#tir-distance', '10');
  page.saisir('#tir-d100', '20');
  page.clic('#tirer');
  // Coche Alice (PJ, tranche 0 -> grave CON + Chance) et Bruno (PNJ, tranche 0 -> grave CON seule, feu d'office).
  const checkBruno = page.doc.querySelector('[data-zone-cible="bruno"]');
  checkBruno.checked = true;
  checkBruno.dispatchEvent({ type: 'change', bubbles: true });
  page.saisir('#res-degats-arme', '8');
  assert.ok(page.doc.querySelector('#res-con-d100-alice'), 'case CON d’Alice');
  assert.ok(page.doc.querySelector('#res-chance-d100-alice'), 'case Chance d’Alice distincte');
  assert.ok(page.doc.querySelector('#res-con-d100-bruno'), 'case CON de Bruno');
  assert.equal(page.doc.querySelector('#res-chance-d100-bruno'), null, 'Bruno sans Chance : pas de case Chance');
  page.saisir('#res-con-d100-alice', '30');
  page.saisir('#res-chance-d100-alice', '80');
  page.saisir('#res-con-d100-bruno', '30');
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.ok(R.participant(page.seance.etat.rencontre, 'alice').enFeu);
  assert.ok(R.participant(page.seance.etat.rencontre, 'bruno').enFeu);
});
