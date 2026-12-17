// Remplacements de séance. Compte fictif, bases vierges, panne locale unique ou lecture refusée.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const { origin, close } = await startStaticServer();
const action = (page, nom) => page.locator(`[data-action="${nom}"]`).first();

async function fichiers(page) {
  const menu = page.locator('details.fichiers');
  if (await menu.getAttribute('open') === null) await menu.locator('summary').click();
}

async function exporter(page) {
  await fichiers(page);
  const [fichier] = await Promise.all([page.waitForEvent('download'), action(page, 'exporter').click()]);
  return JSON.parse(await readFile(await fichier.path(), 'utf8'));
}

async function essayer(browser, jeu, id, sansBase) {
  const contexte = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(contexte, origin);
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.setDefaultTimeout(6000);
  if (sansBase) await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('Refus test', 'SecurityError'); } });
  });
  await page.goto(`${origin}/${jeu}/`);
  await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
  const message = page.locator('#message');
  const initial = await exporter(page);
  const charger = () => page.locator('#fichier-import').setInputFiles({
    name: 'temoin.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(initial))
  });
  await charger();
  await expect(message).toContainText(sansBase ? 'En mémoire uniquement' : 'Versions précédentes');
  await page.locator('details.fichiers summary').click();
  await page.locator(`input[data-compo="${id}"]`).fill('1');
  await action(page, 'composer').click();
  await expect(page.locator('#annuler')).toBeEnabled();
  const avant = (await exporter(page)).contenu;
  assert.equal(avant.rencontre.participants[0].profilId, id);
  if (!sansBase) await expect(page.locator('#statut-sauvegarde')).toContainText('Sauvegardé');

  for (const geste of sansBase ? ['charger', 'effacer'] : ['charger', 'effacer', 'restaurer']) {
    await fichiers(page);
    if (geste === 'restaurer') {
      await action(page, 'versions').click();
      await expect(action(page, 'restaurer')).toBeVisible();
    }
    if (!sansBase) await page.evaluate(() => {
      const origine = IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction = function (noms, mode, ...suite) {
        if (mode === 'readwrite') {
          IDBDatabase.prototype.transaction = origine;
          throw new DOMException('Échec isolé', 'QuotaExceededError');
        }
        return origine.call(this, noms, mode, ...suite);
      };
    });
    if (geste === 'charger') await charger();
    else {
      await action(page, geste).click();
      if (geste === 'effacer') await action(page, geste).click();
    }
    await expect(message).toContainText('Impossible de créer le point de restauration');
    await expect(page.locator('#annuler')).toBeEnabled();
    assert.deepEqual((await exporter(page)).contenu, avant);
  }

  await page.locator('#annuler').click();
  assert.equal((await exporter(page)).contenu.rencontre, null);
  await page.locator('#retablir').click();
  assert.deepEqual((await exporter(page)).contenu, avant);
  if (!sansBase) {
    await expect(page.locator('#statut-sauvegarde')).toContainText('Sauvegardé');
    await page.reload();
    await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
    assert.deepEqual((await exporter(page)).contenu, avant);
    await action(page, 'versions').click();
    await expect(page.locator('[data-action="restaurer"]')).toHaveCount(1);
    await action(page, 'restaurer').click();
    await expect(message).toContainText('Version précédente restaurée');
    assert.deepEqual((await exporter(page)).contenu, initial.contenu);
  }
  assert.deepEqual(erreurs, []);
  console.log(jeu, sansBase ? 'sans base, première ouverture seule' : 'trois pannes, reprise et restauration', 'OK');
  await contexte.close();
}

let browser;
try {
  browser = await launchBrowser();
  for (const [jeu, id] of Object.entries({ imperium: 'ganger', cthulhu: 'goule', ombre: 'gobelin' })) {
    for (const sansBase of [false, true]) await essayer(browser, jeu, id, sansBase);
  }
} finally {
  await browser?.close();
  await close();
}
