import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// Correctif du 10/12/2026 : la fenêtre « Terminer le tour : effets V5 » (et les autres fenêtres v5-effect-dialog) s'ouvrait
// en grand panneau vide en haut à droite, son contenu hors de l'écran : la règle `dialog.tool-sheet` de MJ.css, chargée
// après workspace.css, reprenait inset, largeur et hauteur, et la translation (-50 %, -50 %) poussait le formulaire au-dessus
// de la fenêtre. La fenêtre doit tenir entière dans l'écran, titre et champ visibles et cliquables.
const root = fileURLToPath(new URL('..', import.meta.url));
const server = createStaticServer({ root, headers: { 'Cache-Control': 'no-store' } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 2000, height: 1011 }]) {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport });
    await blockExternalNetwork(context, server);
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
    await page.evaluate(async () => {
      const { Store } = await import('/js/main.js');
      const fighter = (id, name, camp, initiative) => ({ id, name, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative, hp: 20, maxHp: 30,
        caracs: { CC: 45, CT: 40, F: 30, E: 30, I: 40, Ag: 40, Dex: 40, Int: 50, FM: 50, Soc: 60, M: 4 }, armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], traits: [], equipment: [], talents: [], prayers: [],
        skills: [], actions: [{ id: 'blade', type: 'attack', base: 45, damage: 3 }], extensions: { v5: {} } });
      await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1, combatId: 'qa-dialog-position' } },
        combat: { round: 4, currentActorId: 'horse', order: ['horse', 'rat'], participants: [fighter('horse', 'Cheval de selle', 'pj', 60), fighter('rat', 'Vermine', 'ennemi', 50)] } });
    });
    await page.getByRole('tab', { name: 'Jouer', exact: true }).click();
    await closeU1Drawer(page);

    const visible = async (dialogLocator, label) => {
      await dialogLocator.waitFor({ state: 'visible' });
      const box = await dialogLocator.boundingBox();
      const where = `${label} à ${viewport.width}×${viewport.height}`;
      assert.ok(box.x >= 0 && box.y >= 0, `${where} : le coin haut-gauche est dans l'écran (${JSON.stringify(box)})`);
      assert.ok(box.x + box.width <= viewport.width && box.y + box.height <= viewport.height, `${where} : le coin bas-droit est dans l'écran (${JSON.stringify(box)})`);
      // Le titre est réellement au premier plan à son emplacement (pas seulement présent dans le DOM).
      const onTop = await dialogLocator.locator('h2').evaluate(heading => {
        const r = heading.getBoundingClientRect();
        return heading.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      });
      assert.equal(onTop, true, `${where} : le titre se voit`);
      await dialogLocator.getByRole('button', { name: 'Annuler', exact: true }).click();
      await dialogLocator.waitFor({ state: 'detached' });
    };

    // Fenêtre de saisie des effets V5 (fin de tour).
    await page.evaluate(async () => {
      const { openV5EffectInputDialog } = await import('/js/ui/v5-effect-dialog.js');
      openV5EffectInputDialog({ pending: { status: 'requires-input', requests: [{ participantId: 'horse', participantName: 'Cheval de selle', field: 'qaRoll', label: 'Jet de test', kind: 'd10' }], inputs: {} },
        submit: async () => ({ ok: true }), title: 'Terminer le tour : effets V5' });
    });
    await visible(page.locator('dialog.v5-effect-dialog[open]', { hasText: 'Terminer le tour : effets V5' }), 'Effets V5');

    // Fenêtre de récupération d'un état (même classe).
    await page.evaluate(async () => {
      const { chooseV5RecoveryMethod } = await import('/js/ui/v5-effect-dialog.js');
      chooseV5RecoveryMethod({ participantName: 'Cheval de selle', condition: { key: 'a-terre', name: 'À terre' }, getFortune: () => ({ balance: 1 }) });
    });
    await visible(page.locator('dialog.v5-effect-dialog[open]', { hasText: 'Récupérer À terre' }), 'Récupération');

    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log('OK v5-effect-dialog-position-browser');
} finally {
  await browser.close();
  server.close();
}
