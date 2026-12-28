// Parcours navigateur de la page de L'Ombre du Seigneur Démon (lot O8), sur le modèle de Cthulhu : réserve de départ
// tirée du livre, PJ créé au formulaire, rencontre composée et jouée avec des dés saisis ou tirés au bouton « Lancer »
// (une case par dé, comportement de Warhammer ; une case par d6 d'avantage, décision du MJ du 04/12/2026), round en
// phases (rapide PJ, rapide MJ, lent PJ, lent MJ, fin de round), afflictions, sort, annuler et rétablir, rechargement,
// bibliothèque, export. Test d'acceptation écrit avant le code (Claude). À lancer sous `timeout 120`.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { expect } from 'playwright/test';
import { launchBrowser } from './helpers/browser.mjs';
import { startStaticServer, blockExternalNetwork } from './helpers/static-server.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const journal = page => page.locator('#journal').innerText();
const attendrePret = page => expect(page.locator('body[data-pret="1"]')).toHaveCount(1);

/** Chaque case de dé visible sous `sel` a son bouton « Lancer » juste après (aria-label « Lancer (<dé>) »). */
async function verifierBoutonsLancer(page, sel) {
  const cases = await page.evaluate(s => [...document.querySelectorAll(`${s} input[data-champ-des]`)].map(el => {
    const b = el.nextElementSibling;
    return { des: el.dataset.des, bouton: b?.tagName === 'BUTTON' ? b.textContent.trim() : null, aria: b?.getAttribute?.('aria-label') ?? null };
  }), sel);
  assert.ok(cases.length > 0, `aucune case de dé sous ${sel}`);
  for (const c of cases) {
    assert.equal(c.bouton, 'Lancer');
    assert.equal(c.aria, `Lancer (${c.des})`);
  }
  return cases;
}

