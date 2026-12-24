// K5 (recette I6-I9) : un dé saisi d'Imperium (1d10, 1d5…) est borné comme le dé. Une durée 90 pour « 1d10 » est
// refusée comme un d100 hors bornes : même message, case marquée invalide et focus, rien n'est appliqué.
// La valeur juste (3) passe ensuite. Même contrôle sur la Mine cérébrale. À lancer sous timeout 120.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { creerReserve, ajouterProfil, ajouterArme } from '../imperium/profils.js';
import { trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';

let reserve = creerReserve();
for (const id of ['grenade-hallucinogene', 'mine-cerebrale-empyrienne', 'epee']) reserve = ajouterArme(reserve, trouverArmeCatalogue(id));
const base = { carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: { Mêlée: 60, Tir: 60 }, armure: 0, destinMax: 3 };
reserve = ajouterProfil(reserve, { ...base, id: 'vex', nom: 'Vex', kind: 'PJ', camp: 'pj', initiativeFixe: 9, armes: ['grenade-hallucinogene', 'mine-cerebrale-empyrienne'] });
reserve = ajouterProfil(reserve, { ...base, id: 'gros', nom: 'Gros', kind: 'PNJ', role: 'elite', camp: 'ennemi', initiativeFixe: 5, armes: ['epee'] });

const { origin, port, close } = await startStaticServer();
const navigateur = await launchBrowser();
try {
  const contexte = await navigateur.newContext({ viewport: { width: 1400, height: 900 }, serviceWorkers: 'block' });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(origin + '/imperium/');
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  const clic = sel => page.locator(sel).first().click();
  await page.locator('#fichier-import').setInputFiles({ name: 'essai.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve } })) });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');

  await clic('#onglet-preparer');
  await clic('[data-action="ajouter-zone"]');
  await page.locator('[data-compo="vex"]').check();
  await page.locator('[data-compo="gros"]').fill('1');
  await page.locator('[data-compo="gros"]').dispatchEvent('change');
  await clic('#composer');
  await clic('#commencer');
  await expect(page.locator('#action')).toContainText('Au tour de Vex');

  // I6 : gaz hallucinogène sur la zone 2
  await page.locator('#zone-arme').selectOption('grenade-hallucinogene');
  await page.locator('#zone-visee').selectOption({ label: 'Zone 2' });
  await page.locator('#des-zone input').fill('30');
  await clic('#attaquer-zone');
  await expect(page.locator('[data-action="dissiper-nuage"]')).toContainText('Gaz hallucinogène, 3 round(s)');

  // I7 : Vex entre dans la zone, trois dés demandés (Endurance d100, durée 1d10, effet d100)
  await page.locator('[data-zone-p="vex"]').selectOption({ label: 'Zone 2' });
  await expect(page.locator('#decision')).toContainText('Vex entre dans une zone qui l’affecte');
  const cases = page.locator('#des-entree-zone input');
  assert.equal(await cases.count(), 3);
  const journalAvant = await page.locator('#journal').innerText();

  // I8 avec une durée 90 : refus, même forme que le d100 hors bornes
  await cases.nth(0).fill('95');
  await cases.nth(1).fill('90');
  await cases.nth(2).fill('65');
  await clic('#entree-zone');
  await expect(page.locator('#message')).toContainText(': 90 est hors limites (un entier de 1 à 10 attendu).');
  await expect(cases.nth(1)).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await cases.nth(1).evaluate(el => el === document.activeElement), true, 'le focus va sur la durée');
  await expect(page.locator('#decision')).toContainText('Vex entre dans une zone qui l’affecte');
  assert.equal(await page.locator('#journal').innerText(), journalAvant, 'rien n’est appliqué');
  await expect(page.locator('tr[data-participant="vex"] [data-action="retirer-etat"]')).toHaveCount(0);

  // Le d100 hors bornes donne le même message (référence du geste)
  await cases.nth(1).fill('3');
  await cases.nth(2).fill('165');
  await clic('#entree-zone');
  await expect(page.locator('#message')).toContainText(': 165 est hors limites (un entier de 1 à 100 attendu).');
  await expect(cases.nth(2)).toHaveAttribute('aria-invalid', 'true');

  // Valeur non entière pour la durée : refusée aussi
  await cases.nth(1).fill('2.5');
  await cases.nth(2).fill('65');
  await clic('#entree-zone');
  await expect(page.locator('#decision')).toContainText('Vex entre dans une zone qui l’affecte');
  await expect(cases.nth(1)).toHaveAttribute('aria-invalid', 'true');

  // Puis 3 est accepté
  await cases.nth(1).fill('3');
  await clic('#entree-zone');
  await expect(page.locator('#decision')).toHaveCount(0);
  await expect(page.locator('[data-action="terminer-effet"]')).toContainText('3 round(s)');
  await clic('[data-action="terminer-effet"]');
  await clic('[data-action="dissiper-nuage"]');

  // I9 : Mine cérébrale, durée hors du dé refusée, puis 2 acceptée
  await page.locator('#mine-cible').selectOption({ label: 'Gros' });
  const mine = page.locator('#des-mine input');
  const desMine = await mine.nth(1).getAttribute('data-des');
  await mine.first().fill('90');
  await mine.nth(1).fill('6');
  await clic('#mine-declencher');
  await expect(page.locator('#message')).toContainText(': 6 est hors limites (un entier de 1 à 5 attendu).');
  await expect(mine.nth(1)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('tbody', { hasText: /Mine cérébrale, \d+ round/ })).toHaveCount(0);
  await mine.nth(1).fill('2');
  await clic('#mine-declencher');
  await expect(page.locator('tbody')).toContainText(['Mine cérébrale, 2 round(s)']);
  assert.deepEqual(erreurs, []);
  console.log(`PASS — K5 : durée 1d10 à 90 refusée comme un d100, non entier refusé, 3 accepté ; mine (${desMine}) à 6 refusée, 2 acceptée`);
} finally { await navigateur.close(); await close(); }
