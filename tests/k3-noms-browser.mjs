import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// K3 : dans l'application réelle, le panneau « Brisé · fuite obligatoire » nomme le combattant dont c'est le Tour (son nom dans la
// rencontre), et la liste des projectiles fichés nomme le projectile, jamais un identifiant.
// À lancer sous `timeout 120 node tests/k3-noms-browser.mjs`.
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
  await page.evaluate(async () => {
    const { Store } = await import('/js/main.js');
    await Store.ready;
    const fighter = (id, name, initiative, extra = {}) => ({ id, name, kind: 'PJ', camp: 'pj', zone: 'active', initiative, hp: 12, maxHp: 12,
      caracs: { CC: 30, CT: 30, F: 30, E: 30, I: 30, Ag: 30, Dex: 30, Int: 30, FM: 30, Soc: 30, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 },
      states: [], traits: [], equipment: [], talents: [], skills: [], actions: [], extensions: { v5: {} }, ...extra });
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1 } },
      combat: { round: 2, currentActorId: 'p-91bd04', order: ['p-91bd04', 'p-7f3a9c', 'p-gob'], participants: [
        fighter('p-91bd04', 'Tireuse renommée', 60),
        fighter('p-gob', 'Gobelin', 20, { kind: 'PNJ', camp: 'ennemi' }),
        fighter('p-7f3a9c', 'Recette Mage', 50, { states: [{ id: 'b', key: 'brise', name: 'Brisé', level: 2 }],
          extensions: { v5: { lodgedProjectiles: [{ id: 'proj-1', participantId: 'p-7f3a9c', ammunitionId: 'generic:eq-arc-77:fleche', ammunitionType: 'fleche', removal: 'heal-test', healTestModifier: 0 }] } } })] } });
  });
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);
  const broken = page.locator('[data-broken-escape-actor="p-7f3a9c"]');
  await broken.waitFor({ state: 'visible' });
  const text = await broken.innerText();
  assert.match(text, /Le Tour actuel appartient à Tireuse renommée\./);
  assert.doesNotMatch(text, /p-91bd04/);
  const lodged = page.locator('.workspace-impaled-projectiles');
  await lodged.waitFor({ state: 'visible' });
  const lodgedText = await lodged.innerText();
  assert.match(lodgedText, /Recette Mage · Flèche · Test de Guérison requis/);
  assert.doesNotMatch(lodgedText, /generic:|eq-arc-77/);
  assert.deepEqual(errors, []);
  console.log('k3-noms-browser: OK');
} finally { await browser.close(); server.close(); }
