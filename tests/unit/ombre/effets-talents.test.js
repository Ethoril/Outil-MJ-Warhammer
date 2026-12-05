// Lot O5f (2) — Effets chiffrables des talents des voies du livre de base (`ombre/donnees/effets-talents-ldb.js`),
// pour le moteur des talents (lot O6e). Décision du MJ (04/12/2026) : un talent qui touche un jet, un dégât, la Défense,
// la Vitesse ou une action s'applique automatiquement ; les autres restent en texte avec leur page.
// Tests d'acceptation écrits avant le code (Claude).
//
// Langage d'effets (une entrée par talent, clé `<id de la voie>/<niveau>/<nom>`) :
//   { cle, voieId, niveau, nom, page, automatise: boolean, effets: [effet], rappel: string|null }
// effet :
//   { type: 'avantage', n, sur, attribut?, condition? }        sur : 'attaque' | 'attaque-arme' | 'attaque-melee' |
//                                                               'attaque-distance' | 'attaque-sort' | 'test'
//   { type: 'degats', expression, sur, condition? }             dégâts supplémentaires d'une attaque qui touche
//   { type: 'degats-20', expression, sur, condition? }          dégâts supplémentaires sur un jet d'attaque 20+
//   { type: 'caracteristique', carac, valeur, condition? }      carac : 'defense' | 'sante' | 'vitesse' | 'perception' |
//                                                               'puissance' | 'folie' | 'corruption'
//   { type: 'immunite', afflictions: [ids], degats: [sources] }
//   { type: 'action', nom, declenchee: boolean, utilisations: 'repos'|'round'|null, soin?: 'vitesse-guerison'|expression }
// `condition` : texte du livre que le MJ coche quand il s'applique (jamais décidée par le moteur).
// Un talent sans effet de ce langage : automatise false, effets [], rappel = son texte.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { EFFETS_TALENTS_LDB } from '../../../ombre/donnees/effets-talents-ldb.js';
import { VOIES_LDB } from '../../../ombre/donnees/voies-ldb.js';
import { AFFLICTIONS } from '../../../ombre/regles.js';

const e = (voie, niveau, nom) => EFFETS_TALENTS_LDB.find(x => x.nom === nom && x.niveau === niveau && x.voieId === VOIES_LDB.find(v => v.nom === voie).id);
const TYPES = ['avantage', 'degats', 'degats-20', 'caracteristique', 'immunite', 'action', 'attaque-propre', 'reduction-desavantages', 'demi-degats', 'relance'];
const PAR = ['rang-sort', 'puissance', 'mod-force'];
const SUR = ['attaque', 'attaque-arme', 'attaque-melee', 'attaque-distance', 'attaque-sort', 'test'];
const CARACS = ['defense', 'sante', 'vitesse', 'perception', 'puissance', 'folie', 'corruption'];
const EXPR = /^\d+(d\d+)?( [+-] \d+)?$/;

test('une entrée par talent des voies (niveaux et listes de choix), avec la page de son niveau', () => {
  let n = 0;
  for (const v of VOIES_LDB) for (const l of v.listes ?? []) n += l.talents.length;
  for (const v of VOIES_LDB) for (const niv of v.niveaux) for (const t of niv.talents) {
    n++;
    const x = e(v.nom, niv.niveau, t.nom);
    assert.ok(x, `${v.nom} ${niv.niveau} ${t.nom}`);
    assert.equal(x.page, niv.page);
  }
  // les talents d'ascendance (« ascendance/… », lot O5g) ont leur propre test : ascendances-ldb.test.js
  const desVoies = EFFETS_TALENTS_LDB.filter(x => !x.cle.startsWith('ascendance/'));
  assert.equal(desVoies.length, n);
  assert.equal(new Set(EFFETS_TALENTS_LDB.map(x => x.cle)).size, EFFETS_TALENTS_LDB.length);
});

