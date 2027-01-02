/** Independent receipt: a blocked module must be visible and leave native IDB intact.
 * No OAuth login, private fiche access, or Firebase writes are performed.
 * Upgrade uses actual committed 3.12.0 files and real service workers.
 */
import assert from 'node:assert/strict';
import { APP_VERSION } from '../js/version.js';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork } from './helpers/static-server.mjs';
import { SYNC_COMPTE_FACTICE } from './helpers/compte-connecte.mjs';
const currentCache = `wfrp-cache-v${APP_VERSION}`;
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, mkdirSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attendre } from './helpers/attendre.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'tmp/startup-receipt');
mkdirSync(output, { recursive: true });
const previousRevision = process.env.STARTUP_PREVIOUS_REVISION || '682d0af';
// Échoue tout de suite, en français, si la révision de référence est introuvable (clone superficiel, GIT_DIR erroné…).
function exigerRevision(revision, fichier) {
  try { execFileSync('git', ['cat-file', '-e', revision + ':' + fichier], { cwd: root, stdio: 'ignore' }); }
  catch { throw new Error(`Révision de référence introuvable : « git show ${revision}:${fichier} » échoue (clone superficiel, historique absent ou GIT_DIR erroné). Donnez une révision présente avec STARTUP_PREVIOUS_REVISION.`); }
}
exigerRevision(previousRevision, 'index.html');
let servePrevious = false;
const previousAssets = new Map();
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const basePath = '/Outil-MJ-Warhammer/';
// Le service worker charge lui-même ses ressources. Servir aussi le compte fictif
// au précache, pour ne jamais charger un adaptateur distant lors des reprises.
const syncEssai = `${SYNC_COMPTE_FACTICE}
  document.documentElement.dataset.adaptateurEssai = 'pret';`;
