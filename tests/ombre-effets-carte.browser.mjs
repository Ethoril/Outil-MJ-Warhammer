// L'Ombre du Seigneur Démon, à l'écran : ce que la page envoie à la carte (contrat §9), vu sur le BroadcastChannel par une carte simulée.
// Tir derrière un abri, pouvoir de créature montré vers sa cible, refus sans cible ou sans carte, annulation sans rejeu.
// À lancer sous `timeout 120` : timeout 120 node tests/ombre-effets-carte.browser.mjs
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { MAP_LINK_CHANNEL } from '../js/core/map-link-protocol.js';
import { creerReserve, ajouterProfil } from '../ombre/profils.js';
import { BESTIAIRE } from '../ombre/donnees/bestiaire.js';
import * as SEANCE from '../ombre/seance.js';
import { validerMessage } from './fixtures/liaison-carte-exemples.mjs';

let reserve = ajouterProfil(creerReserve(), { id: 'lyna', nom: 'Lyna', kind: 'PJ', camp: 'pj', sante: 14, vitesse: 10, gabarit: '1', folie: 0, corruption: 0, perception: 10,
  attributs: { force: 12, agilite: 12, intellect: 13, volonte: 11 }, attaques: [{ nom: 'Arc', type: 'distance', bonus: 4, avantages: 0, degats: '1d6' },
    { nom: 'Pistolet', type: 'distance', bonus: 0, avantages: 0, degats: '2d6' }] });
reserve = ajouterProfil(reserve, { ...BESTIAIRE.find(c => c.nom === 'Dragon'), id: 'dragon' });

