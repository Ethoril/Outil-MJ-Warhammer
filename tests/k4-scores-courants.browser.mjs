import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// K4 : après la Bénédiction de Bataille (+10 CC) et sous un malus (−10 Ag), la liste des défenses, la valeur de défense, le libellé
// du jet d'attaque et la barre d'actions montrent le score que le calcul prend ; le calcul compte la Bénédiction une seule fois.
// À lancer sous `timeout 120 node tests/k4-scores-courants.browser.mjs`.
const root = fileURLToPath(new URL('..', import.meta.url));
const server = createStaticServer({ root, headers: { 'Cache-Control': 'no-store' } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
  await blockExternalNetwork(context, server);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  const load = current => page.evaluate(async currentActorId => {
    const { Store } = await import('/js/main.js');
    await Store.ready;
    const base = { M: 4, CC: 30, CT: 30, F: 30, E: 30, I: 30, Ag: 30, Dex: 30, Int: 30, FM: 30, Soc: 30 };
    const tir = { id: 'tir', name: 'Tireuse', kind: 'PJ', camp: 'pj', zone: 'active', initiative: 60, hp: 12, maxHp: 12, caracs: { ...base, CC: 40, Ag: 20 },
      armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], traits: [], talents: [], equipment: [],
      skills: [{ id: 'skill-45_73_71_75_69_76_65-base', name: 'Esquive', carac: 'Ag', status: 'resolved', total: 50 }],
      actions: [{ id: 'sword', name: 'Épée', type: 'attack', attr: 'CC', base: 60, damage: 4 }, { id: 'parry', name: 'Parade', type: 'defense', attr: 'CC', base: 60 }],
      extensions: { v5: { baseCaracs: base, divineEffects: [{ id: 'bless', name: 'Bénédiction de Bataille', statModifiers: { CC: 10 } }], spellEffects: [{ id: 'malus', spellName: 'Malus', statModifiers: { Ag: -10 } }] } } };
    const troll = { id: 'troll', name: 'Troll', kind: 'PNJ', camp: 'ennemi', zone: 'active', initiative: 50, hp: 30, maxHp: 30, caracs: { ...base }, armor: { head: 0, body: 0, arms: 0, legs: 0 },
      states: [], traits: [], talents: [], equipment: [], skills: [], actions: [{ id: 'claw', name: 'Arme', type: 'attack', attr: 'CC', base: 45, damage: 6 }], extensions: { v5: {} } };
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1 } }, combat: { round: 1, currentActorId, order: ['tir', 'troll'], participants: [tir, troll] } });
  }, current);

  await load('troll');
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);
  const stat = page.locator('select[data-focus-key="defense-stat"]');
  await stat.waitFor();
  const options = (await stat.locator('option').allTextContents()).map(text => text.trim());
  for (const expected of ['CC · 40', 'Esquive · 40', 'Épée · 70', 'Parade · 70']) assert.ok(options.includes(expected), `${expected} absent : ${options.join(' | ')}`);
  assert.equal(await page.locator('.workspace-defense-base').inputValue(), '70', 'Parade choisie d’office : valeur 70');
  await page.locator('[data-blocking-field="attack-roll"]').fill('50');
  await page.locator('[data-blocking-field="defense-roll"]').fill('65');
  await page.getByRole('button', { name: 'Calculer', exact: true }).click();
  await page.getByText('Défense : Réussite · DR +1').waitFor();
  await stat.selectOption({ label: 'Esquive · 40' });
  assert.equal(await page.locator('.workspace-defense-base').inputValue(), '40', 'Esquive sous malus : 40');
  console.log('PASS 1 — défenses : Parade 70 et Esquive 40, le calcul prend 70 (65 → DR +1)');

  await load('tir');
  await page.locator('[data-blocking-field="attack-roll"]').waitFor();
  assert.match(await page.locator('.workspace-resolution').innerText(), /Attaque \(CC 70\)/);
  assert.match(await page.locator('.workspace-action-bar, [class*=action-bar]').first().innerText(), /CC 70 · dégâts 4/);
  console.log('PASS 2 — attaques : libellé du jet et barre d’actions à CC 70');
  assert.deepEqual(errors, []);
} finally { await browser.close(); server.close(); }
