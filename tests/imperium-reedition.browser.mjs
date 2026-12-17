// Préparer, réédition sans perte des copies du bestiaire. À lancer sous timeout 120.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { BESTIAIRE_CATALOGUE } from '../imperium/donnees/catalogue.js';
import { creerReserve } from '../imperium/profils.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';

async function charger(page, reserve) {
  const fichier = { jeu: 'imperium', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve } };
  await page.locator('#fichier-import').setInputFiles({
    name: 'essai.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(fichier))
  });
  await expect(page.locator('#message')).toContainText('Sauvegarde chargée');
}

async function exporter(page) {
  const menu = page.locator('summary', { hasText: 'Fichiers' });
  await menu.click();
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
  await menu.click();
  return JSON.parse(await readFile(await fichier.path(), 'utf8')).contenu.reserve;
}

// Une réserve vide par lot pour copier aussi les profils déjà présents au démarrage.
// Les boutons et formulaires sont ceux de la page, sans accès à son état interne.
async function copier(page, ids) {
  await charger(page, creerReserve());
  await page.locator('#onglet-bibliotheque').click();
  await page.evaluate(liste => {
    for (const id of liste) {
      const filtre = document.querySelector('[data-biblio-texte]');
      filtre.value = id;
      filtre.dispatchEvent(new Event('change', { bubbles: true }));
      document.querySelector('[data-action="copier-reserve"][data-profil="' + id + '"]').click();
    }
  }, ids);
  await page.locator('#onglet-preparer').click();
  const reserve = await exporter(page);
  assert.deepEqual(reserve.profils.map(p => p.id), ids);
  return reserve;
}

async function reediter(page, ids, notes) {
  await page.evaluate(({ liste, notes }) => {
    for (const id of liste) {
      document.querySelector('[data-action="modifier-profil"][data-id="' + id + '"]').click();
      const form = document.querySelector('#form-profil');
      if (notes) {
        form.elements.notes.value = 'Note MJ ' + id;
        form.elements.notes.dispatchEvent(new Event('input', { bubbles: true }));
      }
      form.querySelector('[type=submit]').click();
      if (document.querySelector('#form-profil') || !document.querySelector('#message').textContent.includes('Profil enregistré')) {
        throw new Error(id + ' : ' + document.querySelector('#message').textContent);
      }
    }
  }, { liste: ids, notes });
}

async function verifierCatalogue(page) {
  const ids = BESTIAIRE_CATALOGUE.map(p => p.id);
  for (let i = 0; i < ids.length; i += 14) {
    const lot = ids.slice(i, i + 14);
    const attendu = await copier(page, lot);
    for (const notes of [false, true]) {
      await reediter(page, lot, notes);
      if (notes) for (const p of attendu.profils) p.notes = 'Note MJ ' + p.id;
      const resultat = await exporter(page);
      assert.deepEqual(resultat, attendu, notes ? 'Notes seules' : 'Réédition sans changement');
      await page.reload();
      await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
      assert.deepEqual(await exporter(page), resultat, 'Reprise identique à l’export');
    }
  }
  console.log('PASS — ' + ids.length + ' profils copiés, réédités sans changement puis avec les notes seules, export et reprise');
}

