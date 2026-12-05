// Lot O6h — Corrections du moteur des talents après la contre-vérification du compte Team (05/12/2026).
// Tests écrits avant le code (Claude). Règles nouvelles :
// - les avantages et les désavantages venus des talents sont comptés séparément ; la réduction de désavantages
//   (Combat à deux armes, p. 63) retire les désavantages AVANT l'annulation un pour un (p. 32) ;
// - un effet qui vise une autre créature (Défi, p. 84 ; Imprécation et Sort amplifié, p. 68) n'est pas appliqué au
//   porteur : son texte reste dans la `condition` des effets restants ; les options de l'Imprécation renforcée sont
//   exclusives (« un des effets suivants », p. 68) : même groupe `choix` ;
// - les effets à condition durables (caractéristique, immunité, demi-dégâts) s'activent sur le participant :
//   `basculerTalent(state, { id, cle, index, actif })` → `p.talentsActifs` (« <clé>#<index> ») ; listés par
//   `talentsApplicables(state, { id, action: 'etat' })` avec `coche` = actif ;
// - pendant une attaque d'arme, les demi-dégâts « armes » de la cible s'appliquent (sans condition, ou activés) ;
// - la liste cochée est contrôlée : talent que le participant n'a pas, ou même effet coché deux fois → RangeError ;
// - un effet `sur: 'attaque'` vaut aussi pour le jet d'attaque d'un sort (« jet d'attaque », p. 55, 81, 82) ;
// - facteur `par: 'rang-sort'` : rang 0 → 0 (Présages, p. 81) ; `min` de l'effet (Cause divine et Châtiment divin,
//   « minimum 1 », p. 72) ; rang inconnu → RangeError ;
// - `attaque-arme` ne vaut pas pour une ligne d'attaque marquée `arme: false` ;
// - les dégâts subis ne sont jamais négatifs (Puissance musculaire avec Force 8).
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { creerReserve, ajouterProfil } from '../../../ombre/profils.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';
import { EFFETS_TALENTS_LDB } from '../../../ombre/donnees/effets-talents-ldb.js';
import * as R from '../../../ombre/rencontre.js';

const GOB = { ...BESTIAIRE_LDB.find(c => c.nom === 'Gobelin'), id: 'gobelin' };
const pj = (talents, extra = {}) => ({ id: 'aldric', nom: 'Aldric', kind: 'PJ', camp: 'pj', sante: 20, vitesse: 10, folie: 0, corruption: 0,
  attributs: { force: 14, agilite: 11, intellect: 10, volonte: 9 }, talents,
  attaques: [{ nom: 'Épée', type: 'melee', bonus: 4, avantages: 0, degats: '1d6 + 2', arme: true },
    { nom: 'Poing', type: 'melee', bonus: 4, avantages: 0, degats: '1', arme: false }], ...extra });
function des({ d20 = [], d6 = [], d3 = [], lancer = [] } = {}) {
  const f = { d20: [...d20], d6: [...d6], d3: [...d3], lancer: [...lancer] };
  const appels = [];
  const t = (k, m) => { appels.push([k, m]); if (!f[k].length) throw new RangeError(`dé ${k} manquant`); return f[k].shift(); };
  return { appels, d20: m => t('d20', m), d6: m => t('d6', m), d3: m => t('d3', m), lancer: (e, m) => t('lancer', e) };
}
function rencontre(talents, extra) {
  let r = creerReserve();
  r = ajouterProfil(r, pj(talents, extra));
  r = ajouterProfil(r, GOB);
  return R.commencerCombat(R.composerRencontre(r, [{ profilId: 'aldric' }, { profilId: 'gobelin' }]), des());
}
const eff = cle => EFFETS_TALENTS_LDB.find(x => x.cle === cle);

