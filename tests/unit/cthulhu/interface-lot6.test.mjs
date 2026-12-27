// Cthulhu 7e, lot 6b : l'écran des tirs multiples, rafales et tir automatique (Gardien p. 100-106).
// Tests par le vrai chemin du jeu (`cthulhu/app.js` sous le mini DOM de `page-jeu.helper.mjs`).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { ouvrir } from '../audit-2112/page-jeu.helper.mjs';
import { ajouterArme, ajouterProfil } from '../../../cthulhu/profils.js';
import * as R from '../../../cthulhu/rencontre.js';

after(() => setTimeout(() => process.exit(process.exitCode ?? 0), 50));

const carac = (extra = {}) => ({ FOR: 60, CON: 60, TAI: 60, DEX: 50, APP: 50, INT: 60, POU: 50, EDU: 60, ...extra });
// Exemple p. 105-106 : le gangster (Mitraillettes 40) agit le premier ici (DEX 90) ; Harvey, Rodger, Cecil.
const PROFILS = [
  { id: 'gangster', nom: 'Gangster', kind: 'PNJ', camp: 'ennemi', carac: carac({ DEX: 90, CON: 65, TAI: 65 }), competences: { Mitraillettes: 40, 'Corps à corps': 30, Esquive: 25, Fusils: 50, 'Armes de poing': 50, Mitrailleuses: 40 }, armeMelee: 'poing', armeTir: 'thompson' },
  { id: 'harvey', nom: 'Harvey', kind: 'PJ', chance: 50, carac: carac({ DEX: 55, CON: 70, TAI: 80 }), competences: { 'Corps à corps': 25, Esquive: 27 }, armeMelee: 'poing' },
  { id: 'rodger', nom: 'Rodger', kind: 'PJ', chance: 50, carac: carac({ DEX: 70, CON: 70, TAI: 70 }), competences: { 'Corps à corps': 40, Esquive: 42 }, armeMelee: 'poing' },
  { id: 'cecil', nom: 'Cecil', kind: 'PJ', chance: 50, carac: carac({ CON: 60, TAI: 60 }), competences: { 'Corps à corps': 25, Esquive: 30 }, armeMelee: 'poing' }
];

/** Rencontre ouverte à l'onglet Jouer ; `arme` et `munitions` : arme à feu du gangster. */
async function ouvrirRencontre({ arme = 'thompson', munitions = 50, ids = ['gangster', 'harvey', 'cecil', 'rodger'], armeEnPlus = null } = {}) {
  const page = await ouvrir('cthulhu');
  page.seance.agir('setup', etat => {
    let r = etat.reserve;
    if (armeEnPlus) r = ajouterArme(r, armeEnPlus);
    for (const p of PROFILS) r = ajouterProfil(r, p.id === 'gangster' ? { ...p, armeTir: arme } : p);
    let s = R.commencerRound(R.composerRencontre(r, ids));
    s = { ...s, participants: s.participants.map(p => (p.id === 'gangster' ? { ...p, munitions } : p)) };
    return { reserve: r, rencontre: s };
  });
  page.clic('#onglet-jouer');
  return page;
}
const rencontre = page => page.seance.etat.rencontre;
const texte = (page, sel) => page.$(sel).textContent.replace(/\s+/g, ' ');
const journal = page => rencontre(page).journal.map(j => j.texte).join('\n');
const erreurs = page => rencontre(page).journal.filter(j => j.type === 'erreur').map(j => j.texte);
const net = (page, id) => page.$(`#${id}`).dataset.net;
const options = (page, sel) => page.$(sel).querySelectorAll('option').map(o => o.value);

// --- 1. Choix du mode sous « Tir » --------------------------------------------------------------------------------------

