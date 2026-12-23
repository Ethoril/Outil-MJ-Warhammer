// Fenêtre « Auras » et envoi à la carte (contrat de liaison §10.2) dans les quatre jeux : déclarer une aura du livre, la voir dans la
// liste, la finir, avec les messages reçus sur le BroadcastChannel (la carte est simulée par un écouteur de la page).
// Warhammer : rencontre R20 chargée dans le Store ; les trois autres jeux : rencontre composée à l'écran.
// À lancer sous `timeout 120` : timeout 120 node tests/auras-carte.browser.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { MAP_LINK_CHANNEL } from '../js/core/map-link-protocol.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const r20 = JSON.parse(readFileSync(new URL('./fixtures/rencontre-r20.json', import.meta.url), 'utf8'));

/** Messages de l'outil MJ vus sur le canal, d'un type donné, depuis le dernier `vider`. */
const recus = (page, ...types) => page.evaluate(wanted => window.__carte.filter(m => wanted.includes(m.type)).map(m => ({ type: m.type, payload: m.payload })), types);
const vider = page => page.evaluate(() => { window.__carte.length = 0; });

const jeux = [
  { id: 'warhammer', url: '/index.html', livre: 'Rod of Corruption', nom: 'Rod of Corruption', rayon: '3', nature: 'zone', fixed: true,
    async preparer(page) {
      await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block', null, { timeout: 20000 });
      await page.evaluate(async data => { const { Store } = await import('/js/main.js'); await Store.ready; await Store.loadFromJSON(data); }, r20);
    } },
  { id: 'ombre', url: '/ombre/', livre: 'Source de vie', nom: 'Source de vie', rayon: '2', nature: 'zone', fixed: false,
    async preparer(page) {
      await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
      const reserve = page.locator('#panneau-preparer');
      await reserve.locator('input[data-compo="gobelin"]').fill('1');
      await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
      await expect(page.locator('#participants')).toContainText('Gobelin');
    } },
  { id: 'cthulhu', url: '/cthulhu/', livre: 'Hastur', nom: 'Hastur', rayon: '20', nature: 'zone', fixed: true,
    async preparer(page) {
      await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
      const reserve = page.locator('#panneau-preparer');
      await reserve.locator('input[data-compo="goule"]').fill('1');
      await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
      await expect(page.locator('#participants')).toContainText('Goule');
    } },
  { id: 'imperium', url: '/imperium/', livre: 'Nightshroud', nom: 'Nightshroud', rayon: '', nature: 'darkness', fixed: false,
    async preparer(page) {
      await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
      const reserve = page.locator('#panneau-preparer');
      await reserve.locator('input[data-compo="ganger"]').fill('1');
      await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
      await expect(page.locator('#participants')).toContainText('Ganger');
    } }
];

