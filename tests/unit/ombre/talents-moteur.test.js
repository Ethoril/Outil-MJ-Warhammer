// Lot O6e — Moteur des talents de L'Ombre du Seigneur Démon (`ombre/rencontre.js`, `ombre/saisie-des.js`) : un PJ porte
// la liste de ses talents (clés de `ombre/donnees/effets-talents-ldb.js`) ; les effets sans condition s'appliquent seuls ;
// ceux avec une condition, le MJ les coche pour l'action (décision du MJ du 04/12/2026 : talents automatisés dès la v1).
// Tests d'acceptation écrits avant le code (Claude).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import * as R from '../../../ombre/rencontre.js';
import { sondeAction } from '../../../ombre/saisie-des.js';

const GOB = { ...BESTIAIRE_LDB.find(c => c.nom === 'Gobelin'), id: 'gobelin' };
const pj = talents => ({ id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 20, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 }, talents,
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2', arme: true }] });
function des({ d20 = [], d6 = [], d3 = [], lancer = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6], d3: [...d3], lancer: [...lancer] };
  const appels = [];
  const t = (k, e) => { appels.push(e ?? k); if (!f[k].length) throw new RangeError(`dé ${k} manquant (${e ?? ''})`); return f[k].shift(); };
  return { appels, d20: () => t('d20'), d6: () => t('d6'), d3: () => t('d3'), lancer: e => t('lancer', e) };
}
function rencontre(talents) {
  let r = creerReserve();
  r = ajouterProfil(r, pj(talents));
  r = ajouterProfil(r, GOB);
  return R.commencerCombat(R.composerRencontre(r, [{ profilId: 'aldric' }, { profilId: 'gobelin' }]), des());
}

test('talents applicables à une attaque : les effets sans condition sont proposés cochés, les autres non', () => {
  const s = rencontre(['guerrier/2/Prouesse martiale', 'roublard/5/Sales tours']);
  const liste = R.talentsApplicables(s, { id: 'aldric', action: 'attaque', attaque: 0 });
  const prouesse = liste.find(x => x.cle === 'guerrier/2/Prouesse martiale');
  assert.equal(prouesse.coche, true);
  const sales = liste.find(x => x.cle === 'roublard/5/Sales tours');
  assert.equal(sales.coche, false);
  assert.match(sales.condition, /avantage/);
});

test('Prouesse martiale : +1d6 lancé à part sur une attaque d’arme qui touche (p. 55)', () => {
  const s = rencontre(['guerrier/2/Prouesse martiale']);
  const d = des({ d20: [12], lancer: [4, 3] });
  const r = R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, d);
  assert.deepEqual(d.appels, ['d20', '1d6 + 2', '1d6']);
  assert.equal(R.participant(r, 'gobelin').degats, 7);
  assert.ok(r.journal.some(l => /Prouesse martiale/.test(l.texte)));
});

test('un effet conditionnel ne s’applique que coché par le MJ (Sales tours)', () => {
  const s = rencontre(['roublard/5/Sales tours']);
  const sans = des({ d20: [12], lancer: [4] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, sans);
  assert.deepEqual(sans.appels, ['d20', '1d6 + 2']);
  const avec = des({ d20: [12], lancer: [4, 2] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'roublard/5/Sales tours', index: 0 }] }, avec);
  assert.deepEqual(avec.appels, ['d20', '1d6 + 2', '1d6']);
});

test('Frappe puissante : +1d6 seulement sur un jet d’attaque 20+ (p. 55)', () => {
  const s = rencontre(['guerrier/2/Frappe puissante']);
  const normal = des({ d20: [12], lancer: [4] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, normal);
  assert.deepEqual(normal.appels, ['d20', '1d6 + 2']);
  const vingt = des({ d20: [18], lancer: [4, 5] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 }, vingt);
  assert.deepEqual(vingt.appels, ['d20', '1d6 + 2', '1d6']);
});

test('Musclé : 1 avantage aux tests de Force, appliqué seul (p. 82)', () => {
  const s = rencontre(['brute/7/Musclé']);
  const r = R.testAttribut(s, { id: 'aldric', attribut: 'force' }, des({ d20: [5], d6: [3] }));
  assert.equal(r.dernierTest.net.avantages, 1);
  assert.equal(r.dernierTest.total, 12);
});

test('alternatives : deux effets d’un même groupe ne se cochent pas ensemble (Expert du combat, p. 55)', () => {
  const s = rencontre(['guerrier/5/Expert du combat']);
  assert.throws(() => R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0,
    talents: [{ cle: 'guerrier/5/Expert du combat', index: 0 }, { cle: 'guerrier/5/Expert du combat', index: 1 }] }, des({ d20: [12], lancer: [4, 4] })), RangeError);
});

test('facteur : Châtiment divin, 1d6 par rang du sort dépensé (rang 2 → 2d6) (p. 72)', () => {
  const s = rencontre(['paladin/3/Châtiment divin']);
  const d = des({ d20: [12], lancer: [4, 6] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'paladin/3/Châtiment divin', index: 0, rangSort: 2 }] }, d);
  assert.deepEqual(d.appels, ['d20', '1d6 + 2', '2d6']);
});

test('immunités d’un talent sans condition : Vigueur divine (p. 72)', () => {
  const s = rencontre(['paladin/6/Vigueur divine']);
  const r = R.poserAffliction(s, { id: 'aldric', affliction: 'malade' });
  assert.deepEqual(R.participant(r, 'aldric').afflictions, []);
  assert.equal(R.participant(R.lancerDegats(s, { cibleId: 'aldric', expression: '1d6', source: 'poison' }, des({ lancer: [4] })), 'aldric').degats, 0);
});

test('demi-dégâts d’un talent : Résistance aux éléments contre le feu, quand le MJ le coche (p. 64)', () => {
  const s = rencontre(['druide/9/Résistance aux éléments']);
  const r = R.lancerDegats(s, { cibleId: 'aldric', expression: '2d6', source: 'feu', talents: [{ cle: 'druide/9/Résistance aux éléments', index: 0 }] }, des({ lancer: [7] }));
  assert.equal(R.participant(r, 'aldric').degats, 3);
});

test('actions de talents listées pour l’interface (Reprendre votre souffle, une fois par repos)', () => {
  const s = rencontre(['guerrier/1/Reprendre votre souffle']);
  const actions = R.actionsDeTalents(s, { id: 'aldric' });
  assert.ok(actions.some(a => a.nom === 'Reprendre votre souffle' && a.utilisations === 'repos' && a.soin === 'vitesse-guerison'));
});

test('la sonde demande aussi les dés des talents (case « 1d6 » de Prouesse martiale)', () => {
  const s = rencontre(['guerrier/2/Prouesse martiale']);
  const r = sondeAction(s, { action: 'attaquer', params: { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0 } }, { d20: [12], lancers: [4] });
  assert.deepEqual(r.champs.map(c => c.des), ['d20', '1d6 + 2', '1d6']);
  assert.match(r.champs[2].libelle, /Prouesse martiale/);
});
