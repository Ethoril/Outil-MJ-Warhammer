import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// Lot C des règles à brancher, dans le vrai navigateur (application complète, vrai Store, vrai bestiaire). Tout se passe dans « À décider ».
//  6. Horreur rose (Enemy in Shadows Companion p. 84) : « Scinder », « Écarter », ↶.
//  7. Squig colossal, Necrofex Colossus (Empire in Ruins Companion p. 63 et 64), Gardien élémentaire (Middenheim p. 115), Inta-Dapesht
//     (Rough Nights & Hard Days p. 65) : cases, dés avec « Lancer », « Annuler », boutons d'effet, « Écarter » de chacun, ↶.
// À lancer sous `timeout 120 node tests/regles-lot-c-browser.mjs`. Captures dans tmp/regles-captures/.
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
  const people = full => full.combat.participants;
  const person = (full, id) => people(full).find(row => row.id === id);
  const named = (full, pattern) => people(full).filter(row => pattern.test(row.name));
  const played = (full, id, key) => person(full, id)?.extensions.v5.deathEffects?.[key]?.status ?? null;
  const shot = name => page.screenshot({ path: `${shots}${name}.png`, fullPage: true });
  const undo = () => page.locator('#btn-undo').click();
  const card = (id, key) => page.locator(`[data-decision-id="effet-mort:${id}:${key}"]`);
  const click = (host, name) => host.getByRole('button', { name, exact: true }).click();
  /** « Écarter » : marqué, plus proposé ; ↶ : proposé de nouveau. */
  const dismissed = async (id, key) => {
    await click(card(id, key), 'Écarter');
    await until(full => played(full, id, key) === 'dismissed', `${id} écarté`);
    await card(id, key).waitFor({ state: 'detached' });
    await undo();
    await until(full => played(full, id, key) === null, `${id} : ↶`);
    await card(id, key).waitFor();
  };

  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
  await page.evaluate(async () => {
    const { Store } = await import('/js/main.js');
    const { buildParticipantFromBestiary } = await import('/js/core/bestiary-profiles.js');
    const { sharedBestiaryLoader } = await import('/js/core/bestiary-loader.js');
    const creature = async (book, profileId, id, hp, v5 = {}) => {
      const built = buildParticipantFromBestiary(profileId, { library: await sharedBestiaryLoader().book(book), camp: 'ennemi', zone: 'active', idFactory: () => id });
      return { ...built, hp, states: [], extensions: { v5: { ...built.extensions.v5, ...v5 } } };
    };
    const fighter = (id, name, initiative) => ({ id, name, kind: 'PJ', camp: 'pj', zone: 'active', initiative, size: 'average', hp: 20, maxHp: 20,
      caracs: { CC: 45, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 40, FM: 40, Soc: 40, M: 4 }, armor: { head: 1, body: 1, arms: 1, legs: 1 }, states: [], traits: [], equipment: [], talents: [], skills: [],
      actions: [{ id: 'blade', type: 'attack', attr: 'CC', base: 45, damage: 3 }], extensions: { v5: {} } });
    const dead = { dead: true, deathCause: 'blood' };
    const participants = [fighter('otto', 'Otto', 60), fighter('lise', 'Lise', 50), { ...fighter('karl', 'Karl', 45), hp: 4 },
      await creature('L23', 'E0-P-789', 'pink', 0), await creature('L21', 'E0-P-692', 'squig', 0, dead), await creature('L21', 'E0-P-693', 'colosse', 0, dead),
      await creature('L19', 'E0-P-597', 'gardien', 0, dead), await creature('L24', 'E0-P-867', 'inta', 0, { dead: true, deathCause: 'unstable' }), await creature('L24', 'E0-P-867', 'inta2', 0)];
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1, combatId: 'qa-lot-c' } },
      combat: { round: 1, currentActorId: 'otto', order: participants.map(row => row.id), participants } });
  });
  await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
  await closeU1Drawer(page);

  // ── 6. Scission
  const split = card('pink', 'split');
  await split.waitFor();
  assert.equal(await page.locator('[data-decision-kind="reglage-mort-subite"][data-participant-id="pink"]').count(), 0, 'pas de mort subite pour l’Horreur');
  await shot('regle6-scission');
  await dismissed('pink', 'split');
  await click(split, 'Scinder');
  const after = await until(full => named(full, /^Horreur bleue \d$/).length === 2, 'deux Horreurs bleues');
  assert.equal(person(after, 'pink'), undefined);
  assert.ok(named(after, /^Horreur bleue/).every(row => row.hp === row.maxHp && row.hp > 0 && row.camp === 'ennemi' && after.combat.order.includes(row.id)));
  await split.waitFor({ state: 'detached' });
  await shot('regle6-apres');
  await undo();
  await until(full => person(full, 'pink') && !named(full, /^Horreur bleue/).length, '↶ : l’Horreur rose revient');
  console.log('PASS 1 — Horreur rose : « Écarter », « Scinder », deux Horreurs bleues intactes dans l’ordre, un seul ↶');

  // ── 7. Squig colossal
  const squig = card('squig', 'E0-T-253'), dialog = page.locator('dialog.v5-effect-dialog');
  await dismissed('squig', 'E0-T-253');
  await click(squig, 'Résoudre les Esquives');
  await squig.getByRole('alert').filter({ hasText: /Cochez les personnes/ }).waitFor();
  for (const name of ['Otto', 'Lise', 'Karl']) await squig.getByLabel(name, { exact: true }).check();
  await squig.getByLabel('Karl', { exact: true }).uncheck();
  await shot('regle7-squig');
  await click(squig, 'Résoudre les Esquives');
  await dialog.waitFor();
  await click(dialog, 'Annuler');
  await dialog.waitFor({ state: 'detached' });
  assert.equal(played(await state(), 'squig', 'E0-T-253'), null, '« Annuler » n’écrit rien');
  assert.equal(await squig.getByLabel('Lise', { exact: true }).isChecked(), true, 'les cases restent');
  await click(squig, 'Résoudre les Esquives');
  await dialog.waitFor();
  assert.equal(await dialog.getByRole('button', { name: /^Lancer d100/ }).count(), 2, 'Otto et Lise, pas Karl');
  await dialog.getByRole('button', { name: /^Lancer d100 : Otto/ }).click();
  assert.match(await dialog.getByLabel(/^Otto .*: résultat$/).inputValue(), /^(true|false)$/);
  // Le résultat tiré reste modifiable : Otto réussit, Lise rate.
  await dialog.getByLabel(/^Otto .*: résultat$/).selectOption('true');
  await dialog.getByLabel(/^Otto .*: DR$/).fill('1');
  await dialog.getByLabel(/^Lise .*: résultat$/).selectOption('false');
  await dialog.getByLabel(/^Lise .*: DR$/).fill('-1');
  await click(dialog, 'Confirmer les effets');
  const damage = dialog.getByLabel('Lise · dégâts (2d10)', { exact: true });
  await damage.waitFor();
  await dialog.getByRole('button', { name: /^Lancer 2d10 : Lise/ }).click();
  const rolled = Number(await damage.inputValue());
  assert.ok(rolled >= 2 && rolled <= 20, `2d10 : ${rolled}`);
  await damage.fill('14');
  await shot('regle7-squig-degats');
  await click(dialog, 'Confirmer les effets');
  const burst = await until(full => played(full, 'squig', 'E0-T-253') === 'applied', 'éclatement joué');
  assert.deepEqual(['otto', 'lise', 'karl'].map(id => person(burst, id).hp), [20, 10, 4], '14 − BE 3 − PA 1');
  await squig.waitFor({ state: 'detached' });
  await undo();
  await until(full => person(full, 'lise').hp === 20 && played(full, 'squig', 'E0-T-253') === null, '↶ : Blessures rendues, effet proposé');
  await squig.waitFor();
  console.log('PASS 2 — Squig colossal : présents cochés, « Annuler », d100 et 2d10 « Lancer », 14 → 10 Blessures, un seul ↶');

  // Dégâts au-delà de 0 Blessure (livre de base V5 p. 171) : Blessure Critique, +10 par Blessure en trop.
  for (const name of ['Otto', 'Lise']) await squig.getByLabel(name, { exact: true }).uncheck();
  await squig.getByLabel('Karl', { exact: true }).check();
  await click(squig, 'Résoudre les Esquives');
  await dialog.waitFor();
  await dialog.getByRole('button', { name: /^Lancer d100 : Karl/ }).click();
  await dialog.getByLabel(/^Karl .*: résultat$/).selectOption('false');
  await dialog.getByLabel(/^Karl .*: DR$/).fill('-1');
  await click(dialog, 'Confirmer les effets');
  await dialog.getByLabel('Karl · dégâts (2d10)', { exact: true }).fill('14');
  await click(dialog, 'Confirmer les effets');
  const severity = dialog.getByLabel(/^Karl · Blessure Critique \(.*\), gravité d100, \+60 ajoutés par l’outil$/);
  await severity.waitFor();
  await dialog.getByRole('button', { name: /^Lancer d100 : Karl · Blessure Critique/ }).click();
  assert.ok(Number(await severity.inputValue()) >= 1 && Number(await severity.inputValue()) <= 100);
  await severity.fill('5');
  await shot('regle7-squig-critique');
  await click(dialog, 'Confirmer les effets');
  const crushed = await until(full => played(full, 'squig', 'E0-T-253') === 'applied', 'éclatement joué sur Karl');
  assert.equal(person(crushed, 'karl').hp, 0);
  assert.match(crushed.log[0].text, /Karl \(.*, 2d10 : 14\) −10 Blessure\(s\), Blessure Critique 65/);
  await undo();
  await until(full => person(full, 'karl').hp === 4 && played(full, 'squig', 'E0-T-253') === null, '↶ : Karl rendu');
  await squig.waitFor();
  console.log('PASS 2 bis — Squig colossal : 6 Blessures en trop, d100 de gravité « Lancer », +60, un seul ↶');

  // ── 7. Necrofex Colossus
  const colossus = card('colosse', 'E0-T-256');
  await dismissed('colosse', 'E0-T-256');
  const count = colossus.getByLabel('Zombies (3d10)', { exact: true });
  await click(colossus, 'Lancer (3d10)');
  assert.ok(Number(await count.inputValue()) >= 3 && Number(await count.inputValue()) <= 30);
  await click(colossus, 'Ajouter les zombies');
  await colossus.getByRole('alert').filter({ hasText: /Choisissez le camp/ }).waitFor();
  await count.fill('5');
  await colossus.getByLabel('Camp des zombies', { exact: true }).selectOption('neutre');
  await shot('regle7-colosse');
  await click(colossus, 'Ajouter les zombies');
  const horde = await until(full => named(full, /^Zombie \d+$/).length === 5, 'cinq zombies');
  assert.ok(named(horde, /^Zombie/).every(row => row.camp === 'neutre' && horde.combat.order.includes(row.id)));
  await colossus.waitFor({ state: 'detached' });
  await undo();
  await until(full => !named(full, /^Zombie/).length, '↶ : plus de zombies');
  await colossus.waitFor();
  console.log('PASS 3 — Necrofex Colossus : 3d10 « Lancer », nombre modifié, camp exigé, cinq zombies, un seul ↶');

  // ── 7. Gardien élémentaire
  const guardian = card('gardien', 'E0-T-259');
  await dismissed('gardien', 'E0-T-259');
  const days = guardian.getByLabel('Jours avant le retour (1d10)', { exact: true });
  await click(guardian, 'Lancer (d10)');
  assert.ok(Number(await days.inputValue()) >= 1 && Number(await days.inputValue()) <= 10);
  await days.fill('6');
  await shot('regle7-gardien');
  await click(guardian, 'Noter le retour');
  const noted = await until(full => played(full, 'gardien', 'E0-T-259') === 'applied', 'retour noté');
  assert.match(noted.log[0].text, /retour dans 6 jours/);
  assert.ok(person(noted, 'gardien').extensions.v5.reminders.some(row => /retour dans 6 jours/.test(row.text)));
  await guardian.waitFor({ state: 'detached' });
  await undo();
  await until(full => played(full, 'gardien', 'E0-T-259') === null, '↶ : retour effacé');
  console.log('PASS 4 — Gardien élémentaire : d10 « Lancer », 6 jours notés, un seul ↶');

  // ── 7. Inta-Dapesht
  const inta = card('inta', 'E0-T-286');
  await dismissed('inta', 'E0-T-286');
  await shot('regle7-inta');
  await click(inta, 'Noter le retour');
  const back = await until(full => played(full, 'inta', 'E0-T-286') === 'applied', 'retour noté');
  assert.match(back.log[0].text, /retour dans 8 heures/);
  await inta.waitFor({ state: 'detached' });
  await undo();
  await until(full => played(full, 'inta', 'E0-T-286') === null, '↶ : retour effacé');
  console.log('PASS 5 — Inta-Dapesht : mort par Instable, retour après 8 heures noté, un seul ↶');

  // Tombé sous un coup : l'outil demande au MJ (sa décision du 22/12).
  const fallen = card('inta2', 'E0-T-286');
  await fallen.getByText(/Est-il mort à cause d’Instable/).waitFor();
  await shot('regle7-inta-question');
  await click(fallen, 'Non, il ne revient pas');
  await until(full => played(full, 'inta2', 'E0-T-286') === 'dismissed', '« Non »');
  await fallen.waitFor({ state: 'detached' });
  await undo();
  await fallen.waitFor();
  await click(fallen, 'Oui, noter le retour');
  const reborn = await until(full => played(full, 'inta2', 'E0-T-286') === 'applied', '« Oui »');
  assert.match(reborn.log[0].text, /retour dans 8 heures/);
  console.log('PASS 6 — Inta-Dapesht tombé sous un coup : question, « Non », ↶, « Oui »');

  // « Recommencer le combat » efface les effets joués.
  // Les d10 des PNJ sont tirés par l'outil : en cas d'égalité, la feuille demande un ordre ; on rouvre pour un nouveau tirage.
  const sheet = page.locator('dialog.tool-sheet'), confirm = sheet.getByRole('button', { name: 'Confirmer et appliquer', exact: true });
  for (let attempt = 0; attempt < 12; attempt++) {
    await page.locator('#btn-menu').click();
    await page.locator('#workspace-restart-combat').click();
    await sheet.waitFor();
    let die = 9;
    for (const field of await sheet.locator('input[name^="die:"]:not([readonly])').all()) await field.fill(String(die--));
    await click(sheet, 'Calculer / actualiser l’ordre');
    if (await confirm.waitFor({ timeout: 1000 }).then(() => true, () => false)) break;
    await click(sheet, 'Annuler');
    await sheet.waitFor({ state: 'hidden' });
  }
  await click(sheet, 'Confirmer et appliquer');
  await until(full => people(full).every(row => !row.extensions?.v5?.deathEffects && !(row.extensions?.v5?.reminders || []).some(note => note.id === 'death-return')), 'marques effacées');
  console.log('PASS 7 — « Recommencer le combat » efface les effets joués et les retours notés');

  assert.deepEqual(errors, [], 'aucune erreur console');
  console.log('regles-lot-c-browser: OK');
} catch (error) {
  await page?.screenshot({ path: `${shots}echec-c.png`, fullPage: true }).catch(() => {});
  throw error;
} finally { await browser.close(); await new Promise(done => server.close(done)); }
