// Lot 05. Lancer ne dépend ni de données réelles ni d'un service réseau.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../ombre/rencontre.js';
import { ajouterProfil, creerReserve } from '../../../ombre/profils.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { sondeAction } from '../../../ombre/saisie-des.js';

const feu = 'feu-projectile-de-feu', brise = 'air-brise', langue = 'alteration-comprehension';
const sort = id => SORTS.find(x => x.id === id);
const debut = () => {
  const attributs = { intellect: 12, volonte: 12, force: 10, agilite: 10 };
  const pj = { id: 'm', nom: 'Mila', kind: 'PJ', sante: 12, attributs,
    magie: { puissance: 1, sorts: [feu, brise, langue].map(id => ({ id, rang: 0 })) } };
  const r = ajouterProfil(ajouterProfil(creerReserve(), pj), { id: 't', nom: 'Témoin', sante: 10, attributs });
  return R.commencerCombat(R.composerRencontre(r, ['m', 't']), {});
};
const demande = (id, opts) => ({ lanceurId: 'm', sort: sort(id), ...opts });
const soldes = r => R.participant(r, 'm').reserveSorts;
const cible = r => R.participant(r, 't');
const logs = r => r.journal.map(l => l.texte).join(' ');

test('absence de cible, choix contradictoires ou réticence sans participant : aucun dé ni paiement', () => {
  const s = debut();
  const avant = structuredClone(s);
  for (const p of [demande(feu), demande(langue), demande(feu, { cibleId:'t', cibleManuelle:true }),
    demande(langue, { cibleManuelle:true, consentante:false }), demande(brise, { consentante:false }), demande(brise, { cibleId:'t', cibleManuelle:true })]) {
    const resultat = R.lancerSortEnCombat(s, p, {});
    assert.equal(resultat.journal.at(-1).type, 'erreur');
    assert.deepEqual({ ...resultat, journal: s.journal }, avant);
  }
  assert.deepEqual(s, avant);
});

test('la cible hors tableau est explicite et ne reçoit aucun effet automatique', () => {
  const s = debut();
  const r = R.lancerSortEnCombat(s, demande(langue, { cibleManuelle: true }), {});
  assert.deepEqual(soldes(r), { ...soldes(s), [langue]: 1 });
  assert.match(logs(r), /manuell?e?/i);
  assert.equal(r.participants.flatMap(x => x.effets).length, 0);
});

test('attaque ratée, réussite, zéro : deux coûts, aucune relance de dégâts', () => {
  const s = debut();
  const params = demande(feu, { cibleId:'t' });
  assert.equal(sondeAction(s, { action:'lancerSortEnCombat', params }, {}).champs.length, 1);
  let tirages = 0;
  let r = R.lancerSortEnCombat(s, params, { d20: () => (++tirages, 1) });
  assert.equal(r.derniereAttaque.issue, 'miss');
  assert.deepEqual(soldes(r), { ...soldes(s), [feu]: 1 });
  r = R.lancerSortEnCombat(r, params, { d20: () => (++tirages, 15) });
  assert.equal(r.derniereAttaque.issue, 'hit');
  assert.equal(cible(r).degats, 0);
  assert.match(logs(r), /dégâts.*MJ|MJ.*dégâts/i);
  assert.deepEqual(soldes(r), { ...soldes(s), [feu]: 0 });
  assert.equal(R.lancerSortEnCombat(r, params, {}).journal.at(-1).type, 'erreur');
  assert.equal(tirages, 2);
});

test('utilitaire sur cible réticente, immunité et durée, puis révocation', () => {
  const s = debut();
  const params = demande(langue, { cibleId:'t', consentante:false });
  const jets = p => sondeAction(s, { action: 'lancerSortEnCombat', params:p }, {}).champs.length;
  assert.equal(jets(params), 1);
  assert.equal(jets({ ...params, consentante:true }), 0);
  const rate = R.lancerSortEnCombat(s, params, { d20: () => 1 });
  assert.equal(cible(rate).effets.length, 0);
  assert.equal(soldes(rate)[langue], 1);
  const succes = R.lancerSortEnCombat(s, params, { d20: () => 16 });
  assert.equal(cible(succes).effets[0].concentration, true);
  assert.equal(cible(succes).effets[0].finRound, 2);
  assert.equal(cible(R.revoquerEffet(succes, { lanceurId:'m', cibleId:'t', sortId:langue })).effets.length, 0);
  const immunise = debut();
  cible(immunise).attributs.agilite = null;
  const r = R.lancerSortEnCombat(immunise, params, {});
  assert.match(logs(r), /immunis/i);
  assert.equal(cible(r).effets.length, 0);
});

test('Brise : durée et aura visibles sans déclencher de jet', () => {
  const s = debut();
  const r = R.lancerSortEnCombat(s, demande(brise), {});
  const effet = R.participant(r,'m').effets[0];
  assert.equal(effet.aura.rayonM, 2);
  assert.equal(effet.finRound, 7);
  assert.match(logs(r), /aura.*2\s*m/i);
  assert.match(logs(r), /manuell?e?|MJ/i);
});

