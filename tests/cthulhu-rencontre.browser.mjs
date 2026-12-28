// Parcours navigateur de la page Cthulhu (lot C3, CA12, CA15, CA22, CA24, M8) : une rencontre jouée de bout en bout avec
// des dés saisis par le MJ dans chaque action — cases toujours affichées, chacune avec son bouton « Lancer » à côté
// (aucune bascule), refus sur case vide, tir + blessure grave + jet de CON dynamique, mêlée jouée aux boutons
// « Lancer » avec dégâts, jet de CON mourant en ligne, jets de SAN (la perte apparaît après le « Lancer » du d100) et
// « Elle surgit », test opposé et égalité relancée, annuler/rétablir, rechargement, fin de rencontre, export/import,
// page hors ligne. À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { au, cibler, fiche as ouvrirFiche } from './helpers/ecran-jeu.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { MAP_LINK_CHANNEL } from '../js/core/map-link-protocol.js';
import { ajouterArme, ajouterProfil } from '../cthulhu/profils.js';
import { reserveDeDepart } from '../cthulhu/donnees-depart.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../cthulhu/seance.js';
import * as R from '../cthulhu/rencontre.js';

const root = fileURLToPath(new URL('..', import.meta.url));

const HALE = { nom: 'Margaret Hale', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70,
  competences: 'Corps à corps 45\nArmes de poing 60\nEsquive 50', armeMelee: 'couteau-grand', armeTir: 'revolver-38' };
const LINDQVIST = { nom: 'Pr Arthur Lindqvist', carac: { FOR: 30, CON: 40, TAI: 60, DEX: 40, APP: 70, INT: 75, POU: 50, EDU: 80 }, chance: 60,
  competences: 'Corps à corps 45\nArmes de poing 20\nEsquive 25\nBibliothèque 70\nÉpée 40', armeMelee: { label: 'Canne-épée' }, armeTir: '' };

async function creerInvestigateur(page, p) {
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await expect(form).toBeVisible();
  await form.locator('[name=nom]').fill(p.nom);
  for (const [nom, valeur] of Object.entries(p.carac)) await form.locator(`[name="carac-${nom}"]`).fill(String(valeur));
  await form.locator('[name=chance]').fill(String(p.chance));
  await form.locator('[name=competences]').fill(p.competences);
  await form.locator('[name=armeMelee]').selectOption(p.armeMelee);
  await form.locator('[name=armeTir]').selectOption(p.armeTir);
  await expect(form.locator('#derives')).toContainText('PV max');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await expect(page.locator('#panneau-preparer tr[data-profil]', { hasText: p.nom })).toBeVisible();
}

const journal = page => page.locator('#journal').innerText();
const attendrePret = page => expect(page.locator('body[data-pret="1"]')).toHaveCount(1);

/** Bouton « Lancer » d'une case de dé : le bouton placé juste après la case, sur la même ligne. */
const boutonLancer = champ => champ.locator('xpath=./following-sibling::button[1]');

/** Chaque case de dé visible sous `sel` a son bouton « Lancer » (texte « Lancer », aria-label « Lancer (<dé>) »). */
async function verifierBoutonsLancer(page, sel = '#panneau-jouer') {
  const cases = await page.evaluate(s => [...document.querySelectorAll(`${s} input[data-champ-des]`)].map(el => {
    const b = el.nextElementSibling;
    return { id: el.id || el.dataset.revelerSan || el.outerHTML.slice(0, 80), des: el.dataset.des,
      bouton: b && b.tagName === 'BUTTON' ? b.textContent.trim() : null,
      aria: b && b.tagName === 'BUTTON' ? b.getAttribute('aria-label') : null,
      titre: b && b.tagName === 'BUTTON' ? b.title : '' };
  }), sel);
  assert.ok(cases.length > 0, `aucune case de dé sous ${sel}`);
  for (const c of cases) {
    assert.equal(c.bouton, 'Lancer', `la case ${c.id} n’a pas de bouton « Lancer » à côté`);
    assert.equal(c.aria, `Lancer (${c.des})`, `aria-label du bouton de la case ${c.id}`);
    assert.ok(c.titre.length > 0, `title du bouton de la case ${c.id}`);
  }
  return cases;
}

/** Amorce le prochain Math.random de la page (les sondages de prédiction consomment aussi Math.random :
 * à poser juste avant le clic sur un bouton « Lancer » pour rendre son tirage déterministe). */
const amorcerJet = (page, v) => page.evaluate(val => { window.__jet = val; Math.random = () => (window.__jet ?? 0.5); }, v);

