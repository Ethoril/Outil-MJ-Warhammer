// Sept Tests qui se choisissaient seulement dans une liste (David, 26/12/2026) : case de dé et « Lancer » joués dans l'application complète.
// Pour chacun : le d100 remplit la liste, l'issue change avec le dé, un choix à la main efface le jet, « Lancer » donne une issue juste.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer } from './helpers/static-server.mjs';
import { openU1Settings, openU1TurnActions } from './helpers/u1-drawer.mjs';
import L23 from '../js/data/bestiary/L23.json' with { type: 'json' };
import L25 from '../js/data/bestiary/L25.json' with { type: 'json' };
import { buildParticipantFromBestiary } from '../js/core/bestiary-profiles.js';
import { attendre } from './helpers/attendre.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)), base = '/Outil-MJ-Warhammer/';
const server = createStaticServer({ root, base, headers: { 'Cache-Control': 'no-store' } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
const ATHLETICS = 'skill-41_74_68_6c_e9_74_69_73_6d_65-base';
const sword = { id: 'coup', note: 'Épée', name: 'Épée', type: 'attack', attr: 'CC', base: 60, damage: 6, qualities: [] };
const fighter = (id, name, camp, extra = {}) => ({ id, name, kind: camp === 'ennemi' ? 'PNJ' : 'PJ', camp, zone: 'active', initiative: id === 'b' ? 35 : 60, hp: 30, maxHp: 30,
  caracs: { CC: 60, CT: 50, F: 45, E: 40, I: 50, Ag: 45, Dex: 45, Int: 45, FM: 40, Soc: 35, M: 4 },
  skills: [], actions: [], equipment: [], traits: [], talents: [], states: [], armor: { head: 0, body: 0, arms: 0, legs: 0 }, extensions: { v5: {} }, ...extra });
const creature = (library, profileId, id, name) => { let n = 0; return { ...buildParticipantFromBestiary(profileId, { library: library.profiles, idFactory: () => `${id}-${++n}` }), id, name, camp: 'pj', zone: 'active' }; };
let page;
const failures = [], errors = [];
const load = participants => page.evaluate(async state => { const { Store } = await import('/Outil-MJ-Warhammer/js/main.js'); await Store.ready; await Store.loadFromJSON(state); },
  { schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { combatId: 'tests-lances', turnIndex: 1 } }, combat: { round: 1, currentActorId: participants[0].id, order: participants.map(row => row.id), participants } });
const parcours = async (name, body) => {
  const before = errors.length;
  try { await body(); assert.deepEqual(errors.slice(before), []); console.log(`OK    ${name}`); }
  catch (error) { failures.push(name); console.log(`ECHEC ${name}\n${String(error.stack || error).split('\n').slice(0, 12).join('\n')}`); if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}-${failures.length}.png` }); }
};
/** `score` : seuil attendu ; `pass`, `fail` : valeurs de la liste. */
async function jouer(key, select, { score, pass, fail }) {
  const die = page.locator(`[data-focus-key="test-roll-${key}-roll"]`), block = page.locator('.workspace-test-roll').filter({ has: die });
  const outcome = block.locator('.workspace-test-roll-outcome');
  await die.fill('6'); await die.press('Tab');
  assert.match(await outcome.innerText(), new RegExp(`^Réussi, .* 6 contre ${score}`));
  assert.equal(await select.inputValue(), pass, 'le jet réussi remplit la liste');
  assert.equal(await die.inputValue(), '6', 'le jet reste affiché');
  await select.selectOption(fail);
  assert.equal(await die.inputValue(), '', 'le choix à la main remplace le jet');
  await die.fill('95'); await die.press('Tab');
  assert.equal(await select.inputValue(), fail, 'le jet raté remplit la liste');
  await block.getByRole('button', { name: 'Lancer (d100)' }).click();
  const rolled = Number(await die.inputValue());
  assert.ok(rolled >= 1 && rolled <= 100, `« Lancer » donne un d100 : ${rolled}`);
  assert.equal(await select.inputValue(), /^Réussi/.test(await outcome.innerText()) ? pass : fail, 'l’issue lancée est celle de la liste');
  await die.fill('95'); await die.press('Tab');
}
const calculer = async (attack, defense) => {
  const combat = page.locator('#workspace-root');
  await combat.locator('[data-roll-input="attack"]').fill(attack);
  const other = combat.locator('[data-roll-input="defense"]');
  if (await other.count()) await other.fill(defense);
  await combat.getByRole('button', { name: 'Calculer', exact: true }).click();
  await combat.locator('.workspace-result-live').waitFor();
  return combat.locator('.workspace-result-live').innerText();
};

try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
  page = await context.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}${base}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block', { timeout: 20000 });
  await page.locator('#tab-combat').click();
  const combat = page.locator('#workspace-root');
  const viser = () => combat.getByRole('group', { name: 'Adversaires' }).getByRole('button', { name: 'Garde' }).click();
  const profileRules = async () => { const details = page.locator('details.workspace-v5-context-details').filter({ has: page.locator('summary', { hasText: 'Règles propres au profil' }) });
    if (!await details.evaluate(el => el.open)) await details.locator(':scope > summary').click(); };

  await parcours('1. Bénédiction de Protection : Calme de l’attaquant (+2 DR)', async () => {
    await load([fighter('a', 'Aline', 'pj', { actions: [sword] }), fighter('b', 'Garde', 'ennemi', { extensions: { v5: { divineEffects: [{ id: 'protection', name: 'Bénédiction de Protection', attackDeterrent: {} }] } } })]);
    await viser(); await openU1Settings(combat);
    await jouer('protectionCalm', page.getByLabel('Test de Calme de l’attaquant (Bénédiction de Protection)'), { score: 40, pass: 'pass', fail: 'fail' });
  });

  await parcours('2. Croche-pied sur une cible montée : Calme contre la chute', async () => {
    const skill = 'skill-43_6f_72_70_73_20_e0_20_63_6f_72_70_73-42_61_73_65';
    await load([fighter('a', 'Aline', 'pj', { skills: [{ id: skill, name: 'Corps à corps (Base)', status: 'resolved', total: 65, advances: 5, carac: 'CC' }],
      equipment: [{ id: 'whip', kind: 'weapon', name: 'Fouet', category: 'Base', reach: 'Très longue', hands: 1, keywords: [{ id: 'croche-pied' }] }],
      actions: [{ id: 'whip-strike', note: 'Coup de fouet', type: 'attack', attr: 'CC', base: 65, damage: 4, qualities: [{ id: 'croche-pied' }], extensions: { fiche: { equipmentId: 'whip', skillId: skill }, v5: { kind: 'melee' } } }] }),
    fighter('b', 'Garde', 'ennemi', { skills: [{ id: ATHLETICS, name: 'Athlétisme', status: 'resolved', total: 35, carac: 'Ag' }], extensions: { v5: { mounted: true } } })]);
    await viser();
    await calculer('20', '80');
    await combat.locator('.workspace-resolution-footer').getByRole('button', { name: /Appliquer .* à Garde/ }).click();
    await attendre(page, async () => { const { Store } = await import('/Outil-MJ-Warhammer/js/main.js'); return Store.getCombat().participants.get('b')?.hp < 30; });
    await openU1TurnActions(combat);
    await combat.getByRole('combobox', { name: 'Attaque réussie déjà appliquée ce Tour' }).selectOption({ index: 1 });
    await combat.getByRole('combobox', { name: 'Athlétisme de Garde' }).selectOption(ATHLETICS);
    await combat.getByRole('button', { name: 'Préparer le Croche-pied' }).click();
    await jouer('tripFallCalm', page.getByLabel('Test de Calme de Garde contre la protection de chute (si requis)'), { score: 40, pass: 'success', fail: 'fail' });
  });

  await parcours('3. Crachat des bêtes de ferme : Résistance de la cible', async () => {
    const beast = creature(L23, 'E0-P-807', 'a', 'Bête');
    await load([beast, fighter('b', 'Garde', 'ennemi')]);
    await combat.getByRole('button', { name: /^Choisir l’action Crachat venimeux/ }).click();
    await viser(); await openU1Settings(combat); await profileRules();
    await jouer('farmyardResistance', page.getByLabel('Crachat venimeux : Test de Résistance (+0 DR)'), { score: 40, pass: 'pass', fail: 'fail' });
  });

  await parcours('4 et 5. Gargantuan : Endurance de la cible (−1 DR), puis la sienne (+2 DR)', async () => {
    const giant = creature(L25, 'E0-P-910', 'a', 'Gargantuan');
    await load([giant, fighter('b', 'Garde', 'ennemi')]);
    await viser(); await openU1Settings(combat); await profileRules();
    await page.getByLabel('Gargantuan : cible agrippée au début de son Tour').check();
    await jouer('targetEnduranceSuccess', page.getByLabel('Cible : Test d’Endurance Difficile (−1 DR)'), { score: 40, pass: 'true', fail: 'false' });
    await jouer('selfEnduranceSuccess', page.getByLabel('Gargantuan : Test d’Endurance Moyenne (+2 DR)'), { score: '\\d+', pass: 'true', fail: 'false' });
    assert.equal(await page.getByLabel('Cible : Test d’Endurance Difficile (−1 DR)').inputValue(), 'false', 'le second Test n’efface pas le premier');
  });

  await parcours('6. Dague funeste : Endurance de la cible (−1 DR)', async () => {
    await load([fighter('a', 'Aline', 'pj', { equipment: [{ id: 'dague', kind: 'weapon', name: 'Dague funeste', category: 'Base', hands: 1 }],
      actions: [{ ...sword, id: 'dague-coup', note: 'Dague funeste', name: 'Dague funeste', extensions: { fiche: { equipmentId: 'dague' } } }] }), fighter('b', 'Garde', 'ennemi')]);
    await viser(); await openU1Settings(combat);
    await jouer('fellDaggerPoison', page.getByLabel('Test d’Endurance de la cible à −1 DR'), { score: 40, pass: 'true', fail: 'false' });
  });

  await parcours('7. Attaque rapide de Myrmidia : Initiative', async () => {
    await load([fighter('a', 'Aline', 'pj', { actions: [sword], extensions: { v5: { divineEffects: [{ id: 'rapide', name: 'Attaque rapide', freeAttack: true }] } } }), fighter('b', 'Garde', 'ennemi')]);
    await viser(); await openU1Settings(combat);
    await page.getByLabel('Attaque rapide (Myrmidia) : attaque gratuite hors séquence').check();
    await jouer('freeAttack', page.getByLabel('Test d’Initiative (+0 DR) de l’Attaque rapide'), { score: 50, pass: 'pass', fail: 'fail' });
  });
} finally { await browser.close(); server.close(); }
assert.deepEqual(failures, []);
console.log('Tests lancés pendant une attaque : tous les cas passent');