test('réduction avant annulation : Musclé +1, Berserk −1, Combat à deux armes (2) → reste 1 avantage (p. 32, 63)', () => {
  const s = rencontre(['brute/7/Musclé', 'berserker/3/Berserk', 'combattant/liste/Combat à deux armes']);
  const d = des({ d20: [10], d6: [3], lancer: [4, 5] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [
    { cle: 'brute/7/Musclé', index: 1 }, { cle: 'berserker/3/Berserk', index: 2 }, { cle: 'combattant/liste/Combat à deux armes', index: 0 }] }, d);
  const d6s = d.appels.filter(([k]) => k === 'd6');
  assert.equal(d6s.length, 1);
  assert.equal(d6s[0][1].signe, 'avantage');
});

test('un malus qui vise une autre créature n’est pas porté par le talent (Défi, Imprécation, Sort amplifié)', () => {
  for (const cle of ['duelliste/7/Défi', 'imprecateur/3/Imprécation', 'imprecateur/liste/Sort amplifié']) {
    assert.equal(eff(cle).effets.some(f => f.type === 'avantage' && f.n < 0), false, cle);
  }
  assert.match(eff('imprecateur/3/Imprécation').effets[0].condition, /résist/);
  const groupe = c => new Set(eff(c).effets.map(f => f.choix));
  const a = groupe('imprecateur/liste/Sort amplifié');
  const p = groupe('imprecateur/liste/Sort puissant');
  assert.equal(a.size, 1);
  assert.deepEqual([...p], [...a], 'Sort amplifié et Sort puissant dans le même groupe exclusif');
  assert.ok([...a][0]);
});

test('Bénédiction des flammes (p. 94) et Résistance aux éléments (p. 64) s’appliquent sans condition', () => {
  for (const cle of ['pyromancien/7/Bénédiction des flammes', 'druide/9/Résistance aux éléments']) {
    assert.equal(eff(cle).effets[0].condition ?? null, null, cle);
  }
  const s = rencontre(['pyromancien/7/Bénédiction des flammes']);
  const r = R.lancerDegats(s, { cibleId: 'aldric', expression: '2d6', source: 'feu' }, des({ lancer: [7] }));
  assert.equal(R.participant(r, 'aldric').degats, 3);
});

test('effets durables à condition : proposés à l’état, activés par le MJ (Peau de fer, Berserk)', () => {
  const s = rencontre(['berserker/3/Peau de fer', 'berserker/3/Berserk']);
  const etat = R.talentsApplicables(s, { id: 'aldric', action: 'etat' });
  const peau = etat.find(x => x.cle === 'berserker/3/Peau de fer');
  assert.ok(peau && peau.coche === false);
  assert.ok(etat.some(x => x.cle === 'berserker/3/Berserk' && x.index === 0));
  assert.ok(etat.some(x => x.cle === 'berserker/3/Berserk' && x.index === 1));
  const def0 = R.participant(s, 'aldric').defense;
  const s1 = R.basculerTalent(s, { id: 'aldric', cle: 'berserker/3/Peau de fer', index: 0, actif: true });
  assert.equal(R.participant(s1, 'aldric').defense, def0 + 1);
  assert.ok(R.talentsApplicables(s1, { id: 'aldric', action: 'etat' }).find(x => x.cle === 'berserker/3/Peau de fer').coche);
  const s2 = R.basculerTalent(s1, { id: 'aldric', cle: 'berserker/3/Berserk', index: 1, actif: true });
  assert.deepEqual(R.participant(R.poserAffliction(s2, { id: 'aldric', affliction: 'effraye' }), 'aldric').afflictions, []);
  const s3 = R.basculerTalent(s2, { id: 'aldric', cle: 'berserker/3/Peau de fer', index: 0, actif: false });
  assert.equal(R.participant(s3, 'aldric').defense, def0);
  const s4 = R.basculerTalent(s2, { id: 'aldric', cle: 'berserker/3/Berserk', index: 0, actif: true });
  assert.equal(R.participant(s4, 'aldric').sante, R.participant(s, 'aldric').sante + 10);
  assert.throws(() => R.basculerTalent(s, { id: 'aldric', cle: 'guerrier/2/Prouesse martiale', index: 0, actif: true }), RangeError);
});

