// O2-11 (L'Ombre) : une fiche passée d'« automate » à une autre ascendance garde la Défense fixe 13.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir, RACINE } from './page-jeu.helper.mjs';
const { ASCENDANCES_LDB } = await import(RACINE + 'ombre/donnees/ascendances-ldb.js');
const { valeursDerivees } = await import(RACINE + 'ombre/profils.js');
after(() => setTimeout(() => process.exit(), 50));

test('changer d’ascendance rend la Défense calculée, celle que le formulaire affiche', async () => {
  const automate = ASCENDANCES_LDB.find(a => a.defenseFixe === 13).id;
  const autre = ASCENDANCES_LDB.find(a => a.defenseFixe == null).id;
  const page = await ouvrir('ombre');
  const pj = () => page.seance.etat.reserve.profils.find(p => p.nom === 'Mirko');
  page.clic('[data-action="nouveau-profil"]');
  page.saisir('#form-profil [name="nom"]', 'Mirko');
  page.saisir('#form-profil [name="kind"]', 'PJ');
  page.saisir('#form-profil [name="sante"]', '10');
  page.saisir('#form-profil [name="agilite"]', '9');
  page.saisir('#form-profil [name="ascendance"]', automate);
  page.envoyer('#form-profil');
  assert.equal(pj()?.defense, 13, 'contrôle : automate enregistré ; ' + page.message());
  page.clic(`[data-action="modifier-profil"][data-id="${pj().id}"]`);
  page.saisir('#form-profil [name="ascendance"]', autre);
  const affiche = page.$('#derives').textContent;
  assert.match(affiche, /Défense 9 /, 'contrôle : le formulaire annonce 9');
  page.envoyer('#form-profil');
  assert.equal(pj().ascendance, autre, 'contrôle : ' + page.message());
  assert.equal(valeursDerivees(pj()).defense, 9, `formulaire : « ${affiche} »`);
});
