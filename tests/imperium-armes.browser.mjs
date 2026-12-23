// Imperium, armes de l'Inquisition à l'écran (IPG p. 77-93) : réserve faite avant l'arrivée des effets, copie d'une arme
// depuis la Bibliothèque, munition choisie au tir, dé d'armure du démon, anéantissement. À lancer sous timeout 120.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { creerReserve, ajouterProfil, ajouterArme } from '../imperium/profils.js';
import { copierProfilPourReserve, trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';

const sans = (o, ...cles) => Object.fromEntries(Object.entries(o).filter(([k]) => !cles.includes(k)));
let reserve = ajouterArme(creerReserve(), sans(trouverArmeCatalogue('bolter'), 'famille'));
reserve = copierProfilPourReserve('sanguinaire', reserve).reserve;
reserve = { ...reserve, profils: reserve.profils.map(p => ({ ...sans(p, 'demon', 'armureDes'), initiativeFixe: 1 })) }; // copie d'avant le lot
reserve = ajouterProfil(reserve, {
  id: 'vex', nom: 'Vex', kind: 'PJ', camp: 'pj', initiativeFixe: 9, armure: 2, destinMax: 3, armes: ['bolter'],
  carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 50, Int: 40, Per: 40, FM: 45, Soc: 40 }, competences: { Mêlée: 60, Tir: 60 },
  psyker: { assermente: true, seuilWarpBonus: 0, pouvoirs: ['chatiment'] }
});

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

  // Bibliothèque -> réserve -> fiche
  await clic('#onglet-bibliotheque');
  await clic('[data-action="biblio-onglet"][data-onglet="armes"]');
  await clic('[data-action="copier-arme"][data-id="marteau-nemesis-une-main"]');
  await expect(page.locator('#message')).toContainText('copiée dans la réserve');
  await clic('#onglet-preparer');
  await clic('[data-action="modifier-profil"][data-id="vex"]');
  await page.locator('#form-profil [name=armes][value="marteau-nemesis-une-main"]').check();
  await page.locator('#form-profil [name=protections][value="truesilver-weave"]').check();
  await page.locator('#form-profil').getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.locator('#message')).toContainText('Profil enregistré');

  // Rencontre
  await page.locator('[data-compo="vex"]').check();
  await page.locator('[data-compo="sanguinaire"]').fill('1');
  await page.locator('[data-compo="sanguinaire"]').dispatchEvent('change');
  await clic('#composer');
  await clic('#commencer');
  await expect(page.locator('#action')).toContainText('Au tour de Vex');

  // Tir : la munition psybolt est proposée au bolter ancien, le dé d'armure du démon est demandé
  const munition = page.locator('[data-option-arme="munition"]');
  await expect(munition).toBeVisible();
  await munition.selectOption('munitions-psybolt');
  await page.locator('#tir-defense').selectOption('aucune');
  const casesTir = page.locator('#des-tir input[data-champ-des]');
  await casesTir.first().fill('45');
  await expect(page.locator('#des-tir')).toContainText('Armure de démon mineur');
  await page.locator('#des-tir .bouton-lancer').nth(1).click();
  await expect(casesTir.nth(1)).toHaveValue(/^[1-5]$/);
  await casesTir.nth(1).fill('3');
  if (await casesTir.count() > 2) await casesTir.nth(2).fill('20'); // Endurance (Douleur) si les dégâts la demandent
  await expect(munition).toHaveValue('munitions-psybolt'); // les re-sondages ne perdent pas le choix
  await clic('#tirer');
  await expect(page.locator('#journal')).toContainText('Démon mineur : Sanguinaire lance 1d5 = 3');
  await expect(page.locator('#journal')).toContainText(/psybolt/i);
  await expect(page.locator('[data-option-arme="munition"]')).toHaveValue('munitions-psybolt'); // même tireur, même arme

  // Mêlée : le marteau Nemesis anéantit le démon qui rate sa Discipline, sans dé d'armure
  await clic('#annuler');
  await expect(page.locator('#melee-arme')).toHaveValue('marteau-nemesis-une-main');
  await page.locator('#melee-defense').selectOption('aucune');
  const casesMelee = page.locator('#des-melee input[data-champ-des]');
  await casesMelee.first().fill('45');
  await expect(page.locator('#des-melee')).not.toContainText('Armure de démon mineur');
  // Discipline du démon, et Endurance (Douleur) si les dégâts la demandent
  for (const c of await page.locator('#des-melee label').all()) if ((await c.locator('input').inputValue()) === '') await c.locator('input').fill('90');
  await clic('#attaquer');
  await expect(page.locator('#journal')).toContainText('le démon est anéanti (IPG p. 78)');
  assert.deepEqual(erreurs, []);
  console.log('PASS — réserve ancienne, copie d’une arme, munition psybolt, dé d’armure du démon, Nemesis');
} finally { await navigateur.close(); await close(); }