test('demi-dégâts de la cible pendant une attaque d’arme (Résistance aux armes activée, p. 83)', () => {
  let r = creerReserve();
  r = ajouterProfil(r, pj(['cuirasse/10/Résistance aux armes']));
  r = ajouterProfil(r, GOB);
  let s = R.commencerCombat(R.composerRencontre(r, [{ profilId: 'aldric' }, { profilId: 'gobelin' }]), des());
  s = R.basculerTalent(s, { id: 'aldric', cle: 'cuirasse/10/Résistance aux armes', index: 0, actif: true });
  const gob = R.participant(s, 'gobelin');
  const i = gob.attaques.findIndex(a => a.arme !== false);
  const out = R.attaquer(s, { attaquantId: 'gobelin', cibleId: 'aldric', attaque: i }, des({ d20: [20], lancer: [6, 6, 6] }));
  assert.equal(R.participant(out, 'aldric').degats, 3);
  assert.ok(out.journal.some(l => /Résistance aux armes/.test(l.texte)));
});

test('liste cochée contrôlée : talent absent du participant, effet coché deux fois', () => {
  const s = rencontre([]);
  assert.throws(() => R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'guerrier/2/Prouesse martiale', index: 0 }] }, des({ d20: [12], lancer: [4, 4] })), RangeError);
  const s2 = rencontre(['guerrier/2/Prouesse martiale']);
  assert.throws(() => R.attaquer(s2, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'guerrier/2/Prouesse martiale', index: 0 }, { cle: 'guerrier/2/Prouesse martiale', index: 0 }] }, des({ d20: [12], lancer: [4, 4, 4] })), RangeError);
});

test('« jet d’attaque » vaut aussi pour un sort d’attaque (Musclé, p. 82)', () => {
  const s = rencontre(['brute/7/Musclé']);
  const liste = R.talentsApplicables(s, { id: 'aldric', action: 'sort', sort: { type: 'attaque' } });
  assert.ok(liste.some(x => x.cle === 'brute/7/Musclé' && x.index === 1 && x.coche));
});

test('rang du sort : 0 donne 0 (Présages) ; minimum 1 pour Châtiment divin et Cause divine ; rang absent refusé', () => {
  const s = rencontre(['augure/7/Présages', 'paladin/3/Châtiment divin']);
  const d = des({ d20: [12], lancer: [4] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'augure/7/Présages', index: 0, rangSort: 0 }] }, d);
  assert.equal(d.appels.filter(([k]) => k === 'd6').length, 0);
  const d2 = des({ d20: [12], lancer: [4, 3] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'paladin/3/Châtiment divin', index: 0, rangSort: 0 }] }, d2);
  assert.deepEqual(d2.appels.filter(([k]) => k === 'lancer').map(([, e]) => e), ['1d6 + 2', '1d6']);
  assert.equal(eff('paladin/3/Cause divine').effets[0].min, 1);
  assert.throws(() => R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'augure/7/Présages', index: 0 }] }, des({ d20: [12], d6: [1, 1], lancer: [4] })), RangeError);
});

test('attaque-arme ne vaut pas pour une ligne marquée arme: false (Prouesse martiale au poing)', () => {
  const s = rencontre(['guerrier/2/Prouesse martiale']);
  assert.equal(R.talentsApplicables(s, { id: 'aldric', action: 'attaque', attaque: 1 }).some(x => x.cle === 'guerrier/2/Prouesse martiale'), false);
  const d = des({ d20: [12], lancer: [1] });
  R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 1 }, d);
  assert.equal(d.appels.filter(([k]) => k === 'lancer').length, 1);
});

test('dégâts jamais négatifs (Puissance musculaire avec Force 8)', () => {
  const s = rencontre(['brute/10/Puissance musculaire'], { attributs: { force: 8, agilite: 11, intellect: 10, volonte: 9 } });
  const out = R.attaquer(s, { attaquantId: 'aldric', cibleId: 'gobelin', attaque: 0, talents: [{ cle: 'brute/10/Puissance musculaire', index: 0 }] }, des({ d20: [15], lancer: [1, -2] }));
  assert.equal(R.participant(out, 'gobelin').degats >= 0, true);
  assert.equal(out.journal.some(l => /subit -|subit −/.test(l.texte)), false);
});