async function parcours(browser, origin, port, jeu) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await blockExternalNetwork(context, port ?? origin);
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.addInitScript(canal => { window.__carte = []; new BroadcastChannel(canal).onmessage = event => window.__carte.push(event.data); }, MAP_LINK_CHANNEL);
  await page.goto(`${origin}${jeu.url}`);

  const bouton = page.locator('#auras-carte-bouton');
  await jeu.preparer(page);

  // Le bouton est là dès qu'une rencontre existe, carte connectée ou non (ici : aucune carte n'a répondu).
  await expect(bouton).toBeVisible();
  await expect(bouton).toHaveText('Auras');
  await expect(page.locator('#map-link-indicator')).toHaveAttribute('data-state', 'disconnected');

  await vider(page);
  await bouton.click();
  const dialogue = page.getByRole('dialog', { name: 'Auras sur la carte' });
  await expect(dialogue).toBeVisible();
  await expect(dialogue).toContainText('Aucune aura en cours.');

  // Warhammer : une Zone d'Effet est un diamètre ; le rappel vaut pour les deux écritures du livre (AoE, ZdE), pas pour un rayon.
  if (jeu.id === 'warhammer') {
    for (const nom of ['Bouclier anti-flèches', 'Hush']) {
      await dialogue.locator('[name=livre]').selectOption({ label: nom });
      await expect(dialogue.locator('.auras-rappel')).toContainText('diamètre');
    }
    await dialogue.locator('[name=livre]').selectOption({ label: 'Frisson du givre' });
    await expect(dialogue.locator('.auras-rappel')).toBeHidden();
  }

  // « Du livre » : prérempli, avec la source ; ce que le livre ne chiffre pas reste vide.
  await dialogue.locator('[name=livre]').selectOption({ label: jeu.livre });
  await expect(dialogue.locator('[name=nom]')).toHaveValue(jeu.nom);
  await expect(dialogue.locator('[name=rayon]')).toHaveValue(jeu.rayon);
  await expect(dialogue.locator('[name=nature]')).toHaveValue(jeu.nature);
  await expect(dialogue.locator('.auras-livre-info')).toContainText('Source :');
  if (jeu.id === 'imperium') {
    // Nightshroud : le livre ne chiffre ni le rayon ni l'obscurité (« Your Zone »). Refus lisible, la fenêtre reste ouverte.
    await expect(dialogue.locator('[name=obscures]')).toBeVisible();
    await dialogue.getByRole('button', { name: 'Déclarer l’aura' }).click();
    await expect(dialogue.getByRole('alert')).toContainText('rayon');
    await dialogue.locator('[name=rayon]').fill('4,5');
    await dialogue.getByRole('button', { name: 'Déclarer l’aura' }).click();
    await expect(dialogue.getByRole('alert')).toContainText('ténèbres');
    await dialogue.locator('[name=obscures]').selectOption('partial');
  } else {
    await expect(dialogue.locator('[name=obscures]')).toBeHidden();
  }
  await dialogue.getByRole('button', { name: 'Déclarer l’aura' }).click();

  // La fenêtre reste ouverte, la liste se met à jour, le bouton compte, la carte reçoit mj.aura.
  await expect(dialogue).toBeVisible();
  await expect(dialogue.getByRole('alert')).toBeHidden();
  await expect(dialogue.locator('.auras-liste')).toContainText(jeu.nom);
  await expect(dialogue.locator('.auras-liste')).toContainText('jusqu’à ce que vous la finissiez');
  await expect(bouton).toHaveText('Auras (1)');
  const posees = await recus(page, 'mj.aura');
  assert.equal(posees.length, 1, `${jeu.id} : un seul mj.aura`);
  const aura = posees[0].payload;
  assert.match(aura.auraId, /^aura-./);
  assert.match(aura.ref, /^p:./);
  assert.equal(aura.label, jeu.nom);
  assert.equal(aura.kind, jeu.nature);
  assert.equal(aura.radiusCells, jeu.id === 'imperium' ? 4.5 : Number(jeu.rayon));
  assert.equal('fixed' in aura, jeu.fixed, `${jeu.id} : fixed ${jeu.fixed}`);
  if (jeu.id === 'imperium') assert.equal(aura.obscures, 'partial');

  // Texte du MJ échappé : un nom avec du HTML s'affiche tel quel, sans rien interpréter.
  await dialogue.locator('[name=livre]').selectOption('');
  await dialogue.locator('[name=nom]').fill('<b>gras</b>');
  await dialogue.locator('[name=rayon]').fill('1');
  await dialogue.getByRole('button', { name: 'Déclarer l’aura' }).click();
  await expect(bouton).toHaveText('Auras (2)');
  assert.equal(await dialogue.locator('.auras-liste b').count(), 0, 'aucun HTML interprété');
  await expect(dialogue.locator('.auras-liste')).toContainText('<b>gras</b>');

  // Finir les deux : mj.auraEnd pour chacune, liste vide.
  await vider(page);
  await dialogue.getByRole('button', { name: /^Finir l’aura <b>gras<\/b>/ }).click();
  await expect(bouton).toHaveText('Auras (1)');
  await dialogue.getByRole('button', { name: new RegExp(`^Finir l’aura ${jeu.nom}`) }).click();
  await expect(dialogue.locator('.auras-liste')).toContainText('Aucune aura en cours.');
  await expect(bouton).toHaveText('Auras');
  const finies = await recus(page, 'mj.auraEnd');
  assert.equal(finies.length, 2);
  assert.ok(finies.some(message => message.payload.auraId === aura.auraId));

  // Échap ferme, le focus revient au bouton.
  await page.keyboard.press('Escape');
  await expect(dialogue).toBeHidden();
  await expect(bouton).toBeFocused();

  // Annuler (↶) défait la dernière déclaration ou fin : l'aura revient sur la carte.
  await vider(page);
  await page.locator('#annuler, #btn-undo').first().click();
  await expect.poll(async () => (await recus(page, 'mj.aura')).length).toBe(1);
  await expect(bouton).toHaveText('Auras (1)');
  assert.deepEqual(erreurs, [], `${jeu.id} : aucune erreur de page`);
  await context.close();
}

async function main() {
  const { origin, close } = await startStaticServer({ root });
  const browser = await launchBrowser();
  const resultats = [];
  try {
    for (const jeu of jeux) {
      try { await parcours(browser, origin, null, jeu); resultats.push(`PASS — auras sur la carte : ${jeu.id}`); }
      catch (erreur) { resultats.push(`FAIL — auras sur la carte : ${jeu.id} : ${erreur.stack ?? erreur.message}`); }
    }
  } finally {
    await browser.close();
    await close();
  }
  resultats.forEach(r => console.log(r));
  if (resultats.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
}

main().catch(erreur => { console.error(`✖ auras-carte — ${erreur.message}`); process.exitCode = 1; });