test('chaque effet suit le langage ; un talent non automatisé garde son texte en rappel', () => {
  for (const x of EFFETS_TALENTS_LDB) {
    assert.equal(x.automatise, x.effets.length > 0, x.cle);
    if (!x.automatise) assert.ok(x.rappel && x.rappel.length > 10, x.cle);
    for (const f of x.effets) {
      assert.ok(TYPES.includes(f.type), `${x.cle} : ${f.type}`);
      if (f.type === 'avantage') { assert.ok(Number.isInteger(f.n) && f.n !== 0, x.cle); assert.ok(SUR.includes(f.sur), `${x.cle} : ${f.sur}`); }
      if (f.type === 'degats' || f.type === 'degats-20') { assert.match(f.expression, EXPR, x.cle); assert.ok(SUR.includes(f.sur), x.cle); }
      if (f.type === 'caracteristique') { assert.ok(CARACS.includes(f.carac), `${x.cle} : ${f.carac}`); assert.ok(Number.isInteger(f.valeur), x.cle); }
      if (f.type === 'immunite') for (const a of f.afflictions ?? []) assert.ok(AFFLICTIONS[a], `${x.cle} : ${a}`);
      if (f.type === 'action') assert.ok(f.nom, x.cle);
      if (f.par !== undefined) assert.ok(PAR.includes(f.par), `${x.cle} : par ${f.par}`);
      if (f.choix !== undefined) assert.equal(typeof f.choix, 'string', x.cle);
      if (f.etend !== undefined) assert.ok(EFFETS_TALENTS_LDB.some(y => y.cle === f.etend), `${x.cle} : étend ${f.etend}`);
      if (f.type === 'attaque-propre') assert.match(f.expression, EXPR, x.cle);
      if (f.type === 'reduction-desavantages') assert.ok(Number.isInteger(f.n) && f.n > 0, x.cle);
      if (f.attribut) assert.ok(['force', 'agilite', 'intellect', 'volonte', 'perception'].includes(f.attribut), x.cle);
    }
  }
});

test('Guerrier (p. 55) : Prouesse martiale +1d6 aux attaques d’arme ; Frappe puissante +1d6 sur 20+ ; Reprendre votre souffle, action déclenchée à son tour, une fois par repos', () => {
  assert.deepEqual(e('Guerrier', 2, 'Prouesse martiale').effets, [{ type: 'degats', expression: '1d6', sur: 'attaque-arme' }]);
  assert.deepEqual(e('Guerrier', 2, 'Frappe puissante').effets, [{ type: 'degats-20', expression: '1d6', sur: 'attaque' }]);
  const r = e('Guerrier', 1, 'Reprendre votre souffle').effets[0];
  assert.equal(r.type, 'action');
  assert.equal(r.utilisations, 'repos');
  assert.equal(r.soin, 'vitesse-guerison');
});

test('Brute (p. 82) : Musclé, 1 avantage aux jets d’attaque et tests de Force', () => {
  const f = e('Brute', 7, 'Musclé').effets;
  assert.ok(f.some(x => x.type === 'avantage' && x.n === 1 && x.sur === 'test' && x.attribut === 'force'));
  assert.ok(f.some(x => x.type === 'avantage' && x.n === 1 && x.sur.startsWith('attaque')));
});

test('Paladin (p. 72) : Vigueur divine, immunité aux afflictions malade et empoisonné et aux dégâts des maladies et poisons', () => {
  const f = e('Paladin', 6, 'Vigueur divine').effets.find(x => x.type === 'immunite');
  assert.deepEqual([...f.afflictions].sort(), ['empoisonne', 'malade']);
  assert.ok(f.degats.includes('poison') && f.degats.some(d => /maladie/.test(d)));
});

test('Roublard (p. 56) : Sales tours, +1d6 sous la condition « jet d’attaque avec 1 avantage », que le MJ coche', () => {
  const f = e('Roublard', 5, 'Sales tours').effets;
  assert.equal(f.length, 1);
  assert.equal(f[0].type, 'degats');
  assert.equal(f[0].expression, '1d6');
  assert.match(f[0].condition, /avantage/);
});

test('un talent purement narratif reste un rappel (Langues, choix de talent…) : Talent de roublard', () => {
  const x = e('Roublard', 2, 'Talent de roublard');
  assert.equal(x.automatise, false);
  assert.match(x.rappel, /Choisissez un talent de roublard/);
});
