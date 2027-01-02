// Campagne Imperium, pertes de l’audit 03b–03c. À lancer sous timeout 120.
// Chaque scénario passe par les commandes de la page et dispose de sa propre sauvegarde locale.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { blockExternalNetwork, startStaticServer } from './helpers/static-server.mjs';
import { au } from './helpers/ecran-jeu.mjs';

async function ouvrirCampagne(page) {
  await expect(page.locator('body[data-pret="1"]')).toHaveCount(1);
  await page.locator('#onglet-campagne').click();
}

async function exporter(page) {
  const menu = page.locator('details.fichiers > summary');
  await menu.click();
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="exporter"]').click()]);
  await menu.click();
  return JSON.parse(await readFile(await fichier.path(), 'utf8')).contenu.campagne;
}

async function reprendre(page) {
  const avant = await exporter(page);
  await expect(page.locator('#statut-sauvegarde')).toContainText('Sauvegardé');
  await page.reload();
  await ouvrirCampagne(page);
  const apres = await exporter(page);
  assert.deepEqual(apres, avant, 'Campagne identique après reprise');
  return apres;
}

async function lireFormulairePatron(page) {
  const selections = id => page.locator(id).evaluate(el => [...el.selectedOptions].map(o => o.value).sort());
  return {
    nom: await page.locator('#camp-patron-nom').inputValue(),
    philosophie: await page.locator('#camp-patron-philosophie').inputValue(),
    boons: await selections('#camp-patron-boons'),
    liabilities: await selections('#camp-patron-liabilities')
  };
}

async function retoucherNotes(page, avant, notes) {
  await (await au(page, '#camp-patron-notes')).fill(notes);
  await (await au(page, '[data-action="definir-patron"]')).click();
  const apres = await reprendre(page);
  // L’ordre des sélections multiples dépend de celui des options dans le formulaire.
  const etat = ({ journal, patron, ...reste }) => ({
    ...reste, patron: { ...patron, boons: patron.boons.toSorted(), liabilities: patron.liabilities.toSorted() }
  });
  assert.deepEqual(etat(apres), etat({ ...avant, patron: { ...avant.patron, notes } }));
  assert.deepEqual(apres.journal.slice(0, avant.journal.length), avant.journal);
  return apres;
}

async function decantus(page) {
  await page.locator('#onglet-preparer').click();
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Acolyte');
  for (const champ of await form.locator('[name^="carac-"]').all()) await champ.fill('40');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await page.locator('#onglet-campagne').click();
  await (await au(page, '[data-action="patron-predefini"]')).click();
  const formulaire = await lireFormulairePatron(page);
  await (await au(page, '[data-action="ajuster-influence-patron"][data-faction="mechanicus"][data-delta="1"]')).click();
  await (await au(page, '[data-action="ajuster-influence-personnelle"][data-perso="acolyte"][data-faction="mechanicus"][data-delta="1"]')).click();
  await (await au(page, '#camp-contact-perso')).selectOption('acolyte');
  await page.locator('#camp-contact-faction').selectOption('mechanicus');
  await page.locator('#camp-contact-nom').fill('Argus');
  await page.locator('[data-action="ajouter-contact"]').click();

  // La reprise avant Notes isole la perte d’Influence d’un éventuel formulaire périmé.
  const avant = await reprendre(page);
  assert.equal(avant.patron.source, 'MRG p. 123-124');
  assert.deepEqual(avant.influencePatron, { administratum: 2, mechanicus: 0, 'astra-militarum': -1 });
  assert.equal(avant.influencePersonnelle.acolyte.mechanicus, 1);
  assert.equal(avant.contacts[0].nom, 'Argus');
  await retoucherNotes(page, avant, 'Inventaire en cours');
  assert.deepEqual(formulaire, {
    nom: avant.patron.nom, philosophie: '', boons: avant.patron.boons.toSorted(), liabilities: avant.patron.liabilities.toSorted()
  }, 'Le formulaire reprend le Patron dès son application');
  // Le remplacement est distinct. Le premier clic demande confirmation, Annuler rend le Patron retouché.
  const retouche = await exporter(page);
  await (await au(page, '#camp-patron-nom')).fill('Nouveau Patron');
  const remplacer = page.locator('[data-action="remplacer-patron"]');
  await remplacer.click();
  assert.deepEqual(await exporter(page), retouche);
  await remplacer.click();
  const nouveau = await exporter(page);
  assert.equal(nouveau.patron.nom, 'Nouveau Patron');
  assert.equal(nouveau.patron.source, '');
  assert.notDeepEqual(nouveau.influencePatron, retouche.influencePatron);
  await page.locator('#annuler').click();
  assert.deepEqual(await exporter(page), retouche);
  await expect(page.locator('#camp-patron-nom')).toHaveValue(avant.patron.nom);
}