const { origin, port, close } = await startStaticServer();
const navigateur = await launchBrowser();
try {
  const contexte = await navigateur.newContext({ viewport: { width: 1400, height: 900 }, serviceWorkers: 'block' });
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
  await page.goto(origin + '/ombre/');
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  const clic = sel => page.locator(sel).first().click();
  /** Effets partis depuis le dernier appel, tous conformes au contrat. */
  const effets = async () => {
    const messages = await page.evaluate(() => window.__carte.splice(0).filter(m => m.type.startsWith('fx.')));
    for (const m of messages) assert.deepEqual(validerMessage(m), [], m.type);
    return messages.map(m => [m.type, m.payload]);
  };
  await page.locator('#fichier-import').setInputFiles({ name: 'essai.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'ombre', format: SEANCE.FORMAT_FICHIER, formatVersion: SEANCE.VERSION_FICHIER, contenu: { reserve } })) });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
  await clic('#onglet-preparer');
  await page.locator('[data-compo="lyna"]').check();
  await page.locator('[data-compo="dragon"]').fill('1');
  await page.locator('[data-compo="dragon"]').dispatchEvent('change');
  await clic('[data-action="composer"]');
  for (const champ of await page.locator('#des-phase input[data-champ-des]').all()) await champ.fill('1');
  await clic('[data-action="commencer-combat"]');
  await expect(page.locator('[data-form="montrer"]')).toBeVisible();

  // Pouvoirs de la fiche et gestes du tireur, même sans participant actif
  const quoi = await page.locator('#montrer-quoi option').allInnerTexts();
  assert.ok(quoi.includes('Dragon : Souffle de feu') && quoi.includes('Lyna : Viser'), quoi.join(', '));
  const montrer = async (nom, cible) => {
    await page.locator('#montrer-quoi').selectOption({ label: nom });
    await page.locator('#montrer-cible').selectOption(cible);
    await clic('[data-action="montrer"]');
  };
  await montrer('Dragon : Souffle de feu', 'lyna');
  await expect(page.locator('#message')).toContainText('La carte n’est pas connectée');
  assert.deepEqual(await effets(), []);

  await page.evaluate(() => window.__brancher());
  await expect(page.locator('#map-link-indicator')).toHaveAttribute('data-state', 'connected');
  await effets();
  await montrer('Dragon : Souffle de feu', '');
  await expect(page.locator('#montrer-cible')).toHaveAttribute('aria-invalid', 'true');
  assert.deepEqual(await effets(), []);
  await montrer('Dragon : Souffle de feu', 'lyna');
  await expect(page.locator('#journal')).toContainText('« Souffle de feu » sur Lyna');
  await expect(page.locator('#message')).toContainText('« Souffle de feu » joué sur la carte');
  const souffle = [['fx.attack', { attackerRef: 'p:dragon', targetRef: 'pj:lyna', outcome: 'hit', weapon: 'breath', element: 'fire' }]];
  assert.deepEqual(await effets(), souffle);
  await montrer('Lyna : Viser', 'dragon');
  assert.deepEqual(await effets(), [['fx.action', { ref: 'pj:lyna', action: 'aim', targets: [{ ref: 'p:dragon' }] }]], 'seul le nouvel effet part');

  // Tir derrière un abri majeur : deux désavantages de plus (p. 51), le muret part avec le coup, le choix revient à « aucun »
  await clic('tr[data-participant="lyna"] [data-tour="rapide"]');
  await expect(page.locator('#attaque-cible')).toBeVisible();
  const des6 = page.locator('[data-form="attaque"] input[data-champ-des="d6"]');
  const sansAbri = await des6.count();
  await page.locator('#attaque-abri').selectOption('majeur');
  assert.equal(await des6.count() - sansAbri, 2);
  await page.screenshot({ path: process.env.CAPTURE || '/tmp/ombre-effets.png' });
  await page.locator('[data-form="attaque"] input[data-champ-des="d20"]').fill('2');
  for (let i = 0; i < await des6.count(); i++) await des6.nth(i).fill('3');
  await clic('#attaquer');
  assert.deepEqual(await effets(), [['fx.attack', { attackerRef: 'pj:lyna', targetRef: 'p:dragon', outcome: 'miss', weapon: 'arrow', defence: 'cover' }]]);
  await expect(page.locator('#attaque-abri')).toHaveValue('aucun');

  // Annuler puis rétablir : rien ne se rejoue
  await page.getByRole('button', { name: /Annuler/ }).first().click();
  await page.getByRole('button', { name: /Rétablir/ }).first().click();
  assert.deepEqual(await effets(), []);
  await montrer('Lyna : Viser', 'dragon');
  assert.equal((await effets()).length, 1, 'après un rétablissement, seul le nouvel effet part');

  // Pistolet (p. 102) : vidé puis rechargé ; un total de 0 ou moins demande 1d6, un impair fait exploser l'arme sur le tireur
  assert.ok(!quoi.some(q => q.startsWith('Lyna : Recharger') || q.includes('enrayée')), 'l’outil s’en charge : plus de bouton à montrer');
  const ligne = page.locator('tr[data-participant="lyna"]');
  await expect(ligne).toContainText('Pistolet : chargée');
  await ligne.getByRole('button', { name: 'Vider : Pistolet de Lyna' }).click();
  await expect(ligne).toContainText('Pistolet : non chargée');
  await page.locator('#attaque-num').selectOption('1');
  await clic('#attaquer');
  await expect(page.locator('#message')).toContainText('arme non chargée');
  assert.deepEqual(await effets(), []);
  await ligne.getByRole('button', { name: 'Recharger : Pistolet de Lyna' }).click();
  assert.deepEqual(await effets(), [['fx.action', { ref: 'pj:lyna', action: 'reload' }]]);
  await page.locator('#attaque-num').selectOption('1');
  await page.locator('#attaque-abri').selectOption('majeur');
  const avant = await des6.count();
  await page.locator('[data-form="attaque"] input[data-champ-des="d20"]').fill('1');
  for (let i = 0; i < avant; i++) await des6.nth(i).fill('6');
  assert.equal(await des6.count(), avant + 1, 'le d6 de l’enrayage apparaît');
  await des6.nth(avant).fill('3');
  await page.locator('[data-form="attaque"] input[data-champ-des="lancer"]').fill('5');
  if (process.env.CAPTURE2) await page.screenshot({ path: process.env.CAPTURE2, fullPage: true });
  await clic('#attaquer');
  assert.deepEqual((await effets())[0], ['fx.attack', { attackerRef: 'pj:lyna', targetRef: 'p:dragon', outcome: 'miss', weapon: 'powder', defence: 'cover', mishap: 'explosion' }]);
  await expect(ligne).toContainText('Pistolet : a explosé');
  await expect(ligne).toContainText('Santé 5/14');
  await page.getByRole('button', { name: /Annuler/ }).first().click();
  await expect(ligne).toContainText('Pistolet : chargée');
  assert.deepEqual(erreurs, []);
  console.log('PASS — effets de L’Ombre envoyés à la carte : abri, pouvoir montré, refus, annulation, rechargement, explosion');
} finally {
  await navigateur.close();
  await close();
}
