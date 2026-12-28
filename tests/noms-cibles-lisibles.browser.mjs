// Ligne « Cible » de la résolution : les noms restent entiers après « Calculer » (la colonne du résultat rétrécit la ligne), à
// toutes les largeurs ; ce qui ne tient pas en hauteur passe dans « Autres cibles (…) ». Panneau de la cible : « Traits de
// créature » ne touche pas la pastille d'état voisine.
// Lancement : timeout 120 node tests/noms-cibles-lisibles.browser.mjs
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const shots = fileURLToPath(new URL('../tmp/noms-cibles/', import.meta.url));
mkdirSync(shots, { recursive: true });
const SIZES = [[1920, 1080], [1760, 960], [1440, 860], [1366, 768], [1280, 720], [1024, 768], [800, 900], [390, 844]];
const { server, port } = await startStaticServer({ root });
const browser = await launchBrowser();
const failures = [];
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 860 } });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => dialog.accept());
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');

  // Troupe tirée du bestiaire du livre de base (L06).
  const load = extra => page.evaluate(async extra => {
    const { Store } = await import('/js/main.js');
    const { buildParticipantFromBestiary } = await import('/js/core/bestiary-profiles.js');
    await Store.ready;
    const rows = await (await fetch('/js/data/bestiary/L06.json')).json();
    const list = rows.profiles;
    const make = async (source, id, name, camp, initiative, states = []) => {
      const profile = list.find(row => row.name === source);
      if (!profile) throw new Error(`profil absent : ${source}`);
      return { ...await buildParticipantFromBestiary(profile.id, { library: list }), id, name, camp, initiative, zone: 'active', states };
    };
    const people = [
      await make('High Elf or Wood Elf', 'elfe', 'Elfe', 'pj', 48), await make('Orc', 'o1', 'Orque 1', 'ennemi', 44, [{ id: 'h', key: 'hemorragique', name: 'Hémorragique', level: 1 }]),
      await make('Human', 'humain', 'Humain', 'pj', 41), await make('Dwarf', 'nain', 'Nain', 'pj', 36),
      await make('Orc', 'o2', 'Orque 2', 'ennemi', 31), await make('Goblin', 'gob', 'Gobelin', 'ennemi', 28)];
    if (extra) for (const [i, name] of ['Gobelin archer', 'Orque noir des montagnes', 'Gobelin au très long nom de guerre des Monts du Bord du Monde'].entries()) people.push(await make(i === 1 ? 'Orc' : 'Goblin', `x${i}`, name, 'ennemi', 20 - i));
    await Store.loadFromJSON({ schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: 1 } },
      combat: { round: 2, currentActorId: 'elfe', order: people.map(row => row.id), participants: people } });
  }, extra);

  const measure = () => page.evaluate(() => {
    const row = document.querySelector('.workspace-resolution-row.is-target');
    const section = document.querySelector('.workspace-resolution');
    const footer = section.querySelector('.workspace-resolution-footer').getBoundingClientRect();
    const rolls = section.querySelector('.is-jets').getBoundingClientRect();
    const seen = el => el.getClientRects().length > 0;
    const chips = [...row.querySelectorAll('.workspace-chip-list .workspace-chip')].filter(seen);
    const box = row.getBoundingClientRect();
    const boxes = chips.map(el => ({ name: el.textContent, r: el.getBoundingClientRect() }));
    const cut = chips.filter(el => {
      const text = document.createRange(); text.selectNodeContents(el);
      const t = text.getBoundingClientRect(), r = el.getBoundingClientRect();
      return el.scrollWidth > el.clientWidth + 1 || t.right > r.right || r.right > box.right + 1 || r.bottom > box.bottom + 1;
    }).map(el => `${el.textContent} (${Math.round(el.getBoundingClientRect().width)} px)`);
    const overlap = boxes.some((a, i) => boxes.slice(i + 1).some(b => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1));
    const more = row.querySelector('.workspace-target-more');
    // Boutons des jets et liens du pied : entiers, dans leur colonne.
    const spill = [...section.querySelectorAll('.is-jets button, .workspace-resolution-footer :is(button, input)')].filter(seen).filter(el => {
      const limit = el.closest('.is-jets, .workspace-resolution-footer').getBoundingClientRect(), r = el.getBoundingClientRect();
      const list = el.closest('ul')?.getBoundingClientRect();
      return el.scrollWidth > el.clientWidth + 1 || r.right > limit.right + 1 || r.left < limit.left - 1 || (list && r.right > list.right + 1);
    }).map(el => el.textContent || el.placeholder);
    return { cut, spill, overlap, names: chips.map(el => el.textContent), more: more && seen(more) ? [...more.options].slice(1).map(o => o.text) : [],
      moreCut: Boolean(more && seen(more) && more.getBoundingClientRect().right > box.right + 1),
      pressed: chips.filter(el => el.getAttribute('aria-pressed') === 'true').map(el => el.textContent),
      under: Math.round(Math.max(rolls.bottom - footer.top, section.scrollHeight - section.clientHeight)), scrolls: section.querySelector('.is-jets').classList.contains('is-scrolling'), height: Math.round(box.height), pageWide: document.documentElement.scrollWidth > innerWidth };
  });
  const everyone = ['Orque 1', 'Orque 2', 'Gobelin', 'Humain', 'Nain'];
  const check = async (step, expected) => {
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const m = await measure(), at = `${step}, ${width} × ${height}`;
      if (process.env.CIBLES_DUMP) console.log(at, JSON.stringify(m));
      if (m.cut.length) failures.push(`${at} : noms coupés ${m.cut.join(', ')}`);
      if (m.spill.length && width >= 1280) failures.push(`${at} : boutons coupés ou hors de leur colonne ${m.spill.join(', ')}`);
      if (m.overlap) failures.push(`${at} : boutons superposés`);
      if (m.moreCut) failures.push(`${at} : menu « Autres cibles » coupé`);
      if (!m.pressed.includes('Orque 1')) failures.push(`${at} : la cible choisie n’est plus en bouton`);
      const missing = expected.filter(name => !m.names.includes(name) && !m.more.includes(name));
      if (missing.length) failures.push(`${at} : cibles introuvables ${missing.join(', ')}`);
      if (m.under > 1 && width >= 1280) failures.push(`${at} : la résolution passe sous le pied (${m.under} px)`);
      // Les jets ne défilent qu'en dernier recours, une fois la ligne Cible réduite à une ligne.
      if (m.scrolls && width >= 1280 && m.height > 30) failures.push(`${at} : les jets défilent avec une ligne Cible de ${m.height} px`);
      if (width < 1000 && expected.length < 8 && m.more.length) failures.push(`${at} : la page défile, aucune cible ne devrait passer dans le menu`);
      if (m.pageWide) failures.push(`${at} : la page défile en largeur`);
      await page.screenshot({ path: `${shots}${step.replace(/\W+/g, '-')}-${width}.png` });
    }
    await page.setViewportSize({ width: 1440, height: 860 });
  };

  for (const extra of [false, true]) {
    const label = extra ? 'neuf' : 'six';
    const expected = extra ? [...everyone, 'Gobelin archer', 'Orque noir des montagnes', 'Gobelin au très long nom de guerre des Monts du Bord du Monde'] : everyone;
    await load(extra);
    await page.locator('#tab-combat').click();
    await page.locator('.workspace-resolution-row.is-target').waitFor();
    await check(`${label} avant`, expected);
    await page.locator('[data-roll-input="attack"]').fill('22');
    const defense = page.locator('[data-roll-input="defense"]');
    if (await defense.isVisible()) await defense.fill('90');
    await page.getByRole('button', { name: 'Calculer', exact: true }).click();
    await page.locator('.workspace-resolution.has-result').waitFor();
    await check(`${label} calcul`, expected);

    // Panneau de la cible : aucune pastille ne touche une autre.
    for (const [width, height] of SIZES.filter(([w]) => w >= 1024)) {
      await page.setViewportSize({ width, height });
      const touching = await page.evaluate(() => {
        const chips = [...document.querySelectorAll('[data-zone="droite"] .workspace-sheet-target :is(button, .workspace-state-chip, summary)')].filter(el => el.getClientRects().length);
        const out = [];
        chips.forEach((a, i) => chips.slice(i + 1).forEach(b => {
          if (a.contains(b) || b.contains(a)) return;
          const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
          if (p.left < q.right + 1 && q.left < p.right + 1 && p.top < q.bottom + 1 && q.top < p.bottom + 1) out.push(`${a.textContent.trim()} / ${b.textContent.trim()}`);
        }));
        return out;
      });
      if (touching.length) failures.push(`${label}, ${width} × ${height} : pastilles collées dans le panneau de la cible ${touching.join(' ; ')}`);
    }
    await page.setViewportSize({ width: 1440, height: 860 });
  }

  // Une cible passée dans le menu se choisit et redevient un bouton.
  await page.setViewportSize({ width: 1280, height: 720 });
  const more = page.locator('.workspace-resolution select.workspace-target-more');
  if (await more.isVisible()) {
    const name = await more.locator('option').nth(1).textContent();
    await more.selectOption({ index: 1 });
    await page.locator('.workspace-resolution-row.is-target [aria-pressed="true"]').filter({ hasText: name }).waitFor();
  } else failures.push('neuf combattants en 1280 × 720 : le menu « Autres cibles » devrait apparaître');
  assert.deepEqual(errors, []);
  assert.deepEqual(failures, [], failures.join('\n'));
  console.log('✔ noms de cibles entiers avant et après « Calculer », de 390 à 1920 px ; pastilles du panneau de la cible séparées');
} catch (error) {
  console.error('✖ noms-cibles-lisibles —', error.message);
  process.exitCode = 1;
} finally { await browser.close(); server.close(); }
