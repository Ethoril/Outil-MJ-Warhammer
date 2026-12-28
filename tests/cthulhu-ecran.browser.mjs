// Écran Jouer de Cthulhu (docs/specs/refonte-cthulhu/spec.md) : CA1 (rien ne défile à 1440 × 800 avec douze combattants), CA2 (la
// cible d'un clic vaut pour toutes les actions, la frise ne change ni cible ni tour), CA3 (une action à la fois, saisies gardées),
// CA4 (décision visible, comptée, marquée). À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { contrastes } from './helpers/contraste.mjs';
import { ajouterProfil } from '../cthulhu/profils.js';
import { reserveDeDepart } from '../cthulhu/donnees-depart.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../cthulhu/seance.js';
import * as R from '../cthulhu/rencontre.js';

const root = fileURLToPath(new URL('..', import.meta.url));
let reserve = reserveDeDepart();
// Mêmes investigateurs que tests/cthulhu-rencontre.browser.mjs.
reserve = ajouterProfil(reserve, { id: 'hale', nom: 'Margaret Hale', kind: 'PJ', carac: { FOR: 55, CON: 60, TAI: 55, DEX: 80, APP: 60, INT: 70, POU: 65, EDU: 65 }, chance: 70, competences: { 'Corps à corps': 45, 'Armes de poing': 60, Esquive: 50 }, armeMelee: 'couteau-grand', armeTir: 'revolver-38' });
reserve = ajouterProfil(reserve, { id: 'lindqvist', nom: 'Pr Arthur Lindqvist', kind: 'PJ', carac: { FOR: 30, CON: 40, TAI: 60, DEX: 40, APP: 70, INT: 75, POU: 50, EDU: 80 }, chance: 60, competences: { 'Corps à corps': 45, Esquive: 25 }, armeMelee: 'couteau-grand' });
const ids = ['hale', 'lindqvist', ...Array(5).fill('disciple-jacob-smith'), ...Array(3).fill('goule'), 'mi-go', 'profond'];
const { origin, close } = await startStaticServer({ root });
const browser = await launchBrowser();
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 800 }, serviceWorkers: 'block' });
  await blockExternalNetwork(context, origin);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(`${origin}/cthulhu/`);
  await page.locator('body[data-pret="1"]').waitFor();
  await page.locator('#fichier-import').setInputFiles({ name: 'douze.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ jeu: 'cthulhu', format: FORMAT_FICHIER, formatVersion: VERSION_FICHIER, contenu: { reserve, rencontre: R.composerRencontre(reserve, ids) } })) });
  await page.locator('.portrait').nth(11).waitFor({ state: 'attached' });
  await page.locator('#onglet-jouer').click();
  const defauts = [];
  if (process.env.THEME) await page.evaluate(t => { document.documentElement.dataset.theme = t; }, process.env.THEME);
  const mesurer = async etape => {
    const trouve = await page.evaluate(() => {
      const doc = document.documentElement, out = [];
      if (doc.scrollHeight > innerHeight || doc.scrollWidth > innerWidth) out.push(`page ${doc.scrollWidth}×${doc.scrollHeight}`);
      for (const el of document.querySelectorAll('[data-zone], [data-zone] .cadre')) {
        if (!el.getClientRects().length) continue;
        const r = el.getBoundingClientRect();
        if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1 || r.bottom > innerHeight || r.right > innerWidth) out.push(`${el.dataset.zone ?? el.className} ${el.scrollWidth}×${el.scrollHeight} pour ${el.clientWidth}×${el.clientHeight}`);
      }
      return out;
    });
    defauts.push(...trouve.map(t => `${etape} : ${t}`));
    for (const theme of ['dark', 'light']) defauts.push(...(await contrastes(page, theme)).map(t => `${etape} : ${t}`));
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${etape}.png` });
  };
  const bloc = nom => page.locator(`[data-choisir-bloc="${nom}"]`).click();
  await mesurer('scene');
  await page.locator('#commencer').click();
  assert.equal(await page.locator('#round').textContent(), 'Round 1');
  assert.equal(await page.locator('#tour-de').textContent(), 'au tour de Margaret Hale');
  for (const nom of ['melee', 'tir', 'viser', 'manoeuvre', 'sort', 'test', 'horreur', 'magie', 'autres', 'journal']) {
    await bloc(nom);
    // CA3 : un seul bloc montré (un nom peut couvrir plusieurs morceaux).
    assert.deepEqual(await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-bloc]')].filter(e => !e.hidden).map(e => e.dataset.bloc))]), [nom]);
    await mesurer(nom);
    for (const s of await page.locator('.autres-reglages:not([open]) > summary').all()) if (await s.isVisible()) await s.click();
    await mesurer(`${nom}-deplie`);
  }
  // CA2 : la cible d'un clic vaut pour chaque action ; la frise n'y touche pas.
  await page.locator('[data-choisir-cible="disciple-jacob-smith-2"]').click();
  for (const id of ['melee-cible', 'man-cible', 'tir-cible']) assert.equal(await page.locator(`#${id}`).inputValue(), 'disciple-jacob-smith-2', id);
  await page.locator('.portrait[data-voir-fiche="goule"]').click();
  assert.equal(await page.locator('#tir-cible').inputValue(), 'disciple-jacob-smith-2');
  assert.equal(await page.locator('.fiche:not([hidden])').getAttribute('data-fiche'), 'goule');
  assert.equal(await page.locator('#tour-de').textContent(), 'au tour de Margaret Hale');
  // Un sort choisi après la cible la reprend ; Immunisation vise le lanceur, et un nouveau rendu ne la détourne pas vers l'ennemi.
  await bloc('sort');
  await page.locator('#sort-id').selectOption('fletrissement');
  assert.equal(await page.locator('#sort-cible').inputValue(), 'disciple-jacob-smith-2');
  await page.locator('#sort-cible').selectOption('goule');
  assert.equal(await page.locator('[data-choisir-cible][aria-pressed="true"]').getAttribute('data-choisir-cible'), 'goule', 'la cible du sort vaut pour toutes les actions');
  await page.locator('[data-choisir-cible="disciple-jacob-smith-2"]').click();
  await page.locator('#sort-id').selectOption('immunisation');
  assert.equal(await page.locator('#sort-cible').inputValue(), 'hale');
  await page.locator('.portrait[data-voir-fiche="hale"]').click();
  await page.locator('.fiche:not([hidden]) [data-sort-pret]').click();
  assert.equal(await page.locator('#sort-cible').inputValue(), 'hale', 'un rendu ne détourne pas Immunisation');
  await page.locator('.fiche:not([hidden]) [data-sort-pret]').click();
  // CA3 : une saisie survit au passage par une autre action.
  await bloc('tir');
  await page.locator('#tir-d100').fill('25');
  await bloc('melee');
  await bloc('tir');
  assert.equal(await page.locator('#tir-d100').inputValue(), '25');
  // CA4 : deux tirs (réussite majeure, 9 puis 9 dégâts sur 12 PV) laissent la cible mourante ; la décision est visible, comptée et marquée.
  await page.locator('#tirer').click();
  await mesurer('resolution');
  await page.locator('#res-degats-arme').fill('9');
  await page.locator('#res-con-d100').fill('30');
  await mesurer('resolution-con');
  await page.locator('#resoudre').click();
  await page.locator('#tir-d100').fill('25');
  await page.locator('#tirer').click();
  await page.locator('#res-degats-arme').fill('9');
  await page.locator('#resoudre').click();
  await mesurer('mourant');
  const jet = page.locator('#mourant-d100-disciple-jacob-smith-2');
  const boite = await jet.boundingBox();
  assert.ok(boite && boite.y + boite.height <= 800, 'le jet du mourant est visible sans défiler');
  assert.equal(await page.locator('#compteur-decisions').textContent(), '1 à décider');
  assert.equal(await page.locator('.portrait[data-voir-fiche="disciple-jacob-smith-2"] .marque-decision').count(), 1);
  // Tour suivant : la décision ne bloque pas.
  await page.locator('#fin-tour').click();
  assert.notEqual(await page.locator('#tour-de').textContent(), 'au tour de Margaret Hale');
  await mesurer('tour-suivant');
  assert.deepEqual(erreurs, []);
  assert.deepEqual(defauts, [], defauts.join('\n'));
  console.log('Écran Jouer de Cthulhu : CA1 à CA4 verts à douze combattants.');
} finally { await browser.close(); await close(); }