test('1 · arme à modes : choix du mode, balles et bornes, « Annoncer les tirs » ; arme sans mode : écran inchangé', async () => {
  // Thompson : automatique seulement comme mode de série ; le coup par coup reste.
  let page = await ouvrirRencontre();
  assert.deepEqual(options(page, '#tir-mode'), ['auto']);
  assert.ok(page.$('#tir-balles'));
  assert.match(texte(page, '#tir-bornes'), /3 à 50 balles/);
  assert.match(texte(page, '#tir-bornes'), /salves de 3 à 4/);
  assert.ok(page.$('#annoncer-tirs'));
  assert.ok(page.$('#tirer'), 'coup par coup encore permis');

  // Automatique cal. 38 : tirs multiples de 2 à 3.
  page = await ouvrirRencontre({ arme: 'automatique-cal-38', munitions: 8 });
  assert.deepEqual(options(page, '#tir-mode'), ['multiple']);
  assert.match(texte(page, '#tir-bornes'), /2 à 3 tirs/);
  assert.equal(page.$('#tir-balles').getAttribute('min'), '2');
  assert.equal(page.$('#tir-balles').getAttribute('max'), '3');

  // AK-47 : trois modes ; la rafale fixe ses balles (3).
  page = await ouvrirRencontre({ arme: 'ak-47-ou-akm', munitions: 30 });
  assert.deepEqual(options(page, '#tir-mode'), ['multiple', 'rafale', 'auto']);
  page.saisir('#tir-mode', 'rafale');
  assert.equal(page.$('#tir-balles').value, '3');
  assert.equal(page.$('#tir-balles').disabled, true);
  assert.match(texte(page, '#tir-bornes'), /3 balles/);
  page.saisir('#tir-mode', 'auto');
  assert.equal(page.$('#tir-balles').disabled, false);
  assert.match(texte(page, '#tir-bornes'), /3 à 30 balles/);

  // Minigun, automatique seulement : pas de « Tirer » hors série.
  page = await ouvrirRencontre({ arme: 'minigun', munitions: 4000 });
  assert.deepEqual(options(page, '#tir-mode'), ['auto']);
  assert.equal(page.doc.querySelector('#tirer'), null, 'pas de tir simple');
  assert.equal(page.doc.querySelector('#tir-d100'), null, 'pas de d100 hors série');

  // Arme sans mode : ni choix ni annonce.
  page = await ouvrirRencontre({ arme: 'pistolet-simple', munitions: 6, armeEnPlus: { id: 'pistolet-simple', nom: 'Pistolet simple', competence: 'Armes de poing', des: '1D8', type: 'feu', portee: 15, capacite: 6, empalante: true } });
  assert.equal(page.doc.querySelector('#tir-mode'), null);
  assert.equal(page.doc.querySelector('#annoncer-tirs'), null);
  assert.ok(page.$('#tirer'));
});

// --- 2 à 4, 7. L'exemple p. 105-106, round 1, par l'écran ---------------------------------------------------------------

