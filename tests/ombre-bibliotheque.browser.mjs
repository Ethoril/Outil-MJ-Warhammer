// Lot 09. Parcours local sous compte factice y compris le précache du service worker.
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
try {
  const contexte = await browser.newContext({ serviceWorkers: 'allow', acceptDownloads: true });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  const $ = sel => page.locator(sel);
  const clic = action => $('[data-action="' + action + '"]').first().click();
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
  const biblio = () => $('#onglet-bibliotheque').click();
  const recherche = $('#biblio-recherche');
  const chercher = async (texte, selecteur) => {
    await recherche.fill(texte);
    const el = $('#biblio-listes details['+selecteur+']');
    await el.locator('summary').click();
    await expect(el.locator('[data-contenu]')).not.toBeEmpty();
    return el;
  };
  const lutin = () => chercher('Lutin','data-creature="lutin"');
  const coussin = texte => chercher(texte,'data-sort="phi-air-coussin-d-air"');
  const selection = async (details, valeur, n) => {
    await details.locator('[data-exemplaire]').selectOption(valeur);
    await details.locator('[data-quantite]').fill(String(n));
    await details.locator('[data-action="preparer-creature"]').click();
  };
  const reserve = f => f.contenu.reserve.profils;
  const profil = (f,id) => reserve(f).find(p=>p.id===id);
  await page.goto(origin + '/ombre/');
  await page.waitForSelector('body[data-pret="1"]');
  await page.evaluate(() => navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(() => true));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const neuve = await exporter();
  assert.equal(reserve(neuve).length,368);
  await biblio();
  await expect($('details[data-creature]')).toHaveCount(375);
  await expect($('details[data-sort]')).toHaveCount(1380);
  const exclus = $('details[data-creature^="incomplet-"]');
  await expect(exclus).toHaveCount(7);
  for (const detail of await exclus.all()) {
    await detail.locator('summary').click();
    await expect(detail.locator('[data-contenu]')).toContainText(/Santé|Gabarit/);
    await expect(detail.locator('[data-exemplaire]')).toHaveCount(0);
  }
  await expect((await lutin()).locator('[data-exemplaire]')).toHaveValue('local:lutin');
  console.log('OK · 375 créatures, 368 dans la réserve, sept motifs et 1 380 sorts');

  const fichier = structuredClone(neuve);
  profil(fichier,'lutin').nom = 'Lutin du pont';
  fichier.contenu.reserve.profils = reserve(fichier).filter(p => p.id !== 'abalard-henry');
  reserve(fichier).push({kind:'PNJ',id:'autre',nom:'Lutin',sante:10},
    {kind:'PJ',id:'alba',nom:'Alba',sante:14,magie:{puissance:1,sorts:[{id:'air-brise',rang:0}]},
      suivi:{degats:3,reserveSorts:{'air-brise':0},sortsRetires:{'phi-air-coussin-d-air':1}}});
  await importer(fichier);
  await biblio();
  const avant = await exporter();
  const choix = await lutin();
  await expect(choix.locator('[data-exemplaire]')).toHaveValue('');
  await expect(choix).toContainText(/Lutin du pont.*modifié/);
  await expect(choix).toContainText(/autre.*homonyme/);
  await selection(choix,'local:autre',2);
  await expect(recherche).toHaveValue('Lutin');
  assert.deepEqual((await exporter()).contenu,avant.contenu);
  const second = await lutin();
  await expect(second.locator('option[value="local:autre"]')).toContainText(/sélectionnée.*2/);
  await selection(second,'copie',2);
  await expect($('#message')).toContainText(/lutin-copie.*2/);
  const copie = await exporter();
  assert.equal(profil(copie,'lutin-copie').modeleId,'lutin');
  assert.deepEqual(profil(copie,'lutin'),profil(avant,'lutin'));
  await $('#annuler').click();
  assert.deepEqual((await exporter()).contenu,avant.contenu);
  await selection(await lutin(),'copie',2);
  const abalard = await chercher('Abalard','data-creature="abalard-henry"');
  await expect(abalard).toContainText(/Nécromancien p\. 4/);
  await expect(abalard.locator('[data-exemplaire]')).toHaveValue('');
  await selection(abalard,'copie',1);
  const avantSort = await exporter();
  assert.equal(profil(avantSort,'abalard-henry'),undefined);
  assert.equal(profil(avantSort,'abalard-henry-copie').modeleId,'abalard-henry');
  assert.equal(reserve(avantSort).length,reserve(avant).length+2);
  console.log('OK · ancien fichier, renommage, homonyme, sélection temporaire et copie annulable');

  await contexte.setOffline(true);
  await coussin("Coussin d'air");
  const sort = await coussin('Coussin d’air');
  await sort.locator('[data-pj-sort]').selectOption('alba');
  const inscrire = sort.locator('[data-action="inscrire-sort"]');
  const confirmations = [];
  let accepter = false;
  page.on('dialog',async d => {
    confirmations.push(d.message());
    if (accepter) await d.accept();
    else await d.dismiss();
  });
  await inscrire.click();
  assert.match(confirmations.at(-1),/Alba.*alba/);
  assert.deepEqual((await exporter()).contenu,avantSort.contenu);
  accepter = true;
  await inscrire.click();
  const apresSort = await exporter();
  const alba = profil(apresSort,'alba');
  assert.deepEqual(alba.magie.sorts.map(s=>s.id),['air-brise','phi-air-coussin-d-air']);
  assert.deepEqual(alba.suivi.reserveSorts,{'air-brise':0,'phi-air-coussin-d-air':1});
  assert.equal(alba.suivi.degats,3);
  assert.equal(apresSort.contenu.rencontre,null);
  await expect(recherche).toHaveValue('Coussin d’air');
  await $('#annuler').click();
  assert.deepEqual((await exporter()).contenu,avantSort.contenu);
  await $('#retablir').click();
  await $('#onglet-preparer').click();
  for (const [id,n] of [['autre',2],['lutin-copie',2],['abalard-henry-copie',1],['lutin',0]]) {
    await expect($('[data-compo="'+id+'"]')).toHaveValue(String(n));
  }
  await clic('composer');
  const compose = await exporter();
  const ps = compose.contenu.rencontre.participants;
  assert.equal(ps.length,5);
  assert.equal(new Set(ps.map(p=>p.id)).size,5);
  assert.equal(ps.filter(p=>p.profilId==='lutin-copie').length,2);
  await $('#annuler').click();
  assert.deepEqual((await exporter()).contenu,apresSort.contenu);
  await $('#retablir').click();
  await biblio();
  await expect(await lutin()).toContainText(/rencontre est en cours/);
  await expect(await coussin("Coussin d'air")).toContainText(/indisponible pendant une rencontre/);
  assert.deepEqual((await exporter()).contenu,compose.contenu);
  console.log('OK · inscription avec bilan, aucun lancement, sélection, composition annulable et blocage en scène');

  await $('#onglet-jouer').click();
  for (const de of await $('#des-phase input[data-champ-des]').all()) await de.fill('1');
  await clic('commencer-combat');
  await clic('phase-suivante');
  await $('[data-action="tour"][data-id="lutin-copie-1"]').click();
  await $('#sort-id').selectOption('sec-feerie-disparition');
  const avantJet = await exporter();
  await $('[data-jouer="sort"]').click();
  await expect($('#journal')).toContainText(/lance « Disparition »/);
  const apresJet = await exporter();
  const participants = apresJet.contenu.rencontre.participants;
  const lanceur = participants.find(p=>p.id==='lutin-copie-1');
  const autre = participants.find(p=>p.id==='lutin-copie-2');
  assert.equal(lanceur.reserveSorts['sec-feerie-disparition'],1);
  assert.equal(autre.reserveSorts['sec-feerie-disparition'],2);
  assert.deepEqual(apresJet.contenu.reserve,apresSort.contenu.reserve);
  await $('#annuler').click();
  assert.deepEqual((await exporter()).contenu,avantJet.contenu);
  await $('#retablir').click();
  await page.reload();
  await page.waitForSelector('body[data-pret="1"]');
  assert.deepEqual((await exporter()).contenu,apresJet.contenu);
  await biblio();
  await expect(await coussin("Coussin d'air")).toContainText('Coussin d’air');
  console.log('OK · Disparition, deux soldes distincts, annulation et reprise complète hors ligne');
  assert.deepEqual(erreurs, []);
} finally {
  await browser.close();
  server.close();
}
