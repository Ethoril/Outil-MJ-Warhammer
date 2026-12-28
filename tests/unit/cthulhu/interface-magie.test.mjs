// Cthulhu 7e, lot 5b : tests d'écran (magie et deux défauts antérieurs du point 9), joués par le vrai chemin du jeu
// (`cthulhu/app.js` sous le mini DOM de `page-jeu.helper.mjs`).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { ajouterArme, ajouterProfil, modifierArme } from '../../../cthulhu/profils.js';
import * as R from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const carac = (POU = 60, CON = 60, TAI = 60, DEX = 80, INT = 70, APP = 60) => ({ FOR: 55, CON, TAI, DEX, APP, INT, POU, EDU: 65 });
const COMPS = { 'Corps à corps': 60, Esquive: 50, 'Armes de poing': 60, Lancer: 60 };

// --- Point 9 : deux petits défauts antérieurs relevés par le contrôle -------------------------------------------------

test('point 9a · spray avec dégâts qui tuent la cible : la case d100 DEX disparaît et la résolution passe sans DEX', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = modifierArme(etat.reserve, 'spray-lacrymogene', { des: '1D6' });
    r = ajouterProfil(r, { id: 'al', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'spray-lacrymogene' });
    // CON 10, TAI 20 -> PV max = 3 : 6 dégâts > 3 PV max -> tué sur le coup (Gardien p. 408, note 3)
    r = ajouterProfil(r, { id: 'frag', nom: 'Fragile', kind: 'PNJ', carac: carac(50, 10, 20, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['al', 'frag'])) };
  });
  page.clic('#onglet-jouer');
  page.saisir('#melee-mode', 'sansReaction');
  page.saisir('#melee-attaque-d100', '20');
  page.clic('#attaquer');
  assert.ok(page.doc.querySelector('#res-dex-d100'), 'avant saisie des dégâts, la case DEX est présente');
  page.saisir('#res-degats-arme', '6'); // 6 > 3 PV max -> mort immédiate !
  assert.equal(page.doc.querySelector('#res-dex-d100'), null, 'dégâts mortels : la case d100 DEX disparaît');
  assert.equal(page.doc.querySelector('#res-degats-etourdissement'), null, 'dégâts mortels : la case 1D6 disparaît aussi');
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(R.participant(page.seance.etat.rencontre, 'frag').etat, 'mort');
});

test('point 9b · zone qui étourdit avec test de DEX : case #res-sans-effet présente (note 3, p. 408) et fonctionnelle', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterArme(etat.reserve, {
      id: 'gazdex', nom: 'Grenade lacrymogène', competence: 'Lancer', des: '1D6',
      type: 'feu', portee: 20, capacite: 2, rayon: 3, etourdit: true, testDexEtourd: true
    });
    r = ajouterProfil(r, { id: 'al', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'poing', armeTir: 'gazdex' });
    r = ajouterProfil(r, { id: 'bo', nom: 'Bob', kind: 'PNJ', carac: carac(50, 60, 60, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['al', 'bo'])) };
  });
  page.clic('#onglet-jouer');
  page.saisir('#tir-distance', '6');
  page.saisir('#tir-d100', '20');
  page.clic('#tirer');
  const sansEffet = page.doc.querySelector('#res-sans-effet');
  assert.ok(sansEffet, 'case #res-sans-effet présente sur une zone avec test de DEX');
  page.saisir('#res-sans-effet', true);
  assert.equal(page.doc.querySelector('#res-dex-d100-bo'), null, 'sans effet : aucune case DEX');
  assert.equal(page.doc.querySelector('#res-etourd-bo'), null, 'sans effet : aucune case 1D6');
  assert.equal(page.doc.querySelector('#res-degats-arme'), null, 'sans effet : aucune case dégâts');
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(R.participant(page.seance.etat.rencontre, 'bo').etourdi, undefined);
  assert.match(page.seance.etat.rencontre.journal.map(j => j.texte).join('\n'), /sans effet/i);
});

// --- Point 1 : Points de magie visibles « actuels / maximum », modifiables et récupération par heures -----------------

test('point 1 · PM visibles « actuels/maximum », modifiables et récupérables par heures en réserve et en rencontre', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(65, 60, 55, 80), competences: COMPS, armeMelee: 'couteau-grand', armeTir: 'revolver-38' });
    r = ajouterProfil(r, { id: 'mage', nom: 'Archimage', kind: 'PJ', chance: 50, carac: carac(105, 60, 60, 70), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: null };
  });
  page.clic('#onglet-preparer');

  // Réserve : PM actuels / max affichés (65 -> 13/13, 105 -> 21/21)
  const ligneHale = () => page.$('#panneau-preparer tr[data-profil="hale"]');
  const ligneMage = () => page.$('#panneau-preparer tr[data-profil="mage"]');
  assert.match(ligneHale().textContent, /PM 13\/13/);
  assert.match(ligneMage().textContent, /PM 21\/21/);

  // Modification manuelle des PM en réserve (baisse sous le max, puis surplus > max)
  page.saisir('[data-reserve-pm="hale"]', '4');
  page.clic('[data-action="fixer-pm-reserve"][data-id="hale"]');
  assert.match(ligneHale().textContent, /PM 4\/13/);
  page.saisir('[data-reserve-pm="mage"]', '10');
  page.clic('[data-action="fixer-pm-reserve"][data-id="mage"]');
  assert.match(ligneMage().textContent, /PM 10\/21/);

  // Récupération par heures en réserve : 3 h -> Hale +3 (7/13), Archimage POU 105 (>100 -> 2/h) +6 (16/21)
  page.saisir('#reserve-pm-qui', '');
  page.saisir('#reserve-pm-heures', '3');
  page.clic('[data-action="recuperer-pm-reserve"]');
  assert.match(ligneHale().textContent, /PM 7\/13/);
  assert.match(ligneMage().textContent, /PM 16\/21/);

  // Correction via « Corriger l’état » accepte aussi les PM (y compris surplus > max)
  const champSuiviPm = ligneHale().querySelector('[data-suivi="pm"]');
  assert.ok(champSuiviPm, 'champ PM présent dans Corriger l’état');
  champSuiviPm.value = '18';
  page.clic('[data-action="corriger-suivi"][data-id="hale"]');
  assert.match(ligneHale().textContent, /PM 18\/13/);

  // En rencontre : colonne PM actuels / max, modification manuelle et récupération par heures (surplus intact)
  page.saisir('[data-compo="hale"]', true);
  page.saisir('[data-compo="mage"]', true);
  page.clic('#composer');
  assert.match(page.$('#participants').textContent, /18\/13/);
  assert.match(page.$('#participants').textContent, /16\/21/);

  // Récupération en rencontre : 2 h -> Hale garde son surplus 18/13, Archimage passe à 20/21
  page.saisir('#rencontre-pm-qui', '');
  page.saisir('#rencontre-pm-heures', '2');
  page.clic('[data-action="recuperer-pm"]');
  assert.equal(R.pmDe(R.participant(page.seance.etat.rencontre, 'hale')), 18, 'surplus préservé en rencontre');
  assert.equal(R.pmDe(R.participant(page.seance.etat.rencontre, 'mage')), 20, '2/h × 2 = +4');

  // Fixer PM en rencontre
  page.saisir('[data-pm-val="hale"]', '9');
  page.clic('[data-action="fixer-pm"][data-id="hale"]');
  assert.equal(R.pmDe(R.participant(page.seance.etat.rencontre, 'hale')), 9);
  assert.match(page.$('#participants').textContent, /9\/13/);
});