test('2-4 · exemple p. 105-106, round 1 : 12 balles, trois cibles à 3 m, 18 balles en moins ; Cecil prend 4 balles dont 2 empalent', async () => {
  const page = await ouvrirRencontre();
  assert.equal(R.acteurCourant(rencontre(page)).id, 'gangster');
  page.saisir('#tir-mode', 'auto');
  page.saisir('#tir-balles', '12');
  page.clic('#annoncer-tirs');
  assert.deepEqual(erreurs(page), []);
  assert.equal(rencontre(page).serieTir.annoncees, 12);

  // 2. Bandeau, salve, pas de mètres au premier test ; 3. autres actions absentes, « Arrêter les tirs ».
  assert.match(texte(page, '#tir-serie'), /test n° 1, il reste 12 balles annoncées, 50 au chargeur/);
  assert.match(texte(page, '#tir-serie'), /difficulté ordinaire/);
  assert.equal(page.$('#tir-salve').value, '4');
  assert.match(page.$('#tir-salve').closest('label').textContent, /3 à 4/);
  assert.equal(page.doc.querySelector('#tir-metres'), null);
  assert.ok(page.$('#arreter-tirs'));
  for (const sel of ['#attaquer', '#manoeuvrer', '#viser', '#annoncer-tirs', '#tir-foulee', '#tir-mode']) assert.equal(page.doc.querySelector(sel), null, `${sel} absent pendant la série`);
  assert.ok(page.$('#fin-tour'), 'la fin du tour reste');

  // Harvey, plongé à couvert : 1 dé malus ; 43, raté.
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-distance', '10');
  page.saisir('#tir-plonge', true);
  assert.equal(net(page, 'tir-d100'), '-1');
  assert.match(texte(page, '#tir-serie'), /1 dé malus/);
  page.saisir('#tir-d100', '43');
  page.clic('#tirer');
  assert.deepEqual(erreurs(page), []);
  assert.equal(rencontre(page).enAttente.serie, true);
  page.clic('#resoudre');
  assert.equal(rencontre(page).enAttente, null);

  // 4. La série reprend : cible et distance gardées, salve préremplie, case d100 vide.
  assert.match(texte(page, '#tir-serie'), /test n° 2, il reste 8 balles annoncées, 46 au chargeur/);
  assert.equal(page.$('#tir-cible').value, 'harvey');
  assert.equal(page.$('#tir-distance').value, '10');
  assert.equal(page.$('#tir-d100').value, '');
  assert.equal(page.$('#tir-salve').value, '4');

  // Cecil, à 3 m de Harvey : les mètres sont demandés dès que la cible change ; 04 → extrême.
  page.saisir('#tir-cible', 'cecil');
  page.saisir('#tir-plonge', false);
  assert.ok(page.$('#tir-metres'), 'mètres depuis la cible précédente');
  page.saisir('#tir-metres', '3');
  assert.equal(net(page, 'tir-d100'), '-1');
  page.saisir('#tir-d100', '4');
  page.clic('#tirer');
  assert.deepEqual(erreurs(page), []);
  const labels = ['empalement-1', 'empalement-2', 'arme-3', 'arme-4'].map(c => page.$(`#res-degats-${c}`).closest('label').textContent);
  assert.match(labels[0], /Balle 1, empale \(1D10\+2\)/);
  assert.match(labels[3], /Balle 4 \(1D10\+2\)/);
  for (const c of ['empalement-1', 'arme-4']) assert.ok(page.$(`#res-degats-${c}`).closest('label').querySelector('.bouton-lancer'), `« Lancer » pour ${c}`);
  assert.match(texte(page, '#action'), /4 balles sur 4 touchent, dont 2 qui empalent/);
  page.saisir('#res-degats-empalement-1', '4');
  page.saisir('#res-degats-empalement-2', '4');
  page.saisir('#res-degats-arme-3', '6');
  page.saisir('#res-degats-arme-4', '7');
  page.clic('#resoudre');
  assert.deepEqual(erreurs(page), []);
  assert.match(journal(page), /= 45\./);
  assert.equal(R.participant(rencontre(page), 'cecil').etat, 'mort');
  // 7. Un seul dessin par salve.
  assert.deepEqual([rencontre(page).derniereAttaque.attaquantId, rencontre(page).derniereAttaque.cibleId], ['gangster', 'cecil']);

  // Rodger, à 3 m de Cecil : deux dés malus ; raté. 12 tirées + 6 perdues.
  page.saisir('#tir-cible', 'rodger');
  page.saisir('#tir-metres', '3');
  assert.equal(net(page, 'tir-d100'), '-2');
  page.saisir('#tir-d100', '80');
  page.clic('#tirer');
  page.clic('#resoudre');
  assert.deepEqual(erreurs(page), []);
  assert.equal(R.participant(rencontre(page), 'gangster').munitions, 32);
  assert.equal(rencontre(page).serieTir ?? null, null);
  assert.equal(page.doc.querySelector('#tir-serie'), null, 'série finie : écran ordinaire');
});

test('3 · pendant la série, les gestes du tireur dans les outils sont grisés ; « Arrêter les tirs » finit la série', async () => {
  const page = await ouvrirRencontre({ munitions: 10 });
  assert.equal(page.$('[data-action="recharger"][data-id="gangster"]').disabled, false, 'chargeur entamé : recharger possible');
  page.saisir('#tir-balles', '6');
  page.clic('#annoncer-tirs');
  for (const a of ['recharger', 'recharger-chargeur']) assert.equal(page.$(`[data-action="${a}"][data-id="gangster"]`).disabled, true, `${a} grisé pendant la série`);
  page.clic('#arreter-tirs');
  assert.equal(rencontre(page).serieTir ?? null, null);
  assert.match(journal(page), /arrêtée par le Gardien/);
  assert.ok(page.$('#attaquer'), 'les autres actions reviennent');
});

