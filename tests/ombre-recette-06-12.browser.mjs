// Écarts de la recette globale du 06/12/2026 sur la page de L'Ombre (rapport GPT, tmp/recette-globale-2026-12-06) :
// OMB-03.7 « Terminer » et « Abandonner la rencontre » absents de Jouer ; OMB-03.3 focus non porté sur la case de dé
// vide refusée ; OMB-01.5 recherche de la Bibliothèque insensible à l'apostrophe droite ; OMB-01.7 créatures des
// suppléments absentes de la réserve et de la Bibliothèque (décision du MJ du 04/12 : tout d'emblée).
// Test écrit avant la correction (Claude). À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

async function ouvrir(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(`${origin}/ombre/`);
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  return { context, page, erreurs };
}

async function composerGobelins(page, n) {
  const reserve = page.locator('#panneau-preparer');
  await reserve.locator('input[data-compo="gobelin"]').fill(String(n));
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(page.locator('#participants')).toContainText('Gobelin');
}

/** OMB-03.7 : la rencontre se termine (report) ou s'abandonne depuis Jouer, après confirmation. */
async function finDeRencontre(browser, origin, port) {
  const { context, page, erreurs } = await ouvrir(browser, origin, port);
  await composerGobelins(page, 1);
  const terminer = page.getByRole('button', { name: 'Terminer la rencontre' });
  await expect(terminer).toBeVisible();
  await terminer.click();
  await page.getByRole('button', { name: 'Confirmer : reporter sur la réserve' }).click();
  await expect(page.locator('#panneau-preparer')).toBeVisible();
  await expect(page.locator('#panneau-preparer [data-action="composer"]')).toBeEnabled();

  await composerGobelins(page, 1);
  await page.getByRole('button', { name: 'Abandonner la rencontre' }).click();
  await page.getByRole('button', { name: 'Confirmer : rien n’est reporté' }).click();
  await expect(page.locator('#panneau-preparer [data-action="composer"]')).toBeEnabled();
  assert.deepEqual(erreurs, []);
  await context.close();
}

/** OMB-03.3 : une case de dé vide refusée reçoit le focus (et aria-invalid). */
async function focusCaseVide(browser, origin, port) {
  const { context, page } = await ouvrir(browser, origin, port);
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Aldric');
  await form.locator('[name=kind]').selectOption('PJ');
  for (const [k, v] of Object.entries({ force: 15, agilite: 11, intellect: 10, volonte: 9, sante: 14, vitesse: 10 })) await form.locator(`[name=${k}]`).fill(String(v));
  await form.locator('[name=attaques]').fill('Épée (mêlée) +5 (1d6 + 2)');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await page.locator('#panneau-preparer [data-compo="aldric"]').check();
  await composerGobelins(page, 1);
  await page.getByRole('button', { name: 'Commencer le combat' }).click();
  await page.locator('#participants tr', { hasText: 'Aldric' }).getByRole('button', { name: 'Tour rapide' }).click();
  await page.locator('#attaque-cible').selectOption({ label: 'Gobelin' });
  await page.locator('#attaquer').click();
  await expect(page.locator('#message')).toContainText(/d20/);
  const d20 = page.locator('#action input[data-des="d20"]').first();
  await expect(d20).toBeFocused();
  await expect(d20).toHaveAttribute('aria-invalid', 'true');
  await context.close();
}

/** OMB-01.5 et OMB-01.7 : apostrophe droite ou typographique indifférente ; créatures des suppléments présentes. */
async function bibliotheque(browser, origin, port) {
  const { context, page, erreurs } = await ouvrir(browser, origin, port);
  // réserve : une créature de Secrets du Seigneur Démon, avec son livre
  await expect(page.locator('#panneau-preparer tr[data-profil="seigneur-loup"]')).toContainText('Secrets du Seigneur Démon');
  await page.locator('#onglet-bibliotheque').click();
  const recherche = page.locator('#biblio-recherche');
  const listes = page.locator('#biblio-listes');
  for (const [saisie, attendu] of [['Coussin d\'air', 'Coussin d’air'], ['Peau d\'éther', 'Peau d’éther'], ['Coussin d’air', 'Coussin d’air']]) {
    await recherche.fill(saisie);
    await expect(listes).toContainText(attendu);
  }
  await recherche.fill('Seigneur Loup');
  await expect(listes).toContainText('Seigneur Loup');
  await expect(listes).toContainText('Secrets du Seigneur Démon');
  assert.deepEqual(erreurs, []);
  await context.close();
}

async function main() {
  const { server, origin, port } = await startStaticServer({ root });
  const browser = await launchBrowser();
  const resultats = [];
  const cas = [['fin de rencontre depuis Jouer', finDeRencontre], ['focus sur la case de dé vide', focusCaseVide], ['bibliothèque et suppléments', bibliotheque]];
  try {
    for (const [nom, fn] of cas) {
      try { await fn(browser, origin, port); resultats.push(`PASS — ${nom}`); }
      catch (erreur) { resultats.push(`FAIL — ${nom} : ${erreur.message.split('\n').slice(0, 4).join(' ')}`); }
    }
  } finally {
    await browser.close();
    server.close();
  }
  resultats.forEach(r => console.log(r));
  if (resultats.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
}

main().catch(erreur => { console.error(`✖ ombre-recette-06-12 — ${erreur.message}`); process.exitCode = 1; });