async function suppressionLiee(page) {
  await page.locator('#onglet-preparer').click();
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Lia');
  for (const champ of await form.locator('[name^="carac-"]').all()) await champ.fill('40');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await page.locator('[data-compo="lia"]').check();
  await page.locator('#composer').click();
  async function refuser(texte) {
    await page.locator('#onglet-preparer').click();
    const bouton = page.locator('[data-action="supprimer-profil"][data-id="lia"]');
    await bouton.click();
    await bouton.click();
    await expect(page.locator('#message')).toContainText(texte);
    await expect(bouton).toBeVisible();
  }
  await refuser('reporter le suivi');
  await page.locator('#onglet-campagne').click();
  await (await au(page, '[data-action="ajuster-influence-personnelle"][data-perso="lia"][data-faction="mechanicus"][data-delta="1"]')).click();
  await page.locator('#onglet-jouer').click();
  await page.locator('[data-action="terminer-rencontre"]').click();
  const sauvegarde = await reprendre(page);
  await refuser('Influence personnelle');
  assert.deepEqual(await exporter(page), sauvegarde);
}

async function crise(page) {
  await (await au(page, '#camp-patron-nom')).fill('Pia');
  await page.locator('#camp-patron-faction').selectOption('inquisition');
  await page.locator('#camp-patron-philosophie').selectOption('thorian');
  await page.locator('#camp-patron-boons').selectOption('beacon-of-judgement');
  await page.locator('#camp-patron-liabilities').selectOption(['enemy', 'crisis-of-faith']);
  await page.locator('[data-action="definir-patron"]').click();
  await page.locator('#camp-crise-philosophie').selectOption('isstvanian');
  await page.locator('#camp-crise-faction').selectOption('mechanicus');
  await page.locator('#camp-crise-boon').selectOption('contact-network');
  await page.locator('#camp-crise-liability').selectOption('dogmatic');
  const declencher = page.locator('[data-action="crise-de-foi"]');
  await declencher.click();
  const formulaire = await lireFormulairePatron(page);
  const avant = await exporter(page);
  assert.equal(avant.patron.philosophie, 'isstvanian');
  assert.equal(avant.patron.axe, 'radical');
  assert.deepEqual(avant.influencePatron, { inquisition: 1, mechanicus: 1 });
  assert.deepEqual(avant.patron.boons.toSorted(), ['beacon-of-judgement', 'contact-network']);
  assert.deepEqual(avant.patron.liabilities.toSorted(), ['dogmatic', 'enemy']);

  // Aucun rechargement entre la crise et la saisie des notes.
  const apres = await retoucherNotes(page, avant, 'Après la crise');
  assert.deepEqual(formulaire, {
    nom: 'Pia', philosophie: 'isstvanian', boons: avant.patron.boons.toSorted(), liabilities: avant.patron.liabilities.toSorted()
  }, 'Formulaire synchronisé dès la crise');
  await declencher.click();
  await expect(page.locator('#message')).toContainText('non répétable');
  assert.deepEqual(await exporter(page), apres);
}

