// Réserve de départ de L'Ombre : les créatures de tous les livres (décision du MJ du 04/12/2026), écart OMB-01.7 de la
// recette globale du 06/12. Une fiche que le livre laisse incomplète pour le moteur (Santé non chiffrée d'un gabarit de
// créature, Gabarit hors table p. 37) reste en Bibliothèque mais n'entre pas dans la réserve : rien n'est inventé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reserveDeDepart } from '../../../ombre/donnees-depart.js';
import { BESTIAIRE } from '../../../ombre/donnees/bestiaire.js';
import { BESTIAIRE_LDB } from '../../../ombre/donnees/bestiaire-ldb.js';

const HORS_RESERVE = ['SEC Asraï', 'SEC Chimère', 'SEC Familier', 'ATL Apparition', 'AT2 Apparition', 'ARC Prince Démon', 'ARC Scorpion Géant'];

test('le catalogue réunit le livre de base et les 245 fiches des suppléments', () => {
  assert.equal(BESTIAIRE_LDB.length, 130);
  assert.equal(BESTIAIRE.length, 375);
});

test('la réserve de départ contient les créatures des suppléments, avec leur livre et leur page', () => {
  const r = reserveDeDepart();
  assert.equal(r.profils.length, 375 - HORS_RESERVE.length);
  const loup = r.profils.find(p => p.id === 'seigneur-loup');
  assert.ok(loup, 'Seigneur Loup (SEC) dans la réserve');
  assert.deepEqual(loup.source, { livre: 'SEC', page: 48 });
  assert.ok(r.profils.find(p => p.id === 'gobelin'), 'les créatures du livre de base restent');
});

test('les fiches incomplètes pour le moteur restent hors de la réserve, sans valeur inventée', () => {
  const dans = new Set(reserveDeDepart().profils.map(p => `${p.source?.livre} ${p.nom}`));
  for (const nom of HORS_RESERVE) assert.equal(dans.has(nom), false, nom);
});
