import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { clickU1Magic, closeCenterPanel, closeU1Drawer, openCenterPanel, openU1Types } from './helpers/u1-drawer.mjs';

// Lot A des règles à brancher, dans le vrai navigateur (application complète, vrai Store).
//  1. Monture non dressée (livre de base V5 p. 157, 168, 363) : puce du cavalier attaquant et du cavalier défenseur, retirée puis rendue d'un
//     clic ; Désavantage nommé dans le détail des calculs ; case de la prière ; rappel « au MJ de décider » sur la fiche.
//  2. Craintif (p. 361, 363) : « Bruit violent » et « Magie visible » ; 1 Brisé et ↶ ; monture de guerre : le message dit pourquoi rien ne se passe.
//  3. Fuite ! (p. 120) : distance en mètres dans le formulaire de Désengagement, dans le message et au journal ; ↶ rend l'engagement.
// À lancer sous `timeout 120 node tests/regles-lot-a-browser.mjs`. Captures dans tmp/regles-captures/.
const root = fileURLToPath(new URL('..', import.meta.url));
const shots = fileURLToPath(new URL('../tmp/regles-captures/', import.meta.url));
mkdirSync(shots, { recursive: true });
const server = createStaticServer({ root, headers: { 'Cache-Control': 'no-store' } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
let page;
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  await blockExternalNetwork(context, server);
  page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push('console: ' + message.text()); });
  const state = () => page.evaluate(async () => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return JSON.parse(Store.getFullJSON()); });
  const until = async (check, label) => { const limit = Date.now() + 8000; for (;;) { const full = await state(); if (check(full)) return full; if (Date.now() > limit) assert.fail(label); await page.waitForTimeout(100); } };
  const person = (full, id) => full.combat.participants.find(row => row.id === id);
  const broken = (full, id) => person(full, id).states.filter(row => row.key === 'brise').reduce((sum, row) => sum + (row.level || 1), 0);
  const shot = name => page.screenshot({ path: `${shots}${name}.png`, fullPage: true });
  const select = async id => { await page.locator(`[data-workspace-select="${id}"]`).first().click(); await page.waitForTimeout(150); };
  const undo = () => page.locator('#btn-undo').click();

  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  const load = current => page.evaluate(async currentActorId => {
    const { Store } = await import('/js/main.js');
    const fighter = (id, name, camp, initiative, extra = {}) => ({ id, name, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative, size: 'average', hp: 20, maxHp: 20,
      caracs: { CC: 45, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 50, FM: 50, Soc: 60, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], traits: [], equipment: [], talents: [], prayers: [],
      skills: [{ id: 'skill-50_72_69_e8_72_65-base', name: 'Prière', status: 'resolved', carac: 'Soc', total: 60 }], actions: [{ id: 'blade', type: 'attack', attr: 'CC', base: 45, damage: 3 }], extensions: { v5: {} }, ...extra });
    const people = [
      fighter('knight', 'Otto', 'pj', 60, { actions: [{ id: 'blade', type: 'attack', attr: 'CC', base: 45, damage: 3 }, { id: 'bow', name: 'Arc', note: 'Arc', type: 'attack', attr: 'CT', base: 40, damage: 4, qualities: [] }], talents: [{ id: 'talent-petty-magic', status: 'resolved', rank: 1 }, { id: 'talent-bless', status: 'resolved', rank: 1, specialization: 'Myrmidia' }], extensions: { v5: { mounted: true, mountId: 'nag' } } }),
      fighter('orc', 'Orc', 'ennemi', 50),
      fighter('nag', 'Rosse', 'pj', 20, { kind: 'Créature', size: 'large', traits: ['Craintif'] }),
      fighter('steed', 'Destrier', 'pj', 15, { kind: 'Créature', size: 'large', traits: ['Craintif', 'Trained (War)'] }),
      fighter('runner', 'Lise', 'pj', 40, { talents: [{ id: 'talent-flee', name: 'Fuite !', status: 'resolved', rank: 1 }], extensions: { v5: { hasMomentum: true } } }),
      fighter('gob', 'Gobelin', 'ennemi', 30)];
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1, combatId: 'qa-lot-a' } },
      combat: { round: 1, currentActorId, order: people.map(row => row.id), participants: people } });
    await Store.engageParticipants('knight', 'orc');
    await Store.engageParticipants('runner', 'gob');
  }, current);

  // ── 1. Monture non dressée : attaque du cavalier
  await load('knight');
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);
  await select('knight');
  const bar = page.locator('.workspace-action-bar');
  await bar.getByRole('button', { name: /^Attaquer · Orc/ }).click();
  const chip = page.locator('[data-deduced="monture-non-dressee"]');
  await chip.waitFor();
  const pressed = async (locator, value) => { await page.waitForFunction(([id, wanted]) => document.querySelector(`[data-deduced="${id}"]`)?.getAttribute('aria-pressed') === wanted, [await locator.getAttribute('data-deduced'), value]); };
  assert.match(await chip.innerText(), /Monture non dressée à la guerre : Désavantage/);
  assert.match(await chip.getAttribute('title'), /fuira probablement : au MJ de décider/);
  await pressed(chip, 'true');
  await page.waitForTimeout(400); // fin de la transition de couleur
  await shot('regle3-attaque');
  await chip.click();
  await pressed(chip, 'false');
  await chip.click();
  await pressed(chip, 'true');
  console.log('PASS 1 — attaque du cavalier : puce déduite, retirée puis rendue d’un clic');

  // Le détail des calculs nomme la source, avec les vrais dés de l'écran : 12 devient 21.
  const roll = async (attack, defense) => {
    for (const [key, value] of [['attack-roll', attack], ['defense-roll', defense]]) { const input = page.locator(`input[data-blocking-field="${key}"]`); await input.fill(String(value)); await input.press('Tab'); }
    await page.getByRole('button', { name: 'Calculer', exact: true }).click();
    const box = page.locator('.workspace-v5-calculations').first();
    await box.waitFor({ state: 'attached' });
    if (!await box.evaluate(item => item.open)) await box.locator(':scope > summary').click();
    return box.innerText();
  };
  const attackDetail = await roll(12, 95);
  assert.match(attackDetail, /Attaque \/ Test · Désavantage : Monture non dressée à la guerre/);
  assert.match(attackDetail, /jet initial 12, jet final 21/);
  await shot('regle3-detail');
  console.log('PASS 2 — détail des calculs : Désavantage nommé, jet 12 → 21');

  // La même puce pour un tir, un Test et un sort (« all Tests you make while riding », p. 157).
  const toggled = async label => {
    await chip.waitFor();
    await pressed(chip, 'true');
    await chip.click();
    await pressed(chip, 'false');
    await chip.click();
    await pressed(chip, 'true');
    console.log(`PASS 2 bis — ${label} : puce retirée puis rendue d’un clic`);
  };
  await load('knight');
  await select('knight');
  await bar.getByRole('button', { name: /Arc|^CT/ }).first().click();
  await toggled('tir');
  await openU1Types(page);
  const types = page.locator('.workspace-resolution').getByLabel('Type', { exact: true }).or(page.locator('select').filter({ has: page.locator('option', { hasText: /^Attaque$/ }) })).first();
  await types.selectOption({ label: 'Test' });
  await toggled('Test');
  await shot('regle3-test');
  await clickU1Magic(page, 'cast');
  await toggled('sort');
  await shot('regle3-sort');

  // Rappel discret de la fiche.
  await page.locator('.workspace-sheet-actor').getByRole('button', { name: /^Rappels/ }).click();
  await page.locator('.workspace-fullsheet').getByText(/elle fuira probablement, au MJ de décider/).waitFor();
  await shot('regle3-rappel');
  await page.locator('.workspace-fullsheet').getByRole('button', { name: 'Fermer' }).first().click();
  console.log('PASS 3 — rappel : la monture fuira probablement, au MJ de décider');

  // Prière : case à cocher du Test.
  await load('knight');
  await select('knight');
  await openCenterPanel(page, 'prayer');
  const panel = page.locator('[data-divine-panel]');
  if (!await panel.evaluate(item => item.open)) await panel.locator('summary').first().click();
  const prayerPicker = panel.getByRole('combobox', { name: 'Prière divine', exact: true });
  await panel.getByRole('combobox', { name: 'Culte', exact: true }).selectOption('Myrmidia');
  await prayerPicker.selectOption('divine:blessing:myrmidia:battle');
  const prayerMount = panel.getByLabel('Monture non dressée à la guerre : Désavantage (monture)');
  await prayerMount.waitFor();
  assert.equal(await prayerMount.isChecked(), true);
  assert.match(await panel.innerText(), /Désavantage · Monture non dressée à la guerre/);
  await shot('regle3-priere');
  await prayerMount.click();
  await page.waitForFunction(() => !/Désavantage · Monture non dressée/.test(document.querySelector('[data-divine-panel]').innerText));
  assert.equal(await prayerMount.isChecked(), false);
  await prayerMount.click();
  await page.waitForFunction(() => /Désavantage · Monture non dressée/.test(document.querySelector('[data-divine-panel]').innerText));
  await closeCenterPanel(page);
  console.log('PASS 4 — prière : case cochée d’office, retirée puis rendue');

  // Défense du cavalier attaqué.
  await load('orc');
  await select('orc');
  await bar.getByRole('button', { name: /^Attaquer · Otto/ }).click();
  const targetChip = page.locator('[data-deduced="monture-cible"]');
  await targetChip.waitFor();
  assert.equal(await chip.count(), 0, 'rien pour l’Orc à pied');
  assert.match(await roll(95, 12), /Défense · Désavantage : Monture non dressée à la guerre/);
  await targetChip.click();
  await pressed(targetChip, 'false');
  assert.doesNotMatch(await roll(95, 12), /Monture non dressée/);
  await targetChip.click();
  await pressed(targetChip, 'true');
  console.log('PASS 5 — défense du cavalier : puce de la cible, retirée puis rendue ; le calcul suit');

  // ── 2. Craintif : les boutons de la fiche complète
  await load('knight');
  const sheet = page.locator('.workspace-fullsheet');
  const openSheet = async id => { await select(id); await page.locator('.workspace-sheet-actor [data-sheet-menu-button], .workspace-sheet-target [data-sheet-menu-button]').first().click(); await page.getByRole('menuitem', { name: 'Fiche complète' }).click(); await sheet.waitFor(); };
  const closeSheet = async () => { if (await sheet.count()) await sheet.getByRole('button', { name: 'Fermer' }).first().click(); };
  for (const [button, log] of [['Bruit violent', /Rosse · Craintif \(bruit violent\) : 1 Brisé/], ['Magie visible', /Rosse · Craintif \(magie visible\) : 1 Brisé/]]) {
    await openSheet('nag');
    await sheet.getByRole('button', { name: button, exact: true }).waitFor();
    await shot('regle4-' + (button === 'Bruit violent' ? 'bruit' : 'magie'));
    await sheet.getByRole('button', { name: button, exact: true }).click();
    const after = await until(full => broken(full, 'nag') === 1, button + ' : 1 Brisé attendu');
    assert.match(after.log[0].text, log);
    await closeSheet();
    await undo();
    await until(full => broken(full, 'nag') === 0, '↶ : le Brisé doit partir');
  }
  console.log('PASS 6 — Craintif : « Bruit violent » et « Magie visible » posent 1 Brisé, ↶ le retire');
  await openSheet('steed');
  const before = await state();
  await sheet.getByRole('button', { name: 'Bruit violent', exact: true }).click();
  await page.locator('.toast', { hasText: /Destrier · Dressé \(Guerre\) : les bruits violents ne l’effraient pas, aucun Brisé/ }).waitFor();
  await shot('regle4-dresse');
  const spared = await state();
  assert.equal(broken(spared, 'steed'), 0);
  assert.equal(spared.log.length, before.log.length, 'rien au journal');
  await sheet.getByRole('button', { name: 'Magie visible', exact: true }).click();
  await until(full => broken(full, 'steed') === 1, 'le dressage Guerre ne protège pas de la magie');
  await closeSheet();
  await undo();
  await until(full => broken(full, 'steed') === 0, '↶ : le Brisé du Destrier doit partir');
  console.log('PASS 7 — monture de guerre : le message dit pourquoi le bruit ne fait rien ; la magie, elle, donne 1 Brisé');

  // ── 3. Fuite ! : Désengagement par l'Élan
  await load('runner');
  await select('runner');
  await bar.getByRole('button', { name: /^Se désengager/ }).click();
  const form = page.locator('.workspace-disengage');
  const line = /Fuite ! : déplacement supplémentaire immédiat possible, 16 m en courant ou 8 m en marchant/;
  await form.locator('.workspace-disengage-flee').waitFor();
  assert.match(await form.innerText(), line);
  await shot('regle8-formulaire');
  await form.getByRole('button', { name: 'Appliquer le désengagement' }).click();
  await page.locator('.toast', { hasText: line }).waitFor();
  await shot('regle8-message');
  const engaged = () => page.evaluate(async () => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return Store.listEngagedWith('runner').length; });
  const left = await state();
  assert.match(left.log[0].text, line);
  assert.equal(await engaged(), 0);
  await undo();
  await until(full => person(full, 'runner').extensions.v5.hasMomentum === true, '↶ : l’Élan doit revenir');
  assert.equal(await engaged(), 1, '↶ rend l’engagement');
  console.log('PASS 8 — Fuite ! : 16 m dans le formulaire, le message et le journal ; ↶ rend l’engagement et l’Élan');

  assert.deepEqual(errors, [], 'aucune erreur console');
  console.log('regles-lot-a-browser: OK');
} catch (error) {
  await page?.screenshot({ path: `${shots}echec.png`, fullPage: true }).catch(() => {});
  throw error;
} finally { await browser.close(); await new Promise(done => server.close(done)); }