const server = createServer((req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    assert.ok(pathname.startsWith(basePath));
    const relative = pathname.slice(basePath.length) || 'index.html';
    assert.ok(!relative.includes('..'));
    let content;
    if (relative === 'js/core/sync.js') content = syncEssai;
    else if (servePrevious) {
      if (!previousAssets.has(relative)) previousAssets.set(relative, execFileSync('git', ['show', previousRevision + ':' + relative], { cwd: root, maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }));
      content = previousAssets.get(relative);
    } else {
      const path = resolve(root, relative);
      assert.ok(path.startsWith(resolve(root) + sep) && statSync(path).isFile());
      content = readFileSync(path);
    }
    res.writeHead(200, { 'Content-Type': types[extname(relative)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(content);
  } catch { res.writeHead(404); res.end('Resource unavailable'); }
});
const legacyFilter = ['*/js/ui/log-view.js'];
async function configureFilter(context, page, extra = []) {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setBlockedURLs', { urls: [...legacyFilter, ...extra] });
  return cdp;
}
async function ready(page) {
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block', null, { timeout: 20000 });
  await page.waitForFunction(() => document.documentElement.dataset.adaptateurEssai === 'pret', null, { timeout: 15000 });
}
async function readDurable(page) {
  return page.evaluate(async () => {
    const { createPersistence } = await import('./js/core/persistence.js');
    const persistence = createPersistence({ contextId: 'guest' });
    const state = await persistence.load(); persistence.close(); return state;
  });
}
async function seed(page, id) {
  return page.evaluate(async id => {
    const { Store } = await import('./js/main.js'); await Store.ready;
    await Store.addProfile({ id, name: 'Recette démarrage', kind: 'PJ', hp: 14, maxHp: 14, notes: 'Notes locales à conserver', diceLines: [{ id: id + '-local', note: 'Action locale', type: 'skill', base: 32, mod: -10 }], extensions: { futureLocal: { retained: true } } });
    await Store.whenIdle(); return Store.getProfile(id);
  }, id);
}
async function profile(page, id) {
  return page.evaluate(async id => { const { Store } = await import('./js/main.js'); await Store.ready; return Store.getProfile(id); }, id);
}
async function bounded(promise,label,timeout=20000){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Recette démarrage : attente bornée — '+label)),timeout);})]);}finally{clearTimeout(timer);}}
let browser;
try {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const url = 'http://127.0.0.1:' + server.address().port + basePath;
  browser = await launchBrowser();

  const fresh = await browser.newContext({ serviceWorkers: 'block', compteFactice: false }); // fourni par le serveur local
  await blockExternalNetwork(fresh, url);
  const page = await fresh.newPage(), errors = [], failed = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => failed.push({ url: request.url(), reason: request.failure()?.errorText }));
  const cdp = await configureFilter(fresh, page);
  await page.goto(url, { waitUntil: 'domcontentloaded' }); await ready(page);
  assert.deepEqual(errors, []);
  assert.equal(failed.some(item => new URL(item.url).pathname.endsWith('/log-view.js')), false, 'renamed entry no longer requests the blocked filename');
  const seeded = await seed(page, 'startup-preserved');
  const before = await readDurable(page);
  await cdp.send('Network.setBlockedURLs', { urls: [...legacyFilter, '*/js/core/dice.js'] });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#startup-status[role=alert]').waitFor({ state: 'visible', timeout: 15000 });
  assert.match(await page.locator('#startup-status').innerText(), /n’a pas pu démarrer/);
  assert.equal(await page.locator('#btn-startup-retry').isVisible(), true);
  assert.ok(failed.some(item => item.url.endsWith('/js/core/dice.js') && /BLOCKED_BY_CLIENT|inspector/.test(item.reason)), JSON.stringify(failed));
  assert.deepEqual(await readDurable(page), before, 'interrupted import does not rewrite state, session, notes, or local actions');
  await page.screenshot({ path: resolve(output, 'blocked-module-message.png'), fullPage: true });
  await cdp.send('Network.setBlockedURLs', { urls: legacyFilter });
  await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded' }), page.locator('#btn-startup-retry').click()]);
  await ready(page);
  assert.deepEqual(await profile(page, 'startup-preserved'), seeded);
  assert.deepEqual(await readDurable(page), before, 'retry restores the identical durable state');
  await page.screenshot({ path: resolve(output, 'recovered-filter-active.png'), fullPage: true });
  await fresh.close();
  console.log('Démarrage : ancien nom bloqué sans effet, autre import bloqué avec alerte, réessai fonctionnel, IndexedDB inchangée.');

  servePrevious = true;
  const upgrade = await browser.newContext({ serviceWorkers: 'allow', compteFactice: false });
  await blockExternalNetwork(upgrade, url);
  const oldPage = await upgrade.newPage();
  console.log('PWA : chargement du vrai cache 3.12.0');
  await oldPage.goto(url, { waitUntil: 'domcontentloaded' }); await ready(oldPage);
  await oldPage.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 20000 });
  console.log('PWA : ancien contrôleur actif, enregistrement du profil');
  const oldProfile = await bounded(seed(oldPage, 'upgrade-preserved'),'profil ancien');
  const oldState = await bounded(readDurable(oldPage),'IndexedDB ancienne');
  await configureFilter(upgrade, oldPage);
  await oldPage.reload({ waitUntil: 'domcontentloaded' });
  await oldPage.waitForTimeout(500);
  assert.equal(await oldPage.locator('#login-screen').evaluate(node => node.style.display), 'flex', 'confirmed 3.12.0 symptom with real cached SW');
  assert.equal(await oldPage.locator('html').getAttribute('data-adaptateur-essai'), null);
  assert.deepEqual(await readDurable(oldPage), oldState);
  servePrevious = false;
  console.log(`PWA : demande de mise à jour ${APP_VERSION}`);
  await bounded(oldPage.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update()),'mise à jour du Service Worker');
  await attendre(oldPage, async () => !!(await navigator.serviceWorker.getRegistration())?.waiting, undefined, { delai: 30000 });
  console.log('PWA : nouveau worker en attente, fermeture du dernier ancien onglet');
  await bounded(oldPage.close(),'fermeture ancienne page');
  let activated = false;
  for (let attempt = 0; attempt < 200 && !activated; attempt += 1) {
    for (const worker of upgrade.serviceWorkers()) {
      try { const names = await bounded(worker.evaluate(() => caches.keys()),'sonde du worker en activation',500); activated = names.includes(currentCache) && !names.includes('wfrp-cache-v3.12.0'); } catch { /* old worker can terminate during activation */ }
      if (activated) break;
    }
    if (!activated) await new Promise(done => setTimeout(done, 50));
  }
  assert.ok(activated, 'replacement activates after last old controlled page closes');
  console.log('PWA : nouveau cache actif, rechargement natif');
  const newPage = await upgrade.newPage(); await configureFilter(upgrade, newPage);
  await newPage.goto(url, { waitUntil: 'domcontentloaded' }); await ready(newPage);
  await attendre(newPage, async current => {
    const names = await caches.keys();
    return names.includes(current) && !names.includes('wfrp-cache-v3.12.0');
  }, currentCache, { delai: 20000 });
  assert.deepEqual(await profile(newPage, 'upgrade-preserved'), oldProfile);
  assert.deepEqual(await readDurable(newPage), oldState, 'worker upgrade preserves the native IDB envelope');
  await newPage.screenshot({ path: resolve(output, `upgrade312-to${APP_VERSION}.png`), fullPage: true });
  await upgrade.close();
  console.log(`Upgrade réel 3.12.0 → ${APP_VERSION} : symptôme ancien reproduit, filtre maintenu, fermeture du dernier onglet, nouveau cache actif, profil et état local identiques.`);
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(done => server.close(done));
}





