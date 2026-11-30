// Lot RV4 : corrections de la recette v2 (RAPPORT-B V2-5 écart 2, V2-7 écarts 2 et 3, V2-9 écart 1).
// Partie unitaire : le Rouleau consacré (IPG p. 95) saisi au formulaire de profil est un champ
// facultatif validé par profils.js, lu comme faux s'il est absent, et recopié tel quel sur le
// participant à la composition ET au renfort (le moteur le lit pour les Périls du Warp du début
// de tour, p. 165-166 — couvert par rencontre-extension.test.js). Page PDF = page imprimée.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import * as R from '../../../imperium/rencontre.js';
import { normaliserProfil, validerProfil, ajouterProfil } from '../../../imperium/profils.js';
import { reserveDeDepart } from '../../../imperium/donnees-depart.js';

const CARAC = { CC: 40, CT: 50, F: 30, E: 40, Ag: 60, Int: 40, Per: 60, FM: 50, Soc: 40 };
const profilBase = (id, extra = {}) => ({
  id, nom: id, kind: 'PJ', camp: 'pj', taille: 'moyenne', vitesse: 'normale',
  carac: { ...CARAC }, competences: {}, armure: 0, armes: [], resolution: 3, destinMax: 3, ...extra
});

/** Applique fn à l'état sans jamais le mutanter : vérifie la pureté à chaque action. */
function pur(s, fn) {
  const snapshot = JSON.stringify(s);
  const r = fn(s);
  assert.equal(JSON.stringify(s), snapshot, 'l’état passé en paramètre ne doit pas être muté');
  return r;
}

const participant = (s, id) => s.participants.find(p => p.id === id);
const ZONES = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }];

// ---------------------------------------------------------------------------
// RV4 : Rouleau consacré (IPG p. 95) — validation du profil
// ---------------------------------------------------------------------------

test('RV4-1 : rouleauConsacre est un champ facultatif booléen du profil (IPG p. 95)', () => {
  // présent et coché -> true, profil valide
  const coche = normaliserProfil(profilBase('ac', { rouleauConsacre: true }));
  assert.equal(coche.rouleauConsacre, true);
  assert.deepEqual(validerProfil(coche), []);
  // présent et non coché -> false
  assert.equal(normaliserProfil(profilBase('ac', { rouleauConsacre: false })).rouleauConsacre, false);
  // ABSENT -> lu comme faux, sans réécrire les données (champ facultatif, réserve v1)
  const absent = normaliserProfil(profilBase('ac'));
  assert.equal(absent.rouleauConsacre, false);
  assert.deepEqual(validerProfil(absent), []);
  // type invalide (objet non normalisé, ex. sauvegarde relue) -> refusé
  const invalide = { ...normaliserProfil(profilBase('ac')), rouleauConsacre: 'oui' };
  assert.ok(validerProfil(invalide).some(e => /rouleauConsacre/.test(e)));
});

test('RV4-2 : rouleauConsacre validé par ajouterProfil, recopié sur le participant à la composition', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('acolyte', { rouleauConsacre: true }));
  reserve = ajouterProfil(reserve, profilBase('ennemi-rv4', { kind: 'PNJ', camp: 'ennemi' }));
  const s = pur(R.composerRencontre(reserve, ['acolyte', 'ennemi-rv4'], { zones: ZONES }), st => st);
  assert.equal(participant(s, 'acolyte').rouleauConsacre, true, 'recopié du profil à la composition (IPG p. 95)');
  assert.equal(participant(s, 'ennemi-rv4').rouleauConsacre, false, 'profil sans le champ -> lu comme faux');
});

test('RV4-3 : rouleauConsacre recopié aussi sur un renfort ajouté en cours de rencontre', () => {
  let reserve = reserveDeDepart();
  reserve = ajouterProfil(reserve, profilBase('acolyte'));
  reserve = ajouterProfil(reserve, profilBase('renfort', { kind: 'PNJ', camp: 'ennemi', rouleauConsacre: true }));
  let s = R.composerRencontre(reserve, ['acolyte'], { zones: ZONES });
  s = pur(s, st => R.commencerRound(st));
  const s2 = pur(s, st => R.ajouterRenfort(st, reserve, 'renfort', { zoneId: 'zone-1' }));
  assert.equal(participant(s2, 'renfort').rouleauConsacre, true, 'recopié du profil au renfort (mêmes champs que la composition)');
  assert.equal(participant(s2, 'acolyte').rouleauConsacre, false, 'participant sans le champ -> faux');
});