async function parcours(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: true });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
  await page.goto(`${origin}/ombre/`);
  await attendrePret(page);
  await expect(page).toHaveTitle(/L’Ombre du Seigneur Démon/);

  // Préparer : le bestiaire du livre de base, chaque fiche avec sa page.
  const reserve = page.locator('#panneau-preparer');
  await expect(reserve.locator('tr[data-profil="gobelin"]')).toContainText('Livre de base p. 236');
  await expect(reserve.locator('tr[data-profil="megere"]')).toContainText('Difficulté 500');

  // Créer un PJ au formulaire : attributs, Santé, Vitesse, armure, une attaque.
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Aldric');
  await form.locator('[name=kind]').selectOption('PJ');
  for (const [k, v] of Object.entries({ force: 15, agilite: 11, intellect: 10, volonte: 9, sante: 14, vitesse: 10 })) await form.locator(`[name=${k}]`).fill(String(v));
  await form.locator('[name=armure]').selectOption('mailles');
  await form.locator('[name=attaques]').fill('Épée (mêlée) +5 (1d6 + 2)');
  await expect(form.locator('#derives')).toContainText('Défense 15');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await expect(reserve.locator('tr[data-profil="aldric"]')).toContainText('Santé 14');

  // Composer : Aldric et deux gobelins.
  await reserve.locator('[data-compo="aldric"]').check();
  await reserve.locator('input[data-compo="gobelin"]').fill('2');
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(page.locator('#panneau-jouer')).toBeVisible();
  await expect(page.locator('#participants')).toContainText('Gobelin 2');

  // Round 1 : phases affichées, Aldric prend un tour rapide.
  await page.getByRole('button', { name: 'Commencer le combat' }).click();
  await expect(page.locator('#round')).toContainText('Round 1');
  await expect(page.locator('#round')).toContainText('tours rapides des PJ');
  await page.locator('#participants tr', { hasText: 'Aldric' }).getByRole('button', { name: 'Tour rapide' }).click();
  await expect(page.locator('#action h3')).toContainText('Aldric');

  // Attaque : case d20 vide refusée, puis saisie ; la case des dégâts apparaît quand l'attaque touche.
  await page.locator('#attaque-cible').selectOption({ label: 'Gobelin 1' });
  await verifierBoutonsLancer(page, '#action');
  const j0 = await journal(page);
  await page.locator('#attaquer').click();
  await expect(page.locator('#message')).toContainText(/d20/);
  assert.equal(await journal(page), j0, 'case vide : rien n’est joué');
  await page.locator('#action input[data-des="d20"]').first().fill('12');
  await expect(page.locator('#action input[data-des="1d6 + 2"]')).toBeVisible();
  await page.locator('#action input[data-des="1d6 + 2"]').fill('8');
  await page.locator('#attaquer').click();
  assert.match(await journal(page), /Aldric attaque Gobelin 1/);
  await expect(page.locator('#participants tr', { hasText: 'Gobelin 1' })).toContainText('mort');

  // Annuler, rétablir.
  await page.locator('#annuler').click();
  await expect(page.locator('#participants tr', { hasText: 'Gobelin 1' })).not.toContainText('mort');
  await page.locator('#retablir').click();
  await expect(page.locator('#participants tr', { hasText: 'Gobelin 1' })).toContainText('mort');

  // Affliction posée depuis la ligne du participant, puis désavantage visible dans l'attaque suivante (une case d6).
  const ligneAldric = page.locator('#participants tr', { hasText: 'Aldric' });
  await ligneAldric.locator('select[data-affliction]').selectOption('affaibli');
  await ligneAldric.getByRole('button', { name: 'Poser' }).click();
  await expect(ligneAldric).toContainText('Affaibli');
  // Audit des blocages (11/12/2026) : une affliction posée à la main se retire depuis la ligne (sinon seul « Annuler » l'ôtait).
  await ligneAldric.locator('select[data-affliction]').selectOption('a-terre');
  await ligneAldric.getByRole('button', { name: 'Poser' }).click();
  const badges = ligneAldric.locator('.badge.affliction'); // la ligne contient aussi les options du sélecteur
  await expect(badges).toHaveText([/Affaibli/, /À terre/]);
  await ligneAldric.getByRole('button', { name: 'Retirer « À terre » de Aldric' }).click();
  await expect(badges).toHaveText([/Affaibli/]);

  // Phases jusqu'à la fin du round, puis round 2.
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Phase suivante' }).click();
  await expect(page.locator('#round')).toContainText('fin de round');
  await page.getByRole('button', { name: 'Finir le round' }).click();
  await expect(page.locator('#round')).toContainText('Round 2');
  await page.locator('#participants tr', { hasText: 'Aldric' }).getByRole('button', { name: 'Tour rapide' }).click();
  await page.locator('#attaque-cible').selectOption({ label: 'Gobelin 2' });
  await expect(page.locator('#action input[data-des="d6"]')).toHaveCount(1);
  await expect(page.locator('#action')).toContainText(/Désavantage/);

  // Rechargement : la rencontre est reprise.
  await page.reload();
  await attendrePret(page);
  await expect(page.locator('#round')).toContainText('Round 2');

  // Bibliothèque : sorts du livre avec tradition, rang et page.
  await page.getByRole('tab', { name: 'Bibliothèque' }).click();
  await page.locator('#biblio-recherche').fill('Immolation');
  await expect(page.locator('#panneau-bibliotheque')).toContainText('Feu');
  await expect(page.locator('#panneau-bibliotheque')).toContainText('p. 127');

  // Export.
  const [telechargement] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter' }).click()]);
  assert.match(telechargement.suggestedFilename(), /ombre/i);
  assert.deepEqual(erreurs, []);
  await context.close();
}

