// « Commencer le combat » avec une preuve d'initiative héritée d'un combat précédent (séance du MJ du 11/12/2026) :
// round 0, preuve présente, aucun combattant tiré. Avant la correction, le plateau s'ouvrait puis se refermait au même rendu,
// et le bouton ne faisait plus rien ; avant la 4.6.4, le combat démarrait sans d10.
// Lancement : timeout 120 node tests/initiative-commencer.browser.mjs
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const fighter = (id, name, kind, camp, I) => ({ id, name, kind, camp, zone: 'active', initiative: I, hp: 10, maxHp: 10, states: [], caracs: { I }, skills: [], talents: [], actions: [], extensions: { v5: {} } });
const state = {
  schemaVersion: 4, reserve: [], encounters: [], activeScene: null, suspendedScenes: [], persistentCharacters: [], log: [], diceLines: [],
  combat: { round: 0, currentActorId: null, order: ['pnj', 'pj'], orderMode: 'automatic', participants: [fighter('pnj', 'Champion', 'Créature', 'ennemi', 63), fighter('pj', 'Héroïne', 'PJ', 'pj', 58)] },
  extensions: { v5: { combatInitiativeInitialized: true, combatInitiativeResolution: { version: 1, order: ['ancien-combattant'], participants: [], tieGroups: [] }, orderRound: 4 } }
};

const { server, port } = await startStaticServer({ root });
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.stack || error.message));
  page.on('dialog', dialog => dialog.accept());
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  await expect(page.locator('#workspace-root')).toBeVisible();
  await page.locator('#file-input').setInputFiles({ name: 'seance.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) });
  await page.locator('#tab-combat').click();
  const banner = page.locator('#combat-banner');
  const start = banner.getByRole('button', { name: 'Commencer le combat' });
  await expect(start).toBeEnabled();
  await start.click();
  const board = page.locator('[data-zone="centre"] .workspace-initiative');
  await expect(board, 'le plateau reste ouvert : le PJ n’a pas d’initiative').toBeVisible();
  await expect(banner).toContainText('Pas encore commencé');
  const pjDie = board.locator('input[name="die:pj"]');
  await expect(pjDie, 'le d10 du PJ est demandé').toHaveValue('');
  await pjDie.fill('5');
  await start.click();
  await expect(banner).toContainText('Round 1');
  await expect(board).toBeHidden();
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('✔ initiative-commencer : le plateau s’ouvre, demande le d10 du PJ, puis le round 1 démarre');
} catch (error) {
  console.error('✖ initiative-commencer —', error.message);
  process.exitCode = 1;
} finally { await browser.close(); server.close(); }
