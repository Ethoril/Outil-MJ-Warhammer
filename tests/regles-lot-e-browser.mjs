import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// Lot E des règles à brancher (retrait des huit calculs jamais appelés), application complète et vrai Store.
// Fiche complète d'une créature qui a le Trait Animosité : la phrase « La Peur ou la Terreur l'emporte » (livre de base V5 p. 183) se voit près
// du bouton ; le bouton ouvre toujours le Test de Calme ; « Annuler » n'écrit rien. Sans le Trait, pas de phrase.
// À lancer sous `timeout 120 node tests/regles-lot-e-browser.mjs`. Captures dans tmp/regles-captures/.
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
  page.on('console', message => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
  page.on('dialog', dialog => { errors.push('boîte native : ' + dialog.message()); dialog.dismiss(); });
  const state = () => page.evaluate(async () => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return JSON.parse(Store.getFullJSON()); });

  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  await page.evaluate(async () => {
    const { Store } = await import('/js/main.js');
    const fighter = (id, name, camp, initiative, traits) => ({ id, name, kind: 'Créature', camp, zone: 'active', initiative, size: 'average', hp: 20, maxHp: 20,
      caracs: { CC: 45, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 50, FM: 50, Soc: 30, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], traits,
      equipment: [], talents: [], skills: [], actions: [{ id: 'blade', type: 'attack', attr: 'CC', base: 45, damage: 3 }], extensions: { v5: {} } });
    const people = [fighter('angry', 'Brokk', 'pj', 60, ['Animosity (Elves)']), { ...fighter('timid', 'Liriel', 'ennemi', 50, ['Afraid (Orc)']), keywords: ['elfe'] }];
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1, combatId: 'qa-lot-e' } },
      combat: { round: 1, currentActorId: 'angry', order: people.map(row => row.id), participants: people } });
  });
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);

  const sheet = page.locator('.workspace-fullsheet');
  const openSheet = async id => {
    await page.locator(`[data-workspace-select="${id}"]`).first().click();
    await page.waitForTimeout(150);
    await page.locator('.workspace-sheet-actor [data-sheet-menu-button], .workspace-sheet-target [data-sheet-menu-button]').first().click();
    await page.getByRole('menuitem', { name: 'Fiche complète' }).click();
    await sheet.waitFor();
  };
  const reminder = sheet.getByText('La Peur ou la Terreur l’emporte sur l’Animosité (livre de base V5 p. 183).', { exact: true });
  const button = sheet.getByRole('button', { name: 'Animosité', exact: true });

  await openSheet('angry');
  await reminder.waitFor({ state: 'visible' });
  await reminder.scrollIntoViewIfNeeded();
  assert.equal(await reminder.count(), 1);
  const [text, near] = [await reminder.boundingBox(), await button.boundingBox()];
  assert.ok(Math.abs(text.y - near.y) < 80, 'la phrase est à côté du bouton');
  await page.screenshot({ path: `${shots}lot-e-animosite.png` });
  console.log('PASS 1 — la phrase de rappel se voit près du bouton Animosité');

  const before = await state();
  await button.click();
  const dialog = page.locator('dialog.v5-effect-dialog');
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /se retenir \(Animosité\)/);
  await dialog.getByRole('button', { name: 'Annuler', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  const after = await state();
  assert.deepEqual([after.log.length, after.combat], [before.log.length, before.combat], '« Annuler » : rien d’écrit');
  console.log('PASS 2 — le bouton demande toujours le Test de Calme ; « Annuler » n’écrit rien');

  if (await sheet.count()) await sheet.getByRole('button', { name: 'Fermer' }).first().click();
  await openSheet('timid');
  await sheet.getByRole('button', { name: 'Effrayé', exact: true }).waitFor();
  assert.equal(await reminder.count(), 0);
  console.log('PASS 3 — sans le Trait Animosité, pas de phrase');

  assert.deepEqual(errors, [], 'aucune erreur console');
  console.log('regles-lot-e-browser: OK');
} catch (error) {
  await page?.screenshot({ path: `${shots}echec-e.png`, fullPage: true }).catch(() => {});
  throw error;
} finally { await browser.close(); await new Promise(done => server.close(done)); }
