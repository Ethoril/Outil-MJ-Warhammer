// Lot I27a : suivis moteurs avant l'intégration rencontre.
// - Champ de conversion : le flash aveugle la Zone SAUF le porteur (Core p. 142) ; la réduction
//   prise en compte pour le seuil de 10 est plafonnée aux dégâts entrants (Core p. 142).
// - Alias d'ids de champs de force : `champForceDe` accepte les formes moteur (`refractor`,
//   `conversion`, `icon-of-the-just`) et catalogues (`champ-refracteur`, `champ-de-conversion`,
//   `rosarius`, p. 142) — aucun id renommé.
// - Vocabulaire de regles.js : `DR` (jamais `SL`), `Endurance` (jamais `Fortitude`), libellés de
//   difficultés français (p. 188), libellés d'états français (ETATS, p. 356-357).
// - Tankbuster (MRG p. 113) : un jet de 100 est toujours un échec (Core p. 188), la fonction ne
//   déclare un critique que sur un test réussi.
// - `malusControle` -10 de Engine/Wing Hit (MRG p. 72) remis à zéro par la réparation
//   correspondante (cran de vitesse restauré, MRG p. 71) ; pas de cumul sur une 2e touche
//   (le livre est muet : choix de l'outil noté en commentaire).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  CHAMPS_FORCE, champForceDe, resoudreChampForce, estCritiqueTankbuster, prevoirTest
} from '../../../imperium/regles.js';
import { roulerCritiqueVehicule, reparerVehiculeEnCombat } from '../../../imperium/vehicules.js';
import { CHAMPS_FORCE_CORE } from '../../../imperium/donnees/protections-core.js';
import { CHAMPS_FORCE_INQUISITION } from '../../../imperium/donnees/protections-inquisition.js';

const racine = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/** Fournisseur de dés scriptés (mêmeforme que vehicules.test.js). */
function desScriptes({ d100 = [], lancer = [] } = {}) {
  const jets = [...d100], valeurs = [...lancer];
  return {
    d100() {
      const e = jets.shift();
      if (e === undefined) throw new RangeError('d100 non scripté demandé');
      return e;
    },
    lancer(expression) {
      if (/^[+-]?\d+$/.test(String(expression).trim())) return Number(expression);
      const e = valeurs.shift();
      if (!e) throw new RangeError(`lancer non scripté demandé (${expression})`);
      assert.equal(e[0], expression, 'expression de dé inattendue');
      return e[1];
    }
  };
}

// ---------------------------------------------------------------------------
// 1. Flash du champ de conversion : la Zone est aveuglée SAUF le porteur (p. 142)
// ---------------------------------------------------------------------------

test('resoudreChampForce : flash de conversion -> aveugle 1 round toute la Zone SAUF le porteur (p. 142)', () => {
  const conversion = { id: 'conversion', protection: '2d10', overload: 20, actif: true, horsService: false };
  // Réduction 12 >= 10 sur une même attaque : flash de la Zone, porteur exclu (p. 142).
  const flash = resoudreChampForce({ champ: conversion, degatsEntrants: 15, lancer: () => 12, porteurId: 'pj1' });
  assert.equal(flash.flashZone, true);
  assert.equal(flash.porteurExclu, true); // p. 142 : le flash « n'affecte pas autrement l'utilisateur »
  assert.equal(flash.porteurId, 'pj1'); // id du porteur rendu explicite dans le résultat
  assert.equal(flash.reduction, 12);
  assert.equal(flash.degatsApresChamp, 3);
  // Sans porteurId fourni, l'exclusion reste explicite.
  const flash2 = resoudreChampForce({ champ: conversion, degatsEntrants: 15, lancer: () => 12 });
  assert.equal(flash2.flashZone, true);
  assert.equal(flash2.porteurExclu, true);
  assert.equal('porteurId' in flash2, false);
  // Pas de flash sous 10 réduits : pas d'exclusion à signaler.
  const sansFlash = resoudreChampForce({ champ: conversion, degatsEntrants: 15, lancer: () => 9 });
  assert.equal(sansFlash.flashZone, false);
  assert.equal('porteurExclu' in sansFlash, false);
  // Le réfracteur ne flash jamais (p. 142).
  const refr = resoudreChampForce({ champ: { id: 'refractor', protection: '1d10', overload: 10, actif: true }, degatsEntrants: 9, lancer: () => 9 });
  assert.equal(refr.flashZone, false);
  assert.equal('porteurExclu' in refr, false);
  // Surcharge (dégâts >= Overload) : dégâts annulés, champ hors service (p. 142) ; décision du MJ (27/11) :
  // un champ de conversion qui annule ainsi 10 dégâts ou plus déclenche aussi son flash, porteur exclu.
  const surcharge = resoudreChampForce({ champ: conversion, degatsEntrants: 20, lancer: () => 12, porteurId: 'pj-1' });
  assert.deepEqual(surcharge, { degatsApresChamp: 0, surcharge: true, horsService: true, flashZone: true, page: 142, porteurExclu: true, porteurId: 'pj-1' });
  // Un réfracteur en surcharge n'a jamais de flash.
  const surchargeRefr = resoudreChampForce({ champ: { id: 'refractor', protection: '1d10', overload: 10, actif: true }, degatsEntrants: 12, lancer: () => 3 });
  assert.equal(surchargeRefr.flashZone, false);
});

