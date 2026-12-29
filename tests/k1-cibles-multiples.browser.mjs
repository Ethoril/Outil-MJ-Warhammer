import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';
import { attendre } from './helpers/attendre.mjs';

// K1 : Explosion (Bombe) et Dispersion — la liste entière des cibles possibles est à l'écran principal, sous la Cible, et y reste
// pendant qu'on coche ; la cible de l'attaque est en tête et précochée ; la décocher redit ce qui manque ; changer de cible déplace
// la case précochée et garde les autres choix ; aperçu, application et ↶ donnent les mêmes Blessures qu'en cochant à la main.
// À lancer sous `timeout 120 node tests/k1-cibles-multiples.browser.mjs`.
const root = fileURLToPath(new URL('..', import.meta.url));
const shots = fileURLToPath(new URL('../tmp/k1/', import.meta.url));
mkdirSync(shots, { recursive: true });
const server = createStaticServer({ root, headers: { 'Cache-Control': 'no-store' } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
let page;
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
  await blockExternalNetwork(context, server);
  page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  const load = () => page.evaluate(async () => {
    const { Store } = await import('/js/main.js');
    await Store.ready;
    const fighter = (id, name, camp, initiative, actions = []) => ({ id, name, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative, hp: 30, maxHp: 30,
      caracs: { CC: 30, CT: 60, F: 30, E: 30, I: 30, Ag: 30, Dex: 30, Int: 30, FM: 30, Soc: 30, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 },
      states: [], traits: [], equipment: [], talents: [], skills: [], actions, extensions: { v5: {} } });
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1 } },
      combat: { round: 1, currentActorId: 'tir', order: ['tir', 'troll', 'gob'], participants: [
        fighter('tir', 'Tireuse', 'pj', 60, [
          { id: 'bomb', name: 'Bombe', type: 'attack', attr: 'CT', base: 60, damage: 8, qualities: [{ id: 'explosion', parameter: '3' }] },
          { id: 'spray', name: 'Tromblon', type: 'attack', attr: 'CT', base: 60, damage: 8, qualities: [{ id: 'dispersion', parameter: '3' }] }]),
        fighter('troll', 'Troll', 'ennemi', 50), fighter('gob', 'Gobelin', 'ennemi', 30)] } });
  });
  const hp = id => page.evaluate(async key => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return Store.listParticipants().find(row => row.id === key).hp; }, id);
  const group = name => page.getByRole('group', { name });
  const boxes = name => group(name).locator('input[type=checkbox]');
  const labels = async name => (await group(name).locator('label').allTextContents()).map(text => text.trim());
  const checked = async name => { const out = []; const all = boxes(name); for (let i = 0; i < await all.count(); i++) out.push(await all.nth(i).isChecked()); return out; };
  const calculate = async () => {
    await page.locator('[data-blocking-field="attack-roll"]').fill('35');
    const defense = page.locator('[data-blocking-field="defense-roll"]');
    if (await defense.count()) await defense.fill('90');
    await page.getByRole('button', { name: 'Calculer', exact: true }).click();
    await page.locator('.workspace-resolution').getByText(/Blessures proposées|inclure la cible initiale|bande/).first().waitFor();
  };
  const proposal = async () => (await page.locator('.workspace-resolution').innerText()).match(/Troll : (\d+) Blessures proposées/)?.[1];
  const BLAST = 'Explosion : cibles dans le diamètre';

  // 1. Cochée d'office, la cible de l'attaque : la liste entière est visible sans ouvrir « autres… ».
  await load();
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);
  await group(BLAST).waitFor({ state: 'visible' });
  assert.equal(await page.locator('.workspace-resolution-drawer').isHidden(), true, 'le panneau « autres… » reste fermé');
  assert.equal(await group(BLAST).evaluate(el => Boolean(el.closest('.workspace-resolution-drawer'))), false, 'la liste n’est pas dans « autres… »');
  assert.deepEqual(await labels(BLAST), ['Troll (cible initiale)', 'Tireuse', 'Gobelin'], 'la cible en tête, puis tous les participants actifs');
  assert.deepEqual(await checked(BLAST), [true, false, false], 'la cible de l’attaque est précochée');
  await calculate();
  const automatic = await proposal();
  assert.ok(automatic, 'l’aperçu propose des Blessures sans rien cocher');
  assert.doesNotMatch(await page.locator('.workspace-resolution').innerText(), /cibles désignées par le MJ requises/);
  await page.screenshot({ path: `${shots}k1-apres.png` });

  // 2. Décocher la cible : l'outil redit ce qui manque, la liste reste à l'écran principal.
  await boxes(BLAST).nth(0).uncheck();
  await calculate();
  assert.match(await page.locator('.workspace-resolution').innerText(), /inclure la cible initiale/);
  await group(BLAST).waitFor({ state: 'visible' });
  assert.equal(await group(BLAST).evaluate(el => Boolean(el.closest('.workspace-resolution-drawer'))), false);
  assert.deepEqual(await checked(BLAST), [false, false, false]);
  // La recocher à la main donne les mêmes Blessures que la case précochée.
  await boxes(BLAST).nth(0).check();
  await calculate();
  assert.equal(await proposal(), automatic, 'mêmes Blessures en cochant à la main');

  // 3. Un autre choix du MJ, puis changer de cible : la case précochée suit la cible, le choix du MJ reste.
  await boxes(BLAST).nth(1).check();
  await group(BLAST).waitFor({ state: 'visible' });
  assert.deepEqual(await checked(BLAST), [true, true, false], 'la liste reste visible et garde la cible pendant qu’on coche');
  await page.locator('.workspace-resolution-row.is-target').getByRole('button', { name: /^Go/ }).first().click();
  await page.waitForFunction(() => /^Gobelin/.test(document.querySelector('[aria-label="Explosion : cibles dans le diamètre"] label')?.textContent?.trim() || ''));
  assert.deepEqual(await labels(BLAST), ['Gobelin (cible initiale)', 'Tireuse', 'Troll']);
  assert.deepEqual(await checked(BLAST), [true, true, false], 'Gobelin précoché, Tireuse gardée, Troll décoché');
  await page.locator('.workspace-resolution-row.is-target').getByRole('button', { name: /^T/ }).first().click();
  await page.waitForFunction(() => /^Troll/.test(document.querySelector('[aria-label="Explosion : cibles dans le diamètre"] label')?.textContent?.trim() || ''));
  assert.deepEqual(await checked(BLAST), [true, true, false], 'retour au Troll : Troll précoché, Tireuse gardée, Gobelin décoché');
  await boxes(BLAST).nth(1).uncheck();

  // 4. Application et ↶ : mêmes Blessures que l'aperçu.
  await calculate();
  assert.equal(await proposal(), automatic);
  await page.getByRole('button', { name: `Appliquer ${automatic} dégâts à Troll` }).click();
  await attendre(page, async expected => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return Store.listParticipants().find(row => row.id === 'troll').hp === expected; }, 30 - Number(automatic));
  await page.locator('#btn-undo').click();
  await attendre(page, async () => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return Store.listParticipants().find(row => row.id === 'troll').hp === 30; });
  assert.equal(await hp('troll'), 30, '↶ rend les PV');
  console.log('PASS 1 — Explosion : liste entière à l’écran principal, cible précochée, décochage signalé, changement de cible, application et ↶');

  // 5. Dispersion : même liste, cible précochée ; la bande de portée reste à choisir.
  await load();
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);
  await page.locator('[data-action-key="spray"], button:has-text("Tromblon")').first().click();
  const SPREAD = 'Dispersion : cibles choisies';
  await group(SPREAD).waitFor({ state: 'visible' });
  assert.equal(await group(SPREAD).evaluate(el => Boolean(el.closest('.workspace-resolution-drawer'))), false);
  assert.deepEqual(await labels(SPREAD), ['Troll (cible initiale)', 'Tireuse', 'Gobelin']);
  assert.deepEqual(await checked(SPREAD), [true, false, false]);
  await calculate();
  const text = await page.locator('.workspace-resolution').innerText();
  assert.match(text, /Dispersion : bande/, 'la bande de portée reste à choisir');
  assert.doesNotMatch(text, /Dispersion : (cibles désignées|inclure)/, 'la cible précochée suffit');
  console.log('PASS 2 — Dispersion : cible précochée, bande à choisir');
  assert.deepEqual(errors, []);
} catch (error) {
  await page?.screenshot({ path: `${shots}k1-echec.png` }).catch(() => {});
  throw error;
} finally { await browser.close(); server.close(); }
