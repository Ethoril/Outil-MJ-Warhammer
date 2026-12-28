// Lot 02 — Cthulhu → Imperium → Cthulhu par le menu Jeu, avec et sans IndexedDB.
// Compte factice de launchBrowser, contextes vierges et réseau extérieur coupé. Sous `timeout 120`.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const nom = 'Jeanne Carton';
const jet = `${nom} — Bibliothèque 60 % : 32 → Réussite ordinaire`;
const profil = page => page.locator('#panneau-preparer tr[data-profil]', { hasText: nom });
const entree = page => page.locator('#journal li', { hasText: jet });
/** Le choix du jeu est dans le menu « ⋯ » de Cthulhu, à découvert ailleurs. */
async function choisirJeu(page, id) {
  await page.locator('body[data-pret="1"]').waitFor(); // juste après un changement de jeu, l'en-tête n'est pas encore là
  if (await page.locator('details.fichiers:not([open]) #app-menu-jeux-liste').count()) await page.locator('details.fichiers > summary').click();
  await jeu(page, id).click();
}
const jeu = (page, id) => page.locator(`#app-menu-jeux-liste button[data-jeu="${id}"]`);
const bouton = (zone, name) => zone.getByRole('button', { name, exact: true });

async function ouvrir(browser, origin, sansStockage = false, module = 'cthulhu') {
  const contexte = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
  await blockExternalNetwork(contexte, origin);
  if (sansStockage) await contexte.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      get() { throw new DOMException('IndexedDB interdit pour la recette', 'SecurityError'); }
    });
  });
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('dialog', d => { erreurs.push(`Alerte native inattendue : ${d.type()}`); return d.dismiss(); });
  await page.goto(`${origin}/${module}/`);
  await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
  return { page, erreurs, contexte };
}

async function jouer(page) {
  await bouton(page, 'Nouveau profil').click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill(nom);
  for (const champ of await form.locator('[name^="carac-"], [name=chance]').all()) await champ.fill('55');
  await form.locator('[name=competences]').fill('Bibliothèque 60');
  await bouton(form, 'Créer le profil').click();
  await profil(page).locator('[data-compo]').check();
  await bouton(page, 'Composer la rencontre').click();
  await page.locator('#libre-qui').selectOption({ label: nom });
  await page.locator('#libre-competence').selectOption('Bibliothèque');
  await page.locator('#libre-d100').fill('32');
  await page.locator('#libre-lancer').click();
  await expect(entree(page)).toHaveCount(1);
}

async function constater(page, present) {
  await expect(profil(page)).toHaveCount(present ? 1 : 0);
  await expect(entree(page)).toHaveCount(present ? 1 : 0);
  if (present) await expect(page.locator('#participants')).toContainText(nom);
}

async function revenir(page, origin) {
  await expect(page).toHaveURL(`${origin}/imperium/`);
  await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
  await choisirJeu(page, 'cthulhu');
  await expect(page).toHaveURL(`${origin}/cthulhu/`);
  await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
}

async function reimporter(browser, origin, telechargement) {
  const { page, contexte, erreurs } = await ouvrir(browser, origin);
  await constater(page, false);
  await page.locator('details.fichiers summary').click();
  const [choix] = await Promise.all([
    page.waitForEvent('filechooser'), bouton(page, 'Charger un fichier').click()
  ]);
  await choix.setFiles({ name: telechargement.suggestedFilename(), mimeType: 'application/json',
    buffer: await readFile(await telechargement.path()) });
  await constater(page, true);
  assert.deepEqual(erreurs, []);
  await contexte.close();
}

async function parcours(browser, origin, sansStockage) {
  const { page, contexte, erreurs } = await ouvrir(browser, origin, sansStockage);
  await jouer(page);
  await constater(page, true);
  console.log(`${jet} · ${await page.locator('#statut-sauvegarde').innerText()}`);
  await choisirJeu(page, 'imperium');
  if (!sansStockage) {
    await revenir(page, origin);
    await constater(page, true);
    console.log('PASS — stockage disponible, profil et jet 32/60 retrouvés au retour');
  } else {
    const dialogue = page.getByRole('dialog').or(page.getByRole('alertdialog'));
    const rester = bouton(dialogue, 'Rester');
    const quitter = bouton(dialogue, 'Quitter malgré la perte');
    // Si le sélecteur a laissé partir sans choix, mesurer la perte réelle avant de signaler la régression.
    const arrivee = jeu(page, 'imperium').and(page.locator('[aria-current=true]'));
    await expect(rester.or(arrivee)).toBeVisible();
    if (await arrivee.isVisible()) {
      await revenir(page, origin);
      assert.fail(`Départ sans choix malgré le stockage bloqué. Au retour, profils « ${nom} » : ${await profil(page).count()}, jets 32/60 : ${await entree(page).count()}`);
    }

    await expect(rester).toBeFocused();
    await expect(quitter).toBeVisible();
    await rester.click();
    await expect(dialogue).toBeHidden();
    await constater(page, true);

    await choisirJeu(page, 'imperium');
    // Le navigateur peut refuser la préparation du fichier. Garder la séance et permettre de réessayer.
    await page.evaluate(() => {
      const origine = URL.createObjectURL;
      URL.createObjectURL = () => { URL.createObjectURL = origine; throw new Error('Export refusé'); };
    });
    await bouton(dialogue, 'Exporter').click();
    await expect(dialogue).toContainText('Export impossible');
    await expect(rester).toBeFocused();
    await constater(page, true);
    const [telechargement] = await Promise.all([
      page.waitForEvent('download'), bouton(dialogue, 'Exporter').click()
    ]);
    await reimporter(browser, origin, telechargement);
    await expect(page).toHaveURL(`${origin}/cthulhu/`);
    await constater(page, true);
    // L'export ne vaut pas autorisation de quitter, que la boîte soit restée ouverte ou non.
    if (!await dialogue.isVisible()) await choisirJeu(page, 'imperium');
    await quitter.click();
    await revenir(page, origin);
    await constater(page, false);
    console.log('PASS — stockage bloqué, rester, exporter, réimporter puis renoncer explicitement');
  }
  assert.deepEqual(erreurs, []);
  await contexte.close();
}

