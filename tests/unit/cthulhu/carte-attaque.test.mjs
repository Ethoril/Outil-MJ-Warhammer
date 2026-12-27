// Cthulhu sur la carte : l'issue d'une attaque part en `fx.attack` (contrat §9.3), comme pour Warhammer. Le moteur note
// l'issue de chaque attaque résolue (`derniereAttaque`) ; la liaison la compare avant/après une action et l'envoie avant le
// `token.state` du même coup. Issues : tir raté → miss, touché → hit, 01 (réussite critique, Gardien p. 89) → critical ;
// mêlée esquivée → dodged ; « Rendre les coups » gagné par la cible → le trait part de la cible vers l'attaquant qu'elle
// touche ; personne ne touche → miss. `damage` = PV perdus par la cible touchée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerReserve, ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import { composerRencontre, commencerRound, attaquerMelee, tirer, resoudreEnAttente, annulerEnAttente, participant } from '../../../cthulhu/rencontre.js';
import { ARMES_DEPART, CREATURES_DEPART } from '../../../cthulhu/donnees-depart.js';
import { attaqueDeLaRencontre, creerLiaisonCarte } from '../../../cthulhu/projection-carte.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

// Margaret Hale : investigatrice de la maquette (tests/unit/cthulhu/rencontre.test.js) ; la goule du Gardien p. 293.
function reserve() {
  let r = creerReserve();
  for (const id of ['couteau-grand', 'revolver-38', 'griffes-goule']) r = ajouterArme(r, ARMES_DEPART[id]);
  r = ajouterProfil(r, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 },
    chance: 70, competences: { 'Corps à corps': 45, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38' });
  return ajouterProfil(r, CREATURES_DEPART.find(c => c.id === 'goule'));
}

/** Dés scriptés : d100 dans l'ordre, tout lancer de dégâts vaut 3 (une constante vaut sa valeur). */
function des(...jets) {
  const file = [...jets];
  return {
    d100() { const jet = file.shift(); assert.ok(jet !== undefined, 'plus de d100 scripté'); return { jet, candidats: [jet] }; },
    lancer: expression => (/^[+-]?\d+$/.test(String(expression).trim()) ? Number(expression) : 3)
  };
}

const depart = () => commencerRound(composerRencontre(reserve(), ['hale', { id: 'goule', cachee: false }]));

function tir(jet) {
  const avant = tirer(depart(), { tireurId: 'hale', cibleId: 'goule', distance: 10 }, des(jet));
  return { avant, apres: resoudreEnAttente(avant, des()) };
}
function melee(mode, jetAttaque, jetDefense, { attaquantId = 'goule', cibleId = 'hale', resolution = [] } = {}) {
  const avant = attaquerMelee(depart(), { attaquantId, cibleId, mode }, des(jetAttaque, jetDefense));
  return { avant, apres: resoudreEnAttente(avant, des(...resolution)) };
}

test('tir : raté → miss, sans dégâts', () => {
  const { avant, apres } = tir(90);
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'hale', targetId: 'goule', outcome: 'miss', weapon: 'slugs' });
});

test('tir : touché → hit, damage = PV perdus par la goule', () => {
  const { avant, apres } = tir(40);
  const perdus = participant(avant, 'goule').pv - participant(apres, 'goule').pv;
  assert.ok(perdus > 0);
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'hale', targetId: 'goule', outcome: 'hit', damage: perdus, weapon: 'slugs' });
});

test('tir : 01, réussite critique → critical', () => {
  const { avant, apres } = tir(1);
  assert.equal(attaqueDeLaRencontre(avant, apres).outcome, 'critical');
});

test('mêlée : la cible esquive mieux → dodged', () => {
  const { avant, apres } = melee('esquiver', 35, 10);
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'goule', targetId: 'hale', outcome: 'dodged', weapon: 'claws' });
});

test('mêlée : coup qui porte malgré l’esquive ratée → hit avec les PV perdus', () => {
  const { avant, apres } = melee('esquiver', 15, 90, { resolution: [10] }); // blessure grave : jet de CON
  const perdus = participant(avant, 'hale').pv - participant(apres, 'hale').pv;
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'goule', targetId: 'hale', outcome: 'hit', damage: perdus, weapon: 'claws', grave: true });
});

test('mêlée : « Rendre les coups » gagné par la cible → le trait part de la cible vers l’attaquant touché', () => {
  const { avant, apres } = melee('rendre', 35, 10);
  const perdus = participant(avant, 'goule').pv - participant(apres, 'goule').pv;
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'hale', targetId: 'goule', outcome: 'hit', damage: perdus });
});

test('mêlée : riposte gagnée sur un 01 → hit, pas critical (la riposte fait des dégâts ordinaires)', () => {
  const { avant, apres } = melee('rendre', 35, 1);
  assert.equal(attaqueDeLaRencontre(avant, apres).outcome, 'hit');
});

test('mêlée : personne ne touche → miss', () => {
  const { avant, apres } = melee('rendre', 90, 90);
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'goule', targetId: 'hale', outcome: 'miss', weapon: 'claws' });
});

test('rien sans attaque résolue : attaque en attente, attente abandonnée, action suivante sans attaque', () => {
  const debut = depart();
  const enAttente = attaquerMelee(debut, { attaquantId: 'goule', cibleId: 'hale', mode: 'esquiver' }, des(35, 10));
  assert.equal(attaqueDeLaRencontre(debut, enAttente), null);
  assert.equal(attaqueDeLaRencontre(enAttente, annulerEnAttente(enAttente)), null);
  const resolue = resoudreEnAttente(enAttente, des());
  assert.equal(attaqueDeLaRencontre(resolue, { ...resolue, round: resolue.round + 1 }), null, 'la même attaque ne repart pas');
  assert.equal(attaqueDeLaRencontre(null, null), null);
});

test('liaison : apresAction envoie fx.attack conforme au contrat, avant le token.state du même coup', () => {
  const envoyes = [];
  let etat = { reserve: reserve(), rencontre: null };
  const lien = creerLiaisonCarte({ channel: { postMessage: m => envoyes.push(structuredClone(m)), onmessage: null, close() {} },
    getEtat: () => etat, now: () => 1000, setTimer: () => 0, clearTimer: () => {} });
  lien.onMessage({ v: 3, type: 'map.hello', seq: 1, at: 0, from: 'map', payload: {} });
  const { avant, apres } = tir(40);
  etat = { ...etat, rencontre: avant };
  lien.refresh();
  envoyes.length = 0;
  etat = { ...etat, rencontre: apres };
  assert.equal(lien.apresAction(avant, apres), true);
  lien.refresh();
  const types = envoyes.map(m => m.type);
  assert.equal(types[0], 'fx.attack');
  assert.ok(types.includes('token.state'));
  assert.deepEqual(envoyes[0].payload, { attackerRef: 'pj:hale', targetRef: 'p:goule', outcome: 'hit',
    damage: participant(avant, 'goule').pv - participant(apres, 'goule').pv, weapon: 'slugs' });
  assert.deepEqual(validerMessage(envoyes[0]), []);
  assert.equal(lien.apresAction(apres, apres), false, 'rien sans nouvelle attaque');
});
