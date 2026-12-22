import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

// Lot D des règles à brancher : gabarits du bestiaire (livre de base V5, p. 353-354), application complète, vrai Store, vrai bestiaire.
// Bibliothèque → Bibliothèque de bestiaire → « Appliquer un gabarit » : « Annuler », choix, aperçu, erreurs, « Créer la copie », ↶,
// Traits optionnels de la copie, ajout à la rencontre, rechargement de la page.
// À lancer sous `timeout 120 node tests/regles-lot-d-browser.mjs`. Captures dans tmp/regles-captures/.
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
  // Les images de pions (dépôt rpg-map-display, absent du dépôt local) répondent 404 : tolérées, et seulement elles.
  page.on('console', message => { if (message.type() === 'error' && !(/404/.test(message.text()) && message.location().url.includes('/rpg-map-display/maps/tokens/'))) errors.push(`console: ${message.text()} ${message.location().url}`); });
  page.on('dialog', dialog => { errors.push('boîte native : ' + dialog.message()); dialog.dismiss(); });
  const state = () => page.evaluate(async () => { const { Store } = await import('/js/main.js'); await Store.whenIdle(); return { reserve: Store.listProfiles().map(row => ({ ...row })), people: Store.listParticipants() }; });
  const until = async (check, label) => { const limit = Date.now() + 8000; for (;;) { const now = await state(); if (check(now)) return now; if (Date.now() > limit) assert.fail(label); await page.waitForTimeout(100); } };
  const shot = name => page.screenshot({ path: `${shots}${name}.png` });
  const boot = async () => {
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
    await page.evaluate(async () => { const { Store } = await import('/js/main.js'); await Store.ready; });
    await page.locator('#tab-library').click();
  };
  const library = page.locator('#bestiary-library');
  const rowOf = async name => {
    if (!(await library.evaluate(node => node.open))) await library.locator('summary').click();
    await library.locator('.bestiary-folder, .item').first().waitFor();
    await page.getByLabel('Nom du profil').fill(name);
    const row = library.locator('.item').filter({ has: page.locator('strong', { hasText: new RegExp(`^${name}$`) }) }).filter({ hasText: 'L06' }).first();
    await row.waitFor();
    return row;
  };
  const dialog = page.locator('dialog.bestiary-template-dialog');
  const openDialog = async name => { await (await rowOf(name)).getByRole('button', { name: 'Appliquer un gabarit', exact: true }).click(); await dialog.waitFor(); };
  const button = name => dialog.getByRole('button', { name, exact: true });
  const field = key => dialog.locator(`[data-choice="${key}"]`);
  const line = async name => (await dialog.locator('tbody tr').filter({ has: page.locator('th', { hasText: new RegExp(`^${name}$`) }) }).locator('td').allInnerTexts()).join(' → ');
  const cards = page.locator('#workspace-library .workspace-profile-card');

  await boot();
  // 1. « Annuler » n'écrit rien ; 36 gabarits sont proposés pour un Gor (ni les sept des Trolls, ni la Mégère), livre de base d'abord.
  await openDialog('Gor');
  assert.equal(await button('Créer la copie').isDisabled(), true, 'sans gabarit, rien à créer');
  assert.equal(await dialog.locator('optgroup option').count(), 36);
  assert.equal(await dialog.locator('optgroup').first().getAttribute('label'), 'Livre de base V5');
  await dialog.getByLabel('Gabarit', { exact: true }).selectOption('E0-P-116');
  await button('Annuler').click();
  await dialog.waitFor({ state: 'detached' });
  assert.equal((await state()).reserve.length, 0);
  console.log('PASS 1 — dialogue ouvert, 36 gabarits pour un Gor, « Annuler » : rien d’écrit');

  // 2. Lanceur de sorts : domaine exigé, Vent proposé, trois sorts au plus, aperçu avant/après.
  await openDialog('Gor');
  await dialog.getByLabel('Gabarit', { exact: true }).selectOption('E0-P-117');
  await dialog.getByRole('alert').filter({ hasText: 'Domaine de magie : à choisir' }).waitFor();
  assert.equal(await button('Créer la copie').isDisabled(), true);
  await field('lore').locator('select').selectOption('beasts');
  assert.equal(await field('skill:Channelling (Any)').locator('select').inputValue(), 'Focalisation (Ghur)');
  await field('talent:Aethyric Attunement or Instinctive Diction').locator('select').selectOption('Instinctive Diction');
  for (const at of [0, 1, 2, 3]) await field('petty').locator('input').nth(at).check();
  await dialog.getByRole('alert').filter({ hasText: '4 choisis' }).waitFor();
  assert.equal(await button('Créer la copie').isDisabled(), true, 'quatre sorts de Magie mineure : refusé');
  await shot('regle5-erreur');
  await field('petty').locator('input').nth(3).uncheck();
  await field('spells').locator('input').first().check();
  await field('equipment').locator('label', { hasText: 'Armure légère' }).locator('input').check();
  assert.deepEqual([await line('Blessures'), await line('FM'), await line('Calme')], ['14 → 15', '30 → 40', '— → 50']);
  assert.equal(await line('Attaque Arme simple'), '45 → 55');
  await shot('regle5-apercu');
  await button('Créer la copie').click();
  await dialog.waitFor({ state: 'detached' });
  const made = (await until(now => now.reserve.length === 1, 'copie créée')).reserve[0];
  assert.deepEqual([made.name, made.group, made.hp, made.spells.length], ['Gor (Lanceur de sorts)', 'Bestiaire', 15, 4]);
  await cards.filter({ hasText: 'Gor (Lanceur de sorts)' }).waitFor();
  await page.locator('#btn-undo').click();
  await until(now => now.reserve.length === 0, '↶ : copie retirée');
  await page.locator('#btn-menu').click();
  await page.locator('#btn-redo').click();
  await until(now => now.reserve.length === 1, '↷ : copie revenue');
  console.log('PASS 2 — Lanceur de sorts : choix, erreurs en clair, aperçu 14 → 15 Blessures, copie, un seul ↶');

  // 3. Tirailleur sur l'Ungor : les Traits optionnels de la copie partent des valeurs du gabarit (Arc court 40 → 60).
  await openDialog('Ungor');
  await dialog.getByLabel('Gabarit', { exact: true }).selectOption('E0-P-113');
  await button('Créer la copie').click();
  await until(now => now.reserve.length === 2, 'Ungor (Tirailleur) créé');
  await cards.filter({ hasText: 'Ungor (Tirailleur)' }).getByRole('button', { name: /^Modifier/ }).click();
  const attack = page.locator('dialog[open] #form-optional-traits [data-optional-key="attack:Shortbow and Arrows"]');
  await attack.click();
  const ticked = await until(now => now.reserve.find(row => /Tirailleur/.test(row.name))?.extensions.v5.optionalChoices?.attacks?.length === 1, 'arc coché');
  assert.equal(ticked.reserve.find(row => /Tirailleur/.test(row.name)).extensions.v5.optionalChoices.attacks[0].actions[0].base, 60);
  await page.keyboard.press('Escape');
  console.log('PASS 3 — Tirailleur : l’attaque facultative de la copie vaut 60');

  // 4. Profil du livre intact ; la copie survit au rechargement de la page et entre en rencontre.
  await (await rowOf('Gor')).getByRole('button', { name: 'Fiche de Gor', exact: true }).click();
  assert.match(await library.locator('.bestiary-sheet').first().innerText(), /Blessures : 14/);
  await state();
  await boot();
  const back = (await until(now => now.reserve.length === 2, 'copies relues')).reserve.find(row => row.id === made.id);
  assert.deepEqual([back.name, back.hp, back.caracs.FM, back.spells.length], ['Gor (Lanceur de sorts)', 15, 40, 4]);
  await shot('regle5-bibliotheque');
  await page.locator('#tab-combat').click();
  const sideTab = page.getByRole('tab', { name: 'Profils', exact: true });
  if (await sideTab.count()) await sideTab.click();
  await page.getByLabel('Rechercher un profil à ajouter').fill('Gor');
  await page.getByRole('button', { name: 'Ajouter Gor (Lanceur de sorts) au combat', exact: true }).click();
  const fight = await until(now => now.people.length === 1, 'copie en rencontre');
  assert.deepEqual([fight.people[0].name, fight.people[0].maxHp, fight.people[0].armor.body], ['Gor (Lanceur de sorts)', 15, 1]);
  console.log('PASS 4 — profil du livre intact, copie relue après rechargement, ajoutée à la rencontre');

  // 5. Suppléments : variante, compétence, équipement du gabarit ; Troll : gabarits réservés et règles en note.
  await page.locator('#tab-library').click();
  await openDialog('Gor');
  await dialog.getByLabel('Gabarit', { exact: true }).selectOption('E0-P-408');
  await field('role').locator('select').selectOption('bow');
  assert.equal(await field('role').locator('select').inputValue(), 'bow');
  const melee = field('skill:Melee (any two)').locator('select');
  await melee.nth(0).selectOption("Corps à corps (Armes d'hast)");
  await melee.nth(1).selectOption('Corps à corps (Deux mains)');
  const gear = field('trappings').locator('label');
  await gear.filter({ hasText: 'Bow and 12 Arrows' }).locator('input').uncheck();
  await gear.filter({ hasText: 'Plate Armour' }).or(gear.filter({ hasText: 'Armure de plates' })).locator('input').check();
  assert.match(await line("Corps à corps \\(Armes d'hast\\)"), /→ 75$/);
  await shot('regle5-supplement');
  await button('Créer la copie').click();
  const chief = (await until(now => now.reserve.length === 3, 'Gor (Chef) créé')).reserve.find(row => /Chef/.test(row.name));
  assert.match(chief.notes, /Équipement \(Chef\) : .*Bouclier.*/);
  assert.match(chief.notes, /plates/);
  assert.doesNotMatch(chief.notes, /Arrows/);
  await openDialog('Troll');
  assert.equal(await dialog.locator('optgroup option').count(), 43);
  await dialog.getByLabel('Gabarit', { exact: true }).selectOption('E0-P-445');
  await button('Créer la copie').click();
  const bile = (await until(now => now.reserve.length === 4, 'Troll (Bile) créé')).reserve.find(row => /Troll/.test(row.name) && row.id !== chief.id && !/Chef/.test(row.name));
  assert.match(bile.notes, /1d10 Blessures divisé par 2/);
  await openDialog('Gor');
  await dialog.getByLabel('Gabarit', { exact: true }).selectOption('E0-P-337');
  await dialog.getByRole('alert').filter({ hasText: 'Dons de Khaine (1 à 3) : à choisir' }).waitFor();
  await field('gifts').locator('input').first().check();
  await dialog.getByRole('alert').filter({ hasText: 'Dons de Khaine' }).waitFor({ state: 'detached' });
  await dialog.getByLabel('Gabarit', { exact: true }).selectOption('E0-P-471');
  for (const [at, name] of ['Rover', 'Sharp', 'Tinker'].entries()) await field('randomTalents').locator('select').nth(at).selectOption(name);
  assert.equal(await button('Créer la copie').isDisabled(), false);
  await shot('regle5-talents-aleatoires');
  await button('Annuler').click();
  console.log('PASS 5 — Chef avec arc, compétences et équipement choisis ; Troll de bile et ses règles en note ; Dons de Khaine ; Talents aléatoires');

  assert.deepEqual(errors, [], 'aucune erreur console');
  console.log('regles-lot-d-browser: OK');
} catch (error) {
  await page?.screenshot({ path: `${shots}echec-d.png`, fullPage: true }).catch(() => {});
  throw error;
} finally { await browser.close(); await new Promise(done => server.close(done)); }
