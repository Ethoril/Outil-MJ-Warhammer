// Recharge et Tests saisis à la main (David, 26/12/2026) : case de dé et bouton « Lancer » dans l'écran de jeu réel, avec le vrai Store.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { server, port } = await startStaticServer({ root });
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } }); await blockExternalNetwork(context, port);
  const page = await context.newPage(); page.setDefaultTimeout(8000); const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${port}/blank`); await page.setContent('<main><div id="mount"></div></main>');
  await page.addStyleTag({ path: join(root, 'MJ.css') }); await page.addStyleTag({ path: join(root, 'js/ui/workspace.css') });
  await page.evaluate(async () => {
    const { createStore } = await import('/js/core/store.js'), { initWorkspaceView } = await import('/js/ui/workspace-view.js');
    const store = createStore({ storage: null }); await store.ready;
    const common = { zone: 'active', hp: 20, maxHp: 20, caracs: { CC: 50, CT: 40, F: 40, E: 40, I: 40, Ag: 40, Dex: 40, FM: 40, Soc: 30 }, states: [], armor: {}, extensions: { v5: {} } };
    const arb = { id: 'arb', kind: 'weapon', name: 'Arbalète', category: 'Arbalète', damage: '+9', range: '60', keywords: [{ id: 'recharge', parameter: '2' }],
      extensions: { v5: { reloadState: { revision: 1, repeaterRating: 0, salvoRating: 0, salvoReloadMode: 'none', shotsRemaining: 0, reloadSuccesses: 2, accumulatedSuccesses: 0, reloading: false, requiresReload: true } } } };
    const coup = { id: 'coup', type: 'attack', note: 'Épée', name: 'Épée', attr: 'CC', base: 50, damage: 6, qualities: [] };
    const a = { ...common, id: 'a', name: 'Tireur', kind: 'PJ', camp: 'pj', initiative: 50, actions: [coup], equipment: [arb], skills: [{ id: 's', name: 'Projectiles (Arbalète)', group: 'Projectiles', specialization: 'Arbalète', total: 55, advances: 15 }],
      extensions: { v5: { criticalAftermath: [{ id: 'doigt', effectName: 'Doigt tranché', sequela: { durableEffects: [{ kind: 'amputation', part: 'finger', difficultySL: 2 }] } }] } } };
    const b = { ...common, id: 'b', name: 'Cible', kind: 'PNJ', camp: 'ennemi', initiative: 40, actions: [], equipment: [], skills: [{ name: 'Calme', total: 45 }],
      extensions: { v5: { damageReductions: [{ amount: 2, filter: null, calmTest: true, spellName: 'Réduction' }] } } };
    await store.loadFromJSON({ schemaVersion: 3, reserve: [], log: [], diceLines: [], extensions: { v5: { combatId: 'lancer', turnIndex: 1 } }, combat: { round: 1, currentActorId: 'a', order: ['a', 'b'], participants: [a, b] } });
    window.__store = store;
    window.__view = initWorkspaceView({ Store: store, mount: document.querySelector('#mount'), showNavigation: false, actions: { renderRules() {}, renderLog() {}, applyResolution: preview => store.applyResolution(preview) } });
    window.__view.setSpace('play');
    window.__view.openResolution({ ...coup, participantId: 'a', targetId: 'b' });
  });
  const reloadState = () => page.evaluate(() => window.__store.listParticipants().find(row => row.id === 'a').equipment[0].extensions.v5.reloadState);
  await page.locator('.workspace-sheet-actor [data-sheet-menu-button]').click();
  await page.getByRole('menuitem', { name: 'Fiche complète' }).click();
  const chip = page.locator('.workspace-fullsheet details.workspace-equipment-chip > summary', { hasText: 'Rechargement' });
  const panel = page.locator('.workspace-weapon-reload');
  const openChip = async () => { if (!await chip.evaluate(el => el.parentElement.open)) await chip.click(); };
  await openChip();
  await panel.getByRole('button', { name: 'Commencer la recharge' }).click();
  await openChip();
  const die = panel.getByLabel('d100 du Test de recharge — Arbalète');
  assert.equal(await panel.locator('select').count(), 0, 'plus de réussite ni d’échec à choisir à la main');
  assert.match(await panel.innerText(), /Projectiles \(Arbalète\) 55/);
  await panel.getByRole('button', { name: 'Lancer (d100)' }).click();
  assert.match(await panel.locator('.workspace-test-roll-outcome').innerText(), /^(Réussi|Raté), .* contre 55/);
  await die.fill('41'); await die.press('Tab');
  assert.match(await panel.locator('.workspace-test-roll-outcome').innerText(), /Réussi, \+1 DR · 41 contre 55/);
  if (process.env.CAPTURE) await panel.screenshot({ path: process.env.CAPTURE });
  await panel.getByRole('button', { name: 'Enregistrer le Test' }).click();
  await page.waitForFunction(() => window.__store.listParticipants().find(row => row.id === 'a').equipment[0].extensions.v5.reloadState.accumulatedSuccesses === 1);
  await openChip();
  assert.match(await panel.innerText(), /recharge 1\/2 DR/);
  assert.equal(await die.inputValue(), '', 'le jet enregistré ne sert pas au Test suivant');
  await die.fill('10'); await die.press('Tab');
  await panel.getByRole('button', { name: 'Enregistrer le Test' }).click();
  assert.match(await panel.locator('.workspace-error').innerText(), /Action a déjà été dépensée/);
  assert.equal((await reloadState()).accumulatedSuccesses, 1);
  await page.locator('.workspace-fullsheet').getByRole('button', { name: 'Fermer' }).click();

  // Calme contre une attaque : le d100 remplit la liste et les DR ; un choix à la main remplace le jet.
  const drawer = page.locator('.workspace-resolution-drawer');
  if (await drawer.isHidden()) await page.locator('[data-circumstances-toggle]').click();
  const more = drawer.locator('.workspace-circumstances-more');
  if (await more.count() && !await more.evaluate(el => el.open)) await more.locator(':scope > summary').click();
  const calm = page.getByLabel('d100 du Test de Calme contre cette attaque');
  for (const details of await page.locator('.workspace-resolution details:has([data-focus-key="test-roll-reductionCalm-roll"])').all()) if (!await details.evaluate(el => el.open)) await details.locator(':scope > summary').click();
  await calm.fill('21'); await calm.press('Tab');
  const answer = page.locator('select[aria-label="Test de Calme contre cette attaque"]');
  assert.equal(await answer.inputValue(), 'pass');
  assert.equal(await page.getByLabel('DR du Test de Calme').inputValue(), '2');
  assert.equal(await calm.inputValue(), '21');
  await answer.selectOption('fail');
  assert.equal(await calm.inputValue(), '', 'l’issue saisie à la main remplace le jet');

  // Choc d'amputation : le d100 remplit réussite et DR, et l'issue s'enregistre.
  const shock = page.locator('.workspace-amputation-followup');
  const roll = shock.getByLabel('d100 du Test de Résistance : Tireur');
  await roll.evaluate(input => { input.value = '20'; input.dispatchEvent(new Event('change', { bubbles: true })); });
  assert.deepEqual(await shock.locator('select').evaluateAll(list => list.map(el => el.value)), ['true', 'success']);
  assert.equal(await shock.getByLabel('DR du Test de Résistance : Tireur', { exact: true }).inputValue(), '4', '40 contre 20, difficulté +2 DR');
  assert.equal(await shock.getByRole('button', { name: 'Lancer (d100)', includeHidden: true }).count(), 1);
  await shock.getByRole('button', { name: 'Enregistrer le choc', includeHidden: true }).evaluate(el => el.click());
  await page.waitForFunction(() => { const row = window.__store.listParticipants().find(p => p.id === 'a').extensions.v5.criticalAftermath[0]; return row.amputationShock || row.amputationShocks?.length; });

  // Vortex (Force Mentale +2) et Apothéose (Sociabilité) : les mêmes cases, dans les options du sort.
  const magic = await page.evaluate(async () => {
    const { renderSpellOptions } = await import('/js/ui/v5-spell-options.js'), { renderV5MagicContext } = await import('/js/ui/resolution-panel/magic.js');
    const { getAllSpellContracts } = await import('/js/core/v5-spell-contracts.js');
    const actor = window.__store.listParticipants().find(row => row.id === 'a'), out = {};
    const run = (render, label, roll) => { const patches = [], box = document.createElement('div'); box.append(...[render({ select: patch => patches.push(patch), input() {} })].flat().filter(Boolean));
      const input = box.querySelector(`input[aria-label="${label}"]`); if (!input) return `champ absent : ${label}`;
      input.value = String(roll); input.dispatchEvent(new Event('change')); return patches.at(-1); };
    out.apotheose = [20, 80].map(roll => run(handlers => renderSpellOptions({ actor, participants: [actor], contract: { effects: { special: 'apotheose' } }, draft: { magicApoCritical: true }, handlers, targetIds: ['a'] }), 'd100 du Test de Sociabilité (Apothéose)', roll));
    const spell = [...Object.values(getAllSpellContracts())].find(row => (row.isVortex || row.effects?.type === 'vortex') && !row.effects?.vortexMovementOnly) || null;
    out.spell = spell?.name || null;
    out.vortex = [35, 80].map(roll => run(handlers => renderV5MagicContext({ actor, participants: [actor], target: actor, type: 'cast', draft: { magicSpellId: spell?.id }, handlers }), 'd100 du Test de Force Mentale du Vortex', roll));
    return out;
  });
  assert.deepEqual(magic.apotheose.map(row => row.magicApoCriticalTest), [true, false], JSON.stringify(magic));
  assert.deepEqual(magic.vortex.map(row => row.magicVortexWillpower), ['success', 'failure'], JSON.stringify(magic));
  assert.deepEqual(errors, []);
  console.log('Recharge et « Lancer » : tous les cas passent');
} finally { await browser.close(); server.close(); }
