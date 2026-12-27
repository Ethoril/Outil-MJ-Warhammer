// Cthulhu 7e, lot 4c : écran (défauts 14, 15, 16) et interface des cinq armes recalées de la p. 405.
// Tests par le vrai chemin du jeu (`cthulhu/app.js` sous le mini DOM de `page-jeu.helper.mjs`).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { ajouterProfil } from '../../../cthulhu/profils.js';
import * as R from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const carac = (FOR, TAI, DEX, CON = 60) => ({ FOR, CON, TAI, DEX, APP: 60, INT: 70, POU: 65, EDU: 65 });
const comps = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Lancer: 60, 'Lance-flammes': 60, Explosif: 60, Tronçonneuses: 60 };

async function ouvrirRencontre(profils, ids) {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = etat.reserve;
    for (const p of profils) r = ajouterProfil(r, p);
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ids)) };
  });
  page.clic('#onglet-jouer');
  return page;
}

// --- Défaut 14 ----------------------------------------------------------------------------------------------------------

test('défaut 14 · Préparer n’affiche jamais « portée null m » et montre porteeTexte (« FOR/3 m », « Sur place »)', async () => {
  const page = await ouvrir('cthulhu');
  const panneau = page.$('#panneau-preparer');
  const ligneDe = id => panneau.querySelector(`[data-action="modifier-arme"][data-id="${id}"]`).closest('tr').textContent;
  assert.doesNotMatch(panneau.textContent, /portée null m/i, 'jamais « portée null m »');
  assert.match(ligneDe('baton-de-dynamite'), /portée FOR\/3 m/, 'dynamite affiche FOR/3 m');
  assert.match(ligneDe('mine-antipersonnel'), /portée Sur place/, 'mine affiche Sur place');
  assert.match(ligneDe('detonateur'), /portée Sur place/, 'détonateur affiche Sur place');
});

test('défaut 14 · formulaireArme porte rayon, enflamme, etourdit, carrureMax, surPlace ; vides, ils ne sont pas écrits dans l’arme', async () => {
  const page = await ouvrir('cthulhu');
  // 1) Création d'une arme ordinaire sans renseigner ces cinq champs : ils existent au formulaire mais ne sont PAS écrits dans l'arme.
  page.clic('[data-action="nouvelle-arme"]');
  const form = page.$('#form-arme');
  for (const nom of ['rayon', 'enflamme', 'etourdit', 'carrureMax', 'surPlace']) {
    assert.ok(form.querySelector(`[name="${nom}"]`), `champ ${nom} présent dans formulaireArme`);
  }
  page.saisir('#form-arme [name="nom"]', 'Gourdin simple');
  page.saisir('#form-arme [name="competence"]', 'Corps à corps');
  page.saisir('#form-arme [name="des"]', '1D6');
  page.envoyer('#form-arme');
  const simple = page.seance.etat.reserve.armes['gourdin-simple'];
  assert.ok(simple, 'arme ordinaire créée');
  for (const cle of ['rayon', 'enflamme', 'etourdit', 'carrureMax', 'surPlace']) {
    assert.equal(Object.hasOwn(simple, cle), false, `${cle} vide ne doit pas être écrit dans l’arme`);
  }

  // 2) Création d'un engin posé avec rayon, feu, étourdissement et carrureMax : tous écrits et jouables.
  page.clic('[data-action="nouvelle-arme"]');
  page.saisir('#form-arme [name="nom"]', 'Piège spécial');
  page.saisir('#form-arme [name="competence"]', 'Explosif');
  page.saisir('#form-arme [name="des"]', '2D6');
  page.saisir('#form-arme [name="type"]', 'feu');
  page.saisir('#form-arme [name="capacite"]', '1');
  page.saisir('#form-arme [name="rayon"]', '4');
  page.saisir('#form-arme [name="enflamme"]', true);
  page.saisir('#form-arme [name="etourdit"]', true);
  page.saisir('#form-arme [name="carrureMax"]', '1');
  page.saisir('#form-arme [name="surPlace"]', true);
  page.envoyer('#form-arme');
  const piege = page.seance.etat.reserve.armes['piege-special'];
  assert.ok(piege, 'engin posé créé sans portée numérique');
  assert.equal(piege.rayon, 4);
  assert.equal(piege.enflamme, true);
  assert.equal(piege.etourdit, true);
  assert.equal(piege.carrureMax, 1);
  assert.equal(piege.surPlace, true);
  assert.doesNotMatch(page.$('#panneau-preparer').textContent, /portée null m/i);

  // 3) Ré-ouverture pour modification : les valeurs s'affichent ; les vider les retire de l'arme.
  page.clic('[data-action="modifier-arme"][data-id="piege-special"]');
  assert.equal(page.$('#form-arme [name="rayon"]').value, '4');
  assert.equal(page.$('#form-arme [name="enflamme"]').checked, true);
  assert.equal(page.$('#form-arme [name="etourdit"]').checked, true);
  assert.equal(page.$('#form-arme [name="carrureMax"]').value, '1');
  assert.equal(page.$('#form-arme [name="surPlace"]').checked, true);
  page.saisir('#form-arme [name="portee"]', '10');
  page.saisir('#form-arme [name="rayon"]', '');
  page.saisir('#form-arme [name="enflamme"]', false);
  page.saisir('#form-arme [name="etourdit"]', false);
  page.saisir('#form-arme [name="carrureMax"]', '');
  page.saisir('#form-arme [name="surPlace"]', false);
  page.envoyer('#form-arme');
  const modifie = page.seance.etat.reserve.armes['piege-special'];
  for (const cle of ['rayon', 'enflamme', 'etourdit', 'carrureMax', 'surPlace']) {
    assert.equal(Object.hasOwn(modifie, cle), false, `${cle} vidé retiré de l’arme`);
  }
});

