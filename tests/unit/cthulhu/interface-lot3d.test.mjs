// Cthulhu 7e, lot 3d : corrections d'interface (points 1 écran, 2, 7, 8, 11 écran) sur la vraie page `cthulhu/app.js`
// sous le mini DOM de `tests/unit/audit-2112/page-jeu.helper.mjs`.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import * as R from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const carac = (FOR, TAI, DEX) => ({ FOR, CON: 60, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Fusils: 60, Bibliothèque: 70 };
const HALE = { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(55, 55, 80), competences: comps, armeMelee: 'couteau-grand', armeTir: 'revolver-38' };
const BRUNO = { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(55, 55, 50), competences: comps, armeMelee: 'couteau-grand', armeTir: 'calibre-12-2c' };

/** Ouvre la page, ajoute Hale et Bruno (ou d'autres participants), compose et commence le round 1. */
async function ouvrirRencontre(ids = ['hale', 'bruno'], { enquete = false } = {}) {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(ajouterProfil(etat.reserve, HALE), BRUNO);
    const enc = R.composerRencontre(r, ids);
    return { reserve: r, rencontre: enquete ? enc : R.commencerRound(enc) };
  });
  page.clic('#onglet-jouer');
  return page;
}

/** Bouton « Lancer » posé juste à côté de la case `sel` par `ajouterBoutonsLancer`. */
const boutonLancerDe = (page, sel) => {
  const input = page.$(sel);
  const freres = input.parentElement.children;
  return freres[freres.indexOf(input) + 1];
};

const avecRandom = (valeurs, fn) => {
  const orig = Math.random;
  const file = [...valeurs];
  Math.random = () => (file.length ? file.shift() : 0.5);
  try { return fn(); } finally { Math.random = orig; }
};

test('point 1 · à l’écran, ramasser et les actions de liste sont désactivés pendant une attaque en attente', async () => {
  const page = await ouvrirRencontre();
  // Pose une arme au sol, une prise avec désavantage, un plongeon, du feu, des munitions entamées et un tir en attente.
  page.seance.agir('etat', etat => {
    let s = etat.rencontre;
    const jets = (...liste) => { const f = [...liste]; return { d100: () => { const jet = f.shift(); return { jet, candidats: [jet] }; }, lancer: () => 2 }; };
    s = R.resoudreEnAttente(R.manoeuvrer(s, { attaquantId: 'hale', cibleId: 'bruno', but: 'desarmer', armeVisee: 'tir' }, jets(10, 90)), jets());
    s = R.resoudreEnAttente(R.manoeuvrer(s, { attaquantId: 'hale', cibleId: 'bruno', but: 'saisir', desavantage: 'malus' }, jets(10, 90)), jets());
    s = R.plongerACouvert(s, { id: 'bruno' }, jets(20));
    s = { ...s, participants: s.participants.map(p => (p.id === 'bruno' ? { ...p, enFeu: { depuis: 1, armeId: 'lance-flammes', base: 2 }, marques: ['entangled', 'ablaze'] } : p.id === 'hale' ? { ...p, munitions: 4 } : p)) };
    s = R.tirer(s, { tireurId: 'hale', cibleId: 'bruno', distance: 10 }, jets(90));
    return { ...etat, rencontre: s };
  });
  page.clic('#onglet-jouer');
  for (const action of ['ramasser', 'lacher', 'lever-couvert', 'recharger', 'retirer-desavantage', 'eteindre', 'marquer']) {
    const bouton = page.doc.querySelector(`[data-action="${action}"]`);
    assert.ok(bouton, `bouton ${action} présent`);
    assert.equal(bouton.disabled, true, `bouton ${action} désactivé pendant l’action en attente`);
  }
});

test('point 2 · plongeon réussi par la Chance coche « cible plongée » et applique le dé malus au tir', async () => {
  const page = await ouvrirRencontre();
  page.clic('#fin-tour'); // tour de Bruno (DEX 50)
  page.saisir('#tir-distance', '12'); // hors bout portant
  page.saisir('#plonge-d100', '62'); // Esquive 50 de Hale : raté de 12
  page.clic('#plonger');
  assert.equal(page.$('#tir-plonge').checked, false, 'plongeon raté : case décochée');
  assert.equal(page.doc.querySelector('.des-nets[data-pour="tir-d100"]').textContent, '');

  page.clic('#chance-libre'); // Hale dépense 12 Chance → plongeon réussi
  assert.equal(page.$('#tir-plonge').checked, true, 'après Chance : case « cible plongée » cochée');
  assert.match(page.doc.querySelector('.des-nets[data-pour="tir-d100"]').textContent, /1 dé malus/);
  assert.equal(page.$('#tir-d100').dataset.net, '-1');

  page.saisir('#tir-d100', '30');
  page.clic('#tirer');
  assert.equal(page.seance.etat.rencontre.enAttente.attaque.net, -1, 'le tir part bien avec le dé malus');
});