// --- Point 6 : Préparer — sorts connus et sorts maîtrisés facultatifs sur un profil -----------------------------------

test('point 6 · Préparer : sorts connus et maîtrisés facultatifs (vide = non écrits = tout le catalogue)', async () => {
  const page = await ouvrir('cthulhu');
  // 1) Création sans cocher aucun sort : champs non écrits
  page.clic('[data-action="nouveau-profil"]');
  page.saisir('#form-profil [name="nom"]', 'Claire');
  for (const [k, v] of Object.entries(carac(60))) page.saisir(`#form-profil [name="carac-${k}"]`, String(v));
  page.saisir('#form-profil [name="chance"]', '50');
  page.envoyer('#form-profil');
  const claire = page.seance.etat.reserve.profils.find(p => p.id === 'claire');
  assert.ok(claire);
  assert.equal(Object.hasOwn(claire, 'sorts'), false, 'vide : sorts non écrit');
  assert.equal(Object.hasOwn(claire, 'sortsMaitrises'), false, 'vide : sortsMaitrises non écrit');

  // 2) Modification : cocher 2 sorts connus et 1 maîtrisé -> sauvegardés et précochés à la réouverture
  page.clic('[data-action="modifier-profil"][data-id="claire"]');
  page.saisir('#form-profil [name="sort-connu-fletrissement"]', true);
  page.saisir('#form-profil [name="sort-connu-domination"]', true);
  page.saisir('#form-profil [name="sort-maitrise-fletrissement"]', true);
  page.envoyer('#form-profil');
  const claire2 = page.seance.etat.reserve.profils.find(p => p.id === 'claire');
  assert.deepEqual(claire2.sorts, ['fletrissement', 'domination']);
  assert.deepEqual(claire2.sortsMaitrises, ['fletrissement']);

  // Réouverture : précochés, puis tout décocher vide les deux champs
  page.clic('[data-action="modifier-profil"][data-id="claire"]');
  assert.equal(page.$('#form-profil [name="sort-connu-fletrissement"]').checked, true);
  assert.equal(page.$('#form-profil [name="sort-maitrise-fletrissement"]').checked, true);
  page.saisir('#form-profil [name="sort-connu-fletrissement"]', false);
  page.saisir('#form-profil [name="sort-connu-domination"]', false);
  page.saisir('#form-profil [name="sort-maitrise-fletrissement"]', false);
  page.envoyer('#form-profil');
  const claire3 = page.seance.etat.reserve.profils.find(p => p.id === 'claire');
  assert.equal(Object.hasOwn(claire3, 'sorts'), false, 'décochés : sorts retiré -> tout le catalogue');
  assert.equal(Object.hasOwn(claire3, 'sortsMaitrises'), false, 'décochés : sortsMaitrises retiré');
});

// --- Point 2 : « Lancer un sort » dans les actions du tour ------------------------------------------------------------

test('point 2 · Lancer un sort : catalogue ou sorts connus, paramètres conditionnels, infos avant lancement, armure décochée, sort libre', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'libre', nom: 'Mage Libre', kind: 'PNJ', camp: 'pj', carac: carac(70, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'restreint', nom: 'Initié', kind: 'PNJ', camp: 'pj', carac: carac(60, 60, 60, 80), competences: COMPS, armeMelee: 'poing', sorts: ['fletrissement', 'domination'] });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi', carac: carac(50, 60, 45, 50), competences: COMPS, armure: 4, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['libre', 'restreint', 'cible'])) };
  });
  page.clic('#onglet-jouer');

  // 1) Profil sans profil.sorts -> les 20 sorts du catalogue + option sort libre
  const select = page.$('#sort-id');
  const opts = [...select.querySelectorAll('option')].map(o => o.value);
  assert.equal(opts.length, 21, '20 sorts du catalogue + sort libre');
  assert.ok(opts.includes('__libre__'));

  // 2) Informations avant de lancer (coût, temps, portée, conditions, page) + champs conditionnels selon le sort
  // Atrophie d'un Membre : cible oui, armure décochée par défaut, ni PM investis ni palier ni doses ni TAI ni distance
  page.saisir('#sort-id', 'atrophie-membre');
  const infosAtr = page.$('#sort-infos').textContent;
  assert.match(infosAtr, /8/); // coût PM
  assert.match(infosAtr, /1D6/); // coût SAN
  assert.match(infosAtr, /instantané/i);
  assert.match(infosAtr, /moins de 10 m/i);
  assert.match(infosAtr, /232/);
  assert.ok(page.doc.querySelector('#sort-cible'), 'cible affichée');
  assert.equal(page.$('#sort-armure').checked, false, 'case « l’armure compte » décochée par défaut (p. 96)');
  for (const absent of ['#sort-pm', '#sort-palier', '#sort-doses', '#sort-tranches-tai', '#sort-distance']) {
    assert.equal(Boolean(page.doc.querySelector(absent)), false, `${absent} absent pour Atrophie`);
  }

  // Flétrissement : demande PM investis, pas palier/doses/TAI/distance
  page.saisir('#sort-id', 'fletrissement');
  assert.ok(page.doc.querySelector('#sort-pm'), 'PM investis pour Flétrissement');
  assert.equal(Boolean(page.doc.querySelector('#sort-distance')), false);

  // Suggestion Mentale : demande palier (sansDanger/risque/dangereux), pas PM investis ni armure
  page.saisir('#sort-id', 'suggestion-mentale');
  assert.ok(page.doc.querySelector('#sort-palier'), 'palier pour Suggestion Mentale');
  assert.equal(Boolean(page.doc.querySelector('#sort-pm')), false);
  assert.equal(Boolean(page.doc.querySelector('#sort-armure')), false);

  // Poussière de Suleiman : demande doses + dose prête + cible valide
  page.saisir('#sort-id', 'poussiere-suleiman');
  assert.ok(page.doc.querySelector('#sort-doses'), 'doses pour Poussière de Suleiman');
  assert.ok(page.doc.querySelector('#sort-dose-prete'));
  assert.match(page.$('#sort-infos').textContent, /262/);

  // Fusion de la Chair : demande chair vivante + tranches de 15 TAI
  page.saisir('#sort-id', 'fusion-chair');
  assert.ok(page.doc.querySelector('#sort-chair-vivante'));
  assert.ok(page.doc.querySelector('#sort-tranches-tai'));

  // Poing de Yog-Sothoth : demande PM investis + distance
  page.saisir('#sort-id', 'poing-yog-sothoth');
  assert.ok(page.doc.querySelector('#sort-pm'));
  assert.ok(page.doc.querySelector('#sort-distance'));

  // Brume de R'lyeh : aucune cible, aucun paramètre supplémentaire
  page.saisir('#sort-id', 'brume-rlyeh');
  assert.equal(Boolean(page.doc.querySelector('#sort-cible')), false, 'Brume ne demande pas de cible');

  // Signe Rouge : cibles de zone (pas de select #sort-cible unique)
  page.saisir('#sort-id', 'signe-rouge-shudde-mell');
  assert.equal(Boolean(page.doc.querySelector('#sort-cible')), false);
  assert.ok(page.doc.querySelector('[data-sort-zone-cible="cible"]'));

  // 3) Sort libre du MJ : lancé avec coûts, opposition et dégâts
  page.saisir('#sort-id', '__libre__');
  page.saisir('#sort-libre-nom', 'Éclair du Vide');
  page.saisir('#sort-libre-pm', '3');
  page.saisir('#sort-libre-degats', '1D6');
  page.saisir('#sort-libre-opposition', true);
  page.saisir('#sort-cible', 'cible');
  assert.equal(page.$('#sort-armure').checked, false, 'armure décochée par défaut sur sort libre');
  page.saisir('#sort-d100-0', '20');
  page.saisir('#sort-d100-1', '80');
  page.clic('#lancer-sort');
  assert.equal(page.seance.etat.rencontre.enAttente?.type, 'sort');
  assert.equal(page.seance.etat.rencontre.enAttente?.sort.nom, 'Éclair du Vide');
  assert.equal(R.pmDe(R.participant(page.seance.etat.rencontre, 'libre')), 14 - 3);
  page.clic('#abandonner');

  // 4) Tour de l'Initié (profil.sorts = 2 sorts) -> seulement ses 2 sorts + sort libre
  page.clic('#fin-tour');
  const optsRestreint = [...page.$('#sort-id').querySelectorAll('option')].map(o => o.value);
  assert.deepEqual(optsRestreint, ['fletrissement', 'domination', '__libre__']);
});

