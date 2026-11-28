// Parcours navigateur du socle de l'extension Imperium (lot I32a) : une fonction par domaine (onglet),
// chacune dans son propre contexte de navigateur — Préparer (onglets 1-4 et raccourcis, formulaire de
// profil psyker / champ de force / bouclier, 4 options de règles, composition), Jouer (4 domaines de la
// rencontre en <details>, ligne « Options actives », affichage psyker/protections, refus sur case vide
// puis jet saisi), Campagne (journal de campagne, refus sur case vide puis activité, Patron pré-tiré),
// Bibliothèque (onglets internes sans plantage, filtres, « Ajouter (N) » hors rencontre = composition,
// renfort en rencontre via ajouterRenfort ; les 4 profils du parcours ajoutés par la Bibliothèque).
// À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

const attendrePret = page => expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
const journal = page => page.locator('#journal').innerText();
const boutonLancer = champ => champ.locator('xpath=./following-sibling::button[1]');
const amorcerJet = (page, v) => page.evaluate(val => { window.__jet = val; Math.random = () => (window.__jet ?? 0.5); }, v);

async function nouveauContexte(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push('console: ' + m.text()); });
  await page.goto(`${origin}/imperium/`);
  await attendrePret(page);
  return { context, page, erreurs };
}

/** Crée un PJ psyker protégé au formulaire (p. 334 pour les valeurs de base, bloc psyker p. 161-166, protections p. 141-142). */
async function creerPjPsyker(page) {
  await page.keyboard.press('1');
  await expect(page.locator('#panneau-preparer')).toBeVisible();
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await expect(form).toBeVisible();
  await form.locator('[name=nom]').fill('Acolyte');
  const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 50, Soc: 40 }; // p. 334
  for (const [nom, valeur] of Object.entries(carac)) await form.locator(`[name="carac-${nom}"]`).fill(String(valeur));
  await form.locator('[name=competences]').fill('Mêlée (Une main) 50\nTir (Pistolet) 50\nVigilance 50');
  await form.locator('[name=armure]').fill('2');
  await form.locator('[name=resolution]').fill('2');
  for (const id of ['epee', 'pistolet-laser']) await form.locator(`[name=armes][value="${id}"]`).check();
  // Bloc psyker (I32a) : assermenté, bonus de Seuil Warp, pouvoirs du catalogue.
  await form.locator('[name=psyker]').check();
  await form.locator('[name=psyker-assermente]').check();
  await form.locator('[name=psyker-seuil]').fill('2');
  const pouvoir = await form.locator('[name=psyker-pouvoirs] option').first().getAttribute('value');
  await form.locator('[name=psyker-pouvoirs]').selectOption(pouvoir);
  // Champ de force et bouclier du catalogue (I32a, p. 141-142).
  const champForce = await form.locator('[name=champForce] option[value]:not([value=""])').first().getAttribute('value');
  await form.locator('[name=champForce]').selectOption(champForce);
  const bouclier = await form.locator('[name=bouclier] option[value]:not([value=""])').first().getAttribute('value');
  await form.locator('[name=bouclier]').selectOption(bouclier);
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await expect(page.locator('#panneau-preparer tr[data-profil="acolyte"]')).toBeVisible();
}

/** Compose Acolyte (PJ) + 1 Ganger et démarre le round 1 ; résout l'éventuelle égalité d'Initiative (p. 198). */
async function composerEtCommencer(page) {
  const prep = page.locator('#panneau-preparer');
  await prep.locator('[data-compo="acolyte"]').check();
  await prep.locator('input[data-compo="ganger"]').fill('1');
  await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(page.locator('#panneau-jouer')).toBeVisible();
  await page.getByRole('button', { name: 'Commencer le round 1' }).click();
  await expect(page.locator('#round')).toHaveText('Round 1');
  for (let i = 0; i < 4 && await page.locator('[data-egalite-init]').count(); i++) {
    await page.locator('[data-egalite-init]').first().click();
    await page.waitForTimeout(150);
  }
  await expect(page.locator('#action h3')).toContainText('Au tour de');
}

