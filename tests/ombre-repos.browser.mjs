// Lot 06. Parcours local sous compte factice y compris le précache du service worker.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { SYNC_COMPTE_FACTICE, CONNEXION_REQUISE_FACTICE } from './helpers/compte-connecte.mjs';

const js = body => ({ body, type: 'text/javascript; charset=utf-8' });
const { server, origin, port } = await startStaticServer({ pages: {
  '/js/core/sync.js': js(SYNC_COMPTE_FACTICE),
  '/js/core/connexion-requise.js': js(CONNEXION_REQUISE_FACTICE)
} });
const browser = await launchBrowser();
const erreurs = [];
const feu = 'feu-projectile-de-feu', brise = 'air-brise';
try {
  const contexte = await browser.newContext({ serviceWorkers: 'allow', acceptDownloads: true });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  const $ = sel => page.locator(sel);
  const clic = action => $('[data-action="' + action + '"]').first().click();
  const champ = name => $('#form-profil [name="' + name + '"]');
  const exporter = async () => {
    const attente = page.waitForEvent('download');
    await clic('exporter');
    return JSON.parse(await readFile(await (await attente).path(), 'utf8'));
  };
  const importer = async fichier => {
    await $('#fichier-import').setInputFiles({
      name:'alba.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(fichier))
    });
    await expect($('#message')).toContainText('Sauvegarde chargée');
  };
  const preparer = () => $('#onglet-preparer').click();
  const voirRepos = () => $('#repos-pj summary').click();
  const bouton = $('[data-action="repos-pj"]');
  const pj = (fichier, id='alba') => fichier.contenu.reserve.profils.find(p => p.id === id);
  const soldeEnJeu = async () => (await exporter()).contenu.rencontre.participants.find(p => p.profilId === 'alba').reserveSorts;
  const confirmations = [];
  let accepter = false;
  page.on('dialog', async d => {
    confirmations.push(d.message());
    if (accepter) await d.accept();
    else await d.dismiss();
  });
  await page.goto(origin + '/ombre/');
  await page.waitForSelector('body[data-pret="1"]');
  await page.evaluate(() => navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(() => true));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const depart = await exporter();
  const base = { kind:'PJ', sante:14, attributs:{ force:12, agilite:11, intellect:14, volonte:12 },
    magie:{ puissance:1, sorts:[{id:feu,rang:0},{id:brise,rang:0}] } };
  depart.contenu.reserve.profils.push(
    { ...base, id:'alba', nom:'Alba', suivi:{degats:2, premiereVue:['z'], sortsRetires:{archive:0},
      reserveSorts:{ [feu]:2, [brise]:2, ancienne:1 }} },
    { ...base, id:'boris', nom:'Boris', suivi:{degats:4, reserveSorts:{[feu]:0,[brise]:1}} },
    { ...base, id:'cyr', nom:'Cyr', magie:{puissance:null,sorts:[{id:feu}]} });
  await importer(depart);
  await preparer();
  const composition = $('[data-compo="alba"]');
  await composition.check();
  await $('[data-compo="gobelin"]').fill('1');
  const jouer = async () => {
    await clic('commencer-combat');
    await $('[data-action="tour"][data-id="alba"]').click();
    await $('#sort-id').selectOption(feu);
    await $('#sort-cible').selectOption('gobelin');
    await $('[data-form="sort"] input[data-des="d20"]').fill('1');
    await $('[data-jouer="sort"]').click();
  };
  await clic('composer');
  await preparer();
  await expect(bouton).toBeDisabled();
  await expect(bouton.locator('+ span')).toContainText(/rencontre en cours/i);
  await $('#onglet-jouer').click();
  await jouer();
  await $('#sort-id').selectOption(brise);
  await $('[data-jouer="sort"]').click();
  await clic('terminer-rencontre');
  await clic('terminer-rencontre');
  const a = await exporter();
  assert.deepEqual(pj(a).suivi.reserveSorts, { [feu]:1,[brise]:1,ancienne:1 });
  await clic('composer');
  assert.deepEqual(await soldeEnJeu(), pj(a).suivi.reserveSorts);
  await jouer();
  assert.equal((await soldeEnJeu())[feu],0);
  await clic('abandonner-rencontre');
  await clic('abandonner-rencontre');
  assert.deepEqual((await exporter()).contenu, a.contenu);
  console.log('OK · rencontre A reportée, repos bloqué en scène, B abandonnée sans report');
  await voirRepos();
  await expect($('#repos-pj')).toContainText(/Brise.*1\s*→\s*2/);
  await expect($('#repos-pj')).toContainText('ancienne');
  await expect($('#repos-pj')).toContainText(/incomplète/);
  await expect($('[data-repos-pj][value="cyr"]')).toBeDisabled();
  await expect($('[data-repos-pj][value="boris"]')).not.toBeChecked();
  const alba = $('[data-repos-pj][value="alba"]');
  await expect(alba).not.toBeChecked();
  await alba.check();
  await bouton.click();
  assert.match(confirmations.at(-1), /Alba/);
  assert.doesNotMatch(confirmations.at(-1), /Boris/);
  assert.deepEqual((await exporter()).contenu, a.contenu);
  accepter = true;
  await bouton.click();
  const apres = await exporter();
  const attendu = structuredClone(a);
  Object.assign(pj(attendu).suivi.reserveSorts, { [feu]:2,[brise]:2 });
  assert.deepEqual(apres.contenu, attendu.contenu);
  await $('#annuler').click();
  assert.deepEqual((await exporter()).contenu, a.contenu);
  await $('#retablir').click();
  await expect(composition).toBeChecked();
  await voirRepos();
  await expect(alba).toBeDisabled();
  assert.deepEqual((await exporter()).contenu, attendu.contenu);
  console.log('OK · aperçu sélectif, refus, confirmation, annulation et rétablissement du seul repos');
  await contexte.setOffline(true);
  await page.reload();
  await page.waitForSelector('body[data-pret="1"]');
  const relue = await exporter();
  assert.deepEqual(relue.contenu, attendu.contenu);
  await importer(relue);
  await preparer();
  assert.deepEqual((await exporter()).contenu, attendu.contenu);
  await composition.check();
  await clic('composer');
  assert.deepEqual(await soldeEnJeu(), pj(attendu).suivi.reserveSorts);
  assert.deepEqual((await exporter()).contenu.reserve, attendu.contenu.reserve);
  console.log('OK · hors ligne, réimport, rencontre C, deux maxima et réserve intégrale préservée');
  assert.deepEqual(erreurs, []);
} finally {
  await browser.close();
  server.close();
}
