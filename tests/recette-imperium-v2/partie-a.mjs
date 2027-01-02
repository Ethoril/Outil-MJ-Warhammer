// Recette Imperium v2, partie A : points V2-0 à V2-4 (docs/RECETTE_IMPERIUM_V2.md).
// Chaque point joue les étapes par l'interface (clics, saisies) dans son propre contexte de navigateur ;
// les moteurs (window.*) ne sont jamais appelés. Un « Attendu » non constaté -> ecarts.push (sans exception).
// Aides recopiées de tests/imperium-extension.browser.mjs et tests/imperium-rencontre.browser.mjs.
import { expect } from 'playwright/test';
import { blockExternalNetwork } from '../helpers/static-server.mjs';
import { au } from '../helpers/ecran-jeu.mjs';
import {
  BESTIAIRE_CATALOGUE, LIVRES_BESTIAIRE, ARMES_CATALOGUE, PROTECTIONS_CATALOGUE, POUVOIRS_CATALOGUE, VEHICULES_CATALOGUE
} from '../../imperium/donnees/catalogue.js';
import { MUNITIONS_CATALOGUE, MODS_CATALOGUE, TALENTS_CATALOGUE } from '../../imperium/ui-bibliotheque.js';

const attendrePret = page => expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
const journal = page => page.locator('#journal').innerText();
const boutonLancer = champ => champ.locator('xpath=./following-sibling::button[1]');
const amorcerJet = (page, v) => page.evaluate(val => { window.__jet = val; Math.random = () => (window.__jet ?? 0.5); }, v);
const premiereLigne = e => String(e?.message ?? e).split('\n').find(l => l.trim()) ?? String(e);

/** Contrôle « Attendu » : un échec devient un écart (phrase), le point continue. */
async function controle(ecarts, libelle, fn) {
  try { await fn(); return true; } catch (e) { ecarts.push(`${libelle} (constaté : ${premiereLigne(e).slice(0, 220)})`); return false; }
}

/** Contexte isolé, réseau extérieur coupé, erreurs de page et console relevées comme écarts. */
async function ouvrir(ctx, chemin, erreurs) {
  const context = await ctx.browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
  const origine = new URL(ctx.outil).origin;
  await blockExternalNetwork(context, origine);
  const page = await context.newPage();
  page.on('dialog', d => d.accept());
  page.on('pageerror', e => erreurs.push(`pageerror : ${e.message}`));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const url = m.location()?.url ?? '';
    if (/net::ERR_FAILED|ERR_BLOCKED/.test(m.text()) && url && !url.startsWith(origine)) return; // réseau extérieur bloqué exprès
    erreurs.push(`console : ${m.text()}${url ? ` (${url})` : ''}`);
  });
  await page.goto(`${ctx.outil}${chemin}`);
  return { context, page };
}

const reporterErreurs = (ecarts, erreurs) => { for (const e of new Set(erreurs)) ecarts.push(`Erreur de page : ${e.slice(0, 240)}`); };

/** Remplit toutes les cases vides d'une zone de dés via leurs boutons « Lancer ». */
async function remplirZone(page, zone, v = 0.5) {
  for (let essai = 0; essai < 10; essai++) {
    const cases = zone.locator('input[data-champ-des]');
    const n = await cases.count();
    let rempli = false;
    for (let i = 0; i < n; i++) {
      const el = cases.nth(i);
      if ((await el.inputValue()).trim() === '') { await amorcerJet(page, v); await boutonLancer(el).click(); await expect(el).not.toHaveValue(''); rempli = true; }
    }
    if (!rempli) return;
  }
  throw new Error('remplirZone : des cases restent vides après 10 passes');
}

/** PJ au formulaire « Nouveau profil » (valeurs de l'Acolyte, Livre de base p. 334). */
async function creerPj(page, nom, { psyker = null, champForce = null, bouclier = null } = {}) {
  await page.keyboard.press('1');
  await expect(page.locator('#panneau-preparer')).toBeVisible();
  await (await au(page, '[data-action="nouveau-profil"]')).click();
  const form = page.locator('#form-profil');
  await expect(form).toBeVisible();
  await form.locator('[name=nom]').fill(nom);
  const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 }; // p. 334
  for (const [c, v] of Object.entries(carac)) await form.locator(`[name="carac-${c}"]`).fill(String(v));
  await form.locator('[name=competences]').fill('Mêlée (Une main) 50\nTir (Pistolet) 50\nVigilance 50\nDiscipline 60');
  await form.locator('[name=armure]').fill('2');
  await form.locator('[name=resolution]').fill('2');
  for (const id of ['epee', 'pistolet-laser']) await form.locator(`[name=armes][value="${id}"]`).check();
  if (psyker) {
    await form.locator('[name=psyker]').check();
    if (psyker.assermente) await form.locator('[name=psyker-assermente]').check();
    await form.locator('[name=psyker-seuil]').fill(String(psyker.seuil));
    await form.locator('[name=psyker-pouvoirs]').selectOption(psyker.pouvoirs);
  }
  if (champForce) {
    const opt = form.locator('[name=champForce] option', { hasText: champForce });
    await form.locator('[name=champForce]').selectOption(await opt.first().getAttribute('value'));
  }
  if (bouclier) await form.locator('[name=bouclier]').selectOption(await form.locator('[name=bouclier] option[value]:not([value=""])').first().getAttribute('value'));
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  return form;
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

async function ouvrirMenuWarhammer(page) {
  const menu = page.locator('#app-menu');
  if (!(await menu.evaluate(el => el.matches(':popover-open')))) await page.locator('#btn-menu').click();
  await expect(menu).toBeVisible();
}

