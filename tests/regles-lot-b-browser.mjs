import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// Lot B des règles à brancher (livre de base V5 p. 169), dans le vrai navigateur (application complète, vrai Store).
//  1. « Rallier » : d100 et « Lancer », budget affiché, répartition, refus au-delà, « Fermer », « Appliquer », ↶ ; bouton éteint si le meneur est Brisé.
//  2. « Intimider » : cibles, cas (foule, ennemi bien commandé et son chef), −2 DR de groupe, deux d100 et « Lancer », « Fermer », « Appliquer », ↶.
// À lancer sous `timeout 120 node tests/regles-lot-b-browser.mjs`. Captures dans tmp/regles-captures/.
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
  page.on('dialog', dialog => { errors.push('boîte native : ' + dialog.message()); dialog.dismiss(); });
  const state = () => page.evaluate(async () => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return JSON.parse(Store.getFullJSON()); });
  const until = async (check, label) => { const limit = Date.now() + 8000; for (;;) { const full = await state(); if (check(full)) return full; if (Date.now() > limit) assert.fail(label); await page.waitForTimeout(100); } };
  const person = (full, id) => full.combat.participants.find(row => row.id === id);
  const broken = (full, id) => person(full, id).states.filter(row => row.key === 'brise').reduce((sum, row) => sum + (row.level || 1), 0);
  const fear = (full, id) => person(full, id).states.find(row => row.key === 'fear-of-talent')?.rating ?? 0;
  const spent = full => (full.extensions?.v5?.standardTurnActions || []).length;
  const shot = name => page.screenshot({ path: `${shots}${name}.png`, fullPage: true });
  const undo = () => page.locator('#btn-undo').click();
  const bar = page.locator('.workspace-action-bar');
  const form = page.locator('.workspace-disengage');
  const fill = async (label, value) => { const input = form.getByLabel(label); await input.fill(String(value)); await input.press('Tab'); };
  const rolled = async label => { await form.locator('label', { hasText: label }).getByRole('button', { name: /^Lancer/ }).click(); await page.waitForFunction(text => { const input = [...document.querySelectorAll('.workspace-disengage input')].find(item => item.getAttribute('aria-label')?.startsWith(text)); return Number(input?.value) >= 1 && Number(input.value) <= 100; }, label); };
  const says = async pattern => { await form.getByRole('status').filter({ hasText: pattern }).waitFor(); };

  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  const load = (current, leaderStates = [], talents = [], orcStates = []) => page.evaluate(async ([currentActorId, states, talents, orcStates]) => {
    const { Store } = await import('/js/main.js');
    const { getReferenceCatalogue } = await import('/js/core/reference-catalog.js');
    const skill = (name, total) => ({ id: getReferenceCatalogue().skills.find(row => row.nom === name).id, name, status: 'resolved', total });
    const fighter = (id, name, camp, initiative, extra = {}) => ({ id, name, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative, size: 'average', hp: 20, maxHp: 20,
      caracs: { CC: 45, CT: 40, F: 40, E: 30, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], traits: [], equipment: [], talents: [], skills: [],
      actions: [{ id: 'blade', type: 'attack', attr: 'CC', base: 45, damage: 3 }], extensions: { v5: {} }, ...extra });
    const shaken = level => [{ id: `b${level}`, key: 'brise', name: 'Brisé', level }];
    const people = [
      fighter('otto', 'Otto', 'pj', 60, { states, talents, skills: [skill('Commandement', 60), skill('Intimidation', 60)] }),
      fighter('lise', 'Lise', 'pj', 40, { states: shaken(3) }), fighter('karl', 'Karl', 'allie', 35, { states: shaken(1) }),
      fighter('orc', 'Orc', 'ennemi', 50, { states: orcStates, skills: [skill('Calme', 60)] }), fighter('gob', 'Gobelin', 'ennemi', 30, { skills: [skill('Calme', 20)] }),
      fighter('boss', 'Grokk', 'ennemi', 45, { skills: [skill('Calme', 30), skill('Commandement', 70)] })];
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1, combatId: 'qa-lot-b' } },
      combat: { round: 1, currentActorId, order: people.map(row => row.id), participants: people } });
  }, [current, leaderStates, talents, orcStates]);

  // ── 1. Rallier
  await load('otto');
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);
  await page.locator('[data-workspace-select="otto"]').first().click();
  const rally = bar.locator('[data-bar-action="rally"]'), applyRally = form.getByRole('button', { name: 'Appliquer le ralliement' });
  assert.match(await rally.innerText(), /Rallier[\s\S]*Action gratuite[\s\S]*Lise 3, Karl 1/);
  await shot('regle1-barre');
  await rally.click();
  await form.waitFor();
  await rolled('d100 de Otto');
  await form.getByRole('button', { name: 'Fermer' }).click();
  await form.waitFor({ state: 'detached' });
  console.log('PASS 1 — Rallier : « Lancer » remplit le d100, « Fermer » referme sans rien changer');
  await rally.click();
  assert.equal(await applyRally.isDisabled(), true);
  await fill(/^d100 de Otto/, 31);
  await form.getByText('Brisé à retirer : 0 sur 3').waitFor();
  await fill(/^Lise \(3 Brisé\)/, 3);
  await says(/Lise −3 Brisé/);
  await fill(/^Karl \(1 Brisé\)/, 1);
  await says(/Budget de 3 Brisé dépassé : 4 demandés/);
  assert.equal(await applyRally.isDisabled(), true);
  await shot('regle1-depassement');
  await fill(/^Karl \(1 Brisé\)/, 2);
  await fill(/^Lise \(3 Brisé\)/, 1);
  await says(/Karl n’a que 1 Brisé/);
  await fill(/^Karl \(1 Brisé\)/, 1);
  await fill(/^Lise \(3 Brisé\)/, 2);
  await says(/Lise −2 Brisé, Karl −1 Brisé/);
  await shot('regle1-repartition');
  await applyRally.click();
  const rallied = await until(full => broken(full, 'lise') === 1 && broken(full, 'karl') === 0, 'Brisé retirés attendus');
  assert.equal(spent(rallied), 0, 'Action gratuite');
  assert.match(rallied.log[0].text, /Commandement · Otto rallie .*Lise −2 Brisé, Karl −1 Brisé/);
  await form.waitFor({ state: 'detached' });
  await undo();
  await until(full => broken(full, 'lise') === 3 && broken(full, 'karl') === 1, '↶ : les Brisé reviennent tous');
  console.log('PASS 2 — Rallier : budget 3 affiché, refus au-delà, 2 + 1 Brisé retirés, Action intacte, un seul ↶');
  await load('otto', [{ id: 'mine', key: 'brise', name: 'Brisé', level: 1 }]);
  await page.waitForFunction(() => document.querySelector('[data-bar-action="rally"]')?.disabled === true);
  assert.match(await rally.innerText(), /impossible : Otto est Brisé/);
  assert.match(await bar.locator('[data-bar-action="intimidate"]').innerText(), /impossible : Otto est Brisé/);
  await shot('regle1-meneur-brise');
  console.log('PASS 3 — meneur Brisé : boutons éteints, raison écrite');

  // ── 2. Intimider
  await load('otto');
  const intimidate = bar.locator('[data-bar-action="intimidate"]'), apply = form.getByRole('button', { name: 'Appliquer l’intimidation' });
  const check = async (label, value) => { await form.getByLabel(label, { exact: true }).setChecked(value); };
  await page.waitForFunction(() => document.querySelector('[data-bar-action="intimidate"]')?.disabled === false);
  await intimidate.click();
  await form.waitFor();
  for (const name of ['Orc', 'Gobelin', 'Grokk']) await check(name, name === 'Orc');
  assert.equal(await form.getByLabel('Groupe : −2 DR').isChecked(), false);
  await rolled('d100 de Otto');
  await rolled('d100 de Orc');
  await form.getByRole('button', { name: 'Fermer' }).click();
  await form.waitFor({ state: 'detached' });
  assert.equal(spent(await state()), 0);
  console.log('PASS 4 — Intimider : cibles à cocher, deux « Lancer », « Fermer » ne dépense rien');

  await intimidate.click();
  for (const name of ['Orc', 'Gobelin', 'Grokk']) await check(name, name === 'Orc');
  await fill(/^d100 de Otto/, 21);
  await fill(/^d100 de Orc \(Calme 60\)/, 52);
  await says(/Otto intimide \(4 DR contre 1, Calme de Orc\) : Orc : Peur \(3\)/);
  await shot('regle2-une-cible');
  await apply.click();
  const scared = await until(full => fear(full, 'orc') === 3, 'Peur (3) attendue');
  assert.equal(spent(scared), 1, 'une Action');
  assert.match(scared.log[0].text, /Intimidation · Otto intimide/);
  await page.waitForFunction(() => document.querySelector('[data-bar-action="intimidate"]')?.disabled === true);
  assert.match(await intimidate.innerText(), /Une Action a déjà été dépensée/);
  await undo();
  await until(full => fear(full, 'orc') === 0 && spent(full) === 0, '↶ : ni Peur ni Action dépensée');
  console.log('PASS 5 — une cible : Peur (3), Action dépensée, bouton éteint ensuite, un seul ↶');

  await page.waitForFunction(() => document.querySelector('[data-bar-action="intimidate"]')?.disabled === false);
  await intimidate.click();
  for (const [name, value] of [['Orc', true], ['Gobelin', true], ['Grokk', false]]) await check(name, value);
  const group = form.getByLabel('Groupe : −2 DR'), side = form.getByLabel('Qui s’oppose');
  assert.equal(await group.isChecked(), true, '−2 DR d’office');
  await says(/foule désorganisée ou ennemi bien commandé/);
  await side.selectOption('rabble');
  await fill(/^d100 de Otto/, 21);
  await fill(/^d100 de Gobelin \(Calme 20\)/, 12);
  await says(/2 DR contre 1, Calme de Gobelin.*Orc : Peur \(1\) ; Gobelin : Peur \(1\)/);
  await shot('regle2-foule');
  await group.click();
  await says(/4 DR contre 1/);
  await group.click();
  await says(/2 DR contre 1/);
  await apply.click();
  await until(full => fear(full, 'orc') === 1 && fear(full, 'gob') === 1 && fear(full, 'boss') === 0, 'Peur (1) pour les deux');
  await undo();
  await until(full => fear(full, 'orc') === 0 && fear(full, 'gob') === 0, '↶ : les deux Peurs partent');
  console.log('PASS 6 — foule : plus faible Calme, −2 DR d’office, retiré puis rendu');

  await page.waitForFunction(() => document.querySelector('[data-bar-action="intimidate"]')?.disabled === false);
  await intimidate.click();
  for (const [name, value] of [['Orc', true], ['Gobelin', true], ['Grokk', false]]) await check(name, value);
  await side.selectOption('led');
  await says(/Choisissez le chef adverse/);
  await form.getByLabel('Chef adverse').selectOption('boss');
  await fill(/^d100 de Otto/, 21);
  await fill(/^d100 de Grokk \(Commandement 70\)/, 42);
  await says(/n’intimide personne \(2 DR contre 3, Commandement de Grokk\)/);
  await shot('regle2-chef');
  await apply.click();
  const held = await until(full => spent(full) === 1, 'échec : l’Action est dépensée');
  assert.equal(fear(held, 'orc') + fear(held, 'gob'), 0);
  console.log('PASS 7 — ennemi bien commandé : Commandement du chef ; échec, Action dépensée, aucune Peur');

  // ── 3. Présence imposante, Obstiné, question d'État
  const talent = id => ({ id, status: 'resolved', rank: 1 });
  await load('otto', [{ id: 'net', key: 'enchevetre', name: 'Enchevêtré', level: 1 }], [talent('talent-commanding-presence'), talent('talent-strong-minded')]);
  await page.evaluate(async () => { const { Store } = await import('/js/main.js'); await Store.startTalentSession(); });
  await page.waitForFunction(() => document.querySelector('[data-bar-action="rally"]')?.disabled === false);
  await rally.click();
  await form.waitFor();
  await fill(/^d100 de Otto/, 48);
  await shot('regle1-questions');
  const question = form.getByLabel(/mouvement/i).first();
  await question.selectOption('false');
  const presence = form.getByLabel(/Présence imposante/);
  assert.equal(await presence.inputValue(), 'units');
  await form.getByText('Brisé à retirer : 0 sur 8').waitFor();
  await presence.selectOption('sl');
  await form.getByText('Brisé à retirer : 0 sur 2').waitFor();
  const stubborn = form.getByLabel(/Obstiné/).first();
  await stubborn.selectOption('strong-minded');
  assert.equal(await stubborn.inputValue(), 'strong-minded');
  await fill(/^Lise \(3 Brisé\)/, 1);
  await applyRally.click();
  await until(full => broken(full, 'lise') === 2, 'ralliement avec Obstiné');
  await undo();
  await until(full => broken(full, 'lise') === 3, '↶ du ralliement');
  console.log('PASS 8 — meneur Enchevêtré : question d’État, Présence imposante et Obstiné choisis d’un clic');

  // Ralliement raté : le jet va au journal, personne n'est rallié.
  await load('otto');
  await page.waitForFunction(() => document.querySelector('[data-bar-action="rally"]')?.disabled === false);
  await rally.click();
  await fill(/^d100 de Otto/, 95);
  await applyRally.click();
  const missed = await until(full => /^Commandement ·/.test(full.log[0]?.text ?? ''), 'jet raté au journal');
  assert.equal(broken(missed, 'lise'), 3);
  console.log('PASS 9 — ralliement raté : journal seul');

  // Cible Surprise : Test simple, puis cible déjà effrayée : la Peur la plus haute reste.
  await load('otto', [], [], [{ id: 'sur', key: 'surpris', name: 'Surpris', level: 1 }]);
  const again = () => page.evaluate(async () => { const { Store } = await import('/js/main.js'); const saved = JSON.parse(Store.getFullJSON()); saved.extensions.v5.standardTurnActions = []; await Store.loadFromJSON(saved); });
  const scare = async (dice, pattern) => {
    await page.waitForFunction(() => document.querySelector('[data-bar-action="intimidate"]')?.disabled === false);
    await intimidate.click();
    for (const name of ['Orc', 'Gobelin', 'Grokk']) await check(name, name === 'Orc');
    await fill(/^d100 de Otto/, dice);
    await says(pattern);
    await apply.click();
    await form.waitFor({ state: 'detached' });
  };
  await scare(41, /sans opposition.*Orc : Peur \(2\)/);
  await until(full => fear(full, 'orc') === 2, 'Peur (2)');
  await again();
  await scare(51, /Peur \(2\) déjà en cours, inchangée/);
  await until(full => fear(full, 'orc') === 2 && spent(full) === 1, 'Peur inchangée, Action dépensée');
  await again();
  await scare(21, /Peur portée de 2 à 4/);
  await until(full => fear(full, 'orc') === 4, 'Peur (4)');
  await shot('regle2-peur-plus-haute');
  console.log('PASS 10 — cible Surprise : Test simple ; de nouveau intimidée : la Peur la plus haute reste');

  assert.deepEqual(errors, [], 'aucune erreur console');
  console.log('regles-lot-b-browser: OK');
} catch (error) {
  await page?.screenshot({ path: `${shots}echec-b.png`, fullPage: true }).catch(() => {});
  throw error;
} finally { await browser.close(); await new Promise(done => server.close(done)); }
