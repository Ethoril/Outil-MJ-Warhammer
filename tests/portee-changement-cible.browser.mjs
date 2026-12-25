import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// Recette du 25/12/2026, B4 et E2 :
// - la bande de portée écrite par la carte pour une cible ne suit pas une autre cible : le Troll à 15 m se tire à portée Courte
//   (V5 p. 302 : bout portant à 4 m au plus), même après avoir visé un Gobelin à 3 m ; une bande choisie par le MJ reste ;
// - « Ajouter » sans profil choisi dit quoi faire, sans erreur dans la console.
// À lancer sous `timeout 120 node tests/portee-changement-cible.browser.mjs`.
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
  page.on('console', message => { if (message.type() === 'error' && /TypeError/.test(message.text())) errors.push(message.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  await page.evaluate(async () => {
    const { Store } = await import('/js/main.js');
    await Store.ready;
    const { setMapDistanceProvider } = await import('/js/ui/resolution-panel.js');
    const metres = { troll: 15, gob: 3 };
    setMapDistanceProvider((actor, target) => Promise.resolve({ ok: true, meters: metres[target.id] }));
    const arc = { id: 'arc', kind: 'weapon', name: 'Arc (2M)', category: 'Arc', damage: 'BF+4', range: '50', keywords: [], locations: [] };
    const fighter = (id, name, camp, initiative, extra = {}) => ({ id, name, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative, hp: 30, maxHp: 30,
      caracs: { CC: 30, CT: 60, F: 30, E: 30, I: 30, Ag: 30, Dex: 30, Int: 30, FM: 30, Soc: 30, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 },
      states: [], traits: [], equipment: [], talents: [], skills: [], actions: [], extensions: { v5: {} }, ...extra });
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1 } },
      combat: { round: 1, currentActorId: 'tir', order: ['tir', 'gob', 'troll'], participants: [
        fighter('tir', 'Tireuse', 'pj', 60, { equipment: [arc], actions: [{ id: 'arc', name: 'Arc (2M)', type: 'attack', attr: 'CT', base: 60, damageFormula: 'BF+4', extensions: { fiche: { equipmentId: 'arc' }, v5: { kind: 'ranged' } } }] }),
        fighter('gob', 'Gobelin', 'ennemi', 50), fighter('troll', 'Troll', 'ennemi', 30)] } });
  });
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);
  const target = name => page.locator('.workspace-resolution-row.is-target').getByRole('button', { name }).first().click();
  const attend = async (motif, quoi) => {
    try { await page.waitForFunction(source => new RegExp(source).test(document.querySelector('.workspace-resolution')?.innerText || ''), motif, { timeout: 3000 }); }
    catch { assert.fail(`${quoi} : « ${motif} » absent de\n${await page.locator('.workspace-resolution').innerText()}`); }
  };
  await target(/^Go/);
  await attend('Bout portant · 3 m · carte', 'Gobelin à 3 m');
  await target(/^Tr/);
  await attend('Courte · 15 m · carte', 'Troll à 15 m');
  await target(/^Go/);
  await attend('Bout portant · 3 m · carte', 'retour au Gobelin');
  await target(/^Tr/);
  await attend('Courte · 15 m · carte', 'retour au Troll');
  await page.locator('[data-blocking-field="attack-roll"]').fill('35');
  await page.getByRole('button', { name: 'Calculer', exact: true }).click();
  await attend('PV 30 → [0-9]+', 'aperçu du Troll');
  const blessures = async () => 30 - Number((await page.locator('.workspace-resolution').innerText()).match(/PV 30 → ([0-9]+)/)?.[1]);
  const troll = await blessures();
  await target(/^Go/);
  await attend('Bout portant · 3 m · carte', 'Gobelin');
  await page.locator('[data-blocking-field="attack-roll"]').fill('35');
  await page.getByRole('button', { name: 'Calculer', exact: true }).click();
  await attend('PV 30 → [0-9]+', 'aperçu du Gobelin');
  assert.equal(await blessures(), troll + 1, 'bout portant +2 DR, Courte +1 DR (V5 p. 166)');
  await page.getByRole('button', { name: 'Comparer les cibles', exact: true }).click();
  const comparaison = page.locator('.workspace-comparison');
  await comparaison.waitFor();
  const lu = await comparaison.innerText();
  const pv = nom => Number(lu.split(/[
]+/).find(ligne => ligne.startsWith(nom))?.match(/PV 30 → ([0-9]+)/)?.[1]);
  assert.deepEqual([pv('Gobelin'), pv('Troll')], [30 - troll - 1, 30 - troll], `chaque cible comparée à sa propre distance : ${lu}`);
  console.log('PASS 1 — la portée mesurée suit la cible');

  await page.getByRole('tab', { name: 'Préparer', exact: true }).click();
  await page.getByRole('button', { name: 'Nouvelle rencontre' }).first().click();
  const add = page.locator('.encounter-add-entry');
  await add.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await page.locator('.prepare-view [role=alert]', { hasText: 'Choisissez un profil à ajouter.' }).waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS 2 — « Ajouter » sans profil : message, aucune erreur dans la console');
} finally { await browser.close(); server.close(); }