// --- Domaine Préparer ------------------------------------------------------------------------------------------------
async function preparer(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  // 4 onglets, chacun son panneau.
  for (const o of ['preparer', 'jouer', 'campagne', 'bibliotheque']) {
    await page.locator(`#onglet-${o}`).click();
    await expect(page.locator(`#panneau-${o}`)).toBeVisible();
  }
  // Raccourcis 1-4 hors saisie.
  await page.keyboard.press('4');
  await expect(page.locator('#panneau-bibliotheque')).toBeVisible();
  await page.keyboard.press('1');
  await expect(page.locator('#panneau-preparer')).toBeVisible();
  // Hors saisie : la touche 3 dans un champ ne change pas d'onglet.
  await page.locator('#superiorite-initiale').click();
  await page.keyboard.press('3');
  await expect(page.locator('#panneau-preparer')).toBeVisible();
  // Formulaire de profil : psyker, champ de force, bouclier.
  await creerPjPsyker(page);
  // 4 options de règles, éteintes par défaut (p. 314, IGG p. 50/79-83).
  for (const cle of ['tirEnMelee', 'resistanceEtats', 'possessionDemoniaque', 'marquesPhysiquesChaos']) {
    await expect(page.locator(`#opt-${cle}`)).toHaveCount(1);
    await expect(page.locator(`#opt-${cle}`)).not.toBeChecked();
  }
  await page.locator('#opt-tirEnMelee').check();
  await page.locator('#opt-resistanceEtats').check();
  await composerEtCommencer(page);
  // Ligne « Options actives » en lecture seule dans #carte-etat : les 2 cochées transmises en optionsRegles.
  const ligne = await page.locator('#carte-etat .options-actives').innerText();
  assert.match(ligne, /Tir en mêlée/);
  assert.match(ligne, /Résistance aux états/);
  assert.doesNotMatch(ligne, /Possession/);
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

// --- Domaine Jouer ----------------------------------------------------------------------------------------------------
async function jouer(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  await creerPjPsyker(page);
  await composerEtCommencer(page);
  // Fiche du PJ psyker : Charge Warp / Seuil, Corruption / Seuil, champ de force, bouclier.
  const ligne = page.locator('#participants tr[data-participant="acolyte"]');
  await expect(ligne).toContainText('Psyker assermenté');
  await expect(ligne).toContainText(/Charge Warp 0\/Seuil/);
  await expect(ligne).toContainText(/Corruption 0\/Seuil/);
  await expect(ligne).toContainText('Champ de force');
  await expect(ligne).toContainText('Bouclier');
  // Les 4 panneaux de domaine de la rencontre, sous #carte-action, chacun dans un <details>.
  const domaines = page.locator('#carte-action .domaines > details.domaine');
  assert.equal(await domaines.count(), 4, '4 domaines en <details> sous #carte-action');
  for (const d of await domaines.all()) await d.locator('> summary').click();
  await expect(page.locator('#carte-action .domaines > details.domaine[open]')).toHaveCount(4);
  // Refus sur case vide (une fois pour l'onglet) : aucun jet, état et journal inchangés.
  const cases = page.locator('#des-melee input[data-champ-des]');
  assert.ok(await cases.count() > 0, 'cases de la zone mêlée');
  const j0 = await journal(page);
  await page.locator('#attaquer').click();
  await expect(page.locator('#message')).toContainText(/aucune valeur saisie/);
  await expect(cases.nth(0)).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j0, 'case vide : aucune ligne au journal');
  // Jet saisi aux boutons « Lancer », puis attaque jouée.
  for (let i = 0; i < await cases.count(); i++) {
    await amorcerJet(page, 0.5); // d100 -> 50
    await boutonLancer(cases.nth(i)).click();
    await expect(cases.nth(i)).toHaveValue('51');
  }
  await page.locator('#attaquer').click();
  assert.notEqual(await journal(page), j0, 'attaque jouée après saisie des dés');
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

// --- Domaine Campagne -------------------------------------------------------------------------------------------------
async function campagne(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  await page.keyboard.press('3'); // raccourci 3 : onglet Campagne
  await expect(page.locator('#panneau-campagne')).toBeVisible();
  // Journal de campagne affiché (vide au départ).
  await expect(page.locator('#panneau-campagne')).toContainText('Aucune entrée');
  // Zone de dés de l'activité entre missions, sondée par sondeCampagne.
  const zone = page.locator('#des-activite');
  await expect(zone).toHaveAttribute('data-zone-des', 'activite');
  const cases = page.locator('#des-activite input[data-champ-des]');
  assert.ok(await cases.count() > 0, 'cases de la zone activité');
  // Refus sur case vide (une fois pour l'onglet).
  await page.locator('#lancer-activite').click();
  await expect(page.locator('#message')).toContainText(/aucune valeur saisie/);
  await expect(cases.nth(0)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#panneau-campagne')).toContainText('Aucune entrée');
  // Jet saisi au bouton « Lancer », puis activité jouée : une entrée au journal de campagne.
  await amorcerJet(page, 0.5); // d100 -> 50
  await boutonLancer(cases.nth(0)).click();
  await expect(cases.nth(0)).toHaveValue('51');
  await page.locator('#lancer-activite').click();
  await expect(page.locator('#journal-campagne li')).toHaveCount(1);
  await expect(page.locator('#journal-campagne')).toContainText('Activité entre missions');
  // Action sans dé : Patron pré-tiré (MRG p. 123-124), sans passer par la rencontre.
  await page.locator('[data-action="patron-predefini"]').click();
  await expect(page.locator('#journal-campagne')).toContainText('Patron défini');
  await expect(page.locator('.patron-nom')).toBeVisible();
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

// --- Domaine Bibliothèque ---------------------------------------------------------------------------------------------
const PROFILS_PARCOURS = [
  ['primaris-psyker', 'primaris'],   // Core p. 321
  ['tech-priest', 'tech-priest'],    // Core p. 324
  ['skitarii-vanguard', 'vanguard'], // PL p. 151
  ['serberys-cybercanid', 'serberys'] // PL p. 118
];

async function bibliotheque(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  await page.keyboard.press('4'); // raccourci 4 : onglet Bibliothèque
  await expect(page.locator('#panneau-bibliotheque')).toBeVisible();
  const biblio = page.locator('#panneau-bibliotheque');
  // Onglets internes de la Bibliothèque : cliquables sans plantage et sans changer d'écran (bogue data-onglet).
  const onglets = biblio.locator('.biblio-onglets button');
  assert.ok(await onglets.count() >= 8, 'au moins 8 onglets de bibliothèque');
  for (const b of await onglets.all()) { await b.click(); await expect(biblio).toBeVisible(); }
  await biblio.locator('.biblio-onglets button', { hasText: 'Bestiaire' }).click();
  // Les 4 profils du parcours, ajoutés par la Bibliothèque hors rencontre (composition, onglet Préparer).
  for (const [profilId, recherche] of PROFILS_PARCOURS) {
    await biblio.locator('[data-biblio-texte]').fill(recherche);
    await biblio.locator('[data-biblio-texte]').press('Tab');
    const ligne = biblio.locator(`li.biblio-profil[data-profil="${profilId}"]`);
    await expect(ligne).toHaveCount(1);
    await biblio.locator(`[data-biblio-n-profil="${profilId}"]`).fill('1');
    await biblio.locator(`[data-action="ajouter-rencontre"][data-profil="${profilId}"]`).click();
    await expect(page.locator('#message')).toContainText('ajouté à la composition');
    await expect(page.locator('#panneau-preparer')).toBeVisible(); // retour à la composition
    await page.keyboard.press('4');
    await expect(page.locator('#panneau-bibliotheque')).toBeVisible();
  }
  // Les 4 profils sont copiés en réserve et cochés dans la composition.
  const prep = page.locator('#panneau-preparer');
  await page.keyboard.press('1');
  for (const [profilId] of PROFILS_PARCOURS) {
    await expect(prep.locator(`tr[data-profil="${profilId}"]`)).toHaveCount(1);
    await expect(prep.locator(`[data-compo="${profilId}"]`)).toHaveValue('1');
  }
  // Copie en réserve explicite.
  await page.keyboard.press('4');
  await biblio.locator('[data-biblio-texte]').fill('alpha');
  await biblio.locator('[data-biblio-texte]').press('Tab');
  await biblio.locator('[data-action="copier-reserve"][data-profil="skitarii-vanguard-alpha"]').click();
  await expect(page.locator('#message')).toContainText('copié dans la réserve');
  // Rencontre en cours : « Ajouter (N) » devient un RENFORT (décision MJ 28/11, comme Warhammer C27).
  await creerPjPsyker(page);
  await composerEtCommencer(page);
  await page.keyboard.press('4');
  await biblio.locator('[data-biblio-texte]').fill('vanguard');
  await biblio.locator('[data-biblio-texte]').press('Tab');
  await biblio.locator('[data-biblio-n-profil="skitarii-vanguard"]').fill('2');
  await biblio.locator('[data-action="ajouter-rencontre"][data-profil="skitarii-vanguard"]').click();
  await expect(page.locator('#message')).toContainText(/[Rr]enfort/);
  await page.keyboard.press('2');
  // 1 exemplaire déjà composé + 2 renforts = 3 lignes Skitarii Vanguard, et le journal dit « renfort ».
  await expect(page.locator('#participants tr[data-participant^="skitarii-vanguard"]')).toHaveCount(3);
  assert.match(await journal(page), /renfort/);
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

async function main() {
  const debut = Date.now();
  const { server, origin, port } = await startStaticServer({ root });
  const browser = await launchBrowser();
  const resultats = [];
  try {
    const domaines = [
      ['Préparer : 4 onglets, raccourcis 1-4, formulaire psyker/protections, options, composition', preparer],
      ['Jouer : domaines en détails, Options actives, fiche psyker, refus sur case vide puis jet', jouer],
      ['Campagne : journal, refus sur case vide puis activité, Patron pré-tiré', campagne],
      ['Bibliothèque : onglets sans plantage, filtres, copie, ajouter (N) puis renfort, 4 profils du parcours', bibliotheque]
    ];
    for (const [nom, fn] of domaines) {
      try { await fn(browser, origin, port); resultats.push(`PASS — ${nom}`); }
      catch (erreur) { resultats.push(`FAIL — ${nom}: ${erreur.stack ?? erreur.message}`); }
    }
  } finally {
    await browser.close();
    server.close();
  }
  resultats.forEach(r => console.log(r));
  console.log(`durée totale : ${((Date.now() - debut) / 1000).toFixed(1)} s`);
  if (resultats.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
}

main().catch(erreur => { console.error(`✖ imperium-extension — ${erreur.message}`); process.exitCode = 1; });
