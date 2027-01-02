// Imperium, à l'écran : ce que la page envoie à la carte (contrat §9), vu sur le BroadcastChannel par une carte simulée. Attaque de zone sur
// deux pions, visée vers la cible choisie, mise en scène d'un PNJ, et refus dit au MJ quand aucune carte n'est là.
// À lancer sous `timeout 120` : timeout 120 node tests/imperium-effets-carte.browser.mjs
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { au } from './helpers/ecran-jeu.mjs';
import { MAP_LINK_CHANNEL } from '../js/core/map-link-protocol.js';
import { creerReserve, ajouterArme, ajouterProfil } from '../imperium/profils.js';
import { trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';
import { validerMessage } from './fixtures/liaison-carte-exemples.mjs';

let reserve = creerReserve();
for (const id of ['grenade-fragmentation', 'fusil-de-sniper']) reserve = ajouterArme(reserve, trouverArmeCatalogue(id));
const base = { carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: { Tir: 60 }, armure: 0, destinMax: 3 };
reserve = ajouterProfil(reserve, { ...base, id: 'vex', nom: 'Vex', kind: 'PJ', camp: 'pj', initiativeFixe: 9, armes: ['grenade-fragmentation', 'fusil-de-sniper'] });
for (const [i, nom] of ['Gros', 'Grand'].entries()) reserve = ajouterProfil(reserve, { ...base, id: nom.toLowerCase(), nom, kind: 'PNJ', role: 'elite', camp: 'ennemi', initiativeFixe: 5 - i, armes: [] });

const { origin, port, close } = await startStaticServer();
const navigateur = await launchBrowser();
try {
  const contexte = await navigateur.newContext({ viewport: { width: 1400, height: 900 }, serviceWorkers: 'block' });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.addInitScript(nom => {
    window.__carte = [];
    const canal = new BroadcastChannel(nom);
    canal.onmessage = event => window.__carte.push(event.data);
    window.__brancher = () => canal.postMessage({ v: 3, type: 'map.hello', seq: 1, at: Date.now(), from: 'map', payload: {} });
  }, MAP_LINK_CHANNEL);
  await page.goto(origin + '/imperium/');
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  const clic = sel => page.locator(sel).first().click();
  /** Effets partis depuis le dernier appel, tous conformes au contrat. */
  const effets = async () => {
    const messages = await page.evaluate(() => window.__carte.splice(0).filter(m => m.type.startsWith('fx.')));
    for (const m of messages) assert.deepEqual(validerMessage(m), [], m.type);
    return messages.map(m => [m.type, m.payload]);
  };
  await page.locator('#fichier-import').setInputFiles({ name: 'essai.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve } })) });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  await clic('#onglet-preparer');
  await page.locator('[data-compo="vex"]').check();
  for (const id of ['gros', 'grand']) { await page.locator(`[data-compo="${id}"]`).fill('1'); await page.locator(`[data-compo="${id}"]`).dispatchEvent('change'); }
  await clic('#composer');
  await clic('#commencer');
  await expect(page.locator('#action')).toContainText('Au tour de Vex');

  // Sans carte : la mise en scène le dit et n'envoie rien
  const scene = page.locator('tr[data-participant="gros"] details');
  assert.equal(await page.locator('tr[data-participant="vex"] details').count(), 0, 'pas de mise en scène pour un PJ');
  await (await au(page, 'tr[data-participant="gros"] details summary')).click();
  await scene.getByRole('button', { name: 'Apparition' }).click();
  await expect(page.locator('#message')).toContainText('La carte n’est pas connectée');
  assert.deepEqual(await effets(), []);

  await page.evaluate(() => window.__brancher());
  await expect(page.locator('#map-link-indicator')).toHaveAttribute('data-state', 'connected');
  if (!await scene.evaluate(d => d.open)) await (await au(page, 'tr[data-participant="gros"] details summary')).click();
  await scene.getByRole('button', { name: 'Apparition' }).click();
  assert.deepEqual(await effets(), [['fx.trait', { ref: 'p:gros', trait: 'reveal' }]]);
  await scene.getByRole('button', { name: 'Disparition dans l’ombre' }).click();
  assert.deepEqual(await effets(), [['fx.trait', { ref: 'p:gros', trait: 'vanish' }]]);

  await (await au(page, '#tir-cible')).selectOption('grand');
  await (await au(page, '[data-action="viser"]')).first().click();
  assert.deepEqual(await effets(), [['fx.action', { ref: 'pj:vex', action: 'aim', targets: [{ ref: 'p:grand' }] }]]);

  // Attaque de zone sans esquive : Vex, Gros et Grand sont dans la même zone
  await au(page, '#zone-esquive');
  const zone = page.locator('fieldset', { has: page.locator('[data-action="attaquer-zone"], #attaquer-zone') }).last();
  await zone.locator('select[id*="esquive"]').selectOption('aucune');
  await zone.locator('input[data-champ-des]').first().fill('21');
  await zone.locator('input[data-champ-des]').first().blur();
  for (const champ of await page.locator('#des-zone input[data-champ-des]').all()) if (!await champ.inputValue()) await champ.locator('xpath=./following-sibling::button[1]').click();
  await zone.getByRole('button', { name: /zone|Lancer l/i }).last().click();
  const [[type, coup]] = await effets();
  assert.deepEqual([type, coup.attackerRef, coup.targetRef, coup.weapon, coup.outcome], ['fx.attack', 'pj:vex', 'p:gros', 'bomb', 'hit']);
  assert.ok(coup.others.some(o => o.ref === 'p:grand' && o.damage > 0), 'le second pion touché part avec le premier');
  assert.deepEqual(erreurs, []);
  console.log('PASS — effets d’Imperium envoyés à la carte : zone à plusieurs cibles, visée, mise en scène');
} finally {
  await navigateur.close();
  await close();
}
