// Audit Imperium hors combat, zone C (écrans), 26/12/2026. À lancer sous timeout 120.
// Chaque scénario passe par la page et affirme le comportement juste : il échoue tant que le défaut existe.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';

async function exporter(page) {
  const menu = page.locator('summary', { hasText: 'Fichiers' });
  await menu.click();
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
  await menu.click();
  return JSON.parse(await readFile(await fichier.path(), 'utf8')).contenu;
}

async function creerPJ(page, nom, { destinMax = '' } = {}) {
  await page.locator('#onglet-preparer').click();
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill(nom);
  for (const champ of await form.locator('[name^="carac-"]').all()) await champ.fill('40');
  if (destinMax !== '') await form.locator('[name=destinMax]').fill(String(destinMax));
  await form.getByRole('button', { name: 'Créer le profil' }).click();
}

async function composer(page, pj, pnj = {}) {
  await page.locator('#onglet-preparer').click();
  for (const id of pj) await page.locator(`[data-compo="${id}"]`).check();
  for (const [id, n] of Object.entries(pnj)) {
    await page.locator(`[data-compo="${id}"]`).fill(String(n));
    await page.locator(`[data-compo="${id}"]`).dispatchEvent('change');
  }
  await page.locator('#composer').click();
  await expect(page.locator('#panneau-jouer .badge.destin').first()).toBeVisible();
}

const ouvrirDomaine = (page, d) => page.evaluate(d => { document.querySelector(`details.domaine[data-domaine="${d}"]`).open = true; }, d);

async function remplirDes(page, zone, valeurs) {
  // Les cases suivantes n'apparaissent qu'une fois la précédente remplie.
  for (let i = 0; i < 6; i++) {
    const cases = page.locator(`#${zone} input[data-champ-des]`);
    const n = await cases.count();
    let vide = -1;
    for (let j = 0; j < n; j++) if (!(await cases.nth(j).inputValue())) { vide = j; break; }
    if (vide < 0) return;
    await cases.nth(vide).fill(String(valeurs[vide] ?? valeurs.at(-1)));
  }
}

// C1 — Préparer écrit « Destin <restant>/<brûlés> », Jouer « Destin <restant>/<maximum> » : même notation, deux sens.
async function c1(page) {
  await creerPJ(page, 'Alix');
  await composer(page, ['alix']);
  const enJeu = (await page.locator('#panneau-jouer .badge.destin').first().textContent()).trim();
  assert.equal(enJeu, 'Destin 3/3');
  await page.locator('[data-action="terminer-rencontre"]').click();
  await page.locator('#onglet-preparer').click();
  const ligne = (await page.locator('tr[data-profil="alix"] td').nth(1).innerText()).replace(/\s+/g, ' ');
  assert.ok(ligne.includes(enJeu), `Préparer doit lire le Destin comme Jouer (« ${enJeu} ») ; ligne : « ${ligne} »`);
}

// C2 — Destin max abaissé après un suivi : la rencontre suivante donne plus de Destin que le maximum.
async function c2(page) {
  await creerPJ(page, 'Boris');
  await composer(page, ['boris']);
  await page.locator('[data-action="terminer-rencontre"]').click();
  await page.locator('#onglet-preparer').click();
  await page.locator('[data-action="modifier-profil"][data-id="boris"]').click();
  await page.locator('#form-profil [name=destinMax]').fill('1');
  await page.locator('#form-profil').getByRole('button', { name: 'Enregistrer' }).click();
  await page.locator('#composer').click();
  const badge = (await page.locator('#panneau-jouer .badge.destin').first().textContent()).trim();
  assert.equal(badge, 'Destin 1/1', 'Le Destin restant ne dépasse jamais le maximum (Core p. 220)');
}

// C3 — Profil supprimé pendant son édition : le formulaire devient « Nouveau profil » mais refuse la création.
async function c3(page) {
  await page.locator('#onglet-preparer').click();
  await page.locator('[data-action="modifier-profil"][data-id="miserable"]').click();
  const supprimer = page.locator('[data-action="supprimer-profil"][data-id="miserable"]');
  await supprimer.click();
  await supprimer.click();
  await expect(page.locator('tr[data-profil="miserable"]')).toHaveCount(0);
  const form = page.locator('#form-profil');
  if (!(await form.count())) return; // formulaire fermé : comportement juste
  await form.locator('[name=nom]').fill('Nouveau venu');
  for (const champ of await form.locator('[name^="carac-"]').all()) await champ.fill('30');
  await form.getByRole('button', { name: /Créer|Enregistrer/ }).click();
  await expect(page.locator('#message')).not.toContainText('introuvable');
  await expect(page.locator('tr[data-profil="nouveau-venu"]')).toHaveCount(1);
}

// C4 — Duel noosphérique entre deux personnages non connectés : le perdant subit des blessures (PL p. 131).
async function c4(page) {
  await creerPJ(page, 'Alix');
  await composer(page, ['alix'], { cultiste: 1 });
  await ouvrirDomaine(page, 'corruption');
  await expect(page.locator('#des-duel-noosphere').locator('xpath=..')).toContainText('Aucun participant connecté');
  await remplirDes(page, 'des-duel-noosphere', [5, 95]);
  await page.locator('#duel-noosphere').click();
  const r = (await exporter(page)).rencontre;
  assert.deepEqual(r.participants.map(p => [p.id, p.connecteNoosphere === true, p.blessures]),
    r.participants.map(p => [p.id, false, 0]),
    `Sans connexion à la noosphère, aucun duel ni blessure ; obtenu ${JSON.stringify(r.participants.map(p => [p.id, p.blessures]))}, journal « ${r.journal.at(-1)?.texte ?? ''} »`);
}

