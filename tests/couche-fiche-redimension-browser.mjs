// Écran Jouer : le formulaire d'état et le menu ⋯ (couche fixe des fiches) face aux changements de fenêtre.
// 1. Clavier virtuel (tablette, téléphone) : la hauteur baisse pendant la saisie, la fenêtre ne saute pas en haut.
// 2. Ancre masquée : la fenêtre garde sa place au lieu de se coller en (8, 8).
// 3. Participant qui quitte l'écran : son menu ⋯ et son formulaire d'état se ferment.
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
    const niveau = form.getByLabel('Niveau', { exact: true });
    await niveau.focus();
    const before = await position(popover);
    assert.notEqual(before.top, '8px', 'le formulaire s’ouvre sous son bouton, pas collé en haut');
    const fieldBefore = await niveau.boundingBox();
    // Clavier court : le champ reste dans la hauteur visible, la fenêtre ne bouge pas.
    const shortKeyboard = Math.ceil(fieldBefore.y + fieldBefore.height + 40);
    await page.setViewportSize({ width: 820, height: shortKeyboard });
    await page.waitForTimeout(100);
    assert.deepEqual(await position(popover), before, 'clavier court : le champ reste visible, le formulaire ne bouge pas');
    // Clavier haut : le champ passerait dessous ; le formulaire monte juste de ce qu'il faut, sans changer de colonne.
    await page.setViewportSize({ width: 820, height: 560 });
    await page.waitForTimeout(100);
    const field = await niveau.boundingBox(), after = await position(popover);
    assert.ok(field.y >= 0 && field.y + field.height <= 560, `clavier ouvert : le champ en saisie est dans la hauteur visible (haut ${field.y}, bas ${field.y + field.height}, hauteur 560)`);
    assert.ok(field.y + field.height >= 560 - 8 - 1, `clavier ouvert : le formulaire monte juste de ce qu'il faut (bas du champ ${field.y + field.height})`);
    assert.equal(after.left, before.left, 'clavier ouvert : le formulaire reste dans sa colonne');
    assert.equal(await niveau.evaluate(input => input === document.activeElement), true, 'la saisie garde le focus');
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
    // Écran Jouer masqué (autre onglet) pendant un redimensionnement : le menu garde sa place, pas (8, 8).
    const hiddenMenu = page.locator('.workspace-sheet-layer > .workspace-sheet-menu');
    await hiddenMenu.evaluate(element => { element.closest('.workspace-sheet-layer').parentElement.hidden = true; });
    await page.setViewportSize({ width: 1100, height: 950 });
    await page.waitForTimeout(100);
    assert.deepEqual(await position(hiddenMenu), menuBefore, 'écran Jouer masqué : le menu ⋯ garde sa place');
    await context.close();
  }

  // 3. Le participant quitte l'écran (un tiers devient acteur et cible) : son menu et son formulaire se ferment.
  {
    const { context, page } = await open(1440, 1050);
    await page.evaluate(async () => {
      const store = window.__TEST__.Store;
      const [mage, foe] = store.listParticipants();
      const tiers = { ...structuredClone(foe), id: 'tiers', name: 'Tiers', camp: 'pj', initiative: 90 };
      await store.loadFromJSON({ schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: 'mage', order: ['tiers', 'mage', 'foe'], participants: [mage, foe, tiers] }, log: [], diceLines: [] });
    });
    await page.getByRole('button', { name: 'Ajouter un état à Mage', exact: true }).click();
    await page.getByRole('group', { name: 'Ajouter un état à Mage', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Actions sur Mage', exact: true }).click();
    await page.getByRole('menu', { name: 'Actions sur Mage', exact: true }).waitFor();
    await page.evaluate(() => window.__TEST__.Store.setRoundTurn(1, 'tiers'));
    await page.getByRole('heading', { name: 'Tiers', exact: true }).first().waitFor();
    const shown = await page.locator('[data-sheet-menu-button]').evaluateAll(buttons => buttons.map(button => button.dataset.menuOwner));
    if (!shown.some(key => key.startsWith('mage:'))) {
      assert.equal(await page.getByRole('menu', { name: 'Actions sur Mage', exact: true }).count(), 0, 'Mage hors écran : son menu ⋯ se ferme');
      assert.equal(await page.getByRole('group', { name: 'Ajouter un état à Mage', exact: true }).count(), 0, 'Mage hors écran : son formulaire d’état se ferme');
    } else {
      throw new Error(`Le parcours suppose Mage hors écran ; fiches affichées : ${shown.join(', ')}`);
    }
    await context.close();
  }

  assert.deepEqual(errors, []);
  console.log('Couche des fiches : clavier virtuel, ancre masquée et participant hors écran tenus.');
} finally {
  await browser?.close();
  await new Promise(done => server.close(done));
}