test('3 · tirs multiples au pistolet : « une balle dans la foulée » disparaît, un dé malus par test', async () => {
  const page = await ouvrirRencontre({ arme: 'automatique-cal-38', munitions: 5 });
  assert.ok(page.$('#tir-foulee'), 'avant la série, la case existe (chargeur entamé)');
  page.saisir('#tir-mode', 'multiple');
  page.saisir('#tir-balles', '2');
  page.clic('#annoncer-tirs');
  assert.deepEqual(erreurs(page), []);
  assert.equal(page.doc.querySelector('#tir-foulee'), null);
  assert.equal(page.doc.querySelector('#tir-salve'), null, 'pas de salve au coup par coup');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-distance', '12'); // hors du bout portant (DEX 90), qui annulerait le dé malus (p. 103)
  assert.equal(net(page, 'tir-d100'), '-1');
  page.saisir('#tir-d100', '90');
  page.clic('#tirer');
  page.clic('#resoudre');
  assert.match(texte(page, '#tir-serie'), /test n° 2, il reste 1 balle annoncée, 4 au chargeur/);
  // Une autre cible au coup par coup : pas de mètres.
  page.saisir('#tir-cible', 'rodger');
  assert.equal(page.doc.querySelector('#tir-metres'), null);
  assert.equal(net(page, 'tir-d100'), '-1');
});

test('4 · rafale : une salve, un test ; panne : l’arme s’enraye et la série s’arrête', async () => {
  let page = await ouvrirRencontre({ arme: 'ak-47-ou-akm', munitions: 30 });
  page.saisir('#tir-mode', 'rafale');
  page.clic('#annoncer-tirs');
  assert.deepEqual(erreurs(page), []);
  assert.equal(page.doc.querySelector('#tir-salve'), null, 'la rafale ne se règle pas');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-d100', '10');
  page.clic('#tirer');
  assert.deepEqual(rencontre(page).enAttente.salve, { balles: 3 });
  assert.ok(page.$('#res-degats-arme-1') || page.$('#res-degats-empalement-1'));

  // Thompson, panne à 96 : jet 97 au premier test.
  page = await ouvrirRencontre();
  page.saisir('#tir-balles', '8');
  page.clic('#annoncer-tirs');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-d100', '97');
  page.clic('#tirer');
  assert.match(texte(page, '#action'), /Panne : le tir ne part pas/);
  // 97 est aussi une maladresse (compétence 40) : le Gardien choisit la panne, puis le mécanisme, comme au tir simple.
  page.saisir('#tir-choix-panne', 'panne');
  page.saisir('#tir-mecanisme', 'levier');
  page.clic('#resoudre');
  assert.deepEqual(erreurs(page), []);
  assert.equal(rencontre(page).serieTir ?? null, null);
  assert.ok(R.participant(rencontre(page), 'gangster').armesEnrayees.includes('thompson'));
});

// --- 6. Rechargement de la page -----------------------------------------------------------------------------------------

test('6 · rechargement en pleine série : l’écran reprend au même test', async () => {
  const page = await ouvrirRencontre();
  page.saisir('#tir-balles', '12');
  page.clic('#annoncer-tirs');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-d100', '90');
  page.clic('#tirer');
  page.clic('#resoudre');
  const etat = page.seance.etat;
  const reprise = await ouvrir('cthulhu');
  reprise.seance.agir('setup', () => JSON.parse(JSON.stringify(etat)));
  reprise.clic('#onglet-jouer');
  assert.match(texte(reprise, '#tir-serie'), /test n° 2, il reste 8 balles annoncées, 46 au chargeur/);
  assert.ok(reprise.$('#arreter-tirs'));
  reprise.saisir('#tir-cible', 'cecil');
  assert.ok(reprise.$('#tir-metres'), 'la cible précédente est connue après le rechargement');
});

// --- 5. Formulaire d'arme -----------------------------------------------------------------------------------------------

