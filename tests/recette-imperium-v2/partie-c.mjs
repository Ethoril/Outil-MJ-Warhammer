// Recette Imperium v2, partie C : V2-10 (montures sur la carte), V2-11 (véhicules), V2-12 (Patron, Influence,
// Contacts, Activités), V2-13 (suppléments de campagne), V2-14 (rechargement, export, hors ligne).
// Chargée par tests/recette-imperium-v2.browser.mjs (contrat d'un point, ctx). Toute action passe par l'interface ;
// les moteurs (window.*, store de la carte) ne sont lus que pour vérifier un état.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { routeComptesConnectes } from '../helpers/compte-connecte.mjs';
import { au } from '../helpers/ecran-jeu.mjs';

const racine = fileURLToPath(new URL('../..', import.meta.url));

// --- Aides (recopiées de tests/imperium-extension.browser.mjs, adaptées) ------------------------------------------------
const attendrePret = page => expect(page.locator('body[data-pret="1"]')).toHaveCount(1, { timeout: 15000 });
const journal = page => page.locator('#journal').innerText();
const boutonLancer = champ => champ.locator('xpath=./following-sibling::button[1]');
const amorcerJet = (page, v) => page.evaluate(val => { window.__jet = val; Math.random = () => (window.__jet ?? 0.5); }, v);

/** Contexte navigateur, réseau extérieur coupé (seule l'origine locale répond), écoute des erreurs de chaque page. */
async function nouveauContexte(ctx, options = {}) {
  const context = await ctx.browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...options });
  const origine = new URL(ctx.outil).origin;
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!/^https?:$/.test(url.protocol) || url.origin === origine) return route.continue();
    return route.abort();
  });
  await routeComptesConnectes(context);
  const erreurs = [];
  const ecouter = (page, nom) => {
    page.on('pageerror', e => erreurs.push(`${nom} pageerror : ${e.message}`));
    page.on('console', m => {
      if (m.type() !== 'error') return;
      const t = m.text();
      if (/net::ERR_FAILED|ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(t) && !t.includes(origine)) return; // réseau extérieur bloqué exprès
      erreurs.push(`${nom} console : ${t}`);
    });
  };
  return { context, erreurs, ecouter };
}

async function ouvrirOutil(ctx, context, ecouter, nom = 'outil') {
  const page = await context.newPage();
  ecouter(page, nom);
  await page.goto(`${ctx.outil}/imperium/`);
  await attendrePret(page);
  return page;
}

/** Remplit les cases d'une zone dans l'ordre avec les valeurs données (Math.random amorcé). */
async function remplirValeurs(page, zone, valeurs) {
  const cases = zone.locator('input[data-champ-des]');
  const n = await cases.count();
  for (let i = 0; i < n; i++) {
    await amorcerJet(page, valeurs[Math.min(i, valeurs.length - 1)]);
    await boutonLancer(cases.nth(i)).click();
    await expect(cases.nth(i)).not.toHaveValue('');
  }
  return n;
}

/** Remplit toutes les cases vides d'une zone de dés via leurs boutons « Lancer ». */
async function remplirZone(page, zone, v = 0.5) {
  for (let essai = 0; essai < 10; essai++) {
    const cases = zone.locator('input[data-champ-des]');
    const n = await cases.count();
    let rempli = false;
    for (let i = 0; i < n; i++) {
      const el = cases.nth(i);
      if ((await el.inputValue()).trim() === '') {
        await amorcerJet(page, v);
        await boutonLancer(el).click();
        await expect(el).not.toHaveValue('');
        rempli = true;
      }
    }
    if (!rempli) return;
  }
  throw new Error('remplirZone : des cases restent vides après 10 passes');
}

const ouvrirDomaine = async (page, nom) => (await au(page, `#carte-action details.domaine[data-domaine="${nom}"]`)).evaluate(el => { el.open = true; });

async function ajouterProfilBiblio(page, recherche, profilId) {
  await page.keyboard.press('4');
  const biblio = page.locator('#panneau-bibliotheque');
  await expect(biblio).toBeVisible();
  await biblio.locator('[data-biblio-texte]').fill(recherche);
  await biblio.locator('[data-biblio-texte]').press('Tab');
  await biblio.locator(`[data-action="ajouter-rencontre"][data-profil="${profilId}"]`).click();
  await expect(page.locator('#message')).toContainText('ajouté à la composition');
}

async function commencerRound1(page) {
  await page.getByRole('button', { name: 'Commencer le round 1' }).click();
  await expect(page.locator('#round')).toHaveText('Round 1');
  for (let i = 0; i < 4 && await page.locator('[data-egalite-init]').count(); i++) {
    await page.locator('[data-egalite-init]').first().click();
    await page.waitForTimeout(150);
  }
  await expect(page.locator('#action h3')).toContainText('Au tour de');
}

/** PJ « Rider » : taille Petite (monture Moyenne exigée, p. 203), Initiative fixe 99, portrait de bibliothèque. */
async function creerRider(page, { image = '' } = {}) {
  await page.keyboard.press('1');
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Rider');
  const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 30, Soc: 40 };
  for (const [nom, valeur] of Object.entries(carac)) await form.locator(`[name="carac-${nom}"]`).fill(String(valeur));
  await form.locator('[name=taille]').selectOption('petite');
  await form.locator('[name=initiativeFixe]').fill('99');
  if (image) await form.locator('[name=image]').fill(image);
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await expect(page.locator('#panneau-preparer tr[data-profil="rider"]')).toBeVisible();
}

/** PJ « Acolyte » simple (valeurs de base p. 334), pour les activités de campagne. */
async function creerAcolyte(page, nom = 'Acolyte') {
  await page.keyboard.press('1');
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill(nom);
  const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 };
  for (const [n, v] of Object.entries(carac)) await form.locator(`[name="carac-${n}"]`).fill(String(v));
  await form.getByRole('button', { name: 'Créer le profil' }).click();
}

// --- Carte : campagne de test injectée par le point d'entrée prévu pour les tests (__RPG_APP_OPTIONS__) ----------------
/**
 * Transport local minimal (rôle de Firebase) : une campagne d'un étage 10×8, pion PJ « Rider » non lié en (2,2).
 * La liaison avec l'outil passe, elle, par le vrai BroadcastChannel « wfrp-map-link » des deux onglets.
 */
function installerCampagneCarte(sid) {
  window.__RECETTE_LIAISON__ = [];
  const canal = new BroadcastChannel('wfrp-map-link');
  canal.onmessage = e => window.__RECETTE_LIAISON__.push(e.data);
  class TransportRecette {
    constructor() { this.listeners = new Set(); this.clientId = crypto.randomUUID(); }
    async connect() { this.channel = new BroadcastChannel(`recette-${sid}`); this.channel.onmessage = e => this.listeners.forEach(l => l(e.data)); }
    async publish(evt) { const c = { ...evt, eventId: crypto.randomUUID(), clientId: this.clientId }; this.channel?.postMessage(c); return { ok: true }; }
    subscribe(l) { this.listeners.add(l); return () => this.listeners.delete(l); }
    async snapshot() {
      const { createCampaign, createLevel, createToken } = await import('/rpg-map-display/js/core/schema.js');
      const level = createLevel({ id: 'a', pxPerCell: 100, widthCells: 10, heightCells: 8 });
      const rider = createToken({ id: 'pion-rider', levelId: 'a', kind: 'pc', cell: { a: 2, b: 2 }, label: 'Rider' });
      return { campaign: createCampaign({ campaignId: sid, levels: [level], tokens: [rider] }), activeLevelId: 'a' };
    }
    async saveSnapshot() {}
    async shareImage() { return { ok: true }; }
    async closeSharedImage() { return { ok: true }; }
    async publishMovePreview() { return { ok: true }; }
    async clearMovePreview() { return { ok: true }; }
    subscribeMovePreviews() { return () => {}; }
    getClientId() { return this.clientId; }
    subscribeSharedImage(cb) { cb(null); return () => {}; }
    onConnectivity() { return () => {}; }
    mayHaveMissedEvents() { return false; }
    async resync() {}
    isOwnEvent(e) { return e?.clientId === this.clientId; }
    onError() { return () => {}; }
    disconnect() { this.channel?.close(); }
  }
  window.__RPG_APP_OPTIONS__ = { sessionId: sid, transport: new TransportRecette() };
}