// --- Point 3 : Résolution magique (1er lancement PJ, Chance, redoublement × 1D6 + table, POU 4 issues, tests propres) -

test('point 3a · premier lancement PJ + Chance + opposition de POU + case armure à la résolution', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible Blindée', kind: 'PNJ', camp: 'ennemi', carac: carac(50, 60, 60, 50), competences: COMPS, armure: 3, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['hale', 'cible'])) };
  });
  page.clic('#onglet-jouer');

  // Flétrissement 4 PM : PJ premier lancement -> 1 d100 POU majeur (seuil 30), jet 35 (raté)
  page.saisir('#sort-id', 'fletrissement');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-pm', '4');
  page.saisir('#sort-d100-0', '35');
  page.clic('#lancer-sort');
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'premier-lancement');
  // Bouton Chance (-5 -> majeure) disponible !
  const btnChance = page.$('[data-chance="incantation"][data-niveau="majeure"]');
  page.clic(btnChance);
  assert.equal(R.participant(page.seance.etat.rencontre, 'hale').chance, 65);
  assert.equal(page.seance.etat.rencontre.enAttente.test.reussi, true);

  // Poursuivre le sort : 2 d100 POU vs POU demandés
  assert.ok(page.doc.querySelector('#res-sort-d100-0'));
  assert.ok(page.doc.querySelector('#res-sort-d100-1'));
  page.saisir('#res-sort-d100-0', '20');
  page.saisir('#res-sort-d100-1', '80');
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'effet');
  assert.equal(page.$('#res-sort-armure').checked, false, 'armure décochée par défaut en résolution (p. 96)');
  // Résoudre sans armure : 4 PV perdus malgré armure 3
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, 12 - 4);
  assert.equal(R.estSortMaitrise(R.participant(page.seance.etat.rencontre, 'hale'), 'fletrissement'), true);
});

test('point 3b · premier lancement raté -> redoublement raté × 1D6 + table/ligne/1D8 modifiable', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi', carac: carac(50, 60, 60, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['hale', 'cible'])) };
  });
  page.clic('#onglet-jouer');

  // Flétrissement 4 PM : 1er lancement raté (jet 50 > 30) -> redoublement immédiat raté (jet 55 > 30)
  page.saisir('#sort-id', 'fletrissement');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-pm', '4');
  page.saisir('#sort-d100-0', '50');
  page.clic('#lancer-sort');
  assert.ok(page.doc.querySelector('#res-redoubler-btn'), 'redoublement immédiat proposé');
  page.saisir('#res-redoubler-d100-0', '55');
  page.clic('#res-redoubler-btn');
  assert.equal(page.seance.etat.rencontre.enAttente?.type, 'sort-redoublement-rate');

  // Table et ligne modifiables : par défaut ligne vide -> case 1D8 présente
  assert.equal(page.$('#res-sort-table').value, '1');
  assert.equal(page.$('#res-sort-ligne').value, '');
  assert.equal(page.doc.querySelectorAll('#res-sort-des-zone input[data-des="1D8"]').length, 1, '1D8 demandé quand aucune ligne choisie');

  // Changer en Table 2 ligne 3 : la case 1D8 disparaît !
  page.saisir('#res-sort-table', '2');
  page.saisir('#res-sort-ligne', '3');
  assert.equal(page.doc.querySelectorAll('#res-sort-des-zone input[data-des="1D8"]').length, 0, 'ligne choisie : 1D8 retiré');

  // Saisir 1D6 = 3 : 4×3=12 PM (4 PM + 8 PV -> blessure grave -> CON !), 2×3=6 SAN (>=5 -> INT !) + POU vs POU
  page.saisir('#res-sort-lancer-0', '3');
  assert.equal(page.doc.querySelectorAll('#res-sort-des-zone input[data-champ-des="d100"]').length, 4, 'CON grave + INT folie + 2 POU');
  page.saisir('#res-sort-d100-0', '30'); // CON réussie
  page.saisir('#res-sort-d100-1', '90'); // INT ratée
  page.saisir('#res-sort-d100-2', '20'); // POU lanceur
  page.saisir('#res-sort-d100-3', '80'); // POU cible
  page.clic('#resoudre');
  assert.match(page.seance.etat.rencontre.journal.map(j => j.texte).join('\n'), /Des seaux de sang tombent du ciel/);
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'effet');
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, 12 - 4);
  assert.equal(R.estSortMaitrise(R.participant(page.seance.etat.rencontre, 'hale'), 'fletrissement'), true);
});

