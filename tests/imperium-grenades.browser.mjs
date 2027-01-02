// Imperium, à l'écran : tirage d'une lame démoniaque (IPG p. 80, 134), grenade lancée sur une zone et gaz (IPG p. 89),
// entrée dans une zone à résoudre, mine cérébrale, arme digitale sans recharge (IPG p. 85). À lancer sous timeout 120.
import assert from 'node:assert/strict';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { au } from './helpers/ecran-jeu.mjs';
import { creerReserve, ajouterProfil, ajouterArme } from '../imperium/profils.js';
import { trouverArmeCatalogue } from '../imperium/donnees/catalogue.js';
import { FORMAT_FICHIER, VERSION_FICHIER } from '../imperium/seance.js';

let reserve = creerReserve();
for (const id of ['lame-daemoniaque', 'grenade-hallucinogene', 'mine-cerebrale-empyrienne', 'arme-digitale-laser', 'epee']) reserve = ajouterArme(reserve, trouverArmeCatalogue(id));
const base = { carac: { CC: 50, CT: 50, F: 40, E: 40, Ag: 40, Int: 40, Per: 40, FM: 40, Soc: 40 }, competences: { Mêlée: 60, Tir: 60 }, armure: 0, destinMax: 3 };
reserve = ajouterProfil(reserve, { ...base, id: 'vex', nom: 'Vex', kind: 'PJ', camp: 'pj', initiativeFixe: 9, armes: ['lame-daemoniaque', 'grenade-hallucinogene', 'mine-cerebrale-empyrienne', 'arme-digitale-laser'] });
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

  // Lame démoniaque : le tirage coche le pouvoir et écrit la bizarrerie ; un second tirage remplace le premier
  await clic('#onglet-preparer');
  await clic('[data-action="modifier-arme"][data-id="lame-daemoniaque"]');
  const effet = id => page.locator(`#form-arme [name=effets][value="${id}"]`);
  const tirage = async (id, jet) => { await page.locator('#demon-' + id).fill(String(jet)); await page.locator('#demon-' + id).blur(); };
  await tirage('pouvoir', 5);
  await expect(effet('flamme-warp')).toBeChecked();
  await tirage('pouvoir', 75);
  await expect(effet('sangsue-mentale')).toBeChecked();
  await expect(effet('flamme-warp')).not.toBeChecked();
  await page.locator('.tirage-lame .bouton-lancer').nth(1).click();
  await expect(page.locator('#demon-bizarrerie')).toHaveValue(/^\d+$/);
  await expect(page.locator('#form-arme [name=bizarrerie]')).not.toHaveValue('');
  const bizarrerie = await page.locator('#form-arme [name=bizarrerie]').inputValue();
  await page.locator('#form-arme').getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.locator('#message')).toContainText('Arme enregistrée');
  await clic('[data-action="modifier-arme"][data-id="lame-daemoniaque"]');
  await expect(effet('sangsue-mentale')).toBeChecked();
  await expect(page.locator('#form-arme [name=bizarrerie]')).toHaveValue(bizarrerie);
  await clic('[data-action="fermer-formulaire"]');

  // Deux zones, Vex et Gros dans la première
  await clic('[data-action="ajouter-zone"]');
  await page.locator('[data-compo="vex"]').check();
  await page.locator('[data-compo="gros"]').fill('1');
  await page.locator('[data-compo="gros"]').dispatchEvent('change');
  await clic('#composer');
  await clic('#commencer');
  await expect(page.locator('#action')).toContainText('Au tour de Vex');

  // Les grenades ne sont pas proposées au tir sur une cible ; l'arme digitale ne se recharge pas
  assert.deepEqual(await page.locator('#tir-arme option').evaluateAll(l => l.map(o => o.value)), ['arme-digitale-laser']);
  assert.equal(await page.locator('#tactique-recharger option').count(), 0);

  // Gaz sur la zone 2, puis Gros y est déplacé hors de son tour : rien ; Vex y entre à son tour : décision
  await (await au(page, '#zone-arme')).selectOption('grenade-hallucinogene');
  await page.locator('#zone-visee').selectOption({ label: 'Zone 2' });
  await page.locator('#des-zone input').fill('30');
  await clic('#attaquer-zone');
  await expect(page.locator('[data-action="dissiper-nuage"]')).toContainText('Gaz hallucinogène, 3 round(s)');
  const zoneDe = id => au(page, `[data-zone-p="${id}"]`);
  await (await zoneDe('gros')).selectOption({ label: 'Zone 2' });
  await expect(page.locator('#decision')).toHaveCount(0);
  await (await zoneDe('vex')).selectOption({ label: 'Zone 2' });
  await expect(page.locator('#decision')).toContainText('Vex entre dans une zone qui l’affecte');
  const cases = page.locator('#des-entree-zone input');
  await cases.nth(0).fill('90');
  await cases.nth(1).fill('3');
  await cases.nth(2).fill('65');
  await clic('#entree-zone');
  await expect(page.locator('#decision')).toHaveCount(0);
  await expect(page.locator('[data-action="terminer-effet"]')).toContainText('3 round(s)');
  await expect(page.locator('tr[data-participant="vex"]')).toContainText('Aveuglé');
  await clic('[data-action="terminer-effet"]');
  await expect(page.locator('tr[data-participant="vex"] [data-action="retirer-etat"]')).toHaveCount(0);
  await (await au(page, '[data-action="dissiper-nuage"]')).first().click(); // le nuage est dans le bloc Zones
  await expect(page.locator('[data-action="dissiper-nuage"]')).toHaveCount(0);

  // Mine cérébrale
  await (await au(page, '#mine-cible')).selectOption({ label: 'Gros' });
  await page.locator('#des-mine input').first().fill('90');
  await page.locator('#des-mine input').nth(1).fill('2');
  await clic('#mine-declencher');
  await expect(page.locator('tbody')).toContainText(['Mine cérébrale, 2 round(s)']);
  assert.deepEqual(erreurs, []);
  console.log('PASS — lame démoniaque, arme digitale, gaz sur une zone, entrée à résoudre, mine cérébrale');
} finally { await navigateur.close(); await close(); }
