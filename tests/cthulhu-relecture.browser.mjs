// Non-régression de la relecture du 28/12/2026 (Cthulhu 4.23.0), défauts D1 à D9 : cible par défaut, cible montrée d'un sort, petites
// fenêtres, place des listes, focus et recherche. À lancer sous `timeout 120` ; SEUL=D3 pour un seul cas.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { ajouterProfil } from '../cthulhu/profils.js';
import { reserveDeDepart } from '../cthulhu/donnees-depart.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../cthulhu/seance.js';
import * as R from '../cthulhu/rencontre.js';

const root = fileURLToPath(new URL('..', import.meta.url));
let reserve = reserveDeDepart();
// Mêmes investigateurs que tests/cthulhu-rencontre.browser.mjs ; Lindqvist (DEX 40) joue après les créatures.
reserve = ajouterProfil(reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70, competences: { 'Corps à corps': 45, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38' });
reserve = ajouterProfil(reserve, { id: 'lindqvist', nom: 'Pr Arthur Lindqvist', kind: 'PJ', carac: { FOR: 30, CON: 40, TAI: 60, DEX: 40, APP: 70, INT: 75, POU: 50, EDU: 80 }, chance: 60, competences: { 'Corps à corps': 45, Esquive: 25 }, armeMelee: 'couteau-grand' });
const PJ = ['hale', 'lindqvist'];
const fichier = rencontre => ({ name: 'seance.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ jeu: 'cthulhu', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve, rencontre } })) });

const { origin, close } = await startStaticServer({ root });
const browser = await launchBrowser();

async function ouvrir({ largeur = 1440, hauteur = 800, combat = false } = {}) {
  const context = await browser.newContext({ viewport: { width: largeur, height: hauteur }, serviceWorkers: 'block' });
  await blockExternalNetwork(context, origin);
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  await page.goto(`${origin}/cthulhu/`);
  await page.locator('body[data-pret="1"]').waitFor();
  await page.locator('#fichier-import').setInputFiles(fichier(combat ? R.composerRencontre(reserve, ['hale', 'mi-go', 'goule', 'goule', 'lindqvist']) : null));
  await page.locator('tr[data-profil="hale"]').waitFor({ state: 'attached' });
  await page.locator(combat ? '#onglet-jouer' : '#onglet-preparer').click();
  if (combat) await page.locator('#commencer').click();
  return page;
}
const cibleMontree = page => page.locator('[data-choisir-cible][aria-pressed="true"]').evaluateAll(l => l.map(e => e.dataset.choisirCible));
/** L'élément est entier dans la fenêtre une fois amené à l'écran, et c'est bien lui que le clic touche. */
async function atteignable(page, sel) {
  const el = page.locator(sel).first();
  await el.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' }));
  return el.evaluate(e => {
    // Un script fait défiler une zone coupée (overflow: hidden), pas l'utilisateur : on annule ces défilements.
    for (let p = e.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'hidden') p.scrollLeft = 0;
      if (s.overflowY === 'hidden') p.scrollTop = 0;
    }
    const b = e.getBoundingClientRect(), sous = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return b.width > 0 && b.left >= 0 && document.scrollingElement.scrollLeft === 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight && Boolean(sous) && (e === sous || e.contains(sous));
  });
}

const CAS = {
  async D1() {
    const page = await ouvrir({ combat: true });
    await page.locator('[data-choisir-cible="goule-2"]').click();
    for (let tour = 0; tour < 5; tour += 1) {
      const etat = await page.evaluate(() => ({ acteur: document.querySelector('.portrait.tour').dataset.voirFiche,
        cibles: [...document.querySelectorAll('#melee-cible, #man-cible, #tir-cible, #sort-cible, [data-fiche-cible]:not([hidden])')].map(e => e.value ?? e.dataset.ficheCible) }));
      if (tour) for (const c of etat.cibles) assert.notEqual(PJ.includes(c), PJ.includes(etat.acteur), `${etat.acteur} vise ${c}, de son camp`);
      assert.ok(etat.cibles.length >= 3);
      await page.locator('#fin-tour').click();
    }
  },
  async D2() {
    const page = await ouvrir({ combat: true });
    await page.locator('[data-choisir-cible="goule"]').click();
    await page.locator('[data-choisir-bloc="sort"]').click();
    const libre = await page.locator('#sort-id option').evaluateAll(l => l.find(o => /libre/i.test(o.textContent)).value);
    await page.locator('#sort-id').selectOption(libre);
    assert.deepEqual(await cibleMontree(page), [], 'sort libre sans cible : aucune n’est montrée');
    await page.locator('#sort-cible').selectOption('lindqvist');
    assert.deepEqual(await cibleMontree(page), ['lindqvist']);
    assert.equal(await page.locator('[data-fiche-cible]:not([hidden])').getAttribute('data-fiche-cible'), 'lindqvist');
    await page.locator('#sort-id').selectOption('immunisation');
    assert.deepEqual(await cibleMontree(page), [], 'Immunisation sur soi-même');
    await page.locator('[data-choisir-bloc="melee"]').click();
    assert.deepEqual(await cibleMontree(page), ['goule'], 'la mêlée garde sa cible');
    assert.equal(await page.locator('#melee-cible').inputValue(), 'goule');
  },
  async D3() {
    const page = await ouvrir({ combat: true });
    const defauts = [];
    for (const largeur of [1280, 1100, 1024, 900, 820, 600, 390]) {
      await page.setViewportSize({ width: largeur, height: 768 });
      for (const sel of ['#fin-tour', '#terminer-rencontre', '#onglet-preparer', '#attaquer', '#melee-attaque-d100', '[data-choisir-cible="goule"]', '[data-choisir-bloc="journal"]', '.portrait', '.fiche:not([hidden]) [data-sort-pret]', 'details.fichiers > summary']) {
        if (!await atteignable(page, sel)) defauts.push(`${largeur} px : ${sel}`);
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) defauts.push(`${largeur} px : la page défile de côté (${await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.zone-frise')).slice(0, 4).map(e => e.id || e.className || e.localName).join(', '))})`);
      if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/d3-${largeur}.png` });
    }
    assert.deepEqual(defauts, []);
  },
  async D4() {
    const page = await ouvrir({ largeur: 390, hauteur: 780 });
    await page.locator('details.fichiers > summary').click();
    for (const sel of ['[data-action="exporter"]', '[data-action="importer"]', '#btn-theme-toggle', '#app-menu-jeux-liste button']) assert.ok(await atteignable(page, sel), sel);
  },
  async D5() {
    const page = await ouvrir();
    const defauts = [];
    for (const largeur of [1440, 1200, 1100, 1024, 1001, 1000, 800, 390]) {
      await page.setViewportSize({ width: largeur, height: 768 });
      const n = await page.locator('.defile[data-liste]').evaluateAll(l => l.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `${e.dataset.liste} ${e.scrollWidth} pour ${e.clientWidth}`));
      defauts.push(...n.map(x => `${largeur} px : ${x}`));
      if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/d5-${largeur}.png` });
    }
    assert.deepEqual(defauts, []);
  },
  async D6() {
    const page = await ouvrir();
    const liste = page.locator('[data-liste="armes"]'), haut = () => liste.evaluate(e => e.scrollTop);
    await liste.evaluate(e => { e.scrollTop = 3000; });
    await page.waitForTimeout(100);
    const avant = await haut();
    assert.ok(avant > 1000);
    await liste.locator('[data-action="modifier-arme"]').evaluateAll(l => l.find(b => b.getBoundingClientRect().top > 400).click());
    await page.locator('#form-arme [data-action="fermer-formulaire"]').click();
    assert.equal(await haut(), avant);
    await page.locator('#onglet-jouer').click();
    await page.locator('#onglet-preparer').click();
    assert.equal(await haut(), avant, 'aller-retour par Jouer');
  },
  async D7() {
    const page = await ouvrir();
    await page.locator('[data-compo="hale"]').check();
    await page.locator('[data-compo="lindqvist"]').check();
    await page.locator('[data-retirer-compo="hale"]').press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.retirerCompo), 'lindqvist');
    await page.locator('[data-retirer-compo="lindqvist"]').press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'composer');
  },
  async D8() {
    const page = await ouvrir();
    await page.locator('[data-filtre-texte="profils"]').fill('margaret');
    await page.locator('[data-action="modifier-profil"][data-id="hale"]').click();
    await page.locator('#form-profil [name="nom"]').fill('Peggy');
    await page.locator('#form-profil [type="submit"]').click();
    assert.ok(await page.locator('tr[data-profil="hale"]').isVisible());
    // Une modification qui répond encore à la recherche ne l'efface pas.
    await page.locator('[data-filtre-texte="profils"]').fill('peggy');
    await page.locator('[data-action="modifier-profil"][data-id="hale"]').click();
    await page.locator('#form-profil [type="submit"]').click();
    assert.equal(await page.locator('[data-filtre-texte="profils"]').inputValue(), 'peggy');
  },
  async D9() { // même remise à zéro (`remettreAZero`) pour une séance chargée d'un fichier ou reçue d'un autre poste
    const page = await ouvrir();
    await page.locator('[data-filtre-texte="armes"]').fill('thompson');
    await page.locator('#message').evaluate(e => { e.textContent = ''; });
    await page.locator('#fichier-import').setInputFiles(fichier(null));
    await page.locator('#message', { hasText: 'Sauvegarde chargée' }).waitFor();
    assert.equal(await page.locator('[data-filtre-texte="armes"]').inputValue(), 'thompson');
  }
};
let echecs = 0;
await Promise.all(Object.entries(CAS).filter(([n]) => !process.env.SEUL || n === process.env.SEUL).map(async ([nom, cas]) => {
  try { await cas(); console.log(`PASS — ${nom}`); } catch (e) { echecs += 1; console.log(`FAIL — ${nom} : ${e.message.split('\n').slice(0, 30).join('\n')}`); }
}));
await browser.close();
await close();
process.exitCode = echecs ? 1 : 0;
