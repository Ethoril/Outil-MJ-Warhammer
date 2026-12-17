// Lot 04. L'export est celui du moteur v1 avant le raccordement des sorts, round 1 déjà ouvert.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const ancien = JSON.parse(await readFile(new URL('./fixtures/ombre-v1.json', import.meta.url), 'utf8'));
const cle = 'feerie-disparition';
const id = 'sec-feerie-disparition';
const { server, origin, port } = await startStaticServer();
const browser = await launchBrowser();
const erreurs = [];
async function ouvrir() {
  const contexte = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(origin + '/ombre/');
  await page.waitForSelector('body[data-pret="1"]');
  return page;
}
async function importer(page, fichier) {
  await page.locator('#fichier-import').setInputFiles({
    name: 'ombre.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier))
  });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  await page.locator('#onglet-jouer').click();
  await expect(page.locator('#round')).toContainText('Round 1');
}
async function exporter(page) {
  const attente = page.waitForEvent('download');
  await page.locator('[data-action="exporter"]').click();
  return JSON.parse(await readFile(await (await attente).path(), 'utf8')).contenu.rencontre;
}
const participant = (r, pid) => r.participants.find(p => p.id === pid);
const option = (page, valeur) => page.locator('#sort-id option[value="' + valeur + '"]');
const lancer = page => page.locator('[data-jouer="sort"]');
const choisir = (page, valeur) => page.locator('#sort-id').selectOption(valeur);

