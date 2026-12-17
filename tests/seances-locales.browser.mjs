// Une seule origine et quatre onglets, tous sur le même compte factice.
// Lancement : timeout 120 node tests/seances-locales.browser.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { SYNC_COMPTE_FACTICE, CONNEXION_REQUISE_FACTICE } from './helpers/compte-connecte.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const profils = { cthulhu: 'goule', imperium: 'ganger', ombre: 'gobelin' };
const jeux = Object.keys(profils);
const ancien = {
  reserve: [{ id: 'temoin', name: 'Témoin ancien', hp: 9, maxHp: 10, kind: 'Créature' }],
  combat: { round: 0, participants: [], order: [] }
};
const bouton = (page, action) => page.locator('[data-action="' + action + '"]');

async function fichiers(page) {
  const menu = page.locator('details.fichiers');
  if (await menu.getAttribute('open') === null) await menu.locator('summary').click();
}

async function exporter(page, jeu) {
  const wh = jeu === 'warhammer';
  if (!wh) await fichiers(page);
  else if (!await page.locator('#app-menu').isVisible()) await page.locator('#btn-menu').click();
  const [fichier] = await Promise.all([
    page.waitForEvent('download'),
    (wh ? page.locator('#workspace-save') : bouton(page, 'exporter')).click()
  ]);
  return JSON.parse(await readFile(await fichier.path(), 'utf8'));
}

function horsDate({ exportedAt, exporteLe, ...reste }) {
  return reste;
}

async function importer(page, jeu, donnees, motif) {
  const wh = jeu === 'warhammer';
  await page.locator(wh ? '#file-input' : '#fichier-import').setInputFiles({
    name: 'temoin.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(donnees))
  });
  await expect(page.locator(wh ? '#toast-container' : '#message')).toContainText(motif);
}

async function pret(page, jeu) {
  if (jeu === 'warhammer') await expect(page.locator('#workspace-root')).toBeVisible();
  else await expect(page.locator('body')).toHaveAttribute('data-pret', '1');
}

// Lecture indépendante des états, historiques et points, y compris ceux des autres onglets.
async function bases(page) {
  return page.evaluate(async () => {
    const { JEUX } = await import('/js/core/jeux.js');
    const noms = (await indexedDB.databases()).map(b => b.name);
    const resultat = {};
    for (const { id, base } of JEUX) {
      if (!noms.includes(base)) throw new Error('Base absente pour ' + id);
      const db = await new Promise((ok, ko) => {
        const req = indexedDB.open(base);
        req.onsuccess = () => ok(req.result);
        req.onerror = () => ko(req.error);
      });
      try {
        const tx = db.transaction(['contexts', 'restores']);
        resultat[id] = await Promise.all(['contexts', 'restores'].map(nom => new Promise((ok, ko) => {
          const req = tx.objectStore(nom).getAll();
          req.onsuccess = () => ok(req.result);
          req.onerror = () => ko(req.error);
        })));
      } finally { db.close(); }
    }
    return resultat;
  });
}

