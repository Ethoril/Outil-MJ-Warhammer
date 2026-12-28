// Réveil d'un PJ inconscient (livre de base p. 40), depuis la réserve puis en rencontre.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { SYNC_COMPTE_FACTICE, CONNEXION_REQUISE_FACTICE } from './helpers/compte-connecte.mjs';

const js = body => ({ body, type: 'text/javascript; charset=utf-8' });
const { server, origin, port } = await startStaticServer({ pages: {
  '/js/core/sync.js': js(SYNC_COMPTE_FACTICE),
  '/js/core/connexion-requise.js': js(CONNEXION_REQUISE_FACTICE)
} });
const browser = await launchBrowser();
const erreurs = [];
try {
  const contexte = await browser.newContext({ acceptDownloads: true, viewport: { width: 1440, height: 800 } });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => erreurs.push(e.message));
  const $ = sel => page.locator(sel);
  await page.goto(origin + '/ombre/');
  await page.waitForSelector('body[data-pret="1"]');
  const attente = page.waitForEvent('download');
  await $('[data-action="exporter"]').first().click();
  const fichier = JSON.parse(await readFile(await (await attente).path(), 'utf8'));
  const suivi = { degats: 14, etat: 'inconscient', afflictions: ['a-terre', 'vulnerable', 'inconscient'] };
  for (const [id, nom] of [['alba', 'Alba'], ['boris', 'Boris']]) {
    fichier.contenu.reserve.profils.push({ id, nom, kind: 'PJ', sante: 14, attributs: { force: 12, agilite: 11, intellect: 10, volonte: 12 }, suivi });
  }
  await $('#fichier-import').setInputFiles({ name: 'reveil.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier)) });
  await expect($('#message')).toContainText('Sauvegarde chargée');
  await $('#onglet-preparer').click();

  const alba = $('tr[data-profil="alba"]');
  await expect(alba).toContainText('Inconscient 1d3 h');
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/reserve.png` });
  await alba.locator('[data-action="reveiller-profil"]').click();
  await expect(alba).not.toContainText('Inconscient');
  await expect(alba.locator('[data-action="reveiller-profil"]')).toHaveCount(0);

  await $('[data-compo="alba"]').check();
  await $('[data-compo="boris"]').check();
  await $('input[data-compo="gobelin"]').fill('1');
  await $('[data-action="composer"]').click();
  await $('[data-action="commencer-combat"]').click();
  await expect($('[data-action="tour"][data-id="alba"]')).toBeVisible();
  await expect($('[data-action="tour"][data-id="boris"]')).toHaveCount(0);
  const boris = $('tr[data-participant="boris"]');
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/rencontre.png` });
  await boris.locator('[data-action="reveiller"]').click();
  await expect(boris).toContainText('actif');
  await expect(boris).toContainText('Santé 13/14');
  await expect(boris).toContainText('Affaibli');
  await expect($('[data-action="tour"][data-id="boris"]')).toBeVisible();
  // PNJ épargné par le MJ (p. 40, p. 217) : sans la case il meurt, avec elle il reste inconscient et se réveille.
  await $('[data-action="tour"][data-id="alba"]').click();
  const pnj = $('#participants tr[data-participant]:has-text("Gobelin")');
  const idPnj = await pnj.getAttribute('data-participant');
  const reste = async () => { const [, d, s] = (await pnj.textContent()).match(/Santé (\d+)\/(\d+)/); return s - d; };
  const frapper = async (montant, epargner) => {
    await $('#direct-cible').selectOption(idPnj);
    await $('#direct-montant').fill(String(montant));
    if (epargner) await $('[data-form="direct"] [data-epargner]').check();
    await $('[data-action="degats-directs"]').click();
  };
  await frapper(1);
  await frapper(await reste());
  await expect(pnj).toContainText('mort');
  await $('#annuler').click();
  await frapper(await reste(), true);
  await expect(pnj).toContainText('inconscient');
  assert.equal(await $('[data-form="direct"] [data-epargner]').isChecked(), false, 'à recocher à chaque coup');
  await pnj.locator('[data-action="reveiller"]').click();
  await expect(pnj).toContainText('actif');
  assert.deepEqual(erreurs, []);
  console.log('OK · réveil depuis la réserve et en rencontre');
} finally {
  await browser.close();
  server.close();
}
