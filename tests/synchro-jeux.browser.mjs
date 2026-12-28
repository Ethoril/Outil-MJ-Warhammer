// Synchronisation entre postes à l'écran, pour les trois jeux : deux navigateurs séparés, un compte simulé partagé.
// Le dépôt Firebase est remplacé ; le vrai est éprouvé par tests/synchro-jeux-emulator.mjs. À lancer sous timeout 120.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const DEPOT = `export const RACINE = 'jeux-v1';
export async function ouvrirDepot(uid, jeu) {
  let lien = null;
  window.avisCompte = (j, texte) => { if (j === jeu && lien && !window.horsLigne) lien.surDocument(JSON.parse(texte)); };
  window.reseau = async ouvert => { window.horsLigne = !ouvert; lien.surConnexion(ouvert); if (ouvert) { lien.surDocument(JSON.parse(await compteLire(jeu))); for (const f of attentes.splice(0)) f(); } };
  const attentes = [];
  return {
    observer(l) { lien = l; l.surConnexion(true); compteLire(jeu).then(t => l.surDocument(JSON.parse(t))); return () => { lien = null; }; },
    async transaction(fn) {
      if (window.horsLigne) await new Promise(r => attentes.push(r));
      for (;;) {
        const avant = await compteLire(jeu);
        const suite = fn(JSON.parse(avant));
        if (suite === undefined) return { ecrit: false, document: JSON.parse(avant) };
        if (await compteEcrire(jeu, avant, JSON.stringify(suite))) return { ecrit: true, document: suite };
      }
    }
  };
}`;

const { origin, port, close } = await startStaticServer();
const navigateurs = [await launchBrowser(), await launchBrowser()];
const erreurs = [];
try {
  const enLigne = {}, pages = new Set();
  async function poste(navigateur) {
    const contexte = await navigateur.newContext({ viewport: { width: 1400, height: 900 }, serviceWorkers: 'block' });
    await blockExternalNetwork(contexte, port);
    await contexte.route('**/js/core/depot-jeux.js*', r => r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: DEPOT }));
    await contexte.exposeFunction('compteLire', jeu => enLigne[jeu] ?? 'null');
    await contexte.exposeFunction('compteEcrire', (jeu, avant, apres) => {
      if ((enLigne[jeu] ?? 'null') !== avant) return false;
      enLigne[jeu] = apres;
      for (const p of pages) p.evaluate(([j, t]) => window.avisCompte?.(j, t), [jeu, apres]).catch(() => {});
      return true;
    });
    return contexte;
  }
  const A = await poste(navigateurs[0]), B = await poste(navigateurs[1]);
  async function ouvrir(contexte, jeu) {
    const page = await contexte.newPage();
    page.on('pageerror', e => erreurs.push(`${jeu} : ${e.message}`));
    pages.add(page); page.on('close', () => pages.delete(page));
    await page.goto(`${origin}/${jeu}/`);
    await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
    return page;
  }
  const statut = (page, texte) => expect(page.locator('#statut-synchro')).toHaveText(texte);
  // Contenu durable relu dans l'export, le même pour les trois jeux
  const exporte = async page => {
    await page.locator('.fichiers').evaluate(d => { d.open = true; });
    const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
    const { readFile } = await import('node:fs/promises');
    return JSON.parse(await readFile(await fichier.path(), 'utf8')).contenu;
  };
  const charger = async (page, jeu, contenu) => {
    await page.locator('#fichier-import').setInputFiles({ name: 'essai.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ jeu, format: 'outil-mj-sauvegarde', formatVersion: 1, contenu })) });
    await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  };
  // Chargement sur A, attendu jusqu'à son arrivée sur le compte : le statut seul peut encore dater de l'envoi précédent.
  const envoyer = async (page, jeu, contenu) => {
    const avant = enLigne[jeu];
    await charger(page, jeu, contenu);
    await expect.poll(() => enLigne[jeu] !== avant).toBe(true);
    await statut(page, 'Synchronisé avec le compte');
  };
  const sans = (contenu, n) => ({ ...contenu, reserve: { ...contenu.reserve, profils: contenu.reserve.profils.slice(n) } });

  for (const jeu of ['cthulhu', 'imperium', 'ombre']) {
    const a = await ouvrir(A, jeu), b = await ouvrir(B, jeu);
    await statut(a, 'Synchronisé avec le compte'); await statut(b, 'Synchronisé avec le compte');
    assert.equal(enLigne[jeu], undefined, `${jeu} : rien n'est envoyé sans action`);
    const depart = await exporte(a);

    // Une modification sur A arrive sur B sans question
    await envoyer(a, jeu, sans(depart, 1));
    await expect(b.locator('#message')).toContainText('Séance reçue de votre compte');
    assert.deepEqual(await exporte(b), await exporte(a));

    // B hors ligne, chacun change de son côté : la question se pose sur B
    await b.evaluate(() => window.reseau(false));
    await statut(b, 'Hors ligne');
    await charger(b, jeu, sans(depart, 2));
    await envoyer(a, jeu, sans(depart, 3));
    const deA = enLigne[jeu];
    await b.evaluate(() => window.reseau(true));
    const boite = b.locator('dialog.synchro-jeu');
    await expect(boite).toBeVisible();
    await expect(boite).toContainText('Quelle séance garder ?');
    await expect(boite.locator('[data-local]')).toContainText(`${depart.reserve.profils.length - 2} profil`);
    await expect(boite.locator('[data-en-ligne]')).toContainText(`${depart.reserve.profils.length - 3} profil`);
    if (jeu === 'imperium' && process.env.CAPTURE) await b.screenshot({ path: process.env.CAPTURE });
    // Décider plus tard, par Échap : rien ne part, le bouton rouvre la question
    await b.keyboard.press('Escape');
    await expect(boite).toHaveCount(0);
    assert.equal(enLigne[jeu], deA);
    // reportée, la question ne se rouvre pas quand l'autre poste continue
    await envoyer(a, jeu, sans(depart, 4));
    await envoyer(a, jeu, sans(depart, 3));
    await b.waitForTimeout(300);
    await expect(boite).toHaveCount(0);
    await b.locator('#synchro-choisir').click();
    await expect(boite).toBeVisible();
    // rouverte par le MJ, elle reste ouverte et se met à jour quand l'autre poste continue
    await envoyer(a, jeu, sans(depart, 4));
    await expect(boite.locator('[data-en-ligne]')).toContainText(`${depart.reserve.profils.length - 4} profil`);
    await envoyer(a, jeu, sans(depart, 3));
    const dernier = enLigne[jeu];
    await expect(boite.locator('[data-en-ligne]')).toContainText(`${depart.reserve.profils.length - 3} profil`);
    if (jeu === 'cthulhu') {
      await boite.getByRole('button', { name: 'Prendre celle du compte' }).click();
      await expect(boite).toHaveCount(0);
      await statut(b, 'Synchronisé avec le compte');
      assert.equal((await exporte(b)).reserve.profils.length, depart.reserve.profils.length - 3);
      assert.equal(enLigne[jeu], dernier);
      await b.locator('[data-action="versions"]').click();
      await expect(b.locator('#versions')).toContainText('de ce poste, avant de prendre celle du compte');
    } else {
      await boite.getByRole('button', { name: 'Garder celle de ce poste' }).click();
      await expect(boite).toHaveCount(0);
      await statut(b, 'Synchronisé avec le compte');
      await expect.poll(async () => (await exporte(a)).reserve.profils.length).toBe(depart.reserve.profils.length - 2);
      await b.locator('.fichiers').evaluate(d => { d.open = true; });
      await b.locator('[data-action="versions"]').click();
      await expect(b.locator('#versions')).toContainText('du compte, écartée au profit de celle de ce poste');
    }

    // Rouvrir la page : pas de question, même séance
    const contenu = await exporte(b);
    await b.reload();
    await statut(b, 'Synchronisé avec le compte');
    await expect(b.locator('dialog.synchro-jeu')).toHaveCount(0);
    assert.deepEqual(await exporte(b), contenu);
    await a.close(); await b.close();
    console.log(`${jeu} : ok`);
  }
  // Poste sans enregistrement local : le choix demande d'abord un fichier de la version écartée, puis aboutit
  const C = await poste(navigateurs[1]);
  await C.addInitScript(() => Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('refusé', 'SecurityError'); } }));
  const a = await ouvrir(A, 'cthulhu'), c = await ouvrir(C, 'cthulhu');
  await statut(c, 'Synchronisé avec le compte');
  await c.evaluate(() => window.reseau(false));
  await statut(c, 'Hors ligne');
  await c.locator('[data-action="supprimer-profil"], [data-action="supprimer"]').first().click();
  const encore = c.locator('[data-confirmer="1"]'); if (await encore.count()) await encore.first().click();
  await statut(c, 'Hors ligne : envoi au retour du réseau');
  const base = await exporte(a);
  await envoyer(a, 'cthulhu', sans(base, 2));
  await c.evaluate(() => window.reseau(true));
  const boite = c.locator('dialog.synchro-jeu');
  await expect(boite).toBeVisible();
  await expect(boite.locator('[data-secours]')).toBeHidden();
  await boite.getByRole('button', { name: 'Garder celle de ce poste' }).click();
  await expect(boite.locator('[data-erreur]')).toBeVisible();
  await expect(boite.locator('[data-choix="sans-copie"]')).toBeDisabled();
  const [ecartee] = await Promise.all([c.waitForEvent('download'), boite.locator('[data-choix="fichier"]').click()]);
  assert.match(ecartee.suggestedFilename(), /ecartee/);
  await boite.locator('[data-choix="sans-copie"]').click();
  await expect(boite).toHaveCount(0);
  await statut(c, 'Synchronisé avec le compte');
  await expect.poll(async () => (await exporte(a)).reserve.profils.length).toBe(base.reserve.profils.length - 1);
  console.log('sans enregistrement local : ok');
  assert.deepEqual(erreurs, []);
  console.log('PASS synchronisation des jeux entre postes');
} finally {
  for (const n of navigateurs) await n.close();
  await close();
}
