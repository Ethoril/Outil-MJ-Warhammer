import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

// G11 (recette j-vingt) : au-delà de huit cibles, seules la cible choisie et les engagés restent en puces ;
// les autres se choisissent dans le menu « Autres cibles (N)… » de la ligne Cible.
async function chooseResolutionTarget(page, name) {
  const chip = page.locator('.workspace-resolution [data-focus-key^="target-"]').filter({ hasText: name });
  const menu = page.locator('.workspace-resolution select.workspace-target-more').filter({ has: page.locator('option', { hasText: name }) });
  await chip.or(menu).first().waitFor();
  if (await chip.count()) return chip.first().click();
  // Le libellé de l'option peut porter un suffixe : on choisit par la valeur de l'option qui contient le nom.
  const value = await menu.first().locator('option', { hasText: name }).first().getAttribute('value');
  return menu.first().selectOption(value);
}


const root = fileURLToPath(new URL('..', import.meta.url));

// Les commandes de séance vivent dans le menu ⋯ de la barre du haut.
// Le lancement ouvre la saisie de l'initiative dans la zone centrale (refonte E5) : d10 distincts (pas d'égalité), « Commencer le combat » (bandeau) applique ensuite l’ordre.
async function confirmLaunchInitiative(page) {
  const initiative = page.locator('[data-zone="centre"] .workspace-initiative');
  await initiative.waitFor({ state: 'visible' });
  const characteristics = initiative.locator('input[name^="characteristic:"]:not([readonly])');
  for (let index = 0; index < await characteristics.count(); index += 1) if (!await characteristics.nth(index).inputValue()) await characteristics.nth(index).fill('40');
  const dice = initiative.locator('input[name^="die:"]:not([readonly])');
  for (let index = 0; index < await dice.count(); index += 1) await dice.nth(index).fill(String(6 - index));
}

async function openAppMenu(page) {
  const menu = page.locator('#app-menu');
  if (!(await menu.evaluate(element => element.matches(':popover-open')))) await page.locator('#btn-menu').click();
  await expect(menu).toBeVisible();
}