// Talents (lot O8c) : un PJ guerrier niveau 2 ; ses talents sont listés au profil ; dans l'attaque, Prouesse martiale
// (sans condition) est cochée d'office et ajoute sa case « 1d6 » ; un talent à condition se coche à la main.
async function talents(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(`${origin}/ombre/`);
  await attendrePret(page);
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Bertrand');
  await form.locator('[name=kind]').selectOption('PJ');
  for (const [k, v] of Object.entries({ force: 13, agilite: 11, intellect: 10, volonte: 10, sante: 18, vitesse: 10 })) await form.locator(`[name=${k}]`).fill(String(v));
  await form.locator('[name=attaques]').fill('Épée (mêlée) +3 (1d6 + 1)');
  await form.locator('[name=voie-novice]').selectOption('guerrier');
  await form.locator('[name=niveau]').fill('2');
  await expect(form.locator('#talents-profil')).toContainText('Prouesse martiale');
  await expect(form.locator('#talents-profil')).toContainText('Frappe puissante');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  const reserve = page.locator('#panneau-preparer');
  await reserve.locator('[data-compo="bertrand"]').check();
  await reserve.locator('input[data-compo="gobelin"]').fill('1');
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await page.getByRole('button', { name: 'Commencer le combat' }).click();
  await page.locator('#participants tr', { hasText: 'Bertrand' }).getByRole('button', { name: 'Tour rapide' }).click();
  await page.locator('#attaque-cible').selectOption({ label: 'Gobelin' });
  const prouesse = page.locator('#action input[type=checkbox][data-talent="guerrier/2/Prouesse martiale"]');
  await expect(prouesse).toBeChecked();
  await page.locator('#action input[data-des="d20"]').first().fill('15');
  await expect(page.locator('#action input[data-des="1d6"]')).toBeVisible();
  await page.locator('#action input[data-des="1d6 + 1"]').fill('3');
  await page.locator('#action input[data-des="1d6"]').fill('2');
  await page.locator('#attaquer').click();
  assert.match(await journal(page), /Prouesse martiale/);
  assert.deepEqual(erreurs, []);
  await context.close();
}

