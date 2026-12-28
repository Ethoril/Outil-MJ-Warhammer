// Écran Préparer de Cthulhu (docs/specs/refonte-cthulhu/spec.md, CA8) : rien ne défile à 1440 × 800 hors des listes et du corps des
// formulaires ; recherche, filtres, rencontre à composer. À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { contrastes } from './helpers/contraste.mjs';
import { ajouterProfil } from '../cthulhu/profils.js';
import { reserveDeDepart } from '../cthulhu/donnees-depart.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../cthulhu/seance.js';

const root = fileURLToPath(new URL('..', import.meta.url));
let reserve = reserveDeDepart();
// Mêmes investigateurs que tests/cthulhu-rencontre.browser.mjs.
reserve = ajouterProfil(reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70, competences: { 'Corps à corps': 45, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38' });
const { origin, close } = await startStaticServer({ root });
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 800 }, serviceWorkers: 'block' });
  await blockExternalNetwork(context, origin);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(`${origin}/cthulhu/`);
  await page.locator('body[data-pret="1"]').waitFor();
  await page.locator('#fichier-import').setInputFiles({ name: 'reserve.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'cthulhu', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve, rencontre: null } })) });
  await page.locator('tr[data-profil="hale"]').waitFor();
  const defauts = [];
  if (process.env.THEME) await page.evaluate(t => { document.documentElement.dataset.theme = t; }, process.env.THEME);
  const mesurer = async etape => {
    const trouve = await page.evaluate(() => {
      const doc = document.documentElement, out = [];
      if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth}×${doc.scrollHeight}`);
      for (const el of document.querySelectorAll('main, #panneau-preparer, #panneau-preparer .colonne, #panneau-preparer .carte, #panneau-preparer .formulaire, #panneau-preparer .defile')) {
        if (!el.getClientRects().length) continue;
        const b = el.getBoundingClientRect();
        const haut = !el.matches('.defile') && el.scrollHeight > el.clientHeight + 1;
        if (haut || el.scrollWidth > el.clientWidth + 1 || b.bottom > innerHeight || b.right > innerWidth) out.push(`${el.className || el.localName} ${el.scrollWidth}×${el.scrollHeight} pour ${el.clientWidth}×${el.clientHeight}`);
        if (el.matches('.defile') && el.clientHeight < 200) out.push(`liste écrasée : ${el.clientHeight} px`);
      }
      return out;
    });
    defauts.push(...trouve.map(t => `${etape} : ${t}`));
    for (const theme of ['dark', 'light']) defauts.push(...(await contrastes(page, theme)).map(t => `${etape} : ${t}`));
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${etape}.png` });
  };
  const vus = liste => page.locator(`[data-liste="${liste}"] [data-cherche]:visible`);
  await mesurer('preparer');

  // Recherche sans accents ni casse, filtre par genre, groupes vides cachés, compte affiché.
  const total = await vus('profils').count();
  await page.locator('[data-filtre-texte="profils"]').fill('GOULE');
  assert.ok(await page.locator('tr[data-profil="goule"]').isVisible());
  assert.ok(await vus('profils').count() < total);
  assert.equal(await page.locator('[data-liste="profils"] tr.groupe:visible').count(), 1);
  assert.match(await page.locator('[data-filtre-compte="profils"]').textContent(), new RegExp(`^\\d+ sur ${total}$`));
  await page.locator('[data-filtre-texte="profils"]').fill('');
  await page.locator('[data-filtre-genre="profils"][data-valeur="PJ"]').click();
  assert.equal(await vus('profils').count(), 1);
  await page.locator('[data-filtre-genre="profils"][data-valeur=""]').click();
  await page.locator('[data-filtre-texte="armes"]').fill('melee introuvable');
  assert.equal(await vus('armes').count(), 0);
  assert.equal(await page.locator('[data-filtre-compte="armes"]').textContent(), 'aucun résultat');
  await page.locator('[data-filtre-texte="armes"]').fill('thompson');
  assert.ok(await vus('armes').count() >= 1);

  // La rencontre se remplit et se vide sans quitter l'écran ; un choix caché par le filtre reste listé.
  await page.locator('[data-compo="hale"]').check();
  await page.locator('input[data-compo="goule"]').fill('2');
  await page.locator('[data-cachee="goule"]').check();
  await page.locator('[data-filtre-genre="profils"][data-valeur="PJ"]').click();
  assert.deepEqual((await page.locator('.choisi').allTextContents()).map(t => t.replace(/\s+/g, ' ').replace(' ×', '').trim()).sort(), ['2 Goule cachée ×', 'Margaret Hale'].sort());
  await page.locator('[data-retirer-compo="goule"]').click();
  assert.equal(await page.locator('.choisi').count(), 1);
  await page.locator('[data-filtre-genre="profils"][data-valeur=""]').click();
  assert.equal(await page.locator('input[data-compo="goule"]').inputValue(), '0');
  await page.locator('input[data-compo="goule"]').fill('2');

  // Formulaires : le corps défile, « Enregistrer » reste visible ; la liste garde sa place et le filtre survit au rendu.
  await page.locator('[data-liste="profils"]').evaluate(el => { el.scrollTop = 300; });
  await page.locator('[data-action="modifier-profil"]:visible').nth(5).click();
  assert.ok(await page.locator('[data-liste="profils"]').evaluate(el => el.scrollTop) > 0);
  await mesurer('form-profil');
  assert.ok((await page.locator('#form-profil [type=submit]').boundingBox()).y < 800);
  await page.locator('#form-profil [data-action="fermer-formulaire"]').click();
  assert.equal(await page.locator('[data-filtre-texte="armes"]').inputValue(), 'thompson');
  await page.locator('[data-action="modifier-arme"]:visible').first().click();
  await mesurer('form-arme');
  assert.ok((await page.locator('#form-arme [type=submit]').boundingBox()).y < 800);
  await page.locator('#form-arme [data-action="fermer-formulaire"]').click();

  // Douze profils différents choisis : la case de la rencontre défile, la page non.
  for (const c of await page.locator('input[type=number][data-compo]').all()) await c.fill('1');
  await mesurer('douze-choisis');
  await page.locator('#composer').click();
  await page.locator('#onglet-preparer').click();
  await mesurer('rencontre-en-cours');
  assert.deepEqual(erreurs, []);
  assert.deepEqual(defauts, [], defauts.join('\n'));
  console.log('Écran Préparer de Cthulhu : CA8 vert.');
} finally { await browser.close(); await close(); }
