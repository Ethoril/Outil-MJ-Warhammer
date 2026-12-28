// Lot 02 — menu Jeu de la page principale. Compte factice, sans réseau extérieur. Sous `timeout 120`.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const nom = 'Agathe du Gué';
const statuts = { normal: 'saved', repli: 'partial', memoire: 'unavailable' };
const bouton = (zone, name) => zone.getByRole('button', { name, exact: true });
const jeu = (page, id) => page.locator(`#app-menu-jeux-liste button[data-jeu="${id}"]`);

async function ouvrir(browser, origin, mode = 'normal') {
  const contexte = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
  await blockExternalNetwork(contexte, origin);
  if (mode !== 'normal') await contexte.addInitScript(mode => {
    Object.defineProperty(window, 'indexedDB', {
      get() { throw new DOMException('Stockage IndexedDB bloqué pour la recette', 'SecurityError'); }
    });
    if (mode === 'memoire') Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Stockage local bloqué pour la recette', 'SecurityError'); }
    });
  }, mode);
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('dialog', d => { erreurs.push(`Alerte native inattendue : ${d.type()}`); return d.dismiss(); });
  await page.goto(`${origin}/index.html`);
  await expect(page.locator('#app-content')).toBeVisible();
  await expect(page.locator('#local-status')).toHaveAttribute('data-status', statuts[mode]);
  return { page, contexte, erreurs };
}

async function jouer(page) {
  await page.locator('#tab-prepare').click();
  await bouton(page.locator('#workspace-prepare'), 'Nouveau profil').click();
  const form = page.locator('dialog #form-add');
  await form.locator('[name=name]').fill(nom);
  await form.locator('[name=hp]').fill('13');
  await form.locator('#btn-submit-form').click();
  await expect(page.locator('#reserve-list')).toContainText(nom);
  await expect(form).toBeHidden();
}

// Lire le Store que la page a réellement ouvert, sans l'alimenter ni l'exporter en dehors des commandes de l'interface.
async function constater(page, present) {
  await expect.poll(() => page.evaluate(async nom => {
    const { Store } = await import('/js/main.js');
    return {
      profils: Store.listProfiles().filter(p => p.name === nom).map(p => p.hp),
      journal: Store.getLog().filter(ligne => ligne.text === `Réserve: ajouté ${nom}`).length
    };
  }, nom)).toEqual(present ? { profils: [13], journal: 1 } : { profils: [], journal: 0 });
}

async function ouvrirMenu(page) {
  if (!await page.locator('#app-menu').isVisible()) await page.locator('#btn-menu').click();
}

async function quitterWarhammer(page) {
  await ouvrirMenu(page);
  await jeu(page, 'cthulhu').click();
}

async function revenir(page, origin) {
  await expect(page).toHaveURL(`${origin}/cthulhu/`);
  await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
  await page.locator('details.fichiers:not([open]) > summary').click(); // Cthulhu range le choix du jeu dans « ⋯ »
  await jeu(page, 'warhammer').click();
  await expect(page).toHaveURL(`${origin}/index.html`);
  await expect(page.locator('#app-content')).toBeVisible();
}

async function reimporter(browser, origin, telechargement) {
  const { page, contexte, erreurs } = await ouvrir(browser, origin);
  await constater(page, false);
  await ouvrirMenu(page);
  const [choix] = await Promise.all([
    page.waitForEvent('filechooser'), page.locator('#workspace-load').click()
  ]);
  await choix.setFiles({ name: telechargement.suggestedFilename(), mimeType: 'application/json',
    buffer: await readFile(await telechargement.path()) });
  await constater(page, true);
  assert.deepEqual(erreurs, []);
  await contexte.close();
}

async function parcours(browser, origin, mode) {
  const { page, contexte, erreurs } = await ouvrir(browser, origin, mode);
  await jouer(page);
  await constater(page, true);
  await expect(page.locator('#local-status')).toHaveAttribute('data-status', statuts[mode]);
  await quitterWarhammer(page);
  if (mode === 'normal') {
    await revenir(page, origin);
    await constater(page, true);
  } else {
    const dialogue = page.getByRole('dialog', { name: /modifications risquent/ });
    const rester = bouton(dialogue, 'Rester');
    const exporter = bouton(dialogue, 'Exporter');
    const quitter = bouton(dialogue, 'Quitter malgré la perte');
    await expect(rester).toBeFocused();
    await expect(exporter).toBeVisible();
    await expect(quitter).toBeVisible();
    await rester.click();
    await expect(dialogue).toBeHidden();
    await constater(page, true);

    await quitterWarhammer(page);
    const [fichier] = await Promise.all([page.waitForEvent('download'), exporter.click()]);
    await reimporter(browser, origin, fichier);
    await expect(page).toHaveURL(`${origin}/index.html`);
    await constater(page, true);
    await expect(rester).toBeFocused();
    await quitter.click();
    await revenir(page, origin);
    // Le repli localStorage conserve ce profil et son entrée, sans garantir toute la séance.
    await constater(page, mode === 'repli');
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
  console.log(`PASS — Warhammer (${mode}), ${mode === 'normal'
    ? 'retour sans alerte avec le profil et le journal'
    : 'rester, exporter, réimporter en contexte vierge et quitter explicitement'}`);
}

const { origin, close } = await startStaticServer();
let browser;
try {
  browser = await launchBrowser();
  for (const mode of Object.keys(statuts)) await parcours(browser, origin, mode);
} finally {
  await browser?.close();
  await close();
}