/** Lecture de l'état de la carte (store exposé par ses modules) : pions liés sur le plateau et en réserve. */
const etatCarte = gm => gm.evaluate(async () => {
  const store = await import('/rpg-map-display/js/state/store.js');
  const c = store.getCampaign();
  const vue = t => ({ id: t.id, ref: t.link?.ref ?? null, label: t.label, cell: t.cell, sizeCells: t.sizeCells, mounted: t.mounted === true, imageUrl: t.imageUrl ?? null, rider: t.rider ? { ref: t.rider.ref, label: t.rider.label, imageUrl: t.rider.imageUrl ?? null } : null });
  return { plateau: (c?.tokens ?? []).map(vue), reserve: (c?.reserve ?? []).map(vue) };
});

// --- V2-10 · Montures et pion monté -------------------------------------------------------------------------------------
async function v2_10(ctx) {
  const ecarts = [];
  const remarques = [];
  const { context, erreurs, ecouter } = await nouveauContexte(ctx);
  try {
    const sid = `recette-v2-10-${Date.now()}`;
    const gm = await context.newPage();
    ecouter(gm, 'carte');
    await gm.addInitScript(installerCampagneCarte, sid);
    await gm.goto(`${ctx.carte}?session=${sid}`);
    await gm.waitForFunction(() => Boolean(window.__RPG_APP__), null, { timeout: 20000 });

    const page = await ouvrirOutil(ctx, context, ecouter);
    await creerRider(page, { image: 'maps/tokens/magus.webp' });
    await ajouterProfilBiblio(page, 'serberys', 'serberys-cybercanid'); // Mechanicus Joueur p. 118
    const prep = page.locator('#panneau-preparer');
    await prep.locator('[data-compo="rider"]').check();
    await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
    await commencerRound1(page);
    await expect(page.locator('#action h3')).toContainText('Rider');
    await expect(page.locator('#map-link-indicator')).toHaveAttribute('data-state', 'connected', { timeout: 15000 }).catch(async () => {
      ecarts.push(`Indicateur de liaison de l'outil : attendu « connecté » avec gm.html ouvert dans le même navigateur, constaté data-state=${await page.locator('#map-link-indicator').getAttribute('data-state')}.`);
    });

    // Carte : lier le pion « Rider » au PJ de l'outil (contrat §3, « Lier à un PJ de l'outil MJ »).
    const attente = gm.locator('.gm-mj-link-awaiting', { hasText: 'Rider' });
    await expect(attente).toHaveCount(1, { timeout: 10000 });
    await attente.click({ force: true });
    const lien = gm.locator('#token-mj-link');
    await expect(lien.locator('option[value="pj:rider"]')).toHaveCount(1, { timeout: 5000 });
    await lien.selectOption('pj:rider', { force: true });
    await expect.poll(async () => (await etatCarte(gm)).plateau.find(t => t.id === 'pion-rider')?.ref, { timeout: 10000 }).toBe('pj:rider');

    // Carte : la monture arrive en réserve (token.add) ; le MJ la pose à côté du cavalier par « Poser ».
    await expect.poll(async () => (await etatCarte(gm)).reserve.find(t => t.ref?.startsWith('p:serberys'))?.id ?? null, { timeout: 10000 }).not.toBeNull();
    const idMonture = (await etatCarte(gm)).reserve.find(t => t.ref?.startsWith('p:serberys')).id;
    const refMonture = (await etatCarte(gm)).reserve.find(t => t.ref?.startsWith('p:serberys')).ref;
    await gm.locator('button[data-tab="token-maker"]').click();
    await gm.locator(`.gm-reserve-place[data-token-id="${idMonture}"]`).click();
    await gm.evaluate(() => window.__RPG_APP__.pointerInput.onIntention({ type: 'tap', mapPos: { x: 350, y: 250 }, screenPos: { x: 300, y: 300 } }));
    await expect.poll(async () => (await etatCarte(gm)).plateau.find(t => t.id === idMonture)?.cell ?? null, { timeout: 5000 }).toEqual({ a: 3, b: 2 });
    await gm.bringToFront();
    await ctx.capture(gm, 'carte-deux-pions-avant');

    // RV7 (contrat §8.2) : monture éloignée sur la carte -> l'outil envoie mount.request, la carte refuse
    // (« pas adjacent »), rien ne change côté outil ; puis la monture revient à côté du cavalier.
    const glisser = (id, de, vers) => gm.evaluate(([i, d, v]) => {
      const pi = window.__RPG_APP__.pointerInput;
      pi.onIntention({ type: 'dragToken', tokenId: i, phase: 'start', mapPos: d, screenPos: { x: 300, y: 300 } });
      pi.onIntention({ type: 'dragToken', tokenId: i, phase: 'end', mapPos: v, screenPos: { x: 600, y: 500 } });
    }, [id, de, vers]);
    await glisser(idMonture, { x: 350, y: 250 }, { x: 850, y: 650 });
    await expect.poll(async () => (await etatCarte(gm)).plateau.find(t => t.id === idMonture)?.cell ?? null, { timeout: 5000 }).toEqual({ a: 8, b: 6 });
    await page.bringToFront();
    await gm.evaluate(() => { window.__RECETTE_LIAISON__.length = 0; });
    await ouvrirDomaine(page, 'montures');
    await page.locator('#monture-candidate').selectOption({ label: 'Cybercanidé Serberys' });
    await page.locator('[data-action="monter"]').click();
    await expect(page.locator('#message')).toContainText('Rapprochez le cavalier de sa monture sur la carte', { timeout: 8000 }).catch(() => {
      ecarts.push('Remonte, monture loin du cavalier : attendu le refus « Rapprochez le cavalier de sa monture sur la carte », absent.');
    });
    if (/Rider monte sur/.test(await journal(page))) ecarts.push('Remonte, monture loin du cavalier : attendu aucune mise en selle, le journal annonce « Rider monte ».');
    if (!(await gm.evaluate(() => window.__RECETTE_LIAISON__.some(m => m.type === 'mount.request')))) ecarts.push('Remonte, monture loin du cavalier : attendu « mount.request » reçu par la carte, absent.');
    if ((await etatCarte(gm)).plateau.some(t => t.mounted)) ecarts.push('Carte, remonte refusée : attendu aucun pion monté, constaté un pion monté.');
    await glisser(idMonture, { x: 850, y: 650 }, { x: 350, y: 250 });
    await expect.poll(async () => (await etatCarte(gm)).plateau.find(t => t.id === idMonture)?.cell ?? null, { timeout: 5000 }).toEqual({ a: 3, b: 2 });

    // Outil : Rider monte sur le Serberys (p. 203), cette fois voisin sur la carte.
    await page.bringToFront();
    await gm.evaluate(() => { window.__RECETTE_LIAISON__.length = 0; });
    await ouvrirDomaine(page, 'montures');
    await page.locator('#monture-candidate').selectOption({ label: 'Cybercanidé Serberys' });
    await page.locator('[data-action="monter"]').click();
    const j1 = await journal(page);
    if (!/Rider monte sur Cybercanidé Serberys/.test(j1)) ecarts.push('Journal : attendu « Rider monte sur Cybercanidé Serberys » après « Monter » (p. 203), absent.');
    let monte = null;
    try {
      await expect.poll(async () => (await etatCarte(gm)).plateau.filter(t => t.ref).length, { timeout: 8000 }).toBe(1);
    } catch { /* constaté plus bas */ }
    monte = await etatCarte(gm);
    const liesPlateau = monte.plateau.filter(t => t.ref);
    const pion = liesPlateau.find(t => t.ref === 'pj:rider');
    if (liesPlateau.length !== 1) ecarts.push(`Carte, cavalier monté : attendu un seul pion lié sur le plateau, constaté ${liesPlateau.length} (${liesPlateau.map(t => t.label).join(', ')}).`);
    if (!pion?.mounted) ecarts.push('Carte, cavalier monté : attendu le pion de Rider marqué monté (mounted), constaté non monté.');
    if (pion && pion.imageUrl !== 'maps/tokens/magus.webp') ecarts.push(`Carte, pion monté : attendu le portrait du cavalier (maps/tokens/magus.webp), constaté ${pion.imageUrl}.`);
    if (pion && pion.rider?.ref !== refMonture) ecarts.push(`Carte, pion monté : attendu la monture en surimpression (rider.ref=${refMonture}), constaté ${JSON.stringify(pion.rider)}.`);
    if (!monte.reserve.some(t => t.id === idMonture)) ecarts.push('Carte : attendu le pion de la monture rangé hors plateau pendant la fusion (contrat §8.1), constaté ailleurs.');
    if (pion && pion.cell?.a !== 3) ecarts.push(`Carte : attendu le pion monté sur la case de la monture (3,2), constaté ${JSON.stringify(pion.cell)}.`);
    const msgs = await gm.evaluate(() => window.__RECETTE_LIAISON__.map(m => m.type));
    if (!msgs.includes('mount.request')) ecarts.push(`Remonte : le contrat §8.2 demande « mount.request » avant la bascule (contrôle d'adjacence par la carte) ; Imperium ne l'envoie pas (messages reçus : ${[...new Set(msgs)].join(', ')}). Le pion fusionne sans contrôle d'adjacence.`);
    remarques.push(`Monté : ${liesPlateau.length} pion lié sur le plateau (${pion?.label}, image ${pion?.imageUrl}, surimpression ${pion?.rider?.label ?? 'aucune'}, taille ${pion?.sizeCells}).`);
    await gm.bringToFront();
    await ctx.capture(gm, 'carte-un-pion-monte');

    // Carte : le MJ déplace le pion monté (glisser du pion, la monture porte le cavalier) en (6,4).
    if (pion) {
      await gm.evaluate(id => {
        const pi = window.__RPG_APP__.pointerInput;
        pi.onIntention({ type: 'dragToken', tokenId: id, phase: 'start', mapPos: { x: 350, y: 250 }, screenPos: { x: 300, y: 300 } });
        pi.onIntention({ type: 'dragToken', tokenId: id, phase: 'end', mapPos: { x: 650, y: 450 }, screenPos: { x: 600, y: 500 } });
      }, pion.id);
      await expect.poll(async () => (await etatCarte(gm)).plateau.find(t => t.id === pion.id)?.cell, { timeout: 5000 }).toEqual({ a: 6, b: 4 });
      await ctx.capture(gm, 'carte-pion-monte-deplace');
    }

    // Outil : Rider descend.
    await page.bringToFront();
    await ouvrirDomaine(page, 'montures');
    await page.locator('[data-action="descendre"]').click();
    if (!/Rider descend de Cybercanidé Serberys/.test(await journal(page))) ecarts.push('Journal : attendu « Rider descend de Cybercanidé Serberys » (p. 203), absent.');
    try {
      await expect.poll(async () => (await etatCarte(gm)).plateau.filter(t => t.ref).length, { timeout: 8000 }).toBe(2);
    } catch { /* constaté plus bas */ }
    const demonte = await etatCarte(gm);
    const lies2 = demonte.plateau.filter(t => t.ref);
    const monture2 = lies2.find(t => t.ref === refMonture);
    const rider2 = lies2.find(t => t.ref === 'pj:rider');
    if (lies2.length !== 2) ecarts.push(`Carte, démontage : attendu deux pions sur le plateau, constaté ${lies2.length} (réserve : ${demonte.reserve.map(t => t.label).join(', ') || 'vide'}).`);
    if (monture2 && pion && (monture2.cell.a !== 6 || monture2.cell.b !== 4)) ecarts.push(`Carte, démontage : attendu la monture sur la case du pion fusionné (6,4, contrat §8.2), constaté ${JSON.stringify(monture2.cell)}.`);
    if (rider2 && (rider2.mounted || rider2.rider)) ecarts.push('Carte, démontage : attendu le pion du cavalier à pied, sans surimpression ; constaté encore monté.');
    remarques.push(`Démonté : ${lies2.length} pions (${lies2.map(t => `${t.label} ${t.cell.a},${t.cell.b}`).join(' ; ')}).`);
    await gm.bringToFront();
    await ctx.capture(gm, 'carte-deux-pions-apres');
    remarques.push('Carte gm.html ouverte dans le même contexte ; pion PJ lié par « Lier à un PJ de l’outil MJ », monture posée par « Poser » (tiroir de réserve) puis un tap (geste simulé par pointerInput, comme les tests de la carte) ; pion monté glissé de (3,2) à (6,4).');
  } finally {
    ecarts.push(...erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// --- V2-11 · Véhicules -------------------------------------------------------------------------------------------------
async function v2_11(ctx) {
  const ecarts = [];
  const remarques = [];
  const { context, erreurs, ecouter } = await nouveauContexte(ctx);
  try {
    const page = await ouvrirOutil(ctx, context, ecouter);
    // Écoute du canal de la carte dans un onglet de même origine : le véhicule ne doit pas y apparaître.
    const ecoute = await context.newPage();
    await ecoute.goto(`${ctx.outil}/package.json`);
    await ecoute.evaluate(() => { window.__m = []; const c = new BroadcastChannel('wfrp-map-link'); c.onmessage = e => window.__m.push(e.data); window.__c = c; });
    await page.bringToFront();
    await creerRider(page);
    const prep = page.locator('#panneau-preparer');
    await page.keyboard.press('1');
    await prep.locator('[data-compo="rider"]').check();
    await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
    await commencerRound1(page);

    // Deux Porteurs de cargaison : -1 puis -2 (p. 225-226).
    await ouvrirDomaine(page, 'vehicules');
    const opt = await page.locator('#vehicule-catalogue option[value="cargo-hauler"]').innerText();
    if (!/Porteur de cargaison/.test(opt)) ecarts.push(`Catalogue : attendu « Porteur de cargaison », constaté « ${opt} ».`);
    if (!/armure 10\/6/.test(opt) || !/Lente/.test(opt)) ecarts.push(`Catalogue : Porteur de cargaison attendu armure 10/6, Vitesse Lente (Slow*, Livre de base p. 226), constaté « ${opt} ».`);
    await page.locator('#vehicule-catalogue').selectOption('cargo-hauler');
    await page.locator('[data-action="ajouter-vehicule"]').click();
    await expect(page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"]')).toHaveCount(1);
    await ouvrirDomaine(page, 'vehicules');
    await page.locator('#vehicule-catalogue').selectOption('cargo-hauler');
    await page.locator('[data-action="ajouter-vehicule"]').click();
    await expect(page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-2"]')).toHaveCount(1);
    const fiche1 = await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"] .fiche-vehicule').textContent();
    if (!/10\/6/.test(fiche1)) ecarts.push(`Fiche véhicule : armure Avant/Côté attendue 10/6 (p. 226), constaté « ${fiche1} ».`);
    if (!/Passagers max : 3/.test(fiche1)) ecarts.push(`Fiche véhicule : Passagers 3 attendus (p. 226), constaté « ${fiche1} ».`);
    if (!/Grande|grande/.test(fiche1)) ecarts.push(`Fiche véhicule : taille Grande attendue (Large, p. 226), constaté « ${fiche1} ».`);

    // Conducteur embarqué dans le -2 (p. 225-226).
    await ouvrirDomaine(page, 'vehicules');
    const fs2 = page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-2"]');
    await fs2.locator('.veh-embarquer-id').selectOption({ label: 'Rider' });
    await fs2.locator('.veh-embarquer-poste').selectOption('conducteur');
    await fs2.locator('[data-action="embarquer-vehicule"]').click();
    const occ = await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-2"] .occupants-vehicule').textContent();
    if (!/Conducteur\/équipage : Rider/.test(occ)) ecarts.push(`Embarquement : attendu Rider conducteur du -2, constaté « ${occ} ».`);

    // Attaque contre le -1 : 15 dégâts contre armure 10 -> touche, critique 1d10 + 5 (p. 226) ; Robuste : deux jets, le plus bas (p. 226).
    await ouvrirDomaine(page, 'vehicules');
    const fs1 = page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"]');
    await fs1.locator('.veh-degats').fill('15');
    await fs1.locator('.veh-degats').press('Tab');
    const zoneA = page.locator('#des-attaque-cargo-hauler-1');
    const nA = await zoneA.locator('input[data-champ-des]').count();
    if (nA !== 2) ecarts.push(`Attaque d'un Porteur de cargaison (trait Robuste, « roll twice and use the lower result », Livre de base p. 226) : attendu 2 cases de critique, constaté ${nA}.`);
    await remplirValeurs(page, zoneA, [0.9, 0.24]); // 10 puis 3 : Robuste garde 3
    await remplirZone(page, zoneA, 0.24); // cases ajoutées au re-sondage (dégâts à l'équipage)
    await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"] .veh-attaquer').click();
    const jA = await journal(page);
    const ligneA = jA.split('\n').filter(l => /Attaque contre/.test(l)).pop() ?? '';
    if (!/15 dégâts, armure 10 -> touche/.test(jA)) ecarts.push(`Attaque : attendu « 15 dégâts, armure 10 -> touche » au journal (p. 226), constaté « ${ligneA} ».`);
    if (!/1d10=3 \+ excédent 5 = 8/.test(ligneA)) ecarts.push(`Attaque (Robuste, jets 10 et 3) : critique attendu 3 (le plus bas) + 5 d'excédent = 8 (p. 226), constaté « ${ligneA.trim()} ».`);
    if (/: (equipage|cargaison|arme|blindage|mobilite|detruit|bossele|eraflure|aucun) \(/.test(ligneA)) ecarts.push(`Attaque : résultat du critique affiché par son identifiant brut (« ${ligneA.match(/: ([a-z-]+) \(/)?.[1]} ») au lieu du libellé français de la table (8-9 « Équipage/passagers touchés », Livre de base p. 227).`);
    remarques.push(`Cases de critique : attaque ${nA}.`);
    remarques.push(`Attaque : « ${ligneA.trim()} ».`);
    await ctx.capture(page, 'attaque-vehicule');

    // Critique de véhicule (p. 227) sur le -1.
    await ouvrirDomaine(page, 'vehicules');
    const zoneC = page.locator('#des-critique-cargo-hauler-1');
    const nC = await zoneC.locator('input[data-champ-des]').count();
    if (nC !== 2) ecarts.push(`Critique de véhicule d'un Porteur de cargaison (Robuste, p. 226) : attendu 2 cases (deux jets, le plus bas), constaté ${nC}.`);
    await remplirValeurs(page, zoneC, [0.9, 0.24]); // 10 puis 3 : Robuste garde 3
    await remplirZone(page, zoneC, 0.24);
    await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"] .veh-critique').click();
    const jC = await journal(page);
    const ligneC = jC.split('\n').filter(l => /Critique de/.test(l)).pop() ?? '';
    if (!/Critique de « .* »/.test(jC)) ecarts.push('Critique : attendu une ligne « Critique de « … » » au journal (p. 227), absente.');
    remarques.push(`Critique (${nC} case(s), jets 10 puis 3) : « ${ligneC.trim()} ».`);
    if (!/1d10=3 \+ 0 = 3/.test(ligneC)) ecarts.push(`Critique de véhicule (Robuste, jets 10 et 3) : attendu le plus bas, 3 (Livre de base p. 226), constaté « ${ligneC.trim()} ».`);
    if (/: aucun \(/.test(ligneC)) ecarts.push(`Critique de véhicule : 2-3 attendu « Éraflé » (Scratched, Livre de base p. 227), constaté le libellé « aucun ».`);

    // Action du Macharian « Se rapprocher » (Get in Close, Macharian p. 70) : le -2 (conducteur Rider) vers le -1.
    await ouvrirDomaine(page, 'vehicules');
    await fs2.locator('.veh-action').selectOption('se-rapprocher');
    await fs2.locator('.veh-mrg-cible-vehicule').selectOption('cargo-hauler-1');
    await remplirZone(page, page.locator('#des-action-cargo-hauler-2'), 0.34); // d100 35 : échec contre Agilité 30 du conducteur (Pilotage non entraîné)
    await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-2"] .veh-action-mrg').click();
    const jR = await journal(page);
    const ligneR = jR.split('\n').filter(l => /Se rapprocher/.test(l)).pop() ?? '';
    if (!/« Se rapprocher » de « .* » : Pilotage 35 -> échec/.test(jR)) ecarts.push(`Action « Se rapprocher » : attendu « Pilotage 35 -> échec » (test Intermédiaire +0 du conducteur Rider, Ag 30, Macharian p. 70) (Macharian p. 70), constaté « ${ligneR} ».`);
    remarques.push(`Se rapprocher : « ${ligneR.trim()} ».`);
    await ouvrirDomaine(page, 'vehicules');
    await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"]').scrollIntoViewIfNeeded();
    await ctx.capture(page, 'vehicules-apres-actions');
    // Lecture de la fiche affichée : légende (zone), messages de sondage, débordement.
    const diag = await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"]').evaluate(fs => ({
      legende: fs.querySelector('legend')?.textContent ?? '',
      undef: (fs.textContent.match(/[A-ZÀ-Ý][a-zà-ÿ ]{0,40}: undefined[^)]*\)/) ?? [''])[0].trim(),
      vide: (fs.textContent.match(/Technicien introuvable[^.]*: \./) ?? [''])[0],
      ...(() => {
        // Débordement : éléments dont le bord droit dépasse la boîte visible de la carte d'action (overflow coupé).
        let boite = fs.parentElement;
        while (boite && boite !== document.body && getComputedStyle(boite).overflowX === 'visible') boite = boite.parentElement;
        const droite = (boite ?? fs).getBoundingClientRect().right;
        const hors = [...fs.querySelectorAll('label, button, select')].filter(e => e.getBoundingClientRect().right > droite + 2);
        const exemples = hors.slice(0, 4).map(e => `${e.tagName.toLowerCase()}.${e.className || ''}[${Math.round(e.getBoundingClientRect().left)}-${Math.round(e.getBoundingClientRect().right)}] ${(e.textContent || '').trim().slice(0, 24)}`);
        return { deborde: hors.length > 0, largeur: Math.round(droite), contenu: hors.length, exemples, boite: boite ? `${boite.tagName.toLowerCase()}#${boite.id}.${boite.className}` : '' };
      })()
    }));
    if (/—\s*$/.test(diag.legende)) ecarts.push(`Fiche véhicule : légende « ${diag.legende.trim()} » sans nom de zone après le tiret (zone « Zone 1 » choisie à l'ajout).`);
    if (diag.undef) ecarts.push(`Fiche véhicule : message affiché avec « undefined » (« ${diag.undef} ») sous l'action MRG par défaut, avant toute saisie.`);
    if (diag.vide) ecarts.push(`Fiche véhicule : message « ${diag.vide} » affiché sans nom, alors qu'aucun technicien n'est à bord.`);
    if (diag.deborde) ecarts.push(`Mise en page : la fiche véhicule déborde de sa colonne (${diag.contenu} champs ou boutons coupés au-delà de x=${diag.largeur} px, boîte ${diag.boite} : ${diag.exemples.join(' | ')}) ; libellés et listes tronqués (capture vehicules-apres-actions).`);

    // Le véhicule n'a pas de pion sur la carte (voulu en v2) : rien de « cargo » sur le canal, même après un map.hello.
    await ecoute.evaluate(() => window.__c.postMessage({ v: 3, type: 'map.hello', seq: 1, at: Date.now(), from: 'map', payload: { v: 3, sessionId: 'recette' } }));
    await page.waitForTimeout(800);
    const messages = await ecoute.evaluate(() => window.__m);
    const refs = JSON.stringify(messages);
    if (/cargo/.test(refs)) ecarts.push('Carte : un pion de véhicule est envoyé sur le canal de la carte, alors que la v2 n\'en prévoit pas.');
    remarques.push(`Canal de la carte écouté : ${messages.length} messages (${[...new Set(messages.map(m => m.type))].join(', ')}), aucun ne porte de véhicule.`);
  } finally {
    ecarts.push(...erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// --- Campagne : aides ---------------------------------------------------------------------------------------------------
const lignesJournalCampagne = page => page.locator('#journal-campagne li').allInnerTexts();

/**
 * Joue une action de campagne à dés : vérifie les cases vides, (option) le refus sur case vide, remplit par « Lancer »,
 * clique, puis attend une nouvelle ligne au journal de campagne ou un message. Rend le texte constaté.
 */
async function jouerCampagne(page, ecarts, { nom, zone, bouton, v = 0.5, refus = false, attendu = 'journal' }) {
  const panneau = page.locator('#panneau-campagne');
  const z = zone ? await au(page, zone) : null; // Campagne montre un seul bloc : on ouvre celui de la zone comme le MJ
  if (z) {
    const n = await z.locator('input[data-champ-des]').count();
    if (!n) ecarts.push(`${nom} : attendu des dés demandés dans des cases vides, aucune case dans ${zone}.`);
    const pleines = await z.locator('input[data-champ-des]').evaluateAll(els => els.filter(e => e.value.trim() !== '').length);
    if (pleines) ecarts.push(`${nom} : ${pleines} case(s) de dé déjà remplie(s) avant toute action du MJ.`);
  }
  const avant = (await lignesJournalCampagne(page)).length;
  if (refus && z) {
    await (await au(page, bouton)).click();
    const m = await page.locator('#message').innerText();
    if (!/aucune valeur saisie/.test(m)) ecarts.push(`${nom} : case vide, attendu un refus « aucune valeur saisie », constaté « ${m} ».`);
    if ((await lignesJournalCampagne(page)).length !== avant) ecarts.push(`${nom} : case vide, une ligne est pourtant écrite au journal de campagne.`);
  }
  if (z) await remplirZone(page, z, v);
  await page.evaluate(() => { const m = document.querySelector('#message'); if (m) m.textContent = ''; });
  await (await au(page, bouton)).click();
  await page.waitForTimeout(150);
  const lignes = await lignesJournalCampagne(page);
  const msg = (await page.locator('#message').innerText()).trim();
  if (attendu === 'journal' && lignes.length <= avant) {
    ecarts.push(`${nom} : attendu une entrée au journal de campagne, aucune (message : « ${msg} »).`);
    return msg;
  }
  if (attendu === 'message' && !msg) ecarts.push(`${nom} : attendu un résultat en message, rien affiché.`);
  if (attendu === 'journal-ou-message' && lignes.length <= avant && !msg) ecarts.push(`${nom} : attendu un résultat au journal ou en message, rien.`);
  return lignes.length > avant ? lignes.slice(avant).join(' | ') : msg;
}

async function preparerCampagne(ctx, context, ecouter) {
  const page = await ouvrirOutil(ctx, context, ecouter);
  await creerAcolyte(page, 'Acolyte');
  await page.keyboard.press('3');
  await expect(page.locator('#panneau-campagne')).toBeVisible();
  return page;
}

// --- V2-12 · Patron, Influence, Contacts, Activités ---------------------------------------------------------------------
async function v2_12(ctx) {
  const ecarts = [];
  const remarques = [];
  const { context, erreurs, ecouter } = await nouveauContexte(ctx);
  try {
    const page = await preparerCampagne(ctx, context, ecouter);
    const panneau = page.locator('#panneau-campagne');

    // Patron pré-tiré du Livre de base.
    const predefs = await panneau.locator('#camp-patron-predef option').allInnerTexts();
    remarques.push(`Patrons pré-tirés proposés : ${predefs.join(' ; ')}.`);
    await (await au(page, '[data-action="patron-predefini"]')).click();
    const fiche1 = (await panneau.locator('.fiche-patron').innerText()).replace(/\s+/g, ' ');
    if (!(await lignesJournalCampagne(page)).some(l => /Patron défini/.test(l))) ecarts.push('Patron pré-tiré : attendu « Patron défini » au journal de campagne, absent.');
    remarques.push(`Fiche Patron (pré-tiré) : ${fiche1.slice(0, 300)}`);
    // Le Livre de base n'imprime pas de Patron tout fait (chapitre Patron = tables de création, Core p. 17-44) :
    // le seul pré-tiré hors Inquisition est celui du Macharian. Écart de libellé du document de recette, pas de l'outil.
    if (!predefs.some(t => /Core|Livre de base/i.test(t))) remarques.push(`Patron « pré-tiré du Livre de base » : le livre n'en imprime pas (Core p. 17-44, tables de création) ; l'outil propose ${predefs.join(' ; ')}.`);
    await ctx.capture(page, 'patron-predefini');

    // Patron Inquisiteur pré-tiré (Inquisition MJ p. 62-73).
    const iggj = await panneau.locator('#camp-patron-iggj option').allInnerTexts();
    await panneau.locator('#camp-patron-iggj').selectOption({ index: 0 });
    await panneau.locator('[data-action="patron-inquisition-mj"]').click();
    const fiche2 = (await panneau.locator('.fiche-patron').innerText()).replace(/\s+/g, ' ');
    remarques.push(`Patron Inquisiteur (${iggj.length} proposés) : ${fiche2.slice(0, 200)}`);
    if (!/Ordo/.test(fiche2)) ecarts.push(`Patron Inquisiteur pré-tiré : attendu l'Ordo sur la fiche (IGG p. 62-73), constaté « ${fiche2.slice(0, 120)} ».`);

    // Influence : +1 Patron, puis +1 personnel (Core p. 192).
    await (await au(page, '#camp-inf-motif')).fill('Recette : service rendu');
    const avantInf = (await lignesJournalCampagne(page)).length;
    await panneau.locator('[data-action="ajuster-influence-patron"][data-delta="1"]').first().click();
    const persoPlus = panneau.locator('[data-action="ajuster-influence-personnelle"][data-delta="1"]').first();
    if (await persoPlus.count()) await persoPlus.click(); else ecarts.push('Influence personnelle : aucun bouton +1 pour le PJ de la réserve (Core p. 192).');
    const lInf = (await lignesJournalCampagne(page)).slice(avantInf);
    if (lInf.length < 2) ecarts.push(`Influence : attendu deux entrées au journal (Patron, personnelle), constaté ${lInf.length}.`);
    remarques.push(`Influence : ${lInf.join(' | ')}`);

    // Contact (Core p. 193) puis contact nommé (IGG p. 125-134).
    await (await au(page, '#camp-contact-nom')).fill('Informateur');
    await panneau.locator('#camp-contact-faction').selectOption({ index: 1 });
    await panneau.locator('#camp-contact-perso').selectOption('acolyte');
    await panneau.locator('[data-action="ajouter-contact"]').click();
    if (!(await lignesJournalCampagne(page)).some(l => /Contact ajouté/.test(l))) ecarts.push('Contact : attendu « Contact ajouté » au journal de campagne.');
    await panneau.locator('[data-action="contact-predefini"]').click();
    const contacts = (await panneau.locator('.contacts').innerText()).replace(/\s+/g, ' ');
    if (!/Informateur/.test(contacts)) ecarts.push('Contact : « Informateur » absent de la liste des contacts après l\'ajout.');
    remarques.push(`Contacts : ${contacts.slice(0, 200)}`);

    // Une Activité de chaque livre : Livre de base, Mechanicus (PL), Macharian (MRG), Inquisition (IPG).
    const activites = await panneau.locator('#camp-act-activite option').evaluateAll(os => os.map(o => ({ v: o.value, t: o.textContent })));
    const choix = [['Livre de base', /— Core/], ['Mechanicus', /— PL/], ['Macharian', /— MRG/], ['Inquisition', /— IPG/]];
    let premier = true;
    for (const [livre, re] of choix) {
      // Préférer une activité qui demande un test ; certaines n'en ont pas au livre (Étudier un livre, MRG p. 15).
      const candidats = activites.filter(o => re.test(o.t));
      if (!candidats.length) { ecarts.push(`Activités : aucune activité du ${livre} proposée.`); continue; }
      let a = candidats[0];
      for (const c of candidats.slice(0, 8)) {
        await (await au(page, '#camp-act-activite')).selectOption(c.v);
        if (await panneau.locator('#des-activite input[data-champ-des]').count()) { a = c; break; }
      }
      await (await au(page, '#camp-act-activite')).selectOption(a.v);
      await panneau.locator('#camp-act-participant').selectOption('acolyte');
      const res = await jouerCampagne(page, ecarts, { nom: `Activité ${livre} (${a.t})`, zone: '#des-activite', bouton: '#lancer-activite', v: 0.24, refus: premier });
      premier = false;
      remarques.push(`Activité ${livre} « ${a.t} » : ${res.slice(0, 220)}`);
    }
    await ctx.capture(page, 'activites');
    const jc = await lignesJournalCampagne(page);
    if (jc.some(l => /résultat : voir détail/.test(l))) ecarts.push('Journal de campagne : une Activité jouée s\'affiche « résultat : voir détail » sans détail lisible (ni réussite/échec, ni DR, ni effet) ; attendu le résultat au journal de campagne.');
    const bruts = jc.join(' ').match(/(faction [a-z]+(-[a-z]+)*|activité [a-z]+-[a-z-]+|participant [a-z]+(-[a-z]+)*|id [a-z]+-[a-z-]+)/g) ?? [];
    if (bruts.length) ecarts.push(`Journal de campagne : identifiants bruts au lieu des noms français (${[...new Set(bruts)].slice(0, 5).join(', ')}).`);
    const anglais = [...new Set((fiche1 + ' ' + fiche2).match(/Zealous|Materiel|Tithe Prefectus/g) ?? [])];
    if (anglais.length) ecarts.push(`Fiche Patron : valeurs en anglais (${anglais.join(', ')}) ; interface attendue en français.`);

    // Événement entre missions : table Core puis table Inquisition (IPG p. 126-127), d100 = 51.
    for (const table of ['core', 'inquisition']) {
      await (await au(page, '#camp-evt-table')).selectOption(table);
      const res = await jouerCampagne(page, ecarts, { nom: `Événement (${table})`, zone: '#des-evenement-entre-missions', bouton: '#tirer-evenement', v: 0.5 });
      remarques.push(`Événement ${table} (d100 51) : ${res.slice(0, 260)}`);
    }
    await page.locator('#journal-campagne').scrollIntoViewIfNeeded();
    await ctx.capture(page, 'journal-campagne');
  } finally {
    ecarts.push(...erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// --- V2-13 · Suppléments de campagne ------------------------------------------------------------------------------------
async function v2_13(ctx) {
  const ecarts = [];
  const remarques = [];
  const { context, erreurs, ecouter } = await nouveauContexte(ctx);
  try {
    const page = await preparerCampagne(ctx, context, ecouter);
    const panneau = page.locator('#panneau-campagne');
    await (await au(page, '[data-action="patron-predefini"]')).click();

    // Subtilité (IPG p. 116-124) puis checklist de fin de rencontre.
    await (await au(page, '#camp-sub-note')).fill('8');
    await panneau.locator('[data-action="activer-subtilite"][data-actif="1"]').click();
    const etatSub = await panneau.locator('.subtilite-etat').innerText().catch(() => '');
    if (!/Active/.test(etatSub)) ecarts.push(`Subtilité : attendu « Active » après activation, constaté « ${etatSub} ».`);
    const cases = panneau.locator('.checklist-subtilite input[type=checkbox]');
    const nCases = await cases.count();
    const libCases = await panneau.locator('.checklist-subtilite label').allInnerTexts();
    if (nCases) await cases.first().check();
    const resChk = await jouerCampagne(page, ecarts, { nom: 'Checklist de Subtilité', bouton: '[data-action="appliquer-checklist-subtilite"]' });
    const etatSub2 = await panneau.locator('.subtilite-etat').innerText().catch(() => '');
    remarques.push(`Subtilité : « ${etatSub} » -> après checklist (1re case cochée sur ${nCases} : ${libCases[0] ?? '—'}) « ${etatSub2} » ; journal : ${resChk.slice(0, 160)}`);
    await ctx.capture(page, 'subtilite');

    // Réquisition (IPG p. 98-99), Débriefing (IGG p. 60).
    await (await au(page, '#camp-req-faction')).selectOption({ index: 1 });
    await panneau.locator('#camp-req-ressource').fill('Navette');
    remarques.push(`Réquisition : ${(await jouerCampagne(page, ecarts, { nom: 'Réquisition', zone: '#des-requisition', bouton: '#lancer-requisition', v: 0.24, refus: true })).slice(0, 200)}`);
    await panneau.locator('#camp-deb-preuves').fill('2');
    remarques.push(`Débriefing : ${(await jouerCampagne(page, ecarts, { nom: 'Débriefing', zone: '#des-debriefing', bouton: '#lancer-debriefing', v: 0.24 })).slice(0, 200)}`);

    // Mercenaires et Loyauté (MRG p. 97-98).
    await (await au(page, '#camp-hire-nom')).fill('Garde du corps');
    await panneau.locator('#camp-hire-perso').selectOption('acolyte');
    remarques.push(`Mercenaire : ${(await jouerCampagne(page, ecarts, { nom: 'Ajout d\'un mercenaire', bouton: '[data-action="ajouter-hireling"]' })).slice(0, 200)}`);
    const loy = panneau.locator('[data-action="ajuster-loyaute-hireling"][data-delta="1"]').first();
    if (await loy.count()) remarques.push(`Loyauté : ${(await jouerCampagne(page, ecarts, { nom: 'Loyauté +1', bouton: '[data-action="ajuster-loyaute-hireling"][data-delta="1"] >> nth=0' })).slice(0, 200)}`);
    else ecarts.push('Loyauté : aucun bouton +1 sur le mercenaire ajouté (MRG p. 98).');
    await panneau.locator('.hirelings').scrollIntoViewIfNeeded();
    await ctx.capture(page, 'mercenaires');

    // Tables du Macharian et de l'Inquisition MJ.
    const tMRG = await panneau.locator('#camp-table-mrg option').allInnerTexts();
    remarques.push(`Table MRG (${tMRG[0]}) : ${(await jouerCampagne(page, ecarts, { nom: 'Table MRG', zone: '#des-table-mrg', bouton: '#tirer-table-mrg', v: 0.5, attendu: 'journal-ou-message' })).slice(0, 220)}`);
    const tIGG = await panneau.locator('#camp-table-iggj option').allInnerTexts();
    remarques.push(`Table IGG (${tIGG[0]}) : ${(await jouerCampagne(page, ecarts, { nom: 'Table Inquisition MJ', zone: '#des-table-inquisition-mj', bouton: '#tirer-table-iggj', v: 0.5, attendu: 'journal-ou-message' })).slice(0, 220)}`);

    // Crise de foi (IPG p. 35), érosion des Contacts (Core p. 194), recherche d'archives (MRG p. 108).
    // 1. Refus : le Patron pré-tiré (Decantus, MRG p. 123-124) ne porte pas le Handicap « Crise de foi ».
    await (await au(page, '#camp-crise-faction')).selectOption({ index: 1 });
    await panneau.locator('[data-action="crise-de-foi"]').click();
    const msgCrise = await page.locator('#message').innerText();
    remarques.push(`Crise de foi (Patron sans le Handicap « Crise de foi ») : message « ${msgCrise} ».`);
    if (!msgCrise.trim()) ecarts.push('Crise de foi : attendu un résultat ou un refus en message, rien affiché.');
    if (/crisis-of-faith/.test(msgCrise)) ecarts.push('Crise de foi : le message cite l\'identifiant anglais « crisis-of-faith » au lieu de « Crise de foi ».');
    if (!/le Handicap « Crise de foi »/.test(msgCrise)) ecarts.push(`Crise de foi : le refus devrait citer « le Handicap « Crise de foi » », constaté « ${msgCrise} ».`);
    // 2. Crise aboutie : le MJ définit un Patron Inquisiteur portant le Handicap « Crise de foi » (IPG p. 35)
    //    via le formulaire « Définir le Patron » (listes d'Avantages/Handicaps du moteur, Core p. 29-41).
    await (await au(page, '#camp-patron-nom')).fill('Inquisiteur Vane');
    await panneau.locator('#camp-patron-faction').selectOption('inquisition');
    await panneau.locator('#camp-patron-philosophie').selectOption('thorian');
    await panneau.locator('#camp-patron-liabilities').selectOption(['crisis-of-faith']);
    await panneau.locator('[data-action="definir-patron"]').click();
    await page.waitForTimeout(150);
    const ficheDef = await panneau.locator('.fiche-patron').innerText();
    if (!/Crise de foi/.test(ficheDef)) ecarts.push('Définir le Patron : le Handicap « Crise de foi » sélectionné n\'apparaît pas sur la fiche.');
    if (/crisis-of-faith/.test(ficheDef)) ecarts.push('Fiche Patron : identifiant brut « crisis-of-faith » affiché au lieu du nom français.');
    // Le MJ choisit l'Avantage et le Handicap de remplacement (IPG p. 35 : « Boon and Liability » tous les deux).
    await panneau.locator('#camp-crise-boon').selectOption('beacon-of-judgement');
    await panneau.locator('#camp-crise-liability').selectOption('enemy');
    await panneau.locator('#camp-crise-faction').selectOption('mechanicus');
    // RV8 (point 1, IPG p. 35) : la crise de foi change aussi la Philosophie — la liste ne propose que
    // les Philosophies de l'axe opposé (Thorien est puritain -> une Philosophie radicale, ex. Isstvanien).
    const optsCrisePhilo = await panneau.locator('#camp-crise-philosophie option').evaluateAll(os => os.map(o => o.value));
    if (optsCrisePhilo.includes('thorian') || optsCrisePhilo.includes('amalathian') || optsCrisePhilo.includes('monodominant')) ecarts.push(`Crise de foi : la liste « Nouvelle Philosophie » propose une Philosophie du même axe puritain (${optsCrisePhilo.join(', ')}) au lieu de l'axe opposé radical (IPG p. 35).`);
    await panneau.locator('#camp-crise-philosophie').selectOption('isstvanian');
    const nbLignesAvant = (await lignesJournalCampagne(page)).length;
    await panneau.locator('[data-action="crise-de-foi"]').click();
    await page.waitForTimeout(150);
    const lignesC = await lignesJournalCampagne(page);
    const ligneCrise = lignesC.slice(nbLignesAvant).join(' | ');
    remarques.push(`Crise de foi aboutie (IPG p. 35) : journal « ${ligneCrise.slice(0, 220)} ».`);
    if (lignesC.length <= nbLignesAvant) ecarts.push('Crise de foi aboutie : aucune entrée ajoutée au journal de campagne.');
    if (!/Crise de foi/.test(ligneCrise)) ecarts.push(`Crise de foi aboutie : entrée « Crise de foi » attendue au journal, constaté « ${ligneCrise} ».`);
    for (const attendu of ['Phare de jugement', 'Ennemi', 'Adeptus Mechanicus', 'axe avant puritain', 'axe après radical', 'Philosophie : Thorien → Isstvanien']) {
      if (!ligneCrise.includes(attendu)) ecarts.push(`Crise de foi aboutie : « ${attendu} » attendu dans l'entrée de journal, constaté « ${ligneCrise} ».`);
    }
    if (/crisis-of-faith|beacon-of-judgement|nouveauBoon|nouvelleLiability/.test(ligneCrise)) ecarts.push(`Crise de foi aboutie : identifiant brut dans l'entrée de journal « ${ligneCrise} ».`);
    const ficheCrise = await panneau.locator('.fiche-patron').innerText();
    if (!/Phare de jugement/.test(ficheCrise) || !/Ennemi/.test(ficheCrise)) ecarts.push('Crise de foi aboutie : les remplaçants choisis par le MJ n\'apparaissent pas sur la fiche.');
    if (/crisis-of-faith/.test(ficheCrise)) ecarts.push('Crise de foi aboutie : le Handicap « Crise de foi » devrait avoir été retiré de la fiche.');
    // RV8 (point 3) : contrôle renforcé sur la fiche — la ligne « Handicaps » ne contient plus « Crise de foi »
    // et la fiche affiche la nouvelle Philosophie (IPG p. 35).
    const ligneHandicaps = await panneau.locator('.fiche-patron li').filter({ hasText: 'Handicaps' }).innerText();
    if (/Crise de foi/.test(ligneHandicaps)) ecarts.push(`Crise de foi aboutie : la ligne « Handicaps » de la fiche contient encore « Crise de foi » ; constaté « ${ligneHandicaps} ».`);
    if (!/Philosophie : Isstvanien/.test(ficheCrise) || /Philosophie : Thorien/.test(ficheCrise)) ecarts.push(`Crise de foi aboutie : la fiche doit afficher la nouvelle Philosophie « Isstvanien » à la place de « Thorien » (IPG p. 35) ; fiche : « ${ficheCrise.replace(/\s+/g, ' ').slice(0, 300)} ».`);
    const msgApres = await page.locator('#message').innerText();
    if (/crisis-of-faith/.test(msgApres)) ecarts.push(`Crise de foi aboutie : identifiant anglais « crisis-of-faith » dans le message « ${msgApres} ».`);
    await (await au(page, '#camp-erosion-perso')).selectOption('acolyte');
    await panneau.locator('#camp-erosion-faction').selectOption({ index: 1 });
    const ero = await jouerCampagne(page, ecarts, { nom: 'Érosion des Contacts', bouton: '[data-action="verifier-erosion"]' });
    remarques.push(`Érosion : ${ero.slice(0, 200)}`);
    if (/erosion (true|false)|verrou (true|false)/.test(ero + resChk)) ecarts.push('Journal de campagne : booléens bruts affichés (« erosion false », « verrou false ») au lieu d\'un libellé français.');
    await (await au(page, '#camp-arch-faction')).selectOption({ index: 1 });
    remarques.push(`Archives : ${(await jouerCampagne(page, ecarts, { nom: 'Recherche d’archives', zone: '#des-delai-archive', bouton: '#delai-recherche-archive', v: 0.4, attendu: 'message' })).slice(0, 220)}`);
    await page.locator('#message').scrollIntoViewIfNeeded().catch(() => {});
    await ctx.capture(page, 'archives');
  } finally {
    ecarts.push(...erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// --- V2-14 · Rechargement, export, hors ligne ---------------------------------------------------------------------------
async function v2_14(ctx) {
  const ecarts = [];
  const remarques = [];
  const fichierExport = `${racine}tmp/recette-v2/V2-14-export.json`.replace(/\\/g, '/');
  // 1. Rechargement en pleine rencontre et en pleine campagne, puis export.
  {
    const { context, erreurs, ecouter } = await nouveauContexte(ctx);
    try {
      const page = await ouvrirOutil(ctx, context, ecouter);
      await creerAcolyte(page, 'Acolyte');
      await page.keyboard.press('1');
      const prep = page.locator('#panneau-preparer');
      await prep.locator('[data-compo="acolyte"]').check();
      await prep.locator('input[data-compo="ganger"]').fill('1');
      await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
      await commencerRound1(page);
      const acteur = await page.locator('#action h3').innerText();
      const nbPart = await page.locator('#participants tr[data-participant]').count();
      const j0 = await journal(page);
      // Campagne : Patron pré-tiré + contact.
      await page.keyboard.press('3');
      const panneau = page.locator('#panneau-campagne');
      await (await au(page, '[data-action="patron-predefini"]')).click();
      await (await au(page, '#camp-contact-nom')).fill('Informateur');
      await panneau.locator('[data-action="ajouter-contact"]').click();
      const nbJc = (await lignesJournalCampagne(page)).length;
      const patron = await (await au(page, '.patron-nom')).innerText();
      await page.waitForTimeout(600); // laisse la sauvegarde automatique s'écrire
      await page.reload();
      await attendrePret(page);
      await page.keyboard.press('2');
      const round = await page.locator('#round').innerText();
      if (round !== 'Round 1') ecarts.push(`Rechargement en pleine rencontre : attendu « Round 1 », constaté « ${round} ».`);
      const nbPart2 = await page.locator('#participants tr[data-participant]').count();
      if (nbPart2 !== nbPart) ecarts.push(`Rechargement : attendu ${nbPart} participants, constaté ${nbPart2}.`);
      const acteur2 = await page.locator('#action h3').innerText().catch(() => '');
      if (acteur2 !== acteur) ecarts.push(`Rechargement : acteur courant attendu « ${acteur} », constaté « ${acteur2} ».`);
      if ((await journal(page)).trim() !== j0.trim()) ecarts.push('Rechargement : le journal de rencontre a changé.');
      await ctx.capture(page, 'rencontre-apres-rechargement');
      await page.keyboard.press('3');
      const patron2 = await panneau.locator('.patron-nom').innerText().catch(() => '');
      if (patron2 !== patron) ecarts.push(`Rechargement en pleine campagne : Patron attendu « ${patron} », constaté « ${patron2} ».`);
      const nbJc2 = (await lignesJournalCampagne(page)).length;
      if (nbJc2 !== nbJc) ecarts.push(`Rechargement : journal de campagne attendu ${nbJc} entrées, constaté ${nbJc2}.`);
      if (!/Informateur/.test(await (await au(page, '.contacts')).innerText())) ecarts.push('Rechargement : contact « Informateur » perdu.');
      remarques.push(`Rechargement : Round 1, ${nbPart2} participants, acteur « ${acteur2} », Patron « ${patron2} », ${nbJc2} entrées au journal de campagne.`);
      await ctx.capture(page, 'campagne-apres-rechargement');
      // Export par le menu « Fichiers ».
      await page.locator('details.fichiers > summary').click();
      const [telechargement] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
      await telechargement.saveAs(fichierExport);
      remarques.push(`Export : « ${telechargement.suggestedFilename()} ».`);
      const contenu = readFileSync(fichierExport, 'utf8');
      if (!/Informateur/.test(contenu) || !/Decantus/.test(contenu)) ecarts.push('Export : le fichier ne contient pas la campagne (Patron, contact) ; seule la séance de rencontre est sauvegardée.');
    } finally {
      ecarts.push(...erreurs);
      await context.close();
    }
  }
  // 2. Import du fichier dans un navigateur vierge.
  {
    const { context, erreurs, ecouter } = await nouveauContexte(ctx);
    try {
      const page = await ouvrirOutil(ctx, context, ecouter, 'outil-import');
      await page.locator('details.fichiers > summary').click();
      const [choix] = await Promise.all([page.waitForEvent('filechooser'), page.locator('[data-action="importer"]').click()]);
      await choix.setFiles(fichierExport);
      await expect(page.locator('#message')).toContainText(/Sauvegarde chargée/, { timeout: 5000 }).catch(() => {});
      const msg = await page.locator('#message').innerText();
      remarques.push(`Import : « ${msg} ».`);
      if (!/Sauvegarde chargée/.test(msg)) ecarts.push(`Import : attendu « Sauvegarde chargée », constaté « ${msg} ».`);
      await page.keyboard.press('2');
      const round = await page.locator('#round').innerText();
      if (round !== 'Round 1') ecarts.push(`Import : rencontre attendue au Round 1, constaté « ${round} ».`);
      await page.keyboard.press('3');
      const patron = await page.locator('#panneau-campagne .patron-nom').innerText().catch(() => '');
      if (!/Decantus/.test(patron)) ecarts.push(`Import : Patron de la campagne attendu (Decantus), constaté « ${patron || 'aucun'} » : la campagne ne fait pas partie du fichier ou n'est pas rechargée.`);
      await ctx.capture(page, 'campagne-apres-import');
    } finally {
      ecarts.push(...erreurs);
      await context.close();
    }
  }
  // 3. Hors ligne : première visite (installation du service worker), réseau coupé, rechargement, 4 onglets.
  {
    const { context, erreurs, ecouter } = await nouveauContexte(ctx, { serviceWorkers: 'allow' });
    try {
      // imperium/index.html n'enregistre pas le service worker sur localhost/127.0.0.1 (voulu en local) : le test le fait.
      await context.addInitScript(() => { if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => {})); });
      const page = await ouvrirOutil(ctx, context, ecouter, 'outil-hors-ligne');
      await page.evaluate(() => navigator.serviceWorker.ready);
      const entrees = readFileSync(`${racine}sw.js`, 'utf8').match(/'\.\/imperium\/[^']+'/g).map(s => '/Outil-MJ-Warhammer/' + s.slice(3, -1));
      await expect.poll(async () => page.evaluate(async urls => (await Promise.all(urls.map(u => caches.match(u)))).every(Boolean), entrees), { timeout: 20000 }).toBe(true);
      await context.setOffline(true);
      await page.reload();
      await attendrePret(page);
      const ouverts = [];
      for (const o of ['preparer', 'jouer', 'campagne', 'bibliotheque']) {
        await page.locator(`#onglet-${o}`).click();
        if (await page.locator(`#panneau-${o}`).isVisible()) ouverts.push(o);
        else ecarts.push(`Hors ligne : l'onglet ${o} ne s'ouvre pas.`);
      }
      const total = (await page.locator('#panneau-bibliotheque').innerText()).match(/(\d+) profils dans tout le bestiaire/)?.[1];
      if (total !== '119') ecarts.push(`Hors ligne : Bibliothèque attendue à 119 profils, constaté ${total ?? 'aucun total'}.`);
      await ctx.capture(page, 'hors-ligne-bibliotheque');
      await page.locator('[data-biblio-texte]').fill('serberys');
      await page.locator('[data-biblio-texte]').press('Tab');
      const trouve = await page.locator('#panneau-bibliotheque li.biblio-profil[data-profil="serberys-cybercanid"]').count();
      if (!trouve) ecarts.push('Hors ligne : la recherche « serberys » ne trouve pas le Cybercanidé Serberys.');
      remarques.push(`Hors ligne (première visite, service worker prêt, setOffline puis rechargement) : ${ouverts.length}/4 onglets ouverts ; Bibliothèque ${total} profils, recherche « serberys » : ${trouve} ; ${entrees.length} fichiers Imperium en précache. Le service worker est enregistré par le test (imperium/index.html:15 l'exclut sur 127.0.0.1, voulu).`);
    } finally {
      ecarts.push(...erreurs);
      await context.close();
    }
  }
  return { ecarts, remarques };
}

export const points = [
  { id: 'V2-10', titre: 'Montures et pion monté (sur la carte)', fn: v2_10 },
  { id: 'V2-11', titre: 'Véhicules', fn: v2_11 },
  { id: 'V2-12', titre: 'Patron, Influence, Contacts, Activités', fn: v2_12 },
  { id: 'V2-13', titre: 'Suppléments de campagne', fn: v2_13 },
  { id: 'V2-14', titre: 'Rechargement, export, hors ligne', fn: v2_14 }
];
