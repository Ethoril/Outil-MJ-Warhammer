// Parcours navigateur du socle de l'extension Imperium (lot I32a) : une fonction par domaine (onglet),
// chacune dans son propre contexte de navigateur — Préparer (onglets 1-4 et raccourcis, formulaire de
// profil psyker / champ de force / bouclier, 4 options de règles, composition), Jouer (4 domaines de la
// rencontre en <details>, ligne « Options actives », affichage psyker/protections, refus sur case vide
// puis jet saisi), Campagne (journal de campagne, refus sur case vide puis activité, Patron pré-tiré),
// Bibliothèque (onglets internes sans plantage, filtres, « Ajouter (N) » hors rencontre = composition,
// renfort en rencontre via ajouterRenfort ; les 4 profils du parcours ajoutés par la Bibliothèque).
// Psychique et Véhicules/montures (I32b) : parcours primaris (manifeste/Pousse/soutient/abjure/purge/Périls,
// refus sur case vide), Serberys monté puis démonté, cargo-hauler -1/-2 (attaque, critique, action MRG).
// Hors ligne (I32d) : setOffline(true) puis rechargement, les 4 onglets servis par le précache du service worker.
// À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { au } from './helpers/ecran-jeu.mjs';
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

/** Remplit toutes les cases vides d'une zone de dés via leurs boutons « Lancer » (re-sondage inclus). */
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

/** Ouvre le <details> d'un domaine de la rencontre (re-rendu ferme les détails à chaque action). */
async function ouvrirDomaine(page, nom) {
  await au(page, `#carte-action details.domaine[data-domaine="${nom}"]`);
  await page.locator(`#carte-action details.domaine[data-domaine="${nom}"]`).evaluate(el => { el.open = true; });
}

/** Ajoute un profil du catalogue par la Bibliothèque (hors rencontre = composition, p. 225-226/321). */
async function ajouterProfilBiblio(page, recherche, profilId) {
  await page.keyboard.press('4');
  await expect(page.locator('#panneau-bibliotheque')).toBeVisible();
  const biblio = page.locator('#panneau-bibliotheque');
  await biblio.locator('[data-biblio-texte]').fill(recherche);
  await biblio.locator('[data-biblio-texte]').press('Tab');
  await biblio.locator(`[data-action="ajouter-rencontre"][data-profil="${profilId}"]`).click();
  await expect(page.locator('#message')).toContainText('ajouté à la composition');
}