// --- Défaut 15 ----------------------------------------------------------------------------------------------------------

test('défaut 15 · critique (01) sur zone affiche #zone-extreme (décochable) ; très longue portée hors 01 sans #zone-extreme ni « Empalement »', async () => {
  const profils = [
    { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'poing', armeTir: 'baton-de-dynamite' },
    { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'poing' }
  ];
  // 1) Critique (01) à portée normale : #zone-extreme est présente et cochée ; la décocher donne les dégâts ordinaires.
  const page = await ouvrirRencontre(profils, ['alice', 'bruno']);
  page.saisir('#tir-portee', '10');
  page.saisir('#tir-distance', '6');
  page.saisir('#tir-d100', '1');
  page.clic('#tirer');
  const caseExt = page.doc.querySelector('#zone-extreme');
  assert.ok(caseExt, '#zone-extreme affichée sur critique 01');
  assert.equal(caseExt.checked, true, 'cochée par défaut');
  assert.ok(page.doc.querySelector('#res-degats-empalement'), 'champ Empalement affiché sur critique 01');
  // Décocher #zone-extreme passe en dégâts ordinaires : champ Arme et Bruno survit avec 12 − 5 = 7 PV.
  page.saisir('#zone-extreme', false);
  assert.ok(page.doc.querySelector('#res-degats-arme'), 'champ Arme après décochage de #zone-extreme');
  assert.equal(page.doc.querySelector('#res-degats-empalement'), null);
  page.saisir('#res-degats-arme', '5');
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'bruno').pv, 7);

  // 2) Très longue portée (30 m pour portée 10 m) : réussite extrême hors 01 (jet 5) -> dégâts ordinaires, pas d'Empalement, pas de #zone-extreme.
  const page2 = await ouvrirRencontre(profils, ['alice', 'bruno']);
  page2.saisir('#tir-portee', '10');
  page2.saisir('#tir-distance', '30');
  page2.saisir('#tir-d100', '5');
  page2.clic('#tirer');
  assert.equal(page2.doc.querySelector('#zone-extreme'), null, 'très longue portée hors 01 : pas de #zone-extreme');
  assert.ok(page2.doc.querySelector('#res-degats-arme'), 'champ Arme (dégâts ordinaires)');
  assert.equal(page2.doc.querySelector('#res-degats-empalement'), null, 'jamais Empalement si dégâts ordinaires');
  assert.doesNotMatch(page2.$('#action').textContent, /Empalement/);
  page2.saisir('#res-degats-arme', '5');
  page2.clic('#resoudre');
  assert.equal(R.participant(page2.seance.etat.rencontre, 'bruno').pv, 7);

  // 3) Très longue portée (30 m pour portée 10 m) : critique (01) -> #zone-extreme présente et Empalement !
  const page3 = await ouvrirRencontre(profils, ['alice', 'bruno']);
  page3.saisir('#tir-portee', '10');
  page3.saisir('#tir-distance', '30');
  page3.saisir('#tir-d100', '1');
  page3.clic('#tirer');
  assert.ok(page3.doc.querySelector('#zone-extreme'), 'très longue portée sur 01 : #zone-extreme présente');
  assert.ok(page3.doc.querySelector('#res-degats-empalement'), 'champ Empalement sur 01 à très longue portée');
});

