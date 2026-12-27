// Cthulhu 7e, lot 5a : CA1 (catalogue des 20 sorts + tables 1 et 2 p. 164-165), CA2 (Points de magie),
// CA8 (sorts connus facultatifs sur un profil), CA11 (compatibilité anciennes rencontres/réserves et annulation).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import {
  SORTS_CATALOGUE, LISTE_SORTS, TABLES_EFFETS_COLLATERAUX, trouverSort, effetCollateral, sortsProposes
} from '../../../cthulhu/sorts.js';
import { pmMax, tauxRegenerationPm, recupererPm, depensePm } from '../../../cthulhu/regles.js';
import { ajouterProfil, trouverProfil, modifierProfil, recupererPmReserve, fixerPmReserve } from '../../../cthulhu/profils.js';
import { reserveDeDepart } from '../../../cthulhu/donnees-depart.js';
import * as R from '../../../cthulhu/rencontre.js';
import { creerSeance, corrigerSuivi, reconstruireReserve, verifierRencontre } from '../../../cthulhu/seance.js';

const carac = (POU = 65, CON = 60, TAI = 55, DEX = 80) => ({ FOR: 55, CON, TAI, DEX, APP: 60, INT: 70, POU, EDU: 65 });
const HALE = {
  id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: carac(65, 60, 55, 80), chance: 70,
  competences: { 'Corps à corps': 45, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38'
};
const SORCIER_PUISSANT = {
  id: 'nyar', nom: 'Grand Prêtre', kind: 'PNJ', camp: 'ennemi', carac: carac(205, 80, 70, 60),
  competences: { 'Corps à corps': 40, Esquive: 30 }, armeMelee: 'poing'
};
const MAGE_100 = {
  id: 'mage100', nom: 'Mage 100', kind: 'PJ', carac: carac(100, 60, 60, 60), chance: 50,
  competences: { Esquive: 30 }, armeMelee: 'poing'
};
const MAGE_101 = {
  id: 'mage101', nom: 'Mage 101', kind: 'PJ', carac: carac(101, 60, 60, 60), chance: 50,
  competences: { Esquive: 30 }, armeMelee: 'poing'
};

const reserveBase = () => [HALE, SORCIER_PUISSANT, MAGE_100, MAGE_101].reduce((r, p) => ajouterProfil(r, p), reserveDeDepart());

const desFixes = (d100 = [], lancers = []) => {
  const j = [...d100], l = [...lancers];
  return {
    d100() { if (!j.length) throw new RangeError('d100 manquant'); const v = j.shift(); return { jet: v, candidats: [v] }; },
    lancer(e) { if (/^[+-]?\d+$/.test(String(e).trim())) return Number(e); if (!l.length) throw new RangeError(`lancer manquant : ${e}`); return l.shift(); }
  };
};

// --- CA1 : Catalogue des 20 sorts et Tables 1 & 2 (p. 164-165) --------------------------------------------------------

test('CA1 · catalogue : 20 sorts chiffrés avec pages vérifiées sur image, champs absents du livre vides (null)', () => {
  assert.equal(LISTE_SORTS.length, 20);
  assert.equal(Object.keys(SORTS_CATALOGUE).length, 20);
  // Vérifications issues de la relecture sur images (sorts-relecture.md)
  assert.equal(trouverSort('poussiere-suleiman').page, 262, 'image PDF 264 = p. 262, pas 261');
  assert.deepEqual(trouverSort('chant-hastur').pages, [233, 234]);
  assert.ok(trouverSort('chant-hastur').approfondie, 'version approfondie p. 234 relevée sur l’image');
  assert.deepEqual(trouverSort('deflagration-mentale').pages, [238, 239]);
  // Champs que le livre ne donne pas restent null
  assert.equal(trouverSort('fletrissement').portee, null);
  assert.equal(trouverSort('fusion-chair').opposition, null);
  assert.equal(trouverSort('poussiere-suleiman').coutSAN, null);
  assert.equal(trouverSort('brume-rlyeh').coutSAN, null);
  assert.equal(trouverSort('instiller-peur').duree, null);
  assert.equal(trouverSort('malediction-azathoth').degats, null, 'perte de POU, pas dégâts PV');
  for (const s of LISTE_SORTS) {
    assert.ok(s.id && s.nom && Number.isInteger(s.page), s.id);
    assert.equal(typeof s.puissant, 'boolean', s.id);
    assert.ok(typeof s.joue === 'string' && s.joue.length > 0, `${s.id} : ce qui est joué`);
    assert.equal(s.coutPOU, null, `${s.id} : aucun des 20 sorts de base ne sacrifie de POU`);
  }
});

test('CA1 · tables 1 et 2 des effets collatéraux (Gardien p. 164) : 8 entrées chacune', () => {
  assert.equal(TABLES_EFFETS_COLLATERAUX.table1.length, 8);
  assert.equal(TABLES_EFFETS_COLLATERAUX.table2.length, 8);
  assert.match(effetCollateral(1, 1).texte, /Vision obscurcie/i);
  assert.match(effetCollateral(1, 8).texte, /monstre du Mythe/i);
  assert.match(effetCollateral(2, 1).texte, /Tremblement de terre/i);
  assert.match(effetCollateral(2, 5).texte, /2D10/);
  assert.match(effetCollateral(2, 8).texte, /divinité du Mythe/i);
});

// --- CA2 : Points de magie --------------------------------------------------------------------------------------------

test('CA2 · formules pures de PM : max = floor(POU/5), régénération 1/h, 2 si POU > 100, 3 si > 200, surplus conservé', () => {
  assert.equal(pmMax(65), 13);
  assert.equal(pmMax(64), 12);
  assert.equal(tauxRegenerationPm(65), 1);
  assert.equal(tauxRegenerationPm(100), 1, 'strictement supérieur à 100 (p. 162)');
  assert.equal(tauxRegenerationPm(101), 2);
  assert.equal(tauxRegenerationPm(200), 2);
  assert.equal(tauxRegenerationPm(201), 3);
  assert.equal(recupererPm({ pm: 5, pmMax: 13, pou: 65, heures: 3 }), 8);
  assert.equal(recupererPm({ pm: 11, pmMax: 13, pou: 65, heures: 10 }), 13, 'jamais au-delà du maximum');
  assert.equal(recupererPm({ pm: 18, pmMax: 13, pou: 65, heures: 4 }), 18, 'ne rogne jamais un surplus (p. 163)');
  assert.deepEqual(depensePm({ pm: 5, cout: 16 }), { pm: 0, prisSurPm: 5, debordementPV: 11 });
});

test('CA2 · PM suivis en rencontre, reportés sur la réserve, champ absent = max, fixerPm et recupererPm', () => {
  let r = reserveBase();
  let s = R.commencerRound(R.composerRencontre(r, ['hale', 'mage100', 'mage101', 'nyar']));
  assert.equal(R.pmDe(R.participant(s, 'hale')), 13);
  assert.equal(R.pmMaxDe(R.participant(s, 'hale')), 13);
  assert.equal(R.pmDe(R.participant(s, 'nyar')), 41);

  // Surplus permis au-dessus du max (p. 163)
  s = R.fixerPm(s, { id: 'hale', pm: 20 });
  assert.equal(R.pmDe(R.participant(s, 'hale')), 20);
  // Récupération par heures ne rogne pas le surplus
  s = R.recupererPm(s, { id: 'hale', heures: 5 });
  assert.equal(R.pmDe(R.participant(s, 'hale')), 20, 'surplus intact');

  // Fixer sous le max puis récupérer selon POU (> 100 -> 2/h, > 200 -> 3/h)
  s = R.fixerPm(s, { id: 'hale', pm: 4 });
  s = R.fixerPm(s, { id: 'mage100', pm: 10 });
  s = R.fixerPm(s, { id: 'mage101', pm: 10 });
  s = R.fixerPm(s, { id: 'nyar', pm: 10 });
  s = R.recupererPm(s, { heures: 3 });
  assert.equal(R.pmDe(R.participant(s, 'hale')), 7, '65 POU : +1/h × 3');
  assert.equal(R.pmDe(R.participant(s, 'mage100')), 13, '100 POU : +1/h × 3');
  assert.equal(R.pmDe(R.participant(s, 'mage101')), 16, '101 POU : +2/h × 3');
  assert.equal(R.pmDe(R.participant(s, 'nyar')), 19, '205 POU : +3/h × 3');

  // Report sur la réserve comme les PV + reprise à la rencontre suivante
  const r2 = R.reporterSurReserve(r, s);
  assert.equal(trouverProfil(r2, 'hale').suivi.pm, 7);
  const s2 = R.composerRencontre(r2, ['hale']);
  assert.equal(R.pmDe(R.participant(s2, 'hale')), 7);

  // Récupération et réglage sur la réserve hors rencontre
  const r3 = recupererPmReserve(r2, { id: 'hale', heures: 4 });
  assert.equal(trouverProfil(r3, 'hale').suivi.pm, 11);
  const rSurplus = fixerPmReserve(r3, { id: 'hale', pm: 22 });
  assert.equal(trouverProfil(rSurplus, 'hale').suivi.pm, 22);
  assert.equal(trouverProfil(recupererPmReserve(rSurplus, { heures: 5 }), 'hale').suivi.pm, 22, 'surplus préservé en réserve');
  const rCorrige = corrigerSuivi(r2, 'hale', { pm: 18 });
  assert.equal(trouverProfil(rCorrige, 'hale').suivi.pm, 18);
});

test('CA2 · débordement PM → PV 1 pour 1, ignore l’armure, suit le chemin normal des PV (blessure grave, CON, mourant, mort)', () => {
  let r = ajouterProfil(reserveBase(), {
    id: 'mage-armure', nom: 'Mage Blindé', kind: 'PNJ', camp: 'pj',
    carac: carac(25, 60, 60, 70), competences: { Esquive: 30 }, armure: 6, armeMelee: 'poing'
  });
  let s = R.commencerRound(R.composerRencontre(r, ['mage-armure', 'nyar']));
  // Mage Blindé : 5 PM (POU 25), 12 PV max, armure 6. Lance Flétrissement à 12 PM (PNJ -> pas de 1er test).
  // Débordement : 12 - 5 = 7 PV (armure 6 ignorée !), 7 ≥ 6 = blessure grave -> jet de CON requis !
  s = R.lancerSort(s, { lanceurId: 'mage-armure', sortId: 'fletrissement', cibleId: 'nyar', pmInvestis: 12 }, desFixes([80])); // CON 80 > 60 -> inconscient !
  const m = R.participant(s, 'mage-armure');
  assert.equal(m.pm, 0);
  assert.equal(m.pv, 5, 'armure 6 ne réduit pas le débordement PM → PV');
  assert.equal(m.blessureGrave, true);
  assert.equal(m.etat, 'inconscient', 'jet de CON raté sur blessure grave');
});

// --- CA8 : Sorts connus facultatifs sur un profil ---------------------------------------------------------------------

test('CA8 · profil.sorts facultatif : absent = tout le catalogue ; présent = filtre les sorts proposés', () => {
  const r = ajouterProfil(reserveBase(), {
    id: 'cultiste-limite', nom: 'Initié', kind: 'PNJ', carac: carac(50), competences: {},
    sorts: ['fletrissement', 'domination']
  });
  assert.equal(sortsProposes(trouverProfil(r, 'hale')).length, 20, 'champ sorts absent -> tout le catalogue');
  assert.equal(Object.hasOwn(trouverProfil(r, 'hale'), 'sorts'), false, 'champ absent non réécrit');
  assert.deepEqual(sortsProposes(trouverProfil(r, 'cultiste-limite')).map(s => s.id), ['fletrissement', 'domination']);
  const rMod = modifierProfil(r, 'cultiste-limite', { sorts: ['tourmenter'] });
  assert.deepEqual(sortsProposes(trouverProfil(rMod, 'cultiste-limite')).map(s => s.id), ['tourmenter']);
});

// --- CA11 : Compatibilité anciennes rencontres/réserves et annulation -------------------------------------------------

test('CA11 · ancienne rencontre sans pm/pmMax/effetsSorts chargée et jouée ; annulation via séance fonctionne', async () => {
  const r = reserveBase();
  const ancienneReserve = JSON.parse(JSON.stringify(r));
  // Ancien suivi sans pm ni sortsMaitrises
  ancienneReserve.profils.find(p => p.id === 'hale').suivi = {
    pv: 8, blessureGrave: false, etat: 'actif', san: 60,
    journeeSan: { sanDebut: 65, perteJour: 5, persistanteDeclenchee: false }, folie: null, chance: 70
  };
  const relue = reconstruireReserve(ancienneReserve);
  const ancienneRencontre = JSON.parse(JSON.stringify(R.commencerRound(R.composerRencontre(relue, ['hale', 'goule']))));
  for (const p of ancienneRencontre.participants) { delete p.pm; delete p.pmMax; delete p.sortsMaitrises; }
  const verifiee = verifierRencontre(ancienneRencontre);
  assert.equal(R.pmDe(R.participant(verifiee, 'hale')), 13, 'champ pm absent lu comme maximum');

  // Annulation d’une action de magie via seance.js
  const seance = creerSeance({ indexedDB: new IDBFactory() });
  await seance.demarrer();
  seance.agir('setup', () => ({ reserve: relue, rencontre: verifiee }));
  seance.agir('fixer-pm', e => ({ ...e, rencontre: R.fixerPm(e.rencontre, { id: 'hale', pm: 9 }) }));
  assert.equal(R.pmDe(R.participant(seance.etat.rencontre, 'hale')), 9);
  seance.annuler();
  assert.equal(R.pmDe(R.participant(seance.etat.rencontre, 'hale')), 13);
  seance.retablir();
  assert.equal(R.pmDe(R.participant(seance.etat.rencontre, 'hale')), 9);
});

test('CA2 · débordement PM → PV jusqu’à 0 PV (mourant) et au-delà des PV max (mort immédiate)', () => {
  const r = ajouterProfil(reserveBase(), {
    id: 'mage-fragile', nom: 'Mage Fragile', kind: 'PNJ', camp: 'pj',
    carac: carac(15, 50, 50, 70), competences: { Esquive: 30 }, armure: 5, armeMelee: 'poing'
  }); // 3 PM, 10 PV max
  // 13 PM dépensés : 3 PM + 10 PV (exactement pvMax -> blessure grave + 0 PV = mourant, sans jet CON)
  let s1 = R.commencerRound(R.composerRencontre(r, ['mage-fragile', 'nyar']));
  s1 = R.lancerSort(s1, { lanceurId: 'mage-fragile', sortId: 'fletrissement', cibleId: 'nyar', pmInvestis: 13 }, desFixes());
  assert.equal(R.participant(s1, 'mage-fragile').etat, 'mourant');
  assert.equal(R.participant(s1, 'mage-fragile').pv, 0);
  // 14 PM dépensés : 3 PM + 11 PV (> 10 PV max -> mort immédiate !)
  let s2 = R.commencerRound(R.composerRencontre(r, ['mage-fragile', 'nyar']));
  s2 = R.lancerSort(s2, { lanceurId: 'mage-fragile', sortId: 'fletrissement', cibleId: 'nyar', pmInvestis: 14 }, desFixes());
  assert.equal(R.participant(s2, 'mage-fragile').etat, 'mort');
});