test('point 3c · opposition de POU : égalité parfaite à 4 issues (sans cases relance) et écart ≥ 100 sans jet', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'sorc', nom: 'Sorcier', kind: 'PNJ', camp: 'pj', carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi', carac: carac(60, 60, 60, 50), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'titan', nom: 'Entité', kind: 'CREATURE', camp: 'ennemi', carac: carac(170, 80, 80, 40), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['sorc', 'cible', 'titan'])) };
  });
  page.clic('#onglet-jouer');

  // 1) Égalité parfaite POU 60 vs POU 60 (40 vs 40) -> 4 issues sans cases d100 relance
  page.saisir('#sort-id', 'fletrissement');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-pm', '3');
  page.saisir('#sort-d100-0', '40');
  page.saisir('#sort-d100-1', '40');
  page.clic('#lancer-sort');
  assert.equal(page.seance.etat.rencontre.enAttente?.type, 'egalite-pou');
  for (const id of ['a', 'b', 'deux', 'rien']) {
    assert.ok(page.doc.querySelector(`[data-egalite="${id}"]`), `bouton issue ${id}`);
  }
  assert.equal(Boolean(page.doc.querySelector('#egalite-a-d100')), false, 'pas de case relance pour égalité POU');
  page.clic('[data-egalite="deux"]');
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'effet');
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'sorc').pv, 12 - 3);
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, 12 - 3);

  // 2) Écart ≥ 100 sans jet : Sorcier (POU 60) vs Entité (POU 170) -> 0 case d100 dans #sort-des-zone et #oppose-a-d100 masqué
  page.saisir('#sort-cible', 'titan');
  assert.equal(page.doc.querySelectorAll('#sort-des-zone input').length, 0, 'écart ≥ 100 : aucun d100 pour le sort');
  page.saisir('#oppose-a', 'titan');
  page.saisir('#oppose-a-comp', 'POU');
  page.saisir('#oppose-b', 'sorc');
  page.saisir('#oppose-b-comp', 'POU');
  assert.equal(Boolean(page.doc.querySelector('#oppose-a-d100')), false, 'écart ≥ 100 : aucun d100 pour test opposé libre');
  page.clic('#oppose-lancer');
  assert.equal(page.seance.etat.rencontre.dernierOppose.vainqueur, 'titan');
});

test('point 3d · tests propres : CON contre FOR (Poing), CON extrême (Souffle), jet ≤ POU (Chant d’Hastur)', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'sorc', nom: 'Sorcier', kind: 'PNJ', camp: 'pj', carac: carac(120, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi', carac: carac(50, 60, 45, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['sorc', 'cible'])) };
  });
  page.clic('#onglet-jouer');

  // 1) Poing de Yog-Sothoth : 5 PM à 15 m -> 8D10 FOR = 57 -> CON majeure ratée (40) -> inconscient
  page.saisir('#sort-id', 'poing-yog-sothoth');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-pm', '5');
  page.saisir('#sort-distance', '15');
  page.clic('#lancer-sort');
  assert.equal(page.$('#res-sort-lancer-0').dataset.des, '8D10');
  page.saisir('#res-sort-lancer-0', '57');
  assert.ok(page.doc.querySelector('#res-sort-d100-0'), 'test CON demandé');
  page.saisir('#res-sort-d100-0', '40');
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').etat, 'inconscient');

  // 2) Souffle des Profondeurs : 1D8 + CON extrême
  page.clic('#annuler'); // revient avant résolution Poing
  page.clic('#annuler'); // revient avant lancement Poing
  page.saisir('#sort-id', 'souffle-profondeurs');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-d100-0', '20');
  page.saisir('#sort-d100-1', '80');
  page.clic('#lancer-sort');
  assert.equal(page.$('#res-sort-lancer-0').dataset.des, '1D8');
  assert.ok(page.doc.querySelector('#res-sort-d100-0'), 'CON extrême demandé');
  page.saisir('#res-sort-lancer-0', '3');
  page.saisir('#res-sort-d100-0', '10'); // CON 60 extrême <= 12 -> réussit et arrête le sort !
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, 10 - 3);
  assert.equal(R.effetsSortsActifs(page.seance.etat.rencontre, 'cible').length, 0);

  // 3) Chant d'Hastur : 3 rounds -> abouti -> jet ≤ POU -> effet 1D6
  page.saisir('#sort-id', 'chant-hastur');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-lancer-0', '2'); // 1D4 PM
  page.clic('#lancer-sort');
  while (page.seance.etat.rencontre.round < 3 || R.acteurCourant(page.seance.etat.rencontre)?.id !== 'sorc') page.clic('#fin-tour');
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'abouti');
  assert.ok(page.doc.querySelector('#res-sort-d100-0'), 'jet ≤ POU demandé à l’aboutissement');
  page.saisir('#res-sort-d100-0', '40');
  page.clic('#resoudre');
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'effet');
  assert.match(page.$('#action').textContent, /40/);
  page.saisir('#res-sort-lancer-0', '2'); // 1D6 PV
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, 7 - 2);
});

// --- Point 4 : Sort long, incantation sur le participant, interruption « interrompu / continue », « Sort prêt » -------

test('point 4 · Sort prêt (+50 DEX à côté d’Arme prête), incantation affichée avec round d’aboutissement et question interrompu / continue', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(60, 60, 60, 50), competences: COMPS, armeMelee: 'poing', armeTir: 'revolver-38' });
    r = ajouterProfil(r, { id: 'bruno', nom: 'Bruno', kind: 'PNJ', camp: 'ennemi', carac: carac(60, 60, 60, 60), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.composerRencontre(r, ['hale', 'bruno']) };
  });
  page.clic('#onglet-jouer');

  // « Sort prêt » à côté de « Arme prête » (Dégainer) dans la même cellule
  const btnArme = page.$('[data-arme="hale"]');
  const btnSortPret = page.$('[data-sort-pret="hale"]');
  assert.equal(btnArme.parentElement, btnSortPret.parentElement, 'Sort prêt à côté de Arme prête');
  assert.equal(btnSortPret.getAttribute('aria-pressed'), 'false');
  page.clic(btnSortPret);
  assert.equal(page.$('[data-sort-pret="hale"]').getAttribute('aria-pressed'), 'true');
  page.clic('#commencer');
  assert.equal(R.acteurCourant(page.seance.etat.rencontre).id, 'hale', 'Hale (DEX 50 + 50 = 100) passe avant Bruno (60)');

  // Tour de Bruno : Immunisation (5 rounds, 2 PM) -> badge d'incantation avec round 5 sur Bruno
  page.clic('#fin-tour');
  page.saisir('#sort-id', 'immunisation');
  page.saisir('#sort-pm', '2');
  page.clic('#lancer-sort');
  const ligneBruno = () => [...page.$('#participants').querySelectorAll('.fiche')].find(tr => tr.textContent.includes('Bruno'));
  assert.match(ligneBruno().textContent, /Immunisation.*round 5/i, 'incantation et round d’aboutissement affichés sur le participant');

  // Round 2, Hale tire sur Bruno (3 dégâts) -> question « Interrompu / Continue » affichée
  page.clic('#fin-tour');
  page.saisir('#tir-distance', '10');
  page.saisir('#tir-d100', '20');
  page.clic('#tirer');
  page.saisir('#res-degats-arme', '3');
  page.clic('#resoudre');
  assert.ok(page.doc.querySelector('[data-action="decider-interruption"][data-id="bruno"][data-interrompre="true"]'), 'bouton Interrompu');
  assert.ok(page.doc.querySelector('[data-action="decider-interruption"][data-id="bruno"][data-interrompre="false"]'), 'bouton Continue');

  // Choix « Continue » -> incantation poursuit jusqu'au round 5
  page.clic('[data-action="decider-interruption"][data-id="bruno"][data-interrompre="false"]');
  assert.equal(Boolean(page.doc.querySelector('[data-action="decider-interruption"][data-id="bruno"]')), false);
  assert.ok(R.participant(page.seance.etat.rencontre, 'bruno').incantation, 'incantation conservée');

  // Annuler revient à la question, puis choix « Interrompu » arrête l'incantation (coût 2 PM gardé)
  page.clic('#annuler');
  page.clic('[data-action="decider-interruption"][data-id="bruno"][data-interrompre="true"]');
  assert.equal(R.participant(page.seance.etat.rencontre, 'bruno').incantation, undefined);
  assert.equal(R.pmDe(R.participant(page.seance.etat.rencontre, 'bruno')), 12 - 2, 'coût payé conservé');
});

