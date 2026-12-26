// Imperium sur la carte : l'issue d'une attaque part en `fx.attack` (contrat §9.3), comme pour Warhammer. Le moteur note
// l'issue de chaque attaque finalisée (`derniereAttaque`) ; la liaison la compare avant/après une action et l'envoie avant
// le `token.state` du même coup. Issues : coup critique (p. 213-214) → critical ; touché → hit ; test opposé de Mêlée
// gagné par la cible, ou attaque annulée par un bouclier (p. 142) → parried ; esquive réussie (p. 211-212) → dodged ;
// sinon → miss. Balle perdue (option p. 314) : le trait va vers la victime. `damage` = Blessures subies par la cible touchée.
// Attaque en attente (inversion, égalité, tir en mêlée) : rien tant qu'elle n'est pas finalisée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composerRencontre, commencerRound, attaquerMelee, attaquerDistance, choisirInversion, participant } from '../../../imperium/rencontre.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';
import { ajouterProfil } from '../../../imperium/profils.js';
import { attaqueDeLaRencontre, creerLiaisonCarte } from '../../../imperium/projection-carte.js';
import { validerMessage } from '../../fixtures/liaison-carte-exemples.mjs';

/** Réserve de départ + Sœur Helza (exemple du Core Book p. 211 : Mêlée 42, F 37), comme tests/unit/imperium/rencontre.test.js. */
function reserve() {
  return ajouterProfil(reserveDeDepart(), {
    id: 'helza', nom: 'Sœur Helza', kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
    carac: { CC: 40, CT: 40, F: 37, E: 40, Ag: 40, Int: 40, Per: 40, FM: 51, Soc: 40 },
    competences: { Mêlée: 42, Tir: 40, Réflexes: 50, Endurance: 50 }, armure: 2, armes: ['epee', 'pistolet-laser'], resolution: 3, destinMax: 3
  });
}

/** Dés scriptés : d100 dans l'ordre, tout lancer vaut 3 (une constante vaut sa valeur). */
function des(...jets) {
  const file = [...jets];
  return {
    d100() { const jet = file.shift(); if (jet === undefined) throw new RangeError('d100 non scripté'); return jet; },
    lancer: expression => (/^[+-]?\d+$/.test(String(expression).trim()) ? Number(expression) : 3)
  };
}

/** Round 1, Helza agit la première (Init 8 contre 6), l'Exécuteur (p. 327) dans la même zone. */
const depart = () => commencerRound(composerRencontre(reserve(), ['helza', 'executeur']));
const subies = (avant, apres, id) => participant(apres, id).blessures - participant(avant, id).blessures;

test('mêlée : test opposé gagné par Helza → hit, damage = Blessures subies par l’Exécuteur', () => {
  const avant = depart();
  const apres = attaquerMelee(avant, { id: 'helza', cibleId: 'executeur', armeId: 'epee' }, des(30, 80));
  assert.ok(subies(avant, apres, 'executeur') > 0);
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'helza', targetId: 'executeur', outcome: 'hit', damage: subies(avant, apres, 'executeur') });
});

test('mêlée : test opposé de Mêlée gagné par la cible → parried', () => {
  const avant = depart();
  const apres = attaquerMelee(avant, { id: 'helza', cibleId: 'executeur', armeId: 'epee' }, des(30, 35));
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'helza', targetId: 'executeur', outcome: 'parried' });
});

test('tir : esquive qui ramène le DR à +0 ou moins (p. 212) → dodged', () => {
  const avant = depart();
  const apres = attaquerDistance(avant, { id: 'helza', cibleId: 'executeur', armeId: 'pistolet-laser' }, des(30, 20));
  assert.deepEqual(attaqueDeLaRencontre(avant, apres), { attackerId: 'helza', targetId: 'executeur', outcome: 'dodged', weapon: 'laser' });
});

test('tir : raté → miss ; touché → hit avec les Blessures subies', () => {
  const avant = depart();
  const rate = attaquerDistance(avant, { id: 'helza', cibleId: 'executeur', armeId: 'pistolet-laser' }, des(90, 90));
  assert.deepEqual(attaqueDeLaRencontre(avant, rate), { attackerId: 'helza', targetId: 'executeur', outcome: 'miss', weapon: 'laser' });
  const touche = attaquerDistance(avant, { id: 'helza', cibleId: 'executeur', armeId: 'pistolet-laser' }, des(30, 80));
  assert.deepEqual(attaqueDeLaRencontre(avant, touche), { attackerId: 'helza', targetId: 'executeur', outcome: 'hit', damage: subies(avant, touche, 'executeur'), weapon: 'laser' });
});

test('mêlée : cible surprise, critique automatique (p. 199, 214) → critical', () => {
  const avant = commencerRound(composerRencontre(reserve(), ['helza', 'executeur'], { surprise: 'pj' }));
  const apres = attaquerMelee(avant, { id: 'helza', cibleId: 'executeur', armeId: 'epee' }, des(22));
  assert.equal(participant(apres, 'executeur').critiques.length, 1);
  assert.equal(attaqueDeLaRencontre(avant, apres).outcome, 'critical');
});

test('attaque en attente d’un choix d’inversion (p. 189) : rien, puis l’issue une fois le choix fait', () => {
  const avant = depart();
  const enAttente = attaquerMelee(avant, { id: 'helza', cibleId: 'executeur', armeId: 'epee', modeDefense: 'aucune' }, des(90));
  assert.equal(enAttente.enAttente?.type, 'inversion', 'Avantage sans opposition : 90 peut s’inverser en 09');
  assert.equal(attaqueDeLaRencontre(avant, enAttente), null);
  const finie = choisirInversion(enAttente, 'keep', des());
  assert.deepEqual(attaqueDeLaRencontre(enAttente, finie), { attackerId: 'helza', targetId: 'executeur', outcome: 'miss' });
  assert.equal(attaqueDeLaRencontre(finie, { ...finie, round: finie.round + 1 }), null, 'la même attaque ne repart pas');
  assert.equal(attaqueDeLaRencontre(null, null), null);
});

test('liaison : apresAction envoie fx.attack conforme au contrat, avant le token.state du même coup', () => {
  const envoyes = [];
  let etat = { reserve: reserve(), rencontre: null };
  const lien = creerLiaisonCarte({ channel: { postMessage: m => envoyes.push(structuredClone(m)), onmessage: null, close() {} },
    getEtat: () => etat, now: () => 1000, setTimer: () => 0, clearTimer: () => {} });
  lien.onMessage({ v: 3, type: 'map.hello', seq: 1, at: 0, from: 'map', payload: {} });
  const avant = depart();
  etat = { ...etat, rencontre: avant };
  lien.refresh();
  envoyes.length = 0;
  const apres = attaquerMelee(avant, { id: 'helza', cibleId: 'executeur', armeId: 'epee' }, des(30, 80));
  etat = { ...etat, rencontre: apres };
  assert.equal(lien.apresAction(avant, apres), true);
  lien.refresh();
  assert.equal(envoyes[0].type, 'fx.attack');
  assert.ok(envoyes.some(m => m.type === 'token.state'));
  assert.deepEqual(envoyes[0].payload, { attackerRef: 'pj:helza', targetRef: 'p:executeur', outcome: 'hit', damage: subies(avant, apres, 'executeur') });
  assert.deepEqual(validerMessage(envoyes[0]), []);
  assert.equal(lien.apresAction(apres, apres), false, 'rien sans nouvelle attaque');
});