// --- Défaut 16 ----------------------------------------------------------------------------------------------------------

test('défaut 16 · panne sur explosif ou lance-flammes n’affiche pas #tir-mecanisme (ignoré par resoudrePanne)', async () => {
  const profils = [
    { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'poing', armeTir: 'baton-de-dynamite' },
    { id: 'flam', nom: 'Flam', kind: 'PNJ', carac: carac(50, 60, 85), competences: comps, armeMelee: 'poing', armeTir: 'lance-flammes' },
    { id: 'auto', nom: 'Auto', kind: 'PJ', chance: 60, carac: carac(50, 60, 90), competences: comps, armeMelee: 'poing', armeTir: 'automatique-45' },
    { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'poing' }
  ];
  // 1) Dynamite panne 99 (comp 60 -> pas maladresse) : pas de #tir-mecanisme, Résoudre passe en « fait long feu ».
  const pDyn = await ouvrirRencontre(profils, ['alice', 'bruno']);
  pDyn.saisir('#tir-portee', '10');
  pDyn.saisir('#tir-distance', '6');
  pDyn.saisir('#tir-d100', '99');
  pDyn.clic('#tirer');
  assert.equal(Boolean(pDyn.doc.querySelector('#tir-mecanisme')), false, 'dynamite : pas de #tir-mecanisme inutile');
  pDyn.clic('#resoudre');
  assert.equal(pDyn.seance.etat.rencontre.enAttente, null);
  assert.match(pDyn.seance.etat.rencontre.journal.at(-1).texte, /fait long feu/);

  // 2) Lance-flammes panne 93 : pas de #tir-mecanisme non plus.
  const pFlam = await ouvrirRencontre(profils, ['flam', 'bruno']);
  pFlam.saisir('#tir-distance', '10');
  pFlam.saisir('#tir-d100', '93');
  pFlam.clic('#tirer');
  assert.equal(Boolean(pFlam.doc.querySelector('#tir-mecanisme')), false, 'lance-flammes : pas de #tir-mecanisme inutile');
  pFlam.clic('#resoudre');
  assert.equal(pFlam.seance.etat.rencontre.enAttente, null);

  // 3) Témoin : Automatique .45 (mécanisme non rangé, ni zone ni feu) garde #tir-mecanisme sur panne 100 + choix panne.
  const pAuto = await ouvrirRencontre(profils, ['auto', 'bruno']);
  pAuto.saisir('#tir-distance', '10');
  pAuto.saisir('#tir-d100', '100');
  pAuto.clic('#tirer');
  pAuto.saisir('#tir-choix-panne', 'panne');
  assert.ok(pAuto.doc.querySelector('#tir-mecanisme'), 'automatique .45 garde le choix de mécanisme');
});

