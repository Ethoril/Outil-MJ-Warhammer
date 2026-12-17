// Contrat des anciennes clés et des soldes de sorts. Aucune migration à l'ouverture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { IDBFactory } from 'fake-indexeddb';
import { reserveDeDepart } from '../../../ombre/donnees-depart.js';
import { SORTS } from '../../../ombre/donnees/sorts.js';
import { creerSeance } from '../../../ombre/seance.js';
import * as R from '../../../ombre/rencontre.js';

const reserve = reserveDeDepart();
const avant = readFileSync(new URL('../../fixtures/ombre-v1.json', import.meta.url), 'utf8');
const ancien = 'feerie-disparition';
const id = 'sec-feerie-disparition';
const sort = SORTS.find(s => s.id === id);
const lancer = r => R.lancerSortEnCombat(r, { lanceurId: 'lutin', sort });
const soldes = r => R.participant(r, 'lutin').reserveSorts;
const ancienne = () => JSON.parse(avant).contenu.rencontre;

test('composition sur profil v1 : un compteur par sort, identité du catalogue et quantités de la fiche', () => {
  const etat = JSON.parse(avant).contenu;
  const r = R.composerRencontre(etat.reserve, ['lutin']);
  assert.deepEqual(soldes(r), { 'feerie-leurrer': 4, [id]: 2, 'sec-feerie-torpeur': 1, 'sec-feerie-egarement': 1 });
  assert.equal(R.composerRencontre(reserve, ['faucheuse']).participants[0].reserveSorts['cmp-mort-drain-de-vie'], 2);
});

test('v1 : une utilisation sur le solde ancien, effet unique, import et historique local intacts après reprise', async () => {
  const options = { indexedDB: new IDBFactory(), stockage: null };
  const s = creerSeance(options);
  await s.demarrer();
  await s.importer(avant);
  const initial = ancienne();
  assert.deepEqual(s.etat.rencontre, initial);
  s.agir('sort', e => ({ ...e, rencontre: lancer(e.rencontre) }));
  const apres = s.exporter().contenu.rencontre;
  assert.equal(soldes(apres)[ancien], 1);
  assert.ok(!Object.hasOwn(soldes(apres), id));
  assert.equal(R.participant(apres, 'lutin').effets[0].sortId, id);
  await s.attendre();
  s.fermer();
  const t = creerSeance(options);
  assert.equal(await t.demarrer(), 'reprise');
  assert.ok(t.annuler());
  assert.deepEqual(t.exporter().contenu.rencontre, initial);
  assert.ok(t.retablir());
  assert.deepEqual(t.exporter().contenu.rencontre, apres);
  await t.attendre();
  t.fermer();
});

test('soldes divergents, y compris zéro : aucun débit, aucun effet, explication', () => {
  for (const n of [0, 1]) {
    const r = ancienne();
    soldes(r)[ancien] = n;
    soldes(r)[id] = 2;
    const avant = structuredClone(r.participants);
    const apres = lancer(r);
    assert.deepEqual(apres.participants, avant);
    assert.match(apres.journal.at(-1).texte, /conflit/i);
  }
});

test('soldes identiques : un seul crédit utilisable puis épuisement, sans toucher aux autres clés', () => {
  const r = ancienne();
  soldes(r)[ancien] = soldes(r)[id] = 1;
  const apres = lancer(r);
  assert.equal(soldes(apres)[id], 0);
  assert.deepEqual(soldes(apres), { ...soldes(r), [id]: 0, [ancien]: 0 });
  assert.equal(soldes(r)[ancien], 1);
  const epuise = lancer(apres);
  assert.deepEqual(epuise.participants, apres.participants);
  assert.match(epuise.journal.at(-1).texte, /plus d.utilisation/i);
});

test('ancien effet : remplacement par le même sort et révocation quelle que soit la génération de la clé', () => {
  const r = ancienne();
  const p = R.participant(r, 'lutin');
  p.effets.push({ sortId: ancien, lanceurId: p.id, finRound: 2 });
  const a = lancer(r);
  assert.deepEqual(R.participant(a, p.id).effets.map(e => e.sortId), [id]);
  for (const [etat, sortId] of [[r, id], [a, ancien]]) {
    const b = R.revoquerEffet(etat, { lanceurId: p.id, sortId });
    assert.equal(R.participant(b, p.id).effets.length, 0);
    assert.match(b.journal.at(-1).texte, /Disparition/);
  }
  assert.equal(p.effets[0].sortId, ancien);
});

test('Concentration : reconnaître l’effet porté par une autre cible avec une clé v1', () => {
  const r = R.commencerCombat(R.composerRencontre(reserve, ['phantasme', 'gobelin']), { d3: () => 1 });
  const cible = R.participant(r, 'gobelin');
  cible.effets.push({ sortId: 'telekinesie-immobilisation', lanceurId: 'phantasme', concentration: true, debutRound: 0, finRound: 1 });
  const a = R.seConcentrerSur(r, { lanceurId: 'phantasme', sortId: 'cmp-telekinesie-immobilisation' });
  assert.equal(R.participant(a, 'gobelin').effets[0].finRound, 2);
  assert.match(a.journal.at(-1).texte, /Immobilisation/);
  assert.equal(cible.effets[0].finRound, 1);
});

test('un sort manuel ne se lance pas avec une clé brute, même si un appelant fournit un objet de sort', () => {
  const r = ancienne();
  const a = R.lancerSortEnCombat(r, { lanceurId: 'lutin', sort: { id: 'feerie-leurrer', nom: 'Leurrer' } });
  assert.deepEqual(a.participants, r.participants);
  assert.equal(a.journal.at(-1).type, 'erreur');
  assert.match(a.journal.at(-1).texte, /manuel/i);
});

test('pas de rapprochement pour une fiche homonyme sans provenance concordante', () => {
  const r = ancienne();
  R.participant(r, 'lutin').source.page = 123;
  assert.deepEqual(lancer(r).participants, r.participants);
});
