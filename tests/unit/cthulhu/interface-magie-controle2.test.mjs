// Cthulhu 7e, second contrôle de la magie (27/12/2026) : ce que l'écran montre des corrections.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { ajouterProfil, trouverProfil } from '../../../cthulhu/profils.js';
import * as R from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const carac = (POU, DEX) => ({ FOR: 55, CON: 60, TAI: 60, DEX, APP: 50, INT: 60, POU, EDU: 65 });
const COMPS = { 'Corps à corps': 50, Esquive: 45 };
const ouvrirScene = async (ids, retouche = {}) => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'sorcier', nom: 'Sorcier', kind: 'PNJ', carac: carac(80, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'hale', nom: 'Hale', kind: 'PJ', chance: 50, carac: carac(60, 50), competences: COMPS, armeMelee: 'poing' });
    const s = R.commencerRound(R.composerRencontre(r, ids));
    return { reserve: r, rencontre: { ...s, participants: s.participants.map(p => ({ ...p, ...retouche[p.id] })) } };
  });
  page.clic('#onglet-jouer');
  return page;
};
const P = (page, id) => R.participant(page.seance.etat.rencontre, id);

test('Tourmenter : badge « impuissant », cécité jusqu’à son round, bouton « Récupéré » (Gardien p. 265)', async () => {
  const page = await ouvrirScene(['sorcier', 'hale'], { hale: { etourdi: { jusqua: 3, duree: 2, aveugle: true, impuissant: true }, marques: ['stunned', 'blinded'] } });
  assert.match(page.doc.querySelector('#jouer, main, body').textContent, /impuissant, aveuglé jusqu’au round 3/);
  const pret = page.seance.etat.rencontre;
  page.saisir('#sort-id', 'brume-rlyeh');
  page.clic('#lancer-sort');
  assert.ok(page.seance.etat.rencontre.enAttente);
  assert.equal(page.doc.querySelector('[data-action="lever-impuissance"]').disabled, true, 'grisé pendant une action en attente');
  page.seance.agir('retour', etat => ({ ...etat, rencontre: pret }));
  page.clic('#onglet-jouer');
  page.clic('[data-action="lever-impuissance"][data-id="hale"]');
  assert.equal(R.peutAgir(P(page, 'hale')), true);
  assert.deepEqual(P(page, 'hale').marques, []);
  assert.equal(Boolean(page.doc.querySelector('[data-action="lever-impuissance"]')), false);
});

test('Poussière de Suleiman sur une goule : « auto » demande un choix sans rien dépenser, le choix permet de lancer (Gardien p. 262)', async () => {
  const page = await ouvrirScene(['sorcier', 'goule']);
  page.saisir('#sort-id', 'poussiere-suleiman');
  page.clic('#lancer-sort');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(P(page, 'sorcier').pm, 16);
  page.saisir('#sort-cible-valide', 'false');
  page.clic('#lancer-sort');
  assert.equal(page.seance.etat.rencontre.enAttente?.type, 'sort');
  assert.equal(P(page, 'sorcier').pm, 6);
});

test('fin de rencontre : les caractéristiques perdues sont dites au MJ et passent dans la réserve (Gardien p. 232)', async () => {
  const page = await ouvrirScene(['sorcier', 'hale'], { hale: { carac: { ...carac(60, 50), CON: 56 }, pvMax: 11, pv: 11, pertesCarac: { CON: 4 } } });
  page.clic('[data-action="terminer-rencontre"]');
  assert.equal(page.seance.etat.rencontre, null);
  assert.equal(trouverProfil(page.seance.etat.reserve, 'hale').carac.CON, 56);
  assert.match(page.doc.body.textContent, /Caractéristiques perdues, reportées dans la réserve : Hale \(CON −4\)/);
});
