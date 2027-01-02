// Préparer et Campagne d'Imperium, dans le vrai navigateur. À lancer sous timeout 120.
// `node tests/imperium-preparer-et-campagne.browser.mjs C2` pour un seul cas (préfixe du titre).
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { au } from './helpers/ecran-jeu.mjs';

async function exporter(page) {
  const menu = page.locator('details.fichiers > summary');
  await menu.click();
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
  await menu.click();
  return JSON.parse(await readFile(await fichier.path(), 'utf8')).contenu;
}

async function creerPJ(page, nom) {
  await page.locator('#onglet-preparer').click();
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill(nom);
  for (const champ of await form.locator('[name^="carac-"]').all()) await champ.fill('40');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
}

async function composer(page, pj) {
  await page.locator('#onglet-preparer').click();
  for (const id of pj) await page.locator(`[data-compo="${id}"]`).check();
  await page.locator('#composer').click();
  await expect(page.locator('#panneau-jouer .badge.destin').first()).toBeVisible();
}

async function remplirDes(page, zone, valeurs) {
  // Les cases suivantes n'apparaissent qu'une fois la précédente remplie.
  for (let i = 0; i < 6; i++) {
    const cases = page.locator(`#${zone} input[data-champ-des]`);
    const n = await cases.count();
    let vide = -1;
    for (let j = 0; j < n; j++) if (!(await cases.nth(j).inputValue())) { vide = j; break; }
    if (vide < 0) return;
    await cases.nth(vide).fill(String(valeurs[vide] ?? valeurs.at(-1)));
  }
}

const ligneReserve = async (page, id) => (await page.locator(`tr[data-profil="${id}"] td`).nth(1).innerText()).replace(/\s+/g, ' ');

// Préparer et Jouer lisent « Destin restant/maximum » de la même façon (Core p. 220).
async function destinLu(page) {
  await creerPJ(page, 'Alix');
  await composer(page, ['alix']);
  const enJeu = (await page.locator('#panneau-jouer .badge.destin').first().textContent()).trim();
  assert.equal(enJeu, 'Destin 3/3');
  await page.locator('[data-action="terminer-rencontre"]').click();
  await page.locator('#onglet-preparer').click();
  const ligne = await ligneReserve(page, 'alix');
  assert.ok(ligne.includes(enJeu), `Préparer doit lire le Destin comme Jouer (« ${enJeu} ») ; ligne : « ${ligne} »`);
}

// Destin max abaissé après un suivi : la rencontre suivante ne donne pas plus que le maximum (Core p. 220).
async function destinPlafonne(page) {
  await creerPJ(page, 'Boris');
  await composer(page, ['boris']);
  await page.locator('[data-action="terminer-rencontre"]').click();
  await page.locator('#onglet-preparer').click();
  await page.locator('[data-action="modifier-profil"][data-id="boris"]').click();
  await page.locator('#form-profil [name=destinMax]').fill('1');
  await page.locator('#form-profil').getByRole('button', { name: 'Enregistrer' }).click();
  await page.locator('#composer').click();
  const badge = (await page.locator('#panneau-jouer .badge.destin').first().textContent()).trim();
  assert.equal(badge, 'Destin 1/1');
}

// Profil supprimé pendant son édition : le formulaire se ferme.
async function profilSupprime(page) {
  await page.locator('#onglet-preparer').click();
  await page.locator('[data-action="modifier-profil"][data-id="miserable"]').click();
  // Le formulaire a pris la place de la Réserve (lot 6) : on remet la liste à la vue pour atteindre « Supprimer », comme le ferait une suppression venue d'ailleurs (autre appareil, annulation).
  await page.locator('[data-liste="profils"]').evaluate(el => { el.closest('section').hidden = false; });
  const supprimer = page.locator('[data-action="supprimer-profil"][data-id="miserable"]');
  await supprimer.click();
  await supprimer.click();
  await expect(page.locator('tr[data-profil="miserable"]')).toHaveCount(0);
  await expect(page.locator('#form-profil')).toHaveCount(0);
}

// Armure globale 2 et casque 4 : Tête 4, le reste 2 (p. 211, 316).
async function armureGlobale(page) {
  await page.locator('#onglet-preparer').click();
  await page.locator('[data-action="modifier-profil"][data-id="ganger"]').click();
  const form = page.locator('#form-profil');
  await expect(form.locator('[name=armure]')).toHaveValue('2');
  await form.locator('[name="armure-tete"]').fill('4');
  await form.getByRole('button', { name: 'Enregistrer' }).click();
  const armure = (await exporter(page)).reserve.profils.find(p => p.id === 'ganger').armure;
  assert.deepEqual(armure, { tete: 4, brasG: 2, brasD: 2, corps: 2, jambeG: 2, jambeD: 2 });
}

// « Corriger le suivi » : Corruption corrigée, affichée dans Préparer, gardée au rechargement.
async function suiviCorrige(page) {
  await creerPJ(page, 'Alix');
  await composer(page, ['alix']);
  await page.locator('[data-action="terminer-rencontre"]').click();
  await page.locator('#onglet-preparer').click();
  const bloc = page.locator('tr[data-profil="alix"] details.corriger-suivi', { hasText: 'Corriger le suivi' });
  await bloc.locator('summary').click();
  await bloc.locator('[data-suivi="corruption"]').fill('2');
  await bloc.locator('[data-action="corriger-suivi"]').click();
  expect(await ligneReserve(page, 'alix')).toContain('Corruption 2');
  await page.reload();
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  await page.locator('#onglet-preparer').click();
  expect(await ligneReserve(page, 'alix')).toContain('Corruption 2');
  await page.locator('#onglet-campagne').click();
  await expect(page.locator('#journal-campagne li').last()).toContainText('Suivi corrigé');
}