async function autresJeux(browser, origin, module, sansStockage) {
  const { page, erreurs, contexte } = await ouvrir(browser, origin, sansStockage, module);
  const imperium = module === 'imperium';
  const acteur = imperium ? 'Ganger' : 'Gobelin';
  await page.locator(`input[data-compo="${acteur.toLowerCase()}"]`).fill('1');
  await bouton(page, 'Composer la rencontre').click();
  await bouton(page, imperium ? 'Commencer le round 1' : 'Commencer le combat').click();
  await expect(page.locator('#round')).toContainText('Round 1');
  const journal = await page.locator('#journal').innerText();
  assert.ok(journal.trim());
  const verifier = async cible => {
    await expect(cible.locator('#participants')).toContainText(acteur);
    await expect(cible.locator('#round')).toContainText('Round 1');
    assert.equal(await cible.locator('#journal').innerText(), journal);
  };
  await choisirJeu(page, 'cthulhu');
  if (sansStockage) {
    const dialogue = page.locator('dialog.sortie-jeu');
    await bouton(dialogue, 'Rester').click();
    await verifier(page);
    await choisirJeu(page, 'cthulhu');
    const [fichier] = await Promise.all([page.waitForEvent('download'), bouton(dialogue, 'Exporter').click()]);
    await expect(dialogue).toContainText('Vérifiez le fichier');
    const neuf = await ouvrir(browser, origin, false, module);
    await neuf.page.locator('#fichier-import').setInputFiles({ name: fichier.suggestedFilename(), mimeType: 'application/json',
      buffer: await readFile(await fichier.path()) });
    await expect(neuf.page.locator('#message')).toContainText('Sauvegarde chargée');
    await neuf.page.locator('#onglet-jouer').click();
    await verifier(neuf.page);
    assert.deepEqual(neuf.erreurs, []);
    await neuf.contexte.close();
    await bouton(dialogue, 'Quitter malgré la perte').click();
  }
  await expect(page).toHaveURL(`${origin}/cthulhu/`);
  await choisirJeu(page, module);
  await expect(page).toHaveURL(`${origin}/${module}/`);
  await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
  if (sansStockage) await expect(page.locator('#participants tr[data-participant]')).toHaveCount(0);
  else await verifier(page);
  assert.deepEqual(erreurs, []);
  await contexte.close();
  console.log(`PASS — ${module}, profil et journal, ${sansStockage ? 'export, réimport et départ explicite' : 'reprise locale'}`);
}

async function ecrituresSuccessives(browser, origin) {
  const { page, contexte, erreurs } = await ouvrir(browser, origin);
  // Retarder la transaction locale, sans remplacer le moteur, le sélecteur ni l'interface de jeu.
  const source = await readFile(new URL('../js/core/persistence.js', import.meta.url), 'utf8');
  await page.route('**/js/core/persistence.js', route => route.fulfill({
    contentType: 'text/javascript', body: source.replace(/async function saveAtomic\([^\n]+\{\r?\n/,
      '$&    if (window.suspendre) await new Promise(resolve => window.suspendre.push(resolve));\n')
  }));
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
  await jouer(page);
  await page.evaluate(() => { window.suspendre = []; });
  await page.locator('#annuler').click();
  await page.waitForFunction(() => window.suspendre.length > 0);
  await choisirJeu(page, 'imperium');
  await choisirJeu(page, 'ombre'); // ne doit pas prendre la main
  await page.locator('#retablir').click();
  await page.evaluate(() => window.suspendre.shift()());
  await page.waitForFunction(() => window.suspendre.length > 0);
  await expect(page).toHaveURL(`${origin}/cthulhu/`);
  await page.evaluate(() => window.suspendre.shift()());
  await revenir(page, origin);
  await constater(page, true);
  assert.deepEqual(erreurs, []);
  await contexte.close();
  console.log('PASS — seconde action durant la sauvegarde, une seule destination, jet rétabli au retour');
}

const { origin, close } = await startStaticServer();
let browser;
try {
  browser = await launchBrowser();
  await parcours(browser, origin, false);
  await parcours(browser, origin, true);
  for (const module of ['imperium', 'ombre']) {
    await autresJeux(browser, origin, module, false);
    await autresJeux(browser, origin, module, true);
  }
  await ecrituresSuccessives(browser, origin);
} finally {
  await browser?.close();
  await close();
}