async function verifierModifications(page) {
  const reserve = await copier(page, ['serberys-cybercanid', 'ministorum-priest', 'fence', 'imperial-navigator']);
  const [tech, pretre, receleur, navigateur] = reserve.profils;
  // Ce PJ fictif a aussi des valeurs que les listes de choix ne proposent pas.
  Object.assign(navigateur, {
    kind: 'PJ', role: null, suivi: { destin: 2, blessures: 4 }, armure: { bras: 2, jambe: 1 },
    bouclier: { nom: 'Bouclier personnel', rating: 3 }, augmetiques: ['hors-catalogue', 'bras-augmetique']
  });
  navigateur.psyker.pouvoirs.push('hors-catalogue');
  Object.assign(navigateur.champForce, { actif: false, horsService: true });
  await charger(page, reserve);
  await reediter(page, [navigateur.id], true);
  navigateur.notes = 'Note MJ ' + navigateur.id;
  assert.deepEqual(await exporter(page), reserve);

  const modifier = profil => page.locator('[data-action="modifier-profil"][data-id="' + profil.id + '"]').click();
  const form = page.locator('#form-profil');
  const enregistrer = () => form.getByRole('button', { name: 'Enregistrer' }).click();
  await modifier(tech);
  await expect(form.locator('#derives')).toContainText('Critiques max 5');
  await form.locator('[name=carac-E]').fill('60');
  await expect(form.locator('#derives')).toContainText('Critiques max 6');
  await enregistrer();
  tech.carac.E = 60;

  await modifier(pretre);
  await expect(form.locator('[name=champForce] option:checked')).toContainText('Rosarius');
  await form.locator('[name=champForce]').selectOption('');
  await enregistrer();
  pretre.champForce = null;
  await modifier(receleur);
  await form.locator('[name=champForce]').selectOption('champ-refracteur');
  await enregistrer();
  receleur.champForce.id = 'champ-refracteur';
  assert.deepEqual(await exporter(page), reserve);

  await modifier(navigateur);
  const typePJ = form.locator('[name=kind]');
  await expect(typePJ).toHaveValue('PJ');
  await expect(typePJ).not.toBeEditable();
  // Une ancienne interface ou un formulaire altéré ne doit pas non plus convertir le PJ.
  await form.locator('[name=nom]').fill('Brouillon PJ');
  await typePJ.evaluate(champ => { champ.value = 'PNJ'; });
  await enregistrer();
  await expect(page.locator('#message')).toContainText('Un PJ ne peut pas devenir un PNJ');
  assert.deepEqual(await exporter(page), reserve);
  await expect(typePJ).toHaveValue('PJ');
  await expect(form.locator('[name=nom]')).toHaveValue('Brouillon PJ');
  await form.locator('[name=nom]').fill(navigateur.nom);
  await form.locator('[name=competences]').fill('Vigilance 41');
  await form.locator('[name=armes][value="baton-de-force"]').uncheck();
  await form.locator('[name=augmetiques][value="bras-augmetique"]').uncheck();
  await form.locator('[name=augmetiques][value="coeur-augmetique"]').check();
  await form.locator('[name=psyker-pouvoirs]').selectOption('chatiment');
  await form.locator('[name=bouclier]').selectOption('');
  await form.locator('[name=armure]').fill('4');
  await enregistrer();
  await page.locator('#annuler').click();
  assert.deepEqual(await exporter(page), reserve);
  await page.locator('#retablir').click();
  Object.assign(navigateur, {
    competences: { Vigilance: 41 }, armes: ['pistolet-laser'], augmetiques: ['hors-catalogue', 'coeur-augmetique'],
    bouclier: null, armure: 4
  });
  navigateur.psyker.pouvoirs = ['chatiment', 'hors-catalogue'];
  assert.deepEqual(await exporter(page), reserve);
  console.log('PASS — dérivées, protections, équipement, compétences, suivi, valeurs hors catalogue, annuler et rétablir');
}

async function verifierBrouillon(page) {
  await page.locator('#onglet-preparer').click();
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  const nom = form.locator('[name=nom]');
  const cc = form.locator('[name=carac-CC]');
  const competences = form.locator('[name=competences]');
  await nom.fill('Brume');
  await competences.fill('Mêlée 40');
  for (const champ of await form.locator('[name^="carac-"]').all()) await champ.fill('40');
  await cc.fill('');
  await form.locator('button[type=submit]').click();
  await expect(page.locator('#message')).toHaveAttribute('data-type', 'erreur');
  assert.equal(await nom.inputValue(), 'Brume', 'un refus ne doit pas vider le brouillon');
  await page.locator('#onglet-bibliotheque').click();
  await page.locator('#onglet-preparer').click();
  assert.equal(await competences.inputValue(), 'Mêlée 40');
  assert.equal(await cc.inputValue(), '');
  await cc.fill('41');
  await form.locator('button[type=submit]').click();
  const brume = (await exporter(page)).profils.find(p => p.nom === 'Brume');
  assert.equal(brume.carac.CC, 41);
  assert.equal(brume.competences['Mêlée'], 40);
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  assert.equal(await nom.inputValue(), '');
  await form.locator('[data-action="fermer-formulaire"]').click();
  console.log('PASS — Brouillon préservé après refus et changement d’onglet, puis nouvelle fiche vierge');
}

const { origin, port, close } = await startStaticServer();
let browser;
try {
  browser = await launchBrowser();
  const contexte = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
  await blockExternalNetwork(contexte, port);
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(origin + '/imperium/');
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  await verifierModifications(page);
  await verifierBrouillon(page);
  await verifierCatalogue(page);
  assert.deepEqual(erreurs, []);
} finally {
  await browser?.close();
  await close();
}