async function parcours(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(`${origin}/cthulhu/`);
  await attendrePret(page);

  // Préparer : réserve de départ tirée des livres, sans le fantôme ; investigateurs créés au formulaire.
  const reserve = page.locator('#panneau-preparer');
  await expect(reserve.locator('tr[data-profil="goule"]')).toContainText('Manuel du Gardien p. 293');
  await expect(reserve.locator('tr[data-profil="disciple-jacob-smith"]')).toContainText('Aventures effroyables p. 129');
  await expect(reserve).not.toContainText('Fantôme');
  await creerInvestigateur(page, HALE);
  await page.getByRole('button', { name: 'Nouvelle arme' }).click();
  const formArme = page.locator('#form-arme');
  await expect(formArme).toBeVisible();
  await formArme.locator('[name=nom]').fill('Canne-épée');
  await formArme.locator('[name=competence]').fill('Épée');
  await formArme.locator('[name=des]').fill('1D6');
  await formArme.getByRole('button', { name: 'Créer l’arme' }).click();
  await creerInvestigateur(page, LINDQVIST);
  await expect(reserve.locator('tr[data-profil="margaret-hale"]')).toContainText('PV 11');

  // Composer : les deux investigateurs, le disciple, la goule cachée.
  await reserve.locator('[data-compo="margaret-hale"]').check();
  await reserve.locator('[data-compo="pr-arthur-lindqvist"]').check();
  await reserve.locator('input[data-compo="disciple-jacob-smith"]').fill('1');
  await reserve.locator('input[data-compo="goule"]').fill('1');
  await reserve.locator('[data-cachee="goule"]').check();
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(await au(page, '#panneau-jouer')).toBeVisible();
  await expect(page.locator('#panneau-preparer')).toBeHidden();
  await expect(page.locator('#participants')).toContainText('Goule');
  await expect(page.locator('#participants')).toContainText('(cachée)');

  // M8 : ni case « Jets saisis par le MJ », ni paragraphe .mode-des — les anciennes files de dés ont disparu, et les
  // cases de dés affichées (outils compris) ont chacune leur bouton « Lancer » à côté.
  await expect(page.locator('#jets-saisis')).toHaveCount(0);
  await expect(page.locator('.mode-des')).toHaveCount(0);
  await expect(page.locator('#file-d100')).toHaveCount(0);
  await expect(page.locator('#file-degats')).toHaveCount(0);
  await verifierBoutonsLancer(page);

  // Round 1 : Margaret (DEX 80) tire sur le disciple. Refus tant que la case d100 est vide (aucun tirage au hasard).
  await page.getByRole('button', { name: 'Commencer le round 1' }).click();
  await expect(page.locator('#round')).toHaveText('Round 1');
  await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');
  await expect(page.locator('#action fieldset legend').first()).toContainText('Mêlée (Grand couteau (poignard, machette), Corps à corps 45 %)');
  // Chaque case de dé de l'action a son bouton « Lancer » (d100 attaque, d100 Esquive, d100 tir).
  await verifierBoutonsLancer(page, '#action');
  await cibler(page, 'Disciple de Jacob Smith');
  await (await au(page, '#tir-distance')).fill('10');
  const j0 = await journal(page);
  await (await au(page, '#tirer')).click();
  await expect(page.locator('#message')).toContainText(/d100 tir/);
  await expect(page.locator('#tir-d100')).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j0, 'case vide : aucune ligne au journal, aucun changement d’état');
  await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');
  await (await au(page, '#tir-d100')).fill('0');
  await (await au(page, '#tirer')).click();
  await expect(page.locator('#message')).toContainText(/hors limites/);
  await (await au(page, '#tir-d100')).fill('25'); // 25 ≤ 60 : le tir touche (réussite majeure)
  await (await au(page, '#tirer')).click();
  await expect(page.locator('#action')).toContainText('Résoudre');
  await expect(page.locator('#action .saisie-des label').first()).toContainText('Arme (1D10)');

  // Résolution : refus tant que les dégâts sont vides, puis saisie des dégâts ; 6 ≥ la moitié des 12 PV max → blessure
  // grave → la case d100 CON apparaît en place dès la saisie des dégâts.
  const j1 = await journal(page);
  await (await au(page, '#resoudre')).click();
  await expect(page.locator('#message')).toContainText(/Arme \(1D10\)/);
  await expect(page.locator('#res-degats-arme')).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j1, 'dégâts vides : la résolution est refusée');
  await (await au(page, '#res-degats-arme')).fill('6');
  await expect(await au(page, '#res-con-d100')).toBeVisible();
  await (await au(page, '#res-con-d100')).fill('30'); // CON 60 : réussi, le disciple reste conscient
  await (await au(page, '#resoudre')).click();
  const j2 = await journal(page);
  assert.match(j2, /Margaret Hale tire sur Disciple de Jacob Smith/);
  assert.match(j2, /BLESSURE GRAVE/);
  assert.match(j2, /Disciple de Jacob Smith — CON \(blessure grave\)/);
  // Les cases consommées sont vidées après l’action réussie.
  await expect(page.locator('#tir-d100')).toHaveValue('');

  // Annuler et rétablir : la résolution disparaît puis revient.
  await (await au(page, '#annuler')).click();
  await expect(page.locator('#action')).toContainText('Résoudre');
  await (await au(page, '#retablir')).click();
  assert.match(await journal(page), /BLESSURE GRAVE/);

  // Deuxième tir sur le disciple : 0 PV avec blessure grave → Mourant (pas de jet de CON : il sombre à 0 PV).
  const ligneDisciple = page.locator('#participants .fiche', { hasText: 'Disciple de Jacob Smith' });
  await cibler(page, 'Disciple de Jacob Smith');
  await (await au(page, '#tir-distance')).fill('10');
  await (await au(page, '#tir-d100')).fill('25');
  await (await au(page, '#tirer')).click();
  await (await au(page, '#res-degats-arme')).fill('6');
  await expect(page.locator('#res-con-d100')).toHaveCount(0);
  await (await au(page, '#resoudre')).click();
  await expect(ligneDisciple).toContainText('0/12');
  await expect(ligneDisciple).toContainText('mourant');
  assert.match(await journal(page), /MOURANT/);
  const boutonMourant = page.locator('.a-decider').getByRole('button', { name: 'Jet CON mourant' });
  const boutonSoins = page.locator('.a-decider').getByRole('button', { name: 'Premiers soins' });
  await expect(boutonMourant).toBeVisible();
  await expect(boutonSoins).toBeVisible();
  assert.match(await boutonMourant.getAttribute('title'), /CON.*mourant.*Gardien p\. 107-108/i);
  assert.match(await boutonSoins.getAttribute('title'), /stabilise.*1 PV.*\+1 PV/i);

  // Jet de CON mourant : case inline sur la ligne du mourant — refus si vide, puis 30 ≤ CON 60 : il survit.
  const champMourant = page.locator('.a-decider [data-mourant-d100="disciple-jacob-smith"]');
  await expect(champMourant).toBeVisible();
  const j3 = await journal(page);
  await boutonMourant.click();
  await expect(page.locator('#message')).toContainText(/d100 CON mourant/);
  await expect(champMourant).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j3, 'case vide : aucun jet joué');
  await champMourant.fill('30');
  await boutonMourant.click();
  assert.match(await journal(page), /s’accroche à la vie/);
  await expect(ligneDisciple).toContainText('mourant');
  await expect(champMourant).toHaveValue(''); // case vidée après l’action réussie
  await page.locator('.a-decider').getByRole('button', { name: 'Premiers soins' }).click();
  assert.match(await journal(page), /stabilisé \(1 PV, inconscient\)/);
  await expect(ligneDisciple).toContainText('1/12');
  await expect(ligneDisciple).toContainText('inconscient');

  // Rechargement après les deux tirs : « Recharger » ajoute deux balles (6/8 → 8/8) ; l’aide cite durée et page (Gardien p. 100).
  const ligneHale = page.locator('#participants .fiche', { hasText: 'Margaret Hale' });
  await expect(ligneHale).toContainText('6/8');
  const boutonRecharger = ligneHale.getByRole('button', { name: 'Recharger' });
  await expect(boutonRecharger).toBeVisible();
  assert.match(await boutonRecharger.getAttribute('title'), /1 round.*deux balles.*Gardien p\. 100/i);
  await boutonRecharger.click();
  await expect(ligneHale).toContainText('8/8');
  assert.match(await journal(page), /recharge/);
  await (await au(page, '#fin-tour')).click();
  await expect(page.locator('#action h3')).toContainText('Au tour de Pr Arthur Lindqvist');
  await expect(page.locator('#action fieldset legend').first()).toContainText('Mêlée (Canne-épée, Épée 40 %)');

  // Mêlée complète jouée avec les boutons « Lancer » : d100 attaquant + d100 défense tirés au bouton (Math.random est
  // amorcé pour le parcours), puis dégâts tirés au bouton dans la fenêtre « Résoudre ».
  await cibler(page, 'Disciple de Jacob Smith');
  const j4 = await journal(page);
  await (await au(page, '#attaquer')).click();
  await expect(page.locator('#message')).toContainText(/d100 attaque/);
  await expect(page.locator('#melee-attaque-d100')).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j4, 'case vide : l’attaque est refusée, rien n’est joué');
  // Le libellé de la case de défense suit le mode ; une défense sans jet (surprise, cible qui ne réagit pas, p. 95) la masque.
  await expect(page.locator('#melee-defense-zone label')).toContainText('d100 Esquive');
  await (await au(page, '#melee-mode')).selectOption('rendre');
  await expect(page.locator('#melee-defense-zone label')).toContainText('d100 Rendre les coups');
  for (const mode of ['sansReaction', 'surpriseAuto', 'surpriseBonus']) {
    await (await au(page, '#melee-mode')).selectOption(mode);
    await expect(page.locator('#melee-defense-d100')).toHaveCount(0);
  }
  // Cible ordinaire (disciple) : aucune nature de coup proposée.
  await expect(page.locator('#melee-natures-zone [data-nature]')).toHaveCount(0);
  await (await au(page, '#melee-mode')).selectOption('esquiver');
  await expect(await au(page, '#melee-defense-d100')).toBeVisible();
  // Les cases se remplissent au clic sur « Lancer » (bouton à côté de chaque case, aria-label « Lancer (d100) »).
  const boutonAttaque = boutonLancer(page.locator('#melee-attaque-d100'));
  await expect(boutonAttaque).toHaveText('Lancer');
  await expect(boutonAttaque).toHaveAttribute('aria-label', 'Lancer (d100)');
  await amorcerJet(page, 0.19); // d100 → 20
  await boutonAttaque.click();
  await expect(page.locator('#melee-attaque-d100')).toHaveValue('20'); // Épée 40 : 20 ≤ 20 → réussite majeure
  await amorcerJet(page, 0.39); // d100 → 40
  await boutonLancer(page.locator('#melee-defense-d100')).click();
  await expect(page.locator('#melee-defense-d100')).toHaveValue('40'); // Esquive 30 : 40 > 30 → échec, le coup touche
  await (await au(page, '#attaquer')).click();
  await expect(page.locator('#action')).toContainText('Résoudre');
  // Les dégâts apparaissent après le coup porté, avec leur propre bouton « Lancer » (Arme 1D6).
  await expect(page.locator('#action .saisie-des label').first()).toContainText('Arme (1D6)');
  const boutonDegats = boutonLancer(page.locator('#res-degats-arme'));
  await expect(boutonDegats).toHaveText('Lancer');
  await expect(boutonDegats).toHaveAttribute('aria-label', 'Lancer (1D6)');
  await amorcerJet(page, 0.99); // 1D6 → 6
  await boutonDegats.click();
  await expect(page.locator('#res-degats-arme')).toHaveValue('6'); // 1D6 au maximum
  await verifierBoutonsLancer(page, '#action');
  await expect(page.locator('#res-con-d100')).toHaveCount(0); // 1 PV → 0, blessure grave déjà connue → mourant, pas de jet de CON
  await (await au(page, '#resoudre')).click();
  await expect(ligneDisciple).toContainText('0/12');
  assert.match(await journal(page), /Pr Arthur Lindqvist touche Disciple de Jacob Smith/);
  await expect(page.locator('#melee-attaque-d100')).toHaveValue(''); // cases consommées vidées

  // Égalité parfaite au test opposé : le MJ choisit. Tant qu'il n'a pas tranché, la rencontre ne continue pas.
  await (await au(page, '#oppose-a')).selectOption({ label: 'Margaret Hale' });
  await (await au(page, '#oppose-a-comp')).selectOption('Corps à corps');
  await (await au(page, '#oppose-b')).selectOption({ label: 'Pr Arthur Lindqvist' });
  await (await au(page, '#oppose-b-comp')).selectOption('Corps à corps');
  await (await au(page, '#oppose-a-d100')).fill('20'); // 20 ≤ 22 → majeure des deux côtés, valeur 45 = 45 : égalité
  await (await au(page, '#oppose-b-d100')).fill('20');
  await (await au(page, '#oppose-lancer')).click();
  const egalite = page.locator('#action .egalite');
  await expect(egalite).toBeVisible();
  await expect(egalite).toContainText('Égalité parfaite');
  await verifierBoutonsLancer(page, '#action'); // les cases d100 de l’égalité ont aussi leur bouton « Lancer »
  await expect(egalite.getByRole('button', { name: 'Match nul' })).toBeEnabled();
  await expect(egalite.getByRole('button', { name: 'Relancer' })).toBeEnabled();
  const autres = await page.locator('#panneau-jouer button:not(.egalite button):not([data-nav])').all();
  assert.ok(autres.length >= 5, 'les autres boutons du jeu sont là…');
  for (const bouton of autres) await expect(bouton).toBeDisabled(); // … et désactivés tant que le MJ n'a pas tranché
  await expect(page.locator('#oppose-a-d100')).toHaveValue(''); // cases du test opposé vidées après le lancer
  // Relancer : les cases d100 de l'égalité sont exigées (refus si vides), puis nouvelle égalité (10 et 10), puis match nul.
  await egalite.getByRole('button', { name: 'Relancer' }).click();
  await expect(page.locator('#message')).toContainText(/d100 relance/);
  await expect(page.locator('#egalite-a-d100')).toHaveAttribute('aria-invalid', 'true');
  await (await au(page, '#egalite-a-d100')).fill('10');
  await (await au(page, '#egalite-b-d100')).fill('10');
  await egalite.getByRole('button', { name: 'Relancer' }).click();
  await expect(await au(page, '#action .egalite')).toBeVisible();
  assert.match(await journal(page), /Relance — Test opposé/);
  await page.locator('#action .egalite').getByRole('button', { name: 'Match nul' }).click();
  await expect(page.locator('#action .egalite')).toHaveCount(0);
  assert.match(await journal(page), /match nul \(décision du Gardien\)/);
  await expect(page.locator('#fin-tour')).toBeEnabled();
  // Annuler défait le choix du MJ (l'égalité revient), rétablir le refait.
  await (await au(page, '#annuler')).click();
  await expect(await au(page, '#action .egalite')).toBeVisible();
  await (await au(page, '#retablir')).click();
  await expect(page.locator('#action .egalite')).toHaveCount(0);

  // Conservation des compétences choisies après un re-rendu (les sélecteurs de personnage sont restaurés d’abord).
  await (await au(page, '#oppose-a')).selectOption({ label: 'Disciple de Jacob Smith' });
  await (await au(page, '#oppose-a-comp')).selectOption('Occultisme');
  await (await au(page, '#oppose-b')).selectOption({ label: 'Goule' });
  await (await au(page, '#oppose-b-comp')).selectOption('Grimper');
  await ouvrirFiche(page, 'Margaret Hale');
  await ligneHale.getByRole('button', { name: 'Rengainer' }).click(); // re-rendu sans lancer de dés
  assert.equal(await page.locator('#oppose-a').inputValue(), 'disciple-jacob-smith');
  assert.equal(await page.locator('#oppose-a-comp').inputValue(), 'Occultisme');
  assert.equal(await page.locator('#oppose-b').inputValue(), 'goule');
  assert.equal(await page.locator('#oppose-b-comp').inputValue(), 'Grimper');

  // La goule surgit : une ligne par investigateur conscient qui ne l'a pas encore vue (d100 SAN, perte, d100 INT en place).
  await expect(await au(page, '#reveler-des-zone')).toBeVisible();
  await verifierBoutonsLancer(page, '#reveler-des-zone');
  const sanHale = page.locator('[data-reveler-san="margaret-hale"]');
  const sanLind = page.locator('[data-reveler-san="pr-arthur-lindqvist"]');
  await expect(sanHale).toBeVisible();
  await expect(sanLind).toBeVisible();
  await sanHale.fill('80'); // SAN 65 : échec → perte 1D6 à saisir
  await expect(await au(page, '[data-reveler-perte="margaret-hale"]')).toBeVisible();
  await (await au(page, '[data-reveler-perte="margaret-hale"]')).fill('6'); // ≥ 5 → d100 INT
  await expect(await au(page, '[data-reveler-int="margaret-hale"]')).toBeVisible();
  await (await au(page, '[data-reveler-int="margaret-hale"]')).fill('20'); // INT 70 réussi → folie temporaire
  await sanLind.fill('30'); // SAN 50 : réussite → perte fixe 0, ni perte ni INT
  await expect(page.locator('[data-reveler-perte="pr-arthur-lindqvist"]')).toHaveCount(0);
  await (await au(page, '#reveler')).click();
  const j5 = await journal(page);
  assert.match(j5, /Apparition : Goule/);
  assert.match(j5, /Margaret Hale perd 6 SAN \(65 → 59/);
  assert.match(j5, /FOLIE TEMPORAIRE/);
  assert.match(j5, /Pr Arthur Lindqvist perd 0 SAN/);
  await expect(page.locator('#participants .fiche', { hasText: 'Margaret Hale' })).toContainText('temporaire');

  // Jet de SAN libre joué au bouton « Lancer » : le d100 SAN est tiré par le bouton, la perte apparaît ensuite en place
  // (et est tirée au bouton à son tour) ; d100 INT dynamique si perte ≥ 5.
  await (await au(page, '#san-qui')).selectOption({ label: 'Pr Arthur Lindqvist' });
  const boutonSan = boutonLancer(page.locator('#san-d100'));
  await expect(boutonSan).toHaveAttribute('aria-label', 'Lancer (d100)');
  await amorcerJet(page, 0.94); // d100 → 95
  await boutonSan.click();
  await expect(page.locator('#san-d100')).toHaveValue('95'); // 95 > 50 : échec → perte 1D6 (coût 1/1D6)
  await expect(await au(page, '#san-perte')).toBeVisible(); // la perte apparaît après le clic sur « Lancer » du d100
  const boutonPerte = boutonLancer(page.locator('#san-perte'));
  await expect(boutonPerte).toHaveAttribute('aria-label', 'Lancer (1D6)');
  await amorcerJet(page, 0.5); // 1D6 → 4
  await boutonPerte.click();
  await expect(page.locator('#san-perte')).toHaveValue('4');
  await expect(page.locator('#san-int-d100')).toHaveCount(0); // 4 < 5
  await (await au(page, '#jet-san')).click();
  assert.match((await journal(page)).slice(j5.length), /Pr Arthur Lindqvist perd 4 SAN/);
  await expect(page.locator('#san-d100')).toHaveValue(''); // case vidée après l’action
  await (await au(page, '#san-qui')).selectOption({ label: 'Margaret Hale' });
  await (await au(page, '#san-d100')).fill('95'); // 95 > 59 : échec → perte 1D6
  await (await au(page, '#san-perte')).fill('6');
  await expect(await au(page, '#san-int-d100')).toBeVisible(); // 6 ≥ 5 → d100 INT demandé en place
  await (await au(page, '#san-int-d100')).fill('90'); // INT 70 : échec → il refoule l’horreur
  await (await au(page, '#jet-san')).click();
  const j6 = await journal(page);
  assert.match(j6.slice(j5.length), /Margaret Hale perd 6 SAN \(59 → 53/);
  assert.match(j6.slice(j5.length), /refoule l’horreur/);

  // Test hors combat en mode saisi : #libre-d100 vide est refusé (rien au journal), puis un échec saisi est joué.
  await (await au(page, '#libre-qui')).selectOption({ label: 'Pr Arthur Lindqvist' });
  await (await au(page, '#libre-competence')).selectOption('Bibliothèque');
  const jT = await journal(page);
  await (await au(page, '#libre-lancer')).click();
  await expect(page.locator('#message')).toContainText(/d100 test/);
  await expect(page.locator('#libre-d100')).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), jT, 'case vide : aucun test joué, aucune ligne au journal');
  await (await au(page, '#libre-d100')).fill('90'); // 90 > 70 : échec
  await (await au(page, '#libre-lancer')).click();
  await expect(page.locator('#libre-resultat .test')).toContainText('Échec');
  assert.match(await journal(page), /Pr Arthur Lindqvist — Bibliothèque 70 % : 90 → Échec/);

  // Redoubler en mode saisi : #redoubler-d100 vide refusé, puis le redoublement est joué et journalisé.
  await expect(page.locator('#redoubler')).toBeEnabled();
  const jR = await journal(page);
  await (await au(page, '#redoubler')).click();
  await expect(page.locator('#message')).toContainText(/d100 redoublement/);
  await expect(page.locator('#redoubler-d100')).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), jR, 'case vide : aucun redoublement joué');
  await (await au(page, '#redoubler-d100')).fill('50'); // 35 < 50 ≤ 70 : réussite ordinaire
  await (await au(page, '#redoubler')).click();
  assert.match(await journal(page), /Test redoublé — Pr Arthur Lindqvist — Bibliothèque 70 % : 50 → Réussite ordinaire/);
  await expect(page.locator('#libre-resultat .test')).toContainText('Réussite ordinaire');

  // M8 : plus de mode hasard — les cases de dés restent affichées, chacune avec son bouton « Lancer », et un test hors
  // combat se joue aussi au bouton (ici 91 > 70 : échec), sans saisie clavier.
  await expect(page.locator('#jets-saisis')).toHaveCount(0);
  await expect(page.locator('.mode-des')).toHaveCount(0);
  await verifierBoutonsLancer(page);
  await amorcerJet(page, 0.9); // d100 → 91
  await boutonLancer(page.locator('#libre-d100')).click();
  await expect(page.locator('#libre-d100')).toHaveValue('91');
  await (await au(page, '#libre-lancer')).click();
  await expect(page.locator('#libre-resultat .test')).toContainText('Échec');
  assert.match(await journal(page), /Pr Arthur Lindqvist — Bibliothèque 70 % : 91 → Échec/);
  await expect(await au(page, '#melee-attaque-d100')).toBeVisible();

  // Rechargement : la rencontre, le journal et l'historique reviennent ; seule la base de Cthulhu existe.
  await page.waitForFunction(() => document.querySelector('#statut-sauvegarde').textContent.startsWith('Sauvegardé'));
  await page.reload();
  await attendrePret(page);
  await expect(await au(page, '#panneau-jouer')).toBeVisible();
  await expect(page.locator('#round')).toHaveText('Round 1');
  assert.match(await journal(page), /FOLIE TEMPORAIRE/);
  await expect(page.locator('#annuler')).toBeEnabled();
  await expect(page.locator('#jets-saisis')).toHaveCount(0); // plus de bascule après rechargement
  await expect(page.locator('.mode-des')).toHaveCount(0);
  await verifierBoutonsLancer(page); // cases de dés toujours là, chacune avec son bouton « Lancer »
  const stockage = await page.evaluate(async () => ({
    bases: (await indexedDB.databases()).map(d => d.name).sort(),
    cles: Object.keys(localStorage)
  }));
  assert.deepEqual(stockage.bases, ['outil-mj-cthulhu-v1']);
  assert.ok(stockage.cles.every(cle => cle.startsWith('cthulhu.')), `clés : ${stockage.cles}`);

  // Thème partagé : le bouton est présent, bascule sans erreur, et n’ajoute que la clé « wfrp.theme » au clic.
  const boutonTheme = page.locator('#btn-theme-toggle');
  await page.locator('details.fichiers > summary').click();
  await expect(boutonTheme).toBeVisible();
  await expect(boutonTheme).toHaveText('Thème : Sombre');
  await boutonTheme.click();
  await expect(boutonTheme).toHaveText('Thème : Clair');
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(cle => !cle.startsWith('cthulhu.'))), ['wfrp.theme']);
  assert.equal(await page.evaluate(() => localStorage.getItem('wfrp.theme')), 'light');
  await boutonTheme.click();
  await expect(boutonTheme).toHaveText('Thème : Système');

  // Export, fin de rencontre (le report se voit dans la réserve), import (la rencontre revient), refus d'un fichier de Warhammer.
  const [telechargement] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sauvegarder dans un fichier' }).click()]);
  const fichier = JSON.parse(readFileSync(await telechargement.path(), 'utf8'));
  assert.equal(fichier.jeu, 'cthulhu');
  assert.equal(fichier.contenu.rencontre.round, 1);
  await page.locator('details.fichiers > summary').click();
  await page.getByRole('button', { name: 'Terminer la rencontre' }).click();
  await expect(page.locator('#panneau-jouer')).toContainText('Aucune rencontre en cours');
  await (await au(page, '#onglet-preparer')).click();
  await expect(reserve.locator('tr[data-profil="margaret-hale"]')).toContainText('SAN 53');
  await expect(reserve.locator('tr[data-profil="margaret-hale"]')).toContainText('folie persistante');
  await page.locator('details.fichiers > summary').click();
  await page.locator('#fichier-import').setInputFiles({ name: 'cthulhu.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier)) });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  await (await au(page, '#onglet-jouer')).click();
  await expect(page.locator('#round')).toHaveText('Round 1');
  await page.locator('#fichier-import').setInputFiles({ name: 'wfrp.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ schemaVersion: 4, reserve: [], combat: { participants: [] } })) });
  await expect(page.locator('#message')).toContainText('sauvegarde de Warhammer, pas de L’Appel de Cthulhu');
  await expect(page.locator('#round')).toHaveText('Round 1');

  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

/**
 * Écarts du livre (lot 1) à l'écran : formulaires (natures et règles de l'arme à foudre, immunité et régénération du loup-garou),
 * natures de coup proposées seulement contre une cible sensible, charges et case du jet de fonte de l'arme à foudre.
 */
async function ecartsLivre(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(`${origin}/cthulhu/`);
  await attendrePret(page);
  const reserve = page.locator('#panneau-preparer');
  await creerInvestigateur(page, HALE);

  // Formulaires : l'arme à foudre et le loup-garou de départ montrent leurs nouveaux champs, modifiables.
  await reserve.locator('[data-action="modifier-arme"][data-id="arme-foudre"]').click();
  const formArme = page.locator('#form-arme');
  await expect(formArme.locator('[name="nature-electricite"]')).toBeChecked();
  await expect(formArme.locator('[name="parCharge"]')).toBeChecked();
  await expect(formArme.locator('[name="fonteAuDela"]')).toHaveValue('4');
  await expect(formArme.locator('[name="usagesParRound"]')).toHaveValue('1');
  await formArme.getByRole('button', { name: 'Annuler' }).click();
  await reserve.locator('[data-action="modifier-profil"][data-id="loup-garou"]').click();
  const formProfil = page.locator('#form-profil');
  await expect(formProfil.locator('[name="immunise"]')).toBeChecked();
  await expect(formProfil.locator('[name="immunite-argent"]')).toBeChecked();
  await expect(formProfil.locator('[name="regeneration"]')).toHaveValue('1');
  await formProfil.getByRole('button', { name: 'Annuler' }).click();

  await reserve.locator('[data-compo="margaret-hale"]').check();
  await reserve.locator('input[data-compo="loup-garou"]').fill('1');
  await reserve.locator('input[data-compo="grande-race-de-yith"]').fill('1');
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await (await au(page, '#commencer')).click();
  await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');

  // Natures du coup : rien contre la Grande Race, feu et argent contre le loup-garou.
  await cibler(page, 'Grande Race de Yith');
  await expect(page.locator('#melee-natures-zone [data-nature]')).toHaveCount(0);
  await cibler(page, 'Loup-garou');
  await expect(page.locator('#melee-natures-zone [data-nature]')).toHaveCount(2);
  await cibler(page, 'Loup-garou');
  await (await au(page, '#tir-nature-argent')).check();
  await (await au(page, '#tir-d100')).fill('90');
  await (await au(page, '#tirer')).click();
  assert.match(await journal(page), /coup argent/);
  await (await au(page, '#abandonner')).click();

  // Tour de la Grande Race : 7 charges → case du jet de fonte (15 %), avec son bouton « Lancer ».
  await (await au(page, '#fin-tour')).click();
  await (await au(page, '#fin-tour')).click();
  await expect(page.locator('#action h3')).toContainText('Au tour de Grande Race de Yith');
  await cibler(page, 'Margaret Hale');
  await expect(page.locator('#tir-fonte-d100')).toHaveCount(0);
  await (await au(page, '#tir-charges')).fill('7');
  await expect(page.locator('#tir-fonte-zone label')).toContainText('15 %');
  await verifierBoutonsLancer(page, '#action');
  await (await au(page, '#tir-d100')).fill('10');
  await (await au(page, '#tirer')).click();
  await expect(page.locator('#message')).toContainText(/fonte/);
  await (await au(page, '#tir-fonte-d100')).fill('15');
  await (await au(page, '#tirer')).click();
  assert.match(await journal(page), /FOND/);
  await expect(page.locator('#action .saisie-des label').first()).toContainText('Arme (7D10)');
  await (await au(page, '#res-degats-arme')).fill('30');
  await (await au(page, '#resoudre')).click();
  await expect(page.locator('#participants')).toContainText('fondue');
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

async function manoeuvresPlongeon(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(`${origin}/cthulhu/`);
  await attendrePret(page);
  const reserve = page.locator('#panneau-preparer');
  await creerInvestigateur(page, HALE);
  await reserve.locator('[data-compo="margaret-hale"]').check();
  await reserve.locator('input[data-compo="disciple-jacob-smith"]').fill('1');
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await (await au(page, '#commencer')).click();
  await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');

  // Arme visée : seulement ce que la cible tient en main (deux armes : à choisir), cachée pour un autre but.
  await cibler(page, 'Disciple de Jacob Smith');
  await (await au(page, '#man-but')).selectOption('desarmer');
  await expect(await au(page, '#man-arme-label')).toBeVisible();
  await expect(page.locator('#man-arme option')).toHaveText(['— choisir —', 'Grand couteau (poignard, machette)', 'Revolver cal. 32']);
  await (await au(page, '#man-but')).selectOption('saisir');
  await expect(page.locator('#man-arme-label')).toBeHidden();

  // Dés du Gardien : le moteur dit « 1 dé malus » à côté de la case, et « Lancer » tire une unité et deux dizaines en gardant la pire.
  await expect(page.locator('.des-nets[data-pour="man-attaque-d100"]')).toHaveText('');
  await (await au(page, '#man-malus')).fill('1');
  await expect(page.locator('.des-nets[data-pour="man-attaque-d100"]')).toHaveText('1 dé malus');
  await expect(await au(page, '#man-defense-d100')).toBeVisible();
  await page.evaluate(() => { const f = [0.3, 0.1, 0.2]; Math.random = () => (f.length ? f.shift() : 0.5); }); // unité 3, dizaines 10 et 20
  await boutonLancer(page.locator('#man-attaque-d100')).click();
  await expect(page.locator('#man-attaque-d100')).toHaveValue('23');
  await expect(page.locator('.des-nets[data-pour="man-attaque-d100"]')).toContainText('1 dé malus — unités 3, dizaines 10 et 20 → 13 ou 23, on garde 23');
  await (await au(page, '#man-defense-d100')).fill('90');
  await (await au(page, '#manoeuvrer')).click();

  // Écran de résolution : une manœuvre, avec son but et son issue (pas « Mêlée », pas « le coup ne touche pas »).
  await expect(page.locator('#action h3')).toHaveText('Manœuvre : Margaret Hale → Disciple de Jacob Smith');
  await expect(page.locator('#action')).toContainText('But : saisir, immobiliser');
  await expect(page.locator('#action')).toContainText('La manœuvre réussit');
  await expect(page.locator('#action')).not.toContainText('Le coup ne touche pas');
  await page.getByRole('button', { name: 'Appliquer la manœuvre' }).click();
  await expect(page.locator('#participants .fiche', { hasText: 'Disciple' })).toContainText('tenu par Margaret Hale');
  await (await au(page, '#fin-tour')).click();

  // Celui qui est tenu se libère par défaut de celui qui le tient, malgré le but laissé par le joueur précédent (saisir).
  await expect(page.locator('#action h3')).toContainText('Au tour de Disciple de Jacob Smith');
  await expect(page.locator('#man-but')).toHaveValue('liberer');
  await expect(page.locator('#man-cible option:checked')).toHaveText('Margaret Hale');
  // « Lâcher » : celui qui tient relâche sa prise.
  await ouvrirFiche(page, 'Disciple');
  await page.locator('#participants').getByRole('button', { name: 'Lâcher' }).click();
  assert.match(await journal(page), /Margaret Hale relâche Disciple de Jacob Smith/);
  await expect(page.locator('#participants .fiche', { hasText: 'Disciple' })).not.toContainText('tenu par');
  await (await au(page, '#fin-tour')).click();

  // Plonger à couvert : le test d'Esquive, puis le dé malus au tir de la cible plongée, écrit à côté de la case du tir.
  await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');
  await cibler(page, 'Disciple de Jacob Smith');
  await (await au(page, '#tir-distance')).fill('30');
  await expect(page.locator('.des-nets[data-pour="plonge-d100"]')).toHaveText('');
  await (await au(page, '#plonge-d100')).fill('20');
  await (await au(page, '#plonger')).click();
  assert.match(await journal(page), /Disciple de Jacob Smith se met à couvert/);
  await expect(page.locator('#participants .fiche', { hasText: 'Disciple' })).toContainText('à couvert : attaque perdue');
  await expect(page.locator('#tir-plonge')).toBeChecked();
  await expect(page.locator('.des-nets[data-pour="tir-d100"]')).toContainText('1 dé malus');
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

async function explosifsFeuEtourdissement(browser, origin, port) {
  const jouer = async (hale, essai) => {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await blockExternalNetwork(context, port);
    const page = await context.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
    await page.goto(`${origin}/cthulhu/`);
    await attendrePret(page);
    await creerInvestigateur(page, hale);
    const reserve = page.locator('#panneau-preparer');
    await reserve.locator('[data-compo="margaret-hale"]').check();
    await reserve.locator('input[data-compo="disciple-jacob-smith"]').fill('2');
    await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
    await (await au(page, '#commencer')).click();
    await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');
    await essai(page);
    assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
    await context.close();
  };
  const ligne = (page, nom) => page.locator('#participants .fiche', { hasText: nom }); // nom : texte ou expression

  // Bâton de dynamite (zone, p. 404) puis matraque électrique (« Étourd. », note 2 p. 408).
  await jouer({ ...HALE, competences: `${HALE.competences}\nLancer 50`, armeMelee: 'matraque-electrique', armeTir: 'baton-de-dynamite' }, async page => {
    await expect(await au(page, '#tir-portee')).toBeVisible(); // « FOR/3 m » : la portée de base est au Gardien
    await cibler(page, 'Disciple de Jacob Smith');
    await (await au(page, '#tir-distance')).fill('6');
    await (await au(page, '#tir-d100')).fill('20');
    await (await au(page, '#tirer')).click();
    await expect(await au(page, '#zone-explosion')).toBeVisible();
    await expect(page.locator('[data-zone-cible="disciple-jacob-smith"]')).toBeChecked(); // la cible visée est dans le rayon nominal
    await (await au(page, '[data-zone-cible="disciple-jacob-smith-2"]')).check();
    await (await au(page, '[data-zone-tranche="disciple-jacob-smith-2"]')).selectOption('1');
    await expect(page.locator('[data-zone-cible="disciple-jacob-smith-2"]')).toBeChecked();
    await verifierBoutonsLancer(page, '#action');
    await (await au(page, '#res-degats-arme')).fill('10');
    await expect(await au(page, '#res-con-d100-disciple-jacob-smith')).toBeVisible(); // 10 points : blessure grave pour lui seul
    await expect(page.locator('#res-con-d100-disciple-jacob-smith-2')).toHaveCount(0);
    await (await au(page, '#res-con-d100-disciple-jacob-smith')).fill('30');
    await (await au(page, '#resoudre')).click();
    assert.match(await journal(page), /rayon doublé : ÷ 2/);
    await expect(ligne(page, 'Disciple de Jacob Smith 2')).toContainText('7/12'); // 10 ÷ 2 = 5 points
    await (await au(page, '#fin-tour')).click();
    await (await au(page, '#fin-tour')).click();
    await (await au(page, '#fin-tour')).click();
    await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');
    await cibler(page, 'Disciple de Jacob Smith 2');
    await (await au(page, '#melee-attaque-d100')).fill('20');
    await (await au(page, '#melee-defense-d100')).fill('90');
    await (await au(page, '#attaquer')).click();
    await expect(await au(page, '#res-degats-etourdissement')).toBeVisible(); // 1D6 rounds : une case, avec son « Lancer »
    await (await au(page, '#res-degats-arme')).fill('2');
    await (await au(page, '#res-degats-etourdissement')).fill('3');
    await (await au(page, '#resoudre')).click();
    assert.match(await journal(page), /Disciple de Jacob Smith 2 est étourdi par Matraque électrique : il n’agit plus pendant 3 rounds/);
    await expect(ligne(page, 'Disciple de Jacob Smith 2')).toContainText('étourdi jusqu’au round 5');
  });

  // Lance-flammes (« Feu », p. 404) : cible sans Chance prend feu d'office ; elle brûle au round suivant ; « Éteindre ».
  await jouer({ ...HALE, competences: `${HALE.competences}\nLance-flammes 60`, armeTir: 'lance-flammes' }, async page => {
    await cibler(page, 'Disciple de Jacob Smith');
    await (await au(page, '#tir-distance')).fill('10');
    await (await au(page, '#tir-d100')).fill('20');
    await (await au(page, '#tirer')).click();
    await expect(page.locator('#res-feu')).toHaveCount(0);
    await (await au(page, '#res-degats-arme')).fill('5');
    await (await au(page, '#resoudre')).click();
    await expect(ligne(page, /Disciple de Jacob Smith(?! 2)/)).toContainText('brûle depuis le round 1');
    for (let i = 0; i < 3; i++) await (await au(page, '#fin-tour')).click();
    assert.match(await journal(page), /Disciple de Jacob Smith brûle : dégâts minimaux 2/);
    // Une balle et tir dans la foulée (arme non pleine) : une case à cocher, le dé malus s'écrit à côté et « Lancer » le tire vraiment (Gardien p. 100).
    await (await au(page, '#tir-distance')).fill('20'); // au-delà de la portée à bout portant (DEX ÷ 5) : pas de dé bonus
    await expect(page.locator('.des-nets[data-pour="tir-d100"]')).toHaveText('');
    await (await au(page, '#tir-foulee')).check();
    await expect(page.locator('.des-nets[data-pour="tir-d100"]')).toHaveText('1 dé malus');
    await page.evaluate(() => { const f = [0.3, 0.1, 0.2]; Math.random = () => (f.length ? f.shift() : 0.5); });
    await boutonLancer(page.locator('#tir-d100')).click();
    await expect(page.locator('#tir-d100')).toHaveValue('23');
    await ouvrirFiche(page, /Disciple de Jacob Smith(?! 2)/); await ligne(page, /Disciple de Jacob Smith(?! 2)/).getByRole('button', { name: 'Éteindre' }).click();
    await expect(ligne(page, /Disciple de Jacob Smith(?! 2)/)).not.toContainText('brûle depuis');
  });
}

/**
 * Lot 6b : round 1 de l'exemple p. 105-106 à l'écran. Thompson au chargeur réglé à 50 (formulaire d'arme), 12 balles annoncées en
 * automatique, salves de 4 (Mitraillettes 40) sur trois cibles à 3 m les unes des autres : 6 balles perdues, 18 en moins.
 * Rechargement de la page en pleine série : l'écran reprend au même test.
 */
async function tirsAutomatiques(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(`${origin}/cthulhu/`);
  await attendrePret(page);
  const reserve = page.locator('#panneau-preparer');

  // Chargeur de 50 (p. 404) : la capacité se règle au formulaire de l'arme, qui montre aussi la cadence.
  await reserve.locator('[data-action="modifier-arme"][data-id="thompson"]').click();
  const formArme = page.locator('#form-arme');
  await expect(formArme.locator('[name="auto"]')).toBeChecked();
  await expect(formArme.locator('[name="tirsMax"]')).toHaveValue('');
  await formArme.locator('[name="capacite"]').fill('50');
  await formArme.getByRole('button', { name: 'Enregistrer' }).click();

  const carac = (DEX, CON, TAI) => ({ FOR: 60, CON, TAI, DEX, APP: 50, INT: 60, POU: 50, EDU: 60 });
  for (const p of [
    { nom: 'Gangster', carac: carac(90, 65, 65), chance: 40, competences: 'Mitraillettes 40\nCorps à corps 30\nEsquive 25', armeMelee: 'poing', armeTir: 'thompson' },
    { nom: 'Harvey', carac: carac(55, 70, 80), chance: 50, competences: 'Corps à corps 25\nEsquive 27', armeMelee: 'poing', armeTir: '' },
    { nom: 'Cecil', carac: carac(50, 60, 60), chance: 50, competences: 'Corps à corps 25\nEsquive 30', armeMelee: 'poing', armeTir: '' },
    { nom: 'Rodger', carac: carac(70, 70, 70), chance: 50, competences: 'Corps à corps 40\nEsquive 42', armeMelee: 'poing', armeTir: '' }
  ]) await creerInvestigateur(page, p);
  for (const id of ['gangster', 'harvey', 'cecil', 'rodger']) await reserve.locator(`[data-compo="${id}"]`).check();
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await (await au(page, '#commencer')).click();
  await expect(page.locator('#action h3')).toContainText('Au tour de Gangster');

  // Annonce : mode, balles et bornes ; aucune balle retirée.
  await expect(page.locator('#tir-mode')).toHaveValue('auto');
  await expect(page.locator('#tir-bornes')).toContainText('3 à 50 balles');
  await (await au(page, '#tir-balles')).fill('12');
  await (await au(page, '#annoncer-tirs')).click();
  const bandeau = page.locator('#tir-serie');
  await expect(bandeau).toContainText('test n° 1, il reste 12 balles annoncées, 50 au chargeur');
  await expect(page.locator('#attaquer')).toHaveCount(0);
  await expect(page.locator('#tir-salve')).toHaveValue('4');

  // Harvey, plongé à couvert : 1 dé malus ; 43, raté.
  await cibler(page, 'harvey');
  await (await au(page, '#tir-distance')).fill('10');
  await (await au(page, '#tir-plonge')).check();
  await expect(page.locator('.des-nets[data-pour="tir-d100"]')).toHaveText('1 dé malus');
  await expect(bandeau).toContainText('difficulté ordinaire');
  await (await au(page, '#tir-d100')).fill('43');
  await (await au(page, '#tirer')).click();
  await (await au(page, '#resoudre')).click();
  await expect(bandeau).toContainText('test n° 2, il reste 8 balles annoncées, 46 au chargeur');
  await expect(page.locator('#tir-cible')).toHaveValue('harvey');
  await expect(page.locator('#tir-distance')).toHaveValue('10');

  // Rechargement en pleine série : même test.
  await page.waitForFunction(() => document.querySelector('#statut-sauvegarde').textContent.startsWith('Sauvegardé'));
  await page.reload();
  await attendrePret(page);
  if (!(await page.locator('#panneau-jouer').isVisible())) await (await au(page, '#onglet-jouer')).click();
  await expect(page.locator('#tir-serie')).toContainText('test n° 2, il reste 8 balles annoncées, 46 au chargeur');

  // Cecil, à 3 m de Harvey : mètres demandés ; 04 → extrême, 4 balles dont 2 empalent ; 45 points, tué sur le coup.
  await cibler(page, 'cecil');
  await (await au(page, '#tir-plonge')).uncheck();
  await (await au(page, '#tir-metres')).fill('3');
  await (await au(page, '#tir-distance')).fill('10');
  await (await au(page, '#tir-d100')).fill('4');
  await (await au(page, '#tirer')).click();
  await expect(page.locator('#action')).toContainText('4 balles sur 4 touchent, dont 2 qui empalent');
  await verifierBoutonsLancer(page, '#action');
  for (const [cle, v] of [['empalement-1', '4'], ['empalement-2', '4'], ['arme-3', '6'], ['arme-4', '7']]) await page.locator(`#res-degats-${cle}`).fill(v);
  await (await au(page, '#resoudre')).click();
  assert.match(await journal(page), /= 45\./);

  // Rodger, à 3 m de Cecil : deux dés malus ; raté. La série finit : 32 balles au chargeur.
  await cibler(page, 'rodger');
  await (await au(page, '#tir-metres')).fill('3');
  await expect(page.locator('.des-nets[data-pour="tir-d100"]')).toHaveText('2 dés malus');
  await (await au(page, '#tir-d100')).fill('80');
  await (await au(page, '#tirer')).click();
  await (await au(page, '#resoudre')).click();
  await expect(page.locator('#tir-serie')).toHaveCount(0);
  await expect(page.locator('#action legend', { hasText: 'Tir (' })).toContainText('32 coups');
  assert.match(await journal(page), /Série de tirs de Gangster terminée/);
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

async function magie(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(`${origin}/cthulhu/`);
  await attendrePret(page);

  const reserve = page.locator('#panneau-preparer');
  await creerInvestigateur(page, HALE);
  await expect(reserve.locator('tr[data-profil="margaret-hale"]')).toContainText('PM 13/13');
  await reserve.locator('[data-compo="margaret-hale"]').check();
  await reserve.locator('input[data-compo="disciple-jacob-smith"]').fill('1');
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(page.locator('#participants')).toContainText('13/13');
  await expect(page.locator('#participants')).toContainText('12/12');
  await (await au(page, '#commencer')).click();
  await expect(page.locator('#action h3')).toContainText('Au tour de Margaret Hale');

  const ligneHale = page.locator('#participants .fiche.camp-pj') /* par camp : un effet de sort nomme l’autre dans chaque ligne */;
  const ligneDisciple = page.locator('#participants .fiche.camp-ennemi');

  // 1 & 2) Sort instantané à dégâts (Flétrissement, p. 240) : premier lancement PJ raté puis redoublement raté (× 1D6 + table)
  await (await au(page, '#sort-id')).selectOption('fletrissement');
  await expect(page.locator('#sort-infos')).toContainText('240');
  await expect(page.locator('#sort-infos')).toContainText('instantané');
  await expect(page.locator('#sort-armure')).not.toBeChecked();
  await (await au(page, '#sort-cible')).selectOption('disciple-jacob-smith');
  await (await au(page, '#sort-pm')).fill('3');
  await verifierBoutonsLancer(page, '#action-sort');
  await (await au(page, '#sort-d100-0')).fill('50'); // POU 65 -> seuil majeur 32 : échec (coût payé : 13 -> 10 PM, 65 -> 64 SAN)
  await (await au(page, '#lancer-sort')).click();
  await expect(page.locator('#action')).toContainText('Premier lancement raté');
  await expect(await au(page, '#res-redoubler-btn')).toBeVisible();

  // Redoublement immédiat raté -> écran × 1D6 + table collatérale modifiable (Table 2, ligne 3)
  await (await au(page, '#res-redoubler-d100-0')).fill('60'); // > 32 : redoublement raté (10 -> 7 PM, 64 -> 63 SAN)
  await (await au(page, '#res-redoubler-btn')).click();
  await expect(page.locator('#action')).toContainText('Redoublement raté');
  await expect(page.locator('#res-sort-table')).toHaveValue('1');
  await expect(page.locator('#res-sort-ligne')).toHaveValue('');
  await expect(page.locator('#res-sort-des-zone input[data-des="1D8"]')).toHaveCount(1);
  await verifierBoutonsLancer(page, '#action');
  await (await au(page, '#res-sort-table')).selectOption('2');
  await (await au(page, '#res-sort-ligne')).selectOption('3');
  await expect(page.locator('#res-sort-des-zone input[data-des="1D8"]')).toHaveCount(0);
  await (await au(page, '#res-sort-lancer-0')).fill('2'); // 1D6 = 2 -> 6 PM (7 -> 1 PM), 2 SAN (63 -> 61 SAN)
  await (await au(page, '#res-sort-d100-0')).fill('20'); // POU lanceur (majeure)
  await (await au(page, '#res-sort-d100-1')).fill('80'); // POU cible (échec)
  await (await au(page, '#resoudre')).click();
  assert.match(await journal(page), /Des seaux de sang tombent du ciel/);
  await expect(page.locator('#res-sort-armure')).not.toBeChecked();
  await (await au(page, '#resoudre')).click();
  await expect(ligneDisciple).toContainText('9/12'); // 12 - 3 PV de Flétrissement
  await expect(ligneHale).toContainText('1/13'); // PM restants
  assert.match(await journal(page), /Flétrissement/);

  // 3) Sort long interrompu : Disciple commence Immunisation (5 rounds, 2 PM), Margaret le blesse au round 2 -> Interrompu
  await (await au(page, '#fin-tour')).click();
  await expect(page.locator('#action h3')).toContainText('Au tour de Disciple de Jacob Smith');
  await (await au(page, '#sort-id')).selectOption('immunisation');
  await (await au(page, '#sort-pm')).fill('2');
  await expect(page.locator('#sort-des-zone input')).toHaveCount(0);
  await (await au(page, '#lancer-sort')).click();
  await expect(ligneDisciple).toContainText('incante Immunisation (round 5)');
  await expect(ligneDisciple).toContainText('10/12'); // PM du Disciple

  await (await au(page, '#fin-tour')).click(); // Round 2, tour de Margaret Hale
  await expect(page.locator('#round')).toHaveText('Round 2');
  await cibler(page, 'disciple-jacob-smith');
  await (await au(page, '#tir-distance')).fill('10');
  await (await au(page, '#tir-d100')).fill('20');
  await (await au(page, '#tirer')).click();
  await (await au(page, '#res-degats-arme')).fill('2');
  await (await au(page, '#resoudre')).click();
  const btnInterrompu = page.locator('[data-action="decider-interruption"][data-id="disciple-jacob-smith"][data-interrompre="true"]');
  await expect(btnInterrompu).toBeVisible();
  await expect(await au(page, '[data-action="decider-interruption"][data-id="disciple-jacob-smith"][data-interrompre="false"]')).toBeVisible();
  await btnInterrompu.click();
  await expect(ligneDisciple).not.toContainText('incante Immunisation');
  await expect(ligneDisciple).toContainText('10/12'); // coût gardé (p. 165)
  assert.match(await journal(page), /INTERROMPUE/);

  // 4) Effet par round (Souffle des Profondeurs, p. 265) : dés par round au passage de tour puis bouton Arrêter
  await (await au(page, '#fin-tour')).click(); // Round 2, tour du Disciple (dernier du round)
  await (await au(page, '#sort-id')).selectOption('souffle-profondeurs');
  await (await au(page, '#sort-cible')).selectOption('margaret-hale');
  await (await au(page, '#sort-d100-0')).fill('20');
  await (await au(page, '#sort-d100-1')).fill('80');
  await (await au(page, '#lancer-sort')).click();
  await verifierBoutonsLancer(page, '#action');
  await (await au(page, '#res-sort-lancer-0')).fill('2'); // 1D8 = 2 -> 9/11 PV
  await (await au(page, '#res-sort-d100-0')).fill('50'); // CON extrême raté -> sort continue
  await (await au(page, '#resoudre')).click();
  await expect(ligneDisciple).toContainText('Souffle des Profondeurs');
  await expect(ligneHale).toContainText('Souffle des Profondeurs');
  await expect(page.locator('#effets-sorts-actifs')).toContainText('Souffle des Profondeurs');

  // Passage au round 3 : #fin-tour-des-zone demande 1D8 + CON extrême avec leurs boutons « Lancer »
  await expect(await au(page, '#fin-tour-lancer-0')).toBeVisible();
  await expect(await au(page, '#fin-tour-d100-0')).toBeVisible();
  await verifierBoutonsLancer(page, '#action');
  await (await au(page, '#fin-tour-lancer-0')).fill('3'); // 9 - 3 = 6/11 PV
  await (await au(page, '#fin-tour-d100-0')).fill('50'); // CON extrême raté -> reste actif
  await (await au(page, '#fin-tour')).click();
  await expect(page.locator('#round')).toHaveText('Round 3');
  await expect(ligneHale).toContainText('6/11');
  await (await au(page, '#effets-sorts-actifs [data-action="arreter-effet-sort"]')).click();
  await expect(page.locator('#effets-sorts-actifs')).toHaveCount(0);
  assert.match(await journal(page), /prend fin/);

  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

/**
 * Série de tirs, carte simulée sur le canal de liaison : une seule attaque dessinée par salve, rien à l'annonce ni à l'attente ;
 * Chance dépensée en pleine série ; maladresse dans la mêlée, une balle pour l'allié (Gardien p. 99-101) ; mètres et salve proposée.
 */
async function serieChanceAllieCarte(browser, origin, port) {
  const carac = (DEX, CON = 60) => ({ FOR: 60, CON, TAI: CON, DEX, APP: 50, INT: 60, POU: 50, EDU: 60 });
  let reserve = ajouterArme(reserveDeDepart(), { id: 'smg', nom: 'SMG sans panne', competence: 'Mitraillettes', des: '1D10', empalante: true, type: 'feu', portee: 20, capacite: 50, auto: true });
  for (const p of [
    { id: 'tireur', nom: 'Tireur', kind: 'PJ', chance: 60, carac: carac(90), competences: { Mitraillettes: 40 }, armeMelee: 'poing', armeTir: 'smg' },
    { id: 'allie', nom: 'Allié', kind: 'PJ', chance: 10, carac: carac(30), competences: {}, armeMelee: 'poing' },
    { id: 'harvey', nom: 'Harvey', kind: 'PNJ', camp: 'ennemi', carac: carac(20, 400), competences: {}, armeMelee: 'poing' },
    { id: 'cecil', nom: 'Cecil', kind: 'PNJ', camp: 'ennemi', carac: carac(15, 99), competences: {}, armeMelee: 'poing' }
  ]) reserve = ajouterProfil(reserve, p);
  const contenu = { reserve, rencontre: R.commencerRound(R.composerRencontre(reserve, ['tireur', 'allie', 'harvey', 'cecil'])) };
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.addInitScript(nom => {
    window.__carte = [];
    const canal = new BroadcastChannel(nom);
    canal.onmessage = ev => window.__carte.push(ev.data);
    window.__brancher = () => canal.postMessage({ v: 3, type: 'map.hello', seq: 1, at: Date.now(), from: 'map', payload: {} });
  }, MAP_LINK_CHANNEL);
  await page.goto(`${origin}/cthulhu/`);
  await attendrePret(page);
  await page.locator('#fichier-import').setInputFiles({ name: 'serie.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'cthulhu', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu })) });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  if (!(await page.locator('#panneau-jouer').isVisible())) await (await au(page, '#onglet-jouer')).click();
  await page.evaluate(() => window.__brancher());
  await expect(page.locator('#map-link-indicator')).toHaveAttribute('data-state', 'connected');
  await page.evaluate(() => window.__carte.splice(0));
  // Effets reçus par la carte depuis le dernier relevé ; le message `fx.wound` n'est pas un dessin de tir.
  const effets = async () => {
    await page.evaluate(() => new Promise(r => setTimeout(r, 150)));
    return (await page.evaluate(() => window.__carte.splice(0))).filter(m => m.type.startsWith('fx.') && m.type !== 'fx.wound');
  };
  const types = liste => liste.map(m => m.type);

  await (await au(page, '#tir-balles')).fill('12');
  await (await au(page, '#annoncer-tirs')).click();
  assert.deepEqual(types(await effets()), [], 'rien à l’annonce');

  // Test 1 : 45 raté, porté à la réussite extrême par la Chance : les quatre balles touchent, un seul dessin.
  await cibler(page, 'harvey');
  await (await au(page, '#tir-d100')).fill('45');
  await (await au(page, '#tirer')).click();
  assert.deepEqual(types(await effets()), [], 'rien tant que le tir attend');
  await (await au(page, '[data-chance="attaque"][data-niveau="extreme"]')).click();
  await expect(page.locator('#action')).toContainText('4 balles sur 4 touchent');
  const cases = page.locator('#action input[id^="res-degats-"]');
  await expect(cases).toHaveCount(4);
  for (let i = 0; i < 4; i++) await cases.nth(i).fill('2');
  await (await au(page, '#resoudre')).click();
  let recus = await effets();
  assert.deepEqual(types(recus).filter(t => t === 'fx.attack'), ['fx.attack'], 'une salve, un dessin');
  assert.equal(recus.find(m => m.type === 'fx.attack').payload.outcome, 'hit');
  await expect(page.locator('#tir-serie')).toContainText('test n° 2, il reste 8 balles annoncées, 46 au chargeur');
  await expect(page.locator('#participants .fiche', { hasText: 'Tireur' })).toContainText('23'); // Chance 60 − 37

  // Test 2 : maladresse dans la mêlée ; l'allié de plus basse Chance prend une balle, et la carte dessine le tir vers lui.
  await (await au(page, '#tir-melee')).check();
  await (await au(page, '#tir-d100')).fill('97');
  await (await au(page, '#tirer')).click();
  await expect(page.locator('#tir-allie')).toHaveValue('allie');
  await expect(cases).toHaveCount(1);
  await cases.first().fill('3');
  await (await au(page, '#resoudre')).click();
  await expect(page.locator('#journal')).toContainText('une seule balle de la salve');
  recus = (await effets()).filter(m => m.type === 'fx.attack');
  assert.equal(recus.length, 1);
  assert.equal(recus[0].payload.mishap, 'fumble');
  await expect(page.locator('#participants .fiche', { hasText: 'Allié' })).toContainText('9/12');
  await expect(page.locator('#tir-serie')).toContainText('test n° 3, il reste 4 balles annoncées, 42 au chargeur');

  assert.deepEqual(erreurs, [], `erreurs de page : ${erreurs.join(' | ')}`);
  await context.close();
}

async function horsLigne(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'allow' });
  // localhost et 127.0.0.1 n'enregistrent pas le service worker : le test le fait à la place de la page.
  await context.addInitScript(() => { if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => {})); });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  await page.goto(`${origin}/cthulhu/`);
  await attendrePret(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Le cache de coquille est rempli à l'installation : attendre que l'adresse de la page y soit (saisie-des.js compris).
  await expect.poll(() => page.evaluate(async () => Boolean(await caches.match('/cthulhu/index.html'))
    && Boolean(await caches.match('/cthulhu/app.js')) && Boolean(await caches.match('/cthulhu/saisie-des.js')))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await attendrePret(page);
  await expect(page.locator('#panneau-preparer')).toContainText('Goule');
  await creerInvestigateur(page, HALE);
  await page.waitForFunction(() => document.querySelector('#statut-sauvegarde').textContent.startsWith('Sauvegardé'));
  await page.reload();
  await attendrePret(page);
  await expect(await au(page, '#panneau-preparer tr[data-profil="margaret-hale"]')).toBeVisible();
  await context.close();
}

async function main() {
  const { server, origin, port } = await startStaticServer({ root });
  const browser = await launchBrowser();
  const resultats = [];
  try {
    for (const [nom, fn] of [['rencontre de bout en bout avec dés saisis au clavier et aux boutons « Lancer », rechargement, export et import', parcours], ['écarts du livre : natures, loup-garou, arme à foudre', ecartsLivre], ['manœuvre et plongeon à l’écran : dés nets, arme visée, lâcher, écran de résolution', manoeuvresPlongeon], ['explosifs, feu et étourdissement à l’écran', explosifsFeuEtourdissement], ['tir automatique à l’écran : exemple p. 105-106, round 1', tirsAutomatiques], ['série de tirs : Chance, allié touché, un seul dessin envoyé à la carte par salve', serieChanceAllieCarte], ['magie à l’écran : sort instantané, redoublement raté, sort long interrompu, effet par round', magie], ['page hors ligne', horsLigne]]) {
      if (process.env.SEUL && !nom.includes(process.env.SEUL)) continue; // un seul scénario, par un morceau de son nom
      try { await fn(browser, origin, port); resultats.push(`PASS — ${nom}`); } catch (erreur) { resultats.push(`FAIL — ${nom}: ${erreur.stack ?? erreur.message}`); }
    }
  } finally {
    await browser.close();
    server.close();
  }
  resultats.forEach(r => console.log(r));
  if (resultats.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
}

main().catch(erreur => { console.error(`✖ cthulhu-rencontre — ${erreur.message}`); process.exitCode = 1; });