// --- Point 5 : Effets actifs sur lanceur et cible, bouton d'arrêt, zone du Signe Rouge, dés par round -----------------

test('point 5a · effets actifs listés sur lanceur et cible, bouton d’arrêt (y compris Mauvais Œil et Immunisation) et zone du Signe Rouge', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'sorc', nom: 'Sorcier', kind: 'PNJ', camp: 'ennemi', carac: carac(80, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(60, 60, 60, 60), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'pj', carac: carac(50, 80, 80, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['sorc', 'hale', 'cible'])) };
  });
  page.clic('#onglet-jouer');

  // 1) Mauvais Œil sur Hale : affiché sur lanceur (Sorcier) ET cible (Hale), bouton Arrêter restaure Chance à 70
  page.saisir('#sort-id', 'mauvais-oeil');
  page.saisir('#sort-cible', 'hale');
  page.clic('#lancer-sort');
  page.clic('#resoudre');
  const ligneDe = nom => [...page.$('#participants').querySelectorAll('.fiche')].find(tr => tr.textContent.includes(nom));
  assert.match(ligneDe('Sorcier').textContent, /Mauvais Œil/, 'effet actif listé sur le lanceur');
  assert.match(ligneDe('Margaret Hale').textContent, /Mauvais Œil/, 'effet actif listé sur la cible');
  assert.equal(R.participant(page.seance.etat.rencontre, 'hale').chance, 35);
  const effMauvais = R.effetsSortsActifs(page.seance.etat.rencontre)[0];
  page.clic(`[data-action="arreter-effet-sort"][data-effet-id="${effMauvais.id}"]`);
  assert.equal(R.effetsSortsActifs(page.seance.etat.rencontre).length, 0);
  assert.equal(R.participant(page.seance.etat.rencontre, 'hale').chance, 70, 'Chance restaurée à l’arrêt');

  // 2) Signe Rouge de Shudde M'ell : réglage de zone actif (proche / loin) + dés par round au passage de round !
  page.saisir('#sort-id', 'signe-rouge-shudde-mell');
  page.saisir('[data-sort-zone-cible="hale"]', true);
  page.clic('#lancer-sort');
  page.clic('#resoudre');
  const effSigne = R.effetsSortsActifs(page.seance.etat.rencontre)[0];
  assert.ok(effSigne, 'Signe Rouge actif');
  assert.match(ligneDe('Sorcier').textContent, /Signe Rouge/);
  assert.match(ligneDe('Margaret Hale').textContent, /Signe Rouge/);

  // Ajouter Cible en zone « loin » (10-30 m) sur l'effet actif via l'écran
  const cbCible = page.$(`[data-signe-cible="${effSigne.id}:cible"]`);
  const selZone = page.$(`[data-signe-zone="${effSigne.id}:cible"]`);
  selZone.value = 'loin';
  cbCible.checked = true;
  cbCible.dispatchEvent({ type: 'change', bubbles: true });
  assert.deepEqual(
    R.effetsSortsActifs(page.seance.etat.rencontre)[0].ciblesZone,
    [{ id: 'hale', zone: 'proche' }, { id: 'cible', zone: 'loin' }]
  );

  // Passer jusqu'au dernier tour du round 1 : Fin du tour demande 1D3 pour Hale (proche), 0 dé pour Cible (loin)
  page.clic('#fin-tour'); // tour de Hale
  page.clic('#fin-tour'); // tour de Cible (dernier du round)
  assert.equal(page.$('#fin-tour-lancer-0').dataset.des, '1D3', '1D3 demandé au passage de round pour Hale proche');
  assert.equal(page.doc.querySelectorAll('#fin-tour-des-zone input').length, 1);
  page.saisir('#fin-tour-lancer-0', '2');
  page.clic('#fin-tour');
  assert.equal(page.seance.etat.rencontre.round, 2);
  assert.equal(R.participant(page.seance.etat.rencontre, 'sorc').pv, 12 - 1);
  assert.equal(R.participant(page.seance.etat.rencontre, 'hale').pv, 12 - 2);
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, 16 - 1);

  // Arrêter le Signe Rouge
  page.clic(`[data-action="arreter-effet-sort"][data-effet-id="${effSigne.id}"]`);
  assert.equal(R.effetsSortsActifs(page.seance.etat.rencontre).length, 0);
});

test('point 5b · dés par round dynamiques au passage de tour (Souffle des Profondeurs : 1D8 + CON grave + CON extrême)', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'sorc', nom: 'Sorcier', kind: 'PNJ', camp: 'ennemi', carac: carac(80, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'blindee', nom: 'Blindée', kind: 'PNJ', camp: 'pj', carac: carac(50, 80, 80, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['sorc', 'blindee'])) };
  });
  page.clic('#onglet-jouer');

  // Round 1 : Souffle des Profondeurs (1D8=3, CON extrême 50 raté -> reste actif)
  page.saisir('#sort-id', 'souffle-profondeurs');
  page.saisir('#sort-cible', 'blindee');
  page.saisir('#sort-d100-0', '20');
  page.saisir('#sort-d100-1', '80');
  page.clic('#lancer-sort');
  page.saisir('#res-sort-lancer-0', '3');
  page.saisir('#res-sort-d100-0', '50');
  page.clic('#resoudre');
  assert.equal(R.effetsSortsActifs(page.seance.etat.rencontre, 'blindee').length, 1);

  // Passer au tour de Blindée (dernier du round) : #fin-tour-des-zone demande 1D8 + CON extrême
  page.clic('#fin-tour');
  assert.equal(page.$('#fin-tour-lancer-0').dataset.des, '1D8');
  assert.equal(page.doc.querySelectorAll('#fin-tour-des-zone input[data-champ-des="d100"]').length, 1);

  // Saisir 8 (≥ 16/2 = blessure grave) révèle dynamiquement un 2e d100 (CON grave + CON extrême) !
  page.saisir('#fin-tour-lancer-0', '8');
  assert.equal(page.doc.querySelectorAll('#fin-tour-des-zone input[data-champ-des="d100"]').length, 2, 'CON blessure grave + CON extrême');
  page.saisir('#fin-tour-d100-0', '30'); // CON blessure grave réussie
  page.saisir('#fin-tour-d100-1', '10'); // CON extrême réussie (≤ 16) -> recrache l'eau !
  page.clic('#fin-tour');
  assert.equal(page.seance.etat.rencontre.round, 2);
  assert.equal(R.participant(page.seance.etat.rencontre, 'blindee').pv, 16 - 3 - 8);
  assert.equal(R.effetsSortsActifs(page.seance.etat.rencontre, 'blindee').length, 0, 'sort terminé sur CON extrême réussi');
});