test('5 · formulaire d’arme : cadence et modes, vides par défaut, écrits et relus', async () => {
  const page = await ouvrir('cthulhu');
  page.clic('[data-action="nouvelle-arme"]');
  const champs = ['tirsMax', 'tirsSansMalus', 'rafale', 'auto', 'autoSeul', 'competenceAuto'];
  for (const nom of champs) assert.ok(page.$(`#form-arme [name="${nom}"]`), `champ ${nom}`);
  assert.equal(page.$('#form-arme [name="tirsMax"]').value, '');
  assert.equal(page.$('#form-arme [name="rafale"]').value, '');
  assert.equal(page.$('#form-arme [name="auto"]').checked, false);
  page.saisir('#form-arme [name="nom"]', 'Fusil simple');
  page.saisir('#form-arme [name="competence"]', 'Fusils');
  page.saisir('#form-arme [name="des"]', '2D6');
  page.saisir('#form-arme [name="type"]', 'feu');
  page.saisir('#form-arme [name="portee"]', '50');
  page.saisir('#form-arme [name="capacite"]', '5');
  page.envoyer('#form-arme');
  const simple = page.seance.etat.reserve.armes['fusil-simple'];
  assert.deepEqual([simple.tirsMax, simple.tirsSansMalus, simple.rafale, simple.auto, simple.autoSeul, simple.competenceAuto], [null, false, null, false, false, null]);

  page.clic('[data-action="nouvelle-arme"]');
  page.saisir('#form-arme [name="nom"]', 'Fusil d’assaut maison');
  page.saisir('#form-arme [name="competence"]', 'Fusils');
  page.saisir('#form-arme [name="des"]', '2D6');
  page.saisir('#form-arme [name="type"]', 'feu');
  page.saisir('#form-arme [name="portee"]', '90');
  page.saisir('#form-arme [name="capacite"]', '30');
  page.saisir('#form-arme [name="tirsMax"]', '2');
  page.saisir('#form-arme [name="tirsSansMalus"]', true);
  page.saisir('#form-arme [name="rafale"]', '3');
  page.saisir('#form-arme [name="auto"]', true);
  page.saisir('#form-arme [name="competenceAuto"]', 'Mitraillettes');
  page.envoyer('#form-arme');
  const id = Object.keys(page.seance.etat.reserve.armes).find(k => page.seance.etat.reserve.armes[k].nom === 'Fusil d’assaut maison');
  const a = page.seance.etat.reserve.armes[id];
  assert.deepEqual([a.tirsMax, a.tirsSansMalus, a.rafale, a.auto, a.autoSeul, a.competenceAuto], [2, true, 3, true, false, 'Mitraillettes']);

  page.clic(`[data-action="modifier-arme"][data-id="${id}"]`);
  assert.equal(page.$('#form-arme [name="tirsMax"]').value, '2');
  assert.equal(page.$('#form-arme [name="rafale"]').value, '3');
  assert.equal(page.$('#form-arme [name="auto"]').checked, true);
  assert.equal(page.$('#form-arme [name="competenceAuto"]').value, 'Mitraillettes');
  page.saisir('#form-arme [name="autoSeul"]', true);
  page.saisir('#form-arme [name="tirsMax"]', '');
  page.envoyer('#form-arme');
  const b = page.seance.etat.reserve.armes[id];
  assert.deepEqual([b.tirsMax, b.autoSeul], [null, true]);
  // Le Minigun du catalogue garde sa carrure minimale quand on l'enregistre par le formulaire.
  page.clic('[data-action="modifier-arme"][data-id="minigun"]');
  assert.equal(page.$('#form-arme [name="autoSeul"]').checked, true);
  page.envoyer('#form-arme');
  assert.equal(page.seance.etat.reserve.armes.minigun.carrureMinSansSupport, 2);
});

// --- Compléments : effets que les tests ci-dessus laissaient passer -------------------------------------------------------

