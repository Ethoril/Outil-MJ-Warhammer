// Lot O6c — Saisie des dés de L'Ombre (`ombre/saisie-des.js`), sur le modèle d'Imperium : le MJ saisit chaque dé
// dans sa case ou clique « Lancer » (comportement de Warhammer) ; une case par d6 d'avantage (décision du MJ du 04/12).
// Le module sonde le moteur sur une copie pour lister les dés attendus, sans relire aucune règle.
// Tests d'acceptation écrits avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { composerRencontre, commencerCombat, poserAffliction } from '../../../ombre/rencontre.js';
import { validerEntier, tirerCase, fournisseurStrict, sondeAction } from '../../../ombre/saisie-des.js';

const ALDRIC = { nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 },
  armure: 'mailles', attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2' }] };
const GOBELIN = BESTIAIRE_LDB.find(c => c.nom === 'Gobelin');

function rencontre() {
  let r = creerReserve();
  r = ajouterProfil(r, ALDRIC);
  r = ajouterProfil(r, { ...GOBELIN, id: 'gobelin' });
  const s = commencerCombat(composerRencontre(r, [{ profilId: 'aldric' }, { profilId: 'gobelin' }]), fournisseurStrict());
  return poserAffliction(s, { id: 'aldric', affliction: 'affaibli' });
}
const ATTAQUE = { action: 'attaquer', params: { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 } };

test('valider une saisie : entier dans les bornes, message en français sinon', () => {
  assert.deepEqual(validerEntier('12', { min: 1, max: 20, libelle: 'd20' }), { ok: true, valeur: 12 });
  for (const v of ['', ' ', '2.5', 'x', '0', '21']) assert.equal(validerEntier(v, { min: 1, max: 20, libelle: 'd20' }).ok, false, v);
  assert.match(validerEntier('21', { min: 1, max: 20, libelle: 'd20' }).message, /d20 : 21 est hors limites/);
});

test('bouton « Lancer » : d20, d6, d3 et expressions de dégâts dans leurs bornes', () => {
  const bas = () => 0, haut = () => 0.9999;
  assert.equal(tirerCase('d20', bas), 1);
  assert.equal(tirerCase('d20', haut), 20);
  assert.equal(tirerCase('d6', haut), 6);
  assert.equal(tirerCase('d3', haut), 3);
  assert.equal(tirerCase('2d6 + 1', bas), 3);
  assert.equal(tirerCase('2d6 + 1', haut), 13);
  assert.equal(tirerCase('1d3', haut), 3);
  assert.equal(tirerCase('4', haut), 4);
  assert.throws(() => tirerCase('beaucoup'), RangeError);
});

test('fournisseur strict : consomme les saisies, une constante ne consomme rien, un dé manquant lève RangeError', () => {
  const f = fournisseurStrict({ d20: [12], d6: [3], d3: [2], lancers: [7] });
  assert.equal(f.d20(), 12);
  assert.equal(f.d6(), 3);
  assert.equal(f.d3(), 2);
  assert.equal(f.lancer('3'), 3);
  assert.equal(f.lancer('2d6'), 7);
  assert.throws(() => f.d20(), RangeError);
  assert.throws(() => f.lancer('1d6'), RangeError);
});

test('sonde d’une attaque d’un PJ affaibli : une case d20 puis une case d6 de désavantage ; rien n’est joué', () => {
  const s = rencontre();
  const avant = JSON.stringify(s);
  const r = sondeAction(s, ATTAQUE);
  assert.deepEqual(r.champs.slice(0, 2).map(c => c.type), ['d20', 'd6']);
  assert.match(r.champs[0].libelle, /attaque/i);
  assert.match(r.champs[1].libelle, /désavantage/i);
  assert.equal(r.pret, false);
  assert.equal(JSON.stringify(s), avant, 'la rencontre n’est pas modifiée');
});

test('sonde : une fois le jet saisi et l’attaque réussie, la case des dégâts « 1d6 + 2 » apparaît ; tout saisi = prêt', () => {
  const s = rencontre();
  const touche = sondeAction(s, ATTAQUE, { d20: [12], d6: [1] });
  assert.deepEqual(touche.champs.map(c => c.type), ['d20', 'd6', 'lancer']);
  assert.equal(touche.champs[2].des, '1d6 + 2');
  assert.equal(touche.champs[0].valeurSaisie, 12);
  assert.equal(touche.pret, false);
  assert.equal(sondeAction(s, ATTAQUE, { d20: [12], d6: [1], lancers: [5] }).pret, true);
  const rate = sondeAction(s, ATTAQUE, { d20: [2], d6: [6] });
  assert.deepEqual(rate.champs.map(c => c.type), ['d20', 'd6'], 'raté : pas de dégâts à saisir');
  assert.equal(rate.pret, true);
});

test('sonde : une action refusée par le moteur rend son motif (abri total)', () => {
  const r = sondeAction(rencontre(), { action: 'attaquer', params: { ...ATTAQUE.params, abri: 'total' } });
  assert.equal(r.pret, false);
  assert.match(r.erreur, /abri total/i);
});

test('sonde : actions couvertes (test, sort, Folie, Corruption, Concentration, fin de round, début du combat)', () => {
  const s = rencontre();
  for (const action of ['testAttribut', 'lancerSortEnCombat', 'gagnerFolieEnCombat', 'gagnerCorruptionEnCombat', 'testerConcentration', 'finirRound', 'commencerCombat']) {
    const r = sondeAction(s, { action, params: { id: 'aldric', attribut: 'force', gain: 1 } });
    assert.ok(Array.isArray(r.champs), action);
  }
  assert.throws(() => sondeAction(s, { action: 'inconnue', params: {} }), RangeError);
});

test('module sans DOM ; seuls imports permis : modules du jeu et la saisie commune (pure, sans import)', () => {
  const src = readFileSync(new URL('../../../ombre/saisie-des.js', import.meta.url), 'utf8');
  const imports = [...src.matchAll(/^\s*(?:import|export)\s[^;]*?from\s+['"]([^'"]+)['"]/gm)].map(m => m[1]);
  for (const i of imports) assert.ok(['./regles.js', './rencontre.js', './tour.js', './magie.js', '../js/core/saisie-commune.js'].includes(i), i);
  assert.equal(/document\.|window\./.test(src), false);
  // Lot 7A : l'analyse stricte des expressions et la validation viennent du module commun, lui-même pur et sans import.
  const commune = readFileSync(new URL('../../../js/core/saisie-commune.js', import.meta.url), 'utf8');
  assert.equal(/^\s*(?:import|export)\s[^;]*?from\s/m.test(commune), false, 'saisie-commune.js n’importe rien');
  assert.equal(/document\.|window\./.test(commune), false);
});