/** Démarre le round 1 et résout l'éventuelle égalité d'Initiative (p. 198). */
async function commencerRound1(page) {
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
  await (await au(page, '#opt-tirEnMelee')).check(); // options de règles repliées dans « La rencontre » (lot 6)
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
  for (const nom of ['psychique', 'corruption', 'montures', 'vehicules']) {
    await page.locator(`[data-zone="bas"] [data-choisir-bloc="${nom}"]`).click();
    await expect(page.locator(`#carte-action details.domaine[data-domaine="${nom}"] > summary`)).toBeVisible();
  }
  await expect(page.locator('#carte-action .domaines > details.domaine[open]')).toHaveCount(4);
  // Refus sur case vide (une fois pour l'onglet) : aucun jet, état et journal inchangés.
  const cases = page.locator('#des-melee input[data-champ-des]');
  assert.ok(await cases.count() > 0, 'cases de la zone mêlée');
  const j0 = await journal(page);
  await au(page, '#attaquer');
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
  await (await au(page, '#lancer-activite')).click();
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
  await (await au(page, '[data-action="patron-predefini"]')).click();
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

// --- Domaine Psychique (I32b) -----------------------------------------------------------------------------------------
// Primaris Psyker (p. 321, Init 8 > Acolyte 7) : manifeste, Pousse, soutient (Barrière psychique,
// pouvoir soutenu p. 162), abjure hors du tour, purge, Périls du Warp ; refus sur case vide.
async function psychique(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  await ajouterProfilBiblio(page, 'primaris', 'primaris-psyker'); // Core p. 321
  await creerPjPsyker(page); // Acolyte, psyker assermenté (Init 7)
  const prep = page.locator('#panneau-preparer');
  await prep.locator('[data-compo="acolyte"]').check(); // primaris-psyker déjà à 1
  await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(page.locator('#panneau-jouer')).toBeVisible();
  await commencerRound1(page);
  await expect(page.locator('#action h3')).toContainText('primaris'); // Init 8 > 7 : le primaris agit
  await ouvrirDomaine(page, 'psychique');
  const zoneM = page.locator('#des-manifester');
  // Refus sur case vide : aucun jet, état et journal inchangés.
  assert.ok(await zoneM.locator('input[data-champ-des]').count() > 0, 'cases de la zone manifester');
  const j0 = await journal(page);
  await page.locator('#manifester').click();
  await expect(page.locator('#message')).toContainText(/aucune valeur saisie/);
  await expect(zoneM.locator('input[data-champ-des]').first()).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j0, 'case vide : aucune ligne au journal');
  // Manifeste « Châtiment » (WR 2, p. 321/162) : 25 -> succès, Charge Warp +2.
  await page.locator('#psy-pouvoir').selectOption('chatiment');
  await remplirZone(page, zoneM, 0.24); // d100 -> 25
  await page.locator('#manifester').click();
  assert.match(await journal(page), /manifeste « Châtiment » : 25 -> succès.*Charge Warp \+2 = 2/s);
  // Poussée (p. 162) : Avantage + 1d10 de Charge Warp quel que soit le résultat.
  await ouvrirDomaine(page, 'psychique');
  await page.locator('#psy-pouvoir').selectOption('chatiment');
  await page.locator('#psy-pousser').check();
  await remplirZone(page, page.locator('#des-manifester'), 0.24); // d100 25 + 1d10 3
  await page.locator('#manifester').click();
  assert.match(await journal(page), /Charge Warp \+5 = 7/s);
  // Soutient : manifeste « Barrière psychique » (durée Soutenu, WR 3, p. 162) ; jauge Seuil 12 (p. 321).
  await ouvrirDomaine(page, 'psychique');
  await page.locator('#psy-pousser').uncheck();
  await page.locator('#psy-pouvoir').selectOption('psychic-barrier');
  await remplirZone(page, page.locator('#des-manifester'), 0.24);
  await page.locator('#manifester').click();
  assert.match(await journal(page), /manifeste « Barrière psychique »/);
  assert.match(await journal(page), /soutient « Barrière psychique » \(p\. 162\)/);
  await ouvrirDomaine(page, 'psychique');
  await expect(page.locator('#carte-action details.domaine[data-domaine="psychique"] .jauge-warp').first())
    .toContainText(/Charge Warp : 10 \/ Seuil 12/);
  // Cesse le soutien (p. 162) : le bouton n'apparaît que pour un pouvoir réellement soutenu.
  const cesser = page.locator('#carte-action button[data-action="cesser-pouvoir-soutenu"][data-pouvoir-id="psychic-barrier"]');
  await expect(cesser).toBeVisible();
  await cesser.click();
  assert.match(await journal(page), /Barrière psychique|soutien/);
  await ouvrirDomaine(page, 'psychique');
  await expect(page.locator('#carte-action button[data-action="cesser-pouvoir-soutenu"][data-pouvoir-id="psychic-barrier"]')).toHaveCount(0);
  // Abjuration hors du tour (p. 163) : l'autre psyker (Acolyte) abjure, pas l'acteur courant.
  const acteur = await page.locator('#action h3').innerText();
  const options = await page.locator('#abj-psyker option').allInnerTexts();
  const autre = options.find(t => !acteur.includes(t.trim()));
  assert.ok(autre, `un autre psyker que l'acteur courant (${acteur}) dans #abj-psyker`);
  await page.locator('#abj-psyker').selectOption({ label: autre.trim() });
  await remplirZone(page, page.locator('#des-abjuration'), 0.24);
  await page.locator('#abjurer').click();
  assert.match(await journal(page), /abjure le sorcier/);
  // Purgation (p. 163-164).
  await ouvrirDomaine(page, 'psychique');
  await remplirZone(page, page.locator('#des-purgation'), 0.24);
  await page.locator('#purgation').click();
  assert.match(await journal(page), /Discipline \(Psychique\) 25 : succès.*Charge Warp -10 = 0/s);
  // Périls du Warp (p. 162) : Poussée + échec + maladresse (99) -> Périls immédiats.
  await ouvrirDomaine(page, 'psychique');
  await page.locator('#psy-pouvoir').selectOption('chatiment');
  await page.locator('#psy-pousser').check();
  await remplirZone(page, page.locator('#des-manifester'), 0.98); // d100 99 (maladresse) + 1d10 10 + table 99
  await page.locator('#manifester').click();
  assert.match(await journal(page), /Périls du Warp immédiats pour .* \(1d100=99/s);
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

// --- Domaine Véhicules et montures (I32b) ----------------------------------------------------------------------------
// Cybercanidé Serberys (PL p. 118) monté puis démonté (p. 203, cavalier Petite taille) ; cargo-hauler
// (p. 226) ajouté en instances -1 puis -2, attaque, critique, une action MRG « Se rapprocher » (p. 70).
async function vehicules(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  // PJ cavalier : taille Petite (monture taille Moyenne exigée, p. 203) et Initiative fixe 99 (acte d'abord).
  await page.keyboard.press('1');
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Rider');
  const carac = { CC: 30, CT: 30, F: 30, E: 40, Ag: 30, Int: 40, Per: 40, FM: 30, Soc: 40 }; // p. 334
  for (const [nom, valeur] of Object.entries(carac)) await form.locator(`[name="carac-${nom}"]`).fill(String(valeur));
  await form.locator('[name=taille]').selectOption('petite');
  await form.locator('[name=initiativeFixe]').fill('99');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await expect(page.locator('#panneau-preparer tr[data-profil="rider"]')).toBeVisible();
  await ajouterProfilBiblio(page, 'serberys', 'serberys-cybercanid'); // PL p. 118
  const prep = page.locator('#panneau-preparer');
  await prep.locator('[data-compo="rider"]').check();
  await prep.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(page.locator('#panneau-jouer')).toBeVisible();
  await commencerRound1(page);
  await expect(page.locator('#action h3')).toContainText('Rider');
  // Monter sur le Serberys (p. 203), puis descendre.
  await ouvrirDomaine(page, 'montures');
  await page.locator('#monture-candidate').selectOption({ label: 'Cybercanidé Serberys' });
  await page.locator('[data-action="monter"]').click();
  assert.match(await journal(page), /Rider monte sur Cybercanidé Serberys/s);
  await ouvrirDomaine(page, 'montures');
  await page.locator('[data-action="descendre"]').click();
  assert.match(await journal(page), /Rider descend de Cybercanidé Serberys/s);
  // Deux instances de cargo-hauler (p. 225-226) : -1 puis -2.
  await ouvrirDomaine(page, 'vehicules');
  await page.locator('#vehicule-catalogue').selectOption('cargo-hauler');
  await page.locator('[data-action="ajouter-vehicule"]').click();
  await expect(page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"]')).toHaveCount(1);
  await ouvrirDomaine(page, 'vehicules');
  await page.locator('[data-action="ajouter-vehicule"]').click();
  await expect(page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-2"]')).toHaveCount(1);
  await ouvrirDomaine(page, 'vehicules');
  // Attaque contre cargo-hauler-1 (p. 226-227) : refus sur case vide, puis 15 dégâts (armure 10 -> touche + crit).
  const fs1 = page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"]');
  await fs1.locator('.veh-degats').fill('15');
  const zoneA = page.locator('#des-attaque-cargo-hauler-1');
  assert.ok(await zoneA.locator('input[data-champ-des]').count() > 0, 'case de critique de l’attaque');
  const j0 = await journal(page);
  await fs1.locator('.veh-attaquer').click();
  await expect(page.locator('#message')).toContainText(/aucune valeur saisie/);
  await expect(zoneA.locator('input[data-champ-des]').first()).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j0, 'case vide : aucune ligne au journal');
  await remplirZone(page, page.locator('#des-attaque-cargo-hauler-1'), 0.24); // 1d10 -> 3
  await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"] .veh-attaquer').click();
  assert.match(await journal(page), /Attaque contre « .* » \(face avant\) : 15 dégâts, armure 10 -> touche/s);
  // Critique de cargo-hauler-1 (p. 227).
  await ouvrirDomaine(page, 'vehicules');
  await remplirZone(page, page.locator('#des-critique-cargo-hauler-1'), 0.24); // 1d10 -> 3
  await page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-1"] .veh-critique').click();
  assert.match(await journal(page), /Critique de « .* » \(1d10=3 \+ 0 = 3\)/s);
  // Action MRG « Se rapprocher » de cargo-hauler-2 vers cargo-hauler-1 (p. 70).
  await ouvrirDomaine(page, 'vehicules');
  const fs2 = page.locator('fieldset.vehicule[data-vehicule-id="cargo-hauler-2"]');
  // Sans conducteur, la manœuvre est refusée (MRG p. 71) : Rider prend d'abord le poste.
  await fs2.locator('.veh-embarquer-id').selectOption({ label: 'Rider' });
  await fs2.locator('.veh-embarquer-poste').selectOption('conducteur');
  await fs2.locator('[data-action="embarquer-vehicule"]').click();
  await ouvrirDomaine(page, 'vehicules');
  await fs2.locator('.veh-action').selectOption('se-rapprocher');
  await fs2.locator('.veh-mrg-cible-vehicule').selectOption('cargo-hauler-1');
  await remplirZone(page, page.locator('#des-action-cargo-hauler-2'), 0.24); // d100 -> 25
  await fs2.locator('.veh-action-mrg').click();
  assert.match(await journal(page), /« Se rapprocher » de « .* » : Pilotage 25 ->/s);
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

// --- Domaine Corruption (I32c) ----------------------------------------------------------------------------------------
// Acolyte (PJ) : exposition (p. 221), test de seuil avec « Forger son âme » (p. 220), rite binaire
// (PL p. 125), noosphère (PL p. 131, avis data-tether p. 97), option Possession activée en cours de
// rencontre (IGG p. 79-83) puis possession initiée ; refus sur case vide.
async function corruption(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  await creerPjPsyker(page);
  await composerEtCommencer(page);
  const domaine = page.locator('#carte-action details.domaine[data-domaine="corruption"]');
  await ouvrirDomaine(page, 'corruption');
  // Jauges « Corruption / Seuil » (p. 221) et options de règles rendues (éteintes par défaut).
  await expect(domaine.locator('.jauge-corruption').first()).toContainText(/Corruption : 0 \/ Seuil \d+/);
  await expect(domaine.locator('.action-possession > legend')).toContainText(/éteinte/);
  // Exposition (p. 221) : refus sur case vide, puis jet saisi.
  const zoneE = page.locator('#des-exposition');
  assert.ok(await zoneE.locator('input[data-champ-des]').count() > 0, 'cases de la zone exposition');
  const j0 = await journal(page);
  await page.locator('#exposer-corruption').click();
  await expect(page.locator('#message')).toContainText(/aucune valeur saisie/);
  await expect(zoneE.locator('input[data-champ-des]').first()).toHaveAttribute('aria-invalid', 'true');
  assert.equal(await journal(page), j0, 'case vide : aucune ligne au journal');
  await remplirZone(page, zoneE, 0.24);
  await page.locator('#exposer-corruption').click();
  assert.match(await journal(page), /subit une exposition .* à la Corruption/s);
  // Test de seuil raté, Mutation tirée (1d10 pair), puis « Forger son âme » proposé APRÈS le tirage (p. 220, 224 ; RV3).
  await ouvrirDomaine(page, 'corruption');
  assert.equal(await page.locator('#seuil-forgerame').count(), 0, 'plus de case « Forger son âme » avant le jet (p. 220)');
  // L'Acolyte : un PNJ sans Destin imprimé n'a rien à brûler (p. 331-332), le choix ne lui est pas proposé.
  await page.locator('#seuil-cible').selectOption('acolyte');
  await remplirZone(page, page.locator('#des-test-seuil'), 0.95);
  await page.locator('#tester-seuil').click();
  assert.match(await journal(page), /test de seuil \d+ : échec ; Dissolution/s);
  await expect(page.locator('.forger-ame button[data-forger-ame]')).toHaveCount(2);
  await page.locator('button[data-forger-ame="true"]').click();
  assert.match(await journal(page), /Forger son âme/s);
  // Rite binaire (PL p. 122-125).
  await ouvrirDomaine(page, 'corruption');
  await remplirZone(page, page.locator('#des-rite-binaire'), 0.24);
  await page.locator('#executer-rite').click();
  assert.match(await journal(page), /rite binaire/s);
  // Noosphère (PL p. 131) : bloc rendu avec l'avis data-tether (PL p. 97), zone sondée.
  await ouvrirDomaine(page, 'corruption');
  await expect(page.locator('#des-connexion-noosphere')).toHaveAttribute('data-zone-des', 'connexion-noosphere');
  await expect(domaine).toContainText(/attache de données/);
  // Option Possession activée EN COURS DE RENCONTRE (IGG p. 79-83), puis possession initiée.
  await page.locator('[data-action="basculer-option"][data-option="possessionDemoniaque"]').click();
  await expect(domaine.locator('.action-possession > legend')).toContainText(/activée/);
  await ouvrirDomaine(page, 'corruption'); // re-rendu après l'activation : le <details> est refermé
  await remplirZone(page, page.locator('#des-initier-possession'), 0.24); // +2d10 Corruption (p. 81)
  await page.locator('#initier-possession').click();
  assert.match(await journal(page), /possédé/s);
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

// --- Domaine Campagne I32c --------------------------------------------------------------------------------------------
// Activités MRG (5) et IPG (22) proposées avec leur source, table d'événements inquisition (IPG p. 126-127),
// noms français Ordo/Philosophie sur la fiche Patron, note de Subtilité lue dans son champ, crise de foi,
// érosion des contacts, Influence d'un contact, recherche d'archives (MRG p. 108).
async function campagneI32c(browser, origin, port) {
  const { context, page, erreurs } = await nouveauContexte(browser, origin, port);
  await creerPjPsyker(page); // Acolyte en réserve : participant des activités
  await page.keyboard.press('3');
  await expect(page.locator('#panneau-campagne')).toBeVisible();
  const panneau = page.locator('#panneau-campagne');
  // Activités MRG (5) et IPG (22) proposées, source lue dans les données (I32c).
  await expect(panneau.locator('#camp-act-activite option[value="study-book"]')).toHaveText('Étudier un livre — MRG p. 15');
  await expect(panneau.locator('#camp-act-activite option[value="pool-knowledge"]')).toHaveText(/IPG p\. 128/);
  // Table d'événements inquisition (IPG p. 126-127).
  await expect(panneau.locator('#camp-evt-table option[value="inquisition"]')).toHaveText(/IPG p\. 126-127/);
  // Patron Inquisiteur pré-tiré (IGG p. 62-73) : noms français de l'Ordo et de la Philosophie (IPG p. 26-31).
  await (await au(page, '#camp-patron-iggj')).selectOption('ksenia-baek');
  await panneau.locator('[data-action="patron-inquisition-mj"]').click();
  await expect(panneau.locator('.ordo-nom')).toContainText('Ordo Hereticus');
  await expect(panneau.locator('.philosophie-nom')).toContainText('Thorien');
  // Subtilité : la note est lue dans le champ camp-sub-note (IPG p. 116-118).
  await (await au(page, '#camp-sub-note')).fill('8');
  await panneau.locator('[data-action="activer-subtilite"][data-actif="1"]').click();
  await expect(panneau.locator('.subtilite-etat')).toContainText(/Active — note 8 : Discret/);
  // Événement inquisition tiré (d100 saisi) -> journal de campagne.
  await (await au(page, '#camp-evt-table')).selectOption('inquisition');
  const zoneEvt = panneau.locator('#des-evenement-entre-missions');
  await amorcerJet(page, 0.5);
  await boutonLancer(zoneEvt.locator('input[data-champ-des]').first()).click();
  await expect(zoneEvt.locator('input[data-champ-des]').first()).toHaveValue('51');
  await panneau.locator('#tirer-evenement').click();
  await expect(page.locator('#journal-campagne')).toContainText('Événement entre missions');
  // Activité IPG sondée par sondeCampagne (erase-truth, IPG p. 130) avec l'Acolyte.
  await (await au(page, '#camp-act-activite')).selectOption('erase-truth');
  const zoneAct = panneau.locator('#des-activite');
  assert.ok(await zoneAct.locator('input[data-champ-des]').count() > 0, 'cases de la zone activité IPG');
  await remplirZone(page, zoneAct, 0.24);
  await panneau.locator('#lancer-activite').click();
  await expect(page.locator('#journal-campagne')).toContainText('Activité entre missions');
  // Contact ajouté, Influence modifiée (IGG p. 124), érosion vérifiée (Core p. 194).
  await (await au(page, '#camp-contact-nom')).fill('Informateur');
  await panneau.locator('#camp-contact-faction').selectOption('mechanicus');
  await panneau.locator('#camp-contact-perso').selectOption('acolyte');
  await panneau.locator('#camp-contact-influence').fill('-2');
  await panneau.locator('[data-action="ajouter-contact"]').click();
  await expect(page.locator('#journal-campagne')).toContainText('Contact ajouté');
  await panneau.locator('[data-action="modifier-influence-contact"][data-delta="1"]').first().click();
  await expect(page.locator('#journal-campagne')).toContainText('Influence d’un contact');
  await panneau.locator('#camp-erosion-perso').selectOption('acolyte');
  await panneau.locator('#camp-erosion-faction').selectOption('mechanicus');
  await panneau.locator('[data-action="verifier-erosion"]').click();
  await expect(page.locator('#journal-campagne')).toContainText('Érosion des contacts');
  // Crise de foi (IPG p. 35) : bouton câblé (ici sans la Liability -> refus moteur affiché).
  await (await au(page, '#camp-crise-faction')).selectOption('mechanicus');
  await panneau.locator('[data-action="crise-de-foi"]').click();
  await expect(page.locator('#message')).toContainText(/Impossible/);
  // Recherche d'archives (MRG p. 108) : 1d10 saisi au bouton « Lancer », résultat en message.
  await (await au(page, '#camp-arch-faction')).selectOption('mechanicus');
  const caseJet = panneau.locator('#camp-arch-jet');
  await amorcerJet(page, 0.4); // 1d10 -> 5
  await boutonLancer(caseJet).click();
  await expect(caseJet).toHaveValue('5');
  await panneau.locator('#delai-recherche-archive').click();
  await expect(page.locator('#message')).toContainText(/Recherche d’archives \(MRG p\. 108\)/);
  assert.deepEqual(erreurs, [], `erreurs console : ${erreurs.join(' | ')}`);
  await context.close();
}

// --- Domaine Hors ligne (I32d) ----------------------------------------------------------------------------------------
// setOffline(true) puis rechargement : les 4 onglets répondent hors ligne, servis par le précache du service worker.
async function horsLigne(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'allow' });
  // localhost n'enregistre pas le service worker : le test le fait à la place de la page.
  await context.addInitScript(() => { if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('../sw.js').catch(() => {})); });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push('console: ' + m.text()); });
  await page.goto(`${origin}/imperium/`);
  await attendrePret(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Tout le précache Imperium (liste lue dans sw.js) est en cache avant de couper le réseau.
  const entrees = readFileSync(new URL('../sw.js', import.meta.url), 'utf8')
    .match(/'\.\/imperium\/[^']+'/g).map(s => '/' + s.slice(3, -1));
  assert.ok(entrees.length > 0, 'entrées imperium du précache de sw.js');
  await expect.poll(async () => await page.evaluate(async urls =>
    (await Promise.all(urls.map(u => caches.match(u)))).every(Boolean), entrees), { timeout: 15000 }).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await attendrePret(page);
  // Rechargement des 4 onglets hors ligne.
  for (const o of ['preparer', 'jouer', 'campagne', 'bibliotheque']) {
    await page.locator(`#onglet-${o}`).click();
    await expect(page.locator(`#panneau-${o}`)).toBeVisible();
  }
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
      ['Bibliothèque : onglets sans plantage, filtres, copie, ajouter (N) puis renfort, 4 profils du parcours', bibliotheque],
      ['Psychique (I32b) : primaris manifeste/Pousse/soutient, abjure hors du tour, purge, Périls, refus case vide', psychique],
      ['Véhicules et montures (I32b) : Serberys monté/démonté, cargo-hauler -1/-2, attaque, critique, action MRG', vehicules],
      ['Corruption (I32c) : exposition, seuil + Forger son âme, rite binaire, noosphère, Possession activée en rencontre', corruption],
      ['Campagne (I32c) : activités MRG/IPG, table inquisition, noms FR Ordo/Philosophie, Subtilité, crise/érosion/contact/archives', campagneI32c],
      ['Hors ligne (I32d) : setOffline(true), rechargement, les 4 onglets servis par le précache', horsLigne]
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