test('2 · fusil d’assaut : la rafale et l’automatique passent par « Mitraillettes » (note 8, p. 408), bornes et bandeau compris', async () => {
  const page = await ouvrirRencontre({ arme: 'ak-47-ou-akm', munitions: 30 });
  page.saisir('#tir-mode', 'auto');
  assert.match(texte(page, '#tir-bornes'), /salves de 3 à 4 \(Mitraillettes/, 'Mitraillettes 40, et non Fusils 50');
  page.saisir('#tir-balles', '9');
  page.clic('#annoncer-tirs');
  assert.match(texte(page, '#action'), /Mitraillettes 40 %/);
  assert.match(page.$('#tir-salve').closest('label').textContent, /3 à 4 balles/);
});

test('2 · salve réduite à 3 : le moteur en tire 3, et la suivante repart de 4 ; mètres non saisis : refus dit au bandeau', async () => {
  const page = await ouvrirRencontre();
  page.saisir('#tir-balles', '12');
  page.clic('#annoncer-tirs');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-salve', '3');
  page.saisir('#tir-d100', '90');
  page.clic('#tirer');
  assert.deepEqual(rencontre(page).enAttente.salve, { balles: 3 });
  page.clic('#resoudre');
  assert.match(texte(page, '#tir-serie'), /il reste 9 balles annoncées, 47 au chargeur/);
  assert.equal(page.$('#tir-salve').value, '4');
  page.saisir('#tir-cible', 'cecil');
  assert.match(texte(page, '#tir-serie'), /Test refusé : .*mètres/);
  page.saisir('#tir-metres', '0');
  assert.match(texte(page, '#tir-serie'), /Test à venir/);
});

test('2 · visée au round précédent : la case « s’est déplacé » reste pendant la série et retire le dé bonus', async () => {
  const page = await ouvrirRencontre();
  page.seance.agir('vise', etat => ({ ...etat, rencontre: { ...etat.rencontre, participants: etat.rencontre.participants.map(p => (p.id === 'gangster' ? { ...p, vise: { round: etat.rencontre.round - 1 } } : p)) } }));
  page.saisir('#tir-balles', '8');
  page.clic('#annoncer-tirs');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-distance', '19'); // hors du bout portant (DEX 90)
  assert.equal(net(page, 'tir-d100'), '1');
  page.saisir('#tir-deplace', true);
  assert.equal(net(page, 'tir-d100'), '0');
});

test('contrôle · la salve proposée tient compte des balles perdues entre deux cibles ; une salve choisie par le MJ reste', async () => {
  const page = await ouvrirRencontre({ munitions: 7 });
  page.saisir('#tir-balles', '7');
  page.clic('#annoncer-tirs');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-d100', '90');
  page.clic('#tirer');
  page.clic('#resoudre');
  assert.equal(page.$('#tir-salve').value, '3');
  page.saisir('#tir-cible', 'cecil');
  page.saisir('#tir-metres', '2');
  assert.equal(page.$('#tir-salve').value, '1', '3 au chargeur, 2 perdues');
  assert.match(texte(page, '#tir-serie'), /Test à venir/);
  page.saisir('#tir-metres', '1');
  assert.equal(page.$('#tir-salve').value, '2');
  // Retour à la cible précédente : plus de mètres, la salve entière revient.
  page.saisir('#tir-cible', 'harvey');
  assert.equal(page.$('#tir-salve').value, '3');
  // Salve choisie par le MJ : les mètres n'y touchent pas.
  page.saisir('#tir-salve', '2');
  page.saisir('#tir-cible', 'cecil');
  page.saisir('#tir-metres', '0');
  assert.equal(page.$('#tir-salve').value, '2');
  page.saisir('#tir-salve', '1');
  page.saisir('#tir-metres', '2');
  page.saisir('#tir-d100', '90');
  page.clic('#tirer');
  assert.deepEqual(rencontre(page).enAttente.salve, { balles: 1 });
});

test('contrôle, second tour · un réaffichage ne fige pas la salve proposée ; une salve choisie par le MJ y survit', async () => {
  const page = await ouvrirRencontre({ munitions: 7 });
  const reafficher = () => {
    const avant = page.$('#tir-salve');
    page.clic('#onglet-preparer');
    page.clic('#onglet-jouer');
    assert.notEqual(page.$('#tir-salve'), avant, 'l’écran est bien redessiné');
  };
  page.saisir('#tir-balles', '7');
  page.clic('#annoncer-tirs');
  page.saisir('#tir-cible', 'harvey');
  page.saisir('#tir-d100', '90');
  page.clic('#tirer');
  page.clic('#resoudre');
  page.saisir('#tir-cible', 'cecil');
  page.saisir('#tir-metres', '2');
  assert.equal(page.$('#tir-salve').value, '1');
  reafficher();
  assert.equal(page.$('#tir-metres').value, '2');
  assert.equal(page.$('#tir-salve').value, '1', 'les mètres gardés comptent encore');
  page.saisir('#tir-cible', 'harvey');
  assert.equal(page.$('#tir-salve').value, '3', 'la salve entière revient');
  page.saisir('#tir-salve', '2');
  reafficher();
  assert.equal(page.$('#tir-salve').value, '2', 'choix du MJ');
});
