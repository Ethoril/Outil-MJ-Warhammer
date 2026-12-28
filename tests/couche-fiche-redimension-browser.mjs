// Écran Jouer : le formulaire d'état et le menu ⋯ (couche fixe des fiches) face aux changements de fenêtre.
// 1. Clavier virtuel (tablette, téléphone) : la hauteur baisse pendant la saisie, la fenêtre ne saute pas en haut.
// 2. Ancre masquée : la fenêtre garde sa place au lieu de se coller en (8, 8).
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { workspaceHarness } from './helpers/lot3-workspace-harness.mjs';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const server = createStaticServer({ root: resolve('.'), pages: { '/harness': () => workspaceHarness } });
await new Promise(ok => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const errors = [];
let browser;
const position = locator => locator.evaluate(element => ({ left: element.style.left, top: element.style.top }));

async function open(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
  await blockExternalNetwork(context, origin);
  const page = await context.newPage();
  page.setDefaultTimeout(3000);
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${origin}/harness`);
  await page.waitForFunction(() => window.ready);
  return { context, page };
}

try {
  browser = await launchBrowser();

  // 1. Clavier virtuel : seule la hauteur baisse, un champ du formulaire a le focus.
  {
    const { context, page } = await open(820, 1100);
    await page.getByRole('button', { name: 'Ajouter un état à Cible', exact: true }).click();
    const form = page.getByRole('group', { name: 'Ajouter un état à Cible', exact: true });
    const popover = page.locator('.workspace-state-popover');
    await form.getByLabel('Niveau', { exact: true }).focus();
    const before = await position(popover);
    assert.notEqual(before.top, '8px', 'le formulaire s’ouvre sous son bouton, pas collé en haut');
    await page.setViewportSize({ width: 820, height: 560 });
    await page.waitForTimeout(100);
    assert.deepEqual(await position(popover), before, 'clavier virtuel ouvert : le formulaire reste où il était pendant la saisie');
    assert.equal(await form.getByLabel('Niveau', { exact: true }).evaluate(input => input === document.activeElement), true, 'la saisie garde le focus');
    // Une vraie rotation (la largeur change) replace toujours le formulaire près de son bouton.
    await page.setViewportSize({ width: 390, height: 900 });
    await page.waitForTimeout(100);
    const box = await popover.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 390, 'rotation : le formulaire revient dans la fenêtre');
    await context.close();
  }

  // 2. Ancre masquée : le formulaire et le menu ⋯ ne se collent pas en (8, 8).
  {
    const { context, page } = await open(1440, 1050);
    await page.getByRole('button', { name: 'Ajouter un état à Cible', exact: true }).click();
    const popover = page.locator('.workspace-state-popover');
    const before = await position(popover);
    await page.locator('[data-focus-key="state-add-foe"]').evaluate(anchor => { anchor.style.display = 'none'; });
    await page.setViewportSize({ width: 1300, height: 1050 });
    await page.waitForTimeout(100);
    const after = await position(popover), afterBox = await popover.boundingBox();
    assert.equal(after.top, before.top, 'ancre masquée : le formulaire garde sa hauteur');
    assert.notEqual(after.left, '8px', 'ancre masquée : le formulaire ne se colle pas à gauche');
    assert.ok(afterBox.x + afterBox.width <= 1300 - 8 + 0.5, 'ancre masquée : le formulaire est ramené dans la fenêtre réduite');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Actions sur Mage', exact: true }).click();
    const menu = page.getByRole('menu', { name: 'Actions sur Mage', exact: true });
    await menu.waitFor();
    const menuBefore = await position(menu);
    await page.getByRole('button', { name: 'Actions sur Mage', exact: true }).evaluate(anchor => { anchor.style.display = 'none'; });
    await page.setViewportSize({ width: 1200, height: 1000 });
    await page.waitForTimeout(100);
    assert.deepEqual(await position(menu), menuBefore, 'ancre masquée : le menu ⋯ garde sa place');
    await context.close();
  }

  assert.deepEqual(errors, []);
  console.log('Couche des fiches : clavier virtuel et ancre masquée tenus.');
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