// Le précache du service worker doit lui aussi recevoir les deux modules factices.
const javascript = body => ({ type: 'text/javascript; charset=utf-8', body });
const { origin, close } = await startStaticServer({ pages: {
  '/js/core/sync.js': javascript(SYNC_COMPTE_FACTICE),
  '/js/core/connexion-requise.js': javascript(CONNEXION_REQUISE_FACTICE)
} });
let browser;
try {
  browser = await launchBrowser();
  const contexte = await browser.newContext({ serviceWorkers: 'allow', viewport: { width: 1440, height: 900 } });
  await blockExternalNetwork(contexte, origin);
  contexte.setDefaultTimeout(7500);
  const erreurs = [], pages = {}, exports = {};
  for (const jeu of ['warhammer', ...jeux]) {
    const page = pages[jeu] = await contexte.newPage();
    page.on('pageerror', e => erreurs.push(jeu + ' · ' + e.message));
    await page.goto(origin + (jeu === 'warhammer' ? '/index.html' : '/' + jeu + '/'));
    await pret(page, jeu);
    if (jeu === 'warhammer') {
      await importer(page, jeu, ancien, 'Sauvegarde chargée avec succès');
      exports[jeu] = await exporter(page, jeu);
      assert.equal(exports[jeu].jeu, undefined);
      assert.deepEqual(exports[jeu].reserve.map(p => [p.id, p.name, p.hp]), [['temoin', 'Témoin ancien', 9]]);
    } else {
      await page.locator('input[data-compo="' + profils[jeu] + '"]').fill('1');
      await bouton(page, 'composer').click();
      await expect(page.locator('#annuler')).toBeEnabled();
      await expect(page.locator('#statut-sauvegarde')).toContainText('Sauvegardé');
      exports[jeu] = await exporter(page, jeu);
      assert.equal(exports[jeu].jeu, jeu);
      assert.equal(exports[jeu].contenu.rencontre.participants[0].profilId, profils[jeu]);
    }
  }

  const avant = await bases(pages.warhammer);
  for (const jeu of jeux) {
    for (const autre of jeux.filter(id => id !== jeu)) {
      await importer(pages[jeu], jeu, exports[autre], 'ouvrez-le depuis ' + exports[autre].nomJeu);
    }
    await importer(pages[jeu], jeu, ancien, 'ouvrez-le depuis Warhammer');
    await importer(pages[jeu], jeu, { ...exports[jeu], formatVersion: 2 }, 'version plus récente');
    await importer(pages[jeu], jeu, exports.warhammer, 'ouvrez-le depuis Warhammer');
    await importer(pages.warhammer, 'warhammer', exports[jeu], 'ce fichier vient de ' + exports[jeu].nomJeu);
    await expect(pages[jeu].locator('#annuler')).toBeEnabled();
    assert.deepEqual(horsDate(await exporter(pages[jeu], jeu)), horsDate(exports[jeu]), jeu);
  }
  assert.deepEqual(horsDate(await exporter(pages.warhammer, 'warhammer')), horsDate(exports.warhammer), 'Warhammer après refus');
  assert.deepEqual(await bases(pages.warhammer), avant, 'aucune base modifiée par les refus');
  console.log('Quatre jeux · ancien fichier Warhammer accepté, six refus croisés, neuf refus avec Warhammer, trois fichiers futurs refusés');

  const cthulhu = pages.cthulhu;
  await fichiers(cthulhu);
  await bouton(cthulhu, 'effacer').click();
  await bouton(cthulhu, 'effacer').click();
  await expect(cthulhu.locator('#message')).toContainText('Séance effacée');
  await cthulhu.reload();
  await pret(cthulhu, 'cthulhu');
  assert.equal((await exporter(cthulhu, 'cthulhu')).contenu.rencontre, null);
  const apres = await bases(cthulhu);
  for (const jeu of ['warhammer', 'imperium', 'ombre']) assert.deepEqual(apres[jeu], avant[jeu], jeu);
  assert.deepEqual(apres.cthulhu[1].map(p => p.reason), ['avant-effacement']);
  await bouton(cthulhu, 'versions').click();
  await bouton(cthulhu, 'restaurer').click();
  await expect(cthulhu.locator('#message')).toContainText('Version précédente restaurée');
  await expect(cthulhu.locator('#annuler')).toBeDisabled();
  const restaurees = await bases(cthulhu);
  for (const jeu of ['warhammer', 'imperium', 'ombre']) assert.deepEqual(restaurees[jeu], avant[jeu], jeu);
  assert.deepEqual(restaurees.cthulhu[1].map(p => p.reason).sort(), ['avant-effacement', 'avant-restauration']);

  // En local, l’application laisse au test le soin d’enregistrer le service worker.
  await cthulhu.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); });
  await cthulhu.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 25000 });
  await contexte.setOffline(true);
  for (const [jeu, page] of Object.entries(pages)) {
    const reponse = await page.reload();
    assert.equal(reponse.fromServiceWorker(), true, jeu + ' servi depuis le cache');
    assert.equal(await page.evaluate(() => navigator.onLine), false);
    await pret(page, jeu);
    assert.deepEqual(horsDate(await exporter(page, jeu)), horsDate(exports[jeu]), jeu + ' après reprise');
    if (jeu === 'imperium' || jeu === 'ombre') {
      await page.locator('#annuler').click();
      assert.equal((await exporter(page, jeu)).contenu.rencontre, null);
      await page.locator('#retablir').click();
      assert.deepEqual(horsDate(await exporter(page, jeu)), horsDate(exports[jeu]), jeu + ' après rétablissement');
    }
  }
  console.log('Effacement et restauration de Cthulhu isolés · reprise hors ligne des quatre exports et historiques des autres modules intacts');
  // Une séance locale de version future est distincte d'un fichier refusé.
  // L’original et tous les points restent intacts, y compris après un import en mémoire.
  for (const jeu of jeux) {
    const page = pages[jeu];
    const futur = { version: 2, ...exports[jeu].contenu, champFutur: [42, jeu] };
    await page.evaluate(async ({ jeu, futur }) => {
      const { createPersistence } = await import('/js/core/persistence.js');
      const p = createPersistence({ indexedDB, dbName: 'outil-mj-' + jeu + '-v1', contextId: 'local' });
      try { await p.saveAtomic({ state: futur }); } finally { p.close(); }
    }, { jeu, futur });
    const initial = (await bases(page))[jeu];
    assert.deepEqual(initial[0].find(c => c.contextId === 'local').state, futur);
    await page.reload();
    await pret(page, jeu);
    const statut = page.locator('#statut-sauvegarde');
    await expect(statut).toBeVisible();
    await expect(statut).toContainText(/version plus récente.*conservée.*mémoire.*export/i);
    await expect(page.locator('#message')).not.toContainText(/illisible/i);
    await fichiers(page);
    await bouton(page, 'effacer').click();
    await bouton(page, 'effacer').click();
    await expect(page.locator('#message')).toContainText(/conservée/i);
    await importer(page, jeu, exports[jeu], /mémoire uniquement/i);
    assert.deepEqual(horsDate(await exporter(page, jeu)), horsDate(exports[jeu]));
    await page.locator('#app-menu-jeux-liste button[data-jeu="warhammer"]').click();
    const dialogue = page.locator('dialog.sortie-jeu');
    await expect(dialogue).toBeVisible();
    await dialogue.getByRole('button', { name: 'Rester' }).click();
    await expect(dialogue).toBeHidden();
    assert.deepEqual((await bases(page))[jeu], initial, jeu + ' · v2 et points intacts');
    console.log(jeu, '· v2 préservée, effacement refusé, import et export en mémoire, sortie protégée');
  }
  assert.deepEqual(erreurs, []);
} finally {
  await browser?.close();
  await close();
}