test('resoudreChampForce : la réduction du seuil de flash est plafonnée aux dégâts entrants (p. 142)', () => {
  const conversion = { id: 'conversion', protection: '2d10', overload: 20, actif: true, horsService: false };
  // Lancer 14 mais seulement 5 dégâts entrants : réduction réelle 5 < 10 -> pas de flash.
  const r = resoudreChampForce({ champ: conversion, degatsEntrants: 5, lancer: () => 14 });
  assert.equal(r.reduction, 5);
  assert.equal(r.degatsApresChamp, 0);
  assert.equal(r.flashZone, false);
  // Exactement 10 dégâts entrants réduits -> flash (p. 142).
  const r10 = resoudreChampForce({ champ: conversion, degatsEntrants: 10, lancer: () => 20, porteurId: 'pj2' });
  assert.equal(r10.reduction, 10);
  assert.equal(r10.flashZone, true);
  assert.equal(r10.porteurExclu, true);
  assert.equal(r10.porteurId, 'pj2');
});
// ---------------------------------------------------------------------------
// 2. Alias d'ids de champs de force (CHAMPS_FORCE moteur vs catalogues donnees/)
// ---------------------------------------------------------------------------

test('champForceDe : les deux formes d\'id renvoient la même définition figée de CHAMPS_FORCE', () => {
  assert.equal(champForceDe('refractor'), CHAMPS_FORCE.refractor);
  assert.equal(champForceDe('champ-refracteur'), CHAMPS_FORCE.refractor);
  assert.equal(champForceDe('conversion'), CHAMPS_FORCE.conversion);
  assert.equal(champForceDe('champ-de-conversion'), CHAMPS_FORCE.conversion);
  assert.equal(champForceDe('icon-of-the-just'), CHAMPS_FORCE['icon-of-the-just']);
  // p. 142 : le rosarius est une variante de champ de conversion de l'Ecclesiarchie.
  assert.equal(champForceDe('rosarius'), CHAMPS_FORCE.conversion);
  assert.equal(champForceDe('id-inconnu'), null);
  assert.equal(champForceDe(null), null);
  // Valeurs du tableau p. 142 : réfracteur 1d10/surcharge 10, conversion 2d10/surcharge 20.
  assert.equal(champForceDe('champ-refracteur').protection, '1d10');
  assert.equal(champForceDe('champ-refracteur').overload, 10);
  assert.equal(champForceDe('champ-de-conversion').protection, '2d10');
  assert.equal(champForceDe('champ-de-conversion').overload, 20);
});

