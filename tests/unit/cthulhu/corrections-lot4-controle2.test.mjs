// Cthulhu 7e, lots 1 à 4 : défauts du second contrôle, joués par le vrai chemin de l'écran (`cthulhu/app.js` sous le mini DOM).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { ajouterProfil, ajouterArme, modifierArme } from '../../../cthulhu/profils.js';
import * as R from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const comps = { 'Corps à corps': 60, Esquive: 50, Lancer: 60, Arcs: 60 };
const profil = (id, nom, kind, DEX, extra = {}) => ({ id, nom, kind, carac: { FOR: 50, CON: 40, TAI: 60, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 },
  competences: comps, armeMelee: 'poing', ...(kind === 'PJ' ? { chance: 60 } : {}), ...extra });
const gaz = { competence: 'Lancer', type: 'feu', portee: 20, capacite: 1, rayon: 3, etourdit: true };

/** Alice (DEX 90, première à agir) face à Bob et Cy ; `arme` : son arme de tir. */
async function partie(extra) {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterArme(etat.reserve, { id: 'gaz', nom: 'Grenade à gaz', des: '1D6', ...gaz });
    r = ajouterArme(r, { id: 'gazdex', nom: 'Gaz aveuglant', des: '', ...gaz, testDexEtourd: true });
    r = modifierArme(r, 'spray-lacrymogene', { des: '1D6' });
    for (const p of [profil('al', 'Alice', 'PJ', 90, extra), profil('bo', 'Bob', 'PNJ', 50), profil('cy', 'Cy', 'PNJ', 40)]) r = ajouterProfil(r, p);
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['al', 'bo', 'cy'])) };
  });
  page.clic('#onglet-jouer');
  return page;
}
const cocher = (page, id) => { const c = page.doc.querySelector(`[data-zone-cible="${id}"]`); c.checked = true; c.dispatchEvent({ type: 'change', bubbles: true }); };
const p = (page, id) => R.participant(page.seance.etat.rencontre, id);
const case_ = (page, id) => page.doc.querySelector(`#${id}`);
const tirer = (page, jet) => {
  page.saisir('#tir-cible', 'bo');
  if (page.doc.querySelector('#tir-distance')) page.saisir('#tir-distance', '5');
  page.saisir('#tir-d100', String(jet));
  page.clic('#tirer');
};

test('défaut 1 · rayon + « Étourd. » : un 1D6 par cible, avec son bouton « Lancer », chacun va à la bonne cible', async () => {
  const page = await partie({ armeTir: 'gaz' });
  tirer(page, 20);
  cocher(page, 'cy');
  page.saisir('#res-degats-arme', '2');
  for (const id of ['bo', 'cy']) {
    const c = case_(page, `res-etourd-${id}`);
    assert.ok(c, `case 1D6 de ${id}`);
    assert.match(page.$('#res-con-zone').textContent, /Lancer.*Lancer/s);
  }
  page.saisir('#res-etourd-bo', '5');
  page.saisir('#res-etourd-cy', '2');
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(p(page, 'bo').etourdi.duree, 5);
  assert.equal(p(page, 'cy').etourdi.duree, 2);
});

test('défaut 1 · rayon + « Étourd. » : la durée choisie par le Gardien (p. 404) remplace les 1D6', async () => {
  const page = await partie({ armeTir: 'gaz' });
  tirer(page, 20);
  assert.ok(case_(page, 'res-duree-etourd'), 'case de durée');
  page.saisir('#res-duree-etourd', '3');
  case_(page, 'res-duree-etourd').dispatchEvent({ type: 'change', bubbles: true });
  page.saisir('#res-degats-arme', '2');
  assert.equal(case_(page, 'res-etourd-bo'), null);
  page.clic('#resoudre');
  assert.equal(p(page, 'bo').etourdi.duree, 3);
});

test('défaut 4 · rayon + test de DEX : case de DEX bien nommée, 1D6 seulement pour qui rate', async () => {
  const page = await partie({ armeTir: 'gazdex' });
  tirer(page, 20);
  cocher(page, 'cy');
  assert.match(case_(page, 'res-dex-d100-bo').closest('label').textContent, /DEX extrême de Bob/);
  assert.equal(case_(page, 'res-con-d100-bo'), null, 'pas de CON inventée');
  page.saisir('#res-dex-d100-bo', '5'); // DEX 50 : extrême à 10, réussi
  page.saisir('#res-dex-d100-cy', '80');
  assert.equal(case_(page, 'res-etourd-bo'), null, 'Bob évite : pas de 1D6');
  assert.equal(case_(page, 'res-dex-d100-bo').value, '5', 'la saisie de Bob survit à la mise à jour');
  page.saisir('#res-etourd-cy', '4');
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(Boolean(p(page, 'bo').etourdi), false);
  assert.equal(p(page, 'cy').etourdi.duree, 4);
});

test('défaut 3 · spray avec dégâts et blessure grave : la CON et la DEX saisies vont chacune à leur jet', async () => {
  const page = await partie({ armeMelee: 'spray-lacrymogene' });
  page.seance.agir('coup', etat => ({ ...etat, rencontre: R.attaquerMelee(etat.rencontre, { attaquantId: 'al', cibleId: 'bo', mode: 'esquiver' },
    { d100: (() => { const j = [20, 90]; return () => { const jet = j.shift(); return { jet, candidats: [jet] }; }; })(), lancer: () => 1 }) }));
  assert.ok(page.seance.etat.rencontre.enAttente, 'coup en attente');
  page.clic('#onglet-jouer');
  page.saisir('#res-degats-arme', '6');
  page.saisir('#res-dex-d100', '3'); // évite le spray
  page.saisir('#res-con-d100', '95'); // rate : inconscient
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(Boolean(p(page, 'bo').etourdi), false, 'DEX 3 : spray évité');
  assert.equal(p(page, 'bo').etat, 'inconscient', 'CON 95 ratée');
});

for (const [arme, jet] of [['arc', 97], ['shuriken', 100], ['arbalete', 96]]) {
  test(`défaut 2 · panne de ${arme} (${jet}) : ni cartouche ni enrayement (p. 102, armes à feu), le tir ne part pas`, async () => {
    const page = await partie({ armeTir: arme });
    tirer(page, jet);
    assert.equal(page.seance.etat.rencontre.enAttente?.panne, true);
    if (case_(page, 'tir-choix-panne')) { page.saisir('#tir-choix-panne', 'panne'); case_(page, 'tir-choix-panne').dispatchEvent({ type: 'change', bubbles: true }); }
    assert.equal(Boolean(case_(page, 'tir-mecanisme')), false);
    page.clic('#resoudre');
    const r = page.seance.etat.rencontre;
    assert.equal(r.enAttente, null);
    assert.equal((p(page, 'al').armesEnrayees ?? []).length, 0);
    const texte = r.journal.at(-1).texte;
    assert.match(texte, /ne part pas/);
    assert.doesNotMatch(texte, /long feu|engin|cartouche/);
  });
}