try {
  const page = await ouvrir();
  await importer(page, ancien);
  const initial = await page.locator('#sort-id option').allTextContents();
  assert.ok(initial.some(s => s.includes('Disparition')), 'Options du Lutin : ' + initial.join(', '));
  await choisir(page, 'feerie-leurrer');
  await expect(option(page, 'feerie-leurrer')).toContainText(/Leurrer.*4/);
  await expect(page.locator('[data-form="sort"]')).toContainText(/manuel.*Féérie/i);
  await expect(lancer(page)).toBeDisabled();
  await choisir(page, id);
  await expect(option(page, id)).toContainText(/Disparition.*2/);
  const zone = page.locator('[data-form="sort"]');
  await expect(zone).toContainText(/SEC p\. 70/);
  await expect(zone).toContainText(/SEC p\. 97/);
  await lancer(page).click();
  await expect(page.locator('#journal')).toContainText(/lance « Disparition »/);
  await expect(option(page, id)).toContainText(/Disparition.*1/);
  const apres = await exporter(page);
  assert.deepEqual(participant(apres, 'lutin').reserveSorts, { ...participant(ancien.contenu.rencontre, 'lutin').reserveSorts, [cle]: 1 });
  assert.equal(participant(apres, 'lutin').effets[0].sortId, id);
  await page.locator('#annuler').click();
  await expect(option(page, id)).toContainText(/Disparition.*2/);
  await page.locator('#retablir').click();
  await page.reload();
  await page.waitForSelector('body[data-pret="1"]');
  await page.locator('#onglet-jouer').click();
  assert.deepEqual(await exporter(page), apres);
  await choisir(page, id);
  await lancer(page).click();
  await expect(option(page, id)).toContainText(/Disparition.*0/);
  await expect(lancer(page)).toBeDisabled();
  assert.equal(participant(await exporter(page), 'lutin').effets.length, 1);
  console.log('OK · Lutin v1, manuel, lancement, annuler, rétablir, reprise, zéro et effet unique');

  const conflit = structuredClone(ancien);
  const p = participant(conflit.contenu.rencontre, 'lutin');
  p.reserveSorts[cle] = 1;
  p.reserveSorts[id] = 2;
  p.effets.push({ sortId: cle, lanceurId: p.id, finRound: 2 });
  await importer(page, conflit);
  await choisir(page, id);
  await expect(page.locator('#participants')).toContainText('Disparition');
  await expect(zone).toContainText(/conflit.*1.*2/i);
  await expect(lancer(page)).toBeDisabled();
  assert.deepEqual(await exporter(page), conflit.contenu.rencontre);
  await page.context().close();
  console.log('OK · conflit 1 et 2, aucune consommation, effet v1 lisible');

  const neuf = await ouvrir();
  const ids = ['gobelin', 'faucheuse', 'phantasme', 'pixie', 'abalard-henry', 'pere-justin', 'megere', 'dame-eryn-beatra'];
  for (const pid of ids) await neuf.locator('[data-compo="' + pid + '"]').fill('1');
  await neuf.getByRole('button', { name: 'Composer la rencontre' }).click();
  for (let i = 0; i < 3; i++) await neuf.locator('#des-phase input[data-champ-des]').nth(i).fill('1');
  await neuf.getByRole('button', { name: 'Commencer le combat' }).click();
  await neuf.getByRole('button', { name: 'Phase suivante' }).click();
  const tour = async pid => neuf.locator('[data-action="tour"][data-id="' + pid + '"]').click();
  const epique = async pid => neuf.locator('[data-action="sorts-epiques"][data-id="' + pid + '"]').click();
  await tour('faucheuse');
  const drain = 'cmp-mort-drain-de-vie';
  await choisir(neuf, drain);
  await expect(option(neuf, drain)).toContainText(/Drain de vie.*2/);
  await neuf.locator('#sort-cible').selectOption('gobelin');
  const de = neuf.locator('[data-form="sort"] input[data-des="d20"]');
  await expect(de).toHaveAttribute('aria-label', /Drain de vie/);
  await lancer(neuf).click();
  await expect(neuf.locator('#message')).toContainText('d20');
  await expect(option(neuf, drain)).toContainText(/Drain de vie.*2/);
  await de.fill('1');
  await lancer(neuf).click();
  await expect(option(neuf, drain)).toContainText(/Drain de vie.*1/);
  console.log('OK · Faucheuse, dés, refus sans dépense puis attaque ratée payée une fois');

  await neuf.locator('#direct-montant').fill('7');
  await epique('phantasme');
  await expect(neuf.locator('#direct-montant')).toHaveValue('7');
  await choisir(neuf, 'cmp-telekinesie-broyage');
  await expect(neuf.locator('#sort-id option')).toHaveCount(6);
  await neuf.locator('#sort-cible').selectOption('gobelin');
  await expect(de).toHaveAttribute('aria-label', /Broyage/);
  await lancer(neuf).click();
  assert.equal((await exporter(neuf)).round.actionsEpiques.phantasme, 2);
  await de.fill('1');
  await lancer(neuf).click();
  const r = await exporter(neuf);
  assert.equal(r.actif, 'faucheuse');
  assert.equal(r.round.actionsEpiques.phantasme, 1);
  assert.equal(participant(r, 'phantasme').reserveSorts['cmp-telekinesie-broyage'], 2);
  await neuf.locator('#annuler').click();
  assert.equal((await exporter(neuf)).round.actionsEpiques.phantasme, 2);
  await neuf.locator('#retablir').click();
  assert.deepEqual(await exporter(neuf), r);
  await epique('abalard-henry');
  await choisir(neuf, 'phi-invocation-invocationd-un-monstre-tres-petit');
  await expect(neuf.locator('#sort-id option:checked')).toContainText(/Invocation d.un monstre très petit.*5/);
  await epique('megere');
  await choisir(neuf, 'enchantement-contraindre');
  await expect(lancer(neuf)).toBeDisabled();
  await expect(neuf.locator('[data-form="sort"]')).toContainText(/Contrainte/);
  console.log('OK · Phantasme, Abalard et Mégère sans tour supplémentaire, action épique et solde annulables ensemble');
  await neuf.locator('#finir-tour').click();
  await tour('pixie');
  await expect(neuf.locator('#sort-id option')).toHaveCount(1);
  await expect(neuf.locator('#sort-id option')).toContainText(/Rétrécissement d.objet.*2/);
  await neuf.locator('#finir-tour').click();
  await tour('pere-justin');
  await choisir(neuf, 'phi-enchantement-propos-convainquants');
  await expect(neuf.locator('#sort-id option:checked')).toContainText(/Propos convaincants.*5/);
  await choisir(neuf, 'enchantement-charme');
  await expect(neuf.locator('#sort-id option:checked')).toContainText(/Charme.*2/);
  await neuf.locator('#finir-tour').click();
  await tour('dame-eryn-beatra');
  await choisir(neuf, 'telepathie-coquille-vie');
  await expect(lancer(neuf)).toBeDisabled();
  await expect(neuf.locator('[data-form="sort"]')).toContainText('Coquille vide');
  console.log('OK · Pixie, Père Justin, témoin Charme, Dame Eryn Béatra');
  assert.deepEqual(erreurs, []);
} finally {
  await browser.close();
  server.close();
}
