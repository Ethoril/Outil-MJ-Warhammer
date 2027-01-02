// Imperium, à l'écran et à 390 px : Dispersion d'un bolter avec victime désignée (Core p. 125), lance-grenades sans puis avec
// grenade chargée (p. 130, 134), lance-flammes visant une zone (p. 124), carabine laser au Tir rapide de rang 2 (p. 132), Traits d'un participant et abjuration par une Sœur de bataille (p. 332). À lancer sous timeout 120.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { au } from './helpers/ecran-jeu.mjs';
import { creerReserve, ajouterProfil, ajouterArme } from '../imperium/profils.js';
import { trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';

let reserve = creerReserve();
for (const id of ['bolter', 'lance-grenades', 'lance-flammes', 'carabine-laser', 'epee']) reserve = ajouterArme(reserve, trouverArmeCatalogue(id));
const base = { carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: { Mêlée: 60, Tir: 60, 'Tir (Artillerie)': 60 }, armure: 0, destinMax: 3 };
reserve = ajouterProfil(reserve, { ...base, id: 'vex', nom: 'Vex', kind: 'PJ', camp: 'pj', initiativeFixe: 9, armes: ['bolter', 'lance-grenades', 'lance-flammes', 'carabine-laser'] });
reserve = ajouterProfil(reserve, { ...base, id: 'gros', nom: 'Gros', kind: 'PNJ', role: 'elite', camp: 'ennemi', initiativeFixe: 5, armes: ['epee'] });
reserve = ajouterProfil(reserve, { ...base, id: 'petit', nom: 'Petit', kind: 'PNJ', capacites: ['nier-sorcier'], traitsTexte: 'Abjurer le sorcier : trait d’essai (p. 332).', role: 'elite', camp: 'ennemi', initiativeFixe: 4, armes: ['epee'] });

const { origin, port, close } = await startStaticServer();
const navigateur = await launchBrowser();
try {
  const contexte = await navigateur.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: 'block' });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(origin + '/imperium/');
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  const clic = sel => page.locator(sel).first().click();
  const journal = () => page.locator('#journal').innerText();
  const remplirDes = async zone => { const champs = page.locator(zone + ' input[data-champ-des]'); for (let i = 0; i < await champs.count(); i++) await champs.nth(i).fill('5'); };
  await page.locator('#fichier-import').setInputFiles({ name: 'essai.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve } })) });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');

  await clic('#onglet-preparer');
  await page.locator('[data-compo="vex"]').check();
  for (const id of ['gros', 'petit']) { await page.locator(`[data-compo="${id}"]`).fill('1'); await page.locator(`[data-compo="${id}"]`).dispatchEvent('change'); }
  await clic('#composer');
  await clic('#commencer');
  await expect(page.locator('#action')).toContainText('Au tour de Vex');

  // Bolter (Dispersion native) : le champ des victimes paraît, lisible à 390 px ; Petit, désigné, esquive (5) le souffle
  await page.locator('#tir-arme').selectOption('bolter');
  await expect(page.locator('#tir-dispersion-champ')).toBeVisible();
  const boite = await page.locator('#tir-dispersion').boundingBox();
  assert.ok(boite.x >= 0 && boite.x + boite.width <= 390, `liste des victimes dans l’écran : ${JSON.stringify(boite)}`);
  await page.locator('#tir-cible').selectOption({ label: 'Gros' });
  await page.locator('#tir-defense').selectOption('aucune');
  await page.locator('#tir-dispersion').selectOption([{ label: 'Petit' }]);
  await remplirDes('#des-tir');
  await clic('#tirer');
  await expect(page.locator('#journal')).toContainText('esquive le souffle');
  assert.match(await journal(), /Petit — Réflexes \(Esquive\)/);
  assert.deepEqual(await page.locator('#tir-dispersion').evaluate(l => [...l.selectedOptions].map(o => o.text)), [], 'les victimes sont oubliées après le tir');

  // Carabine laser : Rafale et Tir rapide (rang 2 fixé par le MJ, absent p. 132)
  await page.locator('#tir-arme').selectOption('carabine-laser');
  assert.deepEqual(await page.locator('#tir-mode option').evaluateAll(l => l.map(o => o.value)), ['normal', 'rafale', 'rapide-spread', 'rapide-degats']);
  await expect(page.locator('#tir-dispersion-champ')).toBeHidden();

  // Lance-grenades : sans grenade, refus clair ; grenade krak chargée, le tir part
  await page.locator('#tir-arme').selectOption('lance-grenades');
  const munition = page.locator('#tir-options [data-option-arme="projectile"]');
  await expect(munition).toBeVisible();
  await clic('#tirer');
  await expect(page.locator('#journal')).toContainText('choisissez la grenade');
  await expect(page.locator('#tir-dispersion-champ')).toBeHidden();
  await munition.selectOption('grenade-krak');
  await expect(page.locator('#tir-dispersion-champ')).toBeVisible(); // Dispersion de la grenade krak (p. 136)
  await page.locator('#tir-defense').selectOption('aucune');
  await remplirDes('#des-tir');
  await clic('#tirer');
  await expect(page.locator('#journal')).toContainText('Lance-grenades (Grenade krak)');

  // Lance-flammes sur une zone : danger mineur affiché sur la zone
  await (await au(page, '#zone-arme')).selectOption('lance-flammes');
  await clic('#attaquer-zone');
  await expect(page.locator('[data-action="dissiper-nuage"]')).toContainText('Flammes du lance-flammes, 2 round(s)');
  // Traits du profil sous le nom, repliés, et gardés ouverts au rendu suivant
  const traits = page.locator('details.traits-profil[data-traits-de="petit"]');
  await expect(traits).toHaveCount(1);
  assert.equal(await traits.evaluate(d => d.open), false);
  await (await au(page, 'details.traits-profil[data-traits-de="petit"] summary')).click();
  await expect(traits).toContainText('trait d’essai');
  await page.locator('details.domaine[data-domaine="psychique"]').evaluate(d => { d.open = true; });
  await (await au(page, '#abj-difficulte')).selectOption('difficile');
  await remplirDes('#des-abjuration');
  await clic('#abjurer');
  await expect(page.locator('#journal')).toContainText('test de FM Difficile, Réaction utilisée');
  assert.equal(await traits.evaluate(d => d.open), true);
  const debord = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(debord <= 0, 'pas de défilement horizontal : ' + debord);
  assert.deepEqual(erreurs, []);
  console.log('PASS — Dispersion avec victime, carabine laser, lance-grenades chargé, lance-flammes sur une zone (390 px)');
} finally { await navigateur.close(); await close(); }