test('point 7 · test libre et test opposé : « Lancer » suit les dés bonus/malus et affiche les dés nets', async () => {
  const page = await ouvrirRencontre(['hale', 'bruno'], { enquete: true });
  // Test opposé : Dés A = −1, Dés B = +2.
  page.saisir('#oppose-a-des', '-1');
  page.saisir('#oppose-b-des', '2');
  assert.equal(page.$('#oppose-a-d100').dataset.net, '-1');
  assert.equal(page.$('#oppose-b-d100').dataset.net, '2');
  assert.equal(page.doc.querySelector('.des-nets[data-pour="oppose-a-d100"]').textContent, '1 dé malus');
  assert.equal(page.doc.querySelector('.des-nets[data-pour="oppose-b-d100"]').textContent, '2 dés bonus');
  // Lancer A (malus : unité 3, dizaines 10 et 70 → garde 73) et B (2 bonus : unité 4, dizaines 80, 20 et 50 → garde 24).
  avecRandom([0.3, 0.1, 0.7], () => page.clic(boutonLancerDe(page, '#oppose-a-d100')));
  assert.equal(page.$('#oppose-a-d100').value, '73');
  assert.match(page.doc.querySelector('.des-nets[data-pour="oppose-a-d100"]').textContent, /1 dé malus — .*on garde 73/);
  avecRandom([0.4, 0.8, 0.2, 0.5], () => page.clic(boutonLancerDe(page, '#oppose-b-d100')));
  assert.equal(page.$('#oppose-b-d100').value, '24');
  assert.match(page.doc.querySelector('.des-nets[data-pour="oppose-b-d100"]').textContent, /2 dés bonus — .*on garde 24/);

  // Test libre : Dés = +1, Lancer tire avec 1 dé bonus et le moteur reçoit net = +1.
  page.saisir('#libre-des', '1');
  assert.equal(page.$('#libre-d100').dataset.net, '1');
  assert.equal(page.doc.querySelector('.des-nets[data-pour="libre-d100"]').textContent, '1 dé bonus');
  avecRandom([0.5, 0.6, 0.1], () => page.clic(boutonLancerDe(page, '#libre-d100')));
  assert.equal(page.$('#libre-d100').value, '15');
  assert.match(page.doc.querySelector('.des-nets[data-pour="libre-d100"]').textContent, /1 dé bonus — .*on garde 15/);
  page.clic('#libre-lancer');
  assert.equal(page.seance.etat.rencontre.dernierTest.net, 1);
});

test('point 8 · jet périmé vidé quand les dés nets changent après Lancer, détail effacé à la main, Fin du tour vide cases et dés de manœuvre', async () => {
  const page = await ouvrirRencontre();
  const zone = () => page.doc.querySelector('.des-nets[data-pour="man-attaque-d100"]');

  // Après Lancer avec 1 dé malus, changer les dés nets à 2 vide la case et efface l'ancien détail.
  page.saisir('#man-malus', '1');
  avecRandom([0.3, 0.1, 0.2], () => page.clic(boutonLancerDe(page, '#man-attaque-d100')));
  assert.equal(page.$('#man-attaque-d100').value, '23');
  assert.match(zone().textContent, /on garde 23/);
  page.saisir('#man-malus', '2');
  assert.equal(page.$('#man-attaque-d100').value, '', 'jet périmé vidé');
  assert.equal(zone().textContent, '2 dés malus', 'ancien détail effacé');

  // Après Lancer à 0 dé net, passer à 1 dé malus vide aussi la case.
  page.saisir('#man-malus', '0');
  avecRandom([0.41], () => page.clic(boutonLancerDe(page, '#man-attaque-d100')));
  assert.equal(page.$('#man-attaque-d100').value, '42');
  page.saisir('#man-malus', '1');
  assert.equal(page.$('#man-attaque-d100').value, '', 'jet périmé vidé même en quittant 0 dé net');

  // Saisie à la main efface le détail du dernier Lancer.
  avecRandom([0.3, 0.1, 0.2], () => page.clic(boutonLancerDe(page, '#man-attaque-d100')));
  assert.match(zone().textContent, /on garde 23/);
  page.saisir('#man-attaque-d100', '45');
  assert.equal(page.$('#man-attaque-d100').value, '45');
  assert.equal(zone().textContent, '1 dé malus', 'saisie manuelle : détail effacé');

  // Fin du tour vide les cases de dés et remet à 0 les dés de la manœuvre.
  page.saisir('#man-bonus', '1');
  page.saisir('#man-malus', '2');
  page.saisir('#man-bonus-cible', '1');
  page.saisir('#man-malus-cible', '1');
  page.saisir('#man-attaque-d100', '33');
  page.saisir('#man-defense-d100', '44');
  page.saisir('#melee-attaque-d100', '55');
  page.saisir('#tir-d100', '66');
  page.clic('#fin-tour');
  for (const id of ['man-bonus', 'man-malus', 'man-bonus-cible', 'man-malus-cible']) {
    assert.equal(page.$(`#${id}`).value, '0', `${id} remis à 0 après Fin du tour`);
  }
  for (const id of ['man-attaque-d100', 'man-defense-d100', 'melee-attaque-d100', 'tir-d100']) {
    assert.equal(page.$(`#${id}`).value, '', `${id} vidé après Fin du tour`);
  }
});

test('point 11 · à l’écran, « une balle et tir » n’est pas proposé pour l’arme à foudre', async () => {
  const page = await ouvrirRencontre(['grande-race-de-yith', 'hale']);
  page.seance.agir('charges', etat => ({
    ...etat,
    rencontre: { ...etat.rencontre, participants: etat.rencontre.participants.map(p => (p.id === 'grande-race-de-yith' ? { ...p, munitions: 10 } : p)) }
  }));
  page.clic('#fin-tour'); // tour de la Grande Race de Yith
  assert.equal(Boolean(page.doc.querySelector('#tir-foulee')), false, 'pas de case « une balle et tir » sur l’arme à foudre');
});
