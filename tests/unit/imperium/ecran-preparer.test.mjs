// Écran Préparer d'Imperium (docs/specs/refonte-imperium/spec.md, lot 6) : fonctions pures de `imperium/ecran-preparer.js`,
// sans DOM ; la mise en page et les gestes sont dans tests/imperium-preparer-ecran.browser.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  filtresVides, GENRES_PROFILS, GENRES_ARMES, LIBELLE_TYPE_ARME, genreDeProfil, rechercheDeProfil, rechercheDArme, profilsChoisis, choisisHtml,
  nombreOptionsActives, resumeOptions
} from '../../../imperium/ecran-preparer.js';
import { TYPES_ARME } from '../../../imperium/profils.js';
import { etatDeDepart } from '../../../imperium/seance.js';

const zones = [{ id: 'zone-1', nom: 'Zone 1', traits: [] }, { id: 'zone-2', nom: 'Hangar <b>', traits: [] }];
const profils = [
  { id: 'acolyte', nom: 'Acolyte', kind: 'PJ', camp: 'pj' },
  { id: 'ganger', nom: 'Ganger', kind: 'PNJ', camp: 'ennemi', role: 'troupe' },
  { id: 'chef', nom: 'Chef <i>', kind: 'PNJ', camp: 'ennemi', role: 'chef' }
];

test('filtresVides : deux listes, recherche et genre vides, jamais partagés entre deux appels', () => {
  assert.deepEqual(filtresVides(), { profils: { texte: '', genre: '' }, armes: { texte: '', genre: '' } });
  const a = filtresVides();
  a.profils.texte = 'x';
  assert.equal(filtresVides().profils.texte, '');
});

test('genres : profils Tous, PJ, PNJ ; armes Toutes et chaque type existant', () => {
  assert.deepEqual(GENRES_PROFILS.map(g => g[0]), ['', 'PJ', 'PNJ']);
  assert.equal(GENRES_PROFILS[0][1], 'Tous');
  assert.deepEqual(GENRES_ARMES[0], ['', 'Toutes']);
  assert.deepEqual(GENRES_ARMES.slice(1).map(g => g[0]), TYPES_ARME, 'un genre par type d’arme connu, aucun inventé');
  assert.deepEqual(GENRES_ARMES.slice(1), Object.entries(LIBELLE_TYPE_ARME));
});

test('chaque profil et chaque arme de départ tombe dans un genre proposé', () => {
  const { reserve } = etatDeDepart();
  const genresP = new Set(GENRES_PROFILS.map(g => g[0]));
  for (const p of reserve.profils) assert.ok(genresP.has(genreDeProfil(p)), p.id);
  const genresA = new Set(GENRES_ARMES.map(g => g[0]));
  for (const a of Object.values(reserve.armes)) assert.ok(genresA.has(a.type), a.id);
});

test('texte cherché : nom, source, rôle ; nom, type, spécialisation et traits pour une arme', () => {
  const t = rechercheDeProfil({ nom: 'Ganger', kind: 'PNJ', role: 'elite', source: 'Livre de base p. 334' });
  assert.match(t, /Ganger/);
  assert.match(t, /334/);
  assert.match(t, /elite/);
  assert.equal(rechercheDeProfil({ nom: 'Seul', kind: 'PJ' }).includes('undefined'), false);
  const a = rechercheDArme({ nom: 'Épée', type: 'melee', specialisation: 'Mêlée (Une main)', traits: [{ id: 'penetrating', valeur: 2 }] });
  assert.match(a, /Épée/);
  assert.match(a, /Une main/);
  assert.match(a, /penetrating/);
  assert.equal(rechercheDArme({ nom: 'Nue', type: 'tir' }).includes('undefined'), false);
});

test('profilsChoisis : dans l’ordre de la réserve, sans les comptes à zéro ni les profils disparus', () => {
  const compo = { chef: { n: 1, zoneId: null }, acolyte: { n: 1 }, ganger: { n: 0 }, disparu: { n: 3 } };
  assert.deepEqual(profilsChoisis(profils, compo).map(c => c.id), ['acolyte', 'chef']);
});

test('choisisHtml : rien de choisi, un message', () => {
  assert.match(choisisHtml(profils, {}, zones), /Personne pour l’instant/);
  assert.doesNotMatch(choisisHtml(profils, {}, zones), /data-retirer-compo/);
});

test('choisisHtml : nombre, zone de départ (première par défaut) et bouton × de chaque profil', () => {
  const html = choisisHtml(profils, { acolyte: { n: 1 }, ganger: { n: 3, zoneId: 'zone-2' } }, zones);
  assert.match(html, /data-retirer-compo="acolyte"/);
  assert.match(html, /data-retirer-compo="ganger"/);
  assert.match(html, /<b>3 ×<\/b>/);
  assert.doesNotMatch(html.split('data-retirer-compo="acolyte"')[0], /<b>\d+ ×<\/b>/, 'un PJ est seul : pas de nombre');
  assert.match(html, /Zone 1/, 'zone par défaut : la première');
  assert.match(html, /Hangar/);
  assert.match(html, /aria-label="Retirer Ganger de la rencontre"/);
});

test('choisisHtml : une zone supprimée retombe sur la première, comme le fait composer ; les noms sont échappés', () => {
  const html = choisisHtml(profils, { chef: { n: 1, zoneId: 'zone-9' } }, zones);
  assert.match(html, /Zone 1/);
  assert.doesNotMatch(html, /<i>|<b>[^<]*Hangar/);
  assert.match(html, /Chef &lt;i&gt;/);
  const zoneHtml = choisisHtml(profils, { acolyte: { n: 1, zoneId: 'zone-2' } }, zones);
  assert.match(zoneHtml, /Hangar &lt;b&gt;/);
});

test('options de règles : le résumé dit combien sont actives', () => {
  assert.equal(nombreOptionsActives({ a: true, b: false, c: true }, ['a', 'b', 'c']), 2);
  assert.equal(nombreOptionsActives({ a: true, z: true }, ['a', 'b']), 1, 'une option inconnue ne compte pas');
  assert.equal(nombreOptionsActives({}, ['a']), 0);
  assert.match(resumeOptions(0, 4), /aucune/);
  assert.match(resumeOptions(1, 4), /1 active sur 4/);
  assert.match(resumeOptions(3, 4), /3 actives sur 4/);
});