// Corrections O6h (05/12/2026) : un profil rouvert puis enregistré sans changement garde son niveau et ses talents de
// liste ; une saisie de dé ne passe pas à un autre dé quand une coche change ; une coche manuelle repart à son état
// par défaut après l'attaque ; un talent durable à condition (Peau de fer) s'active sur la ligne du participant.
async function edition(browser, origin, port) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(`${origin}/ombre/`);
  await attendrePret(page);
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  let form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Sylvie');
  await form.locator('[name=kind]').selectOption('PJ');
  for (const [k, v] of Object.entries({ force: 10, agilite: 13, intellect: 11, volonte: 10, sante: 14, vitesse: 10 })) await form.locator(`[name=${k}]`).fill(String(v));
  await form.locator('[name=attaques]').fill('Dague (mêlée) +3 (1d6)');
  await form.locator('[name=voie-novice]').selectOption('roublard');
  await form.locator('[name=niveau]').fill('4');
  await form.locator('input[name=talent-liste][value="roublard/liste/Attaque sournoise"]').check();
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  const reserve = page.locator('#panneau-preparer');
  await reserve.locator('tr[data-profil="sylvie"]').getByRole('button', { name: 'Modifier' }).click();
  form = page.locator('#form-profil');
  await expect(form.locator('[name=niveau]')).toHaveValue('4');
  await expect(form.locator('input[name=talent-liste][value="roublard/liste/Attaque sournoise"]')).toBeChecked();
  await form.getByRole('button', { name: 'Enregistrer les modifications' }).click();
  await reserve.locator('tr[data-profil="sylvie"]').getByRole('button', { name: 'Modifier' }).click();
  form = page.locator('#form-profil');
  await expect(form.locator('[name=niveau]')).toHaveValue('4');
  await expect(form.locator('input[name=talent-liste][value="roublard/liste/Attaque sournoise"]')).toBeChecked();
  await form.getByRole('button', { name: 'Annuler' }).click();

  // Plafond des talents au choix : roublard 2 donne 1 talent de roublard ; voleur 3 donne deux talents de voleur
  // (« Choisissez deux », p. 76) ; une fois le plafond atteint, les autres cases sont désactivées. Imprécateur 6 :
  // Imprécation renforcée donne toutes ses options et remplace Imprécation (p. 68).
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  form = page.locator('#form-profil');
  await form.locator('[name=kind]').selectOption('PJ');
  await form.locator('[name=voie-novice]').selectOption('roublard');
  await form.locator('[name=voie-expert]').selectOption('voleur');
  await form.locator('[name=niveau]').fill('3');
  const roub = form.locator('input[name=talent-liste][value^="roublard/liste/"]');
  await expect(roub).toHaveCount(4);
  await roub.nth(0).check();
  for (let i = 1; i < 4; i++) await expect(roub.nth(i)).toBeDisabled();
  const vol = form.locator('input[name=talent-liste][value^="voleur/liste/"]');
  await expect(vol).toHaveCount(8);
  await vol.nth(0).check();
  await vol.nth(1).check();
  await expect(vol.nth(2)).toBeDisabled();
  await vol.nth(1).uncheck();
  await expect(vol.nth(2)).toBeEnabled();
  await form.locator('[name=voie-expert]').selectOption('imprecateur');
  await form.locator('[name=niveau]').fill('6');
  await expect(form.locator('#talents-profil')).toContainText('Sort amplifié');
  await expect(form.locator('input[name=talent-liste][value^="imprecateur/liste/"]')).toHaveCount(0);
  await expect(form.locator('#talents-profil')).not.toContainText(/Imprécation —/);
  await form.getByRole('button', { name: 'Annuler' }).click();

  // Guerrier niveau 3 avec Peau de fer (berserker 3) : bascule d'état sur la ligne du participant.
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Bertrand');
  await form.locator('[name=kind]').selectOption('PJ');
  for (const [k, v] of Object.entries({ force: 13, agilite: 11, intellect: 10, volonte: 10, sante: 18, vitesse: 10 })) await form.locator(`[name=${k}]`).fill(String(v));
  await form.locator('[name=attaques]').fill('Épée (mêlée) +3 (1d6 + 1)');
  await form.locator('[name=voie-novice]').selectOption('guerrier');
  await form.locator('[name=voie-expert]').selectOption('berserker');
  await form.locator('[name=niveau]').fill('3');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  await reserve.locator('[data-compo="bertrand"]').check();
  await reserve.locator('input[data-compo="gobelin"]').fill('2');
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await page.getByRole('button', { name: 'Commencer le combat' }).click();
  const ligne = page.locator('#participants tr', { hasText: 'Bertrand' });
  const defAvant = Number((await ligne.innerText()).match(/Défense (\d+)/)?.[1]);
  assert.ok(defAvant > 0, 'la ligne du participant affiche sa Défense');
  const peau = ligne.locator('input[type=checkbox][data-talent-etat="berserker/3/Peau de fer"]');
  await peau.check();
  await expect(page.locator('#participants tr', { hasText: 'Bertrand' }).locator('input[data-talent-etat="berserker/3/Peau de fer"]')).toBeChecked();
  assert.equal(Number((await page.locator('#participants tr', { hasText: 'Bertrand' }).innerText()).match(/Défense (\d+)/)?.[1]), defAvant + 1, 'Peau de fer : Défense +1');
  assert.match(await journal(page), /Peau de fer/);

  // Saisies collées à leur dé : 20+ avec Prouesse martiale et Frappe puissante, puis Prouesse décochée.
  await page.locator('#participants tr', { hasText: 'Bertrand' }).getByRole('button', { name: 'Tour rapide' }).click();
  await page.locator('#attaque-cible').selectOption({ label: 'Gobelin 1' });
  await page.locator('#action input[data-des="d20"]').first().fill('20');
  const casesD6 = page.locator('#action input[data-des="1d6"]');
  await expect(casesD6).toHaveCount(2);
  await casesD6.nth(0).fill('4');
  await casesD6.nth(1).fill('5');
  const prouesse = page.locator('#action input[type=checkbox][data-talent="guerrier/2/Prouesse martiale"]');
  await prouesse.uncheck();
  await expect(casesD6).toHaveCount(1);
  await expect(casesD6.first()).toHaveValue('5');
  // Une coche manuelle (Entraînement aux armes) repart à son état par défaut après l'attaque.
  const entr = page.locator('#action input[type=checkbox][data-talent="guerrier/1/Entraînement aux armes"]');
  await entr.check();
  await page.locator('#action input[data-des="1d6 + 1"]').fill('3');
  for (const el of await page.locator('#action input[data-des="d6"]').all()) await el.fill('1');
  await page.locator('#attaquer').click();
  assert.match(await journal(page), /Frappe puissante/);
  await page.getByRole('button', { name: 'Phase suivante' }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Phase suivante' }).click();
  await page.getByRole('button', { name: 'Finir le round' }).click();
  await page.locator('#participants tr', { hasText: 'Bertrand' }).getByRole('button', { name: 'Tour rapide' }).click();
  await page.locator('#attaque-cible').selectOption({ label: 'Gobelin 2' });
  await expect(page.locator('#action input[type=checkbox][data-talent="guerrier/1/Entraînement aux armes"]')).not.toBeChecked();
  assert.deepEqual(erreurs, []);
  await context.close();
}

