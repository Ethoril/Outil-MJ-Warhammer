import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

// Critique d'excédent dû (livre de base V5, p. 171) dans « À décider », et arme abîmée marquée « Réparée » (p. 153, 164) : application
// complète, vrai Store. À lancer sous `timeout 120 node tests/critique-excedent.browser.mjs`. Captures dans tmp/regles-captures/.
const root = fileURLToPath(new URL('..', import.meta.url));
const shots = fileURLToPath(new URL('../tmp/regles-captures/', import.meta.url));
mkdirSync(shots, { recursive: true });
const server = createStaticServer({ root, headers: { 'Cache-Control': 'no-store' } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
let page;
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  await blockExternalNetwork(context, server);
  page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => { errors.push('boîte native : ' + dialog.message()); dialog.dismiss(); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  await page.evaluate(async () => {
    const { Store } = await import('/js/main.js'); await Store.ready;
    const caracs = { CC: 40, CT: 30, F: 30, E: 30, I: 30, Ag: 30, Dex: 30, Int: 30, FM: 30, Soc: 30 }, armor = { head: 0, body: 0, arms: 0, legs: 0 };
    const due = { id: 'essai:excess:al', excess: 2, cause: 'Allié touché par maladresse', location: null, authorId: 'a', round: 1, severityBonus: 0 };
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], combat: { round: 1, currentActorId: 'a', order: ['a', 'al'], participants: [
      { id: 'a', name: 'Bretteur', kind: 'PJ', camp: 'hero', zone: 'active', hp: 12, maxHp: 12, caracs, armor, states: [], actions: [],
        equipment: [{ id: 'sw', kind: 'weapon', name: 'Épée', quantity: 1, equipped: true, extensions: { v5: { damage: 1 } } }], extensions: { v5: {} } },
      { id: 'al', name: 'Allié', kind: 'PJ', camp: 'hero', zone: 'active', hp: 0, maxHp: 12, caracs, armor, states: [], actions: [], equipment: [], extensions: { v5: { excessCriticals: [due] } } }] },
      log: [], diceLines: [], extensions: { v5: { turnIndex: 1 } } });
  });
  const person = id => page.evaluate(async key => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return Store.listParticipants().find(row => row.id === key); }, id);
  const until = async (id, check, label) => { const limit = Date.now() + 8000; for (;;) { const now = await person(id); if (check(now)) return now; if (Date.now() > limit) assert.fail(label); await page.waitForTimeout(100); } };
  await page.locator('#tab-combat').click();

  const form = page.getByLabel('Blessure Critique à lancer : Allié');
  if (!(await form.isVisible())) await page.getByRole('button', { name: /Lancer le critique/ }).first().click();
  await form.waitFor();
  await form.getByRole('button', { name: 'Appliquer le critique' }).click();
  await form.getByRole('alert').filter({ hasText: 'd100 de localisation' }).waitFor();
  assert.equal(await form.getByRole('button', { name: 'Lancer (d100)' }).count(), 2, 'un « Lancer » par case de dé');
  await page.screenshot({ path: `${shots}critique-du.png` });
  await form.getByLabel('Localisation (d100)').fill('50');
  await form.getByLabel('Gravité du critique (d100)').fill('5');
  await form.getByRole('button', { name: 'Appliquer le critique' }).click();
  const struck = await until('al', row => !row.extensions.v5.excessCriticals, 'dette soldée');
  assert.equal(struck.extensions.v5.criticalWounds[0].effectRoll, 25);
  await form.waitFor({ state: 'detached' });
  await page.locator('#btn-undo').click();
  await until('al', row => row.extensions.v5.excessCriticals?.length === 1, '↶ : dette rendue');
  console.log('PASS 1 — critique dû : erreur sans localisation, appliqué (5 + 20), ↶ rend la dette');

  const repair = page.getByRole('button', { name: 'Épée de Bretteur réparée' });
  await page.locator('.workspace-sheet-actor [data-sheet-menu-button]').click();
  await page.getByRole('menuitem', { name: 'Fiche complète' }).click();
  await repair.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${shots}arme-reparee.png` });
  await repair.click();
  await until('a', row => row.equipment[0].extensions?.v5?.damage === undefined, 'arme réparée');
  await repair.waitFor({ state: 'detached' });
  console.log('PASS 2 — arme abîmée affichée, « Réparée » retire le point de Dégât');
  assert.deepEqual(errors, []);
} catch (error) {
  await page?.screenshot({ path: `${shots}critique-echec.png` }).catch(() => {});
  throw error;
} finally { await browser.close(); server.close(); }
