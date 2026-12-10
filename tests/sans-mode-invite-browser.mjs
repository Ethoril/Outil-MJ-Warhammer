import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { MAP_LINK_CHANNEL } from '../js/core/map-link-protocol.js';
import { CONNEXION_REQUISE_FACTICE } from './helpers/compte-connecte.mjs';

// Plus de mode invité (10/12/2026) : sans compte, l'écran de connexion seul et aucun message vers la carte ;
// un compte lu ouvre l'outil et la liaison carte. Lancer sous `timeout 120`.
const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const server = createStaticServer({ root });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
const origin = `http://127.0.0.1:${server.address().port}`;
let failures = 0;
const check = async (name, fn) => { try { await fn(); console.log('ok  -', name); } catch (error) { failures++; console.log('FAIL -', name, '\n   ', error.message); } };

const STUBS = {
  deconnecte: `export const firebaseReady = () => true; export function initFirebaseSync(onConnected, onStatus, onDisconnected) { onStatus('signedOut'); onDisconnected(); }`,
  compteV3: `import { createSyncSession } from './sync-session.js';
    export const firebaseReady = () => true;
    export function initFirebaseSync(onConnected, onStatus) {
      onStatus('connected');
      const transport = { async read() { return null; }, async transaction() { return { status: 'aborted', root: null }; }, subscribe() { return () => {}; } };
      onConnected({ contextId: 'account:test', createSession: options => createSyncSession({ ...options, transport, contextId: 'account:test' }) });
    }`,
  sdkEnPanne: `export const firebaseReady = () => false; export function initFirebaseSync(onConnected, onStatus) { onStatus('sdkFailed'); }`
};

async function ouvrir(stub) {
  const context = await browser.newContext({ serviceWorkers: 'block', compteFactice: false });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await blockExternalNetwork(page, origin);
  await page.route('**/js/core/sync.js*', route => route.fulfill({ contentType: 'text/javascript', body: STUBS[stub] }));
  // Écoute du canal de la carte depuis le tout début de la page (même onglet, avant main.js).
  await page.addInitScript(canal => {
    window.__carte = [];
    new BroadcastChannel(canal).onmessage = event => window.__carte.push(event.data);
  }, MAP_LINK_CHANNEL);
  await page.goto(origin + '/index.html');
  return { context, page, errors };
}

try {
  await check('sans compte : écran de connexion seul, bouton Connexion Google, rien vers la carte', async () => {
    const { context, page, errors } = await ouvrir('deconnecte');
    await page.waitForFunction(() => !document.querySelector('#btn-google-login-screen')?.hidden);
    await page.waitForTimeout(1500);
    assert.equal(await page.locator('#login-screen').evaluate(n => n.style.display), 'flex');
    assert.equal(await page.locator('#app-content').evaluate(n => n.style.display), 'none');
    assert.match(await page.locator('#startup-status').textContent(), /Connectez-vous/);
    assert.deepEqual(await page.evaluate(() => window.__carte), []);
    assert.deepEqual(errors, []);
    await context.close();
  });
  await check('compte lu : l’outil s’ouvre et la liaison carte démarre', async () => {
    const { context, page, errors } = await ouvrir('compteV3');
    await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block', null, { timeout: 15000 });
    assert.equal(await page.locator('#login-screen').evaluate(n => n.style.display), 'none');
    await page.waitForFunction(() => window.__carte.some(m => m?.type === 'mj.hello'), null, { timeout: 5000 });
    assert.deepEqual(errors, []);
    await context.close();
  });
  await check('SDK en panne : rien de l’outil, bouton de nouvel essai', async () => {
    const { context, page } = await ouvrir('sdkEnPanne');
    await page.waitForFunction(() => !document.querySelector('#btn-startup-retry')?.hidden);
    assert.equal(await page.locator('#app-content').evaluate(n => n.style.display), 'none');
    assert.equal(await page.locator('#btn-google-login-screen').evaluate(n => n.hidden), true);
    await context.close();
  });
  for (const jeu of ['cthulhu', 'imperium', 'ombre']) {
    await check(`${jeu} sans compte : écran de connexion, interface non lancée, rien vers la carte`, async () => {
      const context = await browser.newContext({ serviceWorkers: 'block', compteFactice: false });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await blockExternalNetwork(page, origin);
      await page.addInitScript(canal => { window.__carte = []; new BroadcastChannel(canal).onmessage = event => window.__carte.push(event.data); }, MAP_LINK_CHANNEL);
      await page.goto(`${origin}/${jeu}/`);
      await page.waitForFunction(() => !document.querySelector('[data-connexion-google]')?.hidden, null, { timeout: 15000 });
      await page.waitForTimeout(1000);
      assert.equal(await page.locator('#ecran-connexion').isVisible(), true);
      assert.match(await page.locator('[data-connexion-statut]').textContent(), /Connectez-vous/);
      assert.equal(await page.evaluate(() => document.body.dataset.pret ?? null), null, 'l’interface ne démarre pas');
      assert.deepEqual(await page.evaluate(() => window.__carte), []);
      assert.deepEqual(errors, []);
      await context.close();
    });
    await check(`${jeu} avec compte : l’écran s’efface et l’interface démarre`, async () => {
      const context = await browser.newContext({ serviceWorkers: 'block' });
      const page = await context.newPage();
      await blockExternalNetwork(page, origin);
      await page.route('**/js/core/connexion-requise.js*', route => route.fulfill({ contentType: 'text/javascript', body: CONNEXION_REQUISE_FACTICE }));
      await page.goto(`${origin}/${jeu}/`);
      await page.waitForFunction(() => document.body.dataset.pret === '1', null, { timeout: 15000 });
      assert.equal(await page.locator('#ecran-connexion').isVisible(), false);
      await context.close();
    });
  }
} finally {
  await browser.close();
  server.close();
}
if (failures) { console.log(`${failures} échec(s)`); process.exit(1); }