// --- Point 7 : Dés/boutons exacts, annuler/rétablir, vieilles données, focus, redoublement différé, Poigne ------------

test('point 7a · chaque dé magique a sa case et son bouton « Lancer », refus sur case vide, focus gardé en frappe dynamique', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'ennemi', carac: carac(50, 60, 60, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['hale', 'cible'])) };
  });
  page.clic('#onglet-jouer');

  // Atrophie par PJ : demande 1D6 SAN + d100 POU majeur, chacun avec son bouton « Lancer »
  page.saisir('#sort-id', 'atrophie-membre');
  const inputsSort = page.doc.querySelectorAll('#sort-des-zone input[data-champ-des]');
  assert.equal(inputsSort.length, 2, '1D6 SAN + 1 d100 POU majeur');
  for (const inp of inputsSort) {
    assert.equal(inp.dataset.boutonLancer, '1', `bouton Lancer sur ${inp.id}`);
  }
  // Case vide -> refus avec focus et aria-invalid
  page.clic('#lancer-sort');
  assert.equal(page.seance.etat.rencontre.enAttente, null, 'case vide bloquée');
  assert.equal(page.$('#sort-lancer-0').getAttribute('aria-invalid'), 'true');
  assert.equal(page.doc.activeElement, page.$('#sort-lancer-0'));

  // Saisie dynamique de 6 dans 1D6 SAN (≥ 5 -> révèle d100 INT en plus !) en gardant le focus sur #sort-lancer-0 !
  page.$('#sort-lancer-0').focus();
  page.saisir('#sort-lancer-0', '6');
  assert.equal(page.doc.querySelectorAll('#sort-des-zone input[data-champ-des="d100"]').length, 2, 'INT folie + POU majeur');
  assert.equal(page.doc.activeElement?.id, 'sort-lancer-0', 'focus gardé sur la case en cours de frappe');
  for (const inp of page.doc.querySelectorAll('#sort-des-zone input[data-champ-des]')) {
    assert.equal(inp.dataset.boutonLancer, '1', `bouton Lancer sur ${inp.id}`);
  }

  // Redoublement différé après « Constater l’échec » + apparition dynamique de l'opposition si le redoublement réussit
  page.saisir('#sort-d100-0', '90'); // INT raté (pas de folie)
  page.saisir('#sort-d100-1', '50'); // POU majeur raté
  page.clic('#lancer-sort');
  page.clic('#resoudre'); // Constater l'échec -> sortsRates
  assert.ok(page.doc.querySelector('#action-redoubler-sort'), 'redoublement différé proposé');
  page.saisir('#redoubler-sort-lancer-0', '2'); // 1D6 SAN repayée (< 5)
  assert.equal(page.doc.querySelectorAll('#redoubler-sort-des-zone input[data-champ-des="d100"]').length, 1, '1 d100 POU majeur redoublé');
  page.$('#redoubler-sort-d100-0').focus();
  page.saisir('#redoubler-sort-d100-0', '20'); // ≤ 30 réussi -> révèle 2 d100 POU vs POU !
  assert.equal(page.doc.querySelectorAll('#redoubler-sort-des-zone input[data-champ-des="d100"]').length, 3, 'POU redoublé + 2 POU opposition');
  assert.equal(page.doc.activeElement?.id, 'redoubler-sort-d100-0', 'focus gardé lors du redoublement');
  page.saisir('#redoubler-sort-d100-1', '20');
  page.saisir('#redoubler-sort-d100-2', '80');
  page.clic('#redoubler-sort-btn');
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'effet');
  assert.equal(R.estSortMaitrise(R.participant(page.seance.etat.rencontre, 'hale'), 'atrophie-membre'), true);

  // Annuler / Rétablir sur la magie
  page.clic('#annuler');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(R.estSortMaitrise(R.participant(page.seance.etat.rencontre, 'hale'), 'atrophie-membre'), false);
  page.clic('#retablir');
  assert.equal(page.seance.etat.rencontre.enAttente?.phase, 'effet');
});

test('point 7b · Poigne de Nyogtha : égalité de POU en début de round, Immunisation arrêtée, Poing FOR ≥ CON+100 sans CON', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'sorc', nom: 'Sorcier', kind: 'PNJ', camp: 'ennemi', carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible', kind: 'PNJ', camp: 'pj', carac: carac(60, 60, 60, 50), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['sorc', 'cible'])) };
  });
  page.clic('#onglet-jouer');

  // 1) Poigne de Nyogtha + égalité de POU au round 2 (poigne-round)
  page.saisir('#sort-id', 'poigne-nyogtha');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-d100-0', '20');
  page.saisir('#sort-d100-1', '80');
  page.clic('#lancer-sort');
  page.saisir('#res-sort-lancer-0', '1');
  page.clic('#resoudre');
  // Cible paralysée -> Fin du tour ouvre le round 2 et demande 2 d100 POU vs POU
  page.saisir('#fin-tour-d100-0', '40');
  page.saisir('#fin-tour-d100-1', '40');
  assert.equal(page.doc.querySelectorAll('#fin-tour-des-zone input[data-champ-des="lancer"]').length, 0, 'égalité POU : pas de 1D3 avant décision');
  page.clic('#fin-tour');
  assert.equal(page.seance.etat.rencontre.enAttente?.type, 'egalite-pou');
  assert.equal(page.seance.etat.rencontre.enAttente?.suite, 'poigne-round');
  assert.equal(page.doc.querySelectorAll('#egalite-pou-des-zone input').length, 1, 'issue a -> 1×1D3');
  page.saisir('#egalite-pou-issue', 'deux');
  assert.equal(page.doc.querySelectorAll('#egalite-pou-des-zone input').length, 2, 'issue deux -> 2×1D3');
  page.saisir('#egalite-pou-lancer-0', '2');
  page.saisir('#egalite-pou-lancer-1', '1');
  page.clic('#egalite-pou-appliquer');
  assert.equal(page.seance.etat.rencontre.enAttente, null);
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, 12 - 1 - 2);
  assert.equal(R.participant(page.seance.etat.rencontre, 'sorc').pv, 12 - 1);

  // Arrêter Poigne de Nyogtha
  const effPoigne = R.effetsSortsActifs(page.seance.etat.rencontre)[0];
  page.clic(`[data-action="arreter-effet-sort"][data-effet-id="${effPoigne.id}"]`);
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').paralyse, undefined);

  // 2) Poing de Yog-Sothoth avec FOR ≥ CON+100 : aucune case d100 CON !
  page.saisir('[data-pm-val="sorc"]', '25');
  page.clic('[data-action="fixer-pm"][data-id="sorc"]');
  page.saisir('#sort-id', 'poing-yog-sothoth');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-pm', '20');
  page.saisir('#sort-distance', '5');
  page.clic('#lancer-sort');
  page.saisir('#res-sort-lancer-0', '170');
  assert.equal(page.doc.querySelectorAll('#res-sort-des-zone input[data-champ-des="d100"]').length, 0, 'FOR ≥ CON+100 : aucun d100 CON');
  page.clic('#resoudre');
  assert.equal(R.participant(page.seance.etat.rencontre, 'cible').etat, 'inconscient');

  // 3) Immunisation : affichée dans #effets-sorts-actifs et arrêtable au bouton
  page.seance.agir('immu', etat => ({
    ...etat,
    rencontre: {
      ...etat.rencontre,
      participants: etat.rencontre.participants.map(p => (p.id === 'sorc' ? { ...p, immunisation: { points: 8, max: 8, lanceurId: 'sorc', depuisRound: 2 } } : p))
    }
  }));
  page.clic('#onglet-jouer');
  assert.match(page.$('#effets-sorts-actifs').textContent, /Immunisation.*8\/8/);
  page.clic('[data-action="arreter-effet-sort"][data-id="sorc"][data-sort-id="immunisation"]');
  assert.equal(R.participant(page.seance.etat.rencontre, 'sorc').immunisation, undefined);
});