test('champForceDe : chaque id de champ de force présent dans imperium/donnees/*.js se résout', () => {
  const ids = new Set(Object.keys(CHAMPS_FORCE));
  // Catalogues de champs de force (protections Core p. 142, Inquisition p. 92).
  for (const c of [...CHAMPS_FORCE_CORE, ...CHAMPS_FORCE_INQUISITION]) ids.add(c.id);
  // Champs de force des bestiaires (champForce des profils, p. 142).
  const dirDonnees = join(racine, 'imperium/donnees');
  for (const f of readdirSync(dirDonnees)) {
    if (!f.endsWith('.js')) continue;
    const src = readFileSync(join(dirDonnees, f), 'utf8');
    for (const m of src.matchAll(/champForce:\s*\{\s*id:\s*'([^']+)'/g)) ids.add(m[1]);
  }
  assert.ok(ids.size >= 5, `ids de champs relevés : ${[...ids].join(', ')}`);
  for (const id of ids) {
    const def = champForceDe(id);
    assert.ok(def, `champForceDe('${id}') doit se résoudre`);
    assert.ok(Object.prototype.hasOwnProperty.call(CHAMPS_FORCE, def.id), `'${id}' -> définition CHAMPS_FORCE ('${def.id}')`);
  }
  // Les id relevés incluent bien les deux formes.
  for (const attendu of ['refractor', 'champ-refracteur', 'conversion', 'champ-de-conversion', 'icon-of-the-just']) { // rosarius : réfracteur dans le profil du Prêtre (MJ, 27/12/2026)
    assert.ok(ids.has(attendu), `id attendu présent dans les catalogues : ${attendu}`);
  }
});

test('resoudreChampForce : un champ de profil avec un id de catalogue retombe sur le tableau p. 142', () => {
  // Forme catalogue 'champ-de-conversion' : protection 2d10, surcharge 20, flash sur 10+ réduits.
  const conv = resoudreChampForce({ champ: { id: 'champ-de-conversion', actif: true }, degatsEntrants: 15, lancer: () => 12, porteurId: 'pj3' });
  assert.equal(conv.flashZone, true);
  assert.equal(conv.porteurExclu, true);
  assert.equal(conv.porteurId, 'pj3');
  assert.equal(conv.degatsApresChamp, 3);
  assert.equal(conv.page, 142);
  // Forme catalogue 'champ-refracteur' : 1d10, surcharge 10, jamais de flash (p. 142).
  const refr = resoudreChampForce({ champ: { id: 'champ-refracteur', actif: true }, degatsEntrants: 9, lancer: () => 5 });
  assert.equal(refr.reduction, 5);
  assert.equal(refr.flashZone, false);
  assert.equal(refr.page, 142);
  const refrS = resoudreChampForce({ champ: { id: 'champ-refracteur', actif: true }, degatsEntrants: 10, lancer: () => 9 });
  assert.equal(refrS.surcharge, true);
  // Rosarius (variante de conversion, p. 142) : flash sur 10+ réduits.
  const ros = resoudreChampForce({ champ: { id: 'rosarius', actif: true }, degatsEntrants: 15, lancer: () => 11 });
  assert.equal(ros.flashZone, true);
  assert.equal(ros.porteurExclu, true);
});
// ---------------------------------------------------------------------------
// 3. Tankbuster : un jet de 100 est toujours un échec (p. 188), jamais un critique raté (MRG p. 113)
// ---------------------------------------------------------------------------

test('estCritiqueTankbuster : critique sur multiple de 10 uniquement si le test est réussi', () => {
  // Comportement de référence conservé : un seul argument = test supposé réussi.
  assert.equal(estCritiqueTankbuster(10), true);
  assert.equal(estCritiqueTankbuster(20), true);
  assert.equal(estCritiqueTankbuster(11), false); // double géré par la règle des doubles (p. 213)
  // p. 188 : 96-00 est toujours un échec, même avec un seuil >= 96.
  const t100 = prevoirTest({ seuil: 99, jet: 100, difficulte: 'intermediaire', kind: 'tir' });
  assert.equal(t100.reussi, false);
  assert.equal(estCritiqueTankbuster(100, t100.reussi), false); // 100 raté = pas de critique Tankbuster
  assert.equal(estCritiqueTankbuster(100, false), false);
  // Un test réussi en multiple de 10 reste un critique (MRG p. 113).
  const t30 = prevoirTest({ seuil: 50, jet: 30, difficulte: 'intermediaire', kind: 'tir' });
  assert.equal(t30.reussi, true);
  assert.equal(estCritiqueTankbuster(30, t30.reussi), true);
  assert.equal(estCritiqueTankbuster(30, true), true);
  // Un test raté en multiple de 10 (ex. 80 vs seuil 30) n'est pas un critique.
  const t80 = prevoirTest({ seuil: 30, jet: 80, difficulte: 'intermediaire', kind: 'tir' });
  assert.equal(t80.reussi, false);
  assert.equal(estCritiqueTankbuster(80, t80.reussi), false);
});

// ---------------------------------------------------------------------------
// 4. malusControle -10 (Engine/Wing Hit, MRG p. 72) remis à zéro par la réparation (MRG p. 71)
// ---------------------------------------------------------------------------

test('reparerVehiculeEnCombat : la réparation d\'un cran de vitesse remet malusControle à zéro (MRG p. 71-72)', () => {
  const technicien = { id: 't1', competences: { Tech: 60 } }; // seuil 60 - 30 = 30
  // Touche moteur subie : vitesse 'lente', malusControle -10 (MRG p. 72).
  const vehicule = { id: 'v1', vitesse: 'lente', bossele: 2, malusControle: -10 };
  // Succès (jet 25 vs seuil 30) + réparation 'vitesse' : cran restauré, malus remis à zéro.
  let r = reparerVehiculeEnCombat({ vehicule, technicien, choix: ['vitesse'], vitesseMax: 'veloce' }, desScriptes({ d100: [25] }));
  assert.equal(r.reussi, true);
  assert.deepEqual(r.reparationsAppliquees, ['vitesse']);
  assert.equal(r.vehicule.vitesse, 'normale');
  assert.equal(r.vehicule.malusControle, 0); // MRG p. 71-72 : réparation correspondante du touche-moteur
  // Une autre réparation (bossele) ne remet pas le malus à zéro.
  r = reparerVehiculeEnCombat({ vehicule, technicien, choix: ['bossele'] }, desScriptes({ d100: [25] }));
  assert.deepEqual(r.reparationsAppliquees, ['bossele']);
  assert.equal(r.vehicule.malusControle, -10); // inchangé hors réparation du moteur
  // Échec de la réparation : malus conservé, blessure du réparateur (PL p. 103).
  r = reparerVehiculeEnCombat({ vehicule, technicien, choix: ['vitesse'], vitesseMax: 'veloce' }, desScriptes({ d100: [90] }));
  assert.equal(r.reussi, false);
  assert.equal(r.vehicule.vitesse, 'lente');
  assert.equal(r.vehicule.malusControle, -10);
  assert.equal(r.blessureReparateur, 1);
});

test('roulerCritiqueVehicule : une 2e touche moteur/aile ne cumule pas le -10 (livre muet, choix outil, MRG p. 72)', () => {
  const pilote = { id: 'p1', competences: { Pilotage: 50 } };
  // 1re touche 14-15 aéronef : -1 cran de vitesse et malusControle -10 (MRG p. 72).
  const des1 = desScriptes({ d100: [50], lancer: [['1d10', 10]] }); // K5 : 10 + bonus 4 = 14 ; contrôle Difficult (-10) : 50 vs 40 réussi
  const r1 = roulerCritiqueVehicule({ vehicule: { id: 'a1', type: 'aeronef', vitesse: 'normale' }, bonus: 4, pilote }, des1);
  assert.equal(r1.effet, 'mobilite');
  assert.equal(r1.vehicule.vitesse, 'lente');
  assert.equal(r1.vehicule.malusControle, -10);
  // 2e touche 14-15 : le malus reste -10 (pas de cumul), vitesse passe sous « lente » -> hors de contrôle.
  const des2 = desScriptes({ d100: [50], lancer: [['1d10', 10]] }); // K5 : 10 + bonus 5 = 15
  const r2 = roulerCritiqueVehicule({ vehicule: r1.vehicule, bonus: 5, pilote }, des2);
  assert.equal(r2.vehicule.malusControle, -10); // pas de -20 : le livre ne prévoit pas de cumul
  assert.equal(r2.vehicule.vitesse, 'immobilise');
  assert.equal(r2.vehicule.horsDeControle, true); // sous « lente », l'aéronef est hors de contrôle (p. 72)
});

// ---------------------------------------------------------------------------
// 5. Vocabulaire de regles.js : DR (pas SL), Endurance (pas Fortitude), difficultés et états français
// ---------------------------------------------------------------------------

test('regles.js : libellés, messages et commentaires en français (DR, Endurance, difficultés p. 188, états p. 356)', () => {
  const src = readFileSync(new URL('../../../imperium/regles.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /\bSL\b/, 'jamais « SL », toujours « DR »');
  assert.doesNotMatch(src, /Fortitude/, 'caractéristique Fortitude -> Endurance');
  for (const en of ['Challenging (+0)', 'Routine (+20)', 'Hard (-20)', 'Very Hard (-30)', 'Difficult (-10)', 'Very Easy (+60)', 'Easy (+40)']) {
    assert.ok(!src.includes(en), `difficulté anglaise absente des commentaires : ${en}`);
  }
  for (const en of ['Restrained', 'Stunned', 'Unconscious', 'Incapacitated', 'Blinded', 'Deafened']) {
    assert.ok(!src.includes(en), `nom d'état anglais absent : ${en}`);
  }
});