// ---------------------------------------------------------------------------------------------------------------------
// V2-0 · Non-régression : Warhammer, Cthulhu, Imperium v1
// ---------------------------------------------------------------------------------------------------------------------
async function v2_0(ctx) {
  const ecarts = [], remarques = [], erreurs = [];
  const { context, page } = await ouvrir(ctx, '/', erreurs);
  try {
    // 1. Warhammer à la racine : écrans habituels (4 onglets de l'espace de travail).
    await controle(ecarts, 'Warhammer à la racine : écran de travail attendu', async () => {
      await expect(page.locator('#app-content')).toBeVisible({ timeout: 15000 });
      await expect(page.locator('#workspace-root')).toBeVisible();
    });
    for (const [id, espace] of [['tab-prepare', 'prepare'], ['tab-combat', 'play'], ['tab-campaign', 'campaign'], ['tab-library', 'library']]) {
      await controle(ecarts, `Warhammer : l'onglet ${id} doit ouvrir #workspace-${espace}`, async () => {
        await page.locator(`#${id}`).click();
        await expect(page.locator(`#workspace-${espace}`)).toBeVisible();
      });
    }
    await page.locator('#tab-prepare').click();
    await ctx.capture(page, 'warhammer');
    // Menu « Jeu » : trois jeux, Warhammer courant.
    await ouvrirMenuWarhammer(page);
    await controle(ecarts, 'Menu « Jeu » de Warhammer : Warhammer (courant), Cthulhu et Imperium attendus', async () => {
      await expect(page.locator('#app-menu-jeux')).toBeVisible();
      await expect(page.locator('#app-menu-jeux-liste [data-jeu="warhammer"]')).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('#app-menu-jeux-liste [data-jeu="cthulhu"]')).toHaveText('L’Appel de Cthulhu');
      await expect(page.locator('#app-menu-jeux-liste [data-jeu="imperium"]')).toHaveText('Imperium Maledictum');
    });
    await page.locator('#app-menu-jeux-liste [data-jeu="cthulhu"]').click();
    await page.waitForURL(/\/cthulhu\/$/);
    await attendrePret(page);
    await controle(ecarts, 'L’Appel de Cthulhu : titre et onglets Préparer / Jouer attendus', async () => {
      await expect(page).toHaveTitle(/L’Appel de Cthulhu/);
      await expect(page.locator('h1')).toHaveText('Cthulhu');
      await expect(page.locator('#panneau-preparer')).toBeVisible();
      await page.locator('#onglet-jouer').click();
      await expect(page.locator('#panneau-jouer')).toBeVisible();
      await page.locator('#onglet-preparer').click();
      await expect(page.locator('#panneau-preparer tr[data-profil]').first()).toBeVisible();
    });
    await ctx.capture(page, 'cthulhu');
    // Imperium par le menu « Jeu » de Cthulhu (dans le repli Fichiers depuis la refonte de l'écran).
    await page.locator('details.fichiers > summary').click();
    await page.locator('#app-menu-jeux-liste [data-jeu="imperium"]').click();
    await page.waitForURL(/\/imperium\/$/);
    await attendrePret(page);

    // 2. Rencontre v1 : Acolyte (p. 334) + Ganger zone 1 + Exécuteur zone 2 « Abri », Supériorité 2.
    const reserve = page.locator('#panneau-preparer');
    await creerPj(page, 'Acolyte');
    await reserve.locator('[data-compo="acolyte"]').check();
    await reserve.locator('input[data-compo="ganger"]').fill('1');
    await reserve.locator('input[data-compo="executeur"]').fill('1');
    await reserve.getByRole('button', { name: 'Ajouter une zone' }).click();
    const zone2 = reserve.locator('[data-zone-nom="zone-2"]');
    await zone2.fill('Abri');
    await zone2.press('Tab');
    await reserve.locator('[data-compo-zone="ganger"]').selectOption('zone-1');
    await reserve.locator('[data-compo-zone="executeur"]').selectOption('zone-2');
    await reserve.locator('#superiorite-initiale').fill('2');
    await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
    await expect(page.locator('#panneau-jouer')).toBeVisible();
    await controle(ecarts, 'Zones : l’Exécuteur doit être affiché dans la zone « Abri »', async () => {
      await expect(page.locator('#participants tr[data-participant="executeur"] select[data-zone-p] option:checked')).toHaveText('Abri');
    });
    await commencerRound1(page);
    // Supériorité 2 > Résolution 1 du Ganger -> Désespéré (p. 197).
    await controle(ecarts, 'Supériorité : entête « Supériorité : 2 » et Ganger Désespéré (Résolution 1 < 2, Livre de base p. 197)', async () => {
      await expect(page.locator('#superiorite-entete')).toHaveText('Supériorité : 2');
      await expect(page.locator('#participants tr[data-participant="ganger"] .badge.desespere')).toHaveCount(1);
    });
    await controle(ecarts, 'Chaque case de dé doit avoir son bouton « Lancer » juste après (aucun dé tiré seul)', async () => {
      const sans = await page.evaluate(() => [...document.querySelectorAll('#panneau-jouer input[data-champ-des]')]
        .filter(el => !(el.nextElementSibling?.tagName === 'BUTTON' && el.nextElementSibling.textContent.trim() === 'Lancer')).length);
      if (sans) throw new Error(`${sans} case(s) sans bouton « Lancer »`);
      const vides = await page.evaluate(() => [...document.querySelectorAll('#panneau-jouer input[data-champ-des]')].filter(el => el.value !== '').length);
      if (vides) throw new Error(`${vides} case(s) pré-remplie(s)`);
    });
    // Le tour passe à l'Acolyte (ordre p. 198 : Ganger Ag 40 avant Acolyte Ag 30).
    if ((await page.locator('#action h3').innerText()).includes('Ganger')) await page.locator('#fin-tour').click();
    await expect(page.locator('#action h3')).toContainText('Au tour de Acolyte');
    // Mêlée avec Charge (Avantage) : case vide refusée, puis 72 / 90 -> échec, inversion proposée en 27 (p. 189).
    await (await au(page, '#melee-charge')).check();
    const casesMelee = page.locator('#des-melee input[data-champ-des]');
    const j0 = await journal(page);
    await (await au(page, '#attaquer')).click();
    await controle(ecarts, 'Case vide + « Attaquer » : refus « aucune valeur saisie », journal inchangé', async () => {
      await expect(page.locator('#message')).toContainText(/aucune valeur saisie/);
      if (await journal(page) !== j0) throw new Error('le journal a changé');
    });
    await au(page, '#des-melee input[data-champ-des]');
    await amorcerJet(page, 0.715); await boutonLancer(casesMelee.nth(0)).click();
    await expect(casesMelee.nth(0)).toHaveValue('72');
    await amorcerJet(page, 0.895); await boutonLancer(casesMelee.nth(1)).click();
    await expect(casesMelee.nth(1)).toHaveValue('90');
    await (await au(page, '#attaquer')).click();
    const inversion = page.locator('#decision .inversion');
    const okInv = await controle(ecarts, 'Avantage (Charge) + échec à 72 : cadre d’inversion « Inverser en 27 » attendu (Livre de base p. 189)', async () => {
      await expect(inversion).toBeVisible();
      await expect(inversion).toContainText('Inverser en 27');
    });
    await ctx.capture(page, 'imperium-inversion');
    if (okInv) {
      await inversion.locator('[data-inversion="reverse"]').click();
      await controle(ecarts, 'Après inversion : attaque résolue (Ganger 11/13 comme en v1, engagement)', async () => {
        await expect(page.locator('#decision .inversion')).toHaveCount(0);
        await expect(page.locator('#participants tr[data-participant="ganger"]')).toContainText('11/13');
        await expect(page.locator('.engagements')).toContainText('engagé avec');
      });
    }
    // Destin (p. 220) : test libre Vigilance 90 raté, puis relance par Destin (d100 dans une case + « Lancer »).
    await (await au(page, '#libre-qui')).selectOption({ label: 'Acolyte' });
    await (await au(page, '#libre-competence')).selectOption('Vigilance');
    await au(page, '#des-libre input[data-champ-des]');
    await amorcerJet(page, 0.895); await boutonLancer(page.locator('#des-libre input[data-champ-des]')).click();
    await (await au(page, '#libre-lancer')).click();
    await controle(ecarts, 'Test libre Vigilance 90 : « échec » au journal', async () => { if (!/Vigilance 90 : échec/.test(await journal(page))) throw new Error('ligne absente'); });
    await (await au(page, '#destin-effet-acolyte')).selectOption('relancer');
    const caseDestin = page.locator('#des-destin-acolyte input[data-champ-des]');
    await au(page, '#des-destin-acolyte input[data-champ-des]');
    await amorcerJet(page, 0.195); await boutonLancer(caseDestin).click();
    await (await au(page, '[data-action="depenser-destin"][data-id="acolyte"]')).click();
    await controle(ecarts, 'Destin « relancer » (p. 220) : Destin 2/3 et relance à 20 au journal', async () => {
      await expect(page.locator('#participants tr[data-participant="acolyte"] .badge.destin', { hasText: 'Destin 2/3' })).toHaveCount(1);
      if (!/relance son test de Vigilance : 20/.test(await journal(page))) throw new Error('relance absente du journal');
    });
    // Brûler « Renverser le cours » : +1 Supériorité (p. 220).
    await (await au(page, '#destin-brule-acolyte')).selectOption('renverserCours');
    await (await au(page, '[data-action="bruler-destin"][data-id="acolyte"]')).click();
    await controle(ecarts, 'Brûler 1 Destin « Renverser le cours » : Supériorité 2 -> 3 (p. 220)', async () => {
      await expect(page.locator('#superiorite-entete')).toHaveText('Supériorité : 3');
    });
    // Zones : déplacement par la liste de zone du participant.
    await (await au(page, '#zone-p-ganger')).selectOption({ label: 'Abri' });
    await controle(ecarts, 'Zones : Ganger déplacé dans « Abri » par sa liste de zone', async () => {
      await expect(page.locator('#zone-p-ganger option:checked')).toHaveText('Abri');
    });
    await ctx.capture(page, 'imperium-v1');
    const techniques = (await journal(page)).split('\n').filter(l => /choisirInversion|attaque:reverse|renverserCours/.test(l));
    if (techniques.length) remarques.push(`Comportement v1 conservé, mais identifiants techniques au journal : ${techniques.map(l => `« ${l.trim()} »`).join(' ; ')}.`);
    remarques.push('Warhammer (racine) : 4 onglets ouverts ; menu « Jeu » -> L’Appel de Cthulhu puis Imperium.');
    remarques.push('Imperium v1 : Acolyte + Ganger (zone 1) + Exécuteur (« Abri »), Supériorité 2, Ganger Désespéré (p. 197), mêlée en Charge 72 -> inversée en 27 (p. 189), Destin relancer puis brûlé (p. 220), déplacement de zone.');
  } finally {
    reporterErreurs(ecarts, erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// ---------------------------------------------------------------------------------------------------------------------
// V2-1 · Onglets et options de règles
// ---------------------------------------------------------------------------------------------------------------------
async function v2_1(ctx) {
  const ecarts = [], remarques = [], erreurs = [];
  const { context, page } = await ouvrir(ctx, '/imperium/', erreurs);
  try {
    await attendrePret(page);
    for (const o of ['preparer', 'jouer', 'campagne', 'bibliotheque']) {
      await controle(ecarts, `Onglet ${o} : clic -> panneau visible et aria-selected`, async () => {
        await page.locator(`#onglet-${o}`).click();
        await expect(page.locator(`#panneau-${o}`)).toBeVisible();
        await expect(page.locator(`#onglet-${o}`)).toHaveAttribute('aria-selected', 'true');
      });
    }
    for (const [t, o] of [['1', 'preparer'], ['2', 'jouer'], ['3', 'campagne'], ['4', 'bibliotheque'], ['1', 'preparer']]) {
      await controle(ecarts, `Raccourci ${t} -> onglet ${o}`, async () => {
        await page.locator('body').click({ position: { x: 5, y: 5 } }).catch(() => {});
        await page.keyboard.press(t);
        await expect(page.locator(`#panneau-${o}`)).toBeVisible();
      });
    }
    await controle(ecarts, 'Raccourci hors saisie : la touche 3 dans un champ ne change pas d’onglet', async () => {
      await page.locator('#superiorite-initiale').click();
      await page.keyboard.press('3');
      await expect(page.locator('#panneau-preparer')).toBeVisible();
    });
    // Options de règles : 4 cases, éteintes par défaut.
    const libelles = {};
    for (const cle of ['tirEnMelee', 'resistanceEtats', 'possessionDemoniaque', 'marquesPhysiquesChaos']) {
      await controle(ecarts, `Option ${cle} : présente et décochée par défaut`, async () => {
        await expect(page.locator(`#opt-${cle}`)).toHaveCount(1);
        await expect(page.locator(`#opt-${cle}`)).not.toBeChecked();
        libelles[cle] = (await page.locator(`label:has(#opt-${cle})`).innerText()).trim();
      });
    }
    await (await au(page, '#opt-tirEnMelee')).check();
    await (await au(page, '#opt-resistanceEtats')).check();
    await ctx.capture(page, 'options');
    await creerPj(page, 'Acolyte');
    const prep = page.locator('#panneau-preparer');
    await prep.locator('[data-compo="acolyte"]').check();
    await prep.locator('input[data-compo="ganger"]').fill('1');
    await controle(ecarts, 'Les options cochées restent cochées après la création d’un profil', async () => {
      await expect(page.locator('#opt-tirEnMelee')).toBeChecked();
      await expect(page.locator('#opt-resistanceEtats')).toBeChecked();
    });
    await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
    await expect(page.locator('#panneau-jouer')).toBeVisible();
    await commencerRound1(page);
    const ligne = page.locator('#carte-etat .options-actives');
    await controle(ecarts, 'En Jouer, ligne « Options actives » : Tir en mêlée et Résistance aux états, sans Possession ni Marques', async () => {
      await au(page, '#carte-etat .options-actives');
      await expect(ligne).toBeVisible();
      const t = await ligne.innerText();
      if (!/Options actives/.test(t) || !/Tir en mêlée/.test(t) || !/Résistance aux états/i.test(t)) throw new Error(t);
      if (/Possession|Marques/.test(t)) throw new Error(t);
      remarques.push(`Ligne lue en Jouer : « ${t.trim()} ».`);
    });
    await ligne.scrollIntoViewIfNeeded().catch(() => {});
    await ctx.capture(page, 'options-actives');
    remarques.push(`4 onglets et raccourcis 1-4 (hors saisie) ; options à la composition : ${Object.values(libelles).join(' ; ')}, toutes décochées par défaut.`);
  } finally {
    reporterErreurs(ecarts, erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// ---------------------------------------------------------------------------------------------------------------------
// V2-2 · Formulaire de profil : psyker, champ de force, bouclier
// ---------------------------------------------------------------------------------------------------------------------
async function v2_2(ctx) {
  const ecarts = [], remarques = [], erreurs = [];
  const { context, page } = await ouvrir(ctx, '/imperium/', erreurs);
  try {
    await attendrePret(page);
    await (await au(page, '[data-action="nouveau-profil"]')).click();
    const form = page.locator('#form-profil');
    await controle(ecarts, 'Formulaire : catalogue de 91 pouvoirs dans « Pouvoirs du catalogue »', async () => {
      const n = await form.locator('[name=psyker-pouvoirs] option').count();
      if (n !== 91) throw new Error(`${n} pouvoirs`);
    });
    const champs = await form.locator('[name=champForce] option').allInnerTexts();
    const boucliers = await form.locator('[name=bouclier] option').allInnerTexts();
    remarques.push(`Listes du formulaire : champs de force [${champs.filter(t => t !== 'aucun').join(' ; ')}] ; ${boucliers.length - 1} bouclier(s).`);
    await controle(ecarts, 'Formulaire : champs réfracteur et de conversion proposés (Livre de base p. 142)', async () => {
      if (!champs.some(t => /réfracteur/i.test(t)) || !champs.some(t => /conversion/i.test(t))) throw new Error(champs.join(' | '));
    });
    // Page citée par option : celle de la source de l'objet (ex. Icône du Juste, Inquisition Joueur p. 92).
    for (const t of champs.filter(x => x !== 'aucun')) {
      const nom = t.replace(/ \(.*$/, '');
      const source = PROTECTIONS_CATALOGUE.find(p => p.nom === nom)?.source ?? '';
      const page = source.match(/p\. (\d+)/)?.[1];
      if (page && !t.includes(`p. ${page}`)) ecarts.push(`Formulaire, champ de force « ${nom} » : page citée attendue ${source} (Inquisition Joueur p. 92 pour l'Icône du Juste dans le .raw.txt), constaté « ${t} ».`);
    }
    await page.keyboard.press('Escape');
    await form.getByRole('button', { name: /Annuler|Fermer/ }).first().click().catch(() => {});
    // 1. PJ psyker : assermenté, bonus de Seuil Warp 2, trois pouvoirs du catalogue.
    const pouvoirs = ['chatiment', 'psychic-barrier', 'levitation'];
    await creerPj(page, 'Voyant', { psyker: { assermente: true, seuil: 2, pouvoirs } });
    await controle(ecarts, 'PJ psyker créé dans la réserve', async () => { await expect(page.locator('#panneau-preparer tr[data-profil="voyant"]')).toBeVisible(); });
    await ctx.capture(page, 'reserve');
    // 2. PJ à bouclier et champ de conversion.
    await creerPj(page, 'Garde', { champForce: 'conversion', bouclier: true });
    await controle(ecarts, 'PJ protégé créé dans la réserve', async () => { await expect(page.locator('#panneau-preparer tr[data-profil="garde"]')).toBeVisible(); });
    const prep = page.locator('#panneau-preparer');
    await prep.locator('[data-compo="voyant"]').check();
    await prep.locator('[data-compo="garde"]').check();
    await prep.locator('input[data-compo="ganger"]').fill('1');
    await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
    await expect(page.locator('#panneau-jouer')).toBeVisible();
    await commencerRound1(page);
    const voyant = page.locator('#participants tr[data-participant="voyant"]');
    const garde = page.locator('#participants tr[data-participant="garde"]');
    await au(page, '#participants tr[data-participant="voyant"]');
    const tVoyant = await voyant.innerText();
    await au(page, '#participants tr[data-participant="garde"]');
    const tGarde = await garde.innerText();
    remarques.push(`Fiche Jouer du psyker : « ${tVoyant.split('\n').slice(0, 6).join(' / ')} ».`);
    remarques.push(`Fiche Jouer du PJ protégé : « ${tGarde.split('\n').slice(0, 7).join(' / ')} ».`);
    await controle(ecarts, 'Fiche du psyker : « Psyker assermenté · Charge Warp 0/Seuil … » et « Corruption 0/Seuil … »', async () => {
      await expect(voyant).toContainText('Psyker assermenté');
      await expect(voyant).toContainText(/Charge Warp 0\/Seuil \d+/);
      await expect(voyant).toContainText(/Corruption 0\/Seuil \d+/);
    });
    // Seuil Warp : BFM (p. 163) ; talent Psyker assermenté (Sanctioned Psyker, p. 115) = double du BFM.
    const seuil = Number(tVoyant.match(/Charge Warp 0\/Seuil (\d+)/)?.[1]);
    if (Number.isFinite(seuil) && seuil !== 2 * 5 + 2) {
      ecarts.push(`Seuil Warp du PJ assermenté (FM 50, bonus 2) : attendu 12 = 2 × BFM 5 + 2 (talent Sanctioned Psyker, Livre de base p. 115 ; p. 163 « adjusted by certain effects »), constaté ${seuil} : la case « Assermenté » ne double pas le BFM.`);
    }
    await controle(ecarts, 'Fiche du PJ protégé : « Champ de force Champ de conversion (actif) », Bouclier, Corruption / Seuil', async () => {
      await expect(garde).toContainText(/Champ de force Champ de conversion \(actif\)/);
      await expect(garde).toContainText(/Bouclier .+ \d+ \(p\. 141-142\)/);
      await expect(garde).toContainText(/Corruption 0\/Seuil \d+/);
    });
    await au(page, '#participants tr[data-participant="voyant"]');
    await voyant.scrollIntoViewIfNeeded();
    await ctx.capture(page, 'jouer-fiches');
    // Mise en page : le tableau des participants tient dans son panneau (colonne Destin lisible).
    const debord = await page.locator('#participants').evaluate(t => ({ table: Math.round(t.getBoundingClientRect().right), panneau: Math.round(t.parentElement.getBoundingClientRect().right) }));
    if (debord.table > debord.panneau + 2) remarques.push(`Hors nouveautés v2 (aussi en V2-0) : mise en page (1440 px) : le tableau des participants dépasse son panneau (${debord.table} px > ${debord.panneau} px), colonne Destin tronquée (« Relancer le… », « Aucun test écho… »), capture V2-2-jouer-fiches.png.`);
    const technique = (await journal(page)).match(/[^\n]*\b[a-z]+[A-Z][a-zA-Z]+\b[^\n]*/g)?.filter(l => /resoudre|[a-z][A-Z]/.test(l)) ?? [];
    for (const l of technique) remarques.push(`Hors nouveautés v2 (même famille qu’en V2-0) : journal avec identifiant technique affiché au MJ (interface en français attendue) : « ${l.trim()} ».`);
    // « Hors service » : non provoqué ici (Surcharge = V2-5, partie B) ; libellé vérifié dans le code de rendu seulement.
    remarques.push('« Hors service » non provoqué ici (Surcharge jouée en V2-5) : seul « (actif) » est constaté.');
    // RV7 : augmétiques au formulaire (toutes celles du catalogue, par livre) ; un PJ avec l'attache de données
    // noosphérique (Mechanicus Joueur p. 97) se connecte à la Noosphère en Jouer (p. 131).
    await page.keyboard.press('1');
    await (await au(page, '[data-action="nouveau-profil"]')).click();
    await controle(ecarts, 'Formulaire : toutes les augmétiques du catalogue, groupées par livre, anglais en infobulle', async () => {
      const f = page.locator('#form-profil');
      const n = await f.locator('input[name=augmetiques]').count();
      if (n !== 58) throw new Error(`${n} augmétiques proposées`);
      if ((await f.locator('#profil-augmetiques .groupe-augmetiques').count()) < 4) throw new Error('moins de quatre livres');
      const tether = f.locator('input[name=augmetiques][value="lien-de-donnees-noospherique"]');
      await expect(tether).toHaveCount(1);
      await expect(tether.locator('xpath=..')).toHaveAttribute('title', 'Noospheric data-tether');
    });
    const noo = await ouvrir(ctx, '/imperium/', erreurs);
    try {
      await attendrePret(noo.page);
      await (await au(noo.page, '[data-action="nouveau-profil"]')).click();
      const f = noo.page.locator('#form-profil');
      await f.locator('[name=nom]').fill('Technoprêtre');
      for (const [c, v] of Object.entries({ CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 })) await f.locator(`[name="carac-${c}"]`).fill(String(v));
      await f.locator('[name=competences]').fill('Discipline 60');
      await f.locator('[name=resolution]').fill('2');
      await f.locator('input[name=augmetiques][value="lien-de-donnees-noospherique"]').check();
      await f.getByRole('button', { name: 'Créer le profil' }).click();
      await expect(noo.page.locator('#panneau-preparer tr[data-profil="technopretre"]')).toBeVisible();
      await noo.page.locator('[data-compo="technopretre"]').check();
      await noo.page.getByRole('button', { name: 'Composer la rencontre' }).click();
      await commencerRound1(noo.page);
      await au(noo.page, '#carte-action details.domaine[data-domaine="corruption"]');
      await noo.page.locator('#carte-action details.domaine[data-domaine="corruption"]').evaluate(el => { el.open = true; });
      await controle(ecarts, 'Noosphère : PJ avec l’attache de données, plus d’avis « connexion impossible »', async () => {
        await expect(noo.page.locator('#carte-action .action-noosphere')).not.toContainText(/la connexion est impossible/);
      });
      await au(noo.page, '#des-connexion-noosphere input[data-champ-des]');
      await remplirZone(noo.page, noo.page.locator('#des-connexion-noosphere'), 0.1);
      await (await au(noo.page, '#connecter-noosphere')).click();
      await controle(ecarts, 'Noosphère : le PJ se connecte (journal), sans refus « data-tether absent »', async () => {
        const j = await journal(noo.page);
        if (/data-tether absent|attache de données absente/.test(j) || !/connexion (acceptée|rejetée)/.test(j)) throw new Error(j.slice(-200));
      });
    } finally { await noo.context.close(); }
  } finally {
    reporterErreurs(ecarts, erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// ---------------------------------------------------------------------------------------------------------------------
// V2-3 · Bestiaire des six livres
// ---------------------------------------------------------------------------------------------------------------------
// Trois fiches tirées au hasard (tirage du 30/11) et relues dans le .raw.txt : CC CT F E Ag Int Per FM Soc.
const FICHES_LIVRE = [
  { id: 'voidship-captain', page: 'Livre de base p. 338', carac: 'CC 40 · CT 40 · F 30 · E 40 · Ag 50 · Int 50 · Per 50 · FM 40 · Soc 50', armure: '2', resolution: '3', imprimees: '15 blessures, 4 critiques, Initiative 10' },
  { id: 'drukhari-kabalite-warrior', page: 'Livre de base p. 348', carac: 'CC 55 · CT 40 · F 40 · E 30 · Ag 40 · Int 30 · Per 40 · FM 40 · Soc 20', armure: '5', resolution: '2', imprimees: '14 blessures, 1 critique, Initiative 8' },
  { id: 'multi-task-servo-skull', page: 'Inquisition Joueur p. 114', carac: 'CC 15 · CT 25 · F 15 · E 15 · Ag 45 · Int 25 · Per 30 · FM 15 · Soc 15', armure: '1', resolution: null, imprimees: '4 blessures, 1 critique, Initiative 7' }
];

async function v2_3(ctx) {
  const ecarts = [], remarques = [], erreurs = [];
  const { context, page } = await ouvrir(ctx, '/imperium/', erreurs);
  try {
    await attendrePret(page);
    await page.keyboard.press('4');
    const biblio = page.locator('#panneau-bibliotheque');
    await expect(biblio).toBeVisible();
    await ctx.capture(page, 'arbre');
    // 1. Arbre : un dossier par livre à la racine ; compter les profils en descendant chaque dossier.
    const statutRacine = await biblio.locator('.biblio-statut').innerText();
    remarques.push(`Racine : « ${statutRacine} ».`);
    const tuiles = await biblio.locator('.biblio-dossiers button.biblio-dossier').allInnerTexts();
    await controle(ecarts, 'Arbre : six dossiers de livres à la racine', async () => {
      for (const l of LIVRES_BESTIAIRE) if (!tuiles.some(t => t.startsWith(l))) throw new Error(`dossier « ${l} » absent : ${tuiles.join(' | ')}`);
    });
    // Comptage réel des lignes affichées en parcourant l'arbre (feuilles).
    const vus = new Set();
    async function parcourir(dossierId, profondeur = 0) {
      if (profondeur > 6) return;
      if (dossierId) await biblio.locator(`button.biblio-dossier[data-dossier="${dossierId}"]`).first().click();
      const lignes = await biblio.locator('li.biblio-profil').evaluateAll(els => els.map(e => e.dataset.profil));
      lignes.forEach(l => vus.add(l));
      const sous = await biblio.locator('.biblio-dossiers button.biblio-dossier').evaluateAll(els => els.map(e => e.dataset.dossier));
      for (const s of sous) {
        await parcourir(s, profondeur + 1);
        // retour au dossier parent par le fil d'Ariane
        const lien = biblio.locator(`.biblio-ariane button[data-dossier="${dossierId ?? ''}"]`);
        await lien.click();
      }
    }
    await parcourir(null);
    await controle(ecarts, 'Arbre parcouru dossier par dossier : 119 profils distincts affichés', async () => {
      if (vus.size !== 119) throw new Error(`${vus.size} profils vus dans l’arbre`);
    });
    // Filtre par livre : somme des six livres = 119, et chaque compte = lignes réellement affichées.
    let somme = 0;
    const parLivre = [];
    for (const l of LIVRES_BESTIAIRE) {
      await biblio.locator('[data-biblio-livre]').selectOption(l);
      await expect(biblio.locator('[data-biblio-livre]')).toHaveValue(l);
      const n = await biblio.locator('li.biblio-profil').count();
      const statut = await biblio.locator('.biblio-statut').innerText();
      parLivre.push(`${l} ${n}`);
      somme += n;
      await controle(ecarts, `Filtre livre « ${l} » : statut = lignes affichées`, async () => {
        if (!statut.startsWith(`${n} profil`)) throw new Error(`${n} lignes, statut « ${statut} »`);
      });
    }
    await controle(ecarts, 'Filtre livre : 119 profils au total sur les six livres', async () => { if (somme !== 119) throw new Error(`${somme} (${parLivre.join(', ')})`); });
    remarques.push(`Profils affichés par livre : ${parLivre.join(', ')} (total ${somme}).`);
    // Filtre par rôle (tous livres) : Troupe + Élite + Chef = 119.
    await biblio.locator('[data-biblio-livre]').selectOption('');
    let sommeRole = 0; const parRole = [];
    for (const r of ['troupe', 'elite', 'chef']) {
      await biblio.locator('[data-biblio-role]').selectOption(r);
      const n = await biblio.locator('li.biblio-profil').count();
      parRole.push(`${r} ${n}`); sommeRole += n;
    }
    await controle(ecarts, 'Filtre rôle : Troupe + Élite + Chef = 119', async () => { if (sommeRole !== 119) throw new Error(`${sommeRole} (${parRole.join(', ')})`); });
    // Rôle + livre combinés.
    await biblio.locator('[data-biblio-livre]').selectOption('Mechanicus MJ');
    await biblio.locator('[data-biblio-role]').selectOption('chef');
    const chefsMeca = await biblio.locator('li.biblio-profil strong').allInnerTexts();
    remarques.push(`Filtres combinés Mechanicus MJ + Chef : ${chefsMeca.join(', ')}.`);
    await biblio.locator('[data-biblio-role]').selectOption('');
    await biblio.locator('[data-biblio-livre]').selectOption('');
    // Filtre texte : nom français et nom anglais.
    for (const [texte, id] of [['vaisseau du vide', 'voidship-captain'], ['Daemonhost', 'hote-de-demon'], ['tzeentch', 'disque-de-tzeentch']]) {
      await biblio.locator('[data-biblio-texte]').fill(texte);
      await biblio.locator('[data-biblio-texte]').press('Tab');
      await controle(ecarts, `Recherche « ${texte} » : le profil ${id} est trouvé`, async () => { await expect(biblio.locator(`li.biblio-profil[data-profil="${id}"]`)).toHaveCount(1); });
    }
    await biblio.locator('[data-biblio-texte]').fill('');
    await biblio.locator('[data-biblio-texte]').press('Tab');
    // Noms français, anglais en infobulle (attribut title) sur toutes les lignes.
    await biblio.locator('[data-biblio-livre]').selectOption('Livre de base');
    await biblio.locator('[data-biblio-livre]').selectOption('');
    await biblio.locator('[data-biblio-texte]').fill('a');
    await biblio.locator('[data-biblio-texte]').press('Tab');
    const noms = [];
    for (const l of LIVRES_BESTIAIRE) {
      await biblio.locator('[data-biblio-livre]').selectOption(l);
      noms.push(...await biblio.locator('li.biblio-profil .biblio-titre strong').evaluateAll(els => els.map(e => ({ fr: e.textContent, en: e.getAttribute('title') }))));
    }
    await biblio.locator('[data-biblio-livre]').selectOption('');
    await biblio.locator('[data-biblio-texte]').fill('');
    await biblio.locator('[data-biblio-texte]').press('Tab');
    const sansTitre = noms.filter(n => !n.en);
    const identiques = noms.filter(n => n.en && n.fr === n.en).map(n => n.fr);
    await controle(ecarts, 'Infobulle anglaise (title) sur chaque nom de profil', async () => { if (sansTitre.length) throw new Error(sansTitre.map(n => n.fr).join(', ')); });
    remarques.push(`${identiques.length} noms identiques en français et en anglais (manque connu en partie) : ${identiques.join(', ')}.`);
    // 2. Fiches : trois au hasard confrontées au livre (.raw.txt), plus une note de coquille (Mandrake, IGG p. 157).
    for (const f of FICHES_LIVRE) {
      await biblio.locator('[data-biblio-texte]').fill(BESTIAIRE_CATALOGUE.find(p => p.id === f.id).nom);
      await biblio.locator('[data-biblio-texte]').press('Tab');
      await biblio.locator(`[data-action="biblio-fiche"][data-profil="${f.id}"]`).click();
      const fiche = biblio.locator(`fieldset.biblio-fiche[data-profil="${f.id}"]`);
      await expect(fiche).toBeVisible();
      const t = await fiche.innerText();
      await controle(ecarts, `Fiche ${f.id} : page citée « ${f.page} »`, async () => { if (!t.includes(f.page)) throw new Error(t.split('\n')[1]); });
      await controle(ecarts, `Fiche ${f.id} : caractéristiques du livre (${f.page}) « ${f.carac} »`, async () => { if (!t.includes(f.carac)) throw new Error(t.match(/Caractéristiques : (.*)/)?.[1]); });
      await controle(ecarts, `Fiche ${f.id} : armure ${f.armure} (${f.page})`, async () => { if (!new RegExp(`Armure : ${f.armure}\\b`).test(t)) throw new Error(t.match(/Armure : (.*)/)?.[1]); });
      if (f.resolution) await controle(ecarts, `Fiche ${f.id} : Résolution ${f.resolution} (${f.page})`, async () => { if (!t.includes(`Résolution : ${f.resolution}`)) throw new Error(t.match(/Résolution : (.*)/)?.[1]); });
      const ligneImprimees = t.match(/Blessures \/ critiques \/ initiative imprimées : (.*)/)?.[1] ?? '';
      if (/formule/.test(ligneImprimees)) remarques.push(`Fiche ${f.id} : « Blessures / critiques / initiative imprimées : ${ligneImprimees} » au lieu des valeurs imprimées (${f.imprimees}, ${f.page}).`);
      const attaques = t.match(/Attaques du profil : (.*)/)?.[1] ?? '';
      const ids = [...attaques.matchAll(/(?:^|; )([a-z0-9]+(?:-[a-z0-9]+)*) \(/g)].map(m => m[1]);
      if (ids.length) ecarts.push(`Fiche ${f.id} : « Attaques du profil » affiche des identifiants techniques au lieu des noms français (${ids.join(', ')}) ; interface en français attendue.`);
      if (/kind :/.test(t)) ecarts.push(`Fiche ${f.id} : libellé anglais « Rôle / camp / kind » ; interface en français attendue.`);
      const tech = t.match(/`[^`]+`/g);
      if (tech) ecarts.push(`Fiche ${f.id} : noms de champs techniques dans les Notes (${tech.join(', ')}).`);
      await fiche.scrollIntoViewIfNeeded();
      if (f === FICHES_LIVRE[0]) await ctx.capture(page, 'fiche-capitaine');
    }
    await biblio.locator('[data-biblio-texte]').fill('Mandrake');
    await biblio.locator('[data-biblio-texte]').press('Tab');
    await biblio.locator('[data-action="biblio-fiche"][data-profil="mandrake"]').click();
    const ficheM = biblio.locator('fieldset.biblio-fiche[data-profil="mandrake"]');
    await controle(ecarts, 'Fiche Mandrake : note de coquille visible (IGG p. 157, Druhkari / Baleblast)', async () => {
      await expect(ficheM.locator('.note-coquille')).toContainText(/coquille du livre.*Druhkari/s);
      await expect(ficheM).toContainText('Inquisition MJ p. 157');
    });
    await ficheM.scrollIntoViewIfNeeded();
    await ctx.capture(page, 'fiche-coquille');
    // 3. Onglets du catalogue : nombre affiché = lignes = données (complets), noms FR avec infobulle, économie sans calcul.
    const attendus = {
      Armurerie: Object.keys(ARMES_CATALOGUE).length, Protections: PROTECTIONS_CATALOGUE.length,
      'Pouvoirs psychiques': POUVOIRS_CATALOGUE.length, 'Véhicules': VEHICULES_CATALOGUE.length,
      Munitions: MUNITIONS_CATALOGUE.length, 'Mods d’armes': MODS_CATALOGUE.length, 'Talents (sans XP)': TALENTS_CATALOGUE.length
    };
    const comptes = [];
    for (const [onglet, n] of Object.entries(attendus)) {
      await biblio.locator('.biblio-onglets button', { hasText: onglet }).click();
      await expect(biblio.locator('.biblio-onglets button.actif')).toHaveText(onglet);
      await controle(ecarts, `Onglet ${onglet} : l’écran reste la Bibliothèque`, async () => { await expect(biblio).toBeVisible(); });
      const liste = biblio.locator('section .biblio-liste').first();
      const lignes = await liste.locator('> li').count();
      const statut = await biblio.locator('section .biblio-statut').first().innerText();
      comptes.push(`${onglet} ${lignes}`);
      await controle(ecarts, `Onglet ${onglet} : ${n} entrées des données toutes affichées`, async () => { if (lignes !== n || !statut.startsWith(String(n))) throw new Error(`${lignes} lignes, statut « ${statut} »`); });
      const sansInfobulle = await liste.locator('.biblio-titre strong:not([title]), .biblio-titre strong[title=""]').allInnerTexts();
      if (sansInfobulle.length) ecarts.push(`Onglet ${onglet} : nom anglais en infobulle attendu sur chaque entrée, absent pour ${sansInfobulle.join(', ')}.`);
      if (onglet === 'Armurerie') {
        const eco = await liste.locator('.biblio-economie').allInnerTexts();
        await controle(ecarts, 'Armurerie : économie affichée (Coût en solars, Disponibilité), sans calcul', async () => {
          if (!eco.some(e => /Coût : [\d\s.,]+ solars/.test(e)) || !eco.some(e => /Disponibilité :/.test(e))) throw new Error('aucun coût / disponibilité');
        });
        await ctx.capture(page, 'armurerie');
      }
      if (onglet === 'Talents (sans XP)') {
        const t = await biblio.locator('section.biblio-talents').innerText();
        await controle(ecarts, 'Talents : aucune mention d’XP à dépenser', async () => { if (/\b\d+\s*XP\b/.test(t)) throw new Error('coût en XP affiché'); });
      }
    }
    remarques.push(`Onglets du catalogue (lignes affichées) : ${comptes.join(', ')}.`);
  } finally {
    reporterErreurs(ecarts, erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

// ---------------------------------------------------------------------------------------------------------------------
// V2-4 · Ajouter à la rencontre et renforts
// ---------------------------------------------------------------------------------------------------------------------
async function rangsAffiches(page) {
  return page.locator('#participants tbody tr').evaluateAll(trs => trs.map(tr => `${tr.cells[0].textContent.trim()}:${tr.dataset.participant}`));
}

async function v2_4(ctx) {
  const ecarts = [], remarques = [], erreurs = [];
  const { context, page } = await ouvrir(ctx, '/imperium/', erreurs);
  try {
    await attendrePret(page);
    const biblio = page.locator('#panneau-bibliotheque');
    const prep = page.locator('#panneau-preparer');
    const chercher = async texte => { await biblio.locator('[data-biblio-texte]').fill(texte); await biblio.locator('[data-biblio-texte]').press('Tab'); };
    // 1. Hors rencontre : Tech-prêtre × 2 -> composition (onglet Préparer).
    await page.keyboard.press('4');
    await chercher('Tech-prêtre');
    await biblio.locator('[data-biblio-n-profil="tech-priest"]').fill('2');
    await biblio.locator('[data-action="ajouter-rencontre"][data-profil="tech-priest"]').click();
    await controle(ecarts, 'Hors rencontre : message « ajouté à la composition », retour à Préparer, Tech-prêtre × 2 composé', async () => {
      await expect(page.locator('#message')).toContainText('ajouté à la composition');
      await expect(prep).toBeVisible();
      await expect(prep.locator('tr[data-profil="tech-priest"]')).toHaveCount(1);
      await expect(prep.locator('input[data-compo="tech-priest"]')).toHaveValue('2');
    });
    await ctx.capture(page, 'composition');
    // PJ « Mandrake » créé au formulaire : seul chemin d'interface vers un PJ présent dans la Bibliothèque (même identifiant).
    await creerPj(page, 'Acolyte');
    await creerPj(page, 'Mandrake');
    await expect(prep.locator('tr[data-profil="mandrake"]')).toBeVisible();
    await prep.locator('input[data-compo="tech-priest"]').fill('0');
    await prep.locator('[data-compo="acolyte"]').check();
    await prep.locator('[data-compo="mandrake"]').check();
    await prep.locator('input[data-compo="ganger"]').fill('1');
    // Une 2e Zone (« Abri ») pour contrôler la Zone d'arrivée des renforts (RV1).
    await prep.getByRole('button', { name: 'Ajouter une zone' }).click();
    const zone2 = prep.locator('[data-zone-nom="zone-2"]');
    await zone2.fill('Abri');
    await zone2.press('Tab');
    await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
    await expect(page.locator('#panneau-jouer')).toBeVisible();
    await commencerRound1(page);
    const ordre0 = await rangsAffiches(page);
    const acteur0 = (await page.locator('#action h3').innerText()).trim();
    remarques.push(`Round 1 avant renfort : ${ordre0.join(', ')} ; ${acteur0}.`);
    // 2a. Renfort à Initiative 16 (Démonette, Livre de base p. 352) : rang déjà dépassé -> round suivant.
    await page.keyboard.press('4');
    await chercher('Démonette');
    await biblio.locator('[data-action="ajouter-rencontre"][data-profil="demonette"]').click();
    await controle(ecarts, 'En rencontre : message « Renfort … rejoint la rencontre (round 1) »', async () => { await expect(page.locator('#message')).toContainText(/Renfort : « Démonette » × 1 rejoint la rencontre \(round 1\)/); });
    await page.keyboard.press('2');
    const ordre1 = await rangsAffiches(page);
    await controle(ecarts, 'Démonette (Init 16, p. 352) : rang 1 de la piste, l’acteur courant ne change pas', async () => {
      if (!ordre1[0]?.endsWith(':demonette')) throw new Error(ordre1.join(', '));
      await expect(page.locator('#action h3')).toHaveText(acteur0);
    });
    await controle(ecarts, 'Renfort sans choix de zone : Zone d’arrivée par défaut = première Zone (« Zone 1 »)', async () => {
      await expect(page.locator('#participants tr[data-participant="demonette"] select[data-zone-p] option:checked')).toHaveText('Zone 1');
    });
    // 2b. Renfort à Initiative 3 (Serviteur, Per 10 Ag 20, p. 323 ; Init = BPer + BAg, p. 88) : agit ce round, en dernier.
    await page.keyboard.press('4');
    await chercher('Serviteur');
    // RV1 : la liste « Zone d'arrivée » accompagne « Ajouter à la rencontre (N) » ; on choisit la 2e Zone.
    await controle(ecarts, 'Bibliothèque en rencontre : liste « Zone d’arrivée » proposée avec les Zones de la rencontre', async () => {
      const sel = biblio.locator('[data-biblio-zone-arrivee="servitor"]');
      await expect(sel).toHaveCount(1);
      await expect(sel.locator('option:checked')).toHaveText('Zone 1');
      await expect(sel.locator('option')).toHaveText(['Zone 1', 'Abri']);
    });
    await biblio.locator('[data-biblio-zone-arrivee="servitor"]').selectOption('zone-2');
    await biblio.locator('[data-action="ajouter-rencontre"][data-profil="servitor"]').click();
    await page.keyboard.press('2');
    const ordre2 = await rangsAffiches(page);
    remarques.push(`Après renforts : ${ordre2.join(', ')}.`);
    await controle(ecarts, 'Serviteur (Init 3) : dernier rang de la piste', async () => { if (!ordre2.at(-1)?.endsWith(':servitor')) throw new Error(ordre2.join(', ')); });
    await controle(ecarts, 'Renfort avec la 2e Zone choisie (« Abri ») : le Serviteur arrive dans « Abri »', async () => {
      await expect(page.locator('#participants tr[data-participant="servitor"] select[data-zone-p] option:checked')).toHaveText('Abri');
    });
    await ctx.capture(page, 'renforts');
    // Dérouler le round : le Serviteur joue au round 1 après les autres, la Démonette ouvre le round 2.
    const tours = [];
    for (let i = 0; i < 8; i++) {
      const round = (await page.locator('#round').innerText()).trim();
      const h3 = (await page.locator('#action h3').innerText()).trim();
      tours.push(`${round} ${h3.replace('Au tour de ', '')}`);
      if (round === 'Round 2') break;
      await page.locator('#fin-tour').click();
      for (let k = 0; k < 4 && await page.locator('[data-egalite-init]').count(); k++) { await page.locator('[data-egalite-init]').first().click(); await page.waitForTimeout(150); }
      // passage de tour bloqué par une case à remplir (état, etc.) : remplir et repasser
      if (await page.locator('#des-tour input[data-champ-des]').count()) { await remplirZone(page, page.locator('#des-tour')); await page.locator('#fin-tour').click(); }
    }
    remarques.push(`Déroulé : ${tours.join(' -> ')}.`);
    await controle(ecarts, 'Le Serviteur agit au round 1 (après l’acteur courant), la Démonette pas avant le round 2', async () => {
      const r1 = tours.filter(t => t.startsWith('Round 1'));
      if (!r1.some(t => /Serviteur/.test(t))) throw new Error(tours.join(' -> '));
      if (r1.some(t => /Démonette/.test(t))) throw new Error(tours.join(' -> '));
      if (!/Démonette/.test(tours.at(-1)) || !tours.at(-1).startsWith('Round 2')) throw new Error(tours.join(' -> '));
    });
    await controle(ecarts, 'Journal : « entre en renfort au round 1 (rang d’Initiative, p. 198) »', async () => { if (!/entre en renfort au round 1/.test(await journal(page))) throw new Error('ligne absente'); });
    // 3. PJ déjà en jeu : refusé.
    const nAvant = await page.locator('#participants tbody tr').count();
    await page.keyboard.press('4');
    await chercher('Mandrake');
    await controle(ecarts, 'Bibliothèque : la ligne Mandrake signale « déjà en réserve »', async () => { await expect(biblio.locator('li.biblio-profil[data-profil="mandrake"]')).toContainText('déjà en réserve'); });
    await biblio.locator('[data-action="ajouter-rencontre"][data-profil="mandrake"]').click();
    await controle(ecarts, 'PJ déjà en jeu : refus « ne peut figurer qu’une fois », aucun participant ajouté', async () => {
      await expect(page.locator('#message')).toContainText(/Impossible : Mandrake ne peut figurer qu’une fois/);
      await page.keyboard.press('2');
      await expect(page.locator('#participants tbody tr')).toHaveCount(nAvant);
    });
    await ctx.capture(page, 'refus-pj');
    remarques.push('Refus du PJ joué par homonymie : PJ « Mandrake » créé au formulaire (id mandrake = profil Inquisition MJ p. 157) ; la Bibliothèque ne liste aucun PJ autrement.');
  } finally {
    reporterErreurs(ecarts, erreurs);
    await context.close();
  }
  return { ecarts, remarques };
}

export const points = [
  { id: 'V2-0', titre: 'Warhammer, Cthulhu et Imperium v1 inchangés', fn: v2_0 },
  { id: 'V2-1', titre: 'Onglets et options de règles', fn: v2_1 },
  { id: 'V2-2', titre: 'Formulaire de profil : psyker, champ de force, bouclier', fn: v2_2 },
  { id: 'V2-3', titre: 'Bestiaire des six livres', fn: v2_3 },
  { id: 'V2-4', titre: 'Ajouter à la rencontre et renforts', fn: v2_4 }
];
