// L'Appel de Cthulhu, à l'écran : ce que la page envoie à la carte (contrat §9), vu sur le BroadcastChannel par une carte simulée.
// Effet choisi au formulaire d'arme, tir à couvert, SAN, pouvoir montré et ses refus, marque, renvoi, annulation sans rejeu.
// À lancer sous `timeout 120` : timeout 120 node tests/cthulhu-effets-carte.browser.mjs
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { au, cibler, fiche as ouvrirFiche } from './helpers/ecran-jeu.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { MAP_LINK_CHANNEL } from '../js/core/map-link-protocol.js';
import { ajouterArme, ajouterProfil } from '../cthulhu/profils.js';
import { reserveDeDepart } from '../cthulhu/donnees-depart.js';
import * as SEANCE from '../cthulhu/seance.js';
import { validerMessage } from './fixtures/liaison-carte-exemples.mjs';

let reserve = ajouterArme(reserveDeDepart(), { id: 'fusil-essai', nom: 'Fusil d’essai', competence: 'Armes de poing', des: '1D6', type: 'feu', portee: 20, capacite: 2 });
reserve = ajouterProfil(reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70,
  competences: { 'Corps à corps': 45, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'fusil-essai' });

const { origin, port, close } = await startStaticServer();
const navigateur = await launchBrowser();
try {
  const contexte = await navigateur.newContext({ viewport: { width: 1400, height: 1000 }, serviceWorkers: 'block' });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  page.setDefaultTimeout(5000);
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.addInitScript(nom => {
    window.__carte = [];
    const canal = new BroadcastChannel(nom);
    canal.onmessage = event => window.__carte.push(event.data);
    window.__brancher = () => canal.postMessage({ v: 3, type: 'map.hello', seq: 1, at: Date.now(), from: 'map', payload: {} });
  }, MAP_LINK_CHANNEL);
  await page.goto(origin + '/cthulhu/');
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  const clic = sel => page.locator(sel).first().click();
  /** Messages partis depuis le dernier appel, tous conformes au contrat ; rend les effets. */
  let dernierEtat = {};
  const effets = async () => {
    const messages = await page.evaluate(() => window.__carte.splice(0));
    for (const m of messages.filter(m => m.type.startsWith('fx.') || m.type === 'token.state')) assert.deepEqual(validerMessage(m), [], m.type);
    for (const m of messages) if (m.type === 'token.state') dernierEtat[m.payload.ref] = m.payload;
    return messages.filter(m => m.type.startsWith('fx.') && m.type !== 'fx.wound').map(m => [m.type, m.payload]);
  };
  await page.locator('#fichier-import').setInputFiles({ name: 'essai.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'cthulhu', format: SEANCE.FORMAT_FICHIER, formatVersion: SEANCE.VERSION_FICHIER, contenu: { reserve } })) });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  await clic('#onglet-preparer');

  // L'effet se choisit au formulaire de l'arme
  await clic('[data-action="modifier-arme"][data-id="fusil-essai"]');
  await (await au(page, '#form-arme [name="effet"]')).selectOption({ label: 'Arme à dispersion' });
  await clic('#form-arme [type="submit"]');
  await clic('[data-action="modifier-arme"][data-id="fusil-essai"]');
  await expect(page.locator('#form-arme [name="effet"]')).toHaveValue('scatter');
  await clic('#form-arme [data-action="fermer-formulaire"]');

  await (await au(page, '[data-compo="hale"]')).check();
  for (const id of ['goule', 'polype-volant']) { await page.locator(`[data-compo="${id}"]`).fill('1'); await page.locator(`[data-compo="${id}"]`).dispatchEvent('change'); }
  await clic('[data-action="composer"], #composer');
  await clic('#commencer');
  await expect(await au(page, '#montrer-quoi')).toBeVisible();

  const montrer = async (nom, cible) => {
    await (await au(page, '#montrer-quoi')).selectOption({ label: nom });
    await (await au(page, '#montrer-cible')).selectOption(cible);
    await clic('[data-action="montrer"]');
  };
  await montrer('Polype volant : Bourrasque', 'hale');
  await expect(page.locator('#message')).toContainText('La carte n’est pas connectée');
  assert.deepEqual(await effets(), []);
  await page.evaluate(() => window.__brancher());
  await expect(page.locator('#map-link-indicator')).toHaveAttribute('data-state', 'connected');
  await effets();
  await montrer('Polype volant : Bourrasque', '');
  await expect(page.locator('#montrer-cible')).toHaveAttribute('aria-invalid', 'true');
  assert.deepEqual(await effets(), []);
  await montrer('Polype volant : Bourrasque', 'hale');
  await expect(page.locator('#message')).toHaveText('« Bourrasque » joué sur la carte.'); // le refus précédent ne reste pas affiché
  await expect(page.locator('#journal')).toContainText('« Bourrasque » sur Margaret Hale');
  assert.deepEqual(await effets(), [['fx.trait', { ref: 'p:polype-volant', trait: 'gust', targets: [{ ref: 'pj:hale' }] }]]);

  // Tir de Hale à couvert, avec l'effet choisi
  await cibler(page, 'goule');
  await (await au(page, '#tir-couvert')).check();
  await (await au(page, '#tir-d100')).fill('90');
  await clic('#tirer');
  assert.deepEqual(await effets(), [], 'rien avant la résolution');
  await clic('#resoudre');
  const rate = [['fx.attack', { attackerRef: 'pj:hale', targetRef: 'p:goule', outcome: 'miss', weapon: 'scatter', defence: 'cover' }]];
  assert.deepEqual(await effets(), rate);

  // Santé mentale perdue : un effet, aucun chiffre
  await (await au(page, '#san-cout')).fill('0/1');
  await (await au(page, '#san-d100')).fill('90');
  const perte = page.locator('#san-perte');
  if (await perte.count()) await perte.fill('1');
  await clic('#jet-san');
  assert.deepEqual(await effets(), [['fx.point', { ref: 'pj:hale', point: 'sanity' }]]);

  // Marque posée par le MJ, puis créature renvoyée
  await (await au(page, '#marque-qui')).selectOption('goule');
  await (await au(page, '#marque-quoi')).selectOption({ label: 'En feu' });
  await clic('[data-action="marquer"]');
  await expect(page.locator('#participants .fiche', { hasText: 'Goule' })).toContainText('En feu');
  assert.deepEqual(await effets(), []);
  assert.deepEqual(dernierEtat['p:goule'].markers, ['ablaze']);
  await page.locator('[data-action="renvoyer"]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: process.env.CAPTURE || '/tmp/cthulhu-effets.png', fullPage: true });
  await (await au(page, '#renvoyer-qui')).selectOption('goule');
  await clic('[data-action="renvoyer"]');
  assert.deepEqual(await effets(), [['fx.death', { ref: 'p:goule', cause: 'banished' }]]);
  assert.equal(await page.locator('#renvoyer-qui option').count(), 1, 'la goule n’est plus proposée');

  // Annuler puis rétablir : ni le tir, ni la SAN, ni le pouvoir ne se rejouent
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /Annuler/ }).first().click();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /Rétablir/ }).first().click();
  assert.deepEqual((await effets()).filter(([type]) => !['fx.undo', 'fx.death'].includes(type)), []);
  await montrer('Margaret Hale : Lancer un sort', '');
  assert.deepEqual(await effets(), [['fx.spell', { casterRef: 'pj:hale', outcome: 'cast', domain: 'mythos' }]], 'seul le nouvel effet part');
  assert.deepEqual(erreurs, []);
  console.log('PASS — effets de Cthulhu envoyés à la carte : arme choisie, couvert, SAN, pouvoir montré, marque, renvoi, annulation');
} finally {
  await navigateur.close();
  await close();
}