test('défaut 16 · maladresse dans la mêlée sur zone n’affiche pas #tir-allie', async () => {
  const profils = [
    { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: { ...comps, Lancer: 40 }, armeMelee: 'poing', armeTir: 'baton-de-dynamite' },
    { id: 'cora', nom: 'Cora', kind: 'PJ', chance: 30, carac: carac(50, 60, 40), competences: comps, armeMelee: 'poing' },
    { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'poing' }
  ];
  const page = await ouvrirRencontre(profils, ['alice', 'cora', 'bruno']);
  page.saisir('#tir-portee', '10');
  page.saisir('#tir-distance', '6');
  page.saisir('#tir-melee', true);
  page.saisir('#tir-d100', '96');
  page.clic('#tirer');
  assert.equal(Boolean(page.doc.querySelector('#tir-allie')), false, 'pas de #tir-allie ignoré sur une zone');
});

test('défaut 16 · zone : une distance saisie avant de cocher la cible survit au re-rendu', async () => {
  const profils = [
    { id: 'alice', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(50, 60, 80), competences: comps, armeMelee: 'poing', armeTir: 'baton-de-dynamite' },
    { id: 'cora', nom: 'Cora', kind: 'PJ', chance: 30, carac: carac(50, 60, 40), competences: comps, armeMelee: 'poing' },
    { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'poing' }
  ];
  const page = await ouvrirRencontre(profils, ['alice', 'cora', 'bruno']);
  page.saisir('#tir-portee', '10');
  page.saisir('#tir-distance', '6');
  page.saisir('#tir-d100', '90'); // lancer raté : personne n'est coché au départ
  page.clic('#tirer');
  // Saisir une distance (5 m = rayon doublé pour rayon 3 m) sur Bruno AVANT de le cocher.
  page.saisir('[data-zone-distance="bruno"]', '5');
  assert.equal(page.$('[data-zone-distance="bruno"]').value, '5', 'distance survit immédiatement après saisie');
  // Cocher Cora provoque un re-rendu complet du panneau : la distance saisie sur Bruno (non coché) doit survivre !
  page.saisir('[data-zone-cible="cora"]', true);
  assert.equal(page.$('[data-zone-distance="bruno"]').value, '5', 'distance survit au re-rendu provoqué par une autre cible');
  // Cocher Bruno : il entre dans la zone avec distance: 5.
  page.saisir('[data-zone-cible="bruno"]', true);
  assert.deepEqual(page.seance.etat.rencontre.enAttente.zone.find(x => x.id === 'bruno'), { id: 'bruno', distance: 5 });
  page.saisir('#res-degats-arme', '10');
  page.saisir('#res-con-d100-cora', '30'); // Cora prend 10 (grave -> CON)
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'bruno').pv, 12 - 5, 'Bruno à 5 m (rayon doublé) subit 10 ÷ 2 = 5');
});

// --- Section C : note de recalage visible dans Préparer (ligneArme) -----------------------------------------------------

test('p. 405 · les cinq armes recalées affichent leur note de recalage dans la liste des armes de Préparer', async () => {
  const page = await ouvrir('cthulhu');
  const panneau = page.$('#panneau-preparer');
  for (const id of ['poing-americain', 'shuriken', 'spray-lacrymogene', 'torche-enflammee', 'tronconneuse']) {
    const bouton = panneau.querySelector(`[data-action="modifier-arme"][data-id="${id}"]`);
    assert.ok(bouton, `${id} présent dans la liste de Préparer`);
    const ligne = bouton.closest('tr').textContent;
    assert.match(ligne, /Ligne décalée dans le livre \(p\. 405\), recalée par l[’']outil avec l[’']accord du MJ/, `${id} montre la note de recalage dans Préparer`);
  }
});