test('point 7c · vieille réserve et vieille rencontre (sans pm/pmMax/sorts/effetsSorts) chargées et jouables à l’écran', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('vieille', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', chance: 70, carac: carac(65, 60, 55, 80), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'bruno', nom: 'Bruno', kind: 'PNJ', camp: 'ennemi', carac: carac(50, 60, 60, 50), competences: COMPS, armeMelee: 'poing' });
    // Simule une réserve et une rencontre enregistrées avant le lot 5a (aucun champ magie)
    const vieuxProfils = r.profils.map(p => (p.id === 'hale' ? {
      ...p, suivi: { pv: 9, blessureGrave: false, etat: 'actif', san: 60, journeeSan: { sanDebut: 65, perteJour: 5, persistanteDeclenchee: false }, folie: null, chance: 70 }
    } : p));
    const vieilleRencontre = JSON.parse(JSON.stringify(R.commencerRound(R.composerRencontre({ ...r, profils: vieuxProfils }, ['hale', 'bruno']))));
    for (const p of vieilleRencontre.participants) { delete p.pm; delete p.pmMax; delete p.sortsMaitrises; }
    return { reserve: { ...r, profils: vieuxProfils }, rencontre: vieilleRencontre };
  });
  page.clic('#onglet-preparer');
  assert.match(page.$('#panneau-preparer tr[data-profil="hale"]').textContent, /PM 13\/13/);
  page.clic('#onglet-jouer');
  assert.match(page.$('#participants').textContent, /13\/13/);
  // Peut lancer un sort normalement sur cette vieille rencontre
  page.saisir('#sort-id', 'fletrissement');
  page.saisir('#sort-cible', 'bruno');
  page.saisir('#sort-pm', '2');
  page.saisir('#sort-d100-0', '20');
  page.clic('#lancer-sort');
  assert.equal(R.pmDe(R.participant(page.seance.etat.rencontre, 'hale')), 11);
});

test('point 8 · miroir exact du parcours navigateur magie (tous les sélecteurs et transitions vérifiés)', async () => {
  const page = await ouvrir('cthulhu');
  page.clic('[data-action="nouveau-profil"]');
  page.saisir('#form-profil [name="nom"]', 'Margaret Hale');
  for (const [k, v] of Object.entries({ FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 })) {
    page.saisir(`#form-profil [name="carac-${k}"]`, String(v));
  }
  page.saisir('#form-profil [name="chance"]', '70');
  page.saisir('#form-profil [name="competences"]', 'Corps à corps 45\nArmes de poing 60\nEsquive 50');
  page.saisir('#form-profil [name="armeMelee"]', 'couteau-grand');
  page.saisir('#form-profil [name="armeTir"]', 'revolver-38');
  page.envoyer('#form-profil');
  assert.match(page.$('#panneau-preparer tr[data-profil="margaret-hale"]').textContent, /PM 13\/13/);

  page.saisir('[data-compo="margaret-hale"]', true);
  page.saisir('input[data-compo="disciple-jacob-smith"]', '1');
  page.clic('#composer');
  assert.match(page.$('#participants').textContent, /13\/13/);
  assert.match(page.$('#participants').textContent, /12\/12/);
  page.clic('#commencer');

  const ligneDe = nom => [...page.$('#participants').querySelectorAll('.fiche')].find(tr => tr.textContent.includes(nom));
  const verifierBoutons = sel => {
    const inputs = page.doc.querySelectorAll(`${sel} input[data-champ-des]`);
    assert.ok(inputs.length > 0, `aucune case sous ${sel}`);
    for (const el of inputs) {
      assert.equal(el.dataset.boutonLancer, '1', `bouton Lancer sur ${el.id}`);
      const freres = el.parentElement.children;
      const b = freres[freres.indexOf(el) + 1];
      assert.equal(b?.tagName, 'BUTTON');
      assert.equal(b.textContent.trim(), 'Lancer');
      assert.equal(b.getAttribute('aria-label'), `Lancer (${el.dataset.des})`);
      assert.ok((b.title ?? '').length > 0, `title non vide sur ${el.id}`);
    }
  };

  // 1 & 2) Flétrissement : 1er lancement raté -> redoublement raté × 1D6 + Table 2 ligne 3
  page.saisir('#sort-id', 'fletrissement');
  assert.match(page.$('#sort-infos').textContent, /240/);
  assert.match(page.$('#sort-infos').textContent, /instantané/);
  assert.equal(page.$('#sort-armure').checked, false);
  page.saisir('#sort-cible', 'disciple-jacob-smith');
  page.saisir('#sort-pm', '3');
  verifierBoutons('#action-sort');
  page.saisir('#sort-d100-0', '50');
  page.clic('#lancer-sort');
  assert.match(page.$('#action').textContent, /Premier lancement raté/);
  page.saisir('#res-redoubler-d100-0', '60');
  page.clic('#res-redoubler-btn');
  assert.match(page.$('#action').textContent, /Redoublement raté/);
  assert.equal(page.$('#res-sort-table').value, '1');
  assert.equal(page.$('#res-sort-ligne').value, '');
  assert.equal(page.doc.querySelectorAll('#res-sort-des-zone input[data-des="1D8"]').length, 1);
  verifierBoutons('#action');
  page.saisir('#res-sort-table', '2');
  page.saisir('#res-sort-ligne', '3');
  assert.equal(page.doc.querySelectorAll('#res-sort-des-zone input[data-des="1D8"]').length, 0);
  page.saisir('#res-sort-lancer-0', '2');
  page.saisir('#res-sort-d100-0', '20');
  page.saisir('#res-sort-d100-1', '80');
  page.clic('#resoudre');
  assert.match(page.$('#journal').textContent, /Des seaux de sang tombent du ciel/);
  assert.equal(page.$('#res-sort-armure').checked, false);
  page.clic('#resoudre');
  assert.match(ligneDe('Disciple de Jacob Smith').textContent, /9\/12/);
  assert.match(ligneDe('Margaret Hale').textContent, /1\/13/);

  // 3) Sort long interrompu : Immunisation (5 rounds)
  page.clic('#fin-tour');
  page.saisir('#sort-id', 'immunisation');
  page.saisir('#sort-pm', '2');
  assert.equal(page.doc.querySelectorAll('#sort-des-zone input').length, 0);
  page.clic('#lancer-sort');
  assert.match(ligneDe('Disciple de Jacob Smith').textContent, /incante Immunisation \(round 5\)/);
  assert.match(ligneDe('Disciple de Jacob Smith').textContent, /10\/12/);
  page.clic('#fin-tour');
  assert.equal(page.$('#round').textContent, 'Round 2');
  page.saisir('#tir-cible', 'disciple-jacob-smith');
  page.saisir('#tir-distance', '10');
  page.saisir('#tir-d100', '20');
  page.clic('#tirer');
  page.saisir('#res-degats-arme', '2');
  page.clic('#resoudre');
  page.clic('[data-action="decider-interruption"][data-id="disciple-jacob-smith"][data-interrompre="true"]');
  assert.doesNotMatch(ligneDe('Disciple de Jacob Smith').textContent, /incante Immunisation/);
  assert.match(ligneDe('Disciple de Jacob Smith').textContent, /10\/12/);
  assert.match(page.$('#journal').textContent, /INTERROMPUE/);

  // 4) Effet par round : Souffle des Profondeurs
  page.clic('#fin-tour');
  page.saisir('#sort-id', 'souffle-profondeurs');
  page.saisir('#sort-cible', 'margaret-hale');
  page.saisir('#sort-d100-0', '20');
  page.saisir('#sort-d100-1', '80');
  page.clic('#lancer-sort');
  verifierBoutons('#action');
  page.saisir('#res-sort-lancer-0', '2');
  page.saisir('#res-sort-d100-0', '50');
  page.clic('#resoudre');
  assert.match(ligneDe('Disciple de Jacob Smith').textContent, /Souffle des Profondeurs/);
  assert.match(ligneDe('Margaret Hale').textContent, /Souffle des Profondeurs/);
  assert.match(page.$('#effets-sorts-actifs').textContent, /Souffle des Profondeurs/);
  verifierBoutons('#action');
  page.saisir('#fin-tour-lancer-0', '3');
  page.saisir('#fin-tour-d100-0', '50');
  page.clic('#fin-tour');
  assert.equal(page.$('#round').textContent, 'Round 3');
  assert.match(ligneDe('Margaret Hale').textContent, /6\/11/);
  page.clic('#effets-sorts-actifs [data-action="arreter-effet-sort"]');
  assert.equal(Boolean(page.doc.querySelector('#effets-sorts-actifs')), false);
  assert.match(page.$('#journal').textContent, /prend fin/);
});

