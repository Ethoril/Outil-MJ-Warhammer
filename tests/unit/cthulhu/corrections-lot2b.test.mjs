// Cthulhu 7e, corrections du lot 2 (tir) après contre-vérification : arc, panne dans la mêlée, armes de David, +50 en DEX,
// viser, cadence 1/N, réparation, arbalète, une balle et tirer dans la foulée (Manuel du Gardien p. 100, 102-104, 404-405).
// Joués par la rencontre, dés saisis par le MJ (`fournisseurStrict`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../../cthulhu/rencontre.js';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import { reserveDeDepart, completerDepuisDepart } from '../../../cthulhu/donnees-depart.js';
import { fournisseurStrict, planResolution } from '../../../cthulhu/saisie-des.js';

const PJ = (id, nom, extra = {}) => ({ id, nom, kind: 'PJ', chance: 70, carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 },
  competences: { 'Corps à corps': 50, Arcs: 60, Fusils: 60, 'Armes de poing': 60, Mécanique: 30, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'arc', ...extra });
let RESERVE = reserveDeDepart();
for (const p of [PJ('hale', 'Margaret Hale'), PJ('allie', 'Allié bas', { chance: 20 }), PJ('autre', 'Allié haut', { chance: 80 })]) RESERVE = ajouterProfil(RESERVE, p);

const scene = (armeTir = 'arc', ids = ['hale', 'ghast']) => {
  const s = R.commencerRound(R.composerRencontre(RESERVE, ids));
  const arme = RESERVE.armes[armeTir];
  return { ...s, participants: s.participants.map(p => (p.id === 'hale' ? { ...p, armeTir, munitions: arme.capacite } : p)), armes: { ...s.armes, [armeTir]: arme } };
};
const textes = s => s.journal.map(j => j.texte).join('\n');
const tirer = (s, jet, params = {}) => R.tirer(s, { tireurId: 'hale', cibleId: 'ghast', distance: 10, ...params }, fournisseurStrict({ d100: [jet] }));

// ---------------------------------------------------------------------------
// 1. Arc : cadence 1 = une attaque par round (p. 404-405)
// ---------------------------------------------------------------------------

test('arc : tire à chaque round, sans recharger (cadence 1, p. 404-405)', () => {
  let s = scene('arc');
  s = R.resoudreEnAttente(tirer(s, 90), fournisseurStrict());
  s = R.commencerRound(s);
  const e = tirer(s, 90);
  assert.ok(e.enAttente, 'second tir au round suivant');
  assert.doesNotMatch(textes(e), /plus de munitions/);
});

// ---------------------------------------------------------------------------
// 3. Arme créée par David : jamais complétée d'après le catalogue
// ---------------------------------------------------------------------------

test('arme de David d’avant le lot dont l’identifiant tombe sur une arme du tableau : relue telle quelle', () => {
  const brute = JSON.parse(JSON.stringify({ version: 1, profils: [], armes: {
    arc: { id: 'arc', nom: 'Arc', competence: 'Arcs', des: '1D8', type: 'feu', portee: 20, capacite: 1 },
    hache: { id: 'hache', nom: 'Hache', competence: 'Haches', des: '1D6', type: 'melee' } } }));
  const relue = completerDepuisDepart(brute);
  for (const id of ['arc', 'hache']) {
    assert.equal(Object.hasOwn(relue.armes[id], 'panne'), false, `${id} : pas de panne ajoutée`);
    assert.equal(Object.hasOwn(relue.armes[id], 'categorie'), false, `${id} : pas de catégorie ajoutée`);
  }
});

test('copie d’une arme du lot 1 : complétée à la lecture, la valeur de David est gardée', () => {
  const brute = JSON.parse(JSON.stringify({ version: 1, profils: [], armes: {
    'revolver-38': { id: 'revolver-38', nom: 'Revolver 38', competence: 'Armes de poing', des: '1D10', type: 'feu', portee: 15, capacite: 6, mecanisme: null } } }));
  const relue = completerDepuisDepart(brute);
  assert.equal(relue.armes['revolver-38'].panne, 100);
  assert.equal(relue.armes['revolver-38'].mecanisme, null, 'valeur de David (vidée) gardée');
});

// ---------------------------------------------------------------------------
// 2. Panne + maladresse + « pire » dans la mêlée : le tir garde sa tranche, sa munition, ses natures
// ---------------------------------------------------------------------------

const pireSurAllie = params => {
  const s = scene('calibre-12-2c', ['hale', 'allie', 'ghast']);
  let e = tirer(s, 100, { distance: 30, dansMelee: true, ...params });
  assert.equal(e.enAttente.panne, true);
  assert.equal(e.enAttente.allieTouche, 'allie', 'allié de plus basse Chance');
  e = R.choisirEnAttente(e, { choixPanne: 'pire' });
  return { e, plan: planResolution(e) };
};

test('panne + maladresse + pire sur un allié : plombs à 30 m = 1D6 (tranche gardée), pas 4D6', () => {
  const { plan } = pireSurAllie({});
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['1D6']);
});

test('panne + maladresse + pire sur un allié : balle pleine du calibre 12 = 1D10+6', () => {
  const { plan } = pireSurAllie({ munition: 'balle' });
  assert.deepEqual(plan.champsDegats.map(c => c.expression), ['1D10+6']);
});

test('panne + maladresse + pire sur un allié : la nature du coup (argent) reste, et l’allié la subit', () => {
  const { e } = pireSurAllie({ natures: ['argent'] });
  assert.deepEqual(e.enAttente.natures, ['argent']);
});