// Téléphone (390 px) : la page Jouer ne doit pas défiler de côté (ni avant le combat, ni en tour actif, ni avec afflictions).
async function ecranTelephone(browser, origin, port) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await blockExternalNetwork(context, port);
  const page = await context.newPage();
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  await page.goto(`${origin}/ombre/`);
  await attendrePret(page);
  const sansDefilement = async etape => {
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    assert.ok(m.sw <= m.cw, `${etape} à 390 px : la page défile de côté (scrollWidth ${m.sw} > clientWidth ${m.cw})`);
  };
  await sansDefilement('Préparer');
  await page.getByRole('button', { name: 'Nouveau profil' }).click();
  const form = page.locator('#form-profil');
  await form.locator('[name=nom]').fill('Aldric');
  await form.locator('[name=kind]').selectOption('PJ');
  for (const [k, v] of Object.entries({ force: 15, agilite: 11, intellect: 10, volonte: 9, sante: 14, vitesse: 10 })) await form.locator(`[name=${k}]`).fill(String(v));
  await form.locator('[name=attaques]').fill('Épée (mêlée) +5 (1d6 + 2)');
  await form.getByRole('button', { name: 'Créer le profil' }).click();
  const reserve = page.locator('#panneau-preparer');
  await reserve.locator('[data-compo="aldric"]').check();
  await reserve.locator('input[data-compo="gobelin"]').fill('2');
  await reserve.getByRole('button', { name: 'Composer la rencontre' }).click();
  await expect(page.locator('#panneau-jouer')).toBeVisible();
  await sansDefilement('Jouer avant le combat');
  await page.getByRole('button', { name: 'Commencer le combat' }).click();
  await sansDefilement('Jouer au début du round');
  const ligneAldric = page.locator('#participants tr', { hasText: 'Aldric' });
  await ligneAldric.locator('select[data-affliction]').selectOption('affaibli');
  await ligneAldric.getByRole('button', { name: 'Poser' }).click();
  await sansDefilement('Jouer avec affliction');
  await ligneAldric.getByRole('button', { name: 'Tour rapide' }).click();
  await sansDefilement('Jouer en tour rapide');
  assert.deepEqual(erreurs, []);
  await context.close();
}

async function main() {
  const { server, origin, port } = await startStaticServer({ root });
  const browser = await launchBrowser();
  const resultats = [];
  try {
    try { await parcours(browser, origin, port); resultats.push('PASS — rencontre de L’Ombre de bout en bout'); }
    catch (erreur) { resultats.push(`FAIL — rencontre de L’Ombre : ${erreur.stack ?? erreur.message}`); }
    try { await talents(browser, origin, port); resultats.push('PASS — talents du guerrier dans l’attaque'); }
    catch (erreur) { resultats.push(`FAIL — talents : ${erreur.stack ?? erreur.message}`); }
    try { await edition(browser, origin, port); resultats.push('PASS — édition du profil, saisies et talents d’état'); }
    catch (erreur) { resultats.push(`FAIL — édition : ${erreur.stack ?? erreur.message}`); }
    try { await ecranTelephone(browser, origin, port); resultats.push('PASS — Jouer sans défilement horizontal à 390 px'); }
    catch (erreur) { resultats.push(`FAIL — téléphone 390 px : ${erreur.stack ?? erreur.message}`); }
  } finally {
    await browser.close();
    server.close();
  }
  resultats.forEach(r => console.log(r));
  if (resultats.some(r => r.startsWith('FAIL'))) process.exitCode = 1;
}

main().catch(erreur => { console.error(`✖ ombre-rencontre — ${erreur.message}`); process.exitCode = 1; });