// Table MRG de Decantus : résultat lisible, puis donné au Patron, gardé au rechargement (MRG p. 124).
async function tableDecantus(page) {
  await page.locator('#onglet-campagne').click();
  await (await au(page, '[data-action="patron-predefini"]')).click();
  await (await au(page, '#camp-table-mrg')).selectOption('boons-liabilities-decantus');
  await remplirDes(page, 'des-table-mrg', [3]);
  await page.locator('#tirer-table-mrg').click();
  const texte = await page.locator('#message').textContent();
  assert.ok(!texte.includes('{') && texte.includes('Avantage : Installation d'), `Message lisible attendu : « ${texte} »`);
  await page.locator('[data-action="donner-au-patron"]').click();
  await page.reload();
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  await page.locator('#onglet-campagne').click();
  await expect(page.locator('.fiche-patron')).toContainText('Mises à jour incessantes');
}

// Bibliothèque : « Fiche » amène la fiche à l'écran, loin sous la liste.
async function ficheBibliotheque(page) {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.locator('#onglet-bibliotheque').click();
  await page.locator('[data-action="biblio-onglet"][data-onglet="bestiaire"]').click();
  // Descendre dans les dossiers jusqu'à une liste de profils.
  for (let i = 0; i < 5 && !(await page.locator('[data-action="biblio-fiche"]').count()); i++) {
    await page.locator('button.biblio-dossier[data-action="biblio-dossier"]').first().click();
  }
  await page.locator('[data-action="biblio-fiche"]').first().click();
  await expect(page.locator('fieldset.biblio-fiche')).toBeInViewport();
}

// Tarifs des services du MRG (p. 89, 104-105, 107) : section repliée, consultation seule, sans défilement horizontal à 390 px.
async function tarifsServices(page) {
  await mkdir('tmp/relecture-imp', { recursive: true });
  await page.locator('#onglet-campagne').click();
  const section = page.locator('details.tarifs-services');
  await expect(section).toHaveCount(1);
  assert.equal(await section.evaluate(d => d.open), false, 'repliée au départ');
  await (await au(page, 'details.tarifs-services > summary')).click();
  await expect(section.locator('li', { hasText: 'Chœur astropathique' })).toBeVisible();
  await expect(section).toContainText('500 solars dans un même système');
  await expect(section).toContainText('effort, les faveurs ou les pots-de-vin');
  assert.equal(await section.locator('button, input, select').count(), 0, 'consultation seule');
  for (const [largeur, hauteur] of [[390, 844], [1366, 768]]) {
    await page.setViewportSize({ width: largeur, height: hauteur });
    await section.scrollIntoViewIfNeeded();
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(debord <= 0, `défilement horizontal de la page à ${largeur} px : ${debord} px de trop`);
    // La carte Campagne défile en horizontal si un de ses blocs est trop large : la section doit tenir dans la partie visible.
    const mesures = await section.evaluate(d => {
      const carte = d.closest('#carte-campagne').getBoundingClientRect();
      return { droite: d.getBoundingClientRect().right, droiteCarte: carte.right, largeur: window.innerWidth, scroll: d.scrollWidth - d.clientWidth };
    });
    assert.ok(mesures.droite <= mesures.droiteCarte && mesures.droite <= mesures.largeur, `la section dépasse à ${largeur} px (${JSON.stringify(mesures)})`);
    assert.ok(mesures.scroll <= 0, `la section déborde sur elle-même à ${largeur} px`);
    await section.screenshot({ path: `tmp/relecture-imp/tarifs-services-${largeur}.png` });
  }
}

const scenarios = [
  ['C9 — Tarifs des services : repliés, consultation seule, lisibles à 390 px', tarifsServices],
  ['C1 — Préparer et Jouer lisent le Destin de la même façon', destinLu],
  ['C2 — Destin max abaissé : le Destin restant suit le maximum', destinPlafonne],
  ['C3 — Profil supprimé pendant son édition : formulaire fermé', profilSupprime],
  ['C7 — Table MRG de Decantus : résultat lisible, donné au Patron', tableDecantus],
  ['C8 — Armure globale et casque : les localisations vides prennent l’armure globale', armureGlobale],
  ['Suivi — Corruption corrigée à la main, gardée au rechargement', suiviCorrige],
  ['Bibliothèque — « Fiche » amène la fiche à l’écran', ficheBibliotheque]
];

const filtre = process.argv[2] ?? null;
const { origin, port, close } = await startStaticServer();
let browser;
let rouges = 0;
try {
  browser = await launchBrowser();
  for (const [nom, jouer] of scenarios) {
    if (filtre && !nom.startsWith(filtre + ' ')) continue;
    const contexte = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
    try {
      await blockExternalNetwork(contexte, port);
      const page = await contexte.newPage();
      page.setDefaultTimeout(5000);
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
      await page.goto(origin + '/imperium/');
      await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
      await jouer(page);
      assert.deepEqual(erreurs, []);
      console.log('PASS — ' + nom);
    } catch (erreur) {
      rouges++;
      console.error('FAIL — ' + nom + '\n  ' + String(erreur.message).split('\n').slice(0, 4).join('\n  '));
      process.exitCode = 1;
    } finally {
      await contexte.close();
    }
  }
  console.log(`${rouges} rouge(s)`);
} finally {
  await browser?.close();
  await close();
}
