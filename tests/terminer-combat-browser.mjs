import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer } from './helpers/static-server.mjs';

// « Terminer le combat » dans les outils de séance : vide le combat sans boîte native, « Annuler » du toast le rétablit ; pas de débordement à 390 px.
const root = fileURLToPath(new URL('..', import.meta.url));
const server = createStaticServer({ root });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const fighter = (id, name, camp, initiative) => ({ id, name, kind: camp === 'ennemi' ? 'PNJ' : 'PJ', camp, zone: 'active', initiative, hp: 14, maxHp: 14,
  caracs: { CC: 45, CT: 40, F: 35, E: 35, I: 40, Ag: 38, Dex: 35, Int: 30, FM: 35, Soc: 30, M: 4 }, skills: [], talents: [], equipment: [], traits: [], states: [],
  armor: { head: 0, body: 1, arms: 0, legs: 0 }, extensions: { v5: {} } });
const save = { schemaVersion: 3, reserve: [], log: [], diceLines: [], combat: { round: 1, currentActorId: 'a', order: ['a', 'b'], participants: [fighter('a', 'Gunther', 'pj', 60), fighter('b', 'Orc', 'ennemi', 50)] } };
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const dialogs = [];
  let accept = false;
  page.on('dialog', d => { dialogs.push(d.message()); accept ? d.accept() : d.dismiss(); });
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.locator('#app-content').waitFor({ state: 'visible' });
  accept = true;
  await page.locator('#file-input').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(save)) });
  await page.locator('#tab-combat').click();
  const btn = page.locator('#workspace-end-combat');
  await btn.waitFor({ state: 'visible', timeout: 5000 });
  const tokens = () => page.locator('.workspace-token').count();
  assert.ok(await tokens() >= 2, 'le plateau montre les combattants');
  // Mobile : pas de débordement horizontal, bouton visible.
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await btn.isVisible());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'barre sans débordement à 390 px');
  if (process.env.TERMINER_SHOT) await page.screenshot({ path: process.env.TERMINER_SHOT });
  await page.setViewportSize({ width: 1440, height: 900 });
  // Sans boîte native (décision du MJ du 06/11) : le clic vide le combat, le toast propose « Annuler ».
  dialogs.length = 0; accept = false;
  await btn.click();
  await page.waitForFunction(() => document.querySelectorAll('.workspace-token').length === 0, null, { timeout: 5000 });
  await btn.waitFor({ state: 'hidden', timeout: 5000 });
  assert.deepEqual(dialogs, [], 'aucune boîte native');
  // « Annuler » du toast : le combat revient.
  await page.getByRole('button', { name: 'Annuler', exact: true }).last().click();
  await page.waitForFunction(() => document.querySelectorAll('.workspace-token').length >= 2, null, { timeout: 5000 });
  await btn.waitFor({ state: 'visible', timeout: 5000 });
  // « Sauvegarder » et « Charger » du menu ne passent plus par les boutons de l'ancien écran de combat (retiré).
  assert.equal(await page.locator('#panel-combat, .actor-card, #dlg-import').count(), 0, 'ancien écran absent');
  await page.locator('#btn-menu').click();
  const [fichier] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.locator('#workspace-save').click()]);
  const chemin = await fichier.path();
  assert.equal(JSON.parse(readFileSync(chemin, 'utf8')).combat.participants.length, 2, 'le fichier contient le combat');
  await btn.click();
  await page.waitForFunction(() => document.querySelectorAll('.workspace-token').length === 0, null, { timeout: 5000 });
  if (!await page.locator('#workspace-load').isVisible()) await page.locator('#btn-menu').click();
  const [choix] = await Promise.all([page.waitForEvent('filechooser', { timeout: 5000 }), page.locator('#workspace-load').click()]);
  await choix.setFiles(chemin);
  await page.waitForFunction(() => document.querySelectorAll('.workspace-token').length >= 2, null, { timeout: 5000 });
  // Rencontre lancée depuis Préparer (recette du 28/12/2026) : elle se ferme avec le combat et peut être relancée.
  accept = true;
  const seance = { schemaVersion: 4, reserve: [fighter('orc', 'Orc', 'ennemi', 50)], activeScene: null, suspendedScenes: [], persistentCharacters: [], log: [], diceLines: [],
    encounters: [{ id: 'enc', title: 'Embuscade', status: 'prepared', entries: [{ profileId: 'orc', quantity: 2 }] }], combat: { round: 0, currentActorId: null, order: [], participants: [] } };
  await page.locator('#file-input').setInputFiles({ name: 'seance.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(seance)) });
  await page.locator('#tab-prepare').click();
  const carte = page.locator('#workspace-prepare [data-encounter-id="enc"]:not(button)').first();
  const lancer = carte.locator('[data-workspace-action="launch-encounter"]');
  for (let fois = 0; fois < 2; fois += 1) {
    await lancer.click({ timeout: 5000 });
    await page.locator('#tab-combat').click();
    await page.waitForFunction(() => document.querySelectorAll('.workspace-token').length === 2, null, { timeout: 5000 });
    await btn.click();
    await btn.waitFor({ state: 'hidden', timeout: 5000 });
    await page.locator('#tab-prepare').click();
    assert.match(await carte.textContent(), /Préparée/);
  }
  assert.deepEqual(errors, []);
  console.log('terminer-combat: OK');
} finally { await browser.close(); server.close(); }