// C5 — Attaque de Daemonhost : le journal écrit « DR undefined ».
async function c5(page) {
  await creerPJ(page, 'Alix');
  await composer(page, ['alix']);
  await ouvrirDomaine(page, 'psychique');
  await page.locator('#dh-dr').fill('2');
  await page.locator('#daemonhost').click();
  const ligne = await page.locator('#journal li').last().textContent();
  assert.ok(!ligne.includes('undefined') && ligne.includes('DR 2'), `Journal : « ${ligne} »`);
}

// C6 — Sanitation mentale réussie (IPG p. 131) : la Corruption reportée sur la réserve ne baisse pas.
async function c6(page) {
  await creerPJ(page, 'Alix');
  await composer(page, ['alix']);
  await ouvrirDomaine(page, 'corruption');
  await page.locator('#corr-cible-expo').selectOption('alix');
  await page.locator('#corr-niveau').selectOption('majeure');
  await remplirDes(page, 'des-exposition', [99]);
  await page.locator('#exposer-corruption').click();
  await page.locator('[data-action="terminer-rencontre"]').click();
  const avant = (await exporter(page)).reserve.profils.find(p => p.id === 'alix').suivi.corruption;
  assert.equal(avant, 4);
  await page.locator('#onglet-campagne').click();
  await page.locator('#camp-act-activite').selectOption('mental-sanitisation');
  await page.locator('#camp-act-participant').selectOption('alix');
  await remplirDes(page, 'des-activite', [5]);
  await page.locator('#lancer-activite').click();
  await expect(page.locator('#journal-campagne li').last()).toContainText('Sanitation mentale');
  await expect(page.locator('#journal-campagne li').last()).toContainText('réussite');
  const apres = (await exporter(page)).reserve.profils.find(p => p.id === 'alix').suivi.corruption;
  assert.equal(apres, 2, '1 point retiré, puis 1 de plus sur une réussite (IPG p. 131)');
}

// C7 — Table MRG « avantages et handicaps de Decantus » : le résultat s'affiche en JSON brut.
async function c7(page) {
  await page.locator('#onglet-campagne').click();
  await page.locator('#camp-table-mrg').selectOption('boons-liabilities-decantus');
  await remplirDes(page, 'des-table-mrg', [3]);
  await page.locator('#tirer-table-mrg').click();
  const texte = await page.locator('#message').textContent();
  assert.ok(!/[{}"]\s*\w+"\s*:/.test(texte) && !texte.includes('{'), `Message lisible attendu : « ${texte} »`);
}

// C8 — Armure globale 2 affichée, casque ajouté (Tête 4) : l'armure globale disparaît, le corps tombe à 0.
async function c8(page) {
  await page.locator('#onglet-preparer').click();
  await page.locator('[data-action="modifier-profil"][data-id="ganger"]').click();
  const form = page.locator('#form-profil');
  await expect(form.locator('[name=armure]')).toHaveValue('2');
  await form.locator('[name="armure-tete"]').fill('4');
  await form.getByRole('button', { name: 'Enregistrer' }).click();
  const armure = (await exporter(page)).reserve.profils.find(p => p.id === 'ganger').armure;
  assert.deepEqual({ tete: armure.tete, corps: armure.corps }, { tete: 4, corps: 2 },
    `Le corps garde l'armure globale affichée ; enregistré : ${JSON.stringify(armure)}`);
}

const scenarios = [
  ['C1 — Préparer et Jouer lisent le Destin de la même façon', c1],
  ['C2 — Destin max abaissé : le Destin restant suit le maximum', c2],
  ['C3 — Profil supprimé pendant son édition : pas de formulaire qui refuse la création', c3],
  ['C4 — Duel noosphérique sans connexion : aucune blessure (PL p. 131)', c4],
  ['C5 — Attaque de Daemonhost : le journal donne le DR saisi', c5],
  ['C6 — Sanitation mentale réussie : -2 Corruption (IPG p. 131)', c6],
  ['C7 — Table MRG de Decantus : résultat lisible, sans JSON', c7],
  ['C8 — Armure globale et casque : le corps garde l’armure globale', c8]
];

const filtre = process.argv[2] ?? null;
const { origin, port, close } = await startStaticServer();
let browser;
let rouges = 0;
try {
  browser = await launchBrowser();
  for (const [nom, jouer] of scenarios) {
    if (filtre && !nom.startsWith(filtre + ' ')) continue;
    const contexte = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
    try {
      await blockExternalNetwork(contexte, port);
      const page = await contexte.newPage();
      page.setDefaultTimeout(5000);
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
      await page.goto(origin + '/imperium/');
      await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
      await jouer(page);
      assert.deepEqual(erreurs, []);
      console.log('PASS — ' + nom);
    } catch (erreur) {
      rouges++;
      console.error('FAIL — ' + nom + '\n  ' + String(erreur.message).split('\n').slice(0, 4).join('\n  '));
      process.exitCode = 1;
    } finally {
      await contexte.close();
    }
  }
  console.log(`${rouges} rouge(s)`);
} finally {
  await browser?.close();
  await close();
}
