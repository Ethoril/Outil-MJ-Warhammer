import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './helpers/browser.mjs';
import { createStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';
import { closeU1Drawer } from './helpers/u1-drawer.mjs';

// K6 : l'en-tête, de 1024 à 1920 px, thèmes clair et sombre, avant et pendant le combat (Jouer et Préparer).
// Attendu : aucun recouvrement entre ses éléments, aucun libellé coupé (scrollWidth > clientWidth, ou élément qui sort
// de l'en-tête), pas de défilement horizontal de la page.
// Captures à 1400 px (et 1920 px) dans tmp/k6/ avec l'argument --capture=avant ou --capture=apres.
// À lancer sous `timeout 120 node tests/k6-entete-largeurs.browser.mjs`.
const LARGEURS = [1024, 1280, 1366, 1400, 1440, 1600, 1920];
const THEMES = ['light', 'dark'];
const capture = (process.argv.find(a => a.startsWith('--capture=')) || '').slice('--capture='.length);
const root = fileURLToPath(new URL('..', import.meta.url));
if (capture) mkdirSync(new URL('../tmp/k6/', import.meta.url), { recursive: true });

const server = createStaticServer({ root, headers: { 'Cache-Control': 'no-store' } });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await launchBrowser();
const problemes = [];
try {
  for (const theme of THEMES) {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1400, height: 900 } });
    await blockExternalNetwork(context, server);
    await context.addInitScript(t => { try { localStorage.setItem('wfrp.theme', t); } catch { /* sans stockage */ } }, theme);
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#app-content')?.style.display === 'block');
    assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-theme')), theme);

    const charger = combat => page.evaluate(async etape => {
      const { Store } = await import('/js/main.js');
      await Store.ready;
      const enCombat = etape !== 'avant';
      const base = { M: 4, CC: 30, CT: 30, F: 30, E: 30, I: 30, Ag: 30, Dex: 30, Int: 30, FM: 30, Soc: 30 };
      const profil = (id, name, camp, initiative) => ({ id, name, kind: camp === 'pj' ? 'PJ' : 'PNJ', camp, zone: 'active', initiative, hp: 12, maxHp: 12,
        caracs: { ...base }, armor: { head: 0, body: 0, arms: 0, legs: 0 }, states: [], traits: [], talents: [], equipment: [], skills: [],
        actions: [{ id: 'arme', name: 'Arme', type: 'attack', attr: 'CC', base: 40, damage: 4 }], extensions: { v5: {} } });
      const participants = [profil('tir', 'Tireuse', 'pj', 60), profil('troll', 'Troll des cavernes', 'ennemi', 50), profil('gob', 'Gobelin', 'ennemi', 40),
        profil('arm', 'Armurier', 'pj', 30), profil('pre', 'Prêtre de Sigmar', 'pj', 20)];
      const commence = etape === 'combat';
      await Store.loadFromJSON(enCombat
        ? { schemaVersion: 3, reserve: [], diceLines: [], log: [], extensions: { v5: { turnIndex: commence ? 1 : 0 } },
          combat: { round: commence ? 1 : 0, currentActorId: commence ? 'tir' : null, order: participants.map(p => p.id), participants } }
        : { schemaVersion: 3, reserve: participants, diceLines: [], log: [], extensions: { v5: {} }, combat: { round: 0, currentActorId: null, order: [], participants: [] } });
      if (commence) {
        // Deux décisions en attente : le compteur « 2 à décider » prend sa place dans la barre.
        const { publishDecision } = await import('/js/ui/combat-decisions.js');
        for (const id of ['k6-a', 'k6-b']) publishDecision({ id, kind: 'fin-combat', titre: 'Fin de combat ?', options: [{ key: 'ok', label: 'Oui' }] });
      }
    }, combat);

    const mesurer = () => page.evaluate(() => {
      const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const nom = el => el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}${el.textContent.trim() ? ` « ${el.textContent.trim().slice(0, 30)} »` : ''}`;
      const bar = document.querySelector('.topbar-main');
      const feuilles = [
        ...bar.querySelectorAll(':scope > .topbar-title, .tabs > .tab, .combat-banner-inner > :not(.spacer):not(.combat-banner-track):not(.combat-banner-head), .combat-banner-head > *, .combat-banner-chip, .topbar-tools > .topbar-tool, :scope > #map-link-indicator, :scope > #map-link-pending, :scope > #status-indicator, :scope > #btn-undo, :scope > #btn-menu')
      ].filter(visible);
      const out = [];
      const barRect = bar.getBoundingClientRect();
      // Une pastille de l'ordre du tour n'occupe que sa partie visible dans la piste (overflow: hidden).
      const piste = bar.querySelector('.combat-banner-track')?.getBoundingClientRect();
      const partVisible = (el, r) => {
        if (!el.classList.contains('combat-banner-chip') || !piste) return r;
        const left = Math.max(r.left, piste.left), right = Math.min(r.right, piste.right);
        return right - left > 0.5 ? { left, right, top: r.top, bottom: r.bottom } : null;
      };
      const rects = feuilles.map(el => [el, partVisible(el, el.getBoundingClientRect())]).filter(([, r]) => r);
      for (let i = 0; i < rects.length; i++) {
        const [a, ra] = rects[i];
        if (ra.right > window.innerWidth + 0.5 || ra.left < -0.5) out.push(`${nom(a)} sort de la fenêtre (${Math.round(ra.left)}-${Math.round(ra.right)})`);
        if (ra.bottom > barRect.bottom + 0.5) out.push(`${nom(a)} déborde sous l'en-tête`);
        for (let j = i + 1; j < rects.length; j++) {
          const [b, rb] = rects[j];
          if (a.contains(b) || b.contains(a)) continue;
          const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          if (w > 0.5 && h > 0.5) out.push(`${nom(a)} recouvre ${nom(b)} (${Math.round(w)} px)`);
        }
      }
      // Libellés coupés : texte plus large que sa boîte (ellipse comprise), ou pastille de l'ordre du tour rognée.
      // Le nom dans une pastille de l'ordre du tour est limité à 11 caractères par conception (nom entier au survol),
      // à toutes les largeurs, 1920 px compris : il n'est pas compté ici.
      const textes = bar.querySelectorAll('.topbar-title, .tab, .topbar-tool, .combat-banner-status, .combat-banner-offturn, .combat-banner-play-now, .combat-banner-decisions, .combat-banner-back, .combat-banner-primary, .map-link-label, .status-label');
      for (const el of textes) {
        if (!visible(el) || el.getBoundingClientRect().width <= 1.5) continue; // libellé réservé au lecteur d'écran
        if (el.scrollWidth > el.clientWidth + 0.5) out.push(`${nom(el)} coupé (${el.scrollWidth} > ${el.clientWidth})`);
      }
      const track = bar.querySelector('.combat-banner-track');
      if (visible(track)) {
        const tr = track.getBoundingClientRect();
        for (const chip of track.querySelectorAll('.combat-banner-chip')) {
          const r = chip.getBoundingClientRect();
          if (r.width > 1 && r.left < tr.right - 0.5 && r.right > tr.right + 0.5) out.push(`${nom(chip)} rognée par l'ordre du tour`);
        }
      }
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push(`défilement horizontal (${document.documentElement.scrollWidth} > ${document.documentElement.clientWidth})`);
      // Une barre passée à la ligne ne recouvre pas l'écran dessous, et l'écran sans défilement de page le reste.
      const topbar = document.querySelector('.topbar').getBoundingClientRect();
      const main = document.querySelector('main.wrap').getBoundingClientRect();
      if (main.top < topbar.bottom - 0.5) out.push(`l'en-tête recouvre l'écran (${Math.round(topbar.bottom)} > ${Math.round(main.top)})`);
      if (document.body.matches(':has(#panel-workspace.is-active #workspace-play:not([hidden]))') && document.documentElement.scrollHeight > document.documentElement.clientHeight + 0.5) {
        out.push(`défilement vertical dans Jouer (${document.documentElement.scrollHeight} > ${document.documentElement.clientHeight})`);
      }
      return out;
    });

    const phases = [
      ['avant', async () => { await charger('avant'); await page.getByRole('tab', { name: 'Préparer', exact: true }).click(); }],
      ['compose-preparer', async () => { await charger('compose'); await page.getByRole('tab', { name: 'Préparer', exact: true }).click(); await page.locator('#combat-banner:not([hidden])').waitFor(); }],
      ['combat-jouer', async () => {
        await charger('combat'); await page.getByRole('tab', { name: 'Jouer', exact: true }).click(); await closeU1Drawer(page);
        await page.locator('#combat-banner:not([hidden])').waitFor();
        await page.locator('.combat-banner-decisions:visible', { hasText: '2' }).waitFor();
      }],
      // Un autre combattant agit hors de son tour : la mention et « Jouer son tour maintenant » s'ajoutent (coupée en « S… » avant K6).
      ['horstour-jouer', async () => {
        await page.evaluate(() => document.dispatchEvent(new CustomEvent('workspace-actor-change', { detail: { actorId: 'pre', name: 'Prêtre de Sigmar', turnActorId: 'tir', round: 1 } })));
        await page.locator('.combat-banner-offturn:visible').waitFor();
      }],
      // Deux noms longs (cas de la campagne) : l'en-tête garde une seule rangée à 1440 px, voir la hauteur contrôlée plus bas.
      ['horstour-noms-longs', async () => {
        await page.evaluate(async () => {
          const { Store } = await import('/js/main.js');
          await Store.updateParticipant('tir', { name: 'Père Pedragar, prêtre de Taal' });
          document.dispatchEvent(new CustomEvent('workspace-actor-change', { detail: { actorId: 'pre', name: 'Guzgog — Tirailleur ungor', turnActorId: 'tir', round: 1 } }));
        });
        await page.locator('.combat-banner-status', { hasText: 'Pedragar' }).waitFor();
      }],
      ['combat-preparer', async () => { await page.getByRole('tab', { name: 'Préparer', exact: true }).click(); await page.locator('.combat-banner-back:visible').waitFor(); }]
    ];
    for (const [phase, preparer] of phases) {
      await preparer();
      for (const largeur of LARGEURS) {
        await page.setViewportSize({ width: largeur, height: 900 });
        await page.waitForTimeout(150); // ResizeObserver (--header-h) et nouveau rendu du bandeau
        for (const p of await mesurer()) problemes.push(`${largeur} px · ${theme} · ${phase} : ${p}`);
        if (phase.startsWith('horstour') && largeur >= 1440) {
          const mention = await page.locator('.combat-banner-offturn').evaluate(el => ({ texte: el.textContent, titre: el.title, barre: document.querySelector('.topbar').getBoundingClientRect().height }));
          if (mention.barre > 52.5) problemes.push(`${largeur} px · ${theme} · ${phase} : l'en-tête prend ${mention.barre} px au lieu de 52`);
          if (!/hors (de son )?tour/.test(mention.texte) || !/ agit hors de son tour/.test(mention.titre)) problemes.push(`${largeur} px · ${theme} · ${phase} : mention hors tour illisible`);
        }
        if (capture && (largeur === 1400 || largeur === 1920)) {
          await page.locator('.topbar').screenshot({ path: fileURLToPath(new URL(`../tmp/k6/${largeur}-${theme}-${phase}-${capture}.png`, import.meta.url)) });
        }
      }
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
  if (problemes.length) console.log(problemes.join('\n'));
  assert.deepEqual(problemes, [], `${problemes.length} problème(s) dans l'en-tête`);
  console.log(`PASS — en-tête sans recouvrement ni libellé coupé ni défilement : ${LARGEURS.join(', ')} px, clair et sombre, avant et pendant le combat`);
} finally { await browser.close(); server.close(); }