test('test opposé libre : une égalité à trancher ou une valeur absente ne passe pas pour un écart de POU ≥ 100', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'al', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'bo', nom: 'Bob', kind: 'PNJ', carac: carac(), competences: COMPS, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['al', 'bo'])) };
  });
  page.clic('#onglet-jouer');
  page.saisir('#oppose-b', 'bo');
  page.saisir('#oppose-a-comp', 'Corps à corps');
  page.saisir('#oppose-b-comp', 'Corps à corps');
  page.saisir('#oppose-a-d100', '20');
  page.saisir('#oppose-b-d100', '20');
  page.clic('#oppose-lancer');
  assert.equal(page.seance.etat.rencontre.enAttente?.type, 'egalite');
  assert.ok(page.doc.querySelector('#oppose-a-d100'), 'la case du camp A reste');
  assert.ok(page.doc.querySelector('#oppose-b-d100'), 'la case du camp B reste');
  assert.doesNotMatch(page.doc.querySelector('#oppose-a-des-zone').textContent, /sans jet/);
});

async function pageFletrissement() {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'sorc', nom: 'Sorcier', kind: 'PNJ', carac: carac(60, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'cible', nom: 'Cible Blindée', kind: 'PJ', chance: 50, carac: carac(50, 60, 60, 50), competences: COMPS, armure: 3, armeMelee: 'poing' });
    return { reserve: r, rencontre: R.commencerRound(R.composerRencontre(r, ['sorc', 'cible'])) };
  });
  page.clic('#onglet-jouer');
  page.saisir('#sort-id', 'fletrissement');
  page.saisir('#sort-cible', 'cible');
  page.saisir('#sort-pm', '4');
  return page;
}

for (const moment of ['lancement', 'résolution']) {
  test(`« l’armure compte » cochée au moment du ${moment} : 4 dégâts − armure 3 = 1 PV perdu`, async () => {
    const page = await pageFletrissement();
    const avant = R.participant(page.seance.etat.rencontre, 'cible').pv;
    if (moment === 'lancement') page.saisir('#sort-armure', true);
    page.saisir('#sort-d100-0', '20');
    page.saisir('#sort-d100-1', '80');
    page.clic('#lancer-sort');
    assert.equal(page.$('#res-sort-armure').checked, moment === 'lancement');
    if (moment === 'résolution') page.saisir('#res-sort-armure', true);
    page.clic('#resoudre');
    assert.equal(R.participant(page.seance.etat.rencontre, 'cible').pv, avant - 1);
  });
}

test('le sort choisi, sa cible et ses PM restent en place quand une autre action redessine la page', async () => {
  const page = await pageFletrissement();
  page.clic('[data-sort-pret="cible"]');
  assert.equal(page.$('#sort-id').value, 'fletrissement');
  assert.equal(page.$('#sort-pm').value, '4');
  assert.equal(page.$('#sort-cible').value, 'cible');
});

test('Immunisation posée sur un autre : visible aussi sur la ligne du lanceur', async () => {
  const page = await pageFletrissement();
  page.seance.agir('setup', etat => ({ ...etat, rencontre: { ...etat.rencontre,
    participants: etat.rencontre.participants.map(p => (p.id === 'cible' ? { ...p, immunisation: { points: 8, max: 8, lanceurId: 'sorc', depuisRound: 1 } } : p)) } }));
  page.clic('#onglet-jouer');
  const lignes = [...page.doc.querySelectorAll('#participants .fiche')].map(l => l.textContent);
  assert.ok(lignes.some(t => /Immunisation → Cible Blindée \(8\/8\)/.test(t)));
});

test('fin de rencontre sous Mauvais Œil : la réserve garde la Chance d’avant et le MJ est prévenu (Gardien p. 259)', async () => {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = ajouterProfil(etat.reserve, { id: 'al', nom: 'Alice', kind: 'PJ', chance: 60, carac: carac(), competences: COMPS, armeMelee: 'poing' });
    r = ajouterProfil(r, { id: 'mage', nom: 'Mage', kind: 'PNJ', carac: carac(80, 60, 60, 90), competences: COMPS, armeMelee: 'poing' });
    let s = R.commencerRound(R.composerRencontre(r, ['al', 'mage']));
    s = R.resoudreEnAttente(R.lancerSort(s, { lanceurId: 'mage', sortId: 'mauvais-oeil', cibleId: 'al' }), null);
    assert.equal(R.participant(s, 'al').chance, 30);
    return { reserve: r, rencontre: s };
  });
  page.clic('#onglet-jouer');
  page.clic('[data-action="terminer-rencontre"]');
  assert.equal(page.seance.etat.rencontre, null);
  assert.equal(page.seance.etat.reserve.profils.find(p => p.id === 'al').suivi.chance, 60);
  assert.match(page.doc.querySelector('#message').textContent, /Mauvais Œil encore actif sur Alice/);
});
