// Imperium, armes de l'Inquisition à l'écran (IPG p. 77-93) : réserve faite avant l'arrivée des effets, copie d'une arme
// depuis la Bibliothèque, munition choisie au tir, dé d'armure du démon, anéantissement. À lancer sous timeout 120.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { au } from './helpers/ecran-jeu.mjs';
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
  for (const id of ['baton-de-vrai-nom', 'marteau-nemesis-une-main']) await clic(`[data-action="copier-arme"][data-id="${id}"]`);
  await expect(page.locator('#message')).toContainText('copiée dans la réserve');
  await clic('#onglet-preparer');
  await clic('[data-action="modifier-profil"][data-id="vex"]');
  await page.locator('#form-profil [name=armes][value="marteau-nemesis-une-main"]').check();
  await page.locator('#form-profil [name=armes][value="baton-de-vrai-nom"]').check();
  await page.locator('#form-profil [name=protections][value="truesilver-weave"]').check();
  await page.locator('#form-profil').getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.locator('#message')).toContainText('Profil enregistré');

  // Rencontre ; sans elle, « Aller à Préparer » ramène à la réserve
  await clic('#onglet-jouer');
  await page.getByRole('button', { name: 'Aller à Préparer' }).click();
  await expect(page.locator('#panneau-preparer')).toBeVisible();
  await page.locator('[data-compo="vex"]').check();
  await page.locator('[data-compo="sanguinaire"]').fill('2');
  await page.locator('[data-compo="sanguinaire"]').dispatchEvent('change');
  await clic('#composer');
  await clic('#commencer');
  await clic('[data-egalite-init]'); // les deux démons ont la même initiative
  await expect(page.locator('#action')).toContainText('Au tour de Vex');

  // Tir : la munition psybolt est proposée au bolter ancien, le dé d'armure du démon est demandé
  const munition = await au(page, '[data-option-arme="munition"]');
  await expect(munition).toBeVisible();
  await munition.selectOption('munitions-psybolt');
  // Changer l'arme de mêlée ne touche pas à la munition ; le vrai nom gravé ne vaut que pour la cible choisie
  await (await au(page, '#melee-arme')).selectOption('baton-de-vrai-nom');
  await expect(munition).toHaveValue('munitions-psybolt');
  const vraiNom = page.locator('[data-option-arme="vrai-nom"]');
  await vraiNom.check();
  const cibles = await page.locator('#melee-cible option').evaluateAll(l => l.map(o => o.value));
  assert.equal(cibles.length, 2);
  await page.locator('#melee-cible').selectOption(cibles[1]);
  await expect(vraiNom).not.toBeChecked();
  await page.locator('#melee-cible').selectOption(cibles[0]);
  await expect(vraiNom).toBeChecked();
  await page.locator('#melee-arme').selectOption('marteau-nemesis-une-main');
  await (await au(page, '#tir-defense')).selectOption('aucune');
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

  // Les démons jouent, puis Vex revient : sa munition est toujours là
  for (let i = 0; i < 6; i++) {
    for (const c of await page.locator('#des-tour input[data-champ-des]').all()) await c.fill('1');
    await clic('#fin-tour');
    if (i && await page.locator('#action h3', { hasText: 'Au tour de Vex' }).count()) break;
    await expect(page.locator('#action')).toContainText('Au tour de');
  }
  await expect(page.locator('#action')).toContainText('Au tour de Vex');
  await expect(page.locator('[data-option-arme="munition"]')).toHaveValue('munitions-psybolt');
  while (!(await page.locator('#des-tir input[data-champ-des]').count()) || await page.locator('#journal').getByText('Démon mineur').count()) await clic('#annuler');

  // Mêlée : le marteau Nemesis anéantit le démon qui rate sa Discipline, sans dé d'armure
  await (await au(page, '#melee-arme')).selectOption('marteau-nemesis-une-main');
  await page.locator('#melee-defense').selectOption('aucune');
  const casesMelee = page.locator('#des-melee input[data-champ-des]');
  await casesMelee.first().fill('45');
  await expect(page.locator('#des-melee')).not.toContainText('Armure de démon mineur');
  // Discipline du démon, et Endurance (Douleur) si les dégâts la demandent
  for (const c of await page.locator('#des-melee label').all()) if ((await c.locator('input').inputValue()) === '') await c.locator('input').fill('90');
  await clic('#attaquer');
  await expect(page.locator('#journal')).toContainText('le démon est anéanti (IPG p. 78)');
  // La cible d'un pouvoir est le choix d'un psyker : elle ne passe pas au psyker suivant
  const { vex } = Object.fromEntries(reserve.profils.map(p => [p.id, p]));
  const deux = { ...reserve, profils: [...reserve.profils, { ...vex, id: 'lys', nom: 'Lys', initiativeFixe: 8 }] };
  const autre = await navigateur.newContext({ viewport: { width: 1400, height: 900 }, serviceWorkers: 'block' });
  await blockExternalNetwork(autre, port);
  const p2 = await autre.newPage();
  p2.on('pageerror', e => erreurs.push(e.message));
  await p2.goto(origin + '/imperium/');
  await expect(p2.locator('body[data-pret="1"]')).toHaveCount(1);
  await p2.locator('#fichier-import').setInputFiles({ name: 'deux.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve: deux } })) });
  await expect(p2.locator('#message')).toContainText('Sauvegarde chargée');
  await p2.locator('#onglet-preparer').click();
  for (const id of ['vex', 'lys']) await p2.locator(`[data-compo="${id}"]`).check();
  await p2.locator('[data-compo="sanguinaire"]').fill('1');
  await p2.locator('[data-compo="sanguinaire"]').dispatchEvent('change');
  await p2.locator('#composer').click();
  await p2.locator('#commencer').click();
  await expect(p2.locator('#action')).toContainText('Au tour de Vex');
  await p2.locator('#psy-cible').selectOption('p:sanguinaire', { force: true });
  await expect(p2.locator('#psy-cible')).toHaveValue('p:sanguinaire');
  await p2.locator('#fin-tour').click();
  await expect(p2.locator('#action')).toContainText('Au tour de Lys');
  await expect(p2.locator('#psy-cible')).toHaveValue('');
  assert.deepEqual(erreurs, []);
  console.log('PASS — réserve ancienne, copie d’une arme, munition psybolt, dé d’armure du démon, Nemesis, cible de pouvoir');
} finally { await navigateur.close(); await close(); }