test('p. 405 · écran Spray lacrymogène : case DEX extrême + Lancer, aucune case dégâts, case sans effet, cible sans DEX', async () => {
  const profils = [
    { id: 'agent', nom: 'Agent', kind: 'PJ', chance: 50, carac: carac(50, 60, 80), competences: comps, armeMelee: 'spray-lacrymogene' },
    { id: 'bruno', nom: 'Bruno', kind: 'PNJ', carac: carac(50, 60, 50), competences: comps, armeMelee: 'poing' },
    { id: 'statue', nom: 'Statue', kind: 'CREATURE', carac: carac(60, 60, 0), competences: comps, armeMelee: 'poing' }
  ];
  // 1) Touche Bruno (DEX 50) : pas de case dégâts, case #res-dex-d100 + bouton Lancer, case #res-sans-effet.
  const page = await ouvrirRencontre(profils, ['agent', 'bruno']);
  page.saisir('#melee-mode', 'sansReaction');
  page.saisir('#melee-attaque-d100', '20');
  page.clic('#attaquer');
  assert.equal(Boolean(page.doc.querySelector('#res-degats-arme')), false, 'aucune case de dégâts');
  const dexInput = page.doc.querySelector('#res-dex-d100');
  assert.ok(dexInput, 'case d100 DEX extrême présente');
  assert.equal(dexInput.dataset.boutonLancer, '1', 'bouton Lancer présent à côté de la case DEX');
  assert.ok(page.doc.querySelector('#res-sans-effet'), 'case « sans effet sur cette cible » présente');
  assert.ok(page.doc.querySelector('#res-degats-etourdissement'), 'case 1D6 présente tant que DEX pas réussi');
  // Saisir un jet extrême réussi (10 ≤ 10) retire le 1D6 et résout sans étourdissement.
  page.saisir('#res-dex-d100', '10');
  assert.equal(Boolean(page.doc.querySelector('#res-degats-etourdissement')), false, 'DEX extrême réussi : 1D6 retiré');
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'bruno').etourdi, undefined);
  assert.doesNotMatch(page.seance.etat.rencontre.journal.map(j => j.texte).join('\n'), /= 0\.|0 dégât/);

  // 2) Échec au test extrême de DEX (25 > 10) : 1D6 consommé, étourdi + temporairement aveuglé.
  const page2 = await ouvrirRencontre(profils, ['agent', 'bruno']);
  page2.saisir('#melee-mode', 'sansReaction');
  page2.saisir('#melee-attaque-d100', '20');
  page2.clic('#attaquer');
  page2.saisir('#res-dex-d100', '25');
  page2.saisir('#res-degats-etourdissement', '3');
  page2.clic('#resoudre');
  assert.equal(R.participant(page2.seance.etat.rencontre, 'bruno').etourdi.jusqua, 4);
  assert.match(page2.seance.etat.rencontre.journal.map(j => j.texte).join('\n'), /temporairement aveuglé/);

  // 3) Cocher « sans effet sur cette cible » retire DEX et 1D6, résout sans dé.
  const page3 = await ouvrirRencontre(profils, ['agent', 'bruno']);
  page3.saisir('#melee-mode', 'sansReaction');
  page3.saisir('#melee-attaque-d100', '20');
  page3.clic('#attaquer');
  page3.saisir('#res-sans-effet', true);
  assert.equal(Boolean(page3.doc.querySelector('#res-dex-d100')), false, 'sans effet : pas de case DEX');
  assert.equal(Boolean(page3.doc.querySelector('#res-degats-etourdissement')), false, 'sans effet : pas de case 1D6');
  page3.clic('#resoudre');
  assert.equal(R.participant(page3.seance.etat.rencontre, 'bruno').etourdi, undefined);

  // 4) Cible sans DEX (Statue, DEX 0) : pas de case DEX, le MJ tranche avec #res-sans-effet.
  const page4 = await ouvrirRencontre(profils, ['agent', 'statue']);
  page4.saisir('#melee-mode', 'sansReaction');
  page4.saisir('#melee-attaque-d100', '20');
  page4.clic('#attaquer');
  assert.equal(Boolean(page4.doc.querySelector('#res-dex-d100')), false, 'cible sans DEX : pas de case DEX');
  assert.ok(page4.doc.querySelector('#res-sans-effet'), 'cible sans DEX : le MJ tranche avec #res-sans-effet');
  page4.saisir('#res-degats-etourdissement', '2');
  page4.clic('#resoudre');
  assert.equal(R.participant(page4.seance.etat.rencontre, 'statue').etourdi.jusqua, 3);
});