async function main() {
  const { server, port } = await startStaticServer({ root });
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 900 } });
    await blockExternalNetwork(context, port);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.stack || error.message));
    page.on('dialog', dialog => dialog.accept());
    await page.goto(`http://127.0.0.1:${port}/index.html`);
    await expect(page.locator('#app-content')).toBeVisible();
    await expect(page.locator('#workspace-root')).toBeVisible();

    for (const [id, space] of [['tab-prepare', 'prepare'], ['tab-combat', 'play'], ['tab-campaign', 'campaign'], ['tab-library', 'library']]) {
      const tab = page.locator(`#${id}`);
      await expect(tab).toBeVisible();
      await tab.click();
      await expect(page.locator(`#workspace-${space}`)).toBeVisible();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
    }

    // Campagne utilise le vrai Store : avance et annulation mettent à jour la synthèse.
    await page.locator('#tab-campaign').click();
    const campaign = page.locator('#workspace-campaign');
    await expect(campaign).toContainText('0 s');
    await campaign.getByRole('button', { name: 'Avancer le temps…' }).click();
    const campaignDialog = page.getByRole('dialog', { name: 'Temps de campagne' });
    await campaignDialog.getByLabel('Durée écoulée').fill('60');
    await campaignDialog.getByLabel('Motif MJ').fill('Recette du temps');
    await campaignDialog.getByRole('button', { name: 'Avancer le temps', exact: true }).click();
    await expect(campaignDialog).toBeHidden();
    await expect(campaign.locator('.campaign-clock-value')).toHaveText('1 h');
    await page.locator('#btn-undo').click();
    await expect(campaign.locator('.campaign-clock-value')).toHaveText('0 s');

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#tab-prepare').click();
    await expect(page.locator('#btn-undo')).toHaveAccessibleName('Annuler');
    await openAppMenu(page);
    await expect(page.locator('#app-menu')).toHaveAttribute('role', 'dialog');
    await expect(page.locator('#app-menu [role="menuitem"]')).toHaveCount(0);
    // Le groupe « Jeu » ouvre le menu. Les quatre jeux publiés précèdent les commandes de fichiers.
    await expect(page.locator('#app-menu-jeux-liste [data-jeu="warhammer"]')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#app-menu-jeux-liste [data-jeu="cthulhu"]')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#app-menu-jeux-liste [data-jeu="imperium"]')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#app-menu-jeux-liste [data-jeu="ombre"]')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#workspace-save')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#workspace-load')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#app-menu')).toBeHidden();
    await expect(page.locator('#btn-menu')).toBeFocused();
    // E17 through the real workspace overlay: an invalid integer is shown in
    // the review and cannot be imported until the explicit confirmation.
    await openAppMenu(page);
    await page.locator('#app-menu').getByRole('button', { name: 'Importer du texte' }).click();
    const importOverlay = page.getByRole('dialog');
    await expect(importOverlay).toBeVisible();
    await importOverlay.getByRole('textbox', { name: 'Texte des profils' }).fill(
      'Nom: Garde importé\nPV: 12\nInitiative: ???\n---\nNom: Éclaireur importé\nPV: 8'
    );
    await importOverlay.getByRole('button', { name: 'Analyser le texte' }).click();
    await expect(importOverlay).toContainText('à vérifier');
    // Aperçu lisible (pas de JSON) et motifs de revue en français, avec la ligne du texte saisi.
    await expect(importOverlay.locator('pre')).toHaveCount(0);
    await expect(importOverlay.locator('.import-text-review')).toContainText('Garde importé, ligne 3 : nombre entier attendu (Initiative « ??? »)');
    await expect(importOverlay.getByRole('heading', { level: 2 })).toHaveText('Importer des profils depuis du texte');
    const importButton = importOverlay.getByRole('button', { name: 'Importer 2 profils' });
    await expect(importButton).toBeDisabled();
    // Keep the review refusal visible, then use a ready two-profile batch for
    // the rest of the real-app flow. The separate E17 UI test can enable this
    // button once the confirmation state is wired by the application shell.
    await importOverlay.getByRole('button', { name: 'Annuler' }).click();
    await openAppMenu(page);
    await page.locator('#app-menu').getByRole('button', { name: 'Importer du texte' }).click();
    const readyOverlay = page.getByRole('dialog');
    // Initiatives très écartées (Bonus 1 contre 15) : le d10 automatique des PNJ ne peut pas inverser l'ordre.
    await readyOverlay.getByRole('textbox', { name: 'Texte des profils' }).fill(
      'Nom: Garde importé\nPV: 12\nInitiative: 10\nF: 35\nAction: Attaque | type=attack | base=40 | dégâts=BF+4\n---\nNom: Éclaireur importé\nPV: 8\nInitiative: 150\nF: 35\nAction: Attaque | type=attack | base=40 | dégâts=BF+4'
    );
    await readyOverlay.getByRole('button', { name: 'Analyser le texte' }).click();
    await expect(readyOverlay.locator('.import-text-profile').first()).toContainText('Attaque 40 · dégâts BF+4 = 7');
    const readyImportButton = readyOverlay.getByRole('button', { name: 'Importer 2 profils' });
    await expect(readyImportButton).toBeEnabled();
    await readyImportButton.click();
    await expect(readyOverlay).toBeHidden();
    await expect(page.locator('#toast-container')).toContainText('2 profils importés');
    await expect(page.locator('#workspace-prepare')).toContainText('Garde importé');
    await expect(page.locator('#workspace-prepare')).toContainText('Éclaireur importé');
    await page.locator('#tab-library').click();
    await page.getByRole('searchbox', { name: 'Rechercher dans la bibliothèque' }).fill('Attaque');
    await expect(page.locator('.workspace-space-library .workspace-profile-card')).toHaveCount(2);
    await page.locator('#workspace-library').getByRole('button', { name: 'Règles et mots-clés' }).click();
    await expect(page.locator('#workspace-library')).toContainText('Sonné');
    await expect(page.locator('#workspace-library .rules-title')).toBeVisible();
    await page.locator('#tab-prepare').click();

    // Rencontres préparées à l'avance : enregistrement automatique, brouillon
    // vierge, rechargement par « Modifier » et ménage par « Supprimer ».
    const encounterCards = page.locator('#workspace-prepare .workspace-encounter-card');
    await expect(page.locator('#workspace-prepare')).toContainText('Aucune rencontre préparée');
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Nouvelle rencontre', exact: true }).click();
    const draftOverlay = page.getByRole('dialog');
    await expect(draftOverlay.getByRole('heading', { name: 'Préparer une rencontre' })).toHaveCount(1);
    await expect(draftOverlay.locator('.encounter-composition > li')).toHaveCount(0);
    await expect(draftOverlay).toContainText('Modifications enregistrées automatiquement.');
    await draftOverlay.getByRole('textbox', { name: 'Titre' }).fill('Embuscade');
    await draftOverlay.getByRole('textbox', { name: 'Titre' }).press('Tab');
    await draftOverlay.getByRole('combobox', { name: 'Profil' }).selectOption({ label: 'Garde importé (Créature)' });
    await draftOverlay.getByRole('button', { name: 'Ajouter' }).click();
    await draftOverlay.getByRole('button', { name: 'Fermer' }).click();
    await expect(draftOverlay).toBeHidden();
    await expect(encounterCards).toHaveCount(1);
    await expect(encounterCards.first()).toContainText('Embuscade');
    await expect(encounterCards.first()).toContainText('Préparée');
    await expect(encounterCards.first()).toContainText('1 combattant · Garde importé');
    // « Nouvelle rencontre » ne rouvre pas la précédente et n'enregistre rien tant qu'on n'y touche pas.
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Nouvelle rencontre', exact: true }).click();
    const blankOverlay = page.getByRole('dialog');
    await expect(blankOverlay.getByRole('textbox', { name: 'Titre' })).toHaveValue('Nouvelle rencontre');
    await expect(blankOverlay.locator('.encounter-composition > li')).toHaveCount(0);
    await blankOverlay.getByRole('button', { name: 'Fermer' }).click();
    await expect(encounterCards).toHaveCount(1);
    await encounterCards.first().getByRole('button', { name: 'Modifier « Embuscade »' }).click();
    const editOverlay = page.getByRole('dialog');
    await expect(editOverlay.getByRole('heading', { name: 'Modifier « Embuscade »' })).toBeVisible();
    await expect(editOverlay.getByRole('textbox', { name: 'Titre' })).toHaveValue('Embuscade');
    await expect(editOverlay.locator('.encounter-composition')).toContainText('Garde importé ×1');
    // Échap ferme la fenêtre sans quitter le champ : la saisie en cours est tout de même enregistrée.
    await editOverlay.getByRole('textbox', { name: 'Notes' }).fill('Le pont est piégé.');
    await editOverlay.getByRole('textbox', { name: 'Notes' }).press('Escape');
    await expect(editOverlay).toBeHidden();
    await expect(encounterCards.first().locator('.workspace-encounter-notes')).toHaveText('Le pont est piégé.');
    await encounterCards.first().getByRole('button', { name: 'Supprimer « Embuscade »' }).click();
    await expect(encounterCards).toHaveCount(0);
    await expect(page.locator('#toast-container')).toContainText('Rencontre « Embuscade » supprimée');
    await expect.poll(() => page.evaluate(() => document.activeElement?.dataset.focusKey)).toBe('new-encounter');
    // « Annuler » du toast rend la rencontre ; elle est de nouveau supprimée pour la suite.
    await page.locator('#toast-container .toast').filter({ hasText: 'Rencontre « Embuscade » supprimée' }).getByRole('button', { name: 'Annuler' }).click();
    await expect(encounterCards).toHaveCount(1);
    await encounterCards.first().getByRole('button', { name: 'Supprimer « Embuscade »' }).click();
    await expect(encounterCards).toHaveCount(0);

    // E11 through the actual preparation flow: compose two profiles and
    // launch an independent scene before taking the play-space captures.
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Nouvelle rencontre', exact: true }).click();
    const prepareOverlay = page.getByRole('dialog');
    await expect(prepareOverlay).toBeVisible();
    // Fenêtre d'outil non modale : un seul titre, focus à l'intérieur, et les
    // onglets restent utilisables sans la fermer.
    await expect(prepareOverlay.getByRole('heading', { name: 'Préparer une rencontre' })).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest('dialog.tool-sheet')))).toBe(true);
    await page.locator('#tab-library').click();
    await expect(page.locator('#workspace-library')).toBeVisible();
    await expect(prepareOverlay).toBeVisible();
    await page.locator('#tab-prepare').click();
    const campSelect = prepareOverlay.getByRole('combobox', { name: 'Camp' });
    await prepareOverlay.getByRole('combobox', { name: 'Profil' }).selectOption({ label: 'Garde importé (Créature)' });
    await expect(campSelect).toHaveValue('ennemi');
    const profileSelect = prepareOverlay.getByRole('combobox', { name: 'Profil' });
    const zoneSelect = prepareOverlay.locator('.encounter-add-entry select').last();
    await zoneSelect.selectOption('active');
    await profileSelect.selectOption({ label: 'Garde importé (Créature)' });
    await prepareOverlay.getByRole('button', { name: 'Ajouter' }).click();
    await expect(prepareOverlay.locator('.encounter-composition')).toContainText('Garde importé ×1 · Ennemi · actif');
    await profileSelect.selectOption({ label: 'Éclaireur importé (Créature)' });
    await zoneSelect.selectOption('active');
    await prepareOverlay.getByRole('button', { name: 'Ajouter' }).click();
    await prepareOverlay.getByRole('button', { name: 'Lancer la rencontre' }).last().click();
    await confirmLaunchInitiative(page);
    await expect(prepareOverlay).toBeHidden();
    await expect(page.locator('#toast-container')).toContainText('Rencontre lancée');
    await page.locator('#tab-combat').click();
    await expect(page.locator('#workspace-play')).toBeVisible();
    await expect(page.locator('.workspace-track .workspace-track-item')).toHaveCount(2);
    const startButton = page.locator('#combat-banner').getByRole('button', { name: 'Commencer le combat' });
    await expect(startButton).toBeEnabled();
    await startButton.click();
    await expect(page.locator('#combat-banner')).toContainText('Round 1');
    await expect(startButton).toHaveCount(0);
    // Integrated resolution (no modal): the acting combatant's action is
    // preselected, the attack roll is typed in place, then « Calculer ».
    const resolution = page.locator('.workspace-resolution');
    await expect(resolution).toContainText('40');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await resolution.locator('[data-roll-input="attack"]').fill('23');
    await resolution.getByRole('button', { name: 'Calculer' }).click();
    await expect(resolution.locator('.workspace-result')).toContainText('DR +2');
    // Jet fait à la table : la case invite à saisir, Entrée calcule.
    await expect(resolution.locator('[data-roll-input="attack"]')).toHaveAttribute('placeholder', 'Saisir');
    await expect(resolution.locator('#workspace-roll-hint')).toContainText('tapez le résultat dans la case');
    await resolution.locator('[data-roll-input="attack"]').fill('34');
    await resolution.locator('[data-roll-input="attack"]').press('Enter');
    await expect(resolution.locator('.workspace-result')).toContainText('DR +1');
    await resolution.locator('[data-roll-input="attack"]').fill('23');
    await resolution.locator('[data-roll-input="attack"]').press('Enter');
    await expect(resolution.locator('.workspace-result')).toContainText('DR +2');
    await page.screenshot({ path: join(tmpdir(), 'mj-index-play-1440.png'), fullPage: true });
    await page.setViewportSize({ width: 900, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: join(tmpdir(), 'mj-index-play-900.png'), fullPage: true });
    await page.setViewportSize({ width: 1440, height: 900 });

    // E16 : calculer n'applique rien. Le second onglet réel modifie la même
    // scène locale pendant que le résultat est affiché ; la suite du scénario
    // dépend de cette mutation.
    const trackBeforeApply = await page.locator('.workspace-track').textContent();
    const peer = await context.newPage();
    await peer.goto(`http://127.0.0.1:${port}/index.html`);
    await expect(peer.locator('#app-content')).toBeVisible();
    await peer.locator('#tab-combat').click();
    // Les PV sont plafonnés au maximum (choix du MJ du 25/10) : la modification se prouve par −1.
    await peer.locator('.workspace-sheet-actor').getByRole('button', { name: /−1 PV pour/ }).click();
    await expect(peer.locator('.workspace-sheet-actor')).toContainText('PV 7/8');
    await peer.close();
    assert.equal(await page.locator('.workspace-track').textContent(), trackBeforeApply, 'calculer ne doit modifier aucun PV');
    // Le Garde importé n'a pas de CC : la défense en mêlée est requise (L06) ; elle se saisit en valeur libre, jet raté sans maladresse.
    await expect(resolution.locator('.workspace-result')).toContainText('Jet de défense requis pour l’opposition de Corps à corps.');
    await expect(resolution.getByRole('button', { name: /^Appliquer \d+ dégâts à Garde importé$/ })).toBeDisabled();
    await resolution.locator('.workspace-defense-base').fill('30');
    await resolution.locator('[data-roll-input="defense"]').fill('34');
    await resolution.locator('[data-roll-input="defense"]').press('Enter');
    await resolution.getByRole('button', { name: /^Appliquer \d+ dégâts à Garde importé$/ }).click();
    await expect(page.locator('#toast-container')).toContainText(/\d+ dégâts appliqués à Garde importé/);
    await expect(page.locator('[data-workspace-target]').filter({ hasText: 'Garde importé' })).toContainText('PV 3/12');
    await expect(resolution.locator('.workspace-result')).toHaveCount(0);

    // Contextual rules must show real reference content and remain reachable
    // from the same session before returning to Jouer.
    await page.locator('#tab-combat').click();
    const drawer = page.locator('.workspace-resolution-drawer');
    if (await drawer.isVisible()) {
      await page.keyboard.press('Escape');
      await expect(drawer).toBeHidden();
      await page.locator('[data-circumstances-toggle]').click();
      await expect(drawer).toBeVisible();
    }
    await page.locator('.workspace-side').getByRole('tab', { name: 'Règles' }).click();
    await expect(page.locator('#workspace-play')).toBeVisible();
    await expect(page.locator('.workspace-side')).toContainText('Sonné');
    await page.locator('#tab-combat').click();

    // Scene instances keep their own PV after a reload; the profile cards
    // remain templates with their original maximum PV.
    const downloadPromise = page.waitForEvent('download');
    await openAppMenu(page);
    await page.locator('#workspace-save').click();
    const saveDownload = await downloadPromise;
    const savePath = await saveDownload.path();
    assert.ok(savePath, 'la sauvegarde réelle doit être téléchargeable');
    await page.locator('#file-input').setInputFiles(savePath);
    await expect(page.locator('#toast-container')).toContainText('Sauvegarde chargée avec succès');
    await page.locator('.workspace-sheet-actor').getByRole('button', { name: /−1 PV pour/ }).click();
    await expect(page.locator('.workspace-sheet-actor')).toContainText('PV 7/8');
    await page.reload();
    await expect(page.locator('#app-content')).toBeVisible();
    await page.locator('#tab-combat').click();
    await expect(page.locator('#workspace-play')).toBeVisible();
    await expect(page.locator('.workspace-track')).toContainText('PV 7/8');
    await page.locator('#tab-prepare').click();
    await expect(page.locator('#workspace-prepare')).toContainText('Éclaireur importé');
    await expect(page.locator('#workspace-prepare')).toContainText('PV 8');

    // E11 suspend/resume is exposed by the encounter card and survives
    // a reload through the local scene record.
    await expect(encounterCards).toHaveCount(1);
    await expect(encounterCards.first()).toContainText('En cours');
    await expect(encounterCards.first().getByRole('button', { name: /^Revenir au combat/ })).toBeVisible();
    await expect(encounterCards.first().getByRole('button', { name: /^Lancer/ })).toHaveCount(0);
    // Une rencontre en jeu ne se supprime pas : sa séance perdrait sa carte.
    await expect(encounterCards.first().getByRole('button', { name: /^Supprimer/ })).toBeEnabled();
    await encounterCards.first().getByRole('button', { name: /^Suspendre/ }).click();
    await expect(page.locator('#toast-container')).toContainText('Séance suspendue');
    await expect(encounterCards.first()).toContainText('Suspendue');
    // Le focus passe de « Suspendre » à « Reprendre », sur la même carte.
    await expect.poll(() => page.evaluate(() => document.activeElement?.dataset.focusKey || '')).toMatch(/^resume-scene-/);
    await expect(encounterCards.first().getByRole('button', { name: /^Supprimer/ })).toBeEnabled();
    await page.reload();
    await page.locator('#tab-prepare').click();
    await openAppMenu(page);
    const resume = page.locator('#app-menu').getByRole('button', { name: /Reprendre/ }).first();
    await expect(resume).toBeVisible();
    await resume.click();
    await expect(page.locator('#workspace-play')).toBeVisible();
    await expect(page.locator('.workspace-track .workspace-track-item')).toHaveCount(2);

    // Add a persistent character through the same preparation overlay, then
    // close the resumed scene only after an explicit closure preview.
    await page.locator('#tab-prepare').click();
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Nouvelle rencontre', exact: true }).click();
    const characterOverlay = page.getByRole('dialog');
    const characters = characterOverlay.locator('.prepare-persistent-characters');
    await characters.locator('summary').click();
    await characters.locator('[name=name]').fill('PJ persistant');
    await characters.locator('[name=hp]').fill('11');
    await characters.getByRole('button', { name: 'Ajouter un personnage' }).click();
    await expect(page.locator('#toast-container')).toContainText('Personnage persistant ajouté');
    await characterOverlay.getByRole('button', { name: 'Fermer' }).click();
    await encounterCards.first().getByRole('button', { name: /^Supprimer/ }).click();
    await page.locator('#tab-combat').click();
    await expect(page.locator('.workspace-track .workspace-track-item')).toHaveCount(0);

    // Capture a dense, real play space as a visual regression: fifteen long
    // profile names with prepared actions must remain readable at both widths.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#tab-prepare').click();
    // Initiatives espacées de 10 Bonus : les d10 automatiques des PNJ ne changent jamais l'ordre de la piste.
    const galleryProfiles = Array.from({ length: 15 }, (_, index) => {
      const number = String(index + 1).padStart(2, '0');
      return `Nom: Participant de démonstration ${number} · Action préparée\nPV: ${10 + (index % 4)}\nInitiative: ${1600 - index * 100}\nF: 30\nE: 30\nAction: Attaque ${number} | type=attack | base=${35 + index} | dégâts=BF+4`;
    });
    await openAppMenu(page);
    await page.locator('#app-menu').getByRole('button', { name: 'Importer du texte' }).click();
    const galleryImport = page.getByRole('dialog');
    await galleryImport.getByRole('textbox', { name: 'Texte des profils' }).fill(galleryProfiles.join('\n---\n'));
    await galleryImport.getByRole('button', { name: 'Analyser le texte' }).click();
    await galleryImport.getByRole('button', { name: 'Importer 15 profils' }).click();
    await expect(galleryImport).toBeHidden();
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Nouvelle rencontre', exact: true }).click();
    const galleryPrepare = page.getByRole('dialog');
    await galleryPrepare.getByRole('textbox', { name: 'Titre' }).fill('Galerie');
    await galleryPrepare.getByRole('textbox', { name: 'Titre' }).press('Tab');
    const gallerySelect = galleryPrepare.getByRole('combobox', { name: 'Profil' });
    const galleryZone = galleryPrepare.locator('.encounter-add-entry select').last();
    const existingEntries = galleryPrepare.locator('.encounter-composition > li');
    while (await existingEntries.count()) {
      await existingEntries.first().getByRole('button', { name: 'Retirer' }).click();
    }
    const galleryOptions = await gallerySelect.locator('option').evaluateAll(options => options
      .filter(option => option.textContent.includes('Participant de démonstration'))
      .map(option => option.value));
    assert.equal(galleryOptions.length, 15, 'la galerie doit contenir quinze profils importés');
    for (const value of galleryOptions) {
      await gallerySelect.selectOption(value);
      await galleryZone.selectOption('active');
      await galleryPrepare.getByRole('button', { name: 'Ajouter' }).click();
    }
    // Lancement depuis la carte de la liste (la fenêtre est fermée sans autre clic).
    await galleryPrepare.getByRole('button', { name: 'Fermer' }).click();
    await expect(galleryPrepare).toBeHidden();
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Lancer « Galerie »' }).click();
    await confirmLaunchInitiative(page);
    await expect(page.locator('#toast-container')).toContainText('Rencontre lancée');
    await page.locator('#tab-combat').click();
    await page.locator('#combat-banner').getByRole('button', { name: 'Commencer le combat' }).click();
    await expect(page.locator('.workspace-track .workspace-track-item')).toHaveCount(15);

    // E15: create a manual clock, preview a structured consequence, apply it
    // explicitly, and reopen the real panel to verify the persisted value.
    await page.locator('#workspace-events').click();
    let eventsOverlay = page.getByRole('dialog');
    const clockForm = eventsOverlay.locator('form').filter({ hasText: 'Jauge manuelle' });
    await clockForm.locator('[name=id]').fill('horloge-recette');
    await clockForm.locator('[name=value]').fill('0');
    await clockForm.locator('[name=max]').fill('3');
    await clockForm.getByRole('button', { name: 'Créer la jauge' }).click();
    await expect(page.locator('#toast-container')).toContainText('Jauge créée');
    // Les toasts passent à gauche de la fenêtre d'outil ouverte.
    const toastBox = await page.locator('#toast-container').boundingBox();
    const sheetBox = await eventsOverlay.boundingBox();
    assert.ok(toastBox.x + toastBox.width <= sheetBox.x, 'les toasts ne doivent pas recouvrir la fenêtre d’outil');
    // Pendant qu'une fenêtre est ouverte, le bandeau et la piste restent utilisables.
    const roundBefore = await page.locator('#combat-banner').textContent();
    await page.locator('#combat-banner').getByRole('button', { name: 'Tour suivant' }).click();
    await expect.poll(() => page.locator('#combat-banner').textContent()).not.toBe(roundBefore);
    await expect(eventsOverlay).toBeVisible();
    await chooseResolutionTarget(page, 'Participant de démonstration 04');
    await expect(page.locator('.workspace-sheet-target')).toContainText('Participant de démonstration 04');
    await expect(eventsOverlay).toBeVisible();
    // Une seule fenêtre à la fois ; Échap ferme et rend le focus au menu ⋯.
    await openAppMenu(page);
    await page.locator('#workspace-restores').click();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toHaveText('Versions précédentes');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('#btn-menu')).toBeFocused();
    await page.locator('#workspace-events').click();
    eventsOverlay = page.getByRole('dialog');
    await expect(eventsOverlay).toContainText('horloge-recette · 0/3');
    const eventForm = eventsOverlay.locator('form').filter({ hasText: 'Créer un événement structuré' });
    await eventForm.locator('[name=id]').fill('evt-horloge-recette');
    await eventForm.locator('[name=consequence]').selectOption('advanceClock');
    await eventForm.locator('[name=target]').selectOption({ label: 'horloge-recette' });
    await eventForm.getByRole('button', { name: 'Enregistrer et prévisualiser' }).click();
    await expect(eventsOverlay.locator('.scene-event-preview pre')).toHaveCount(0);
    await expect(eventsOverlay.locator('.scene-event-preview')).toContainText('Conséquence proposée');
    await eventsOverlay.locator('.scene-event-preview').getByRole('button', { name: 'Appliquer la conséquence' }).click();
    await expect(page.locator('#toast-container')).toContainText('Conséquence appliquée');
    await eventsOverlay.getByRole('button', { name: 'Fermer' }).click();
    await page.locator('#workspace-events').click();
    eventsOverlay = page.getByRole('dialog');
    await expect(eventsOverlay).toContainText('horloge-recette · 1/3');
    const hpTarget = await page.evaluate(async () => { const { Store } = await import('/js/main.js'); return Store.listParticipants()[0]; });
    const hpEventForm = eventsOverlay.locator('form').filter({ hasText: 'Créer un événement structuré' });
    await hpEventForm.locator('[name=id]').fill('evt-seuil-recette');
    await hpEventForm.locator('[name=condition]').selectOption('hpBelow');
    await hpEventForm.locator('[name=value]').selectOption(hpTarget.id);
    await hpEventForm.locator('[name=hp]').fill(String(hpTarget.hp));
    await hpEventForm.locator('[name=consequence]').selectOption('note');
    await hpEventForm.locator('[name=text]').fill('Le garde appelle à l’aide');
    await hpEventForm.getByRole('button', { name: 'Enregistrer et prévisualiser' }).click();
    const hpEventRow = eventsOverlay.locator('.card').filter({ hasText: 'Le garde appelle à l’aide' }).last();
    await hpEventRow.getByRole('button', { name: 'Ouvrir' }).click();
    await expect(eventsOverlay.locator('.scene-event-preview')).toContainText('Le garde appelle à l’aide');
    await hpEventRow.getByRole('button', { name: 'Modifier' }).click();
    await expect(hpEventForm.locator('[name=text]')).toHaveValue('Le garde appelle à l’aide');
    await hpEventForm.locator('[name=text]').fill('Le garde appelle ses alliés');
    await hpEventForm.getByRole('button', { name: 'Enregistrer et prévisualiser' }).click();
    await eventsOverlay.getByRole('button', { name: 'Fermer' }).click();
    await page.evaluate(async id => { const { Store } = await import('/js/main.js'); const actor = Store.listParticipants().find(row => row.id === id); await Store.updateParticipant(id, { hp: actor.hp - 1 }); }, hpTarget.id);
    const alertRow = page.locator('.workspace-pending-row').filter({ hasText: 'Condition remplie' }).filter({ hasText: 'Le garde appelle ses alliés' });
    await expect(alertRow).toBeVisible();
    await alertRow.getByRole('button', { name: 'Appliquer', exact: true }).click();
    await expect(page.locator('#toast-container')).toContainText('Conséquence appliquée');
    assert.ok(await page.evaluate(async () => { const { Store } = await import('/js/main.js'); return Store.getLog().some(row => JSON.stringify(row).includes('Le garde appelle ses alliés')); }));

    // E16 : choisir une cible parmi les quinze dans la piste, calculer sans
    // appliquer (aucun PV ne bouge), puis appliquer exactement ce résultat.
    // La défense en mêlée est requise : valeur libre 30 et jet 34, un échec simple (DR +0) qui ne change pas les dégâts attendus.
    const fillDefense = async panel => {
      await panel.locator('.workspace-defense-base').fill('30');
      await panel.locator('[data-roll-input="defense"]').fill('34');
    };
    // Rangés par combattant : depuis le plateau des mêlées (3.39.0), une attaque appliquée déplace les jetons dans une zone de mêlée.
    const trackTexts = () => page.locator('.workspace-track .workspace-track-item').evaluateAll(items => items.map(item => `${item.dataset.workspaceTarget}|${item.textContent}`).sort());
    await chooseResolutionTarget(page, 'Participant de démonstration 03');
    await expect(page.locator('.workspace-sheet-target')).toContainText('Participant de démonstration 03');
    const galleryResolution = page.locator('.workspace-resolution');
    await fillDefense(galleryResolution);
    await galleryResolution.locator('[data-roll-input="attack"]').fill('1');
    await galleryResolution.locator('[data-roll-input="attack"]').press('Enter');
    await expect(galleryResolution.locator('.workspace-result')).toBeVisible();
    const trackBeforeResolution = await trackTexts();
    await page.waitForTimeout(200);
    assert.deepEqual(await trackTexts(), trackBeforeResolution, 'calculer ne doit rien appliquer');
    await galleryResolution.getByRole('button', { name: /^Appliquer \d+ dégâts à Participant de démonstration 03/ }).click();
    await expect(page.locator('#toast-container')).toContainText(/dégâts appliqués à Participant de démonstration 03/);
    // Depuis 3.56.0, l'attaquant qui l'emporte gagne l'Élan : sa ligne change aussi, et seulement par ce badge.
    await expect.poll(async () => (await trackTexts()).filter((text, index) => text !== trackBeforeResolution[index]).length).toBe(2);
    const changedRows = (await trackTexts()).filter((text, index) => text !== trackBeforeResolution[index]);
    const targetRow = changedRows.find(text => /Participant de démonstration 03/.test(text));
    assert.ok(targetRow, 'la ligne de la cible change');
    assert.doesNotMatch(targetRow, /PV 12\/12/, 'les dégâts sont appliqués à la cible');
    const attackerRow = changedRows.find(text => text !== targetRow);
    assert.match(attackerRow, /l’Élan/, 'l’autre ligne qui change est l’attaquant qui gagne l’Élan');
    const attackerBefore = trackBeforeResolution.find(text => text.split('|')[0] === attackerRow.split('|')[0]);
    assert.equal(attackerBefore.replace(/ — /, ''), attackerRow.replace(/ — É A l’Élan /, '').replace(/ — /, ''), 'l’attaquant ne change que par l’Élan');

    // E16 « Et si… » : comparer toutes les cibles avec les mêmes jets, sans rien
    // appliquer, puis choisir une ligne pour retrouver l'aperçu de « Calculer ».
    await galleryResolution.locator('[data-roll-input="attack"]').fill('1');
    const trackBeforeCompare = await trackTexts();
    await galleryResolution.getByRole('button', { name: 'Comparer les cibles' }).click();
    const comparisonRows = galleryResolution.locator('.workspace-comparison-item');
    await expect(comparisonRows).toHaveCount(14);
    await expect(comparisonRows.first()).toContainText(/ : touché · \d+ dégâts · PV \d+ → −?\d+/);
    await page.waitForTimeout(200);
    assert.deepEqual(await trackTexts(), trackBeforeCompare, 'comparer ne doit rien appliquer');
    const chosenName = (await comparisonRows.nth(1).locator('span').textContent()).split(' : ')[0];
    await comparisonRows.nth(1).getByRole('button', { name: `Choisir ${chosenName}` }).click();
    await expect(comparisonRows).toHaveCount(0);
    await expect(page.locator('.workspace-sheet-target')).toContainText(chosenName);
    // La comparaison ne porte que sur l'attaque : l'aperçu choisi attend encore la défense de la cible (mêlée).
    await expect(galleryResolution.locator('.workspace-result')).toContainText('Jet de défense requis pour l’opposition de Corps à corps.');
    await fillDefense(galleryResolution);
    await galleryResolution.locator('[data-roll-input="defense"]').press('Enter');
    const applyChosen = galleryResolution.locator('[data-focus-key="apply"]');
    await expect(applyChosen).toContainText(`à ${chosenName}`);
    // La cible choisie (PV 2, 10 dégâts) passe sous zéro, localisation déjà tirée par l'attaque : la gravité du critique d'excédent doit être jouée avant que « Appliquer » s'active.
    await expect(applyChosen).toBeDisabled();
    await galleryResolution.locator('[data-roll-input="critical-second"]').fill('55');
    await galleryResolution.locator('[data-roll-input="critical-second"]').press('Enter');
    await expect(applyChosen).toBeEnabled();
    // Aperçu périmé : la cible change après le calcul (ici −1 PV sur sa fiche).
    // L'appli compare la révision de la partie à celle du calcul : l'aperçu est écarté avec un
    // message et rien n'est appliqué. Le rejet vient soit du clic sur « Appliquer », soit du
    // recalcul différé (200 ms) après la sortie d'un champ de critique : les deux se valent ici.
    const trackBeforeStale = await trackTexts();
    await page.locator('.workspace-sheet-target').getByRole('button', { name: `−1 PV pour ${chosenName}` }).click();
    // Le clic précède parfois la fin de la transaction locale et le rafraîchissement de la piste.
    const chosenHp = rows => Number(rows.find(row => row.includes(chosenName))?.match(/PV (\d+)\//)?.[1]);
    const hpBeforeManual = chosenHp(trackBeforeStale);
    assert.ok(hpBeforeManual > 0, 'les PV de la cible sont lisibles avant le retrait');
    await expect.poll(async () => chosenHp(await trackTexts())).toBe(hpBeforeManual - 1);
    const trackAfterManual = await trackTexts();
    assert.equal(trackAfterManual.filter((text, index) => text !== trackBeforeStale[index]).length, 1, 'seul le −1 PV manuel change la piste');
    if (await applyChosen.count()) await applyChosen.click({ timeout: 1000 }).catch(() => {});
    await expect(galleryResolution.locator('[role="alert"]')).toHaveText('La partie a changé depuis la comparaison : recalculez les conséquences avant de choisir.');
    await expect(applyChosen).toBeDisabled();
    await expect(applyChosen).toHaveText('Appliquer');
    await page.waitForTimeout(200);
    assert.deepEqual(await trackTexts(), trackAfterManual, 'un aperçu périmé ne doit rien appliquer');

    // Coup critique réel : localisation puis gravité saisies, PV − dégâts − Blessures cochées,
    // état ajouté puis fusionné au critique suivant, journal lisible. Tables V5 : le coup qui
    // fait passer la cible sous zéro ajoute un critique d'excédent (+10 par Blessure en trop),
    // avec son propre jet de gravité ; il remplace l'ancien Acharnement.
    const critTarget = 'Participant de démonstration 04';
    await chooseResolutionTarget(page, critTarget);
    const gallerySheet = page.locator('.workspace-sheet-target');
    const galleryHp = async () => Number((await gallerySheet.locator('.workspace-sheet-hp').textContent()).match(/PV\s*(−?\d+)/)[1].replace('−', '-'));
    // Scénario déterministe : 1er coup sans excédent (PV 13), 2e coup sous zéro (critique d'excédent).
    const strikeCritical = async (roll, { directApply = false, severity, gravity, wounds, secondGravity = null } = {}) => {
      await fillDefense(galleryResolution);
      await galleryResolution.locator('[data-roll-input="attack"]').fill(roll);
      await galleryResolution.locator('[data-roll-input="attack"]').press('Enter');
      await galleryResolution.locator('[data-roll-input="critical-location"]').fill('57');
      await galleryResolution.locator('[data-roll-input="critical-location"]').press('Enter');
      const button = galleryResolution.locator('[data-focus-key="apply"]');
      if (directApply) {
        // « Appliquer » reste désactivé tant que la gravité manque : un premier tirage validé (Entrée) l'active,
        // puis un autre tirage est tapé sans Entrée et suivi d'un clic direct. Ce clic recalcule et montre
        // le nouveau critique, il n'applique rien avec l'ancien aperçu.
        await galleryResolution.locator('[data-roll-input="critical-effect"]').fill('70');
        await galleryResolution.locator('[data-roll-input="critical-effect"]').press('Enter');
        await expect(galleryResolution.locator('.workspace-result')).toContainText('70 → « Blessure béante »');
        await expect(button).toBeEnabled();
        // La sortie du champ (Entrée) programme un recalcul différé de 200 ms. S'il tombait après la frappe
        // suivante, il recalculerait avec le nouveau jet avant le clic : on laisse ce recalcul passer d'abord.
        await page.waitForTimeout(300);
        await galleryResolution.locator('[data-roll-input="critical-effect"]').fill(gravity);
        const untouched = await galleryHp();
        await button.click();
        await page.waitForTimeout(300);
        assert.equal(await galleryHp(), untouched, 'un jet de critique tapé ne doit pas être ignoré par « Appliquer »');
      } else {
        await galleryResolution.locator('[data-roll-input="critical-effect"]').fill(gravity);
        await galleryResolution.locator('[data-roll-input="critical-effect"]').press('Enter');
      }
      await expect(galleryResolution.locator('.workspace-result')).toContainText(severity);
      if (secondGravity) {
        await expect(galleryResolution.locator('.workspace-result')).toContainText('Critique d’excédent');
        await galleryResolution.locator('[data-roll-input="critical-second"]').fill(secondGravity);
        await galleryResolution.locator('[data-roll-input="critical-second"]').press('Enter');
      } else {
        await expect(galleryResolution.locator('[data-roll-input="critical-second"]')).toHaveCount(0);
      }
      await expect(galleryResolution.getByRole('checkbox', { name: wounds })).toBeChecked();
      const loss = Number((await button.textContent()).match(/Appliquer (\d+) dégâts/)[1]);
      const before = await galleryHp();
      await button.click();
      // Le toast annonce la même perte que le bouton : dégâts + Blessures du critique.
      await expect(page.locator('#toast-container')).toContainText(`${loss} dégâts appliqués à ${critTarget}`);
      // Les PV ne passent plus sous zéro : l'excédent part dans le critique d'excédent.
      await expect.poll(galleryHp).toBe(Math.max(0, before - loss));
      assert.ok(loss >= 3, 'les Blessures du critique sont comptées dans la perte de PV');
    };
    await strikeCritical('11', { directApply: true, gravity: '65', severity: '65 → « Côtes fracturées »', wounds: '+2 Blessures' });
    await expect(gallerySheet.locator('.workspace-state-chip').filter({ hasText: 'Sonné' })).toHaveCount(1);
    await strikeCritical('22', { gravity: '75', severity: '75 → « Entaille douloureuse »', wounds: '+3 Blessures', secondGravity: '10' });
    // États V5 : chaque acquisition garde son occurrence (auteur, source) ; Sonné s'additionne par
    // instances, un jeton par occurrence au lieu d'un jeton unique de niveau 2.
    const sonneChips = gallerySheet.locator('.workspace-state-chip').filter({ hasText: 'Sonné' });
    await expect(sonneChips).toHaveCount(2);
    await expect(gallerySheet.locator('.workspace-state-chip').filter({ hasText: 'Hémorragique 2' })).toHaveCount(1);
    await page.locator('.workspace-side').getByRole('tab', { name: 'Journal' }).click();
    const criticalLog = page.locator('#workspace-side-panel-log');
    await expect(criticalLog).toContainText('Critique : localisation 57 → Corps · gravité 65 → Côtes fracturées');
    await expect(criticalLog).toContainText('Critique : localisation 57 → Corps · gravité 75 → Entaille douloureuse');
    await expect(criticalLog).toContainText('Critique d’excédent : Bras Gauche · gravité 10 + 10 = 20 → Choc au bras');
    await expect(criticalLog).toContainText('Effets appliqués : +2 Blessures, Sonné 1');
    await expect(criticalLog).toContainText('Effets appliqués : +3 Blessures, Hémorragique 2, Sonné 1');
    await expect(criticalLog).toContainText('À arbitrer : Fracture mineure.');
    await expect(criticalLog).toContainText('À arbitrer : Résistance −2 DR ; échec : crier ; échec à −5 DR ou moins : Inconscient.');
    await expect(criticalLog).not.toContainText('[object Object]');

    await openAppMenu(page);
    // Sombre par défaut : Clair, puis Système, puis retour au Sombre.
    await expect(page.locator('#btn-theme-toggle')).toHaveText('Thème : Sombre');
    await page.locator('#btn-theme-toggle').click();
    await expect(page.locator('#btn-theme-toggle')).toHaveText('Thème : Clair');
    await page.locator('#btn-theme-toggle').click();
    await page.locator('#btn-theme-toggle').click();
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
    await expect(page.locator('#btn-theme-toggle')).toHaveText('Thème : Sombre');
    await page.keyboard.press('Escape');
    await expect(page.locator('#app-menu')).toBeHidden();
    await page.screenshot({ path: join(tmpdir(), 'mj-index-play-15-dark-1440.png'), fullPage: true });
    await page.setViewportSize({ width: 900, height: 900 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: join(tmpdir(), 'mj-index-play-15-dark-900.png'), fullPage: true });
    await page.locator('#tab-prepare').click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: join(tmpdir(), 'mj-index-1440.png'), fullPage: true });
    await page.setViewportSize({ width: 900, height: 900 });
    await page.screenshot({ path: join(tmpdir(), 'mj-index-900.png'), fullPage: true });

    // E04: preview the newest durable restore point, restore it through the
    // confirmation boundary, and verify the restored scene after reload.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#tab-combat').click();
    await page.locator('.workspace-sheet-actor').getByRole('button', { name: /\+1 PV pour/ }).click();
    await openAppMenu(page);
    await page.locator('#workspace-restores').click();
    const restoresOverlay = page.getByRole('dialog');
    await expect(restoresOverlay.getByRole('heading', { level: 2 })).toHaveText('Versions précédentes');
    await expect(restoresOverlay).toContainText(/\d+ versions? disponibles?/);
    const restoreRows = restoresOverlay.locator('article.card');
    let restoreRow = null;
    for (let index = 0; index < await restoreRows.count(); index += 1) {
      const candidate = restoreRows.nth(index);
      if (!/Import remplacé/.test(await candidate.innerText())) continue;
      await candidate.getByRole('button', { name: 'Voir le contenu' }).click();
      restoreRow = candidate;
      break;
    }
    assert.ok(restoreRow, 'le point créé par le chargement réel doit être prévisualisable');
    await expect(restoreRow).toContainText(/profil\(s\), .*participant\(s\)/);
    await page.evaluate(async () => { const { Store } = await import('/js/main.js'); const actor = Store.listParticipants()[0]; await Store.updateParticipant(actor.id, { hp: actor.hp + 1 }); });
    await restoreRow.getByRole('button', { name: 'Restaurer', exact: true }).click();
    await restoreRow.getByRole('button', { name: 'Confirmer la restauration' }).click();
    await expect(restoreRow.getByRole('alert')).toContainText(/les données ont changé depuis l’aperçu/i);
    await restoreRow.getByRole('button', { name: 'Voir le contenu' }).click();
    await restoreRow.getByRole('button', { name: 'Restaurer' }).click();
    await expect(restoreRow).toContainText('La partie courante sera remplacée');
    await restoreRow.getByRole('button', { name: 'Confirmer la restauration' }).click();
    await expect(restoresOverlay).toBeHidden();
    await expect(page.locator('#toast-container')).toContainText('Version précédente restaurée');
    await page.reload();
    await expect(page.locator('#app-content')).toBeVisible();
    await page.locator('#tab-combat').click();
    await expect(page.locator('.workspace-track .workspace-track-item')).toHaveCount(2);
    await expect(page.locator('.workspace-track')).toContainText('Garde importé');
    await expect(page.locator('.workspace-track')).toContainText('Éclaireur importé');
    await page.locator('#workspace-events').click();
    const restoredEvents = page.getByRole('dialog');
    await expect(restoredEvents).not.toContainText('horloge-recette');
    await restoredEvents.getByRole('button', { name: 'Fermer' }).click();

    // Création d'un profil en collant du JSON : l'exemple est relu puis créé, et le formulaire d'édition montre ses valeurs.
    await page.locator('#tab-prepare').click();
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Nouveau profil', exact: true }).click();
    const jsonOverlay = page.getByRole('dialog');
    await expect(jsonOverlay.locator('[name=name]')).toBeFocused();
    await jsonOverlay.getByText('Créer depuis un JSON').click();
    await jsonOverlay.getByRole('button', { name: 'Insérer un exemple' }).click();
    await expect(jsonOverlay.getByRole('textbox', { name: 'JSON du profil' })).toHaveValue(/"nom": "Garde du pont"/);
    await jsonOverlay.getByRole('button', { name: 'Vérifier le JSON' }).click();
    await expect(jsonOverlay.locator('.import-text-profile')).toContainText('Garde du pont');
    await expect(jsonOverlay.locator('.import-text-profile')).toContainText('Hallebarde 45 · dégâts BF+4 = 7');
    // Texte modifié après la vérification : « Créer » attend une nouvelle vérification.
    const jsonText = jsonOverlay.getByRole('textbox', { name: 'JSON du profil' });
    await jsonText.press('Control+End');
    await jsonText.pressSequentially(' ');
    await expect(jsonOverlay.getByRole('button', { name: 'Créer 1 profil' })).toBeDisabled();
    await expect(jsonOverlay).toContainText('JSON modifié depuis la vérification');
    await jsonText.press('Backspace');
    await expect(jsonOverlay.getByRole('button', { name: 'Créer 1 profil' })).toBeEnabled();
    await jsonOverlay.getByRole('button', { name: 'Créer 1 profil' }).click();
    await expect(jsonOverlay).toBeHidden();
    await expect(page.locator('#toast-container')).toContainText('Profil créé');
    await expect(page.locator('#workspace-prepare')).toContainText('Garde du pont');
    await page.locator('#workspace-prepare').getByRole('button', { name: 'Modifier Garde du pont' }).click();
    const jsonEdit = page.getByRole('dialog');
    await expect(jsonEdit.locator('[name=CC]')).toHaveValue('45');
    await expect(jsonEdit.locator('[name=armor_body]')).toHaveValue('2');
    await expect(jsonEdit.locator('#form-dice-list .row')).toHaveCount(4);
    await expect(jsonEdit.locator('.pf-dice-damage').first()).toHaveValue('BF+4');
    await expect(jsonEdit).not.toContainText('Modificateur de l’ancienne version');
    const legacyText = await page.evaluate(async () => {
      const { parseProfileJson } = await import('/js/core/json-profile-import.js');
      const { createActionEditor } = await import('/js/ui/action-editor.js');
      const parsed = parseProfileJson(JSON.stringify({ nom: 'Ancien garde', pv: 10, jets: [{ nom: 'Épée', base: 40, mod: -10 }] }));
      const host = document.createElement('div'); document.body.append(host);
      createActionEditor({ container: host, action: parsed.profiles[0].actions[0] });
      const text = host.textContent; host.remove(); return text;
    });
    assert.match(legacyText, /Modificateur de l’ancienne version \(−10 %\) : indiquez le modificateur en DR/);
    // Cases d'un jet : une infobulle chacune ; les anciennes cases X et Cap. ont disparu.
    await expect(jsonEdit.getByRole('spinbutton', { name: 'Score' }).first()).toHaveAttribute('title', /Score à atteindre/);
    await expect(jsonEdit.getByRole('textbox', { name: 'Dégâts' }).first()).toHaveAttribute('title', /Bonus de Force/);
    await expect(jsonEdit.locator('.pf-dice-type').first()).toHaveAttribute('title', /Vide : attaque s’il y a des dégâts/);
    await expect(jsonEdit.locator('.pf-dice-x, .pf-dice-capacity')).toHaveCount(0);
    await jsonEdit.getByRole('button', { name: 'Fermer' }).click();
    await expect(jsonEdit).toBeHidden();
    assert.deepEqual(errors, [], `exceptions navigateur: ${errors.join('\n')}`);
    await context.close();
    console.log('PASS — index réel : navigation Préparer/Jouer/Bibliothèque et captures 1440/900');
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch(error => {
  console.error(`✖ test:browser-index — ${error.message}`);
  process.exitCode = 1;
});