async function retablissement(page, action) {
  await (await au(page, '#des-evenement-entre-missions input[data-champ-des]')).fill('11');
  await page.locator('#tirer-evenement').click();
  await expect(page.locator('#journal-campagne')).toContainText('Rencontre fortuite');
  const evenement = await exporter(page);
  await page.locator('#annuler').click();
  const annule = await exporter(page);
  assert.deepEqual(annule.journal, []);
  const historique = async () => ({
    annuler: await page.locator('#annuler').isEnabled(), retablir: await page.locator('#retablir').isEnabled()
  });
  const attendu = { annuler: false, retablir: true };
  assert.deepEqual(await historique(), attendu);
  await action(page);
  const immediat = await historique();
  assert.deepEqual(await reprendre(page), annule);
  assert.deepEqual({ immediat, reprise: await historique() }, { immediat: attendu, reprise: attendu });
  await page.locator('#retablir').click();
  assert.deepEqual(await exporter(page), evenement);
  await expect(page.locator('#journal-campagne')).toContainText('Rencontre fortuite');
}

async function consulterTables(page) {
  await (await au(page, '#des-table-mrg input[data-champ-des]')).fill('1');
  await page.locator('#tirer-table-mrg').click();
  await (await au(page, '#camp-arch-jet')).fill('1');
  await page.locator('#delai-recherche-archive').click();
}

const checklist = async page => (await au(page, '[data-action="appliquer-checklist-subtilite"]')).click();

async function subtilite(page) {
  const activer = () => au(page, '[data-action="activer-subtilite"][data-actif="1"]');
  await (await au(page, '#camp-sub-note')).fill('8');
  await (await activer()).click();
  await page.locator('#camp-sub-temoins').check();
  await page.locator('#camp-sub-preuves').check();
  await checklist(page);
  await expect(page.locator('.subtilite-etat')).toContainText('note 6');
  assert.deepEqual((await exporter(page)).subtilite, { actif: true, note: 6 });
  await (await au(page, '[data-action="activer-subtilite"][data-actif="0"]')).click();
  const arret = await reprendre(page);
  await (await activer()).click(); // Sans ressaisir la note.
  const reprise = await reprendre(page);
  assert.deepEqual([arret.subtilite, reprise.subtilite], [{ actif: false, note: 6 }, { actif: true, note: 6 }]);
  assert.deepEqual([arret.journal.at(-1), reprise.journal.at(-1)], [
    { type: 'subtilite', actif: false, note: 6 }, { type: 'subtilite', actif: true, note: 6 }
  ]);
}

const scenarios = [
  ['A02 — Suppression refusée pendant la rencontre puis en présence d’un lien de campagne', suppressionLiee],
  ['B01 — Notes de Decantus, Influence et source', decantus],
  ['B02 — Notes immédiatement après une crise de foi', crise],
  ['C01 témoin — Rétablir après consultation des tables et archives', page => retablissement(page, consulterTables)],
  ['C01 — Rétablir après checklist inactive', page => retablissement(page, checklist)],
  ['C01 — Rétablir après jauge inactive', page => retablissement(page, async p => (await au(p, '#jauger-subtilite')).press('Enter'))],
  ['C02 — Dernière note à la désactivation puis à la réactivation', subtilite]
];

const { origin, port, close } = await startStaticServer();
let browser;
try {
  browser = await launchBrowser();
  for (const [nom, jouer] of scenarios) {
    const contexte = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
    try {
      await blockExternalNetwork(contexte, port);
      const page = await contexte.newPage();
      page.setDefaultTimeout(5000);
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
      await page.goto(origin + '/imperium/');
      await ouvrirCampagne(page);
      await jouer(page);
      assert.deepEqual(erreurs, []);
      console.log('PASS — ' + nom);
    } catch (erreur) {
      console.error('FAIL — ' + nom, erreur);
      process.exitCode = 1;
    } finally {
      await contexte.close();
    }
  }
} finally {
  await browser?.close();
  await close();
}
