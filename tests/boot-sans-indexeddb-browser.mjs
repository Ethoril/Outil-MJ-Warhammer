/**
 * Démarrage quand le navigateur interdit IndexedDB (recette globale du 06/12/2026, MJ-02.1, R-06 / BOOT-02) :
 * certains navigateurs lèvent une SecurityError dès la lecture de `window.indexedDB` (cookies bloqués, profil
 * restreint). L'outil doit démarrer quand même, en mode local sans persistance, et ne jamais afficher « L’outil n’a
 * pas pu démarrer ». Les pages Cthulhu, Imperium et L'Ombre doivent démarrer de même, en « Sans sauvegarde » (4.5.1).
 * Test écrit avant la correction (Claude). À lancer sous `timeout 120`.
 */
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const server = createStaticServer({ root });
let browser;
try {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  browser = await launchBrowser();
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, origin);
  await context.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      configurable: true,
      get() { throw new DOMException('Stockage IndexedDB bloqué pour le test', 'SecurityError'); }
    });
  });
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(origin);
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block', null, { timeout: 15000 });
  const statut = await page.locator('body').innerText();
  assert.ok(!statut.includes('n’a pas pu démarrer'), 'écran d’échec du démarrage affiché');
  assert.deepEqual(erreurs, []);
  // Les trois autres jeux (suite de 4.4.1) : la page se monte et passe en « Sans sauvegarde ».
  for (const jeu of ['cthulhu', 'imperium', 'ombre']) {
    const pageJeu = await context.newPage();
    const erreursJeu = [];
    pageJeu.on('pageerror', e => erreursJeu.push(e.message));
    await pageJeu.goto(`${origin}/${jeu}/`);
    try {
      await pageJeu.waitForFunction(() => document.body.dataset.pret === '1', null, { timeout: 15000 });
    } catch { throw new Error(`${jeu} : la page ne démarre pas (${erreursJeu.join(' | ') || 'aucune erreur de page'})`); }
    assert.deepEqual(erreursJeu, [], `${jeu} : erreurs de page`);
    const statutJeu = await pageJeu.locator('#statut-sauvegarde').innerText();
    assert.match(statutJeu, /Sans sauvegarde : IndexedDB indisponible/, `${jeu} : statut « ${statutJeu} »`);
    await pageJeu.close();
  }
  await context.close();
  console.log('PASS — démarrage sans IndexedDB (SecurityError à la lecture), Warhammer, Cthulhu, Imperium et L’Ombre');
} catch (erreur) {
  console.log(`FAIL — démarrage sans IndexedDB : ${erreur.message.split('\n').slice(0, 3).join(' ')}`);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
}
